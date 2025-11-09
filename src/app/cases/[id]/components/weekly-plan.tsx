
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
import { CheckCircle, Circle, CalendarDays } from 'lucide-react';
import { volunteers } from '@/lib/data';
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

function TaskCard({ task }: { task: CaseTask }) {
  const assignedVolunteer = volunteers.find(v => v.id === task.assignedTo);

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
      {task.status === 'Arranged' && assignedVolunteer && (
        <div className="mt-2 flex items-center justify-end gap-2 pt-2 border-t border-dashed">
            <span className="text-xs text-muted-foreground">Arranged with:</span>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger>
                        <Avatar className="h-6 w-6">
                            <AvatarImage src={assignedVolunteer.avatarUrl} alt={assignedVolunteer.name} />
                            <AvatarFallback>{assignedVolunteer.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{assignedVolunteer.name}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </div>
      )}
    </div>
  );
}

export function WeeklyPlan({ caseData }: { caseData: Case }) {
  if (!caseData.tasks || caseData.tasks.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <CalendarDays /> Weekly Plan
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

  const tasksByDay = daysOfWeek.map(day => ({
    day,
    tasks: caseData.tasks!.filter(task => task.day === day),
  }));

  const totalTasks = caseData.tasks.length;
  const arrangedTasks = caseData.tasks.filter(t => t.status === 'Arranged').length;
  const openTasks = totalTasks - arrangedTasks;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <CalendarDays /> Weekly Plan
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
