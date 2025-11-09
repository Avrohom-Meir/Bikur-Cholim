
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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Case, CaseTask, Driver, Volunteer } from '@/lib/types';
import { drivers, volunteers } from '@/lib/data';
import { MultiSelect, MultiSelectOption } from './ui/multi-select';
import { format } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import { Send } from 'lucide-react';

const formSchema = z.object({
  recipients: z.array(z.string()).min(1, 'You must select at least one recipient.'),
  message: z.string().min(20, 'Message must be at least 20 characters.'),
});

type SendSmsFormProps = {
  task: CaseTask;
  stage: string;
  caseTitle: string;
  setOpen: (open: boolean) => void;
};

// This is a placeholder for a real API call to check if a task type is driver-related.
const isDriverTask = (taskType: string) => {
    return ['Transport', 'School Run'].includes(taskType);
}

export function SendSmsForm({ task, stage, caseTitle, setOpen }: SendSmsFormProps) {
  const { toast } = useToast();

  const getTaskDate = () => {
    if (!task.date) return new Date();
    return task.date instanceof Timestamp ? task.date.toDate() : new Date(task.date);
  }

  const generateDefaultMessage = () => {
    const taskDate = format(getTaskDate(), 'EEEE, MMMM do');
    let message = `URGENT HELP NEEDED for case: "${caseTitle}" on ${taskDate}.\n\n`;
    message += `Task: ${stage}\n`;

    const assignment = task.assignments.find(a => a.type === stage);
    if (assignment?.startTime) {
        message += `Time: ${assignment.startTime}`;
        if (assignment.endTime) {
            message += ` - ${assignment.endTime}`;
        }
        message += `\n`;
    }
    
    message += `\nPlease reply "YES [Case ID]" or "NO [Case ID]" if you can help. Case ID: ${task.caseId.split('-')[1]}`;
    return message;
  }

  const [personnelOptions, setPersonnelOptions] = React.useState<MultiSelectOption[]>([]);
  
  React.useEffect(() => {
    if (isDriverTask(stage)) {
        setPersonnelOptions(drivers.map(d => ({ value: d.id, label: `${d.name} (${d.phone})` })));
    } else {
        setPersonnelOptions(volunteers.map(v => ({ value: v.id, label: `${v.name} (${v.phone})` })));
    }
  }, [stage]);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recipients: [],
      message: generateDefaultMessage(),
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // In a real app, you would integrate with an SMS gateway API here.
    // For now, we'll just log it and show a success message.
    console.log('Simulating SMS Send:', values);
    
    toast({
      title: 'SMS Dispatched!',
      description: `Your request has been sent to ${values.recipients.length} person(s).`,
    });
    setOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="recipients"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recipients</FormLabel>
              <FormControl>
                <MultiSelect
                    options={personnelOptions}
                    selected={field.value}
                    onChange={field.onChange}
                    placeholder="Select recipients..."
                />
              </FormControl>
              <FormDescription>Select the volunteers or drivers to send this request to.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Message</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter your SMS message here..."
                  className="min-h-[150px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit">
            <Send className="mr-2 h-4 w-4" />
            Send to {form.watch('recipients').length} Person(s)
          </Button>
        </div>
      </form>
    </Form>
  );
}