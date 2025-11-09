
'use client';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { VolunteerList } from './components/volunteer-list';
import * as React from 'react';
import type { Volunteer } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';

export default function VolunteersPage() {
  const firestore = useFirestore();
  const volunteersCollection = useMemoFirebase(() => collection(firestore, 'volunteers'), [firestore]);
  const { data: volunteerData, isLoading } = useCollection<Volunteer>(volunteersCollection);
  const { toast } = useToast();

  const handleCreate = (newVolunteer: Omit<Volunteer, 'id' | 'payments'>) => {
    const volunteerToAdd = { 
        ...newVolunteer, 
        payments: [], 
        avatarUrl: newVolunteer.avatarUrl || `https://picsum.photos/seed/${Math.random()}/100/100` 
    };
    
    addDocumentNonBlocking(collection(firestore, 'volunteers'), volunteerToAdd);
    
    toast({
        title: 'Volunteer Created',
        description: `${newVolunteer.name} has been added to the directory.`,
    });
  };

  if (isLoading) {
    return <div>Loading...</div>
  }

  return (
    <div>
      <VolunteerList 
        volunteers={volunteerData || []} 
        onVolunteerCreate={handleCreate}
      />
    </div>
  );
}
