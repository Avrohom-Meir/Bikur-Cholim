
import { cases, volunteers, activities } from '@/lib/data';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { HelpTypeIcon } from '@/components/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SmartAssign } from './components/smart-assign';
import PageHeader from '@/components/page-header';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Car,
  HeartHandshake,
  Home,
  Hospital,
  User,
} from 'lucide-react';
import { Activity, Case } from '@/lib/types';
import { WeeklyPlan } from './components/weekly-plan';

function ActivityItem({ activity }: { activity: Activity }) {
  const volunteer = volunteers.find((v) => v.id === activity.actorId);

  const renderIcon = () => {
    switch (activity.type) {
      case 'volunteering':
        return <HeartHandshake className="h-5 w-5 text-primary" />;
      case 'driving':
        return <Car className="h-5 w-5 text-blue-500" />;
      case 'status_change':
        return <ArrowLeft className="h-5 w-5 text-gray-500" />;
      default:
        return null;
    }
  };

  const renderTitle = () => {
    switch (activity.type) {
      case 'volunteering':
        return (
          <>
            Volunteer activity by{' '}
            <Link
              href={`/volunteers/${volunteer?.id}`}
              className="font-semibold text-primary hover:underline"
            >
              {volunteer?.name}
            </Link>
          </>
        );
      case 'driving':
        return (
          <>
            Transport by{' '}
            <Link
              href={`/drivers/${volunteer?.id}`}
              className="font-semibold text-blue-500 hover:underline"
            >
              {volunteer?.name}
            </Link>
          </>
        );
      case 'status_change':
        return `Case status changed`;
    }
  };

  return (
    <div className="flex items-start gap-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
        {renderIcon()}
      </div>
      <div>
        <p className="text-sm">{renderTitle()}</p>
        <p className="text-sm text-muted-foreground">{activity.details}</p>
        <p className="text-xs text-muted-foreground mt-1">{activity.date}</p>
      </div>
    </div>
  );
}

function LocationCard({ location }: { location: NonNullable<Case['locations']>[0] }) {
  const renderIcon = () => {
    switch (location.type) {
      case 'Hospital':
        return <Hospital className="h-5 w-5" />;
      case 'Residence':
        return <Home className="h-5 w-5" />;
      default:
        return <User className="h-5 w-5" />;
    }
  };
  return (
    <Card className="bg-secondary/50">
      <CardHeader className="flex-row items-center gap-4 space-y-0 pb-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary">
          {renderIcon()}
        </div>
        <CardTitle className="text-lg">{location.type}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 pl-16 text-sm">
        <p>{location.address}</p>
        {location.ward && <p className="text-muted-foreground">Ward: {location.ward}</p>}
        {location.contactName && (
          <p className="text-muted-foreground">
            Contact: {location.contactName} ({location.contactRelation})
          </p>
        )}
      </CardContent>
    </Card>
  );
}


export default function CaseDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const caseData = cases.find((c) => c.id === id);

  if (!caseData) {
    notFound();
  }

  const assignedVolunteer = caseData.assignedVolunteerId
    ? volunteers.find((v) => v.id === caseData.assignedVolunteerId)
    : null;

  const caseActivities = activities.filter(act => act.caseId === caseData.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={`Case Details: ${caseData.id}`}>
        <Button variant="outline" asChild>
          <Link href="/cases">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Cases
          </Link>
        </Button>
      </PageHeader>
      <main className="grid gap-6 px-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{caseData.title}</CardTitle>
              <CardDescription>Created on {caseData.date}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{caseData.description}</p>
            </CardContent>
          </Card>

          <WeeklyPlan caseData={caseData} />
          
          <Card>
            <CardHeader>
                <CardTitle>Locations & Contacts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {caseData.locations?.map(loc => <LocationCard key={loc.address} location={loc} />)}
                 {caseData.nextOfKin && (
                    <div className='pt-4'>
                        <p className='font-medium'>Next of Kin</p>
                        <p className='text-sm text-muted-foreground'>{caseData.nextOfKin.name} ({caseData.nextOfKin.relation}) - {caseData.nextOfKin.phone}</p>
                    </div>
                )}
            </CardContent>
          </Card>


          <Card>
            <CardHeader>
              <CardTitle>Case Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="font-medium">Status:</span>
                <Badge
                  className={
                    caseData.status === 'Open'
                      ? 'bg-green-100 text-green-800'
                      : caseData.status === 'In Progress'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }
                >
                  {caseData.status}
                </Badge>
              </div>
              <Separator />
              <div>
                <span className="font-medium">Required Help Types:</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {caseData.requiredHelp.map((type) => (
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
          
          <Card>
            <CardHeader>
                <CardTitle>Case Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {caseActivities.length > 0 ? caseActivities.map(act => (
                    <ActivityItem key={act.id} activity={act} />
                )) : <p className='text-muted-foreground text-sm'>No activities recorded for this case yet.</p>}
            </CardContent>
          </Card>

        </div>
        <div className="space-y-6">
          {caseData.status === 'Open' && <SmartAssign caseData={caseData} />}
          {assignedVolunteer && (
            <Card>
              <CardHeader>
                <CardTitle>Assigned Volunteer</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-4">
                <Avatar>
                  <AvatarImage
                    src={assignedVolunteer.avatarUrl}
                    alt={assignedVolunteer.name}
                  />
                  <AvatarFallback>
                    {assignedVolunteer.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{assignedVolunteer.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {assignedVolunteer.phone}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
