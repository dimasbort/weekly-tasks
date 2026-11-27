import type { Task, TaskHandlers } from '../core/types';
import { dayMonth, weekdayName } from '../core/dates';
import { TaskItem } from './TaskItem';

interface Props extends TaskHandlers {
  date: string;
  isToday: boolean;
  tasks: Task[];
}

export function DayColumn({ date, isToday, tasks, ...handlers }: Props) {
  // Невыполненные сверху, внутри групп по времени создания
  const sorted = [...tasks].sort(
    (a, b) => Number(a.isDone) - Number(b.isDone) || a.createdAt.localeCompare(b.createdAt),
  );

  return (
    <section className={`day ${isToday ? 'day--today' : ''}`}>
      <header className="day__head">
        <div className="day__name">{weekdayName(date)}</div>
        <div className="day__date">{dayMonth(date)}</div>
      </header>
      {sorted.length === 0 ? (
        <div className="empty">Нет задач</div>
      ) : (
        <ul className="tasks">
          {sorted.map((t) => (
            <TaskItem key={t.id} task={t} {...handlers} />
          ))}
        </ul>
      )}
    </section>
  );
}