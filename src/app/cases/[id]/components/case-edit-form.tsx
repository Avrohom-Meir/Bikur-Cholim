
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
import { Textarea } from '@/components/ui/textarea';
import type { Case } from '@/lib/types';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().min(20, 'Description must be at least 20 characters long.'),
  specialRequirements: z.string().optional(),
  mobilityNeeds: z.string().optional(),
  requiredVehicle: z.string().optional(),
});

type CaseEditFormProps = {
  caseData: Case;
  onFormSubmit: (values: z.infer<typeof formSchema>) => void;
  setOpen: (open: boolean) => void;
};

export function CaseEditForm({ caseData, onFormSubmit, setOpen }: CaseEditFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: caseData.title,
      description: caseData.description,
      specialRequirements: caseData.specialRequirements || '',
      mobilityNeeds: caseData.mobilityNeeds || '',
      requiredVehicle: caseData.requiredVehicle || '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onFormSubmit(values);
    setOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-h-[70vh] overflow-y-auto pr-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Case Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Assistance for Johnson Family" {...field} />
              </FormControl>
              <FormDescription>A brief, descriptive title for the case.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Case Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Provide detailed information about the assistance needed..."
                  className="min-h-[120px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>Include all relevant details for the volunteer.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Separator />
        <div className="space-y-8">
            <FormField
              control={form.control}
              name="specialRequirements"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Special Requirements</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., dietary restrictions, allergies, language needs, etc."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>List any special needs or requirements for this case.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mobilityNeeds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobility Needs</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Wheelchair user, uses a walker, etc." {...field} />
                  </FormControl>
                  <FormDescription>Describe the mobility status and any equipment used.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="requiredVehicle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Required Vehicle</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Wheelchair-accessible van" {...field} />
                  </FormControl>
                  <FormDescription>Specify if a particular type of vehicle is needed for transport.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </Form>
  );
}
