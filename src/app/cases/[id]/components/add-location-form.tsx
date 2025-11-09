'use client';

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
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const locationSchema = z.object({
  type: z.enum(['Hospital', 'Residence', 'Other']),
  address: z.string().min(5, 'Address must be at least 5 characters.'),
  ward: z.string().optional(),
  contactName: z.string().min(2, 'Contact name is required.'),
  contactRelation: z.string().min(2, 'Contact relation is required.'),
});

type AddLocationFormProps = {
  onLocationAdd: (values: z.infer<typeof locationSchema>) => void;
  setOpen: (open: boolean) => void;
};

export function AddLocationForm({ onLocationAdd, setOpen }: AddLocationFormProps) {
  const form = useForm<z.infer<typeof locationSchema>>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      type: 'Residence',
      address: '',
      ward: '',
      contactName: '',
      contactRelation: '',
    },
  });

  const locationType = form.watch('type');

  function onSubmit(values: z.infer<typeof locationSchema>) {
    onLocationAdd(values);
    setOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a location type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Residence">Residence</SelectItem>
                  <SelectItem value="Hospital">Hospital</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Textarea placeholder="123 Main St, Anytown USA" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {locationType === 'Hospital' && (
          <FormField
            control={form.control}
            name="ward"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ward / Room</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Cardiology, Room 501" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="contactName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contact Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Jane Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="contactRelation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contact's Relation</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Self, Daughter, Nurse" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit">Add Location</Button>
        </div>
      </form>
    </Form>
  );
}
