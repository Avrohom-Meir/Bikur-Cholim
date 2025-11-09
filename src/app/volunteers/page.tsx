import { volunteers } from '@/lib/data';
import { VolunteerList } from './components/volunteer-list';

export default function VolunteersPage() {
  return (
    <div>
      <VolunteerList volunteers={volunteers} />
    </div>
  );
}
