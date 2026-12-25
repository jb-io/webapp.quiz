import test from 'node:test';
import assert from 'node:assert/strict';

import { QUESTION_TYPES } from '../src/core/labels.ts';
import { DEFAULT_SETTINGS, SCHEMA_VERSION, createQuestion, emptyDoc, mergeQuestions, normalizeDoc } from '../src/core/model.ts';
import { createLock, isValidPin, opensLock } from '../src/core/pin.ts';
import { exportJson, importJson } from '../src/core/storage.ts';
import { isPlayable, problemsOf } from '../src/core/validate.ts';

test('normalizeDoc rejects nonsense, newer schemas and unknown types', () => {
  assert.throws(() => normalizeDoc(null), /gültiges Quiz/);
  assert.throws(() => normalizeDoc({ version: 1 }), /Fragenliste/);
  assert.throws(() => normalizeDoc({ version: SCHEMA_VERSION + 1, questions: [] }), /neueren Fassung/);
  assert.throws(() => normalizeDoc({ questions: [{ type: 'essay' }] }), /unbekannten Typ/);
});

test('normalizeDoc fills defaults and repairs duplicate ids', () => {
  const doc = normalizeDoc({ questions: [{ id: 'a', type: 'word', word: 'Hund' }, { id: 'a', type: 'word', word: 'Katze' }] });
  assert.deepEqual(doc.settings, DEFAULT_SETTINGS);
  assert.deepEqual(doc.teams, { boys: 'Jungs', girls: 'Mädchen' });
  assert.notEqual(doc.questions[0].id, doc.questions[1].id);
});

test('only embedded pictures survive', () => {
  const png = 'data:image/png;base64,AAAA';
  const doc = normalizeDoc({
    questions: [
      { type: 'puzzle', picture: 'https://example.org/a.png' },
      { type: 'puzzle', picture: png, image: 'data:image/svg+xml,<svg/>' },
      { type: 'puzzle', picture: 'rocket', size: 99 },
    ],
  });
  assert.deepEqual(doc.questions.map((q) => q.type === 'puzzle' && q.picture), ['', png, 'rocket']);
  assert.equal(doc.questions[1].image, '');
  assert.equal(doc.questions[2].type === 'puzzle' && doc.questions[2].size, 3);
});

test('merging replaces questions with the same id and keeps the rest', () => {
  const doc = normalizeDoc({ title: 'Meins', questions: [{ id: 'a', type: 'word', word: 'Hund' }, { id: 'b', type: 'word', word: 'Maus' }] });
  doc.lock = createLock('1234');
  const other = normalizeDoc({ title: 'Fremd', questions: [{ id: 'a', type: 'word', word: 'Katze' }, { id: 'c', type: 'word', word: 'Igel' }] });
  const merged = mergeQuestions(doc, other.questions);
  assert.deepEqual(merged.questions.map((q) => q.type === 'word' && q.word), ['Katze', 'Maus', 'Igel']);
  assert.equal(merged.title, 'Meins');
  assert.deepEqual(merged.lock, doc.lock);
  assert.deepEqual(emptyDoc().questions, []);
});

test('export and import are lossless for every type', () => {
  const doc = normalizeDoc({ questions: QUESTION_TYPES.map((t) => createQuestion(t)) });
  doc.lock = createLock('1234');
  assert.deepEqual(importJson(exportJson(doc)), doc);
});

test('a fresh question reports problems and is not played', () => {
  for (const type of QUESTION_TYPES.filter((t) => t !== 'puzzle')) {
    const question = createQuestion(type);
    question.prompt ||= '';
    if (type === 'truefalse' || type === 'estimate') assert.deepEqual(problemsOf(question), ['Die Frage fehlt.']);
    assert.ok(!isPlayable(question), type);
  }
  assert.ok(isPlayable(createQuestion('puzzle')));
});

test('PIN: 4 to 8 digits, opens only its own lock', () => {
  assert.ok(isValidPin('1234'));
  for (const bad of ['123', '123456789', '12a4', '']) assert.ok(!isValidPin(bad), bad);
  const lock = createLock('4711');
  assert.ok(opensLock(lock, '4711'));
  assert.ok(!opensLock(lock, '4712'));
  assert.ok(!JSON.stringify(lock).includes('4711'));
});
