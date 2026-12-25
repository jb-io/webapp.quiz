/** Checks answers — the only place that decides what is correct. */
import { boardHits, boardOf, isBoardComplete, isBoardQuestion, solvedPlacement } from './board.ts';
import type { Answer, Question } from './types.ts';

export interface Verdict {
  correct: boolean;
  /** Short German hint for the second attempt, may be empty. */
  hint: string;
}

/**
 * Reads "12", "-3", "2,5", "2.5" and "7/8". null if it is not a number.
 */
export function parseNumber(text: string): number | null {
  const clean = text.replace(/\s/g, '').replace('−', '-').replace(',', '.');
  const fraction = /^(-?\d+)\/(\d+)$/.exec(clean);
  if (fraction) {
    const divisor = Number(fraction[2]);
    return divisor === 0 ? null : Number(fraction[1]) / divisor;
  }
  return /^-?\d+(\.\d+)?$/.test(clean) ? Number(clean) : null;
}

export function emptyAnswer(question: Question): Answer {
  switch (question.type) {
    case 'choice': return { kind: 'choice', picked: [] };
    case 'truefalse': return { kind: 'bool', value: null };
    case 'math': return { kind: 'text', value: '' };
    case 'estimate': return { kind: 'number', value: null };
    default: return { kind: 'board', placement: {} };
  }
}

/** Can this answer be submitted? */
export function isAnswered(question: Question, answer: Answer): boolean {
  switch (answer.kind) {
    case 'choice': return answer.picked.length > 0;
    case 'bool': return answer.value !== null;
    case 'text': return parseNumber(answer.value) !== null;
    case 'number': return answer.value !== null;
    case 'board': return isBoardQuestion(question) && isBoardComplete(boardOf(question), answer.placement);
  }
}

export function checkAnswer(question: Question, answer: Answer): Verdict {
  if (question.type === 'choice' && answer.kind === 'choice') {
    const correct = question.answers.every((a, i) => a.correct === answer.picked.includes(i));
    return { correct, hint: correct || !question.multiple ? '' : choiceHint(question.answers, answer.picked) };
  }
  if (question.type === 'truefalse' && answer.kind === 'bool') {
    return { correct: answer.value === question.correct, hint: '' };
  }
  if (question.type === 'math' && answer.kind === 'text') {
    const given = parseNumber(answer.value);
    const wanted = parseNumber(question.answer);
    return { correct: given !== null && wanted !== null && Math.abs(given - wanted) < 1e-9, hint: '' };
  }
  if (question.type === 'estimate' && answer.kind === 'number') {
    if (answer.value === null) return { correct: false, hint: '' };
    const off = answer.value - question.answer;
    if (Math.abs(off) <= question.tolerance) return { correct: true, hint: '' };
    return { correct: false, hint: off > 0 ? 'Das ist zu viel.' : 'Das ist zu wenig.' };
  }
  if (isBoardQuestion(question) && answer.kind === 'board') {
    const board = boardOf(question);
    const { hits, total } = boardHits(board, answer.placement);
    const correct = hits === total && isBoardComplete(board, answer.placement);
    return { correct, hint: correct ? '' : `${hits} von ${total} sind schon richtig.` };
  }
  return { correct: false, hint: '' };
}

function choiceHint(answers: { correct: boolean }[], picked: number[]): string {
  const wrong = picked.filter((i) => !answers[i]?.correct).length;
  if (wrong === 0) return 'Es fehlt noch etwas.';
  return wrong === 1 ? 'Eine Auswahl passt nicht.' : `${wrong} Auswahlen passen nicht.`;
}

/** The correct answer in the same shape as a given one, so views can show it. */
export function solutionOf(question: Question): Answer {
  switch (question.type) {
    case 'choice': return { kind: 'choice', picked: question.answers.flatMap((a, i) => (a.correct ? [i] : [])) };
    case 'truefalse': return { kind: 'bool', value: question.correct };
    case 'math': return { kind: 'text', value: question.answer };
    case 'estimate': return { kind: 'number', value: question.answer };
    default: return { kind: 'board', placement: solvedPlacement(boardOf(question)) };
  }
}
