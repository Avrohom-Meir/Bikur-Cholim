import { cases } from '@/lib/data';
import { CasesTable } from './components/cases-table';

export default function CasesPage() {
  return (
    <div className="space-y-6">
      <CasesTable data={cases} />
    </div>
  );
}
