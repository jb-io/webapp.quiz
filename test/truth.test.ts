import test from 'node:test';
import assert from 'node:assert/strict';

import { createRun, guess, isRunOver, nextRound, normalizeTruth, rankOf, runPoints, statementsOf } from '../src/core/truth.ts';
import type { Trio } from '../src/core/types.ts';
import { demoDoc } from './fixture.ts';

const { trios } = demoDoc();
const trioOf = (id: string) => trios.find((t) => t.id === id)!;

test('a run takes at most ten complete trios, each once', () => {
  const many: Trio[] = Array.from({ length: 14 }, (_, i) => ({ ...trios[0], id: `t${i}` }));
  const run = createRun([...many, { ...trios[0], id: 'broken', truth: '' }], 4);
  assert.equal(run.rounds.length, 10);
  assert.equal(new Set(run.rounds.map((r) => r.trioId)).size, 10);
  assert.ok(!run.rounds.some((r) => r.trioId === 'broken'));
});

test('statements keep their order while the round is running', () => {
  const run = createRun(trios, 1);
  const trio = trioOf(run.rounds[0].trioId);
  const order = statementsOf(trio, run);
  assert.deepEqual(statementsOf(trio, guess(run, 0)), order);
  assert.equal(order.filter((s) => s.lie === null).length, 1);
});

test('each believed lie costs points, two end the round', () => {
  let run = createRun(trios, 1);
  run = guess(run, null);
  assert.equal(runPoints(run), 100);
  assert.equal(guess(run, 0), run, 'a finished round takes no guess');
  run = guess(guess(nextRound(run), 1), null);
  assert.equal(runPoints(run), 140);
  run = guess(nextRound(run), 0);
  assert.equal(guess(run, 0), run, 'the same lie counts once');
  assert.ok(!run.rounds[2].done);
  run = guess(run, 1);
  assert.ok(run.rounds[2].done);
  assert.equal(runPoints(run), 140);
  run = nextRound(run);
  assert.ok(isRunOver(run));
  assert.equal(rankOf(run), 'Detektive in Ausbildung');
});

test('a stored run survives, unless its trios are gone', () => {
  const state = { run: guess(createRun(trios, 2), 1), best: 240 };
  assert.deepEqual(normalizeTruth(JSON.parse(JSON.stringify(state)), trios), state);
  assert.deepEqual(normalizeTruth(state, []), { run: null, best: 240 });
  assert.deepEqual(normalizeTruth('x', trios), { run: null, best: 0 });
});
