import { useState } from 'react';
import type { Task, TaskHandlers } from '../core/types';
import { shortLabel } from '../core/dates';

interface Props extends TaskHandlers {
  task: Task;
}

export function TaskItem({ task, onToggle, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  const commit = () => {
    const title = draft.trim();
    if (title && title !== task.title) onRename(task, title);
    setEditing(false);
  };

  return (
    <li className={`task ${task.isDone ? 'task--done' : ''}`}>
      <input
        type="checkbox"
        checked={task.isDone}
        onChange={() => onToggle(task)}
        aria-label="Выполнено"
      />
      <div className="task__body">
        {editing ? (
          <input
            autoFocus
            className="task__edit"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') setEditing(false);
            }}
          />
        ) : (
          <span
            className="task__title"
            onClick={() => {
              setDraft(task.title);
              setEditing(true);
            }}
          >
            {task.title}
          </span>
        )}
        {task.originalDate !== task.date && (
          <span className="task__moved">перенесено с {shortLabel(task.originalDate)}</span>
        )}
      </div>
      <button className="task__delete" onClick={() => onDelete(task)} aria-label="Удалить">
        ×
      </button>
    </li>
  );
}