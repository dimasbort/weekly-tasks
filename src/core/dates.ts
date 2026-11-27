import { addDays, format, isWeekend, parseISO, startOfWeek } from 'date-fns';
import { ru } from 'date-fns/locale';

const DATE_FMT = 'yyyy-MM-dd';

export const toISO = (d: Date): string => format(d, DATE_FMT);
export const fromISO = (s: string): Date => parseISO(s); // локальная полночь
export const todayISO = (): string => toISO(new Date());

export const isWeekendISO = (s: string): boolean => isWeekend(fromISO(s));

/** Ближайший рабочий день строго после указанной даты */
export function nextWorkday(s: string): string {
  let d = addDays(fromISO(s), 1);
  while (isWeekend(d)) d = addDays(d, 1);
  return toISO(d);
}

/** Сама дата, если она будний день, иначе ближайший понедельник */
export function toWorkday(s: string): string {
  let d = fromISO(s);
  while (isWeekend(d)) d = addDays(d, 1);
  return toISO(d);
}

/** Пн-Пт недели, в которую входит дата anchor */
export function getWeekDays(anchor: string): string[] {
  const monday = startOfWeek(fromISO(anchor), { weekStartsOn: 1 });
  return [0, 1, 2, 3, 4].map((i) => toISO(addDays(monday, i)));
}

export function shiftWeek(anchor: string, weeks: number): string {
  return toISO(addDays(fromISO(anchor), weeks * 7));
}

// Подписи
export const weekdayName = (iso: string): string =>
  format(fromISO(iso), 'EEEE', { locale: ru });

export const dayMonth = (iso: string): string =>
  format(fromISO(iso), 'd MMMM', { locale: ru });

export const shortLabel = (iso: string): string =>
  format(fromISO(iso), 'EEEEEE, d MMM', { locale: ru });

export function weekRangeLabel(days: string[]): string {
  const from = format(fromISO(days[0]), 'd MMM', { locale: ru });
  const to = format(fromISO(days[4]), 'd MMM yyyy', { locale: ru });
  return `${from} – ${to}`;
}