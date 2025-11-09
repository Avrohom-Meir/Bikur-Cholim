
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
import type { Case, SmsDispatch, SmsResponse, TaskAssignment } from '@/lib/types';
import { HelpTypeIcon } from '@/components/icons';
import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, query, where, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { UserCheck, Send } from 'lucide-react';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const getStatusColor = (status: SmsResponse['response']) => {
    switch (status) {
        case 'Accepted': return 'bg-green-100 text-green-800';
        case 'Declined': return 'bg-red-100 text-red-800';
        case 'Pending': return 'bg-yellow-100 text-yellow-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}

function DispatchResponses({ dispatch }: { dispatch: SmsDispatch }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [selectedResponderId, setSelectedResponderId] = React.useState<string | null>(null);

    const responsesQuery = useMemoFirebase(() => 
        query(collection(firestore, 'responses'), where('dispatchId', '==', dispatch.id)), 
        [firestore, dispatch.id]
    );
    const { data: responses, isLoading } = useCollection<SmsResponse>(responsesQuery);

    const caseDocRef = useMemoFirebase(() => doc(firestore, 'cases', dispatch.caseId), [firestore, dispatch.caseId]);
    const { data: caseData } = useDoc<Case>(caseDocRef);

    const handleAssign = async (responderId: string, responderType: 'volunteer' | 'driver') => {
        if (!caseData || !caseData.tasks) {
            toast({ variant: 'destructive', title: 'Error', description: 'Case data is not available.' });
            return;
        }

        const taskIndex = caseData.tasks.findIndex(t => t.id === dispatch.taskId);
        if (taskIndex === -1) {
            toast({ variant: 'destructive', title: 'Error', description: 'Task not found in case.' });
            return;
        }
        
        const updatedTasks = [...caseData.tasks];
        const taskToUpdate = { ...updatedTasks[taskIndex] };
        
        const assignmentIndex = taskToUpdate.assignments.findIndex(a => a.type === dispatch.taskStage);
        if (assignmentIndex === -1) {
            toast({ variant: 'destructive', title: 'Error', description: 'Task stage not found.' });
            return;
        }

        const updatedAssignments = [...taskToUpdate.assignments];
        const assignmentToUpdate = { ...updatedAssignments[assignmentIndex] };
        
        // Add the responder if they are not already assigned
        if (!assignmentToUpdate.assignedTo.includes(responderId)) {
            assignmentToUpdate.assignedTo.push(responderId);
        }
        
        updatedAssignments[assignmentIndex] = assignmentToUpdate;
        taskToUpdate.assignments = updatedAssignments;
        
        // Recalculate task status
        const getTaskStatus = (assignments: TaskAssignment[]): CaseTask['status'] => {
            const totalAssignments = assignments.length;
            const filledAssignments = assignments.filter(a => a.assignedTo.length > 0).length;
            if (filledAssignments === 0) return 'Open';
            if (filledAssignments < totalAssignments) return 'Partially Arranged';
            return 'Arranged';
        }
        taskToUpdate.status = getTaskStatus(taskToUpdate.assignments);

        updatedTasks[taskIndex] = taskToUpdate;

        // Convert Dates back to Timestamps for Firestore
        const tasksForFirestore = updatedTasks.map(task => ({
            ...task,
            date: task.date instanceof Date ? Timestamp.fromDate(task.date) : task.date,
        }));
        
        await updateDocumentNonBlocking(caseDocRef, { tasks: tasksForFirestore });

        setSelectedResponderId(responderId);

        toast({ title: 'Success', description: 'Volunteer assigned and confirmation dialog opened.' });
    };

    const getRecipientInfo = (responderId: string) => {
        return dispatch.recipients.find(r => r.id === responderId);
    }

    if (isLoading) return <p className='text-sm text-muted-foreground p-4'>Loading responses...</p>

    return (
        <Dialog>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Recipient</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className='text-right'>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {(responses || []).map((response) => {
                        const recipient = getRecipientInfo(response.responderId);
                        const isAssigned = caseData?.tasks?.find(t => t.id === dispatch.taskId)?.assignments?.find(a => a.type === dispatch.taskStage)?.assignedTo.includes(response.responderId);

                        return (
                            <TableRow key={response.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className='h-8 w-8'>
                                            <AvatarImage src={`https://picsum.photos/seed/${recipient?.name}/100/100`} />
                                            <AvatarFallback>{recipient?.name?.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-medium">{recipient?.name}</p>
                                            <p className="text-xs text-muted-foreground">{recipient?.phone}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge className={getStatusColor(response.response)}>
                                        {response.response}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    {response.response === 'Accepted' && !isAssigned && (
                                        <DialogTrigger asChild>
                                            <Button size="sm" onClick={() => handleAssign(response.responderId, response.responderType)}>
                                                <UserCheck className='mr-2 h-4 w-4' /> Assign & Confirm
                                            </Button>
                                        </DialogTrigger>
                                    )}
                                    {isAssigned && <Badge variant="outline">Assigned</Badge>}
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Send Confirmation</DialogTitle>
                    <DialogDescription>A real app would send this SMS. For now, this completes the assignment.</DialogDescription>
                </DialogHeader>
                <div className='space-y-4'>
                    <p className='font-medium'>Recipient: {getRecipientInfo(selectedResponderId || '')?.name}</p>
                    <Textarea
                        readOnly
                        className='min-h-[150px]'
                        value={`CONFIRMATION: You have been assigned to task "${dispatch.taskStage}" for case "${caseData?.title}".\n\n${caseData?.description}\n\nThank you for your help!`}
                    />
                    <div className='flex justify-end'>
                         <Button onClick={() => setSelectedResponderId(null)}>
                            <Send className='mr-2 h-4 w-4'/> (Simulate) Send & Close
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export function SmsResponseList({ dispatches }: { dispatches: SmsDispatch[] }) {
    
  return (
    <Accordion type="multiple" className="w-full space-y-2">
      {dispatches.length > 0 ? dispatches.map((dispatch) => {
        const date = dispatch.date instanceof Timestamp ? dispatch.date.toDate() : new Date(dispatch.date);
        return (
            <AccordionItem value={dispatch.id} key={dispatch.id} className="rounded-lg border bg-card px-4">
            <AccordionTrigger className="hover:no-underline">
                <div className="flex w-full items-center justify-between pr-4 text-left">
                    <div>
                        <p className="font-semibold">Task: {dispatch.taskStage}</p>
                        <p className="text-sm text-muted-foreground">Sent: {date.toLocaleString()}</p>
                    </div>
                    <Badge variant="outline">{dispatch.recipients.length} Recipient(s)</Badge>
                </div>
            </AccordionTrigger>
            <AccordionContent>
                <p className='text-sm text-muted-foreground mb-2 p-2 bg-secondary/50 rounded-md'>"{dispatch.message}"</p>
                <div className="overflow-hidden rounded-md border">
                    <DispatchResponses dispatch={dispatch} />
                </div>
            </AccordionContent>
            </AccordionItem>
        )
      }) : (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-8 text-center">
            <h3 className="text-lg font-semibold">No SMS Dispatches Yet</h3>
            <p className="text-muted-foreground">Requests sent to volunteers will appear here.</p>
        </div>
      )}
    </Accordion>
  );
}
