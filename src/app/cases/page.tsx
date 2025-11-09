'use client';
import { CasesTable } from './components/cases-table';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Case } from '@/lib/types';

export default function CasesPage() {
  const firestore = useFirestore();
  const casesCollection = useMemoFirebase(() => collection(firestore, 'cases'), [firestore]);
  const { data: caseData, isLoading } = useCollection<Case>(casesCollection);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <p>Loading cases...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <CasesTable data={caseData || []} />
    </div>
  );
}
