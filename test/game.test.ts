import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createGame, failsOf, finishTurn, hasJoker, isFinished, nextTurn, pointsNow, recordFail, resumeGame,
  roundsFor, scoresOf, streakBefore, useJoker, winnerOf,
} from '../src/core/game.ts';
import { DEFAULT_SETTINGS } from '../src/core/model.ts';
import { badgesFor, bookGame, emptyProgress, levelOf, normalizeProgress } from '../src/core/rewards.ts';
import { demoDoc } from './fixture.ts';
import type { Game, Question } from '../src/core/types.ts';

const { questions } = demoDoc();
const settings = { ...DEFAULT_SETTINGS, perTeam: 0 };
const current = (game: Game): Question => questions.find((q) => q.id === game.turns[game.index].questionId)!;
const solve = (game: Game) => nextTurn(finishTurn(game, current(game), 'solved'));
const skip = (game: Game) => nextTurn(finishTurn(game, current(game), 'missed'));

test('teams alternate, no question twice, same type within a round', () => {
  for (let seed = 0; seed < 30; seed += 1) {
    const { turns } = createGame(questions, settings, seed);
    assert.equal(turns.length, 66);
    assert.equal(new Set(turns.map((t) => t.questionId)).size, 66);
    const typeOf = (i: number) => questions.find((q) => q.id === turns[i].questionId)!.type;
    for (let i = 0; i < turns.length; i += 2) {
      assert.notEqual(turns[i].team, turns[i + 1].team);
      assert.equal(typeOf(i), typeOf(i + 1));
      assert.equal(turns[i].gold, turns[i + 1].gold);
    }
  }
});

test('the smaller supply decides the number of rounds', () => {
  const few = questions.filter((q) => q.team === 'boys' || q.type === 'math');
  assert.equal(roundsFor(few, settings), 3);
  const { turns } = createGame(few, settings, 1);
  assert.equal(new Set(turns.map((t) => t.questionId)).size, 6);
  assert.equal(roundsFor(questions.filter((q) => q.team === 'boys'), settings), 0);
});

test('each miss is counted and costs points', () => {
  let game = createGame(questions.filter((q) => q.type === 'choice'), settings, 3);
  const totals = [0, 1, 2, 3, 4].map(() => {
    const { total } = pointsNow(game, current(game));
    game = recordFail(game);
    return total;
  });
  assert.deepEqual(totals, [100, 60, 30, 10, 10]);
  assert.equal(game.turns[0].outcome, null, 'unlimited attempts');
  assert.equal(failsOf(game, game.turns[0].team), 5);
});

test('limited attempts end the turn', () => {
  let game = createGame(questions, { ...settings, maxTries: 2 }, 3);
  game = recordFail(game);
  assert.equal(game.turns[0].outcome, null);
  game = recordFail(game);
  assert.equal(game.turns[0].outcome, 'missed');
});

test('streak bonus grows per team and ends with a miss', () => {
  let game = createGame(questions, settings, 5);
  const [a, b] = [game.turns[0].team, game.turns[1].team];
  game = skip(solve(solve(solve(game))));
  assert.equal(streakBefore(game, a), 2);
  assert.equal(streakBefore(game, b), 0);
  assert.equal(pointsNow(game, current(game)).total, 120);
  game = recordFail(game);
  assert.equal(pointsNow(game, current(game)).bonus, 0);
});

test('jokers exist once per team; double counts double', () => {
  let game = createGame(questions, settings, 5);
  const { team } = game.turns[0];
  game = useJoker(game, 'doubled');
  assert.equal(pointsNow(game, current(game)).total, 200);
  assert.ok(!hasJoker(game, team, 'doubled'));
  assert.ok(hasJoker(game, team, 'helped'));
  game = nextTurn(game);
  assert.ok(hasJoker(game, game.turns[1].team, 'doubled'));
  game = nextTurn(game);
  assert.equal(useJoker(game, 'doubled'), game, 'second use has no effect');
});

test('a finished game yields winner, xp, wins and badges', () => {
  let game = createGame(questions, { ...settings, perTeam: 5 }, 9);
  const hero = game.turns[0].team;
  while (!isFinished(game)) game = game.turns[game.index].team === hero ? solve(game) : skip(game);
  assert.equal(winnerOf(game), hero);
  const ids = badgesFor(game, hero, questions).map((b) => b.id);
  for (const id of ['start', 'streak', 'flawless', 'gold', 'nojoker']) assert.ok(ids.includes(id), id);
  const progress = bookGame(emptyProgress(), game, questions);
  assert.equal(progress[hero].xp, scoresOf(game)[hero]);
  assert.equal(progress[hero].wins, 1);
  assert.equal(progress[hero].badges.streak, 1);
  assert.deepEqual(normalizeProgress(JSON.parse(JSON.stringify(progress))), progress);
});

test('levels take more and more xp', () => {
  assert.equal(levelOf(0).level, 1);
  assert.equal(levelOf(499).level, 1);
  assert.equal(levelOf(500).level, 2);
  assert.equal(levelOf(1499).level, 2);
  assert.equal(levelOf(1500).level, 3);
  assert.equal(levelOf(1000).share, 0.5);
});

test('resume keeps fails and refuses games with deleted questions', () => {
  const game = recordFail(createGame(questions, settings, 1));
  assert.equal(resumeGame(JSON.parse(JSON.stringify(game)), questions)?.turns[0].fails, 1);
  assert.equal(resumeGame(game, questions.slice(1)), null);
  assert.equal(resumeGame(null, questions), null);
  assert.equal(resumeGame({ turns: 'x' }, questions), null);
});
