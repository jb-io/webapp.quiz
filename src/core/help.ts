/** Joker "Hilfe": what a team gets depends on the question type. */
import { boardOf, isBoardQuestion, solvedPlacement } from './board.ts';
import { solutionOf } from './check.ts';
import { shuffle } from './random.ts';
import type { Rng } from './random.ts';
import { hitMarks } from './scenes.ts';
import type { Answer, Question } from './types.ts';

export type Help =
  | { kind: 'remove'; answers: number[] }
  /** Part of the solution, already filled in. */
  | { kind: 'fill'; answer: Answer }
  | { kind: 'hint'; text: string };

/** null: there is nothing to help with without giving the answer away. */
export function helpFor(question: Question, rng: Rng): Help | null {
  if (question.type === 'truefalse') return null;
  if (question.type === 'choice') {
    const wrong = question.answers.flatMap((a, i) => (a.correct ? [] : [i]));
    if (wrong.length < 2) return null;
    return { kind: 'remove', answers: shuffle(wrong, rng).slice(1) };
  }
  if (question.type === 'math') return { kind: 'hint', text: mathHint(question.answer) };
  if (question.type === 'estimate') {
    const width = (question.max - question.min) / 4;
    const low = Math.max(question.min, question.answer - width * (0.25 + rng() * 0.5));
    const snap = (value: number) => Math.round(value / question.step) * question.step;
    return { kind: 'hint', text: `Die Lösung liegt zwischen ${snap(low)} und ${snap(low + width)}.` };
  }
  if (isBoardQuestion(question)) {
    const solved = Object.entries(solvedPlacement(boardOf(question)));
    // Letters from the start of the word help more than random ones.
    const order = question.type === 'word' ? solved : shuffle(solved, rng);
    return { kind: 'fill', answer: { kind: 'board', placement: Object.fromEntries(half(order)) } };
  }
  const solution = solutionOf(question);
  if (solution.kind === 'marks') return { kind: 'fill', answer: { kind: 'marks', marks: half(shuffle(solution.marks, rng)) } };
  if (solution.kind === 'found') return { kind: 'fill', answer: { kind: 'found', words: half(shuffle(solution.words, rng)) } };
  return null;
}

const half = <T>(list: T[]) => list.slice(0, Math.floor(list.length / 2));

/** Joins the help with what the team has already found. */
export function withHelp(question: Question, given: Answer, help: Help): Answer {
  if (help.kind === 'remove' && given.kind === 'choice') {
    return { kind: 'choice', picked: given.picked.filter((i) => !help.answers.includes(i)) };
  }
  if (help.kind !== 'fill') return given;
  if (question.type === 'spot' && given.kind === 'marks' && help.answer.kind === 'marks') {
    return { kind: 'marks', marks: hitMarks(question, [...given.marks, ...help.answer.marks]) };
  }
  if (given.kind === 'found' && help.answer.kind === 'found') {
    return { kind: 'found', words: [...new Set([...given.words, ...help.answer.words])] };
  }
  return help.answer;
}

function mathHint(answer: string): string {
  const denominator = answer.split('/')[1];
  if (denominator) return `Unten im Bruch steht eine ${denominator}.`;
  const digits = answer.replace('-', '');
  if (digits.length === 1) return `Das Ergebnis ist ${Number(digits) % 2 === 0 ? 'gerade' : 'ungerade'} und kleiner als 10.`;
  return `Das Ergebnis beginnt mit ${digits[0]}.`;
}
