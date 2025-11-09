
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

type DriverListProps = {
  drivers: Driver[];
  onDriverCreate: (driver: Omit<Driver, 'id'>) => void;
};

export function DriverList({ drivers, onDriverCreate }: DriverListProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  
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
                    onFormSubmit={onDriverCreate}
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
            {drivers.length > 0 ? (
              drivers.map((driver) => (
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
