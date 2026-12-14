import { openDB } from 'idb';
import { API_URL } from '../config';

const DB_NAME = 'burhan-medresa';
const DB_VERSION = 1;

let listeners = new Set();
let intervalId = null;
let flushing = false;

export function getAuth() {
  try {
    return JSON.parse(localStorage.getItem('burhan-auth') || 'null');
  } catch {
    return null;
  }
}

export function saveAuth(payload) {
  localStorage.setItem('burhan-auth', JSON.stringify(payload));
}

export function clearAuth() {
  localStorage.removeItem('burhan-auth');
}

async function db() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      if (!database.objectStoreNames.contains('students')) {
        database.createObjectStore('students', { keyPath: '_id' });
      }
      if (!database.objectStoreNames.contains('pending_sync')) {
        database.createObjectStore('pending_sync', { keyPath: 'id', autoIncrement: true });
      }
      if (!database.objectStoreNames.contains('attendance_local')) {
        database.createObjectStore('attendance_local', { keyPath: 'key' });
      }
      if (!database.objectStoreNames.contains('meta')) {
        database.createObjectStore('meta');
      }
    },
  });
}

export function subscribeSync(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(status) {
  listeners.forEach((fn) => fn(status));
}

export async function cacheStudents(students) {
  const store = await db();
  const tx = store.transaction('students', 'readwrite');
  await tx.store.clear();
  for (const student of students) {
    await tx.store.put(student);
  }
  await tx.done;
}

export async function getCachedStudents() {
  const store = await db();
  return store.getAll('students');
}

export async function saveLocalAttendance(record) {
  const store = await db();
  const key = `${record.date}:${record.student}`;
  await store.put('attendance_local', { ...record, key });
  await store.add('pending_sync', { ...record, queuedAt: new Date().toISOString() });
}

export async function getLocalAttendanceForDate(date) {
  const store = await db();
  const all = await store.getAll('attendance_local');
  return all.filter((r) => r.date === date);
}

export async function pendingCount() {
  const store = await db();
  return (await store.getAll('pending_sync')).length;
}

export async function currentSyncStatus() {
  const pending = await pendingCount();
  const online = navigator.onLine;
  if (!online) {
    return {
      online: false,
      pending,
      label: 'Offline - በስልኩ ተቀምጧል',
    };
  }
  if (pending > 0) {
    return {
      online: true,
      pending,
      label: `Online · ${pending} pending`,
    };
  }
  return {
    online: true,
    pending: 0,
    label: 'Online / Synced - ወደ Database ተልኳል',
  };
}

export async function flushPendingAttendance() {
  if (flushing || !navigator.onLine) {
    emit(await currentSyncStatus());
    return { synced: 0 };
  }
  const auth = getAuth();
  if (!auth?.token) {
    emit(await currentSyncStatus());
    return { synced: 0 };
  }

  flushing = true;
  const store = await db();
  const pending = await store.getAll('pending_sync');
  const keys = await store.getAllKeys('pending_sync');
  if (!pending.length) {
    flushing = false;
    emit(await currentSyncStatus());
    return { synced: 0 };
  }

  try {
    const res = await fetch(`${API_URL}/api/attendance/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify({ records: pending }),
    });
    if (!res.ok) throw new Error('sync failed');
    const tx = store.transaction('pending_sync', 'readwrite');
    for (const key of keys) await tx.store.delete(key);
    await tx.done;
    flushing = false;
    emit(await currentSyncStatus());
    return await res.json();
  } catch {
    flushing = false;
    emit(await currentSyncStatus());
    return { synced: 0, error: true };
  }
}

export function startBackgroundSync() {
  if (intervalId) return;
  const ping = async () => emit(await currentSyncStatus());
  ping();
  window.addEventListener('online', () => {
    ping();
    flushPendingAttendance();
  });
  window.addEventListener('offline', ping);
  intervalId = window.setInterval(() => {
    ping();
    if (navigator.onLine) flushPendingAttendance();
  }, 15000);
}
