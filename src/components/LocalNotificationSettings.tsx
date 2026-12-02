import { useEffect, useState } from 'react';
import { addDays, format } from 'date-fns';
import type { Task } from '../core/types';

const ENABLED_KEY = 'weekly-tasks:local-reminders-enabled';
const SENT_PREFIX = 'weekly-tasks:local-reminder-sent:';

interface Props { tasks: Task[] }

export function LocalNotificationSettings({ tasks }: Props) {
  const supported = 'Notification' in window && 'serviceWorker' in navigator;
  const [enabled, setEnabled] = useState(() =>
    supported && Notification.permission === 'granted' && localStorage.getItem(ENABLED_KEY) === 'true',
  );
  const [message, setMessage] = useState('Напоминание появится в 10:00, пока приложение открыто.');

  useEffect(() => {
    if (!enabled || !supported) return;

    const checkForReminder = async () => {
      const now = new Date();
      const minuteOfDay = now.getHours() * 60 + now.getMinutes();
      // The app checks at 10:00 and allows a short window for background timer throttling.
      if (minuteOfDay < 600 || minuteOfDay >= 630 || Notification.permission !== 'granted') return;

      const targetDate = format(addDays(now, 1), 'yyyy-MM-dd');
      if (localStorage.getItem(`${SENT_PREFIX}${targetDate}`)) return;
      const pending = tasks.filter((task) => task.date === targetDate && !task.isDone && !task.isDeleted);
      if (pending.length === 0) return;

      const list = pending.slice(0, 5).map((task) => `• ${task.title}`).join('\n');
      const body = pending.length > 5 ? `${list}\n…и ещё ${pending.length - 5}` : list;
      try {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(`Завтра: ${pending.length} ${taskWord(pending.length)}`, {
          body,
          icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
          badge: `${import.meta.env.BASE_URL}pwa-64x64.png`,
          tag: `local-tasks-${targetDate}`,
          data: { url: import.meta.env.BASE_URL },
        });
        localStorage.setItem(`${SENT_PREFIX}${targetDate}`, 'true');
      } catch {
        setMessage('Не удалось показать уведомление. Проверьте разрешения браузера и Windows.');
      }
    };

    const onVisibilityChange = () => { if (!document.hidden) void checkForReminder(); };
    const timer = window.setInterval(() => void checkForReminder(), 30_000);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onVisibilityChange);
    void checkForReminder();
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onVisibilityChange);
    };
  }, [enabled, supported, tasks]);

  const enable = async () => {
    if (!supported) {
      setMessage('Этот браузер не поддерживает локальные уведомления.');
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setMessage('Разрешите уведомления для приложения в настройках браузера.');
        return;
      }
      localStorage.setItem(ENABLED_KEY, 'true');
      setEnabled(true);
      setMessage('Локальные напоминания включены на этом устройстве.');
    } catch {
      setMessage('Не удалось включить уведомления в этом браузере.');
    }
  };

  const disable = () => {
    localStorage.removeItem(ENABLED_KEY);
    setEnabled(false);
    setMessage('Локальные напоминания выключены.');
  };

  return (
    <section className="notify-panel" aria-label="Локальные напоминания">
      <div className="notify-panel__copy">
        <span className="notify-panel__icon" aria-hidden="true">◷</span>
        <div>
          <strong>Напоминания только на этом устройстве</strong>
          <p>{supported ? message : 'Браузер не поддерживает системные уведомления.'}</p>
          <span className="notify-panel__hint">Без входа и отправки задач в облако. Приложение должно быть открыто.</span>
        </div>
      </div>
      {supported && (
        <button className={`button notify-panel__button ${enabled ? 'button--quiet' : 'btn--primary'}`} onClick={() => void (enabled ? disable() : enable())}>
          {enabled ? 'Отключить' : 'Включить уведомления'}
        </button>
      )}
    </section>
  );
}

function taskWord(count: number) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) return 'задача';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'задачи';
  return 'задач';
}
