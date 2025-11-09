
import { notFound } from 'next/navigation';
import { CaseClientPage } from './components/case-client-page';
import type { Case } from '@/lib/types';
import * as React from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';

export default async function CaseDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { firestore } = initializeFirebase();

  const caseRef = doc(firestore, 'cases', id);
  const caseSnap = await getDoc(caseRef);
  
  if (!caseSnap.exists()) {
    notFound();
  }

  const caseData = { id: caseSnap.id, ...caseSnap.data() } as Case;

  return <CaseClientPage initialCaseData={caseData} />;
}
