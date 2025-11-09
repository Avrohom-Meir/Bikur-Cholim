import {
  HeartHandshake,
  Home,
  Baby,
  Hospital,
  ChefHat,
  ClipboardList,
  LucideProps,
  Car,
  CircleHelp,
  ShoppingBasket,
  Stethoscope,
  Bed,
  Bus,
  WashingMachine,
  ShowerHead,
  PartyPopper,
} from 'lucide-react';
import type { HelpType, TaskType } from '@/lib/types';

export const AppLogo = (props: LucideProps) => (
  <HeartHandshake {...props} />
);

const helpTypeIcons: Record<string, React.ElementType> = {
  'Home Help': Home,
  'Childcare': Baby,
  'Hospital Visits': Hospital,
  'Cooking': ChefHat,
  'Arranging': ClipboardList,
  'Transport': Car,
  'School Run': Bus,
  'Shopping': ShoppingBasket,
  'Appointment Escort': Stethoscope,
  'Overnight Stay': Bed,
  'Washing': WashingMachine,
  'Bathing': ShowerHead,
  'Recreation': PartyPopper,
  'Cleaning': Home,
  'Other': CircleHelp,
};

export const HelpTypeIcon = ({ type, ...props }: { type: HelpType | TaskType | string } & LucideProps) => {
  const Icon = helpTypeIcons[type];
  return Icon ? <Icon {...props} /> : <CircleHelp {...props} />;
};

    