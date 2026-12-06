/**
 * Local-first storage (interim browser storage; Phase 4 migrates history
 * and checkpoints to IndexedDB per DATABASE_DESIGN).
 *
 * Nothing here leaves the device. No account, no network, no tracking.
 * Browser storage is best-effort and may be cleared by the user — the UI
 * says so honestly and offers export.
 */
import type { MeasurementResult } from '@typeshii/engine';

const HISTORY_KEY = 'typeshii:history:v1';
const PREFS_KEY = 'typeshii:prefs:v1';

export interface StoredSession {
  /** Client-side receipt time (display only; never used for scoring). */
  savedAtIso: string;
  result: MeasurementResult;
  taskTitle: string;
  taskKind: string;
}

export function loadHistory(): StoredSession[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredSession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(sessions: StoredSession[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(sessions));
  } catch {
    // Storage full/blocked: history simply won't persist. Typing already worked.
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    /* ignore */
  }
}

export interface Prefs {
  theme: 'obsidian' | 'chalk';
  textSize: 's' | 'm' | 'l';
  liveMetrics: boolean;
  showKeyboard: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  theme: 'obsidian',
  textSize: 'm',
  liveMetrics: true,
  showKeyboard: true,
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
