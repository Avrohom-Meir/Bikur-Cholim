
import { cases } from '@/lib/data';
import { notFound } from 'next/navigation';
import { CaseClientPage } from './components/case-client-page';
import type { Case } from '@/lib/types';

export default function CaseDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const caseData = cases.find((c) => c.id === id) as Case | undefined;

  if (!caseData) {
    notFound();
  }

  return <CaseClientPage initialCaseData={caseData} />;
}
