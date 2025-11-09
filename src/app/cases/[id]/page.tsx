
import { notFound } from 'next/navigation';
import { CaseClientPage } from './components/case-client-page';
import type { Case } from '@/lib/types';
import * as React from 'react';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { getSdks } from '@/firebase/server';

export default async function CaseDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { firestore } = getSdks();

  const caseRef = doc(firestore, 'cases', id);
  const caseSnap = await getDoc(caseRef);
  
  if (!caseSnap.exists()) {
    notFound();
  }

  // Firestore Timestamps need to be converted to a serializable format for the client component
  const rawData = caseSnap.data();
  const caseData = { 
    id: caseSnap.id, 
    ...rawData,
    date: rawData.date instanceof Timestamp ? rawData.date.toDate().toISOString() : rawData.date,
    tasks: (rawData.tasks || []).map((task: any) => ({
      ...task,
      date: task.date instanceof Timestamp ? task.date.toDate().toISOString() : task.date,
    })),
    expenses: (rawData.expenses || []).map((expense: any) => ({
      ...expense,
      date: expense.date instanceof Timestamp ? expense.date.toDate().toISOString() : expense.date,
    })),
  } as Case;

  return <CaseClientPage initialCaseData={caseData} />;
}
