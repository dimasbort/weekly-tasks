import { deleteDoc, doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

// Публичный ключ VAPID (не секретный)
const VAPID_PUBLIC_KEY = 'BLyH7sdG8AZwecspYknZJkN-tk3h7N3sCqmD1pX5tWPwCwCr-ZpXotfN8YgJVhCU3nEL1pQPXYVttFblWyGmzks';

function urlBase64ToUint8Array(base64: string) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function notificationsSupported(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export async function isSubscribed(): Promise<boolean> {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false;
  const reg = await navigator.serviceWorker.ready;
  return (await reg.pushManager.getSubscription()) !== null;
}

export async function enableNotifications(uid: string): Promise<void> {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Разрешение на уведомления не выдано');

  const reg = await navigator.serviceWorker.ready;
  const sub =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    }));

  const json = sub.toJSON();
  const id = await sha256Hex(sub.endpoint);
  await setDoc(doc(db, 'users', uid, 'devices', id), {
    endpoint: sub.endpoint,
    keys: json.keys ?? {},
    userAgent: navigator.userAgent.slice(0, 200),
    updatedAt: new Date().toISOString(),
  }, { merge: true });
}

export async function disableNotifications(uid: string): Promise<void> {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (!sub) return;
  const id = await sha256Hex(sub.endpoint);
  await sub.unsubscribe();
  await deleteDoc(doc(db, 'users', uid, 'devices', id));
}
