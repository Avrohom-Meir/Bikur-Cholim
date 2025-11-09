import { drivers } from '@/lib/data';
import { DriverList } from './components/driver-list';

export default function DriversPage() {
  return (
    <div>
      <DriverList drivers={drivers} />
    </div>
  );
}
