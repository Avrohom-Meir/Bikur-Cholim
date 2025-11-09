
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
import type { Volunteer, QualificationType } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';
import { helpTypes, qualificationTypes } from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  phone: z.string().min(10, 'A valid phone number is required.'),
  gender: z.enum(['Male', 'Female', 'Other']),
  location: z.string().min(2, 'Location is required.'),
  operatingAreas: z.array(z.string()).min(1, 'At least one operating area is required.'),
  availability: z.string().min(5, 'Availability details are required.'),
  skills: z.string(),
  helpTypes: z.array(z.string()).refine(value => value.some(item => item), {
    message: 'You have to select at least one help type.',
  }),
  qualifications: z.array(z.string()),
  avatarUrl: z.string().url().optional().or(z.literal('')),
});

type VolunteerFormProps = {
  initialData?: Volunteer;
  onFormSubmit: (values: z.infer<typeof formSchema>) => void;
  setOpen: (open: boolean) => void;
  isEditMode?: boolean;
};

export function VolunteerForm({ initialData, onFormSubmit, setOpen, isEditMode = false }: VolunteerFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name || '',
      phone: initialData?.phone || '',
      gender: initialData?.gender || 'Female',
      location: initialData?.location || '',
      operatingAreas: initialData?.operatingAreas || [],
      availability: initialData?.availability || '',
      skills: initialData?.skills || '',
      helpTypes: initialData?.helpTypes || [],
      qualifications: initialData?.qualifications || [],
      avatarUrl: initialData?.avatarUrl || '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onFormSubmit(values);
    setOpen(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-h-[70vh] overflow-y-auto pr-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., Jane Doe" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., 555-123-4567" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
             <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a gender" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Primary Location</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., Downtown" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
                control={form.control}
                name="operatingAreas"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Operating Areas</FormLabel>
                        <FormControl>
                            <Input 
                                placeholder="e.g., Downtown, East Side" 
                                value={Array.isArray(field.value) ? field.value.join(', ') : field.value} 
                                onChange={(e) => field.onChange(e.target.value.split(',').map(s => s.trim()))} 
                            />
                        </FormControl>
                        <FormDescription>Comma-separated list of areas.</FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="avatarUrl"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Avatar URL</FormLabel>
                        <FormControl>
                            <Input placeholder="https://..." {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <FormField
            control={form.control}
            name="availability"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Availability</FormLabel>
                <FormControl>
                    <Textarea placeholder="e.g., Mon, Wed, Fri mornings" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="skills"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Additional Skills</FormLabel>
                <FormControl>
                    <Textarea placeholder="e.g., Fluent in French, Experience with children with autism" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <Separator />

        <FormField
          control={form.control}
          name="helpTypes"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel className="text-base">Preferred Help Types</FormLabel>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {helpTypes.map((item) => (
                  <FormField
                    key={item}
                    control={form.control}
                    name="helpTypes"
                    render={({ field }) => (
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
                                : field.onChange(field.value?.filter(
                                      (value) => value !== item
                                    ));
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

        <Separator />

        <FormField
          control={form.control}
          name="qualifications"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel className="text-base">Qualifications</FormLabel>
              </div>
              <div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
                {qualificationTypes.map((item) => (
                  <FormField
                    key={item}
                    control={form.control}
                    name="qualifications"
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

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit">{isEditMode ? 'Save Changes' : 'Create Volunteer'}</Button>
        </div>
      </form>
    </Form>
  );
}
