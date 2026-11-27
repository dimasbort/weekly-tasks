import type { Task } from '../core/types';
import type { TaskRepository } from './TaskRepository';

const KEY = 'weekly-tasks:v1';

function read(): Task[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Task[]) : [];
  } catch {
    return [];
  }
}

export class LocalStorageRepository implements TaskRepository {
  private listeners = new Set<(tasks: Task[]) => void>();

  subscribe(onChange: (tasks: Task[]) => void): () => void {
    this.listeners.add(onChange);
    onChange(read());
    return () => {
      this.listeners.delete(onChange);
    };
  }

  async upsert(tasks: Task[]): Promise<void> {
    const byId = new Map(read().map((t) => [t.id, t]));
    for (const t of tasks) byId.set(t.id, t);
    const all = [...byId.values()];
    localStorage.setItem(KEY, JSON.stringify(all));
    this.listeners.forEach((l) => l(all));
  }
}