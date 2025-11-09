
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
  Star,
  Stethoscope,
} from 'lucide-react';
import { Case, CaseLocation, LocationType } from '@/lib/types';
import * as React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AddLocationForm } from './add-location-form';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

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
        return <Star className="h-5 w-5" />;
      default:
        return <Building className="h-5 w-5" />;
    }
  };
  return (
    <div className="bg-secondary/50 rounded-lg p-3">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary mt-1">
          {renderIcon()}
        </div>
        <div className='flex-1'>
            <p className="font-semibold">{location.type}</p>
            <p>{location.address}</p>
            {location.ward && <p className="text-xs text-muted-foreground">Ward: {location.ward}</p>}
            {location.contactName && (
            <p className="text-xs text-muted-foreground">
                Contact: {location.contactName} ({location.contactRelation})
            </p>
            )}
        </div>
      </div>
    </div>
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
        <div className="space-y-4">
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogTrigger asChild>
                    <Button size="sm" variant="outline" className='w-full'><PlusCircle className="mr-2 h-4 w-4" /> Add Location</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Location</DialogTitle>
                        <DialogDescription>Fill out the details for the new location for this case.</DialogDescription>
                    </DialogHeader>
                    <AddLocationForm onLocationAdd={handleLocationAdd} setOpen={setIsAddModalOpen} />
                </DialogContent>
            </Dialog>

            {caseData.locations?.map((loc, index) => <LocationCard key={index} location={loc} />)}
            
            {caseData.nextOfKin && (
                <>
                    <Separator />
                    <div>
                        <p className='font-medium'>Next of Kin</p>
                        <p className='text-sm text-muted-foreground'>{caseData.nextOfKin.name} ({caseData.nextOfKin.relation}) - {caseData.nextOfKin.phone}</p>
                    </div>
                </>
            )}
        </div>
    )
}
