/**
 * Schema, defaults and `normalizeDoc()` — the only entrance for foreign data
 * (Architecture.md, A5).
 */
import { QUESTION_TYPES } from './labels.ts';
import type {
  ChoiceAnswer, GameSettings, Lock, Question, QuestionType, QuizDoc, TeamId,
} from './types.ts';

export const SCHEMA_VERSION = 1;

export const DEFAULT_SETTINGS: GameSettings = {
  perTeam: 10, seconds: 0, maxTries: 0, sound: true,
};

/** Level of the teams, the default for new questions. */
export const TEAM_GRADE: Record<TeamId, number> = { boys: 6, girls: 2 };

export const PUZZLE_SIZES = [2, 3, 4, 5];

type Raw = Record<string, unknown>;

export function createId(): string {
  return `q${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** What the app starts with: it ships without questions (Architecture.md, A6). */
export function emptyDoc(): QuizDoc {
  return normalizeDoc({ questions: [] });
}

/**
 * Adds a question set to an existing quiz. Same id means same question: it is
 * replaced, so importing a corrected set twice creates no duplicates. Names,
 * settings and PIN of the quiz stay untouched.
 */
export function mergeQuestions(doc: QuizDoc, incoming: Question[]): QuizDoc {
  const byId = new Map(doc.questions.map((q) => [q.id, q]));
  for (const question of incoming) byId.set(question.id, question);
  return { ...doc, questions: [...byId.values()] };
}

/** An empty question of the given type, ready for the editor. */
export function createQuestion(type: QuestionType, team: TeamId = 'boys', grade = TEAM_GRADE[team]): Question {
  const base = {
    id: createId(), team, grade, subject: '', prompt: '', explanation: '', image: '', active: true,
  };
  switch (type) {
    case 'choice':
      return { ...base, type, multiple: false, answers: [0, 1, 2, 3].map((i) => ({ text: '', correct: i === 0 })) };
    case 'truefalse': return { ...base, type, correct: true };
    case 'math': return { ...base, type, prompt: 'Rechne aus:', subject: 'Mathe', term: '', answer: '', unit: '' };
    case 'estimate': return { ...base, type, min: 0, max: 100, step: 1, answer: 50, tolerance: 5, unit: '' };
    case 'match': return { ...base, type, pairs: [0, 1, 2, 3].map(() => ({ left: '', right: '' })) };
    case 'sort': return { ...base, type, groups: [0, 1].map(() => ({ name: '', items: ['', '', ''] })) };
    case 'order': return { ...base, type, items: ['', '', '', ''] };
    case 'cloze': return { ...base, type, prompt: 'Setze die fehlenden Wörter ein.', text: '', extras: [] };
    case 'word': return { ...base, type, word: '' };
    case 'puzzle': return { ...base, type, prompt: 'Setze das Bild zusammen!', picture: 'rocket', size: grade <= 4 ? 3 : 4 };
  }
}

export function duplicateQuestion(question: Question): Question {
  return { ...structuredClone(question), id: createId() };
}

/** Throws with a German message if the input is not a quiz document. */
export function normalizeDoc(input: unknown): QuizDoc {
  if (!isRaw(input)) throw new Error('Das ist kein gültiges Quiz.');
  if (!Array.isArray(input.questions)) throw new Error('Das Quiz enthält keine Fragenliste (questions).');
  if (typeof input.version === 'number' && input.version > SCHEMA_VERSION) {
    throw new Error('Das Quiz stammt aus einer neueren Fassung der App.');
  }
  const teams = isRaw(input.teams) ? input.teams : {};
  const seen = new Set<string>();
  return {
    version: SCHEMA_VERSION,
    title: text(input.title) || 'Das große Team-Quiz',
    teams: { boys: text(teams.boys) || 'Jungs', girls: text(teams.girls) || 'Mädchen' },
    settings: normalizeSettings(input.settings),
    questions: input.questions.map((raw, i) => {
      const question = normalizeQuestion(raw, i);
      if (seen.has(question.id)) question.id = createId();
      seen.add(question.id);
      return question;
    }),
    lock: normalizeLock(input.lock),
  };
}

export function normalizeSettings(input: unknown): GameSettings {
  const raw = isRaw(input) ? input : {};
  return {
    perTeam: Math.max(0, Math.round(number(raw.perTeam, DEFAULT_SETTINGS.perTeam))),
    seconds: Math.max(0, Math.round(number(raw.seconds, DEFAULT_SETTINGS.seconds))),
    maxTries: Math.max(0, Math.round(number(raw.maxTries, DEFAULT_SETTINGS.maxTries))),
    sound: bool(raw.sound, DEFAULT_SETTINGS.sound),
  };
}

function normalizeLock(input: unknown): Lock | null {
  if (!isRaw(input) || !text(input.salt) || !text(input.hash)) return null;
  return { salt: text(input.salt), hash: text(input.hash) };
}

function normalizeQuestion(input: unknown, index: number): Question {
  if (!isRaw(input)) throw new Error(`Frage ${index + 1} ist unlesbar.`);
  const type = input.type as QuestionType;
  if (!QUESTION_TYPES.includes(type)) throw new Error(`Frage ${index + 1} hat einen unbekannten Typ: ${String(input.type)}`);

  const team: TeamId = input.team === 'girls' ? 'girls' : 'boys';
  const base = {
    id: text(input.id) || createId(),
    team,
    grade: Math.min(13, Math.max(1, Math.round(number(input.grade, TEAM_GRADE[team])))),
    subject: text(input.subject),
    prompt: text(input.prompt),
    explanation: text(input.explanation),
    image: imageOf(input.image),
    active: bool(input.active, true),
  };

  switch (type) {
    case 'choice': {
      const answers = list(input.answers).filter(isRaw)
        .map((a): ChoiceAnswer => ({ text: text(a.text), correct: a.correct === true }));
      const multiple = input.multiple === true || answers.filter((a) => a.correct).length > 1;
      return { ...base, type, multiple, answers };
    }
    case 'truefalse': return { ...base, type, correct: input.correct === true };
    case 'math': return { ...base, type, term: text(input.term), answer: text(input.answer), unit: text(input.unit) };
    case 'estimate':
      return {
        ...base, type, unit: text(input.unit),
        min: number(input.min, 0), max: number(input.max, 100), step: number(input.step, 1),
        answer: number(input.answer, 50), tolerance: number(input.tolerance, 0),
      };
    case 'match':
      return { ...base, type, pairs: list(input.pairs).filter(isRaw).map((p) => ({ left: text(p.left), right: text(p.right) })) };
    case 'sort':
      return { ...base, type, groups: list(input.groups).filter(isRaw).map((g) => ({ name: text(g.name), items: list(g.items).map(text) })) };
    case 'order': return { ...base, type, items: list(input.items).map(text) };
    case 'cloze': return { ...base, type, text: text(input.text), extras: list(input.extras).map(text) };
    case 'word': return { ...base, type, word: text(input.word) };
    case 'puzzle': {
      const size = number(input.size, 3);
      const picture = text(input.picture);
      return {
        ...base, type, size: PUZZLE_SIZES.includes(size) ? size : 3,
        picture: /^[a-z]+$/.test(picture) ? picture : imageOf(picture),
      };
    }
  }
}

/** Only embedded pictures: anything loaded from a server is missing offline. */
function imageOf(value: unknown): string {
  const url = text(value);
  return /^data:image\/(png|jpeg|webp|gif);base64,/.test(url) ? url : '';
}

function isRaw(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : '';
}

function number(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
