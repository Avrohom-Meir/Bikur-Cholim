
'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { helpTypes, type HelpType, type Volunteer } from '@/lib/types';
import { HelpTypeIcon } from '@/components/icons';
import { ChevronDown, ListFilter, Eye, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { VolunteerForm } from './volunteer-form';

type VolunteerListProps = {
  volunteers: Volunteer[];
  onUpdateVolunteers: (volunteers: Volunteer[]) => void;
  onVolunteerCreate: (volunteer: Omit<Volunteer, 'id'>) => void;
};

export function VolunteerList({ volunteers, onUpdateVolunteers, onVolunteerCreate }: VolunteerListProps) {
  const [genderFilter, setGenderFilter] = React.useState('all');
  const [helpTypeFilter, setHelpTypeFilter] = React.useState<HelpType[]>([]);
  const [searchFilter, setSearchFilter] = React.useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);

  const filteredVolunteers = volunteers.filter((volunteer) => {
    const genderMatch =
      genderFilter === 'all' || volunteer.gender === genderFilter;
    const helpTypeMatch =
      helpTypeFilter.length === 0 ||
      helpTypeFilter.every((ht) => volunteer.helpTypes.includes(ht));
    const searchMatch =
      searchFilter === '' ||
      volunteer.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      volunteer.skills.toLowerCase().includes(searchFilter.toLowerCase());
    return genderMatch && helpTypeMatch && searchMatch;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row">
            <Input
            placeholder="Search by name or skills..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="max-w-sm"
            />
            <div className="flex items-center gap-2">
            <Select value={genderFilter} onValueChange={setGenderFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by gender" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="all">All Genders</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
            </Select>
            <Popover>
                <PopoverTrigger asChild>
                <Button variant="outline" className="w-full sm:w-auto">
                    <ListFilter className="mr-2 h-4 w-4" />
                    Help Types
                    {helpTypeFilter.length > 0 && (
                    <Badge variant="secondary" className="ml-2 rounded-full">
                        {helpTypeFilter.length}
                    </Badge>
                    )}
                    <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0">
                <div className="space-y-2 p-4">
                    {helpTypes.map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                        <Checkbox
                        id={type}
                        checked={helpTypeFilter.includes(type)}
                        onCheckedChange={(checked) => {
                            setHelpTypeFilter((prev) =>
                            checked
                                ? [...prev, type]
                                : prev.filter((t) => t !== type)
                            );
                        }}
                        />
                        <label
                        htmlFor={type}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                        {type}
                        </label>
                    </div>
                    ))}
                </div>
                </PopoverContent>
            </Popover>
            </div>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
                <Button><PlusCircle /> Create Volunteer</Button>
            </DialogTrigger>
            <DialogContent className='max-w-2xl'>
                <DialogHeader>
                    <DialogTitle>Create New Volunteer</DialogTitle>
                    <DialogDescription>Fill in the details for the new volunteer.</DialogDescription>
                </DialogHeader>
                <VolunteerForm 
                    onFormSubmit={onVolunteerCreate}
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
              <TableHead>Help Types</TableHead>
              <TableHead>Availability</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredVolunteers.length > 0 ? (
              filteredVolunteers.map((volunteer) => (
                <TableRow key={volunteer.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage
                          src={volunteer.avatarUrl}
                          alt={volunteer.name}
                          data-ai-hint="person smiling"
                        />
                        <AvatarFallback>
                          {volunteer.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{volunteer.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {volunteer.gender}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{volunteer.location}</TableCell>
                  <TableCell>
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
                  </TableCell>
                  <TableCell>{volunteer.availability}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/volunteers/${volunteer.id}`}>
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">View Details</span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No volunteers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
