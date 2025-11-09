'use client';
import { drivers, cases, activities } from '@/lib/data';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import PageHeader from '@/components/page-header';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Car, Clock, MapPin } from 'lucide-react';
import type { Driver, Activity } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

function DriverActivityTable({ activities }: { activities: Activity[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Driving History</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Case</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activities.length > 0 ? (
              activities.map((activity) => {
                const caseData = cases.find((c) => c.id === activity.caseId);
                return (
                  <TableRow key={activity.id}>
                    <TableCell>
                      {caseData ? (
                        <Link
                          href={`/cases/${caseData.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {caseData.title}
                        </Link>
                      ) : (
                        'Unknown Case'
                      )}
                    </TableCell>
                    <TableCell>{activity.date}</TableCell>
                    <TableCell>{activity.details}</TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center">
                  No driving history found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default function DriverDetailPage({ params }: { params: { id: string } }) {
  const driver = drivers.find((d) => d.id === params.id);

  if (!driver) {
    notFound();
  }

  const driverActivities = activities
    .filter((a) => a.actorId === driver.id && a.type === 'driving')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Driver Profile">
        <Button variant="outline" asChild>
          <Link href="/drivers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Drivers
          </Link>
        </Button>
      </PageHeader>
      <main className="grid gap-6 px-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-1">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center space-y-4">
                <Avatar className="h-24 w-24 border-2 border-primary">
                  <AvatarImage src={driver.avatarUrl} alt={driver.name} />
                  <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <h2 className="text-2xl font-bold">{driver.name}</h2>
                  <p className="text-muted-foreground">{driver.phone}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Driver Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start">
                <MapPin className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Location:</span> {driver.location}
                </div>
              </div>
              <div className="flex items-start">
                <Car className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Vehicle:</span> {driver.carDetails}
                </div>
              </div>
              <div className="flex items-start">
                <Clock className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Availability:</span>{' '}
                  {driver.availability}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6 md:col-span-2">
          <DriverActivityTable activities={driverActivities} />
        </div>
      </main>
    </div>
  );
}
