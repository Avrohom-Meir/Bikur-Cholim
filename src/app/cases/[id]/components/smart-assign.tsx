'use client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HelpTypeIcon } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { volunteers, type Volunteer } from '@/lib/data';
import type { Case } from '@/lib/types';
import {
  suggestVolunteerAssignments,
  type SmartVolunteerAssignmentOutput,
} from '@/ai/flows/smart-volunteer-assignment';
import { useState } from 'react';
import { Bot, ThumbsUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

async function getSuggestions(
  caseData: Case
): Promise<SmartVolunteerAssignmentOutput> {
  const volunteerProfiles = volunteers.map((v) => ({
    volunteerId: v.id,
    skills: v.skills,
    availability: v.availability,
    location: v.location,
    helpTypes: v.helpTypes,
  }));

  try {
    const suggestions = await suggestVolunteerAssignments({
      caseDetails: `Case Title: ${caseData.title}. Description: ${caseData.description}. Location: ${caseData.location}. Required Help: ${caseData.requiredHelp.join(', ')}`,
      volunteerProfiles,
    });
    return suggestions;
  } catch (error) {
    console.error('AI suggestion failed:', error);
    return [];
  }
}

export function SmartAssign({ caseData }: { caseData: Case }) {
  const [suggestions, setSuggestions] = useState<SmartVolunteerAssignmentOutput>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleSuggest = async () => {
    setIsLoading(true);
    setSuggestions([]);
    const result = await getSuggestions(caseData);
    setSuggestions(result);
    setIsLoading(false);
  };
  
  const handleAssign = (volunteerId: string) => {
    // In a real app, this would trigger a mutation to assign the volunteer
    console.log(`Assigning volunteer ${volunteerId} to case ${caseData.id}`);
    toast({
      title: 'Volunteer Assigned!',
      description: `Volunteer ${volunteerId} has been notionally assigned.`,
    });
    setIsOpen(false);
  };

  const suggestedVolunteers = suggestions
    .map((suggestion) => {
      const volunteer = volunteers.find(
        (v) => v.id === suggestion.volunteerId
      );
      return volunteer ? { ...volunteer, reason: suggestion.reason } : null;
    })
    .filter(Boolean) as (Volunteer & { reason: string })[];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="text-primary" /> Smart Volunteer Assignment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            Use AI to get recommendations for the best volunteers for this case based on skills, availability, and location.
          </p>
          <DialogTrigger asChild>
            <Button onClick={handleSuggest} className="w-full">
              Suggest Volunteers
            </Button>
          </DialogTrigger>
        </CardContent>
      </Card>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Volunteer Suggestions for: {caseData.title}</DialogTitle>
          <DialogDescription>
            AI-powered recommendations based on case requirements.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto p-1 pr-4">
          <div className="space-y-4">
            {isLoading && (
              <>
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </>
            )}
            {!isLoading && suggestedVolunteers.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-8 text-center">
                    <p className="text-muted-foreground">No suggestions available.</p>
                    <p className="text-sm text-muted-foreground">AI couldn't find a suitable match, or an error occurred.</p>
                </div>
            )}
            {!isLoading && suggestedVolunteers.map((v) => (
              <div key={v.id} className="rounded-lg border bg-card p-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                        <Avatar className="h-12 w-12">
                            <AvatarImage src={v.avatarUrl} alt={v.name} />
                            <AvatarFallback>{v.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{v.name}</p>
                            <p className="text-sm text-muted-foreground">{v.reason}</p>
                             <div className="mt-2 flex flex-wrap gap-2">
                                {v.helpTypes.map(type => (
                                    <Badge variant="secondary" key={type} className="gap-1.5"><HelpTypeIcon type={type} className="h-3 w-3" /> {type}</Badge>
                                ))}
                            </div>
                        </div>
                    </div>
                  <Button size="sm" onClick={() => handleAssign(v.id)}><ThumbsUp className="mr-2 h-4 w-4"/> Assign</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
