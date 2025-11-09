
'use client';
import { volunteers, activities, drivers } from '@/lib/data';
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
import PageHeader from '@/components/page-header';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Car,
  HeartHandshake,
  Pencil,
  User,
  Info,
  Accessibility,
  CarFront,
  PlusCircle,
  CreditCard,
} from 'lucide-react';
import { Activity, Case, CaseExpense, CaseLocation, CaseTask } from '@/lib/types';
import { WeeklyPlan } from './weekly-plan';
import * as React from 'react';
import { CaseLocations } from './case-locations';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { CaseEditForm } from './case-edit-form';
import { useToast } from '@/hooks/use-toast';
import { AddExpenseForm } from './add-expense-form';
import { format } from 'date-fns';

function ActivityItem({ activity }: { activity: Activity }) {
  const actor = volunteers.find((v) => v.id === activity.actorId) || drivers.find((d) => d.id === activity.actorId);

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
    const actorLink = actor ? (
        <Link
            href={activity.type === 'volunteering' ? `/volunteers/${actor.id}` : `/drivers/${actor.id}`}
            className="font-semibold text-primary hover:underline"
        >
            {actor.name}
        </Link>
    ) : "Unknown Actor";

    switch (activity.type) {
      case 'volunteering':
        return <>Volunteer activity by {actorLink}</>;
      case 'driving':
        return <>Transport by {actorLink}</>;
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

function CaseExpenses({ caseData, onUpdateExpenses }: { caseData: Case, onUpdateExpenses: (expenses: CaseExpense[]) => void}) {
    const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
    const { toast } = useToast();

    const handleExpenseAdd = (newExpenseData: Omit<CaseExpense, 'id'>) => {
        const newExpense = { ...newExpenseData, id: `exp-${Date.now()}`, date: format(newExpenseData.date, 'yyyy-MM-dd') };
        const updatedExpenses = [...(caseData.expenses || []), newExpense];
        onUpdateExpenses(updatedExpenses);
        toast({
            title: 'Expense Added',
            description: `Expense of $${newExpenseData.amount} for "${newExpenseData.description}" has been added.`,
        });
    };

    const totalExpenses = (caseData.expenses || []).reduce((sum, exp) => sum + exp.amount, 0);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                    <div className='flex items-center gap-2'><CreditCard /> Expenses</div>
                    <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add Expense</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Expense</DialogTitle>
                                <DialogDescription>Fill out the details for the new expense for this case.</DialogDescription>
                            </DialogHeader>
                            <AddExpenseForm onExpenseAdd={handleExpenseAdd} setOpen={setIsAddModalOpen} />
                        </DialogContent>
                    </Dialog>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {(caseData.expenses || []).length > 0 ? (
                    <>
                        <div className="space-y-2">
                            {caseData.expenses?.map((exp) => (
                                <div key={exp.id} className="flex justify-between items-center text-sm">
                                    <div>
                                        <p>{exp.description}</p>
                                        <p className="text-xs text-muted-foreground">{format(new Date(exp.date), 'PPP')}</p>
                                    </div>
                                    <p className="font-medium">${exp.amount.toFixed(2)}</p>
                                </div>
                            ))}
                        </div>
                        <Separator />
                        <div className="flex justify-between font-semibold text-base">
                            <p>Total Expenses</p>
                            <p>${totalExpenses.toFixed(2)}</p>
                        </div>
                    </>
                ) : (
                    <p className="text-sm text-muted-foreground text-center">No expenses recorded yet.</p>
                )}
            </CardContent>
        </Card>
    )
}

export function CaseClientPage({ initialCaseData }: { initialCaseData: Case }) {
  const [caseData, setCaseData] = React.useState(initialCaseData);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const { toast } = useToast();


  if (!caseData) {
    notFound();
  }

  const handleUpdateLocations = (newLocations: CaseLocation[]) => {
    setCaseData(prev => prev ? {...prev, locations: newLocations} : prev);
  }

  const handleUpdateTasks = (newTasks: CaseTask[]) => {
    setCaseData(prev => prev ? {...prev, tasks: newTasks} : prev);
  }

  const handleUpdateExpenses = (newExpenses: CaseExpense[]) => {
    setCaseData(prev => prev ? {...prev, expenses: newExpenses} : prev);
  }
  
  const handleUpdateCase = (updatedData: Partial<Case>) => {
    setCaseData(prev => prev ? { ...prev, ...updatedData } : prev);
    toast({
        title: "Case Updated",
        description: "The case details have been successfully updated."
    });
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
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
            <DialogTrigger asChild>
                <Button><Pencil className="mr-2 h-4 w-4" /> Edit Case</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Case Details</DialogTitle>
                    <DialogDescription>Update the information for case {caseData.id}.</DialogDescription>
                </DialogHeader>
                <CaseEditForm caseData={caseData} onFormSubmit={handleUpdateCase} setOpen={setIsEditModalOpen} />
            </DialogContent>
        </Dialog>
      </PageHeader>
      <main className="grid gap-6 px-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{caseData.title}</CardTitle>
              <CardDescription>Created on {format(new Date(caseData.date), 'PPP')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{caseData.description}</p>
            </CardContent>
          </Card>

          <WeeklyPlan caseData={caseData} onUpdateTasks={handleUpdateTasks} />
          
          <CaseExpenses caseData={caseData} onUpdateExpenses={handleUpdateExpenses} />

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
        <div className="space-y-6 md:col-span-1">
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

          <CaseLocations caseData={caseData} onUpdateLocations={handleUpdateLocations} />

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
              {caseData.specialRequirements.length > 0 && (
                <>
                    <Separator />
                    <div>
                        <span className="font-medium flex items-center gap-2"><Info className="h-4 w-4 text-muted-foreground" /> Special Requirements:</span>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {caseData.specialRequirements.map((req) => (
                                <Badge variant='outline' key={req}>{req}</Badge>
                            ))}
                        </div>
                    </div>
                </>
              )}
              {caseData.mobilityNeeds.length > 0 && (
                <>
                    <Separator />
                    <div>
                        <span className="font-medium flex items-center gap-2"><Accessibility className="h-4 w-4 text-muted-foreground" /> Mobility Needs:</span>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {caseData.mobilityNeeds.map((need) => (
                                <Badge variant='outline' key={need}>{need}</Badge>
                            ))}
                        </div>
                    </div>
                </>
              )}
              {caseData.requiredVehicle.length > 0 && (
                <>
                    <Separator />
                    <div>
                        <span className="font-medium flex items-center gap-2"><CarFront className="h-4 w-4 text-muted-foreground" /> Required Vehicle:</span>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {caseData.requiredVehicle.map((vehicle) => (
                                <Badge variant='outline' key={vehicle}>{vehicle}</Badge>
                            ))}
                        </div>
                    </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
