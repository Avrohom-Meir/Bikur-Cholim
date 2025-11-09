
import { cases } from '@/lib/data';
import { notFound } from 'next/navigation';
import { CaseClientPage } from './components/case-client-page';
import type { Case } from '@/lib/types';
import * as React from 'react';

export default function CaseDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const caseData = cases.find((c) => c.id === id) as Case | undefined;

  // In a real app, you would fetch this data from a database.
  // We'll use a local state for optimistic updates.
  if (!caseData) {
    notFound();
  }

  return <CaseClientPage initialCaseData={caseData} />;
}
