# План

Личный планировщик задач на рабочую неделю. Данные и подписки push-уведомлений хранятся в Cloud Firestore под Google-аккаунтом. GitHub Actions ежедневно ищет незавершённые задачи на следующий день и отправляет Web Push через VAPID.

## Локальная разработка

```sh
npm ci
npm run dev
```

Проверки перед публикацией:

```sh
npm test
npm run build
node --check scripts/notify.mjs
```

## Настройка Web Push

Создайте VAPID key pair для Web Push. Публичный ключ должен совпадать со значением `VAPID_PUBLIC_KEY` в `src/notifications.ts` и GitHub Secret. Приватный ключ храните только в GitHub Secrets.

В настройках репозитория GitHub откройте **Settings → Secrets and variables → Actions → Secrets** и добавьте:

- `FIREBASE_SERVICE_ACCOUNT` — полный JSON ключ service account с доступом к Firestore;
- `VAPID_PUBLIC_KEY` — тот же публичный ключ, который записан в приложении;
- `VAPID_PRIVATE_KEY` — приватный ключ VAPID;
- `VAPID_SUBJECT` — контакт отправителя, например `mailto:you@example.com`.

В `.github/workflows/notify.yml` проверьте `SITE_URL`: это полный HTTPS URL приложения. Сейчас задано `https://andreipalych.by/weekly-tasks/`.

## Firestore Rules

Клиент записывает подписки в `users/{uid}/devices/{deviceId}`. В существующих правилах добавьте разрешение только для вошедшего владельца. Например, внутри `match /users/{uid}`:

```text
match /devices/{deviceId} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```

Сохраните отдельные правила для `tasks`. Отметки дедупликации (`lastNotifiedFor` и `lastNotifiedAt`) записывает серверный скрипт через Admin SDK, поэтому пользовательские правила на эти поля не влияют.

## Публикация и тестовый запуск

1. Pages workflow должен находиться в `.github/workflows/deploy.yml`; он запускает тесты, production-сборку и публикацию.
2. Убедитесь, что секреты настроены и оба workflow находятся в ветке `main` (ветка по умолчанию).
3. После публикации откройте приложение по HTTPS, войдите на компьютере и телефоне и нажмите **Включить уведомления** отдельно на каждом устройстве.
4. Для теста откройте **Actions → Notify about tomorrow's tasks → Run workflow** и укажите дату задач в формате `YYYY-MM-DD`. Ручной тест намеренно не изменяет отметки дедупликации.

Автоматический запуск настроен на `06:45 UTC`, то есть 09:45 по Минску. GitHub Actions может задержать scheduled workflow; расписание работает только из default branch. Ошибки и результат отправки смотрите во вкладке **Actions**.

Скрипт сохраняет отметку доставки отдельно для каждой подписки и даты. При частичном сбое повторный запуск может отправить уведомление на устройство, которое не получило его раньше. Устаревшие подписки удаляются после ответа push-сервера `404` или `410`.
