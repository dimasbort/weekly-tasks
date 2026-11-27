import admin from 'firebase-admin';
import webpush from 'web-push';

const env = process.env;
for (const k of ['FIREBASE_SERVICE_ACCOUNT', 'VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY', 'VAPID_SUBJECT', 'SITE_URL']) {
  if (!env[k]) throw new Error(`Не задана переменная окружения ${k}`);
}

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();
webpush.setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);

// «Завтра» по Минску (UTC+3 круглый год, перехода на летнее время нет)
const minskToday = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Minsk',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());
const computedTomorrow = new Date(Date.parse(`${minskToday}T00:00:00Z`) + 86_400_000)
  .toISOString()
  .slice(0, 10);

// Для ручного теста можно указать дату; тогда защита от повторов отключается
const testDate = (env.TARGET_DATE || '').trim();
const isTest = testDate !== '';
const target = isTest ? testDate : computedTomorrow;

const plural = (n, one, few, many) => {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

// ВАЖНО: логи публичного репозитория видны всем, поэтому пишем только счётчики
let sent = 0;
let removed = 0;
let failed = 0;
let skipped = 0;

const users = await db.collection('users').listDocuments();
for (const userRef of users) {
  const snap = await userRef.collection('tasks').where('date', '==', target).get();
  const pending = snap.docs
    .map((d) => d.data())
    .filter((t) => !t.isDone && !t.isDeleted)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  if (pending.length === 0) continue;

  const devices = await userRef.collection('devices').get();
  if (devices.empty) continue;

  const n = pending.length;
  const list = pending.slice(0, 5).map((t) => `• ${t.title}`).join('\n');
  const payload = JSON.stringify({
    title: `Завтра: ${n} ${plural(n, 'задача', 'задачи', 'задач')}`,
    body: n > 5 ? `${list}\n…и ещё ${n - 5}` : list,
    tag: `tasks-${target}`,
    url: env.SITE_URL,
  });

  let delivered = 0;
  for (const dev of devices.docs) {
    const { endpoint, keys } = dev.data();
    if (!isTest && dev.get('lastNotifiedFor') === target) {
      skipped++;
      continue;
    }
    try {
      // TTL: если устройство выключено, уведомление доставят в течение 6 часов
      await webpush.sendNotification({ endpoint, keys }, payload, { TTL: 6 * 3600 });
      delivered++;
      if (!isTest) {
        await dev.ref.set({ lastNotifiedFor: target, lastNotifiedAt: new Date().toISOString() }, { merge: true });
      }
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) {
        await dev.ref.delete(); // подписка устарела
        removed++;
      } else {
        failed++;
        console.error('Ошибка отправки, код:', e.statusCode);
      }
    }
  }

  sent += delivered;
}

console.log(
  `Дата задач: ${target}. Отправлено: ${sent}, устаревших подписок удалено: ${removed}, ошибок: ${failed}, пропущено (уже отправлено): ${skipped}`,
);
await admin.app().delete();
if (failed > 0 && sent === 0) process.exitCode = 1;
