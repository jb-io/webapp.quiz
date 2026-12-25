import test from 'node:test';
import assert from 'node:assert/strict';

import { boardHits, boardOf, isBoardComplete, parseCloze, place, solvedPlacement } from '../src/core/board.ts';
import { checkAnswer, parseNumber } from '../src/core/check.ts';
import { createQuestion } from '../src/core/model.ts';
import { createRng, shuffleAway } from '../src/core/random.ts';
import type { ChoiceQuestion, ClozeQuestion, EstimateQuestion, MathQuestion, OrderQuestion, WordQuestion } from '../src/core/types.ts';

const word = (w: string) => ({ ...createQuestion('word'), word: w }) as WordQuestion;
const order = (items: string[]) => ({ ...createQuestion('order'), items }) as OrderQuestion;

test('parseNumber reads decimals with comma and fractions', () => {
  assert.equal(parseNumber('2,5'), 2.5);
  assert.equal(parseNumber(' 7/8 '), 0.875);
  assert.equal(parseNumber('−3'), -3);
  for (const bad of ['', '-', '3/', '1/0', '2,', '1,2,3', 'abc']) assert.equal(parseNumber(bad), null, bad);
});

test('math accepts equal values in a different notation', () => {
  const question = { ...createQuestion('math'), answer: '1/2' } as MathQuestion;
  for (const value of ['1/2', '2/4', '0,5']) assert.ok(checkAnswer(question, { kind: 'text', value }).correct, value);
  assert.ok(!checkAnswer(question, { kind: 'text', value: '1/3' }).correct);
});

test('multiple choice needs all right answers and no wrong one', () => {
  const question = {
    ...createQuestion('choice'), multiple: true,
    answers: [{ text: 'a', correct: true }, { text: 'b', correct: true }, { text: 'c', correct: false }],
  } as ChoiceQuestion;
  const check = (picked: number[]) => checkAnswer(question, { kind: 'choice', picked });
  assert.ok(check([1, 0]).correct);
  assert.equal(check([0]).hint, 'Es fehlt noch etwas.');
  assert.equal(check([0, 1, 2]).hint, 'Eine Auswahl passt nicht.');
});

test('estimate accepts the tolerance and points the direction', () => {
  const question = { ...createQuestion('estimate'), answer: 50, tolerance: 5 } as EstimateQuestion;
  assert.ok(checkAnswer(question, { kind: 'number', value: 55 }).correct);
  assert.equal(checkAnswer(question, { kind: 'number', value: 56 }).hint, 'Das ist zu viel.');
  assert.equal(checkAnswer(question, { kind: 'number', value: 10 }).hint, 'Das ist zu wenig.');
});

test('place swaps the occupant of a single zone', () => {
  const board = boardOf(order(['a', 'b', 'c']));
  let placement = place(board, {}, 'i0', 'z0');
  placement = place(board, placement, 'i1', 'z1');
  assert.deepEqual(place(board, placement, 'i0', 'z1'), { i0: 'z1', i1: 'z0' }, 'from zone: swap');
  assert.deepEqual(place(board, placement, 'i2', 'z0'), { i1: 'z1', i2: 'z0' }, 'from pool: occupant returns');
  assert.deepEqual(place(board, placement, 'i0', null), { i1: 'z1' });
});

test('equal letters are interchangeable', () => {
  const board = boardOf(word('Tanne'));
  const solved = solvedPlacement(board);
  const swapped = { ...solved, i2: solved.i3, i3: solved.i2 };
  assert.deepEqual(boardHits(board, swapped), { hits: 5, total: 5 });
  assert.ok(isBoardComplete(board, swapped));
});

test('a cloze with surplus words is complete without them', () => {
  const question = { ...createQuestion('cloze'), text: 'Der [Hund] mag [Knochen].', extras: ['Heu'] } as ClozeQuestion;
  assert.deepEqual(parseCloze(question.text), [
    { text: 'Der ' }, { gap: 0, word: 'Hund' }, { text: ' mag ' }, { gap: 1, word: 'Knochen' }, { text: '.' },
  ]);
  const wrong = checkAnswer(question, { kind: 'board', placement: { i0: 'z0', x0: 'z1' } });
  assert.deepEqual(wrong, { correct: false, hint: '1 von 2 sind schon richtig.' });
});

test('shuffleAway never delivers the solution', () => {
  for (let seed = 0; seed < 200; seed += 1) {
    assert.notDeepEqual(shuffleAway(['a', 'b', 'c'], createRng(seed), (x) => x), ['a', 'b', 'c']);
  }
});
