
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Driver } from '@/lib/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Eye, PlusCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import * as React from 'react';
import { DriverForm } from './driver-form';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export function DriverList({ initialDrivers }: { initialDrivers: Driver[] }) {
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const driversCollection = useMemoFirebase(() => collection(firestore, 'drivers'), [firestore]);
  // Use the useCollection hook to get real-time updates, but use initialDrivers for the first render
  const { data: drivers, isLoading } = useCollection<Driver>(driversCollection);

  const displayDrivers = drivers || initialDrivers;

  const handleDriverCreate = (driverValues: Omit<Driver, 'id' | 'payments' | 'avatarUrl'> & { avatarUrl?: string }) => {
    const driverToAdd = {
      ...driverValues,
      payments: [],
      avatarUrl: driverValues.avatarUrl || `https://picsum.photos/seed/${driverValues.name}/100/100`,
    };

    addDocumentNonBlocking(collection(firestore, 'drivers'), driverToAdd);

    toast({
      title: 'Driver Created',
      description: `${driverValues.name} has been added to the directory.`,
    });

    setIsCreateModalOpen(false);
  };
  
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
                <Button><PlusCircle /> Create Driver</Button>
            </DialogTrigger>
            <DialogContent className='max-w-2xl'>
                <DialogHeader>
                    <DialogTitle>Create New Driver</DialogTitle>
                    <DialogDescription>Fill in the details for the new driver.</DialogDescription>
                </DialogHeader>
                <DriverForm 
                    onFormSubmit={handleDriverCreate}
                    setOpen={setIsCreateModalOpen}
                />
            </DialogContent>
        </Dialog>
      </div>
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Operating Areas</TableHead>
              <TableHead>Car</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && displayDrivers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Loading drivers...
                </TableCell>
              </TableRow>
            ) : displayDrivers && displayDrivers.length > 0 ? (
              displayDrivers.map((driver) => (
                <TableRow key={driver.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage
                          src={driver.avatarUrl}
                          alt={driver.name}
                          data-ai-hint="person smiling"
                        />
                        <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <p className="font-medium">{driver.name}</p>
                    </div>
                  </TableCell>
                  <TableCell>{driver.location}</TableCell>
                  <TableCell>{driver.operatingAreas.join(', ')}</TableCell>
                  <TableCell>{driver.carModel}</TableCell>
                  <TableCell>{driver.carCapacity}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/drivers/${driver.id}`}>
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">View Details</span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No drivers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
