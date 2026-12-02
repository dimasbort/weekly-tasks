import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Task } from '../core/types';
import type { TaskRepository } from '../storage/TaskRepository';
import { useTasks } from '../hooks/useTasks';
import { getWeekDays, shiftWeek, todayISO, toWorkday, weekRangeLabel } from '../core/dates';
import { WeekView } from './WeekView';
import { AddTaskModal } from './AddTaskModal';

interface Props {
  repo: TaskRepository;
  mode: 'local' | 'cloud';
  email?: string | null;
  onSwitchMode: () => void;
  renderNotifications: (tasks: Task[]) => ReactNode;
}

export function TaskWorkspace({ repo, mode, email, onSwitchMode, renderNotifications }: Props) {
  const { tasks, today, addTask, toggleDone, renameTask, removeTask } = useTasks(repo);
  const [anchor, setAnchor] = useState(() => toWorkday(todayISO()));
  const [addingDate, setAddingDate] = useState<string | null>(null);
  const days = useMemo(() => getWeekDays(anchor), [anchor]);
  const pendingCount = tasks.filter((task) => !task.isDone).length;
  const pendingLabel = pendingCount === 1 ? 'задача' : pendingCount > 1 && pendingCount < 5 ? 'задачи' : 'задач';

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="План — на главную">
          <span className="brand-mark" aria-hidden="true">п.</span><span>план<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-note"><span className="status-dot" />Ваш личный планировщик</div>
        <div className="account-actions">
          {email && <span className="account-email" title={email}>{email}</span>}
          <button className="button button--quiet sign-out-button" onClick={onSwitchMode}>Сменить режим</button>
        </div>
      </header>

      <main className="page" id="top">
        <section className="intro">
          <div>
            <p className="eyebrow">ПОНЕДЕЛЬНИК — ПЯТНИЦА</p>
            <h1>Дела по плану<span className="heading-period">.</span></h1>
            <p className="intro-copy">Спокойно двигайтесь вперёд — шаг за шагом.</p>
          </div>
          <div className="focus-card"><span className="focus-number">{pendingCount.toString().padStart(2, '0')}</span><span className="focus-caption">{pendingLabel}<br />впереди</span></div>
        </section>

        <section className="planner" aria-label="План на неделю">
          <div className="week-toolbar">
            <div className="week-heading"><span className="section-kicker">ВАША НЕДЕЛЯ</span><h2>{weekRangeLabel(days)}</h2></div>
            <div className="week-actions">
              <button className="button button--quiet today-button" onClick={() => setAnchor(toWorkday(today))}>Сегодня</button>
              <div className="week-arrows" aria-label="Переключение недели">
                <button className="icon-button" onClick={() => setAnchor((current) => shiftWeek(current, -1))} aria-label="Предыдущая неделя">←</button>
                <button className="icon-button" onClick={() => setAnchor((current) => shiftWeek(current, 1))} aria-label="Следующая неделя">→</button>
              </div>
            </div>
          </div>
          <WeekView days={days} today={today} tasks={tasks} onToggle={toggleDone} onRename={renameTask} onDelete={removeTask} onAdd={setAddingDate} />
          {renderNotifications(tasks)}
          <div className="planner-foot"><span>Пять рабочих дней, один ясный план.</span><span>Невыполненное мягко переносится вперёд</span></div>
        </section>
        <footer className="page-footer">
          {mode === 'local'
            ? 'Локальные данные хранятся только в этом браузере на этом устройстве'
            : 'Задачи синхронизируются через ваш аккаунт Google'}
        </footer>
      </main>

      <button className="fab" onClick={() => setAddingDate(toWorkday(today))} aria-label="Добавить задачу"><span aria-hidden="true">+</span><span className="fab-label">Новая задача</span></button>
      {addingDate && <AddTaskModal defaultDate={addingDate} onSubmit={addTask} onClose={() => setAddingDate(null)} />}
    </div>
  );
}
