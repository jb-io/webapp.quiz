/**
 * The joint game "Zwei Lügen, eine Wahrheit": everybody plays together against
 * the lies, so there are no teams, no turns and no jokers (Architecture.md, A15).
 */
import { createRng, shuffle } from './random.ts';
import { trioProblems } from './validate.ts';
import type { Trio, TruthRound, TruthRun, TruthState } from './types.ts';

export const TRUTH_ROUNDS = 10;
/** By number of lies that were believed; after both only the truth is left. */
export const TRUTH_POINTS = [100, 40, 0];

const RANKS: [share: number, title: string][] = [
  [1, 'Unfehlbare Lügendetektoren'], [0.75, 'Meisterdetektive'], [0.5, 'Spürnasen'], [0, 'Detektive in Ausbildung'],
];

export function playableTrios(trios: Trio[]): Trio[] {
  return trios.filter((t) => trioProblems(t).length === 0);
}

export function createRun(trios: Trio[], seed: number): TruthRun {
  const chosen = shuffle(playableTrios(trios), createRng(seed)).slice(0, TRUTH_ROUNDS);
  return { seed, index: 0, rounds: chosen.map((t) => ({ trioId: t.id, wrong: [], done: false })) };
}

export interface Statement { text: string; /** Index into \`lies\`, null for the truth. */ lie: number | null; }

/** Derived from the seed: a reload must not reshuffle the statements. */
export function statementsOf(trio: Trio, run: TruthRun): Statement[] {
  const all: Statement[] = [{ text: trio.truth, lie: null }, ...trio.lies.map((text, lie) => ({ text, lie }))];
  return shuffle(all, createRng(run.seed + run.index * 7919));
}

export function guess(run: TruthRun, lie: number | null): TruthRun {
  const round = run.rounds[run.index];
  if (round.done || (lie !== null && round.wrong.includes(lie))) return run;
  const wrong = lie === null ? round.wrong : [...round.wrong, lie];
  const next = { ...round, wrong, done: lie === null || wrong.length === 2 };
  return { ...run, rounds: run.rounds.map((r, i) => (i === run.index ? next : r)) };
}

export function nextRound(run: TruthRun): TruthRun {
  return { ...run, index: run.index + 1 };
}

export function isRunOver(run: TruthRun): boolean {
  return run.index >= run.rounds.length;
}

export function roundPoints(round: TruthRound): number {
  return TRUTH_POINTS[Math.min(round.wrong.length, TRUTH_POINTS.length - 1)];
}

export function runPoints(run: TruthRun): number {
  return run.rounds.reduce((sum, r) => sum + (r.done ? roundPoints(r) : 0), 0);
}

export function rankOf(run: TruthRun): string {
  const share = runPoints(run) / (run.rounds.length * TRUTH_POINTS[0]);
  return RANKS.find(([from]) => share >= from)![1];
}

/** Drops a stored run whose trios were deleted or changed into something unplayable. */
export function normalizeTruth(input: unknown, trios: Trio[]): TruthState {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Partial<TruthState>;
  const best = typeof raw.best === 'number' && raw.best > 0 ? raw.best : 0;
  return { best, run: resumeRun(raw.run, trios) };
}

export function resumeRun(run: TruthRun | null | undefined, trios: Trio[]): TruthRun | null {
  if (!run || !Array.isArray(run.rounds) || !Number.isInteger(run.index) || isRunOver(run)) return null;
  const known = new Set(playableTrios(trios).map((t) => t.id));
  return run.rounds.every((r) => known.has(r.trioId) && Array.isArray(r.wrong)) ? run : null;
}
