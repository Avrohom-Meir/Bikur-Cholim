
'use client';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { SmsResponseList } from './components/sms-response-list';
import { collection, query, orderBy } from 'firebase/firestore';
import type { SmsDispatch } from '@/lib/types';

export default function SmsLogPage() {
  const firestore = useFirestore();
  
  const dispatchesCollection = useMemoFirebase(() => 
    query(collection(firestore, 'dispatches'), orderBy('date', 'desc')), 
    [firestore]
  );
  
  const { data: dispatches, isLoading } = useCollection<SmsDispatch>(dispatchesCollection);

  if (isLoading) {
      return <div>Loading SMS Log...</div>
  }

  return (
    <SmsResponseList
      dispatches={dispatches || []}
    />
  );
}
