'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { taskTypes, type CaseTask, type Volunteer, type Driver } from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import { MultiSelect } from '@/components/ui/multi-select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Send } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Timestamp, collection } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';

const assignmentSchema = z.object({
  type: z.string().min(1, 'Stage title is required.'),
  assignedTo: z.array(z.string()), // Can be empty
  startTime: z.string().optional(),
  endTime: z.string().optional(),
});

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  date: z.date({
    required_error: "A date is required.",
  }),
  stages: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: 'You have to select at least one task stage.',
  }),
  assignments: z.array(assignmentSchema),
});

type AddTaskFormProps = {
  caseId: string;
  onSubmit: (values: z.infer<typeof formSchema>) => void;
  setOpen: (open: boolean) => void;
  initialData?: Partial<CaseTask>;
  isEditMode?: boolean;
  onSendSms?: (stageType: string) => void;
};

export function AddTaskForm({ caseId, onSubmit, setOpen, initialData, isEditMode = false, onSendSms }: AddTaskFormProps) {
  const firestore = useFirestore();
  
  const volunteersCollection = useMemoFirebase(() => collection(firestore, 'volunteers'), [firestore]);
  const { data: volunteers } = useCollection<Volunteer>(volunteersCollection);
  
  const driversCollection = useMemoFirebase(() => collection(firestore, 'drivers'), [firestore]);
  const { data: drivers } = useCollection<Driver>(driversCollection);

  const allPersonnel = React.useMemo(() => {
    const personnel = [];
    if (volunteers) {
      personnel.push(...volunteers.map(v => ({ value: v.id, label: `${v.name} (Volunteer)` })));
    }
    if (drivers) {
      personnel.push(...drivers.map(d => ({ value: d.id, label: `${d.name} (Driver)` })));
    }
    return personnel;
  }, [volunteers, drivers]);

  const defaultValues = React.useMemo(() => {
    let initialDate = new Date();
    if (initialData?.date) {
        if (initialData.date instanceof Timestamp) {
            initialDate = initialData.date.toDate();
        } else if (typeof initialData.date === 'string') {
            initialDate = new Date(initialData.date);
        } else if (initialData.date instanceof Date) {
            initialDate = initialData.date;
        }
    }
    
    return {
        title: initialData?.title || '',
        date: initialDate,
        stages: initialData?.assignments?.map(a => a.type) || [],
        assignments: initialData?.assignments || [],
    }
  }, [initialData]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const selectedStages = form.watch('stages');

  React.useEffect(() => {
    const currentAssignments = form.getValues('assignments') || [];
    const newAssignments = selectedStages.map(stage => {
        const existing = currentAssignments.find(a => a.type === stage);
        return existing || { type: stage, assignedTo: [], startTime: '', endTime: '' };
    });
    form.setValue('assignments', newAssignments, { shouldValidate: true });
  }, [selectedStages, form]);

  React.useEffect(() => {
    form.reset(defaultValues);
  }, [initialData, defaultValues, form]);


  function onFormSubmit(values: z.infer<typeof formSchema>) {
    const finalValues = {
        ...values,
        assignments: values.assignments.filter(a => values.stages.includes(a.type))
    };
    onSubmit(finalValues);
    setOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onFormSubmit)}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
            <div className="space-y-6">
                <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Task Title</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Evening Help for the Family" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "w-[240px] pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                            )}
                            >
                            {field.value ? (
                                format(field.value, "PPP")
                            ) : (
                                <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
                />

                <Separator />

                <FormField
                control={form.control}
                name="stages"
                render={() => (
                    <FormItem>
                    <div>
                        <FormLabel className="text-base">Task Stages</FormLabel>
                        <FormDescription>
                        Select all the stages required for this task.
                        </FormDescription>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                        {taskTypes.map((item) => (
                        <FormField
                            key={item}
                            control={form.control}
                            name="stages"
                            render={({ field }) => (
                            <FormItem
                                key={item}
                                className="flex flex-row items-start space-x-3 space-y-0"
                            >
                                <FormControl>
                                <Checkbox
                                    checked={field.value?.includes(item)}
                                    onCheckedChange={(checked) => {
                                    const updatedStages = checked
                                        ? [...field.value, item]
                                        : field.value?.filter((value) => value !== item);
                                    field.onChange(updatedStages);
                                    }}
                                />
                                </FormControl>
                                <FormLabel className="font-normal">{item}</FormLabel>
                            </FormItem>
                            )}
                        />
                        ))}
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-2 bg-secondary/30 p-4 rounded-lg border">
                {selectedStages.length > 0 ? selectedStages.map((stage, index) => {
                const assignmentIndex = form.getValues('assignments').findIndex(a => a.type === stage);
                if (assignmentIndex === -1) return null;
                
                const isAssigned = form.getValues(`assignments.${assignmentIndex}.assignedTo`)?.length > 0;

                return (
                    <Card key={`${stage}-${index}`}>
                        <CardHeader className="p-4 flex-row items-center justify-between">
                            <CardTitle className="text-base">{stage}</CardTitle>
                            {!isAssigned && onSendSms && (
                                <Button type='button' variant="outline" size="sm" onClick={() => onSendSms(stage)}>
                                    <Send className="mr-2 h-4 w-4"/>
                                    Send SMS
                                </Button>
                             )}
                        </CardHeader>
                        <CardContent className="p-4 pt-0 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name={`assignments.${assignmentIndex}.startTime`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Start Time</FormLabel>
                                            <FormControl>
                                                <Input type="time" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`assignments.${assignmentIndex}.endTime`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>End Time</FormLabel>
                                            <FormControl>
                                                <Input type="time" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <FormField
                                control={form.control}
                                name={`assignments.${assignmentIndex}.assignedTo`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Assign To</FormLabel>
                                        <FormControl>
                                            <MultiSelect
                                                options={allPersonnel}
                                                selected={field.value || []}
                                                onChange={field.onChange}
                                                placeholder='Select volunteers or drivers...'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                )
                }) : (
                    <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                        <p>Select a task stage to begin assigning personnel.</p>
                    </div>
                )}
            </div>
        </div>
        
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit">{isEditMode ? 'Save Changes' : 'Add Task'}</Button>
        </div>
      </form>
    </Form>
  );
}
    