import { cases, volunteers } from '@/lib/data';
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
import { ArrowLeft } from 'lucide-react';

export default function CaseDetailPage({ params }: { params: { id: string } }) {
  const caseData = cases.find((c) => c.id === params.id);

  if (!caseData) {
    notFound();
  }

  const assignedVolunteer = caseData.assignedVolunteerId
    ? volunteers.find((v) => v.id === caseData.assignedVolunteerId)
    : null;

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
              <CardDescription>
                Created on {caseData.date}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{caseData.description}</p>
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
              <div className="flex justify-between">
                <span className="font-medium">Location:</span>
                <span>{caseData.location}</span>
              </div>
              <Separator />
              <div>
                <span className="font-medium">Required Help Types:</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {caseData.requiredHelp.map((type) => (
                    <Badge variant="secondary" key={type} className="flex items-center gap-2">
                      <HelpTypeIcon type={type} className="h-4 w-4" />
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>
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
                  <AvatarImage src={assignedVolunteer.avatarUrl} alt={assignedVolunteer.name} />
                  <AvatarFallback>{assignedVolunteer.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{assignedVolunteer.name}</p>
                  <p className="text-sm text-muted-foreground">{assignedVolunteer.phone}</p>
                </div>
             </CardContent>
           </Card>
          )}
        </div>
      </main>
    </div>
  );
}
