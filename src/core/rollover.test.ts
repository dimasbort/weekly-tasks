import { describe, expect, it } from 'vitest';
import { computeRollover } from './rollover';
import { getWeekDays, nextWorkday, toWorkday } from './dates';
import type { Task } from './types';

const NOW = '2026-11-25T08:00:00.000Z';

const make = (over: Partial<Task> = {}): Task => ({
  id: '1',
  title: 'test',
  date: '2026-11-24',
  originalDate: '2026-11-24',
  isDone: false,
  doneAt: null,
  createdAt: NOW,
  updatedAt: NOW,
  isDeleted: false,
  ...over,
});

describe('dates', () => {
  it('nextWorkday', () => {
    expect(nextWorkday('2026-11-24')).toBe('2026-11-25');
    expect(nextWorkday('2026-11-27')).toBe('2026-11-30'); // пт -> пн
  });
  it('toWorkday', () => {
    expect(toWorkday('2026-11-25')).toBe('2026-11-25');
    expect(toWorkday('2026-11-28')).toBe('2026-11-30'); // сб -> пн
  });
  it('getWeekDays', () => {
    expect(getWeekDays('2026-11-25')).toEqual([
      '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27',
    ]);
  });
});

describe('computeRollover', () => {
  it('переносит вчерашнюю невыполненную задачу на сегодня', () => {
    const [moved] = computeRollover([make()], '2026-11-25', NOW);
    expect(moved.date).toBe('2026-11-25');
    expect(moved.originalDate).toBe('2026-11-24');
  });

  it('пятничная задача в субботу уходит на понедельник', () => {
    const [moved] = computeRollover([make({ date: '2026-11-27' })], '2026-11-28', NOW);
    expect(moved.date).toBe('2026-11-30');
  });

  it('если приложение не открывали несколько дней, задача попадает на сегодня', () => {
    const [moved] = computeRollover([make({ date: '2026-11-23' })], '2026-11-26', NOW);
    expect(moved.date).toBe('2026-11-26');
  });

  it('не трогает выполненные, удалённые, сегодняшние и будущие', () => {
    const tasks = [
      make({ id: 'a', isDone: true }),
      make({ id: 'b', isDeleted: true }),
      make({ id: 'c', date: '2026-11-25' }),
      make({ id: 'd', date: '2026-11-26' }),
    ];
    expect(computeRollover(tasks, '2026-11-25', NOW)).toEqual([]);
  });

  it('идемпотентна', () => {
    const first = computeRollover([make()], '2026-11-25', NOW);
    expect(computeRollover(first, '2026-11-25', NOW)).toEqual([]);
  });
});