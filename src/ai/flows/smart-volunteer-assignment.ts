'use server';

/**
 * @fileOverview A smart volunteer assignment AI agent.
 *
 * - suggestVolunteerAssignments - A function that suggests optimal volunteer assignments based on case requirements and volunteer attributes.
 * - SmartVolunteerAssignmentInput - The input type for the suggestVolunteerAssignments function.
 * - SmartVolunteerAssignmentOutput - The return type for the suggestVolunteerAssignments function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartVolunteerAssignmentInputSchema = z.object({
  caseDetails: z.string().describe('Detailed description of the case, including required help types, location, and urgency.'),
  volunteerProfiles: z.array(
    z.object({
      volunteerId: z.string().describe('Unique identifier for the volunteer.'),
      skills: z.string().describe('List of skills the volunteer possesses.'),
      availability: z.string().describe('Volunteer availability schedule.'),
      location: z.string().describe('Volunteer location.'),
      helpTypes: z.array(z.string()).describe('Types of help the volunteer can provide (e.g., home help, childcare, hospital visits).'),
    })
  ).describe('An array of volunteer profiles to consider for assignment.'),
});
export type SmartVolunteerAssignmentInput = z.infer<typeof SmartVolunteerAssignmentInputSchema>;

const SmartVolunteerAssignmentOutputSchema = z.array(
  z.object({
    volunteerId: z.string().describe('The volunteer ID of the suggested assignment.'),
    reason: z.string().describe('Explanation of why this volunteer is a good fit for the case.'),
  })
).describe('A list of suggested volunteer assignments with reasons.');
export type SmartVolunteerAssignmentOutput = z.infer<typeof SmartVolunteerAssignmentOutputSchema>;

export async function suggestVolunteerAssignments(input: SmartVolunteerAssignmentInput): Promise<SmartVolunteerAssignmentOutput> {
  return smartVolunteerAssignmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartVolunteerAssignmentPrompt',
  input: {schema: SmartVolunteerAssignmentInputSchema},
  output: {schema: SmartVolunteerAssignmentOutputSchema},
  prompt: `You are an expert in volunteer assignment, tasked with matching cases to the most suitable volunteers.

  Given the following case details:
  {{caseDetails}}

  And the following volunteer profiles:
  {{#each volunteerProfiles}}
  Volunteer ID: {{this.volunteerId}}
  Skills: {{this.skills}}
  Availability: {{this.availability}}
  Location: {{this.location}}
  Help Types: {{this.helpTypes}}
  {{/each}}

  Consider the volunteers' skills, availability, location, and the required help types for the case.
  Suggest a list of volunteer assignments, explaining why each volunteer is a good fit for the case.
  Ensure that the volunteer skills and available volunteer types are proper for the case requirements
  Output should be formatted as a JSON array of objects, where each object contains the volunteerId and the reasoning for the assignment.
  `,
});

const smartVolunteerAssignmentFlow = ai.defineFlow(
  {
    name: 'smartVolunteerAssignmentFlow',
    inputSchema: SmartVolunteerAssignmentInputSchema,
    outputSchema: SmartVolunteerAssignmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
