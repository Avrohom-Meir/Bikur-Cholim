
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { Case, Driver, Volunteer } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { BookHeart, Car, Users } from 'lucide-react';
import PageHeader from '@/components/page-header';
import Link from 'next/link';

function StatCard({ title, value, icon, href, subtext }: { title: string, value: number, icon: React.ReactNode, href: string, subtext: string }) {
  return (
    <Link href={href}>
      <Card className="hover:bg-muted/50 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {icon}
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          <p className="text-xs text-muted-foreground">
            {subtext}
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}


export default function DashboardPage() {
  const firestore = useFirestore();
  
  const casesCollection = useMemoFirebase(() => collection(firestore, 'cases'), [firestore]);
  const { data: casesData, isLoading: casesLoading } = useCollection<Case>(casesCollection);

  const volunteersCollection = useMemoFirebase(() => collection(firestore, 'volunteers'), [firestore]);
  const { data: volunteersData, isLoading: volunteersLoading } = useCollection<Volunteer>(volunteersCollection);
  
  const driversCollection = useMemoFirebase(() => collection(firestore, 'drivers'), [firestore]);
  const { data: driversData, isLoading: driversLoading } = useCollection<Driver>(driversCollection);

  const activeCases = casesData?.filter((c) => c.status !== 'Closed').length ?? 0;
  const availableVolunteers = volunteersData?.length ?? 0;
  const availableDrivers = driversData?.length ?? 0;

  const isLoading = casesLoading || volunteersLoading || driversLoading;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Dashboard" />
      <main className="grid gap-6 px-6 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <>
            <Card><CardHeader><CardTitle>Loading...</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">...</div></CardContent></Card>
            <Card><CardHeader><CardTitle>Loading...</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">...</div></CardContent></Card>
            <Card><CardHeader><CardTitle>Loading...</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">...</div></CardContent></Card>
          </>
        ) : (
          <>
            <StatCard 
              title="Active Cases"
              value={activeCases}
              href="/cases"
              icon={<BookHeart className="h-4 w-4 text-muted-foreground" />}
              subtext="Cases needing immediate attention"
            />
            <StatCard 
              title="Available Volunteers"
              value={availableVolunteers}
              href="/volunteers"
              icon={<Users className="h-4 w-4 text-muted-foreground" />}
              subtext="Ready to provide assistance"
            />
            <StatCard 
              title="Available Drivers"
              value={availableDrivers}
              href="/drivers"
              icon={<Car className="h-4 w-4 text-muted-foreground" />}
              subtext="Ready for transport duties"
            />
          </>
        )}
      </main>
    </div>
  );
}
