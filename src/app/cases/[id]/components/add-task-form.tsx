
'use client';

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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { daysOfWeek, taskTypes } from '@/lib/types';
import { drivers, volunteers } from '@/lib/data';
import { ListFilter, User, Car } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

const allPersonnel = [
  ...volunteers.map(v => ({ ...v, type: 'volunteer' as const })),
  ...drivers.map(d => ({...d, type: 'driver' as const}))
];

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  taskType: z.string().min(1, 'Please select a task type.'),
  day: z.string().min(1, 'Please select a day.'),
  assignedTo: z.array(z.string()).optional(),
});

type AddTaskFormProps = {
  caseId: string;
  onTaskAdd: (values: z.infer<typeof formSchema>) => void;
  setOpen: (open: boolean) => void;
};

export function AddTaskForm({ caseId, onTaskAdd, setOpen }: AddTaskFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      taskType: '',
      day: '',
      assignedTo: [],
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onTaskAdd(values);
    setOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Task Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Prepare dinner for the family" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
            control={form.control}
            name="taskType"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Task Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a type" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {taskTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                        {type}
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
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
        </div>
        
        <FormField
          control={form.control}
          name="assignedTo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Assign To</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start font-normal">
                        <ListFilter className="mr-2 h-4 w-4" />
                        Select Volunteers or Drivers
                        {field.value && field.value.length > 0 && (
                            <span className="ml-auto rounded-full bg-secondary px-2 text-xs">
                                {field.value.length} selected
                            </span>
                        )}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <ScrollArea className="h-72">
                        <div className="p-4 space-y-2">
                        {allPersonnel.map((person) => (
                            <div key={person.id} className="flex items-center space-x-2">
                                <Checkbox
                                    id={`person-${person.id}`}
                                    checked={field.value?.includes(person.id)}
                                    onCheckedChange={(checked) => {
                                    const newValue = field.value || [];
                                    return checked
                                        ? field.onChange([...newValue, person.id])
                                        : field.onChange(
                                            newValue.filter(
                                            (value) => value !== person.id
                                            )
                                        );
                                    }}
                                />
                                <label
                                htmlFor={`person-${person.id}`}
                                className="text-sm font-medium leading-none flex items-center gap-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                    {person.type === 'volunteer' ? <User className="h-4 w-4 text-primary" /> : <Car className="h-4 w-4 text-blue-500" />}
                                    {person.name}
                                </label>
                            </div>
                        ))}
                        </div>
                    </ScrollArea>
                </PopoverContent>
              </Popover>
              <FormDescription>
                You can assign one or more people to this task. Leave blank if the task is open.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Add Task</Button>
        </div>
      </form>
    </Form>
  );
}
