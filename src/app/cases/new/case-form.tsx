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
import { Checkbox } from '@/components/ui/checkbox';
import { helpTypes, type HelpType } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const formSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters long.'),
  location: z.string().min(2, 'Location is required.'),
  requiredHelp: z
    .array(z.string())
    .refine((value) => value.some((item) => item), {
      message: 'You have to select at least one help type.',
    }),
});

export function CaseForm() {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      location: '',
      requiredHelp: [],
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // In a real app, you'd send this data to your server.
    console.log(values);
    toast({
      title: 'Case Created Successfully!',
      description: 'The new case has been added to the system.',
    });
    // Redirect to cases page after successful submission
    router.push('/cases');
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Downtown, North Suburbs" {...field} />
              </FormControl>
              <FormDescription>The general area or neighborhood for this case.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="requiredHelp"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel className="text-base">Required Help Types</FormLabel>
                <FormDescription>
                  Select all types of assistance needed for this case.
                </FormDescription>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {helpTypes.map((item) => (
                  <FormField
                    key={item}
                    control={form.control}
                    name="requiredHelp"
                    render={({ field }) => {
                      return (
                        <FormItem
                          key={item}
                          className="flex flex-row items-start space-x-3 space-y-0"
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(item)}
                              onCheckedChange={(checked) => {
                                return checked
                                  ? field.onChange([...field.value, item])
                                  : field.onChange(
                                      field.value?.filter(
                                        (value) => value !== item
                                      )
                                    );
                              }}
                            />
                          </FormControl>
                          <FormLabel className="font-normal">{item}</FormLabel>
                        </FormItem>
                      );
                    }}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Create Case</Button>
      </form>
    </Form>
  );
}
