
import { volunteers } from '@/lib/data';
import { notFound } from 'next/navigation';
import { VolunteerClientPage } from './components/volunteer-client-page';
import type { Volunteer } from '@/lib/types';
import * as React from 'react';

export default function VolunteerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const volunteer = volunteers.find((v) => v.id === id) as Volunteer | undefined;

  if (!volunteer) {
    notFound();
  }

  return <VolunteerClientPage initialVolunteerData={volunteer} />;
}
