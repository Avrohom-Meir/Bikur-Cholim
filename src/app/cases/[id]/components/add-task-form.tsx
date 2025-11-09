'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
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
import { daysOfWeek } from '@/lib/types';
import { drivers, volunteers } from '@/lib/data';
import { PlusCircle, Trash2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { MultiSelect } from '@/components/ui/multi-select';

const assignmentSchema = z.object({
  type: z.string().min(1, 'Stage title is required.'),
  assignedTo: z.array(z.string()).min(1, 'At least one person must be assigned.'),
});

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  day: z.string().min(1, 'Please select a day.'),
  assignments: z.array(assignmentSchema).min(1, 'At least one assignment stage is required.'),
});

type AddTaskFormProps = {
  caseId: string;
  onTaskAdd: (values: z.infer<typeof formSchema>) => void;
  setOpen: (open: boolean) => void;
};

const allPersonnel = [
  ...volunteers.map(v => ({ value: v.id, label: `${v.name} (Volunteer)` })),
  ...drivers.map(d => ({ value: d.id, label: `${d.name} (Driver)` })),
];

export function AddTaskForm({ caseId, onTaskAdd, setOpen }: AddTaskFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      day: '',
      assignments: [{ type: '', assignedTo: [] }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'assignments',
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

        <div>
            <h3 className="text-lg font-medium">Task Stages</h3>
            <FormDescription>
                Break the task into one or more stages, and assign people to each.
            </FormDescription>
        </div>

        <div className="space-y-4">
            {fields.map((field, index) => (
                <div key={field.id} className="space-y-4 rounded-md border p-4 relative">
                    <FormField
                        control={form.control}
                        name={`assignments.${index}.type`}
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Stage Title</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Cooking or Transport" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name={`assignments.${index}.assignedTo`}
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Assign To</FormLabel>
                                <FormControl>
                                    <MultiSelect
                                        options={allPersonnel}
                                        selected={field.value}
                                        onChange={field.onChange}
                                        placeholder='Select volunteers or drivers...'
                                     />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {fields.length > 1 && (
                         <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                            onClick={() => remove(index)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            ))}
        </div>
        <FormMessage>{form.formState.errors.assignments?.message}</FormMessage>


        <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => append({ type: '', assignedTo: [] })}
        >
            <PlusCircle className="mr-2 h-4 w-4" /> Add Stage
        </Button>

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit">Add Task</Button>
        </div>
      </form>
    </Form>
  );
}
