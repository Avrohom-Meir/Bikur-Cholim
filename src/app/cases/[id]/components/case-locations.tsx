'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Home,
  Hospital,
  PlusCircle,
  Building,
  School,
  StarOfDavid,
  Stethoscope,
} from 'lucide-react';
import { Case, CaseLocation, LocationType } from '@/lib/types';
import * as React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AddLocationForm } from './add-location-form';
import { useToast } from '@/hooks/use-toast';

function LocationCard({ location }: { location: CaseLocation }) {
  const renderIcon = () => {
    switch (location.type) {
      case 'Hospital':
        return <Hospital className="h-5 w-5" />;
      case 'Residence':
        return <Home className="h-5 w-5" />;
      case 'Clinic':
        return <Stethoscope className="h-5 w-5" />;
      case 'School':
        return <School className="h-5 w-5" />;
      case 'Synagogue':
        return <StarOfDavid className="h-5 w-5" />;
      default:
        return <Building className="h-5 w-5" />;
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

export function CaseLocations({ caseData, onUpdateLocations }: { caseData: Case; onUpdateLocations: (locations: CaseLocation[]) => void }) {
    const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
    const { toast } = useToast();

    const handleLocationAdd = (newLocationData: Omit<CaseLocation, 'id'>) => {
        const newLocation = { ...newLocationData } as CaseLocation;
        const updatedLocations = [...(caseData.locations || []), newLocation];
        onUpdateLocations(updatedLocations);
        toast({
            title: 'Location Added',
            description: `${newLocationData.type} at ${newLocationData.address} has been added.`,
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                    Locations & Contacts
                    <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add Location</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Location</DialogTitle>
                                <DialogDescription>Fill out the details for the new location for this case.</DialogDescription>
                            </DialogHeader>
                            <AddLocationForm onLocationAdd={handleLocationAdd} setOpen={setIsAddModalOpen} />
                        </DialogContent>
                    </Dialog>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {caseData.locations?.map((loc, index) => <LocationCard key={index} location={loc} />)}
                 {caseData.nextOfKin && (
                    <div className='pt-4'>
                        <p className='font-medium'>Next of Kin</p>
                        <p className='text-sm text-muted-foreground'>{caseData.nextOfKin.name} ({caseData.nextOfKin.relation}) - {caseData.nextOfKin.phone}</p>
                    </div>
                )}
            </CardContent>
          </Card>
    )
}
