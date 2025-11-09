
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
  BookHeart,
  ClipboardList,
  MapPin,
  CalendarDays,
} from 'lucide-react';
import { Activity, Case, CaseExpense, CaseLocation, CaseTask, Driver, Volunteer } from '@/lib/types';
import { WeeklyPlan } from './weekly-plan';
import * as React from 'react';
import { CaseLocations } from './case-locations';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { CaseEditForm } from './case-edit-form';
import { useToast } from '@/hooks/use-toast';
import { AddExpenseForm } from './add-expense-form';
import { format } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, Timestamp } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

function ActorProfile({ actorId }: { actorId: string }) {
    const firestore = useFirestore();
    
    // Attempt to fetch as a volunteer
    const volunteerRef = useMemoFirebase(() => doc(firestore, 'volunteers', actorId), [firestore, actorId]);
    const { data: volunteerData } = useDoc<Volunteer>(volunteerRef);

    // Attempt to fetch as a driver
    const driverRef = useMemoFirebase(() => doc(firestore, 'drivers', actorId), [firestore, actorId]);
    const { data: driverData } = useDoc<Driver>(driverRef);

    if (volunteerData) {
        return (
            <Link href={`/volunteers/${volunteerData.id}`} className="font-semibold text-primary hover:underline flex items-center gap-2">
                <Avatar className='h-6 w-6'>
                    <AvatarImage src={volunteerData.avatarUrl} alt={volunteerData.name} />
                    <AvatarFallback>{volunteerData.name.charAt(0)}</AvatarFallback>
                </Avatar>
                {volunteerData.name}
            </Link>
        );
    }

    if (driverData) {
        return (
            <Link href={`/drivers/${driverData.id}`} className="font-semibold text-primary hover:underline flex items-center gap-2">
                <Avatar className='h-6 w-6'>
                    <AvatarImage src={driverData.avatarUrl} alt={driverData.name} />
                    <AvatarFallback>{driverData.name.charAt(0)}</AvatarFallback>
                </Avatar>
                {driverData.name}
            </Link>
        );
    }
    
    return <p>System</p>;
}


function CaseActivityTable({ caseData }: { caseData: Case }) {
    const [generatedActivities, setGeneratedActivities] = React.useState<Activity[]>([]);

    React.useEffect(() => {
        const newActivities: Activity[] = [];
        (caseData.tasks || []).forEach(task => {
            const taskDate = task.date instanceof Timestamp ? task.date : Timestamp.fromDate(new Date(task.date as string));
            task.assignments.forEach(assignment => {
                assignment.assignedTo.forEach(assigneeId => {
                    const isDriverTask = ['Transport', 'School Run'].includes(assignment.type);
                    newActivities.push({
                        id: `${task.id}-${assignment.type}-${assigneeId}`,
                        caseId: caseData.id,
                        actorId: assigneeId,
                        type: isDriverTask ? 'driving' : 'volunteering',
                        details: `Assigned to ${assignment.type} for '${task.title}'`,
                        date: taskDate,
                    });
                });
            });
        });
        
        // Sort by date descending
        newActivities.sort((a, b) => {
            const dateA = a.date instanceof Timestamp ? a.date.toMillis() : new Date(a.date as string).getTime();
            const dateB = b.date instanceof Timestamp ? b.date.toMillis() : new Date(b.date as string).getTime();
            return dateB - dateA;
        });

        setGeneratedActivities(newActivities);

    }, [caseData.tasks, caseData.id]);
    

    const renderIcon = (type: Activity['type']) => {
        switch (type) {
            case 'volunteering': return <HeartHandshake className="h-5 w-5 text-primary" />;
            case 'driving': return <Car className="h-5 w-5 text-blue-500" />;
            case 'status_change': return <Pencil className="h-5 w-5 text-gray-500" />;
            default: return null;
        }
    }

    const formatDate = (date: string | Timestamp) => {
      const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date);
      return format(dateObj, 'PPP');
    }

    return (
        <div className='pt-6'>
            <h3 className='font-semibold flex items-center gap-2 text-lg'><ClipboardList /> Case Activity</h3>
            <div className='mt-4'>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className='w-[150px]'>Date</TableHead>
                            <TableHead className='w-[180px]'>Actor</TableHead>
                            <TableHead className='w-[180px]'>Activity</TableHead>
                            <TableHead>Details</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {generatedActivities.length > 0 ? generatedActivities.map(act => (
                            <TableRow key={act.id}>
                                <TableCell>{formatDate(act.date)}</TableCell>
                                <TableCell>
                                    {act.actorId ? <ActorProfile actorId={act.actorId} /> : 'System'}
                                </TableCell>
                                <TableCell>
                                    <div className='flex items-center gap-2'>
                                        {renderIcon(act.type)}
                                        <span className='capitalize'>{act.type.replace('_', ' ')}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{act.details}</TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    No assignments recorded for this case yet.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

function CaseExpenses({ caseData, onUpdateExpenses }: { caseData: Case, onUpdateExpenses: (expenses: CaseExpense[]) => void}) {
    const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
    const { toast } = useToast();

    const handleExpenseAdd = (newExpenseData: Omit<CaseExpense, 'id'>) => {
        const newExpense = { ...newExpenseData, id: `exp-${Date.now()}`, date: Timestamp.fromDate(newExpenseData.date as Date) };
        const updatedExpenses = [...(caseData.expenses || []), newExpense];
        onUpdateExpenses(updatedExpenses);
        toast({
            title: 'Expense Added',
            description: `Expense of $${newExpenseData.amount} for "${newExpenseData.description}" has been added.`,
        });
    };
    
    const formatDate = (date: string | Timestamp) => {
        const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date);
        return format(dateObj, 'PPP');
    }

    const totalExpenses = (caseData.expenses || []).reduce((sum, exp) => sum + exp.amount, 0);

    return (
        <Card>
            <CardHeader className="flex flex-row items-start justify-between">
                <div>
                    <CardTitle className='flex items-center gap-2 text-base'><CreditCard /> Expenses</CardTitle>
                </div>
                <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Expense</DialogTitle>
                            <DialogDescription>Fill out the details for the new expense for this case.</DialogDescription>
                        </DialogHeader>
                        <AddExpenseForm onExpenseAdd={handleExpenseAdd} setOpen={setIsAddModalOpen} />
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                {(caseData.expenses || []).length > 0 ? (
                    <>
                        <div className="space-y-3">
                            {caseData.expenses?.map((exp) => (
                                <div key={exp.id} className="flex justify-between items-center text-sm">
                                    <div>
                                        <p>{exp.description}</p>
                                        <p className="text-xs text-muted-foreground">{formatDate(exp.date)}</p>
                                    </div>
                                    <p className="font-medium">${exp.amount.toFixed(2)}</p>
                                </div>
                            ))}
                        </div>
                        <Separator className='my-3' />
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

function EnhancedWeeklyPlan({ caseData, onUpdateTasks }: { caseData: Case, onUpdateTasks: (tasks: CaseTask[]) => void }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className='flex items-center gap-2'><CalendarDays /> Weekly Plan</CardTitle>
            </CardHeader>
            <CardContent>
                <WeeklyPlan caseData={caseData} onUpdateTasks={onUpdateTasks} />
            </CardContent>
        </Card>
    )
}

export function CaseClientPage({ initialCaseData }: { initialCaseData: Case }) {
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();

  const caseDocRef = useMemoFirebase(() => doc(firestore, 'cases', initialCaseData.id), [firestore, initialCaseData.id]);
  const { data, isLoading } = useDoc<Case>(caseDocRef);
  const caseData = data || initialCaseData;
  
  if (isLoading && !caseData) {
    return <div>Loading...</div>;
  }
  
  const formatDate = (date: string | Timestamp | Date) => {
    const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date);
    return format(dateObj, 'PPP');
  }

  const handleUpdate = (updatedData: Partial<Omit<Case, 'id'>>) => {
    if (!caseData) return;
    const docRef = doc(firestore, 'cases', caseData.id);
    updateDocumentNonBlocking(docRef, updatedData);
    toast({
        title: "Case Updated",
        description: "The case details have been successfully updated."
    });
  }

  const handleUpdateLocations = (newLocations: CaseLocation[]) => {
    handleUpdate({ locations: newLocations });
  }

  const handleUpdateTasks = (newTasks: CaseTask[]) => {
    handleUpdate({ tasks: newTasks });
  }

  const handleUpdateExpenses = (newExpenses: CaseExpense[]) => {
    handleUpdate({ expenses: newExpenses });
  }

  // This still uses mock data and can be migrated later
  const assignedVolunteer = caseData.assignedVolunteerId
    ? volunteers.find((v) => v.id === caseData.assignedVolunteerId)
    : null;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={`Case Details: ${caseData.title}`}>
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
                <CaseEditForm caseData={caseData} onFormSubmit={handleUpdate} setOpen={setIsEditModalOpen} />
            </DialogContent>
        </Dialog>
      </PageHeader>
      <main className="grid flex-1 items-start gap-6 px-6 pb-6 md:grid-cols-3 lg:grid-cols-4">
        <div className="grid auto-rows-max items-start gap-6 lg:col-span-3">
          <Card>
            <CardHeader>
                <CardTitle>{caseData.title}</CardTitle>
                <CardDescription>Created on {formatDate(caseData.date)}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">{caseData.description}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
                <CardTitle className='flex items-center gap-2'><MapPin /> Locations & Contacts</CardTitle>
            </CardHeader>
            <CardContent>
                    <CaseLocations caseData={caseData} onUpdateLocations={handleUpdateLocations} />
            </CardContent>
          </Card>
          <EnhancedWeeklyPlan caseData={caseData} onUpdateTasks={handleUpdateTasks} />
          <Card>
            <CardContent className="pt-6">
                <CaseActivityTable caseData={caseData} />
            </CardContent>
          </Card>
        </div>
        <div className="grid auto-rows-max items-start gap-6 lg:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle className='flex items-center gap-2 text-base'><Info /> Case Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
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
                    <div>
                        <span className="font-medium flex items-center gap-2 mb-2"><BookHeart /> Required Help Types:</span>
                        <div className="flex flex-wrap gap-2">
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
                    <CardTitle className='flex items-center gap-2 text-base'><Accessibility /> Client Needs & Logistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                    {caseData.specialRequirements && caseData.specialRequirements.length > 0 && (
                        <div>
                            <span className="font-medium flex items-center gap-2 mb-2">Special Requirements:</span>
                            <div className="flex flex-wrap gap-2">
                                {caseData.specialRequirements.map((req) => (
                                    <Badge variant='outline' key={req}>{req}</Badge>
                                ))}
                            </div>
                        </div>
                    )}
                    {caseData.mobilityNeeds && caseData.mobilityNeeds.length > 0 && (
                        <div>
                            <span className="font-medium flex items-center gap-2 mb-2">Mobility Needs:</span>
                            <div className="flex flex-wrap gap-2">
                                {caseData.mobilityNeeds.map((need) => (
                                    <Badge variant='outline' key={need}>{need}</Badge>
                                ))}
                            </div>
                        </div>
                    )}
                    {caseData.requiredVehicle && caseData.requiredVehicle.length > 0 && (
                        <div>
                            <span className="font-medium flex items-center gap-2 mb-2"><CarFront /> Required Vehicle:</span>
                            <div className="flex flex-wrap gap-2">
                                {caseData.requiredVehicle.map((vehicle) => (
                                    <Badge variant='outline' key={vehicle}>{vehicle}</Badge>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <CaseExpenses caseData={caseData} onUpdateExpenses={handleUpdateExpenses} />

            {assignedVolunteer && (
                <Card>
                     <CardHeader>
                        <CardTitle className='flex items-center gap-2 text-base'><User /> Assigned Volunteer</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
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
                            <p className="text-muted-foreground text-sm">
                                {assignedVolunteer.phone}
                            </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
      </main>
    </div>
  );
}

    