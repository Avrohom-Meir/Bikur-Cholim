
import { notFound } from 'next/navigation';
import { CaseClientPage } from './components/case-client-page';
import type { Case } from '@/lib/types';
import * as React from 'react';
import { doc, getDoc } from 'firebase/firestore';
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
    date: rawData.date.toDate().toISOString(),
    tasks: (rawData.tasks || []).map((task: any) => ({
      ...task,
      date: task.date.toDate().toISOString(),
    })),
    expenses: (rawData.expenses || []).map((expense: any) => ({
      ...expense,
      date: expense.date.toDate().toISOString(),
    })),
  } as Case;

  return <CaseClientPage initialCaseData={caseData} />;
}
