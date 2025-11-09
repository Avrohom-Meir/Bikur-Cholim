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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { daysOfWeek, taskTypes, type CaseTask } from '@/lib/types';
import { drivers, volunteers } from '@/lib/data';
import { Separator } from '@/components/ui/separator';
import { MultiSelect } from '@/components/ui/multi-select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const assignmentSchema = z.object({
  type: z.string().min(1, 'Stage title is required.'),
  assignedTo: z.array(z.string()), // Can be empty
});

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  day: z.string().min(1, 'Please select a day.'),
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
};

const allPersonnel = [
  ...volunteers.map(v => ({ value: v.id, label: `${v.name} (Volunteer)` })),
  ...drivers.map(d => ({ value: d.id, label: `${d.name} (Driver)` })),
];

export function AddTaskForm({ caseId, onSubmit, setOpen, initialData, isEditMode = false }: AddTaskFormProps) {
  const defaultValues = React.useMemo(() => ({
    title: initialData?.title || '',
    day: initialData?.day || '',
    stages: initialData?.assignments?.map(a => a.type) || [],
    assignments: initialData?.assignments || [],
  }), [initialData]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const selectedStages = form.watch('stages');

  // Sync assignments with selected stages
  React.useEffect(() => {
    const currentAssignments = form.getValues('assignments') || [];
    const newAssignments = selectedStages.map(stage => {
        const existing = currentAssignments.find(a => a.type === stage);
        return existing || { type: stage, assignedTo: [] };
    });
    form.setValue('assignments', newAssignments, { shouldValidate: true });
  }, [selectedStages, form]);

  React.useEffect(() => {
    form.reset(defaultValues);
  }, [initialData, defaultValues, form]);


  function onFormSubmit(values: z.infer<typeof formSchema>) {
    // Filter assignments to only include those for selected stages
    const finalValues = {
        ...values,
        assignments: values.assignments.filter(a => values.stages.includes(a.type))
    };
    onSubmit(finalValues);
    setOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-6">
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
          name="day"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Day of Week</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a day" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {daysOfWeek.map((day) => (
                    <SelectItem key={day} value={day}>
                      {day}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                  Select all the stages required for this task. An assignment card will appear for each.
                </FormDescription>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 md:grid-cols-3">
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

        {selectedStages.length > 0 && <Separator />}

        <div className="space-y-4 max-h-[30vh] overflow-y-auto pr-2">
            {selectedStages.map((stage) => {
              const assignmentIndex = form.getValues('assignments').findIndex(a => a.type === stage);
              if (assignmentIndex === -1) return null;

              return (
                <Card key={stage}>
                    <CardHeader className="p-4">
                        <CardTitle className="text-base">{stage}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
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
            })}
        </div>
        
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit">{isEditMode ? 'Save Changes' : 'Add Task'}</Button>
        </div>
      </form>
    </Form>
  );
}
