
import { notFound } from 'next/navigation';
import { DriverClientPage } from './components/driver-client-page';
import type { Driver } from '@/lib/types';
import * as React from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';


export default async function DriverDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { firestore } = initializeFirebase();

  const driverRef = doc(firestore, 'drivers', id);
  const driverSnap = await getDoc(driverRef);

  if (!driverSnap.exists()) {
    notFound();
  }
  
  const driver = { id: driverSnap.id, ...driverSnap.data() } as Driver;

  return <DriverClientPage initialDriverData={driver} />;
}

    