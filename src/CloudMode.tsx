import { useMemo } from 'react';
import { useAuth } from './hooks/useAuth';
import { FirestoreRepository } from './storage/FirestoreRepository';
import { TaskWorkspace } from './components/TaskWorkspace';
import { NotifyButton } from './components/NotifyButton';

export default function CloudMode({ onSwitchMode }: { onSwitchMode: () => void }) {
  const { user, loading, error, signIn, signOutUser } = useAuth();
  const repo = useMemo(() => user ? new FirestoreRepository(user.uid) : null, [user?.uid]);

  const leaveMode = () => {
    if (user) signOutUser();
    onSwitchMode();
  };

  if (loading) {
    return <main className="auth-screen"><section className="auth-card auth-card--loading"><span className="brand-mark" aria-hidden="true">п.</span><p>Загружаем облачный список…</p></section></main>;
  }

  if (!user || !repo) {
    return (
      <main className="auth-screen">
        <section className="auth-card">
          <button type="button" className="mode-back" onClick={leaveMode}>← Выбрать другой режим</button>
          <a className="brand auth-brand" href="#top" aria-label="План"><span className="brand-mark" aria-hidden="true">п.</span><span>план<span className="brand-period">.</span></span></a>
          <p className="eyebrow">РЕЖИМ СИНХРОНИЗАЦИИ</p>
          <h1>Войдите в Google<span className="heading-period">.</span></h1>
          <p className="auth-copy">Задачи будут храниться в облаке и синхронизироваться между вашими устройствами.</p>
          <button className="google-button" onClick={() => void signIn()}><span className="google-mark">G</span><span>Продолжить с Google</span></button>
          {error && <p className="auth-error" role="alert">{error}</p>}
        </section>
      </main>
    );
  }

  return (
    <TaskWorkspace
      repo={repo}
      mode="cloud"
      email={user.email}
      onSwitchMode={leaveMode}
      renderNotifications={() => <NotifyButton uid={user.uid} />}
    />
  );
}
