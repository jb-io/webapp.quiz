/** Joker "Hilfe": what a team gets depends on the question type. */
import { boardOf, isBoardQuestion, solvedPlacement } from './board.ts';
import { shuffle } from './random.ts';
import type { Rng } from './random.ts';
import type { Placement, Question } from './types.ts';

export type Help =
  | { kind: 'remove'; answers: number[] }
  | { kind: 'place'; placement: Placement }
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
    return { kind: 'place', placement: Object.fromEntries(order.slice(0, Math.floor(solved.length / 2))) };
  }
  return null;
}

function mathHint(answer: string): string {
  const denominator = answer.split('/')[1];
  if (denominator) return `Unten im Bruch steht eine ${denominator}.`;
  const digits = answer.replace('-', '');
  if (digits.length === 1) return `Das Ergebnis ist ${Number(digits) % 2 === 0 ? 'gerade' : 'ungerade'} und kleiner als 10.`;
  return `Das Ergebnis beginnt mit ${digits[0]}.`;
}
