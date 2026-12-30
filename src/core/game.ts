/** Rules of the game: who plays which question, what it is worth, who leads. */
import { TEAMS } from './model.ts';
import { createRng, shuffle } from './random.ts';
import { isPlayable } from './validate.ts';
import type { Game, GameSettings, Outcome, Question, TeamId, Turn } from './types.ts';

/** Points by number of wrong attempts; further attempts keep the last value. */
export const POINTS_BY_FAILS = [100, 60, 30, 10];
/** Every n-th round is a gold round — for all teams, otherwise it is unfair. */
export const GOLD_EVERY = 5;
const STREAK_STEP = 10;
const STREAK_MAX = 50;

export function playableFor(questions: Question[], team: TeamId): Question[] {
  return questions.filter((q) => q.team === team && isPlayable(q));
}

/** A team without questions stays out, so a set for two teams works as well. */
export function teamsWith(questions: Question[]): TeamId[] {
  const teams = TEAMS.filter((t) => playableFor(questions, t).length > 0);
  return teams.length > 1 ? teams : [];
}

/** The teams of a game, in the order of TEAMS. */
export function teamsIn(game: Game): TeamId[] {
  return TEAMS.filter((t) => game.turns.some((turn) => turn.team === t));
}

/** Questions per team: all always get the same number. */
export function roundsFor(questions: Question[], settings: GameSettings): number {
  const teams = teamsWith(questions);
  if (teams.length === 0) return 0;
  const available = Math.min(...teams.map((t) => playableFor(questions, t).length));
  return settings.perTeam > 0 ? Math.min(settings.perTeam, available) : available;
}

/**
 * Teams take turns. The teams differ in level, so the comparison is fair only
 * if the kind of task is the same: within a round all get the same question
 * type as long as the supply allows it.
 */
export function createGame(questions: Question[], settings: GameSettings, seed: number): Game {
  const rng = createRng(seed);
  const rounds = roundsFor(questions, settings);
  const order = shuffle(teamsWith(questions), rng);
  const [lead, ...others] = order.map((team) => shuffle(playableFor(questions, team), rng));
  const plan = lead?.slice(0, rounds) ?? [];

  const columns = [plan, ...others.map((supply) => {
    // Same type first, the gaps are filled from what is left.
    const same = plan.map((question) => {
      const at = supply.findIndex((q) => q.type === question.type);
      return at < 0 ? null : supply.splice(at, 1)[0];
    });
    return same.map((question) => question ?? supply.pop()!);
  })];

  const turns = plan.flatMap((_, round) =>
    order.map((team, i) => turnFor(team, columns[i][round], (round + 1) % GOLD_EVERY === 0)));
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
  const scores = { orange: 0, teal: 0, purple: 0 };
  for (const turn of game.turns) scores[turn.team] += turn.points;
  return scores;
}

export function failsOf(game: Game, team: TeamId): number {
  return game.turns.reduce((sum, t) => sum + (t.team === team ? t.fails : 0), 0);
}

/** null means that several teams share the lead. */
export function winnerOf(game: Game): TeamId | null {
  const scores = scoresOf(game);
  const teams = teamsIn(game);
  const best = Math.max(...teams.map((t) => scores[t]));
  const leaders = teams.filter((t) => scores[t] === best);
  return leaders.length === 1 ? leaders[0] : null;
}

const SLOW_TYPES = new Set<Question['type']>(['puzzle', 'spot', 'wordsearch']);

/** Some types simply take longer. */
export function secondsFor(question: Question, settings: GameSettings): number {
  return SLOW_TYPES.has(question.type) ? settings.seconds * 2 : settings.seconds;
}

/**
 * A stored game is only worth resuming if all its questions still exist.
 * A turn that was already finished is not played again. Games of the time
 * before the color teams are dropped.
 */
export function resumeGame(raw: unknown, questions: Question[]): Game | null {
  const game = raw as Game | null;
  if (!game || !Array.isArray(game.turns) || !Number.isInteger(game.index) || !game.settings) return null;
  const known = new Set(questions.filter(isPlayable).map((q) => q.id));
  if (!game.turns.every((t) => known.has(t.questionId) && TEAMS.includes(t.team))) return null;
  return isFinished(game) ? null : game;
}
