'use client';
import { volunteers, cases, activities } from '@/lib/data';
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
import {
  ArrowLeft,
  Calendar,
  Clock,
  HeartHandshake,
  MapPin,
  Sparkles,
} from 'lucide-react';
import type { Volunteer, Activity } from '@/lib/types';
import { HelpTypeIcon } from '@/components/icons';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

function VolunteerActivityTable({ activities }: { activities: Activity[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity History</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Case</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Activity</TableHead>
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
                    <TableCell className="capitalize">
                      <div className="flex items-center gap-2">
                        {activity.type === 'volunteering' && <HeartHandshake className="h-4 w-4 text-primary" />}
                        {activity.type}
                      </div>
                      </TableCell>
                    <TableCell>{activity.details}</TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No activity history found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default function VolunteerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const volunteer = volunteers.find((v) => v.id === params.id);

  if (!volunteer) {
    notFound();
  }

  const volunteerActivities = activities
    .filter((a) => a.actorId === volunteer.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Volunteer Profile">
        <Button variant="outline" asChild>
          <Link href="/volunteers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Volunteers
          </Link>
        </Button>
      </PageHeader>
      <main className="grid gap-6 px-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-1">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center space-y-4">
                <Avatar className="h-24 w-24 border-2 border-primary">
                  <AvatarImage src={volunteer.avatarUrl} alt={volunteer.name} />
                  <AvatarFallback>{volunteer.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <h2 className="text-2xl font-bold">{volunteer.name}</h2>
                  <p className="text-muted-foreground">{volunteer.phone}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Volunteer Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start">
                <MapPin className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Location:</span> {volunteer.location}
                </div>
              </div>
              <div className="flex items-start">
                <Sparkles className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Skills:</span> {volunteer.skills}
                </div>
              </div>
              <div className="flex items-start">
                <Clock className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Availability:</span>{' '}
                  {volunteer.availability}
                </div>
              </div>
              <div>
                <span className="font-medium flex items-center mb-2">
                    <HeartHandshake className="mr-3 h-4 w-4 text-muted-foreground" />
                    Help Types
                </span>
                <div className="flex flex-wrap gap-2">
                  {volunteer.helpTypes.map((type) => (
                    <Badge
                      variant="secondary"
                      key={type}
                      className="flex items-center gap-2"
                    >
                      <HelpTypeIcon type={type} className="h-4 w-4" />
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6 md:col-span-2">
          <VolunteerActivityTable activities={volunteerActivities} />
        </div>
      </main>
    </div>
  );
}
