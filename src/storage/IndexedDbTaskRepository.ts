import type { Task } from '../core/types';
import type { TaskRepository } from './TaskRepository';

const DATABASE_NAME = 'weekly-tasks-local';
const DATABASE_VERSION = 1;
const TASK_STORE = 'tasks';

export class IndexedDbTaskRepository implements TaskRepository {
  private readonly listeners = new Set<(tasks: Task[]) => void>();
  private readonly database = this.openDatabase();
  private readonly channel = typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel(`${DATABASE_NAME}:updates`)
    : null;

  constructor() {
    if (this.channel) {
      this.channel.onmessage = () => { void this.refreshListeners(); };
    }
  }

  private openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(TASK_STORE)) db.createObjectStore(TASK_STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Не удалось открыть локальную базу задач.'));
      request.onblocked = () => reject(new Error('Закройте другие вкладки приложения и попробуйте снова.'));
    });
  }

  private async readAll(): Promise<Task[]> {
    const db = await this.database;
    return new Promise((resolve, reject) => {
      const request = db.transaction(TASK_STORE, 'readonly').objectStore(TASK_STORE).getAll();
      request.onsuccess = () => resolve(request.result as Task[]);
      request.onerror = () => reject(request.error ?? new Error('Не удалось прочитать локальные задачи.'));
    });
  }

  private async refreshListeners() {
    const tasks = await this.readAll();
    this.listeners.forEach((listener) => listener(tasks));
  }

  subscribe(onChange: (tasks: Task[]) => void): () => void {
    this.listeners.add(onChange);
    let active = true;
    void this.readAll().then((tasks) => {
      if (active) onChange(tasks);
    });
    return () => {
      active = false;
      this.listeners.delete(onChange);
    };
  }

  async upsert(tasks: Task[]): Promise<void> {
    const db = await this.database;
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(TASK_STORE, 'readwrite');
      const store = transaction.objectStore(TASK_STORE);
      tasks.forEach((task) => store.put(task));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Не удалось сохранить локальные задачи.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Сохранение локальных задач отменено.'));
    });
    await this.refreshListeners();
    this.channel?.postMessage('changed');
  }
}
