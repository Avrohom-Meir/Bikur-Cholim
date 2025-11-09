export const helpTypes = [
  'Home Help',
  'Childcare',
  'Hospital Visits',
  'Cooking',
  'Arranging',
] as const;

export type HelpType = (typeof helpTypes)[number];

export type Volunteer = {
  id: string;
  name: string;
  gender: 'Male' | 'Female' | 'Other';
  skills: string;
  availability: string;
  location: string;
  helpTypes: HelpType[];
  avatarUrl: string;
  phone: string;
};

export type Driver = {
  id: string;
  name: string;
  location: string;
  phone: string;
  carDetails: string;
  availability: string;
  avatarUrl: string;
};

export type Case = {
  id: string;
  title: string;
  description: string;
  location: string;
  requiredHelp: HelpType[];
  status: 'Open' | 'In Progress' | 'Closed';
  assignedVolunteerId?: string;
  date: string;
};

export type SmsResponse = {
  id: string;
  caseId: string;
  volunteerId: string;
  response: 'Accepted' | 'Declined';
  day: string;
  helpType: HelpType;
};
