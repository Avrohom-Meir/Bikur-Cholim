
'use client';
import { volunteers } from '@/lib/data';
import { VolunteerList } from './components/volunteer-list';
import * as React from 'react';
import type { Volunteer } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function VolunteersPage() {
  const [volunteerData, setVolunteerData] = React.useState<Volunteer[]>(volunteers);
  const { toast } = useToast();

  const handleUpdateVolunteers = (updatedVolunteers: Volunteer[]) => {
    setVolunteerData(updatedVolunteers);
  };

  const handleCreate = (newVolunteer: Omit<Volunteer, 'id'>) => {
    const newId = `vol-${Date.now()}`;
    const volunteerToAdd: Volunteer = { ...newVolunteer, id: newId, payments: [], avatarUrl: newVolunteer.avatarUrl || 'https://picsum.photos/seed/default/100/100' };
    
    setVolunteerData(prev => [...prev, volunteerToAdd]);
    
    toast({
        title: 'Volunteer Created',
        description: `${newVolunteer.name} has been added to the directory.`,
    });
  };

  return (
    <div>
      <VolunteerList 
        volunteers={volunteerData} 
        onUpdateVolunteers={handleUpdateVolunteers}
        onVolunteerCreate={handleCreate}
      />
    </div>
  );
}
