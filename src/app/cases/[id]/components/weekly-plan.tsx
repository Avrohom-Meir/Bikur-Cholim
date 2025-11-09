'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { daysOfWeek, type Case, type CaseTask, type TaskAssignment } from '@/lib/types';
import { CheckCircle, Circle, CalendarDays, PlusCircle, AlertTriangle, Trash2, Pencil } from 'lucide-react';
import { drivers, volunteers } from '@/lib/data';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"
import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogDescription,
    DialogFooter,
    DialogClose,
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
import { AddTaskForm } from './add-task-form';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { z } from 'zod';

function AssignmentRow({ assignment }: { assignment: TaskAssignment }) {
    const assignedPersonnel = assignment.assignedTo
      .map(id => {
        const volunteer = volunteers.find(v => v.id === id);
        if (volunteer) return { ...volunteer, type: 'volunteer' };
        const driver = drivers.find(d => d.id === id);
        if (driver) return { ...driver, type: 'driver' };
        return null;
      })
      .filter(Boolean);
  
    return (
      <div className="flex items-center justify-between py-2">
        <span className="text-xs font-semibold uppercase text-muted-foreground">{assignment.type}</span>
        {assignedPersonnel.length > 0 ? (
            <div className="flex items-center gap-2">
                <div className="flex -space-x-2 overflow-hidden">
                    <TooltipProvider>
                        {assignedPersonnel.map(person => (
                            <Tooltip key={person!.id}>
                                <TooltipTrigger asChild>
                                    <Avatar className="h-6 w-6 border-2 border-background">
                                        <AvatarImage src={person!.avatarUrl} alt={person!.name} />
                                        <AvatarFallback>{person!.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{person!.name}</p>
                                </TooltipContent>
                            </Tooltip>
                        ))}
                    </TooltipProvider>
                </div>
            </div>
        ) : (
            <Badge variant="outline" className='gap-1.5 text-xs border-dashed'><AlertTriangle className='h-3 w-3' /> Open</Badge>
        )}
      </div>
    );
  }

function TaskDetails({ task, onTaskDelete, onTaskUpdate }: { task: CaseTask, onTaskDelete: (taskId: string) => void; onTaskUpdate: (taskId: string, values: any) => void; }) {
    const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
    
    const statusIcon = {
        'Arranged': <Badge className='bg-green-100 text-green-800' >Arranged</Badge>,
        'Partially Arranged': <Badge className='bg-yellow-100 text-yellow-800'>Partially Arranged</Badge>,
        'Open': <Badge className='bg-orange-100 text-orange-800'>Open</Badge>,
    }[task.status];
    
    const handleEditSubmit = (values: any) => {
        onTaskUpdate(task.id, values);
        setIsEditModalOpen(false);
    }

    return (
        <DialogContent className="max-w-xl">
            <DialogHeader>
                <DialogTitle className='flex items-center justify-between'>
                    {task.title}
                    {statusIcon}
                </DialogTitle>
                <DialogDescription>
                    Scheduled for {task.day}
                </DialogDescription>
            </DialogHeader>
            <div className='max-h-[60vh] overflow-y-auto pr-4'>
                <div className="space-y-4 pt-4">
                    {task.assignments && task.assignments.length > 0 ? (
                        task.assignments.map((assignment, index) => (
                            <Card key={index} className='bg-secondary/50'>
                                <CardHeader className='p-4 pb-2'>
                                    <CardTitle className='text-base'>{assignment.type}</CardTitle>
                                </CardHeader>
                                <CardContent className='p-4 pt-0'>
                                    <AssignmentRow assignment={assignment} />
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <p className='text-sm text-muted-foreground'>No specific stages have been assigned for this task.</p>
                    )}
                </div>
            </div>
            <DialogFooter className="pt-4 flex-col sm:flex-row gap-2">
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm"><Trash2 /> Delete Task</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the task
                            "{task.title}" from the weekly plan.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <DialogClose asChild>
                            <AlertDialogAction onClick={() => onTaskDelete(task.id)}>
                                Delete
                            </AlertDialogAction>
                        </DialogClose>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                    <DialogTrigger asChild>
                         <Button variant="outline" size="sm"><Pencil /> Edit Task</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Edit Task</DialogTitle>
                            <DialogDescription>Update the details for this task.</DialogDescription>
                        </DialogHeader>
                        <AddTaskForm
                            caseId={task.caseId}
                            onSubmit={handleEditSubmit}
                            setOpen={setIsEditModalOpen}
                            initialData={task}
                            isEditMode={true}
                        />
                    </DialogContent>
                </Dialog>
          </DialogFooter>
        </DialogContent>
    );
}

function TaskCard({ task, onTaskDelete, onTaskUpdate }: { task: CaseTask, onTaskDelete: (taskId: string) => void; onTaskUpdate: (taskId: string, values: any) => void; }) {
    const statusIcon = {
        'Arranged': <CheckCircle className="h-5 w-5 text-green-500" />,
        'Partially Arranged': <Circle className="h-5 w-5 text-yellow-500" />,
        'Open': <AlertTriangle className="h-5 w-5 text-orange-500" />,
    }[task.status];
  
    return (
        <Dialog>
            <DialogTrigger asChild>
                <div className="rounded-lg border bg-card p-3 text-sm cursor-pointer hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                        <p className="font-semibold">{task.title}</p>
                        {statusIcon}
                    </div>
                    <Separator className='my-2' />
                    <div className="space-y-1">
                        {task.assignments && task.assignments.map((assignment, index) => (
                            <AssignmentRow key={index} assignment={assignment} />
                        ))}
                    </div>
                </div>
            </DialogTrigger>
            <TaskDetails task={task} onTaskDelete={onTaskDelete} onTaskUpdate={onTaskUpdate} />
      </Dialog>
    );
  }

export function WeeklyPlan({ caseData, onUpdateTasks }: { caseData: Case, onUpdateTasks: (tasks: CaseTask[]) => void }) {
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const { toast } = useToast();

  const getTaskStatus = (assignments: TaskAssignment[]): CaseTask['status'] => {
    if (!assignments || assignments.length === 0) return 'Open';

    const totalAssignments = assignments.length;
    const filledAssignments = assignments.filter(a => a.assignedTo.length > 0).length;
    
    if (filledAssignments === 0) return 'Open';
    if (filledAssignments < totalAssignments) return 'Partially Arranged';
    return 'Arranged';
  }
  
  const handleTaskAdd = (values: any) => {
    const newTask: CaseTask = {
        id: `task-${Date.now()}`,
        caseId: caseData.id,
        title: values.title,
        day: values.day,
        status: getTaskStatus(values.assignments),
        assignments: values.assignments,
    };

    const updatedTasks = [...(caseData.tasks || []), newTask];
    onUpdateTasks(updatedTasks);

    toast({
        title: 'Task Added',
        description: `${newTask.title} has been added to the weekly plan.`,
    })
  };

  const handleTaskDelete = (taskId: string) => {
    const updatedTasks = (caseData.tasks || []).filter(task => task.id !== taskId);
    onUpdateTasks(updatedTasks);
    toast({
        title: 'Task Deleted',
        description: `The task has been removed from the weekly plan.`,
        variant: 'destructive'
    })
  }

  const handleTaskUpdate = (taskId: string, values: any) => {
    const updatedTasks = (caseData.tasks || []).map(task => {
        if (task.id === taskId) {
            return {
                ...task,
                ...values,
                status: getTaskStatus(values.assignments),
            };
        }
        return task;
    });
    onUpdateTasks(updatedTasks);
    toast({
        title: 'Task Updated',
        description: `The task has been successfully updated.`,
    });
  };

  const tasks = caseData.tasks || [];

  const tasksByDay = daysOfWeek.map(day => ({
    day,
    tasks: tasks.filter(task => task.day === day),
  }));

  const totalTasks = tasks.length;
  const arrangedTasks = tasks.filter(t => t.status === 'Arranged').length;
  const openTasks = tasks.filter(t => t.status === 'Open').length;
  const partialTasks = tasks.filter(t => t.status === 'Partially Arranged').length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
            <div className='flex items-center gap-2'>
                <CalendarDays /> Weekly Plan
            </div>
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogTrigger asChild>
                    <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Task</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Add New Task to Plan</DialogTitle>
                        <DialogDescription>Fill out the details for the new task for case: {caseData.title}</DialogDescription>
                    </DialogHeader>
                    <AddTaskForm
                        caseId={caseData.id}
                        onSubmit={handleTaskAdd}
                        setOpen={setIsAddModalOpen}
                    />
                </DialogContent>
            </Dialog>
        </CardTitle>
        <CardDescription>
          A day-by-day overview of the scheduled tasks for this case.
        </CardDescription>
        {tasks.length > 0 && (
             <div className="flex flex-wrap gap-2 pt-2 text-sm">
                <Badge variant='outline'>{totalTasks} Total Tasks</Badge>
                <Badge className='bg-green-100 text-green-800'>{arrangedTasks} Arranged</Badge>
                <Badge className='bg-yellow-100 text-yellow-800'>{partialTasks} Partially Arranged</Badge>
                <Badge className='bg-orange-100 text-orange-800'>{openTasks} Open</Badge>
            </div>
        )}
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
             <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-8 text-center">
                <p className="text-muted-foreground">No weekly plan has been created for this case yet.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {tasksByDay.map(({ day, tasks }) => (
                    <div key={day} className="rounded-lg bg-secondary/50 p-4">
                    <h3 className="mb-3 font-semibold">{day}</h3>
                    {tasks.length > 0 ? (
                        <div className="space-y-3">
                        {tasks.map(task => (
                            <TaskCard key={task.id} task={task} onTaskDelete={handleTaskDelete} onTaskUpdate={handleTaskUpdate} />
                        ))}
                        </div>
                    ) : (
                        <p className="text-xs text-muted-foreground">No tasks scheduled.</p>
                    )}
                    </div>
                ))}
            </div>
        )}
      </CardContent>
    </Card>
  );
}
