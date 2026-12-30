/**
 * Domain types — the single source of truth, look here first.
 */

/** Teams are only colors: who belongs to which one is decided by the people playing. */
export type TeamId = 'orange' | 'teal' | 'purple';

interface QuestionBase {
  id: string;
  team: TeamId;
  /** School year, 1 to 13: shown as a badge, the teams differ in level. */
  grade: number;
  /** Free text such as "Mathe" or "Sachkunde", shown as a badge. */
  subject: string;
  prompt: string;
  /** Shown after the turn is over; may be empty. */
  explanation: string;
  /** Data URL or empty. */
  image: string;
  /** Inactive questions stay in the document but are never played. */
  active: boolean;
}

export interface ChoiceAnswer { text: string; correct: boolean; }

export interface ChoiceQuestion extends QuestionBase {
  type: 'choice';
  multiple: boolean;
  answers: ChoiceAnswer[];
}

export interface TrueFalseQuestion extends QuestionBase {
  type: 'truefalse';
  correct: boolean;
}

export interface MathQuestion extends QuestionBase {
  type: 'math';
  /** The bare calculation, e.g. "27 + 15"; empty for word problems. */
  term: string;
  /** Integer, decimal ("2,5") or fraction ("7/8"). */
  answer: string;
  unit: string;
}

export interface EstimateQuestion extends QuestionBase {
  type: 'estimate';
  min: number;
  max: number;
  step: number;
  answer: number;
  /** Accepted deviation in both directions. */
  tolerance: number;
  unit: string;
}

export interface MatchQuestion extends QuestionBase {
  type: 'match';
  pairs: { left: string; right: string }[];
}

export interface SortQuestion extends QuestionBase {
  type: 'sort';
  groups: { name: string; items: string[] }[];
}

export interface OrderQuestion extends QuestionBase {
  type: 'order';
  /** Stored in the correct order. */
  items: string[];
}

export interface ClozeQuestion extends QuestionBase {
  type: 'cloze';
  /** Gaps are written in square brackets: "Der [Hund] bellt." */
  text: string;
  /** Additional words that fit nowhere. */
  extras: string[];
}

export interface WordQuestion extends QuestionBase {
  type: 'word';
  word: string;
}

export interface PuzzleQuestion extends QuestionBase {
  type: 'puzzle';
  /** Name of a built-in motif or a data URL. */
  picture: string;
  /** Pieces per side. */
  size: number;
}

export interface SpotQuestion extends QuestionBase {
  type: 'spot';
  /** Id of a built-in picture pair, see scenes.ts. */
  scene: string;
  /** How many differences there are to find. */
  count: number;
}

export interface WordsearchQuestion extends QuestionBase {
  type: 'wordsearch';
  words: string[];
  /** Also diagonal and backwards, and only the first letters are given away. */
  hard: boolean;
}

export type Question =
  | ChoiceQuestion | TrueFalseQuestion | MathQuestion | EstimateQuestion
  | MatchQuestion | SortQuestion | OrderQuestion | ClozeQuestion | WordQuestion | PuzzleQuestion
  | SpotQuestion | WordsearchQuestion;

export type QuestionType = Question['type'];

/** Question types that are solved by moving items onto a board (see board.ts). */
export type BoardQuestion =
  | MatchQuestion | SortQuestion | OrderQuestion | ClozeQuestion | WordQuestion | PuzzleQuestion;

/** itemId -> zoneId; items that are not listed still lie in the pool. */
export type Placement = Record<string, string>;

/** Position in a picture, in the units of its viewBox. */
export interface Point { x: number; y: number; }

export type Answer =
  | { kind: 'choice'; picked: number[] }
  | { kind: 'bool'; value: boolean | null }
  | { kind: 'text'; value: string }
  | { kind: 'number'; value: number | null }
  | { kind: 'board'; placement: Placement }
  | { kind: 'marks'; marks: Point[] }
  | { kind: 'found'; words: string[] };

export interface GameSettings {
  /** Questions per team, 0 = all. */
  perTeam: number;
  /** Seconds per question, 0 = no limit. */
  seconds: number;
  /** Attempts per question, 0 = until it is solved. */
  maxTries: number;
  sound: boolean;
}

export interface Lock { salt: string; hash: string; }

/** State, localStorage content and export format in one. */
export interface QuizDoc {
  version: number;
  title: string;
  teams: Record<TeamId, string>;
  settings: GameSettings;
  questions: Question[];
  /** Rounds of the joint game "Zwei Lügen, eine Wahrheit" (truth.ts). */
  trios: Trio[];
  /** Set as soon as the quiz is finalised: the admin area then asks for the PIN. */
  lock: Lock | null;
}

/** Three similar statements, only one of them is true. Played together, not per team. */
export interface Trio {
  id: string;
  topic: string;
  truth: string;
  /** Exactly two. */
  lies: string[];
  explanation: string;
}

export interface TruthRound {
  trioId: string;
  /** Lies that were taken for the truth, as index into `lies`. */
  wrong: number[];
  done: boolean;
}

export interface TruthRun { seed: number; index: number; rounds: TruthRound[]; }

/** The joint game on this device: a running round and the best result so far. */
export interface TruthState { run: TruthRun | null; best: number; }

export type Outcome = 'solved' | 'missed';

export interface Turn {
  team: TeamId;
  questionId: string;
  /** Gold questions count double. */
  gold: boolean;
  /** Joker "Doppelt": this team doubled the turn itself. */
  doubled: boolean;
  /** Joker "Hilfe" was used here. */
  helped: boolean;
  /** Wrong attempts — stored right away, so a reload does not forgive them. */
  fails: number;
  outcome: Outcome | null;
  points: number;
}

export interface Game {
  seed: number;
  index: number;
  turns: Turn[];
  settings: GameSettings;
}

/** What a team collects across games. */
export interface TeamProgress {
  xp: number;
  games: number;
  wins: number;
  /** badge id -> how often it was earned */
  badges: Record<string, number>;
}

export type Progress = Record<TeamId, TeamProgress>;
