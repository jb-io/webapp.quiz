/** Everything that lasts beyond one game: XP, levels, wins and badges. */
import { scoresOf, teamsIn, winnerOf } from './game.ts';
import { OLD_TEAM, TEAMS } from './model.ts';
import type { Game, Progress, Question, TeamId, TeamProgress, Turn } from './types.ts';

interface BadgeContext {
  game: Game;
  team: TeamId;
  /** Only the turns of this team, in order. */
  turns: Turn[];
  typeOf: (turn: Turn) => Question['type'] | undefined;
}

export interface Badge {
  id: string;
  icon: string;
  name: string;
  description: string;
  earned: (context: BadgeContext) => boolean;
}

const clean = (turn: Turn) => turn.outcome === 'solved' && turn.fails === 0;

export const BADGES: Badge[] = [
  {
    id: 'start', icon: '⚡', name: 'Blitzstart', description: 'Die erste Frage sofort gelöst',
    earned: ({ turns }) => clean(turns[0]),
  },
  {
    id: 'streak', icon: '🔥', name: 'Heiße Serie', description: '5 Fragen in Folge ohne Fehlversuch',
    earned: ({ turns }) => longestStreak(turns) >= 5,
  },
  {
    id: 'grit', icon: '🧗', name: 'Dranbleiber', description: 'Nach 3 oder mehr Fehlversuchen doch noch gelöst',
    earned: ({ turns }) => turns.some((t) => t.outcome === 'solved' && t.fails >= 3),
  },
  {
    id: 'flawless', icon: '💎', name: 'Weiße Weste', description: 'Ein ganzes Spiel ohne Fehlversuch (ab 5 Fragen)',
    earned: ({ turns }) => turns.length >= 5 && turns.every(clean),
  },
  {
    id: 'math', icon: '🧮', name: 'Rechenkünstler', description: '2 Rechenaufgaben sofort gelöst',
    earned: ({ turns, typeOf }) => turns.filter((t) => clean(t) && typeOf(t) === 'math').length >= 2,
  },
  {
    id: 'puzzle', icon: '🧩', name: 'Puzzle-Profi', description: 'Ein Puzzle fertig gelegt',
    earned: ({ turns, typeOf }) => turns.some((t) => t.outcome === 'solved' && typeOf(t) === 'puzzle'),
  },
  {
    id: 'eagle', icon: '🦅', name: 'Adlerauge', description: 'Ein Fehlerbild sofort gelöst',
    earned: ({ turns, typeOf }) => turns.some((t) => clean(t) && typeOf(t) === 'spot'),
  },
  {
    id: 'estimate', icon: '⚖️', name: 'Gutes Gespür', description: '3 Schätzfragen sofort gelöst',
    earned: ({ turns, typeOf }) => turns.filter((t) => clean(t) && typeOf(t) === 'estimate').length >= 3,
  },
  {
    id: 'gold', icon: '🏅', name: 'Goldgräber', description: 'Alle Goldfragen sofort gelöst',
    earned: ({ turns }) => turns.some((t) => t.gold) && turns.every((t) => !t.gold || clean(t)),
  },
  {
    id: 'allround', icon: '🎯', name: 'Alleskönner', description: '6 verschiedene Fragetypen gelöst',
    earned: ({ turns, typeOf }) => new Set(turns.filter((t) => t.outcome === 'solved').map(typeOf)).size >= 6,
  },
  {
    id: 'nojoker', icon: '🎪', name: 'Ohne Netz', description: 'Gewonnen, ohne einen Joker zu benutzen',
    earned: ({ game, team, turns }) => winnerOf(game) === team && turns.every((t) => !t.doubled && !t.helped),
  },
  {
    id: 'comeback', icon: '🚀', name: 'Aufholjagd', description: 'Nach 100 Punkten Rückstand noch gewonnen',
    earned: ({ game, team }) => winnerOf(game) === team && biggestDeficit(game, team) >= 100,
  },
];

function longestStreak(turns: Turn[]): number {
  let best = 0;
  let run = 0;
  for (const turn of turns) {
    run = clean(turn) ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** Distance to the leading team, after complete rounds only: mid-round the starter is always ahead. */
function biggestDeficit(game: Game, team: TeamId): number {
  let deficit = 0;
  const { length } = teamsIn(game);
  for (let end = length; end <= game.turns.length; end += length) {
    const scores = scoresOf({ ...game, turns: game.turns.slice(0, end) });
    deficit = Math.max(deficit, Math.max(...Object.values(scores)) - scores[team]);
  }
  return deficit;
}

export function badgesFor(game: Game, team: TeamId, questions: Question[]): Badge[] {
  const types = new Map(questions.map((q) => [q.id, q.type]));
  const turns = game.turns.filter((t) => t.team === team);
  if (turns.length === 0) return [];
  return BADGES.filter((b) => b.earned({ game, team, turns, typeOf: (t) => types.get(t.questionId) }));
}

const LEVEL_XP = 500;
const LEVEL_TITLES = ['Neulinge', 'Rätselfreunde', 'Tüftler', 'Schlaufüchse', 'Quizprofis', 'Superhirne', 'Legenden'];

export interface Level {
  level: number;
  title: string;
  /** Progress towards the next level, 0 to 1. */
  share: number;
  missing: number;
}

/** Each level takes 500 XP more than the one before. */
export function levelOf(xp: number): Level {
  const level = Math.floor((1 + Math.sqrt(1 + (8 * xp) / LEVEL_XP)) / 2);
  const from = (LEVEL_XP * level * (level - 1)) / 2;
  const to = from + LEVEL_XP * level;
  return {
    level,
    title: LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length) - 1],
    share: (xp - from) / (to - from),
    missing: to - xp,
  };
}

export function emptyProgress(): Progress {
  const none = (): TeamProgress => ({ xp: 0, games: 0, wins: 0, badges: {} });
  return { orange: none(), teal: none(), purple: none() };
}

/** Books a finished game. */
export function bookGame(progress: Progress, game: Game, questions: Question[]): Progress {
  const next = structuredClone(progress);
  const scores = scoresOf(game);
  const winner = winnerOf(game);
  for (const team of teamsIn(game)) {
    next[team].xp += scores[team];
    next[team].games += 1;
    if (winner === team) next[team].wins += 1;
    for (const badge of badgesFor(game, team, questions)) {
      next[team].badges[badge.id] = (next[team].badges[badge.id] ?? 0) + 1;
    }
  }
  return next;
}

export function normalizeProgress(input: unknown): Progress {
  const progress = emptyProgress();
  if (typeof input !== 'object' || input === null) return progress;
  const count = (value: unknown) => (typeof value === 'number' && value > 0 ? Math.floor(value) : 0);
  for (const team of TEAMS) {
    const stored = input as Record<string, unknown>;
    const raw = stored[team] ?? stored[OLD_TEAM[team] ?? ''];
    if (typeof raw !== 'object' || raw === null) continue;
    const { xp, games, wins, badges } = raw as Record<string, unknown>;
    progress[team] = { xp: count(xp), games: count(games), wins: count(wins), badges: {} };
    for (const badge of BADGES) {
      const times = count((badges as Record<string, unknown> | undefined)?.[badge.id]);
      if (times > 0) progress[team].badges[badge.id] = times;
    }
  }
  return progress;
}
