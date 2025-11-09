
import { getSdks } from '@/firebase/server';
import { collection, getDocs } from 'firebase/firestore';
import { DriverList } from './components/driver-list';
import type { Driver } from '@/lib/types';
import * as React from 'react';

export default async function DriversPage() {
  const { firestore } = getSdks();
  const driversCollection = collection(firestore, 'drivers');
  const driverSnapshot = await getDocs(driversCollection);
  const drivers = driverSnapshot.docs.map(doc => ({ 
    id: doc.id, 
    ...doc.data(),
    // Ensure nested objects that might contain Timestamps are also converted
    payments: (doc.data().payments || []).map((p: any) => ({ ...p, date: p.date.toDate().toISOString() })),
  })) as Driver[];

  return (
    <div>
      <DriverList initialDrivers={drivers} />
    </div>
  );
}
