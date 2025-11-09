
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
import { Checkbox } from '@/components/ui/checkbox';
import { mobilityNeedTypes, requiredVehicleTypes, specialRequirementTypes } from '@/lib/types';

const formSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().min(20, 'Description must be at least 20 characters long.'),
  specialRequirements: z.array(z.string()),
  mobilityNeeds: z.array(z.string()),
  requiredVehicle: z.array(z.string()),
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
      specialRequirements: caseData.specialRequirements || [],
      mobilityNeeds: caseData.mobilityNeeds || [],
      requiredVehicle: caseData.requiredVehicle || [],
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
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Special Requirements</FormLabel>
                    <FormDescription>Select all that apply.</FormDescription>
                  </div>
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    {specialRequirementTypes.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="specialRequirements"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(item)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, item])
                                    : field.onChange(field.value?.filter((value) => value !== item));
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
            <FormField
              control={form.control}
              name="mobilityNeeds"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Mobility Needs</FormLabel>
                    <FormDescription>Select all that apply.</FormDescription>
                  </div>
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    {mobilityNeedTypes.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="mobilityNeeds"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(item)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, item])
                                    : field.onChange(field.value?.filter((value) => value !== item));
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
            <FormField
              control={form.control}
              name="requiredVehicle"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Required Vehicle</FormLabel>
                    <FormDescription>Select all that apply.</FormDescription>
                  </div>
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    {requiredVehicleTypes.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="requiredVehicle"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(item)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, item])
                                    : field.onChange(field.value?.filter((value) => value !== item));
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
