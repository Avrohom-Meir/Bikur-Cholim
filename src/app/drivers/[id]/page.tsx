
import { drivers } from '@/lib/data';
import { notFound } from 'next/navigation';
import { DriverClientPage } from './components/driver-client-page';
import type { Driver } from '@/lib/types';
import * as React from 'react';


export default function DriverDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const driver = drivers.find((d) => d.id === id) as Driver | undefined;

  if (!driver) {
    notFound();
  }

  return <DriverClientPage initialDriverData={driver} />;
}
