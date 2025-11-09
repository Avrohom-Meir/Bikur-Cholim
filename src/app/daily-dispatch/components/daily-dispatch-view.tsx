
'use client';

import * as React from 'react';
import { addDays, format, isSameDay, subDays } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import type { Case, CaseTask, TaskAssignment } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { TaskEditor } from '@/components/task-editor';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { doc, Timestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

type DailyTask = {
  caseInfo: {
    id: string;
    title: string;
  };
  task: CaseTask;
};

function PendingTaskCard({ dailyTask, onTaskUpdate }: { dailyTask: DailyTask; onTaskUpdate: (updatedTask: CaseTask) => void; }) {
    const { task } = dailyTask;
    const [isOpen, setIsOpen] = React.useState(false);

    const getMissingAssignments = (assignments: TaskAssignment[]) => {
        const missing: { type: string, count: number }[] = [];
        assignments.forEach(a => {
            if (a.assignedTo.length === 0) {
                const existing = missing.find(m => m.type === a.type);
                if (existing) {
                    existing.count++;
                } else {
                    missing.push({ type: a.type, count: 1 });
                }
            }
        });
        return missing;
    }

    const missingAssignments = getMissingAssignments(task.assignments);

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <div className="bg-secondary/50 rounded-lg p-3 text-sm cursor-pointer hover:bg-secondary transition-colors">
                    <p className="font-semibold">{task.title}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {missingAssignments.map((missing, index) => (
                            <Badge key={index} variant="outline" className="text-orange-600 border-orange-300">
                                <AlertTriangle className="mr-1 h-3 w-3" />
                                {missing.count} {missing.type} needed
                            </Badge>
                        ))}
                    </div>
                </div>
            </DialogTrigger>
            <TaskEditor 
                task={task} 
                caseTitle={dailyTask.caseInfo.title}
                onTaskUpdate={(updatedValues) => onTaskUpdate({ ...task, ...updatedValues })}
                setOpen={setIsOpen}
            />
        </Dialog>
    )
}

function ArrangedTaskCard({ dailyTask, onTaskUpdate }: { dailyTask: DailyTask, onTaskUpdate: (updatedTask: CaseTask) => void; }) {
    const { task } = dailyTask;
    const [isOpen, setIsOpen] = React.useState(false);

    const getFilledAssignments = (assignments: TaskAssignment[]) => {
        return assignments.filter(a => a.assignedTo.length > 0);
    };

    const arrangedAssignments = getFilledAssignments(task.assignments);

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
             <DialogTrigger asChild>
                <div className="bg-secondary/50 rounded-lg p-3 text-sm cursor-pointer hover:bg-secondary transition-colors">
                    <p className="font-semibold">{task.title}</p>
                    <div className="space-y-2 mt-2">
                        {arrangedAssignments.map((assignment, index) => (
                            <div key={index}>
                                <p className='text-xs font-semibold uppercase text-muted-foreground'>{assignment.type}</p>
                                <p>{assignment.assignedTo.join(', ')}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </DialogTrigger>
            <TaskEditor 
                task={task} 
                caseTitle={dailyTask.caseInfo.title}
                onTaskUpdate={(updatedValues) => onTaskUpdate({ ...task, ...updatedValues })}
                setOpen={setIsOpen}
            />
        </Dialog>
    );
}

export function DailyDispatchView({ initialCases }: { initialCases: Case[] }) {
  const [allCases, setAllCases] = React.useState(initialCases);
  const [currentDate, setCurrentDate] = React.useState(new Date());
  const [showArranged, setShowArranged] = React.useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();

  React.useEffect(() => {
    setAllCases(initialCases);
  }, [initialCases]);

  const handleTaskUpdate = (updatedTask: CaseTask) => {
    const caseToUpdate = allCases.find(c => c.id === updatedTask.caseId);
    if (!caseToUpdate) return;

    const getTaskStatus = (assignments: TaskAssignment[]): CaseTask['status'] => {
        if (!assignments || assignments.length === 0) return 'Open';
        const totalAssignments = assignments.length;
        const filledAssignments = assignments.filter(a => a.assignedTo.length > 0).length;
        
        if (filledAssignments === 0) return 'Open';
        if (filledAssignments < totalAssignments) return 'Partially Arranged';
        return 'Arranged';
    }

    const updatedTaskWithStatus = {
        ...updatedTask,
        status: getTaskStatus(updatedTask.assignments),
    }

    const updatedTasksForCase = (caseToUpdate.tasks || []).map(t => t.id === updatedTask.id ? updatedTaskWithStatus : t);
    
    const newAllCases = allCases.map(c => c.id === updatedTask.caseId ? { ...c, tasks: updatedTasksForCase } : c);
    setAllCases(newAllCases);

    const caseRef = doc(firestore, 'cases', updatedTask.caseId);
    
    const tasksForFirestore = updatedTasksForCase.map(task => {
        let taskDate: Date | Timestamp = new Date();
        if (task.date instanceof Timestamp) {
            taskDate = task.date;
        } else if (typeof task.date === 'string') {
            taskDate = new Date(task.date);
        } else if (task.date instanceof Date) {
            taskDate = task.date;
        }

        return {
            ...task,
            date: taskDate instanceof Date ? Timestamp.fromDate(taskDate) : taskDate,
        }
    });

    updateDocumentNonBlocking(caseRef, { tasks: tasksForFirestore });

    toast({
        title: "Task Updated",
        description: `Task "${updatedTask.title}" has been successfully updated.`
    });
  }

  const dailyTasks = React.useMemo(() => {
    const tasks: DailyTask[] = [];
    allCases.forEach(c => {
      (c.tasks || []).forEach(t => {
        const taskDate = new Date(t.date as string); 
        if (isSameDay(taskDate, currentDate)) {
          tasks.push({
            caseInfo: { id: c.id, title: c.title },
            task: t,
          });
        }
      });
    });
    return tasks;
  }, [allCases, currentDate]);

  const filteredTasks = dailyTasks.filter(t =>
    showArranged ? t.task.status === 'Arranged' : t.task.status !== 'Arranged'
  );

  const tasksByCase = filteredTasks.reduce((acc, task) => {
    if (!acc[task.caseInfo.id]) {
      acc[task.caseInfo.id] = {
        caseTitle: task.caseInfo.title,
        tasks: [],
      };
    }
    acc[task.caseInfo.id].tasks.push(task);
    return acc;
  }, {} as Record<string, { caseTitle: string; tasks: DailyTask[] }>);


  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" size="icon" onClick={() => setCurrentDate(subDays(currentDate, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn('w-full justify-start text-left font-normal')}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(currentDate, 'PPP')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={currentDate} onSelect={date => date && setCurrentDate(date)} initialFocus />
            </PopoverContent>
          </Popover>
          <Button variant="outline" size="icon" onClick={() => setCurrentDate(addDays(currentDate, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center space-x-2">
          <Label htmlFor="show-arranged">{showArranged ? 'Showing Arranged' : 'Showing Pending'}</Label>
          <Switch id="show-arranged" checked={showArranged} onCheckedChange={setShowArranged} />
        </div>
      </div>

      <div className="space-y-4">
        {Object.keys(tasksByCase).length > 0 ? (
            Object.entries(tasksByCase).map(([caseId, data]) => (
                <Card key={caseId}>
                    <CardHeader>
                        <CardTitle>
                            <Link href={`/cases/${caseId}`} className='hover:underline'>
                                {data.caseTitle}
                            </Link>
                        </CardTitle>
                        <CardDescription>
                            {data.tasks.length} task{data.tasks.length > 1 ? 's' : ''} for this case today
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {data.tasks.map(dailyTask => (
                            showArranged
                                ? <ArrangedTaskCard key={dailyTask.task.id} dailyTask={dailyTask} onTaskUpdate={handleTaskUpdate} />
                                : <PendingTaskCard key={dailyTask.task.id} dailyTask={dailyTask} onTaskUpdate={handleTaskUpdate} />
                        ))}
                    </CardContent>
                </Card>
            ))
        ) : (
            <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-8 text-center mt-16">
                <h3 className="text-lg font-semibold">
                    {showArranged ? 'No Arranged Tasks' : 'All Tasks Arranged!'}
                </h3>
                <p className="text-muted-foreground">
                    {showArranged
                        ? `There are no fully arranged tasks for ${format(currentDate, 'PPP')}.`
                        : `There are no pending tasks for ${format(currentDate, 'PPP')}. Well done!`}
                </p>
             </div>
        )}
      </div>
    </div>
  );
}
