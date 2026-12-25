/** Rules of the game: who plays which question, what it is worth, who leads. */
import { createRng, shuffle } from './random.ts';
import { isPlayable } from './validate.ts';
import type { Game, GameSettings, Outcome, Question, TeamId, Turn } from './types.ts';

export const TEAMS: TeamId[] = ['boys', 'girls'];
/** Points by number of wrong attempts; further attempts keep the last value. */
export const POINTS_BY_FAILS = [100, 60, 30, 10];
/** Every n-th round is a gold round — for both teams, otherwise it is unfair. */
export const GOLD_EVERY = 5;
const STREAK_STEP = 10;
const STREAK_MAX = 50;

export function otherTeam(team: TeamId): TeamId {
  return team === 'boys' ? 'girls' : 'boys';
}

export function playableFor(questions: Question[], team: TeamId): Question[] {
  return questions.filter((q) => q.team === team && isPlayable(q));
}

/** Questions per team: both always get the same number. */
export function roundsFor(questions: Question[], settings: GameSettings): number {
  const available = Math.min(...TEAMS.map((t) => playableFor(questions, t).length));
  return settings.perTeam > 0 ? Math.min(settings.perTeam, available) : available;
}

/**
 * Teams take turns. The teams differ in level, so the comparison is fair only
 * if the kind of task is the same: within a round both get the same question
 * type as long as the supply allows it.
 */
export function createGame(questions: Question[], settings: GameSettings, seed: number): Game {
  const rng = createRng(seed);
  const rounds = roundsFor(questions, settings);
  const starter = TEAMS[Math.floor(rng() * 2)];
  const second = otherTeam(starter);
  const lead = shuffle(playableFor(questions, starter), rng).slice(0, rounds);
  const supply = shuffle(playableFor(questions, second), rng);

  // Pairs of the same type first, the gaps are filled from what is left.
  const partners = lead.map((question) => {
    const at = supply.findIndex((q) => q.type === question.type);
    return at < 0 ? null : supply.splice(at, 1)[0];
  });

  const turns = lead.flatMap((question, round) => {
    const gold = (round + 1) % GOLD_EVERY === 0;
    const partner = partners[round] ?? supply.pop()!;
    return [turnFor(starter, question, gold), turnFor(second, partner, gold)];
  });
  return { seed, index: 0, turns, settings: structuredClone(settings) };
}

function turnFor(team: TeamId, question: Question, gold: boolean): Turn {
  return { team, questionId: question.id, gold, doubled: false, helped: false, fails: 0, outcome: null, points: 0 };
}

/** Consecutive questions this team solved at the first attempt before turn `index`. */
export function streakBefore(game: Game, team: TeamId, index = game.index): number {
  let streak = 0;
  for (let i = index - 1; i >= 0; i -= 1) {
    const turn = game.turns[i];
    if (turn.team !== team) continue;
    if (turn.outcome !== 'solved' || turn.fails > 0) break;
    streak += 1;
  }
  return streak;
}

export interface PointsDetail { base: number; bonus: number; factor: number; total: number; }

/** What solving the current question brings right now. */
export function pointsNow(game: Game, question: Question): PointsDetail {
  const turn = game.turns[game.index];
  // After one miss only the right option is left for "true or false".
  const step = question.type === 'truefalse' && turn.fails > 0 ? POINTS_BY_FAILS.length - 1 : turn.fails;
  const base = POINTS_BY_FAILS[Math.min(step, POINTS_BY_FAILS.length - 1)];
  const bonus = turn.fails === 0 ? Math.min(streakBefore(game, turn.team) * STREAK_STEP, STREAK_MAX) : 0;
  const factor = turn.gold || turn.doubled ? 2 : 1;
  return { base, bonus, factor, total: (base + bonus) * factor };
}

function patchTurn(game: Game, patch: Partial<Turn>): Game {
  return { ...game, turns: game.turns.map((t, i) => (i === game.index ? { ...t, ...patch } : t)) };
}

/** Counts a wrong attempt; the turn ends once the attempts are used up. */
export function recordFail(game: Game): Game {
  const fails = game.turns[game.index].fails + 1;
  const { maxTries } = game.settings;
  return patchTurn(game, { fails, outcome: maxTries > 0 && fails >= maxTries ? 'missed' : null });
}

export function finishTurn(game: Game, question: Question, outcome: Outcome): Game {
  return patchTurn(game, { outcome, points: outcome === 'solved' ? pointsNow(game, question).total : 0 });
}

export type Joker = 'doubled' | 'helped';

/** Each team has every joker once per game. */
export function hasJoker(game: Game, team: TeamId, joker: Joker): boolean {
  return !game.turns.some((t) => t.team === team && t[joker]);
}

export function useJoker(game: Game, joker: Joker): Game {
  const { team } = game.turns[game.index];
  return hasJoker(game, team, joker) ? patchTurn(game, { [joker]: true }) : game;
}

export function nextTurn(game: Game): Game {
  return { ...game, index: game.index + 1 };
}

export function isFinished(game: Game): boolean {
  return game.index >= game.turns.length;
}

export function scoresOf(game: Game): Record<TeamId, number> {
  const scores = { boys: 0, girls: 0 };
  for (const turn of game.turns) scores[turn.team] += turn.points;
  return scores;
}

export function failsOf(game: Game, team: TeamId): number {
  return game.turns.reduce((sum, t) => sum + (t.team === team ? t.fails : 0), 0);
}

/** null means a draw. */
export function winnerOf(game: Game): TeamId | null {
  const { boys, girls } = scoresOf(game);
  if (boys === girls) return null;
  return boys > girls ? 'boys' : 'girls';
}

/** Puzzles simply take longer. */
export function secondsFor(question: Question, settings: GameSettings): number {
  return question.type === 'puzzle' ? settings.seconds * 2 : settings.seconds;
}

/**
 * A stored game is only worth resuming if all its questions still exist.
 * A turn that was already finished is not played again.
 */
export function resumeGame(raw: unknown, questions: Question[]): Game | null {
  const game = raw as Game | null;
  if (!game || !Array.isArray(game.turns) || !Number.isInteger(game.index) || !game.settings) return null;
  const known = new Set(questions.filter(isPlayable).map((q) => q.id));
  if (!game.turns.every((t) => known.has(t.questionId))) return null;
  return isFinished(game) ? null : game;
}
