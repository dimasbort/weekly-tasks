import type { Task } from '../core/types';

export interface TaskRepository {
  /** Вызывает onChange сразу и при каждом изменении. Возвращает функцию отписки. */
  subscribe(onChange: (tasks: Task[]) => void): () => void;
  /** Создаёт или обновляет задачи по id. Удаление = isDeleted: true. */
  upsert(tasks: Task[]): Promise<void>;
}