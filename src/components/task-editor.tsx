'use client';

import {
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
    Dialog,
    DialogTrigger,
    DialogContent,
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
import { Pencil, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

type TaskEditorProps = {
    task: CaseTask;
    caseTitle: string;
    onTaskUpdate: (values: Partial<Omit<CaseTask, 'id' | 'caseId'>>) => void;
    onTaskDelete?: () => void;
}

export function TaskEditor({ task, caseTitle, onTaskUpdate, onTaskDelete }: TaskEditorProps) {
    const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
    const { toast } = useToast();

    const formatDate = (date: string | Timestamp | Date) => {
        const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date);
        return format(dateObj, 'EEEE, MMMM d, yyyy');
    }
    
    const handleEditSubmit = (values: any) => {
        onTaskUpdate(values);
        setIsEditModalOpen(false);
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

    return (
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
                setOpen={setIsEditModalOpen}
                initialData={task}
                isEditMode={true}
            />
             <DialogFooter className="pt-4 flex-col sm:flex-row gap-2 sm:justify-between">
                {onTaskDelete && (
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm"><Trash2 /> Delete Task</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the task
                                &quot;{task.title}&quot;.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <DialogClose asChild>
                                <AlertDialogAction onClick={handleDelete}>
                                    Delete
                                </AlertDialogAction>
                            </DialogClose>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
                <DialogClose asChild>
                    <Button type="button" variant="ghost">Cancel</Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    );
}
