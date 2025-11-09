
import { getSdks } from '@/firebase/server';
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import type { SmsDispatch } from '@/lib/types';
import * as React from 'react';
import { SmsTestClient } from './components/sms-test-client';
import PageHeader from '@/components/page-header';

export const dynamic = 'force-dynamic';

export default async function SmsTestPage() {
  const { firestore } = getSdks();
  const dispatchesCollection = collection(firestore, 'dispatches');

  // We only want to test dispatches that might have pending responses
  const q = query(dispatchesCollection, where('status', '==', 'Sent'));
  const dispatchSnapshot = await getDocs(q);

  const dispatches = dispatchSnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      date: data.date instanceof Timestamp ? data.date.toDate().toISOString() : data.date,
    } as SmsDispatch;
  });

  return (
    <div className="flex flex-col gap-8">
        <PageHeader title="SMS Testing Utility" />
        <main className="px-6 pb-6">
             <SmsTestClient dispatches={dispatches} />
        </main>
    </div>
  );
}
