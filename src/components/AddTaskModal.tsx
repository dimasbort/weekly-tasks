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
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSave) return;
    onSubmit(title, date);
    onClose();
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={submit}>
        <p className="eyebrow">НОВАЯ ЗАПИСЬ</p>
        <h2>Добавить задачу</h2>
        <label>Что нужно сделать?
          <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Например, позвонить врачу" maxLength={180} />
        </label>
        <label>Рабочий день
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        {weekend && <p className="modal__error">Выберите будний день (понедельник — пятница).</p>}
        <div className="modal__actions">
          <button type="button" className="button" onClick={onClose}>Отмена</button>
          <button type="submit" className="button btn--primary" disabled={!canSave}>Добавить</button>
        </div>
      </form>
    </div>
  );
}
