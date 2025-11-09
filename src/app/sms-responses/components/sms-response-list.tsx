'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Case, SmsResponse, Volunteer } from '@/lib/types';
import { HelpTypeIcon } from '@/components/icons';

type Props = {
  cases: Case[];
  responses: SmsResponse[];
  volunteers: Volunteer[];
};

export function SmsResponseList({ cases, responses, volunteers }: Props) {
  const responsesByCase = responses.reduce((acc, response) => {
    (acc[response.caseId] = acc[response.caseId] || []).push(response);
    return acc;
  }, {} as Record<string, SmsResponse[]>);

  const casesWithResponses = cases.filter(caseItem => responsesByCase[caseItem.id]);

  return (
    <Accordion type="single" collapsible className="w-full space-y-2">
      {casesWithResponses.length > 0 ? casesWithResponses.map((caseItem) => (
        <AccordionItem value={caseItem.id} key={caseItem.id} className="rounded-lg border bg-card px-4">
          <AccordionTrigger className="hover:no-underline">
            <div className="flex w-full items-center justify-between pr-4">
                <div className="text-left">
                    <p className="font-semibold">{caseItem.title}</p>
                    <p className="text-sm text-muted-foreground">ID: {caseItem.id}</p>
                </div>
                <Badge variant="outline">{responsesByCase[caseItem.id]?.length || 0} Responses</Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Volunteer</TableHead>
                    <TableHead>Response</TableHead>
                    <TableHead>Day</TableHead>
                    <TableHead>Help Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {responsesByCase[caseItem.id]?.map((response) => {
                    const volunteer = volunteers.find(
                      (v) => v.id === response.volunteerId
                    );
                    if (!volunteer) return null;

                    return (
                      <TableRow key={response.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage
                                src={volunteer.avatarUrl}
                                alt={volunteer.name}
                              />
                              <AvatarFallback>
                                {volunteer.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{volunteer.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              response.response === 'Accepted'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }
                          >
                            {response.response}
                          </Badge>
                        </TableCell>
                        <TableCell>{response.day}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <HelpTypeIcon type={response.helpType} className="h-4 w-4 text-muted-foreground" />
                            {response.helpType}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </AccordionContent>
        </AccordionItem>
      )) : (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-8 text-center">
            <h3 className="text-lg font-semibold">No SMS Responses Yet</h3>
            <p className="text-muted-foreground">Responses from volunteers will appear here once they are received.</p>
        </div>
      )}
    </Accordion>
  );
}
