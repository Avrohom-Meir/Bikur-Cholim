
import { notFound } from 'next/navigation';
import { DriverClientPage } from './components/driver-client-page';
import type { Driver } from '@/lib/types';
import * as React from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { getSdks } from '@/firebase/server';


export default async function DriverDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { firestore } = getSdks();

  const driverRef = doc(firestore, 'drivers', id);
  const driverSnap = await getDoc(driverRef);

  if (!driverSnap.exists()) {
    notFound();
  }
  
  const rawData = driverSnap.data();
  const driver = { 
    id: driverSnap.id, 
    ...rawData,
    payments: (rawData.payments || []).map((p: any) => ({ ...p, date: p.date.toDate().toISOString() })),
  } as Driver;

  return <DriverClientPage initialDriverData={driver} />;
}
