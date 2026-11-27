import { useEffect, useState } from 'react';
import {
  disableNotifications,
  enableNotifications,
  isSubscribed,
  notificationsSupported,
} from '../notifications';

export function NotifyButton({ uid }: { uid: string }) {
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!notificationsSupported()) {
      setOn(false);
      return;
    }
    void isSubscribed()
      .then((subscribed) => { if (active) setOn(subscribed); })
      .catch(() => { if (active) setOn(false); });
    return () => { active = false; };
  }, []);

  if (!notificationsSupported()) return null;

  const toggle = async () => {
    setBusy(true);
    setError(null);
    try {
      if (on) {
        await disableNotifications(uid);
        setOn(false);
      } else {
        await enableNotifications(uid);
        setOn(true);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось изменить настройку уведомлений.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="notify-panel" aria-label="Настройки напоминаний">
      <div className="notify-panel__copy">
        <span className="notify-panel__icon" aria-hidden="true">◷</span>
        <div>
          <strong>Напоминания о задачах</strong>
          <p>{on ? 'Уведомления включены на этом устройстве.' : 'Напомним в 10:00 о задачах на следующий день.'}</p>
          <span className="notify-panel__hint">Включите отдельно на компьютере и телефоне.</span>
          {error && <span className="notify-panel__error" role="alert">{error}</span>}
        </div>
      </div>
      <button className={`button notify-panel__button ${on ? 'button--quiet' : 'btn--primary'}`} disabled={busy || on === null} onClick={() => void toggle()}>
        {busy ? 'Секунду…' : on ? 'Отключить' : 'Включить уведомления'}
      </button>
    </section>
  );
}
