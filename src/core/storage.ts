/**
 * Persistence in the browser: localStorage, plus JSON files for backup and
 * transport. No server on purpose (Architecture.md, A4).
 */
import { normalizeDoc } from './model.ts';
import { normalizeProgress } from './rewards.ts';
import type { Game, Progress, QuizDoc } from './types.ts';

export const DOC_KEY = 'teamquiz-doc';
export const GAME_KEY = 'teamquiz-game';
export const PROGRESS_KEY = 'teamquiz-progress';

/** null: nothing stored yet, or unreadable — the caller starts with an empty quiz. */
export function loadDoc(): QuizDoc | null {
  try {
    const raw = globalThis.localStorage?.getItem(DOC_KEY);
    return raw ? normalizeDoc(JSON.parse(raw)) : null;
  } catch (err) {
    console.warn('Stored quiz is unreadable, starting empty:', err);
    return null;
  }
}

/** false if the browser refuses, usually because pictures exceed the quota. */
export function saveDoc(doc: QuizDoc): boolean {
  return write(DOC_KEY, doc);
}

export function loadGame(): unknown {
  return read(GAME_KEY);
}

export function loadProgress(): Progress {
  return normalizeProgress(read(PROGRESS_KEY));
}

export function saveProgress(progress: Progress): void {
  write(PROGRESS_KEY, progress);
}

export function saveGame(game: Game | null): void {
  if (game) write(GAME_KEY, game);
  else globalThis.localStorage?.removeItem(GAME_KEY);
}

export function exportJson(doc: QuizDoc): string {
  return JSON.stringify(doc, null, 2);
}

export function importJson(raw: string): QuizDoc {
  return normalizeDoc(JSON.parse(raw));
}

function read(key: string): unknown {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error('Saving failed:', err);
    return false;
  }
}
