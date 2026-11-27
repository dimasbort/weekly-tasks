import type { Task, TaskHandlers } from '../core/types';
import { DayColumn } from './DayColumn';

interface Props extends TaskHandlers {
  days: string[];
  today: string;
  tasks: Task[];
}

export function WeekView({ days, today, tasks, ...handlers }: Props) {
  return (
    <main className="week">
      {days.map((d) => (
        <DayColumn
          key={d}
          date={d}
          isToday={d === today}
          tasks={tasks.filter((t) => t.date === d)}
          {...handlers}
        />
      ))}
    </main>
  );
}