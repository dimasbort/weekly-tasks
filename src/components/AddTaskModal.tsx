import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { isWeekendISO } from '../core/dates';

interface Props {
  defaultDate: string;
  onSubmit: (title: string, date: string) => void;
  onClose: () => void;
}

export function AddTaskModal({ defaultDate, onSubmit, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);

  const weekend = date !== '' && isWeekendISO(date);
  const canSave = title.trim() !== '' && date !== '' && !weekend;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    onSubmit(title, date);
    onClose();
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>Новая задача</h2>
        <label>
          Название
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Что нужно сделать?"
          />
        </label>
        <label>
          Дата
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        {weekend && <p className="modal__error">Выберите будний день (Пн-Пт)</p>}
        <div className="modal__actions">
          <button type="button" className="btn" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn--primary" disabled={!canSave}>
            Создать
          </button>
        </div>
      </form>
    </div>
  );
}