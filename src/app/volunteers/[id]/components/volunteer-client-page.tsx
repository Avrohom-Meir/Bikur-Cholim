
'use client';

import { notFound, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import PageHeader from '@/components/page-header';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Clock,
  HeartHandshake,
  MapPin,
  Sparkles,
  Pencil,
  Trash2,
  PlusCircle,
  DollarSign,
  Briefcase,
  Globe,
} from 'lucide-react';
import type { Activity, Volunteer, Payment } from '@/lib/types';
import { HelpTypeIcon } from '@/components/icons';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import { VolunteerForm } from '../../components/volunteer-form';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { AddPaymentForm } from '@/components/add-payment-form';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cases, activities } from '@/lib/data'; // Still needed for activity feed until that is migrated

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
                    <TableCell>{new Date(activity.date as string).toLocaleDateString()}</TableCell>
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

function VolunteerPayments({ volunteer, onUpdatePayments }: { volunteer: Volunteer, onUpdatePayments: (payments: Payment[]) => void }) {
    const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
    const { toast } = useToast();

    const handlePaymentAdd = (newPaymentData: Omit<Payment, 'id'>) => {
        const newPayment = { ...newPaymentData, id: `pay-${Date.now()}`, date: Timestamp.fromDate(newPaymentData.date as Date) };
        const updatedPayments = [...(volunteer.payments || []), newPayment];
        onUpdatePayments(updatedPayments);
        toast({
            title: 'Payment Added',
            description: `Payment of $${newPayment.amount} has been added for ${volunteer.name}.`,
        });
    };

    const handlePaymentDelete = (paymentId: string) => {
        const updatedPayments = (volunteer.payments || []).filter(p => p.id !== paymentId);
        onUpdatePayments(updatedPayments);
        toast({
            title: 'Payment Deleted',
            description: 'The payment record has been removed.',
            variant: 'destructive'
        })
    }

    const formatDate = (date: string | Timestamp) => {
        const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date);
        return format(dateObj, 'PPP');
    }

    const totalPaid = (volunteer.payments || []).reduce((sum, p) => sum + p.amount, 0);

    return (
        <Card>
            <CardHeader className='flex-row items-center justify-between'>
                <div className='space-y-1.5'>
                    <CardTitle className='flex items-center gap-2'><DollarSign /> Payments</CardTitle>
                    <CardDescription>Total Paid: ${totalPaid.toFixed(2)}</CardDescription>
                </div>
                <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add Payment</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Payment</DialogTitle>
                            <DialogDescription>Log a new payment for {volunteer.name}.</DialogDescription>
                        </DialogHeader>
                        <AddPaymentForm onPaymentAdd={handlePaymentAdd} setOpen={setIsAddModalOpen} />
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                {(volunteer.payments || []).length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Notes</TableHead>
                                <TableHead className='text-right'>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                        {volunteer.payments?.map((payment) => (
                            <TableRow key={payment.id}>
                                <TableCell>{formatDate(payment.date)}</TableCell>
                                <TableCell>${payment.amount.toFixed(2)}</TableCell>
                                <TableCell>{payment.notes}</TableCell>
                                <TableCell className='text-right'>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This will permanently delete this payment record of ${payment.amount.toFixed(2)} made on {formatDate(payment.date)}. This action cannot be undone.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handlePaymentDelete(payment.id)}>
                                                Delete
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                                </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                ) : (
                     <p className="text-sm text-muted-foreground text-center py-8">No payments recorded yet.</p>
                )}
            </CardContent>
        </Card>
    )
}

export function VolunteerClientPage({ initialVolunteerData }: { initialVolunteerData: Volunteer }) {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  
  const volunteerDocRef = useMemoFirebase(() => doc(firestore, 'volunteers', initialVolunteerData.id), [firestore, initialVolunteerData.id]);
  const { data, isLoading } = useDoc<Volunteer>(volunteerDocRef);
  const volunteer = data || initialVolunteerData;

  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  if (isLoading && !volunteer) {
    return <div>Loading...</div>;
  }

  const handleUpdate = (updatedData: Partial<Omit<Volunteer, 'id'>>) => {
    if (!volunteer) return;
    const docRef = doc(firestore, 'volunteers', volunteer.id);
    updateDocumentNonBlocking(docRef, updatedData);
    toast({
      title: 'Volunteer Updated',
      description: `${updatedData.name}'s profile has been successfully updated.`,
    });
  };

  const handleDelete = async () => {
    if (!volunteer) return;
    deleteDocumentNonBlocking(doc(firestore, 'volunteers', volunteer.id));
    toast({
        title: 'Volunteer Deleted',
        description: `${volunteer.name}'s profile has been removed from the directory.`,
        variant: 'destructive',
    });
    router.push('/volunteers');
  };

  const handleUpdatePayments = (newPayments: Payment[]) => {
    if (!volunteer) return;
    const docRef = doc(firestore, 'volunteers', volunteer.id);
    updateDocumentNonBlocking(docRef, { payments: newPayments });
  }

  const volunteerActivities = activities
    .filter((a) => a.actorId === volunteer.id)
    .sort((a, b) => new Date(b.date as string).getTime() - new Date(a.date as string).getTime());

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Volunteer Profile">
        <Button variant="outline" asChild>
          <Link href="/volunteers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Volunteers
          </Link>
        </Button>
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
            <DialogTrigger asChild>
                <Button><Pencil /> Edit Profile</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Volunteer Profile</DialogTitle>
                    <DialogDescription>Update the details for {volunteer.name}.</DialogDescription>
                </DialogHeader>
                <VolunteerForm
                    isEditMode={true}
                    initialData={volunteer}
                    onFormSubmit={(values) => handleUpdate(values as Partial<Omit<Volunteer, 'id'>>)}
                    setOpen={setIsEditModalOpen}
                />
            </DialogContent>
        </Dialog>
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive"><Trash2 /> Delete Profile</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete {volunteer.name}'s profile and remove them from the system.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      </PageHeader>
      <main className="grid gap-6 px-6 lg:grid-cols-3">
        <div className="lg:col-span-3 space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-1">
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
                <Card className="md:col-span-2">
                    <CardHeader>
                    <CardTitle>Volunteer Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                    <div className="flex items-start">
                        <MapPin className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                        <div>
                        <span className="font-medium">Primary Location:</span> {volunteer.location}
                        </div>
                    </div>
                    <div className="flex items-start">
                        <Globe className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                        <div>
                        <span className="font-medium">Operating Areas:</span> {volunteer.operatingAreas.join(', ')}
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
                    <Separator />
                    <div>
                        <span className="font-medium flex items-center mb-2">
                            <HeartHandshake className="mr-3 h-4 w-4 text-muted-foreground" />
                            Preferred Help Types
                        </span>
                        <div className="flex flex-wrap gap-2">
                        {volunteer.helpTypes.map((type) => (
                            <Badge
                            variant="secondary"
                            key={type}
                            className="flex items-center gap-1.5"
                            >
                            <HelpTypeIcon type={type} className="h-3 w-3" />
                            {type}
                            </Badge>
                        ))}
                        </div>
                    </div>
                    {volunteer.qualifications && volunteer.qualifications.length > 0 && (
                        <div>
                            <span className="font-medium flex items-center mb-2">
                                <Briefcase className="mr-3 h-4 w-4 text-muted-foreground" />
                                Qualifications
                            </span>
                            <div className="flex flex-wrap gap-2">
                            {volunteer.qualifications.map((qual) => (
                                <Badge
                                variant="outline"
                                key={qual}
                                >
                                {qual}
                                </Badge>
                            ))}
                            </div>
                        </div>
                    )}
                    </CardContent>
                </Card>
            </div>
            <VolunteerPayments volunteer={volunteer} onUpdatePayments={handleUpdatePayments} />
            <VolunteerActivityTable activities={volunteerActivities} />
        </div>
      </main>
    </div>
  );
}
