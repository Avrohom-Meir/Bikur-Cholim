
import type { Volunteer, Driver, Case, Activity, CaseTask, SmsDispatch, SmsResponse } from './types';
import { PlaceHolderImages } from './placeholder-images';
import { Timestamp } from 'firebase/firestore';

const getAvatar = (seed: string) => PlaceHolderImages.find(img => img.id === `avatar${seed}`)?.imageUrl || 'https://picsum.photos/seed/default/100/100';

export const volunteers: Volunteer[] = [
  {
    id: 'vol-001',
    name: 'Alice Johnson',
    gender: 'Female',
    skills: 'Fluent in Spanish',
    availability: 'Mon, Wed, Fri mornings',
    location: 'Downtown',
    operatingAreas: ['Downtown', 'East Side'],
    helpTypes: ['Hospital Visits', 'Cooking'],
    qualifications: ['First Aid', 'CPR Certified'],
    avatarUrl: getAvatar('1'),
    phone: '555-0101',
    payments: [
      { id: 'pay-v-001', date: '2024-07-15', amount: 50, notes: 'Reimbursement for supplies' }
    ]
  },
  {
    id: 'vol-002',
    name: 'Bob Williams',
    gender: 'Male',
    skills: 'Experience with elderly care',
    availability: 'Weekends',
    location: 'North Suburbs',
    operatingAreas: ['North Suburbs'],
    helpTypes: ['Home Help', 'Arranging'],
    qualifications: [],
    avatarUrl: getAvatar('2'),
    phone: '555-0102',
  },
  {
    id: 'vol-003',
    name: 'Charlie Brown',
    gender: 'Male',
    skills: 'Professional chef',
    availability: 'Tue, Thu evenings',
    location: 'East Side',
    operatingAreas: ['East Side'],
    helpTypes: ['Cooking'],
    qualifications: [],
    avatarUrl: getAvatar('3'),
    phone: '555-0103',
  },
  {
    id: 'vol-004',
    name: 'Diana Miller',
    gender: 'Female',
    skills: 'Certified childcare provider',
    availability: 'All weekdays',
    location: 'Downtown',
    operatingAreas: ['Downtown', 'West Side'],
    helpTypes: ['Childcare', 'Home Help'],
    qualifications: ['Special Needs Care'],
    avatarUrl: getAvatar('4'),
    phone: '555-0104',
  },
  {
    id: 'vol-005',
    name: 'Ethan Davis',
    gender: 'Male',
    skills: 'Basic handyman skills',
    availability: 'Sat, Sun afternoons',
    location: 'West Side',
    operatingAreas: ['West Side'],
    helpTypes: ['Home Help', 'Arranging'],
    qualifications: [],
    avatarUrl: getAvatar('5'),
    phone: '555-0105',
  },
  {
    id: 'vol-006',
    name: 'Fiona Garcia',
    gender: 'Female',
    skills: 'Bilingual (English/Spanish)',
    availability: 'Mon-Fri 9am-5pm',
    location: 'North Suburbs',
    operatingAreas: ['North Suburbs', 'Downtown'],
    helpTypes: ['Hospital Visits', 'Arranging', 'Childcare'],
    qualifications: ['Social Worker', 'First Aid'],
    avatarUrl: getAvatar('6'),
    phone: '555-0106',
    payments: [
        { id: 'pay-v-002', date: '2024-08-01', amount: 120, notes: 'Monthly Stipend' }
    ]
  },
];

export const drivers: Driver[] = [
  {
    id: 'drv-001',
    name: 'George Harris',
    location: 'Downtown',
    operatingAreas: ['Downtown', 'East Side', 'West Side'],
    phone: '555-0201',
    carModel: 'Toyota Camry, Blue',
    carCapacity: 4,
    qualifications: ['Defensive Driving Course'],
    availability: 'Mon-Fri 8am-6pm',
    avatarUrl: getAvatar('7'),
    payments: [
      { id: 'pay-d-001', date: '2024-07-20', amount: 75.50, notes: 'Fuel reimbursement' }
    ]
  },
  {
    id: 'drv-002',
    name: 'Hannah Clark',
    location: 'East Side',
    operatingAreas: ['East Side'],
    phone: '555-0202',
    carModel: 'Honda CR-V, Silver',
    carCapacity: 4,
    qualifications: ['Wheelchair Assistance'],
    availability: 'Weekends',
    avatarUrl: getAvatar('8'),
  },
  {
    id: 'drv-003',
    name: 'Ian Martinez',
    location: 'West Side',
    operatingAreas: ['West Side', 'Downtown'],
    phone: '555-0203',
    carModel: 'Ford Focus, White',
    carCapacity: 4,
    qualifications: [],
    availability: 'Flexible',
    avatarUrl: getAvatar('5'),
  },
];

const caseTasks: CaseTask[] = [
    { 
        id: 'task-001', 
        caseId: 'case-001', 
        date: '2024-08-19', 
        title: 'Dinner Prep & Delivery', 
        status: 'Arranged', 
        assignments: [
            { type: 'Cooking', assignedTo: ['vol-003'] },
            { type: 'Transport', assignedTo: ['drv-001'] }
        ] 
    },
    { 
        id: 'task-002', 
        caseId: 'case-001', 
        date: '2024-08-21', 
        title: 'Dinner Prep & Delivery', 
        status: 'Partially Arranged', 
        assignments: [
            { type: 'Cooking', assignedTo: ['vol-001'] },
            { type: 'Transport', assignedTo: [] }
        ] 
    },
    { 
        id: 'task-003', 
        caseId: 'case-001', 
        date: '2024-08-23', 
        title: 'Dinner Prep & Delivery', 
        status: 'Open', 
        assignments: [
            { type: 'Cooking', assignedTo: [] },
            { type: 'Transport', assignedTo: [] }
        ]
    },
    { 
        id: 'task-004', 
        caseId: 'case-002', 
        date: '2024-08-20', 
        title: 'Afternoon Childcare', 
        status: 'Arranged', 
        assignments: [
            { type: 'School Run', assignedTo: ['drv-002'] },
            { type: 'Childcare', assignedTo: ['vol-004'] },
        ]
    },
    { 
        id: 'task-005', 
        caseId: 'case-002', 
        date: '2024-08-22', 
        title: 'Afternoon Childcare', 
        status: 'Partially Arranged', 
        assignments: [
            { type: 'School Run', assignedTo: [] },
            { type: 'Childcare', assignedTo: ['vol-004'] },
        ]
    },
    { 
        id: 'task-008', 
        caseId: 'case-003', 
        date: '2024-08-26', 
        title: 'Hospital Companion', 
        status: 'Arranged', 
        assignments: [
            { type: 'Hospital Visits', assignedTo: ['vol-001', 'vol-006'] }
        ]
    },
    { 
        id: 'task-010', 
        caseId: 'case-003', 
        date: '2024-08-30', 
        title: 'Hospital Companion', 
        status: 'Open',
        assignments: [
            { type: 'Hospital Visits', assignedTo: [] }
        ]
    },
];

export const cases: Case[] = [
  {
    id: 'case-001',
    title: 'Post-Surgery Meal Prep for Mrs. Smith',
    description: 'Mrs. Smith, an 80-year-old woman, needs meals prepared for one week following her knee surgery. She has no dietary restrictions but prefers simple, easy-to-digest food.',
    requiredHelp: ['Cooking'],
    status: 'Open',
    date: '2024-08-15',
    locations: [
      { type: 'Residence', address: '456 Oak Ave, East Side', contactName: 'Mrs. Smith', contactRelation: 'Self' },
      { type: 'Hospital', address: '789 Pine St, East Side General', ward: 'Surgical Recovery, Room 302', contactName: 'Nurse Johnson', contactRelation: 'Medical Staff'}
    ],
    nextOfKin: { name: 'John Smith', relation: 'Son', phone: '555-0301' },
    tasks: caseTasks.filter(t => t.caseId === 'case-001'),
    location: 'East Side',
    specialRequirements: ['Dietary Restrictions', 'Allergies'],
    mobilityNeeds: ['Uses Walker', 'Bed-ridden'],
    requiredVehicle: [],
    expenses: [
        { id: 'exp-001', date: '2024-08-16', amount: 25.50, description: 'Groceries for meal prep' },
        { id: 'exp-002', date: '2024-08-16', amount: 10.00, description: 'Toll fees for delivery' },
    ]
  },
  {
    id: 'case-002',
    title: 'Childcare for the Davis Family',
    description: 'A single mother needs help with her two children (ages 4 and 6) on Tuesday and Thursday afternoons while she attends job interviews.',
    requiredHelp: ['Childcare'],
    status: 'In Progress',
    assignedVolunteerId: 'vol-004',
    date: '2024-08-10',
    locations: [{ type: 'Residence', address: '123 Main St, Downtown', contactName: 'Jane Davis', contactRelation: 'Self' }],
    nextOfKin: { name: 'Mary Davis', relation: 'Grandmother', phone: '555-0302' },
    tasks: caseTasks.filter(t => t.caseId === 'case-002'),
    location: 'Downtown',
    specialRequirements: ['Pet Care'],
    mobilityNeeds: [],
    requiredVehicle: ['Car with Child Seat'],
  },
  {
    id: 'case-003',
    title: 'Hospital Visits for Mr. Lee',
    description: 'Mr. Lee is alone in the hospital and would appreciate some company. He enjoys talking about history and playing chess.',
    requiredHelp: ['Hospital Visits'],
    status: 'Open',
    date: '2024-08-12',
    locations: [{ type: 'Hospital', address: '101 Medical Plaza, Downtown Central Hospital', ward: 'Cardiology, Room 501', contactName: 'Mr. Lee', contactRelation: 'Self' }],
    nextOfKin: { name: 'Sue Lee', relation: 'Daughter', phone: '555-0303' },
    tasks: caseTasks.filter(t => t.caseId === 'case-003'),
    location: 'Downtown',
    specialRequirements: [],
    mobilityNeeds: ['Wheelchair User'],
    requiredVehicle: ['Wheelchair Accessible Van'],
  },
  {
    id: 'case-004',
    title: 'Organize Donation Drive',
    description: 'Need help sorting and organizing donated items for the upcoming community charity event. The event is next month.',
    requiredHelp: ['Arranging', 'Home Help'],
    status: 'Closed',
    assignedVolunteerId: 'vol-002',
    date: '2024-07-20',
    locations: [{ type: 'Other', address: '202 Community Hall, North Suburbs', contactName: 'Event Coordinator', contactRelation: 'Staff' }],
    nextOfKin: { name: 'N/A', relation: '', phone: '' },
    tasks: [],
    location: 'North Suburbs',
    specialRequirements: [],
    mobilityNeeds: [],
    requiredVehicle: [],
  },
];

export const activities: Activity[] = [
    { id: 'act-001', caseId: 'case-002', actorId: 'vol-004', type: 'volunteering', details: 'Provided childcare for 2 hours.', date: '2024-08-11' },
    { id: 'act-002', caseId: 'case-002', actorId: 'drv-001', type: 'driving', details: 'Transport from home to interview.', date: '2024-08-11' },
    { id: 'act-003', caseId: 'case-004', actorId: 'vol-002', type: 'volunteering', details: 'Sorted donations for 4 hours.', date: '2024-07-22' },
    { id: 'act-004', caseId: 'case-001', actorId: 'vol-003', type: 'volunteering', details: 'Prepared and delivered meals.', date: '2024-08-16' },
    { id: 'act-005', caseId: 'case-003', actorId: 'vol-001', type: 'volunteering', details: 'Visited and played chess.', date: '2024-08-13' },
    { id: 'act-006', caseId: 'case-003', actorId: 'vol-006', type: 'volunteering', details: 'Visited and provided company.', date: '2024-08-15' },
    { id: 'act-007', caseId: 'case-002', type: 'status_change', details: 'Status changed to In Progress.', date: '2024-08-10' },
];


export const smsDispatches: SmsDispatch[] = [
    {
      id: 'sms-d-001',
      caseId: 'QPJnHVSwoN5fYCO8oQ9B',
      taskId: 'task-seed-1',
      taskStage: 'Cooking',
      recipients: [
        { id: 'vol-001', name: 'Alice Johnson', phone: '555-0101', type: 'volunteer' },
        { id: 'vol-003', name: 'Charlie Brown', phone: '555-0103', type: 'volunteer' }
      ],
      message: 'URGENT HELP NEEDED for case: "Post-Surgery Meal Prep for Mrs. Smith" on Friday, August 23rd.\n\nTask: Cooking\n\nPlease reply "YES QPJnHVS" or "NO QPJnHVS" if you can help.',
      date: Timestamp.fromDate(new Date('2024-08-22T09:00:00')),
      status: 'Sent',
    },
    {
      id: 'sms-d-002',
      caseId: 'QPJnHVSwoN5fYCO8oQ9B',
      taskId: 'task-seed-2',
      taskStage: 'Transport',
      recipients: [
        { id: 'drv-001', name: 'George Harris', phone: '555-0201', type: 'driver' },
        { id: 'drv-003', name: 'Ian Martinez', phone: '555-0203', type: 'driver' }
      ],
      message: 'URGENT HELP NEEDED for case: "Post-Surgery Meal Prep for Mrs. Smith" on Friday, August 23rd.\n\nTask: Transport\n\nPlease reply "YES QPJnHVS" or "NO QPJnHVS" if you can help.',
      date: Timestamp.fromDate(new Date('2024-08-22T09:05:00')),
      status: 'Sent',
    }
  ];
  
  export const smsResponses: SmsResponse[] = [
    {
      id: 'sms-r-001',
      dispatchId: 'sms-d-001',
      caseId: 'QPJnHVSwoN5fYCO8oQ9B',
      taskId: 'task-seed-1',
      responderId: 'vol-003',
      responderType: 'volunteer',
      response: 'Accepted',
      date: Timestamp.fromDate(new Date('2024-08-22T09:15:00')),
    },
    {
      id: 'sms-r-002',
      dispatchId: 'sms-d-001',
      caseId: 'QPJnHVSwoN5fYCO8oQ9B',
      taskId: 'task-seed-1',
      responderId: 'vol-001',
      responderType: 'volunteer',
      response: 'Pending',
      date: Timestamp.fromDate(new Date('2024-08-22T09:00:00')),
    },
    {
      id: 'sms-r-003',
      dispatchId: 'sms-d-002',
      caseId: 'QPJnHVSwoN5fYCO8oQ9B',
      taskId: 'task-seed-2',
      responderId: 'drv-001',
      responderType: 'driver',
      response: 'Pending',
      date: Timestamp.fromDate(new Date('2024-08-22T09:05:00')),
    },
     {
      id: 'sms-r-004',
      dispatchId: 'sms-d-002',
      caseId: 'QPJnHVSwoN5fYCO8oQ9B',
      taskId: 'task-seed-2',
      responderId: 'drv-003',
      responderType: 'driver',
      response: 'Pending',
      date: Timestamp.fromDate(new Date('2024-08-22T09:05:00')),
    },
  ];

