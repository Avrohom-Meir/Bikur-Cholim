
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { daysOfWeek, type Case, type CaseTask } from '@/lib/types';
import { CheckCircle, Circle, CalendarDays, PlusCircle } from 'lucide-react';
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
    DialogDescription
  } from '@/components/ui/dialog';
import { AddTaskForm } from './add-task-form';
import { useToast } from '@/hooks/use-toast';

function TaskCard({ task }: { task: CaseTask }) {
  const assignedPersonnel = (task.assignedTo || [])
    .map(id => {
      const volunteer = volunteers.find(v => v.id === id);
      if (volunteer) return volunteer;
      const driver = drivers.find(d => d.id === id);
      if (driver) return driver;
      return null;
    })
    .filter(Boolean);

  return (
    <div className="rounded-lg border bg-card p-3 text-sm">
      <div className="flex items-start justify-between">
        <div className='space-y-1'>
            <p className="font-semibold">{task.title}</p>
            <p className="text-xs text-muted-foreground">{task.taskType}</p>
        </div>
        {task.status === 'Arranged' ? (
          <CheckCircle className="h-5 w-5 text-green-500" />
        ) : (
          <Circle className="h-5 w-5 text-yellow-500" />
        )}
      </div>
      {task.status === 'Arranged' && assignedPersonnel.length > 0 && (
        <div className="mt-2 flex items-center justify-end gap-2 pt-2 border-t border-dashed">
            <span className="text-xs text-muted-foreground">Arranged with:</span>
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
      )}
    </div>
  );
}

export function WeeklyPlan({ caseData: initialCaseData }: { caseData: Case }) {
  const [caseData, setCaseData] = React.useState(initialCaseData);
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const { toast } = useToast();

  const handleTaskAdd = (newTaskData: { title: string; taskType: string; day: string; assignedTo?: string[] }) => {
    // In a real app, this would be a mutation to a database.
    // For now, we'll just update local state.
    const newTask: CaseTask = {
        id: `task-${Date.now()}`,
        caseId: caseData.id,
        title: newTaskData.title,
        day: newTaskData.day as any,
        taskType: newTaskData.taskType,
        status: (newTaskData.assignedTo && newTaskData.assignedTo.length > 0) ? 'Arranged' : 'Open',
        assignedTo: newTaskData.assignedTo,
    };

    const updatedTasks = [...(caseData.tasks || []), newTask];
    setCaseData({ ...caseData, tasks: updatedTasks });

    toast({
        title: 'Task Added',
        description: `${newTask.title} has been added to the weekly plan.`,
    })
  };

  const tasks = caseData.tasks || [];

  const tasksByDay = daysOfWeek.map(day => ({
    day,
    tasks: tasks.filter(task => task.day === day),
  }));

  const totalTasks = tasks.length;
  const arrangedTasks = tasks.filter(t => t.status === 'Arranged').length;
  const openTasks = totalTasks - arrangedTasks;

  if (!tasks || tasks.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                    <div className='flex items-center gap-2'>
                        <CalendarDays /> Weekly Plan
                    </div>
                    <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add Task</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Task to Plan</DialogTitle>
                                <DialogDescription>Fill out the details for the new task for case: {caseData.title}</DialogDescription>
                            </DialogHeader>
                            <AddTaskForm caseId={caseData.id} onTaskAdd={handleTaskAdd} setOpen={setIsAddModalOpen} />
                        </DialogContent>
                    </Dialog>
                </CardTitle>
                <CardDescription>
                A day-by-day overview of the scheduled tasks for this case.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-8 text-center">
                    <p className="text-muted-foreground">No weekly plan has been created for this case yet.</p>
                </div>
            </CardContent>
      </Card>
    );
  }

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
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Task to Plan</DialogTitle>
                        <DialogDescription>Fill out the details for the new task for case: {caseData.title}</DialogDescription>
                    </DialogHeader>
                    <AddTaskForm caseId={caseData.id} onTaskAdd={handleTaskAdd} setOpen={setIsAddModalOpen} />
                </DialogContent>
            </Dialog>
        </CardTitle>
        <CardDescription>
          A day-by-day overview of the scheduled tasks for this case.
        </CardDescription>
        <div className="flex gap-4 pt-2 text-sm">
            <Badge variant='outline'>{totalTasks} Total Tasks</Badge>
            <Badge className='bg-green-100 text-green-800'>{arrangedTasks} Arranged</Badge>
            <Badge className='bg-yellow-100 text-yellow-800'>{openTasks} Open</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tasksByDay.map(({ day, tasks }) => (
            <div key={day} className="rounded-lg bg-secondary/50 p-4">
              <h3 className="mb-3 font-semibold">{day}</h3>
              {tasks.length > 0 ? (
                <div className="space-y-3">
                  {tasks.map(task => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No tasks scheduled.</p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
