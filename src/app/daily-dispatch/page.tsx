
import { getSdks } from '@/firebase/server';
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import type { Case } from '@/lib/types';
import * as React from 'react';
import { DailyDispatchView } from './components/daily-dispatch-view';

export const dynamic = 'force-dynamic';

export default async function DailyDispatchPage() {
  const { firestore } = getSdks();
  const casesCollection = collection(firestore, 'cases');

  // We fetch all cases that are not closed, as closed cases won't have pending tasks.
  const q = query(casesCollection, where('status', '!=', 'Closed'));
  const caseSnapshot = await getDocs(q);

  const cases = caseSnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      // Ensure all Timestamps are converted to ISO strings for serialization
      date: data.date instanceof Timestamp ? data.date.toDate().toISOString() : data.date,
      tasks: (data.tasks || []).map((task: any) => ({
        ...task,
        date: task.date instanceof Timestamp ? task.date.toDate().toISOString() : task.date,
      })),
      expenses: (data.expenses || []).map((expense: any) => ({
        ...expense,
        date: expense.date instanceof Timestamp ? expense.date.toDate().toISOString() : expense.date,
      })),
    } as Case;
  });

  return (
    <div>
      <DailyDispatchView initialCases={cases} />
    </div>
  );
}
