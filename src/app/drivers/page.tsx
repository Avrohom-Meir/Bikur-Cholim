'use client';
import { DriverList } from './components/driver-list';
import * as React from 'react';
import type { Driver } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';

export default function DriversPage() {
  const firestore = useFirestore();
  const driversCollection = useMemoFirebase(() => collection(firestore, 'drivers'), [firestore]);
  const { data: driverData, isLoading } = useCollection<Driver>(driversCollection);
  const { toast } = useToast();

  const handleCreate = (newDriver: Omit<Driver, 'id' | 'payments'>) => {
    const driverToAdd = { 
        ...newDriver, 
        payments: [], 
        avatarUrl: newDriver.avatarUrl || `https://picsum.photos/seed/${Math.random()}/100/100` 
    };
    
    addDocumentNonBlocking(collection(firestore, 'drivers'), driverToAdd);
    
    toast({
        title: 'Driver Created',
        description: `${newDriver.name} has been added to the directory.`,
    });
  };

  if (isLoading) {
    return <div>Loading...</div>
  }
  
  return (
    <div>
      <DriverList drivers={driverData || []} onDriverCreate={handleCreate} />
    </div>
  );
}

    