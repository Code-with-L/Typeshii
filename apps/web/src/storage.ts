/**
 * Local-first persistence (Phase 4): IndexedDB for session history,
 * lesson progress and recoverable checkpoints; `localStorage` fallback
 * where IndexedDB is unavailable (private windows, some WebViews).
 *
 * Nothing here leaves the device. No account, no network, no tracking.
 * Browser storage is best-effort and may be cleared by the user or the
 * browser — the UI says so honestly and offers export.
 *
 * Phase-2 history stored in `localStorage` (`typeshii:history:v1`) is
 * migrated into IndexedDB on first load.
 */
import type { MeasurementResult, TypingSessionSnapshot } from '@typeshii/engine';

const LEGACY_HISTORY_KEY = 'typeshii:history:v1';
const FALLBACK_KEY = 'typeshii:local-fallback:v1';
const PREFS_KEY = 'typeshii:prefs:v1';
const DB_NAME = 'typeshii';
const DB_VERSION = 1;

export interface StoredSession {
  /** Result sessionId (unique per typing session). */
  id: string;
  savedAtIso: string;
  result: MeasurementResult;
  taskTitle: string;
  taskKind: string;
}

export interface LessonProgressRecord {
  id: string; // lesson id, e.g. LES-FOUND-003
  completedAtIso: string;
  evidence: string;
}

export interface StoredCheckpoint {
  id: string; // task id — one recoverable attempt per task
  taskId: string;
  savedAtIso: string;
  snapshot: TypingSessionSnapshot;
}

/* ------------------------------------------------------------------ */
/* IndexedDB plumbing (thin promisified wrapper, no dependency)        */
/* ------------------------------------------------------------------ */

function idbAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (!idbAvailable()) return Promise.resolve(null);
  dbPromise ??= new Promise<IDBDatabase | null>((resolve) => {
    let req: IDBOpenDBRequest;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      resolve(null);
      return;
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('history')) db.createObjectStore('history', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('lessons')) db.createObjectStore('lessons', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('checkpoints')) db.createObjectStore('checkpoints', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  });
  return dbPromise;
}

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('indexedDB request failed'));
  });
}

async function idbGetAll<T>(store: string): Promise<T[] | null> {
  const db = await openDb();
  if (!db) return null;
  try {
    const tx = db.transaction(store, 'readonly');
    return await requestToPromise(tx.objectStore(store).getAll() as IDBRequest<T[]>);
  } catch {
    return null;
  }
}

async function idbGet<T>(store: string, key: string): Promise<T | undefined | null> {
  const db = await openDb();
  if (!db) return null;
  try {
    const tx = db.transaction(store, 'readonly');
    return await requestToPromise(tx.objectStore(store).get(key) as IDBRequest<T | undefined>);
  } catch {
    return null;
  }
}

async function idbPut(store: string, value: unknown): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  try {
    const tx = db.transaction(store, 'readwrite');
    await requestToPromise(tx.objectStore(store).put(value) as IDBRequest<IDBValidKey>);
    return true;
  } catch {
    return false;
  }
}

async function idbDelete(store: string, key: string): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  try {
    const tx = db.transaction(store, 'readwrite');
    await requestToPromise(tx.objectStore(store).delete(key) as IDBRequest<void>);
    return true;
  } catch {
    return false;
  }
}

async function idbClear(store: string): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  try {
    const tx = db.transaction(store, 'readwrite');
    await requestToPromise(tx.objectStore(store).clear() as IDBRequest<void>);
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* localStorage fallback (same shapes, one JSON document)              */
/* ------------------------------------------------------------------ */

interface FallbackData {
  history: StoredSession[];
  lessons: LessonProgressRecord[];
  checkpoints: StoredCheckpoint[];
}

function readFallback(): FallbackData {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (!raw) return { history: [], lessons: [], checkpoints: [] };
    const parsed = JSON.parse(raw) as Partial<FallbackData>;
    return {
      history: Array.isArray(parsed.history) ? parsed.history : [],
      lessons: Array.isArray(parsed.lessons) ? parsed.lessons : [],
      checkpoints: Array.isArray(parsed.checkpoints) ? parsed.checkpoints : [],
    };
  } catch {
    return { history: [], lessons: [], checkpoints: [] };
  }
}

function writeFallback(data: FallbackData): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(data));
  } catch {
    /* storage blocked/full: persistence is best-effort */
  }
}

function fallbackPut(section: keyof FallbackData, record: { id: string }): void {
  const data = readFallback();
  const list = data[section] as Array<{ id: string }>;
  const idx = list.findIndex((r) => r.id === record.id);
  if (idx >= 0) list[idx] = record as never;
  else list.push(record as never);
  writeFallback(data);
}

/* ------------------------------------------------------------------ */
/* Legacy Phase-2 localStorage history migration                       */
/* ------------------------------------------------------------------ */

function readLegacyHistory(): StoredSession[] {
  try {
    const raw = localStorage.getItem(LEGACY_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<Omit<StoredSession, 'id'> & { id?: string }>;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((entry, i) => ({
      ...entry,
      id: entry.id ?? entry.result?.sessionId ?? `legacy-${i}`,
    }));
  } catch {
    return [];
  }
}

function sortHistoryDesc(sessions: StoredSession[]): StoredSession[] {
  return [...sessions].sort((a, b) => b.savedAtIso.localeCompare(a.savedAtIso));
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

export async function loadHistory(): Promise<StoredSession[]> {
  const fromIdb = await idbGetAll<StoredSession>('history');
  if (fromIdb) {
    let all = fromIdb;
    if (all.length === 0) {
      const legacy = readLegacyHistory();
      if (legacy.length > 0) {
        for (const entry of legacy) await idbPut('history', entry);
        try {
          localStorage.removeItem(LEGACY_HISTORY_KEY);
        } catch {
          /* ignore */
        }
        all = legacy;
      }
    }
    return sortHistoryDesc(all);
  }
  // Fallback path
  const data = readFallback();
  if (data.history.length === 0) {
    const legacy = readLegacyHistory();
    if (legacy.length > 0) {
      writeFallback({ ...data, history: legacy });
      try {
        localStorage.removeItem(LEGACY_HISTORY_KEY);
      } catch {
        /* ignore */
      }
      return sortHistoryDesc(legacy);
    }
  }
  return sortHistoryDesc(data.history);
}

export async function addHistoryEntry(entry: StoredSession): Promise<void> {
  if (!(await idbPut('history', entry))) {
    fallbackPut('history', entry);
  }
}

export async function clearHistory(): Promise<void> {
  const cleared = await idbClear('history');
  if (!cleared) {
    const data = readFallback();
    writeFallback({ ...data, history: [] });
  }
  try {
    localStorage.removeItem(LEGACY_HISTORY_KEY);
  } catch {
    /* ignore */
  }
}

export async function loadLessonProgress(): Promise<Record<string, LessonProgressRecord>> {
  const fromIdb = await idbGetAll<LessonProgressRecord>('lessons');
  const records = fromIdb ?? readFallback().lessons;
  const out: Record<string, LessonProgressRecord> = {};
  for (const record of records) out[record.id] = record;
  return out;
}

export async function saveLessonProgress(record: LessonProgressRecord): Promise<void> {
  if (!(await idbPut('lessons', record))) {
    fallbackPut('lessons', record);
  }
}

export async function loadCheckpoint(taskId: string): Promise<StoredCheckpoint | null> {
  const fromIdb = await idbGet<StoredCheckpoint>('checkpoints', taskId);
  if (fromIdb) return fromIdb;
  if (fromIdb === null) {
    return readFallback().checkpoints.find((c) => c.id === taskId) ?? null;
  }
  return null;
}

export async function saveCheckpoint(checkpoint: StoredCheckpoint): Promise<void> {
  if (!(await idbPut('checkpoints', checkpoint))) {
    fallbackPut('checkpoints', checkpoint);
  }
}

export async function deleteCheckpoint(taskId: string): Promise<void> {
  if (!(await idbDelete('checkpoints', taskId))) {
    const data = readFallback();
    writeFallback({ ...data, checkpoints: data.checkpoints.filter((c) => c.id !== taskId) });
  }
}

/* ------------------------------------------------------------------ */
/* Preferences (small, synchronous localStorage is fine)               */
/* ------------------------------------------------------------------ */

export interface Prefs {
  theme: 'obsidian' | 'chalk';
  textSize: 's' | 'm' | 'l';
  liveMetrics: boolean;
  showKeyboard: boolean;
  /** Guest-local display name for the dashboard greeting (never uploaded). */
  displayName: string;
}

export const DEFAULT_PREFS: Prefs = {
  theme: 'obsidian',
  textSize: 'm',
  liveMetrics: true,
  showKeyboard: true,
  displayName: '',
};

export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: Prefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore */
  }
}
