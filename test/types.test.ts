import test from 'node:test';
import assert from 'node:assert/strict';

import { checkAnswer, emptyAnswer, isAnswered, solutionOf } from '../src/core/check.ts';
import { helpFor } from '../src/core/help.ts';
import { QUESTION_TYPES } from '../src/core/labels.ts';
import { createRng } from '../src/core/random.ts';
import { problemsOf } from '../src/core/validate.ts';
import { demoDoc } from './fixture.ts';

const { questions } = demoDoc();

test('the fixture covers every type', () => {
  assert.deepEqual([...new Set(questions.map((x) => x.type))].sort(), [...QUESTION_TYPES].sort());
});

test('every question is complete and its solution is accepted', () => {
  for (const question of questions) {
    assert.deepEqual(problemsOf(question), [], question.id);
    const solution = solutionOf(question);
    assert.ok(isAnswered(question, solution), question.id);
    assert.ok(checkAnswer(question, solution).correct, question.id);
    assert.ok(!isAnswered(question, emptyAnswer(question)), question.id);
  }
});

test('the help joker never removes a right answer and never solves completely', () => {
  for (const question of questions) {
    const help = helpFor(question, createRng(7));
    if (question.type === 'truefalse') assert.equal(help, null);
    else assert.ok(help, question.id);
    if (help?.kind === 'remove' && question.type === 'choice') {
      assert.ok(help.answers.every((i) => !question.answers[i].correct), question.id);
    }
    if (help?.kind === 'place') {
      assert.ok(!isAnswered(question, { kind: 'board', placement: help.placement }), question.id);
    }
  }
});
