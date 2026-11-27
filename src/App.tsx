import { useMemo, useState } from 'react';
import { LocalStorageRepository } from './storage/LocalStorageRepository';
import { useTasks } from './hooks/useTasks';
import { getWeekDays, shiftWeek, todayISO, toWorkday, weekRangeLabel } from './core/dates';
import { WeekView } from './components/WeekView';
import { AddTaskModal } from './components/AddTaskModal';
import type { Task } from './core/types';

const repo = new LocalStorageRepository();

function downloadJson(tasks: Task[]) {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tasks-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const { tasks, today, addTask, toggleDone, renameTask, removeTask } = useTasks(repo);
  // В выходные показываем следующую рабочую неделю
  const [anchor, setAnchor] = useState(() => toWorkday(todayISO()));
  const [adding, setAdding] = useState(false);

  const days = useMemo(() => getWeekDays(anchor), [anchor]);

  return (
    <div className="app">
      <header className="toolbar">
        <h1>{weekRangeLabel(days)}</h1>
        <button className="btn" onClick={() => setAnchor((a) => shiftWeek(a, -1))}>‹</button>
        <button className="btn" onClick={() => setAnchor(toWorkday(today))}>Сегодня</button>
        <button className="btn" onClick={() => setAnchor((a) => shiftWeek(a, 1))}>›</button>
        <button className="btn" onClick={() => downloadJson(tasks)}>Экспорт JSON</button>
      </header>

      <WeekView
        days={days}
        today={today}
        tasks={tasks}
        onToggle={toggleDone}
        onRename={renameTask}
        onDelete={removeTask}
      />

      <button className="fab" onClick={() => setAdding(true)} aria-label="Добавить задачу">
        +
      </button>

      {adding && (
        <AddTaskModal
          defaultDate={toWorkday(today)}
          onSubmit={addTask}
          onClose={() => setAdding(false)}
        />
      )}
    </div>
  );
}