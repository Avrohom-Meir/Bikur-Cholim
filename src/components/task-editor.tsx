
'use client';

import {
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogClose,
    DialogContent,
    Dialog,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from '@/components/ui/button';
import { AddTaskForm } from '@/app/cases/[id]/components/add-task-form';
import type { CaseTask } from '@/lib/types';
import { Pencil, Trash2, Send } from 'lucide-react';
import * as React from 'react';
import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { SendSmsForm } from './send-sms-form';

type TaskEditorProps = {
    task: CaseTask;
    caseTitle: string;
    onTaskUpdate: (values: Partial<Omit<CaseTask, 'id' | 'caseId'>>) => void;
    onTaskDelete?: () => void;
    setOpen: (open: boolean) => void;
}

export function TaskEditor({ task, caseTitle, onTaskUpdate, onTaskDelete, setOpen }: TaskEditorProps) {
    const { toast } = useToast();
    const [isSmsModalOpen, setIsSmsModalOpen] = React.useState(false);
    const [smsStage, setSmsStage] = React.useState<string | null>(null);

    const formatDate = (date: string | Timestamp | Date) => {
        const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date);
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

    const handleDelete = () => {
        if (onTaskDelete) {
            onTaskDelete();
            toast({
                title: 'Task Deleted',
                description: `The task "${task.title}" has been removed.`,
                variant: 'destructive',
            });
        }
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
                    <DialogDescription>
                        Editing task for case: &quot;{caseTitle}&quot;<br/>
                        Scheduled for {formatDate(task.date)}
                    </DialogDescription>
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
                    {smsStage && (
                         <SendSmsForm
                            task={task}
                            stage={smsStage}
                            caseTitle={caseTitle}
                            setOpen={setIsSmsModalOpen}
                         />
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
