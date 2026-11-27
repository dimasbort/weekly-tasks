import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC4xkOrDhf_hPSHacpT87gA6HzADdUDhtE",
  authDomain: "weekly-tasks-24e7e.firebaseapp.com",
  projectId: "weekly-tasks-24e7e",
  storageBucket: "weekly-tasks-24e7e.firebasestorage.app",
  messagingSenderId: "136731652210",
  appId: "1:136731652210:web:325e2192a291a7f42e92eb"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Офлайн-кэш в IndexedDB: приложение работает без сети и синхронизируется позже
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});