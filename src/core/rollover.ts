import type { Task } from './types';
import { toWorkday } from './dates';

/**
 * Возвращает обновлённые копии задач, которые нужно перенести:
 * не выполнены, не удалены и стоят на дату раньше сегодняшней.
 * Новая дата: сегодня (если будни) или ближайший понедельник.
 * Функция идемпотентна: повторный вызов после переноса вернёт пустой список.
 */
export function computeRollover(tasks: Task[], today: string, now: string): Task[] {
  const target = toWorkday(today);
  return tasks
    .filter((t) => !t.isDeleted && !t.isDone && t.date < today)
    .map((t) => ({ ...t, date: target, updatedAt: now }));
}