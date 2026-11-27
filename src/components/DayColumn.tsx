import type { Task, TaskHandlers } from '../core/types';
import { dayMonth, weekdayName } from '../core/dates';
import { TaskItem } from './TaskItem';

interface Props extends TaskHandlers {
  date: string;
  isToday: boolean;
  tasks: Task[];
  onAdd: () => void;
}

export function DayColumn({ date, isToday, tasks, onAdd, ...handlers }: Props) {
  const sorted = [...tasks].sort(
    (a, b) => Number(a.isDone) - Number(b.isDone) || a.createdAt.localeCompare(b.createdAt),
  );

  return (
    <section className={`day ${isToday ? 'day--today' : ''}`}>
      <button type="button" className="day__head day__add" onClick={onAdd} aria-label={`Добавить задачу на ${weekdayName(date)}, ${dayMonth(date)}`}>
        <span className="day__heading">
          <span className="day__name">{weekdayName(date)}</span>
          <span className="day__date">{dayMonth(date)}</span>
        </span>
        <span className="day__count">{tasks.length.toString().padStart(2, '0')}</span>
        <span className="day__add-icon" aria-hidden="true">+</span>
      </button>
      {sorted.length === 0 ? <div className="empty">Пока свободно</div> : (
        <ul className="tasks">{sorted.map((task) => <TaskItem key={task.id} task={task} {...handlers} />)}</ul>
      )}
    </section>
  );
}
