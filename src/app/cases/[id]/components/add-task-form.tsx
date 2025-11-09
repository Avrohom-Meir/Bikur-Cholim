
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
import { daysOfWeek } from '@/lib/types';

// Simplified form for now
const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  day: z.string().min(1, 'Please select a day.'),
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
      day: '',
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
                <Input placeholder="e.g., Evening Help for the Family" {...field} />
              </FormControl>
              <FormDescription>
                Give a clear name for the overall task. You can add specific assignments later.
              </FormDescription>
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
        <div className='p-4 text-center text-sm text-muted-foreground bg-secondary rounded-md'>
            Detailed assignment functionality will be added in a future step. For now, you can add a task with a title and day.
        </div>

        <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Add Task</Button>
        </div>
      </form>
    </Form>
  );
}
