import type { Task, TaskHandlers } from '../core/types';
import { dayMonth, weekdayName } from '../core/dates';
import { TaskItem } from './TaskItem';

interface Props extends TaskHandlers {
  date: string;
  isToday: boolean;
  tasks: Task[];
}

export function DayColumn({ date, isToday, tasks, ...handlers }: Props) {
  const sorted = [...tasks].sort(
    (a, b) => Number(a.isDone) - Number(b.isDone) || a.createdAt.localeCompare(b.createdAt),
  );

  return (
    <section className={`day ${isToday ? 'day--today' : ''}`}>
      <header className="day__head">
        <div className="day__name">{weekdayName(date)}</div>
        <div className="day__date">{dayMonth(date)}</div>
        <span className="day__count">{tasks.length.toString().padStart(2, '0')}</span>
      </header>
      {sorted.length === 0 ? <div className="empty">Пока свободно</div> : (
        <ul className="tasks">{sorted.map((task) => <TaskItem key={task.id} task={task} {...handlers} />)}</ul>
      )}
    </section>
  );
}
