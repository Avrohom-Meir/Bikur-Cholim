
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { SmsDispatch } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Send } from 'lucide-react';

const formSchema = z.object({
  dispatchId: z.string({ required_error: 'Please select a dispatch.' }),
  recipientId: z.string({ required_error: 'Please select a recipient.' }),
  response: z.enum(['yes', 'no'], { required_error: 'Please select a response.' }),
});

export function SmsTestClient({ dispatches }: { dispatches: SmsDispatch[] }) {
  const [selectedDispatch, setSelectedDispatch] = React.useState<SmsDispatch | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const handleDispatchChange = (dispatchId: string) => {
    const dispatch = dispatches.find(d => d.id === dispatchId) || null;
    setSelectedDispatch(dispatch);
    form.setValue('dispatchId', dispatchId);
    form.resetField('recipientId'); // Reset recipient when dispatch changes
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    const dispatch = dispatches.find(d => d.id === values.dispatchId);
    const recipient = dispatch?.recipients.find(r => r.id === values.recipientId);

    if (!dispatch || !recipient) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not find dispatch or recipient.' });
      setIsLoading(false);
      return;
    }

    const caseIdPrefix = dispatch.caseId.substring(0, 4).toLowerCase();
    const body = `${values.response} ${caseIdPrefix}`;

    try {
      const response = await fetch('/api/sms/receive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: recipient.phone, body }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }
      
      const result = await response.json();

      if (result.success) {
        toast({
            title: 'Simulation Successful!',
            description: `Successfully simulated a "${values.response.toUpperCase()}" reply from ${recipient.name}. Check the SMS Log to see the change.`,
        });
        form.reset();
        setSelectedDispatch(null);
      } else {
        throw new Error(result.error || 'An unknown error occurred.');
      }

    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Simulation Failed',
            description: error.message || 'Could not simulate SMS. See console for details.',
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>Simulate Incoming SMS</CardTitle>
          <CardDescription>
            This tool allows you to simulate an SMS reply from a volunteer or driver for a pending request. This will call the `/api/sms/receive` endpoint just like a real SMS provider would.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="dispatchId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pending SMS Dispatch</FormLabel>
                    <Select onValueChange={handleDispatchChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a sent request to reply to..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {dispatches.map(d => (
                          <SelectItem key={d.id} value={d.id}>
                            {d.taskStage} for Case {d.caseId.substring(0, 8)}... ({d.recipients.length} recipients)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {selectedDispatch && (
                <FormField
                  control={form.control}
                  name="recipientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Simulate Reply From</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a person who is replying..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {selectedDispatch.recipients.map(r => (
                            <SelectItem key={r.id} value={r.id}>
                              {r.name} ({r.phone})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="response"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Response</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex items-center gap-6"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="yes" />
                          </FormControl>
                          <FormLabel className="font-normal">Yes (Accept)</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="no" />
                          </FormControl>
                          <FormLabel className="font-normal">No (Decline)</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading || !selectedDispatch}>
                <Send className='mr-2 h-4 w-4' />
                {isLoading ? 'Simulating...' : 'Simulate Incoming SMS'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
