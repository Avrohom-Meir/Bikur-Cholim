
import { notFound } from 'next/navigation';
import { VolunteerClientPage } from './components/volunteer-client-page';
import type { Volunteer } from '@/lib/types';
import * as React from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { getSdks } from '@/firebase/server';

// This is a server component to fetch initial data
export default async function VolunteerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const { firestore } = getSdks();
  
  const volunteerRef = doc(firestore, 'volunteers', id);
  const volunteerSnap = await getDoc(volunteerRef);

  if (!volunteerSnap.exists()) {
    notFound();
  }

  const rawData = volunteerSnap.data();
  const volunteer = { 
    id: volunteerSnap.id, 
    ...rawData,
    payments: (rawData.payments || []).map((p: any) => ({ ...p, date: p.date.toDate().toISOString() })),
  } as Volunteer;

  return <VolunteerClientPage initialVolunteerData={volunteer} />;
}
