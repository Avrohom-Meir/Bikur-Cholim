
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { type Case, type CaseTask, type TaskAssignment } from '@/lib/types';
import { CheckCircle, Circle, CalendarDays, PlusCircle, AlertTriangle, Trash2, Pencil, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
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
import { addDays, format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Timestamp } from 'firebase/firestore';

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
      <div className="space-y-2">
        <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted-foreground">{assignment.type}</span>
            {assignment.startTime && (
                <Badge variant="outline" className='text-xs'>
                    <Clock className="mr-1 h-3 w-3" />
                    {assignment.startTime} {assignment.endTime && `- ${assignment.endTime}`}
                </Badge>
            )}
        </div>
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

    const formatDate = (date: string | Timestamp | Date) => {
        const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date);
        return format(dateObj, 'EEEE, MMMM d, yyyy');
    }
    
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
                    Scheduled for {formatDate(task.date)}
                </DialogDescription>
            </DialogHeader>
            <div className='max-h-[60vh] overflow-y-auto pr-4'>
                <div className="space-y-4 pt-4">
                    {task.assignments && task.assignments.length > 0 ? (
                        task.assignments.map((assignment, index) => (
                            <Card key={index} className='bg-secondary/50'>
                                <CardContent className='p-4'>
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
                    <DialogContent className="max-w-3xl">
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
                    <div className="space-y-3">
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
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const weekStartsOn = 1; // Monday
  const weekStart = startOfWeek(currentDate, { weekStartsOn });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn });
  const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });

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
        date: Timestamp.fromDate(values.date),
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
                date: Timestamp.fromDate(values.date),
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

  const formatDateForDay = (date: string | Timestamp | Date) => {
      const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date);
      return isSameDay(dateObj, day)
  }
  
  const changeWeek = (direction: 'next' | 'prev') => {
    const amount = direction === 'next' ? 7 : -7;
    setCurrentDate(prev => addDays(prev, amount));
  }

  const totalTasks = tasks.length;
  const arrangedTasks = tasks.filter(t => t.status === 'Arranged').length;
  const openTasks = tasks.filter(t => t.status === 'Open').length;
  const partialTasks = tasks.filter(t => t.status === 'Partially Arranged').length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={() => changeWeek('prev')}><ChevronLeft className="h-4 w-4" /></Button>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn("w-full sm:w-[280px] justify-start text-left font-normal")}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {format(weekStart, 'LLL dd, y')} - {format(weekEnd, 'LLL dd, y')}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={currentDate}
                        onSelect={(date) => date && setCurrentDate(date)}
                        initialFocus
                    />
                    </PopoverContent>
                </Popover>
                <Button variant="outline" size="icon" onClick={() => changeWeek('next')}><ChevronRight className="h-4 w-4" /></Button>
            </div>
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogTrigger asChild>
                    <Button size="sm" className='w-full sm:w-auto'><PlusCircle className="mr-2 h-4 w-4" /> Add Task</Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl">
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
        </div>
        {tasks.length > 0 && (
             <div className="flex flex-wrap gap-2 text-sm mb-4">
                <Badge variant='outline'>{totalTasks} Total Tasks</Badge>
                <Badge className='bg-green-100 text-green-800'>{arrangedTasks} Arranged</Badge>
                <Badge className='bg-yellow-100 text-yellow-800'>{partialTasks} Partially Arranged</Badge>
                <Badge className='bg-orange-100 text-orange-800'>{openTasks} Open</Badge>
            </div>
        )}
      <div>
        {tasks.length === 0 ? (
             <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-8 text-center">
                <p className="text-muted-foreground">No weekly plan has been created for this case yet.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
                {daysInWeek.map((day) => {
                    const dayTasks = tasks.filter(task => {
                        const taskDate = task.date instanceof Timestamp ? task.date.toDate() : new Date(task.date);
                        return isSameDay(taskDate, day);
                    });
                    return (
                        <div key={day.toString()} className="rounded-lg bg-secondary/50 p-4">
                            <h3 className="mb-1 font-semibold text-center">{format(day, 'E')}</h3>
                            <p className="text-xs text-muted-foreground text-center mb-3">{format(day, 'd MMM')}</p>
                            {dayTasks.length > 0 ? (
                                <div className="space-y-3">
                                {dayTasks.map(task => (
                                    <TaskCard key={task.id} task={task} onTaskDelete={handleTaskDelete} onTaskUpdate={handleTaskUpdate} />
                                ))}
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground pt-4 text-center">No tasks.</p>
                            )}
                        </div>
                    )
                })}
            </div>
        )}
      </div>
    </div>
  );
}
