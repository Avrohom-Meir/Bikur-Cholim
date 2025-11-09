
'use client';
import { drivers } from '@/lib/data';
import { DriverList } from './components/driver-list';
import * as React from 'react';
import type { Driver } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function DriversPage() {
  const [driverData, setDriverData] = React.useState<Driver[]>(drivers);
  const { toast } = useToast();

  const handleUpdateDrivers = (updatedDrivers: Driver[]) => {
    setDriverData(updatedDrivers);
  };

  const handleCreate = (newDriver: Omit<Driver, 'id'>) => {
    const newId = `drv-${Date.now()}`;
    const driverToAdd: Driver = { ...newDriver, id: newId, payments: [], avatarUrl: newDriver.avatarUrl || 'https://picsum.photos/seed/default/100/100' };
    
    setDriverData(prev => [...prev, driverToAdd]);
    
    toast({
        title: 'Driver Created',
        description: `${newDriver.name} has been added to the directory.`,
    });
  };
  
  return (
    <div>
      <DriverList drivers={driverData} onDriverCreate={handleCreate} />
    </div>
  );
}
