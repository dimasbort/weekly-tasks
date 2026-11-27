import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Task } from '../core/types';
import type { TaskRepository } from '../storage/TaskRepository';
import { computeRollover } from '../core/rollover';
import { todayISO, toWorkday } from '../core/dates';

export function useTasks(repo: TaskRepository) {
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [today, setToday] = useState(todayISO);

  // Подписка на хранилище
  useEffect(() => repo.subscribe(setAllTasks), [repo]);

  // Обновление "сегодня": таймер, возврат на вкладку, фокус окна
  useEffect(() => {
    const refresh = () => setToday(todayISO());
    const id = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  // Перенос просроченных задач (срабатывает при смене списка или дня)
  useEffect(() => {
    const moved = computeRollover(allTasks, today, new Date().toISOString());
    if (moved.length > 0) void repo.upsert(moved);
  }, [allTasks, today, repo]);

  const tasks = useMemo(() => allTasks.filter((t) => !t.isDeleted), [allTasks]);

  const addTask = useCallback(
    (title: string, date: string) => {
      const now = new Date().toISOString();
      const day = toWorkday(date);
      const task: Task = {
        id: crypto.randomUUID(),
        title: title.trim(),
        date: day,
        originalDate: day,
        isDone: false,
        doneAt: null,
        createdAt: now,
        updatedAt: now,
        isDeleted: false,
      };
      void repo.upsert([task]);
    },
    [repo],
  );

  const toggleDone = useCallback(
    (task: Task) => {
      const now = new Date().toISOString();
      const isDone = !task.isDone;
      void repo.upsert([{ ...task, isDone, doneAt: isDone ? now : null, updatedAt: now }]);
    },
    [repo],
  );

  const renameTask = useCallback(
    (task: Task, title: string) => {
      void repo.upsert([{ ...task, title, updatedAt: new Date().toISOString() }]);
    },
    [repo],
  );

  const removeTask = useCallback(
    (task: Task) => {
      void repo.upsert([{ ...task, isDeleted: true, updatedAt: new Date().toISOString() }]);
    },
    [repo],
  );

  return { tasks, today, addTask, toggleDone, renameTask, removeTask };
}