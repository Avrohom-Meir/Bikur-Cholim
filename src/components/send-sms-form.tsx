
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
import { Case, CaseTask, Driver, SmsDispatch, SmsResponse, Volunteer } from '@/lib/types';
import { MultiSelect, MultiSelectOption } from './ui/multi-select';
import { format } from 'date-fns';
import { Timestamp, collection } from 'firebase/firestore';
import { Send } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { sendSms } from '@/ai/flows/sms-flow';

const formSchema = z.object({
  recipients: z.array(z.string()).min(1, 'You must select at least one recipient.'),
  message: z.string().min(20, 'Message must be at least 20 characters.'),
});

type SendSmsFormProps = {
  task: CaseTask;
  stage: string;
  caseData: Case;
  setOpen: (open: boolean) => void;
};

const isDriverTask = (taskType: string) => {
    return ['Transport', 'School Run'].includes(taskType);
}

export function SendSmsForm({ task, stage, caseData, setOpen }: SendSmsFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  // Fetch live volunteers and drivers
  const volunteersCollection = useMemoFirebase(() => collection(firestore, 'volunteers'), [firestore]);
  const { data: volunteers } = useCollection<Volunteer>(volunteersCollection);
  
  const driversCollection = useMemoFirebase(() => collection(firestore, 'drivers'), [firestore]);
  const { data: drivers } = useCollection<Driver>(driversCollection);

  const getTaskDate = () => {
    if (!task.date) return new Date();
    return task.date instanceof Timestamp ? task.date.toDate() : new Date(task.date);
  }

  const generateDefaultMessage = () => {
    const taskDate = format(getTaskDate(), 'EEEE, MMMM do');
    // Using a simpler ID for SMS replies
    const replyId = caseData.id.substring(0, 4).toLowerCase();
    let message = `URGENT HELP NEEDED for case: "${caseData.title}" on ${taskDate}.\n\n`;
    message += `Task: ${stage}\n`;

    const assignment = task.assignments.find(a => a.type === stage);
    if (assignment?.startTime) {
        message += `Time: ${assignment.startTime}`;
        if (assignment.endTime) {
            message += ` - ${assignment.endTime}`;
        }
        message += `\n`;
    }
    
    message += `\nPlease reply "YES ${replyId}" or "NO ${replyId}" if you can help. Case ID for your reference: ${caseData.id}`;
    return message;
  }

  const [personnelOptions, setPersonnelOptions] = React.useState<MultiSelectOption[]>([]);
  const [allPersonnel, setAllPersonnel] = React.useState<(Volunteer | Driver)[]>([]);
  
  React.useEffect(() => {
    const isDriver = isDriverTask(stage);
    const personnelData = isDriver ? drivers : volunteers;
    
    if (personnelData) {
        setAllPersonnel(personnelData);
        setPersonnelOptions(personnelData.map(p => ({ value: p.id, label: `${p.name} (${p.phone})` })));
    }
  }, [stage, volunteers, drivers]);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recipients: [],
      message: generateDefaultMessage(),
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const selectedPersonnel = allPersonnel.filter(p => values.recipients.includes(p.id));
    
    const dispatchData: Omit<SmsDispatch, 'id'> = {
        caseId: caseData.id,
        taskId: task.id,
        taskStage: stage,
        recipients: selectedPersonnel.map(p => ({ 
            id: p.id, 
            name: p.name, 
            phone: p.phone,
            type: isDriverTask(stage) ? 'driver' : 'volunteer'
        })),
        message: values.message,
        date: Timestamp.now(),
        status: 'Sent',
    }

    const dispatchRef = await addDocumentNonBlocking(collection(firestore, 'dispatches'), dispatchData);
    
    if (dispatchRef) {
        // Create pending responses and send SMS for each recipient
        const responseCollection = collection(firestore, 'responses');
        for (const recipient of dispatchData.recipients) {
            const responseData: Omit<SmsResponse, 'id'> = {
                dispatchId: dispatchRef.id,
                caseId: caseData.id,
                taskId: task.id,
                responderId: recipient.id,
                responderType: recipient.type,
                response: 'Pending',
                date: Timestamp.now(),
            };
            // Create the pending response doc
            await addDocumentNonBlocking(responseCollection, responseData);
            
            // Call the backend flow to send the actual SMS
            await sendSms(recipient.phone, values.message);
        }
    }
    
    toast({
      title: 'SMS Dispatched!',
      description: `Your request has been sent to ${values.recipients.length} person(s) and logged.`,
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
