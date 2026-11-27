import { collection, doc, onSnapshot, writeBatch } from 'firebase/firestore';
import type { Task } from '../core/types';
import type { TaskRepository } from './TaskRepository';
import { db } from '../firebase';

export class FirestoreRepository implements TaskRepository {
  private readonly uid: string;

  constructor(uid: string) {
    this.uid = uid;
  }

  private col() {
    return collection(db, 'users', this.uid, 'tasks');
  }

  subscribe(onChange: (tasks: Task[]) => void): () => void {
    return onSnapshot(
      this.col(),
      (snap) => onChange(snap.docs.map((d) => d.data() as Task)),
      (err) => console.error('Firestore:', err),
    );
  }

  async upsert(tasks: Task[]): Promise<void> {
    const batch = writeBatch(db);
    for (const t of tasks) batch.set(doc(this.col(), t.id), t);
    await batch.commit();
  }
}