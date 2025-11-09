
import { notFound } from 'next/navigation';
import { CaseClientPage } from './components/case-client-page';
import type { Case } from '@/lib/types';
import * as React from 'react';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { getSdks } from '@/firebase/server';

const serializeDate = (date: any): string | null => {
    if (!date) return null;
    if (date instanceof Timestamp) {
        return date.toDate().toISOString();
    }
    if (date instanceof Date) {
        return date.toISOString();
    }
    // If it's already a string, assume it's in the correct format
    if (typeof date === 'string') {
        return date;
    }
    // Return null for any other type to avoid crashes
    return null;
}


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
    date: serializeDate(rawData.date),
    tasks: (rawData.tasks || []).map((task: any) => ({
      ...task,
      date: serializeDate(task.date),
    })),
    expenses: (rawData.expenses || []).map((expense: any) => ({
      ...expense,
      date: serializeDate(expense.date),
    })),
  } as Case;

  return <CaseClientPage initialCaseData={caseData} />;
}
