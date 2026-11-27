export interface Task {
  id: string;
  title: string;
  /** Дата, на которой задача показывается сейчас, формат "2026-11-30" */
  date: string;
  /** Дата, на которую задача была поставлена изначально */
  originalDate: string;
  isDone: boolean;
  doneAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Мягкое удаление: нужно для будущей синхронизации */
  isDeleted: boolean;
}

export interface TaskHandlers {
  onToggle: (task: Task) => void;
  onRename: (task: Task, title: string) => void;
  onDelete: (task: Task) => void;
}