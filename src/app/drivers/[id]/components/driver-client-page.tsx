
'use client';
import { notFound, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import PageHeader from '@/components/page-header';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Car, Clock, MapPin, Pencil, Trash2, Users, Briefcase, Globe, DollarSign, PlusCircle } from 'lucide-react';
import type { Activity, Driver, Payment } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { DriverForm } from '../../components/driver-form';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { AddPaymentForm } from '@/components/add-payment-form';
import { format } from 'date-fns';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, deleteDoc, Timestamp } from 'firebase/firestore';
import { cases, activities } from '@/lib/data'; // Still needed for activity feed until that is migrated
import { updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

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
                    <TableCell>{new Date(activity.date as string).toLocaleDateString()}</TableCell>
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


function DriverPayments({ driver, onUpdatePayments }: { driver: Driver, onUpdatePayments: (payments: Payment[]) => void }) {
    const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
    const { toast } = useToast();

    const handlePaymentAdd = (newPaymentData: Omit<Payment, 'id'>) => {
        const newPayment = { ...newPaymentData, id: `pay-${Date.now()}`, date: Timestamp.fromDate(newPaymentData.date as Date) };
        const updatedPayments = [...(driver.payments || []), newPayment];
        onUpdatePayments(updatedPayments);
        toast({
            title: 'Payment Added',
            description: `Payment of $${newPayment.amount} has been added for ${driver.name}.`,
        });
    };

    const handlePaymentDelete = (paymentId: string) => {
        const updatedPayments = (driver.payments || []).filter(p => p.id !== paymentId);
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

    const totalPaid = (driver.payments || []).reduce((sum, p) => sum + p.amount, 0);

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
                            <DialogDescription>Log a new payment for {driver.name}.</DialogDescription>
                        </DialogHeader>
                        <AddPaymentForm onPaymentAdd={handlePaymentAdd} setOpen={setIsAddModalOpen} />
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                {(driver.payments || []).length > 0 ? (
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
                        {driver.payments?.map((payment) => (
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

export function DriverClientPage({ initialDriverData }: { initialDriverData: Driver }) {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();

  const driverDocRef = useMemoFirebase(() => doc(firestore, 'drivers', initialDriverData.id), [firestore, initialDriverData.id]);
  const { data, isLoading } = useDoc<Driver>(driverDocRef);
  const driver = data || initialDriverData;
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  if (isLoading && !driver) {
    return <div>Loading...</div>;
  }

  const handleUpdate = (updatedData: Partial<Omit<Driver, 'id'>>) => {
    if (!driver) return;
    const docRef = doc(firestore, 'drivers', driver.id);
    updateDocumentNonBlocking(docRef, updatedData);
    toast({
      title: 'Driver Updated',
      description: `${driver.name}'s profile has been successfully updated.`,
    });
  };

  const handleDelete = async () => {
    if (!driver) return;
    deleteDocumentNonBlocking(doc(firestore, 'drivers', driver.id));
    toast({
        title: 'Driver Deleted',
        description: `${driver.name}'s profile has been removed from the directory.`,
        variant: 'destructive',
    });
    router.push('/drivers');
  };

  const handleUpdatePayments = (newPayments: Payment[]) => {
    if (!driver) return;
    const docRef = doc(firestore, 'drivers', driver.id);
    updateDocumentNonBlocking(docRef, { payments: newPayments });
  }

  const driverActivities = activities
    .filter((a) => a.actorId === driver.id && a.type === 'driving')
    .sort((a, b) => new Date(b.date as string).getTime() - new Date(a.date as string).getTime());

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Driver Profile">
        <Button variant="outline" asChild>
          <Link href="/drivers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Drivers
          </Link>
        </Button>
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
            <DialogTrigger asChild>
                <Button><Pencil /> Edit Profile</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Driver Profile</DialogTitle>
                    <DialogDescription>Update the details for {driver.name}.</DialogDescription>
                </DialogHeader>
                <DriverForm
                    isEditMode={true}
                    initialData={driver}
                    onFormSubmit={(values) => {
                        handleUpdate(values as Partial<Omit<Driver, 'id'>>);
                        setIsEditModalOpen(false);
                    }}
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
                        This action cannot be undone. This will permanently delete {driver.name}'s profile and remove them from the system.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      </PageHeader>
      <main className="grid gap-6 px-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2 xl:col-span-1">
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
                  <span className="font-medium">Primary Location:</span> {driver.location}
                </div>
              </div>
              <div className="flex items-start">
                <Globe className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Operating Areas:</span> {driver.operatingAreas.join(', ')}
                </div>
              </div>
              <div className="flex items-start">
                <Car className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Vehicle:</span> {driver.carModel}
                </div>
              </div>
              <div className="flex items-start">
                <Users className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Capacity:</span> {driver.carCapacity} passengers
                </div>
              </div>
              <div className="flex items-start">
                <Clock className="mr-3 mt-1 h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="font-medium">Availability:</span>{' '}
                  {driver.availability}
                </div>
              </div>
              {driver.qualifications && driver.qualifications.length > 0 && (
                <>
                    <Separator />
                    <div>
                        <span className="font-medium flex items-center mb-2">
                            <Briefcase className="mr-3 h-4 w-4 text-muted-foreground" />
                            Qualifications
                        </span>
                        <div className="flex flex-wrap gap-2">
                        {driver.qualifications.map((qual) => (
                            <Badge
                            variant="outline"
                            key={qual}
                            >
                            {qual}
                            </Badge>
                        ))}
                        </div>
                    </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6 lg:col-span-3 xl:col-span-4">
          <DriverPayments driver={driver} onUpdatePayments={handleUpdatePayments} />
          <DriverActivityTable activities={driverActivities} />
        </div>
      </main>
    </div>
  );
}
