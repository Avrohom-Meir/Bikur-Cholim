
import { Timestamp } from "firebase/firestore";

export const helpTypes = [
  'Home Help',
  'Childcare',
  'Hospital Visits',
  'Cooking',
  'Arranging',
] as const;

export type HelpType = (typeof helpTypes)[number];

export const taskTypes = [
    'Transport',
    'Cooking',
    'Cleaning',
    'Childcare',
    'Shopping',
    'Appointment Escort',
    'Home Visit',
    'Overnight Stay',
    'School Run',
    'Washing',
    'Bathing',
    'Recreation',
    'Other',
] as const;

export type TaskType = (typeof taskTypes)[number];

export const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export type DayOfWeek = (typeof daysOfWeek)[number];

export const locationTypes = ['Residence', 'Hospital', 'Clinic', 'Synagogue', 'School', 'Other'] as const;
export type LocationType = (typeof locationTypes)[number];

export const specialRequirementTypes = ['Dietary Restrictions', 'Allergies', 'Language Barrier', 'Pet Care', 'Cognitive Impairment'] as const;
export type SpecialRequirementType = typeof specialRequirementTypes[number];

export const mobilityNeedTypes = ['Wheelchair User', 'Uses Walker', 'Bed-ridden', 'Vision Impaired', 'Hearing Impaired'] as const;
export type MobilityNeedType = typeof mobilityNeedTypes[number];

export const requiredVehicleTypes = ['Wheelchair Accessible Van', 'Car with Child Seat', 'Standard Car'] as const;
export type RequiredVehicleType = typeof requiredVehicleTypes[number];

export const qualificationTypes = ['First Aid', 'CPR Certified', 'Nurse', 'Social Worker', 'Psychologist', 'Special Needs Care', 'Palliative Care', 'Defensive Driving Course', 'Wheelchair Assistance'] as const;
export type QualificationType = typeof qualificationTypes[number];

export type TaskAssignment = {
    type: string;
    assignedTo: string[]; // volunteerId or driverId
    startTime?: string;
    endTime?: string;
};

export type CaseTask = {
  id:string;
  caseId: string;
  date: string | Timestamp; // YYYY-MM-DD
  title: string;
  status: 'Open' | 'Partially Arranged' | 'Arranged';
  assignments: TaskAssignment[];
  day?: DayOfWeek; // Kept for backwards compatibility
};

export type Payment = {
    id: string;
    date: string | Timestamp; // YYYY-MM-DD
    amount: number;
    notes: string;
}

export type Volunteer = {
  id: string;
  name: string;
  gender: 'Male' | 'Female' | 'Other';
  skills: string;
  availability: string;
  location: string;
  operatingAreas: string[];
  helpTypes: HelpType[];
  qualifications: QualificationType[];
  avatarUrl: string;
  phone: string;
  payments?: Payment[];
};

export type Driver = {
  id: string;
  name: string;
  location: string;
  operatingAreas: string[];
  phone: string;
  carModel: string;
  carCapacity: number;
  qualifications: QualificationType[];
  availability: string;
  avatarUrl: string;
  payments?: Payment[];
};

export type CaseLocation = {
    type: LocationType;
    address: string;
    ward?: string;
    contactName: string;
    contactRelation: string;
}

export type NextOfKin = {
    name: string;
    relation: string;
    phone: string;
}

export type CaseExpense = {
    id: string;
    date: string | Timestamp;
    amount: number;
    description: string;
}

export type Case = {
  id: string;
  title: string;
  description: string;
  requiredHelp: HelpType[];
  status: 'Open' | 'In Progress' | 'Closed';
  assignedVolunteerId?: string;
  date: string | Timestamp;
  locations?: CaseLocation[];
  nextOfKin?: NextOfKin;
  location: string; // Keeping this for backwards compatibility with smart-assign for now
  tasks?: CaseTask[];
  specialRequirements: SpecialRequirementType[];
  mobilityNeeds: MobilityNeedType[];
  requiredVehicle: RequiredVehicleType[];
  expenses?: CaseExpense[];
};

export type SmsDispatch = {
    id: string;
    caseId: string;
    taskId: string;
    taskStage: string;
    recipients: { id: string, name: string, phone: string, type: 'volunteer' | 'driver'}[];
    message: string;
    date: Timestamp;
    status: 'Sent' | 'Completed' | 'Archived';
}

export type SmsResponse = {
  id: string;
  dispatchId: string;
  caseId: string;
  taskId: string;
  responderId: string; // volunteerId or driverId
  responderType: 'volunteer' | 'driver';
  response: 'Accepted' | 'Declined' | 'Pending';
  date: Timestamp;
};

export type Activity = {
    id: string;
    caseId: string;
    actorId?: string; // Could be a volunteer or a driver
    type: 'volunteering' | 'driving' | 'status_change' | 'note';
    details: string;
    date: string | Timestamp;
}
