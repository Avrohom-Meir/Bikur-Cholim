
'use client';

import {
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogContent,
    Dialog,
} from '@/components/ui/dialog';
import { AddTaskForm } from '@/app/cases/[id]/components/add-task-form';
import type { Case, CaseTask } from '@/lib/types';
import * as React from 'react';
import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { SendSmsForm } from './send-sms-form';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

type TaskEditorProps = {
    task: CaseTask;
    onTaskUpdate: (values: Partial<Omit<CaseTask, 'id' | 'caseId'>>) => void;
    onTaskDelete?: () => void;
    setOpen: (open: boolean) => void;
}

export function TaskEditor({ task, onTaskUpdate, setOpen }: TaskEditorProps) {
    const { toast } = useToast();
    const [isSmsModalOpen, setIsSmsModalOpen] = React.useState(false);
    const [smsStage, setSmsStage] = React.useState<string | null>(null);
    const firestore = useFirestore();

    const caseDocRef = useMemoFirebase(() => doc(firestore, 'cases', task.caseId), [firestore, task.caseId]);
    const { data: caseData } = useDoc<Case>(caseDocRef);

    const formatDate = (date: string | Timestamp | Date) => {
        const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date as string);
        return format(dateObj, 'EEEE, MMMM d, yyyy');
    }
    
    const handleEditSubmit = (values: any) => {
        onTaskUpdate(values);
        setOpen(false);
        toast({
            title: 'Task Updated',
            description: `The task "${values.title}" has been successfully updated.`,
        });
    }

    const openSmsDialog = (stageType: string) => {
        setSmsStage(stageType);
        setIsSmsModalOpen(true);
    }

    return (
        <>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Edit Task</DialogTitle>
                    {caseData && (
                        <DialogDescription>
                            Editing task for case: &quot;{caseData.title}&quot;<br/>
                            Scheduled for {formatDate(task.date)}
                        </DialogDescription>
                    )}
                </DialogHeader>
                <AddTaskForm
                    caseId={task.caseId}
                    onSubmit={handleEditSubmit}
                    setOpen={setOpen}
                    initialData={task}
                    isEditMode={true}
                    onSendSms={openSmsDialog}
                />
            </DialogContent>

            <Dialog open={isSmsModalOpen} onOpenChange={setIsSmsModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send SMS Request</DialogTitle>
                        <DialogDescription>
                            Send a request to volunteers or drivers for the &quot;{smsStage}&quot; stage of this task.
                        </DialogDescription>
                    </DialogHeader>
                    {smsStage && caseData && (
                         <SendSmsForm
                            task={task}
                            stage={smsStage}
                            caseData={caseData}
                            setOpen={setIsSmsModalOpen}
                         />
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
