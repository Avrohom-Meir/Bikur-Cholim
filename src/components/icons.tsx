import {
  HeartHandshake,
  Home,
  Baby,
  Hospital,
  ChefHat,
  ClipboardList,
  LucideProps,
} from 'lucide-react';
import type { HelpType } from '@/lib/types';

export const AppLogo = (props: LucideProps) => (
  <HeartHandshake {...props} />
);

const helpTypeIcons: Record<HelpType, React.ElementType> = {
  'Home Help': Home,
  'Childcare': Baby,
  'Hospital Visits': Hospital,
  'Cooking': ChefHat,
  'Arranging': ClipboardList,
};

export const HelpTypeIcon = ({ type, ...props }: { type: HelpType } & LucideProps) => {
  const Icon = helpTypeIcons[type];
  return Icon ? <Icon {...props} /> : null;
};
