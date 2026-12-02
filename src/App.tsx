import { lazy, Suspense, useMemo, useState } from 'react';
import { IndexedDbTaskRepository } from './storage/IndexedDbTaskRepository';
import { TaskWorkspace } from './components/TaskWorkspace';
import { LocalNotificationSettings } from './components/LocalNotificationSettings';

const CloudMode = lazy(() => import('./CloudMode'));
const MODE_KEY = 'weekly-tasks:mode';
type Mode = 'choose' | 'local' | 'cloud';

function readMode(): Mode {
  const saved = localStorage.getItem(MODE_KEY);
  return saved === 'local' || saved === 'cloud' ? saved : 'choose';
}

function LocalMode({ onSwitchMode }: { onSwitchMode: () => void }) {
  const repo = useMemo(() => new IndexedDbTaskRepository(), []);
  return (
    <TaskWorkspace
      repo={repo}
      mode="local"
      onSwitchMode={onSwitchMode}
      renderNotifications={(tasks) => <LocalNotificationSettings tasks={tasks} />}
    />
  );
}

export default function App() {
  const [mode, setMode] = useState<Mode>(readMode);

  const selectMode = (next: Mode) => {
    if (next === 'choose') localStorage.removeItem(MODE_KEY);
    else localStorage.setItem(MODE_KEY, next);
    setMode(next);
  };

  if (mode === 'local') return <LocalMode onSwitchMode={() => selectMode('choose')} />;
  if (mode === 'cloud') {
    return (
      <Suspense fallback={<main className="auth-screen"><section className="auth-card auth-card--loading"><span className="brand-mark" aria-hidden="true">п.</span><p>Загружаем режим синхронизации…</p></section></main>}>
        <CloudMode onSwitchMode={() => selectMode('choose')} />
      </Suspense>
    );
  }

  return <ModePicker onChoose={selectMode} />;
}

function ModePicker({ onChoose }: { onChoose: (mode: Mode) => void }) {
  return (
    <main className="auth-screen">
      <section className="auth-card mode-card">
        <a className="brand auth-brand" href="#top" aria-label="План"><span className="brand-mark" aria-hidden="true">п.</span><span>план<span className="brand-period">.</span></span></a>
        <p className="eyebrow">ВАШ ЛИЧНЫЙ ПЛАНИРОВЩИК</p>
        <h1>Как продолжить<span className="heading-period">?</span></h1>
        <p className="auth-copy">Выберите, где хранить задачи. Режимы не объединяются.</p>
        <div className="mode-choices">
          <button className="mode-choice" onClick={() => onChoose('local')}>
            <span className="mode-choice__icon" aria-hidden="true">⌂</span>
            <span className="mode-choice__body"><strong>Только это устройство</strong><small>Без аккаунта и синхронизации. Задачи остаются в локальной базе этого браузера.</small></span>
            <span className="mode-choice__arrow" aria-hidden="true">→</span>
          </button>
          <button className="mode-choice" onClick={() => onChoose('cloud')}>
            <span className="mode-choice__icon mode-choice__icon--cloud" aria-hidden="true">↗</span>
            <span className="mode-choice__body"><strong>Google и синхронизация</strong><small>Один список задач на компьютере и телефоне. Потребуется вход через Google.</small></span>
            <span className="mode-choice__arrow" aria-hidden="true">→</span>
          </button>
        </div>
        <p className="auth-privacy">Локальные задачи не копируются в облачный аккаунт.</p>
      </section>
    </main>
  );
}
