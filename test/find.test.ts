import test from 'node:test';
import assert from 'node:assert/strict';

import { answerAfterMiss, checkAnswer } from '../src/core/check.ts';
import { withHelp } from '../src/core/help.ts';
import { createQuestion } from '../src/core/model.ts';
import { SCENES, SCENE_HEIGHT, SCENE_WIDTH, drawScene, spotsOf } from '../src/core/scenes.ts';
import type { SpotQuestion, WordsearchQuestion } from '../src/core/types.ts';
import { problemsOf } from '../src/core/validate.ts';
import { gridOf, lineOf, snapLine, wordBetween } from '../src/core/wordsearch.ts';

const spot = (count: number) => ({ ...createQuestion('spot'), scene: 'beach', count }) as SpotQuestion;
const search = (words: string[], hard = false) => ({ ...createQuestion('wordsearch'), prompt: 'x', words, hard }) as WordsearchQuestion;

test('differences lie inside the picture, apart from each other, and each one changes it', () => {
  for (const { id, spots } of SCENES) {
    spots.forEach((a, i) => {
      assert.ok(a.x > 0 && a.x < SCENE_WIDTH && a.y > 0 && a.y < SCENE_HEIGHT, `${id} ${i}`);
      assert.notEqual(drawScene(id, i), drawScene(id, i + 1), `${id} ${i}`);
      for (const b of spots.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r, `${id} ${i} overlaps`);
    });
  }
});

test('after a miss only the right marks stay', () => {
  const question = spot(3);
  const [a, b] = spotsOf(question);
  const answer = { kind: 'marks' as const, marks: [{ x: a.x + 3, y: a.y }, { x: 5, y: 295 }, { x: b.x, y: b.y }] };
  assert.deepEqual(checkAnswer(question, answer), { correct: false, hint: '2 von 3 stimmen schon.' });
  assert.deepEqual(answerAfterMiss(question, answer), { kind: 'marks', marks: [answer.marks[0], answer.marks[2]] });
  const twice = { kind: 'marks' as const, marks: [a, { x: a.x + 2, y: a.y }, b] };
  assert.ok(!checkAnswer(question, twice).correct, 'two marks on one difference count once');
});

test('help joins what was found already', () => {
  const question = search(['HUND', 'KATZE', 'MAUS']);
  const help = { kind: 'fill' as const, answer: { kind: 'found' as const, words: ['MAUS'] } };
  assert.deepEqual(withHelp(question, { kind: 'found', words: ['HUND', 'MAUS'] }, help), { kind: 'found', words: ['HUND', 'MAUS'] });
  const [a, b] = spotsOf(spot(4));
  const marks = { kind: 'fill' as const, answer: { kind: 'marks' as const, marks: [b] } };
  assert.deepEqual(withHelp(spot(4), { kind: 'marks', marks: [a, { x: 5, y: 295 }] }, marks), { kind: 'marks', marks: [a, b] });
});

test('every word is in the grid, same seed gives the same grid', () => {
  const words = ['GRIECHENLAND', 'SPANIEN', 'NORWEGEN', 'POLEN', 'ITALIEN', 'SCHWEDEN', 'PORTUGAL', 'BELGIEN'];
  for (const hard of [false, true]) {
    for (let seed = 0; seed < 60; seed += 1) {
      const grid = gridOf(search(words, hard), seed);
      assert.equal(grid.letters.length, grid.size ** 2);
      assert.ok(grid.size <= 14, `size ${grid.size}`);
      for (const { word, from, to } of grid.places) {
        assert.equal(wordBetween(grid, from, to), word);
        assert.equal(wordBetween(grid, to, from), word);
        if (!hard) assert.ok(from.x <= to.x && from.y <= to.y && (from.x === to.x || from.y === to.y));
      }
      assert.deepEqual(grid.places.map((p) => p.word).sort(), [...words].sort());
    }
  }
  assert.deepEqual(gridOf(search(words), 5), gridOf(search(words), 5));
});

test('lines go in eight directions, crooked ones are bent and stay inside', () => {
  assert.equal(lineOf({ x: 0, y: 0 }, { x: 2, y: 1 }), null);
  assert.deepEqual(lineOf({ x: 2, y: 2 }, { x: 0, y: 0 }), [{ x: 2, y: 2 }, { x: 1, y: 1 }, { x: 0, y: 0 }]);
  assert.deepEqual(snapLine({ x: 0, y: 0 }, { x: 5, y: 1 }, 8), { x: 5, y: 0 });
  assert.deepEqual(snapLine({ x: 0, y: 5 }, { x: 6, y: 7 }, 8), { x: 6, y: 5 });
  assert.deepEqual(snapLine({ x: 1, y: 6 }, { x: 5, y: 7 }, 8), { x: 5, y: 6 });
  assert.deepEqual(snapLine({ x: 0, y: 6 }, { x: 5, y: 7 }, 8).y, 6);
});

test('a word inside another one or with spaces is refused', () => {
  assert.deepEqual(problemsOf(search(['Affe', 'Giraffe'])), ['Ein Wort steckt in einem anderen.']);
  assert.equal(problemsOf(search(['zwei Wörter', 'Hund'])).length, 1);
  assert.deepEqual(problemsOf(search(['Löwe', 'Hund'])), []);
});
