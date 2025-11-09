
import { notFound } from 'next/navigation';
import { VolunteerClientPage } from './components/volunteer-client-page';
import type { Volunteer } from '@/lib/types';
import * as React from 'react';
import { doc, getDoc, getFirestore } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';

// This is a server component to fetch initial data
export default async function VolunteerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const { firestore } = initializeFirebase();
  
  const volunteerRef = doc(firestore, 'volunteers', id);
  const volunteerSnap = await getDoc(volunteerRef);

  if (!volunteerSnap.exists()) {
    notFound();
  }

  const volunteer = { id: volunteerSnap.id, ...volunteerSnap.data() } as Volunteer;

  return <VolunteerClientPage initialVolunteerData={volunteer} />;
}
