import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createGame, failsOf, finishTurn, hasJoker, isFinished, nextTurn, pointsNow, recordFail, resumeGame,
  roundsFor, scoresOf, streakBefore, teamsIn, useJoker, winnerOf,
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
    assert.equal(turns.length, questions.length);
    assert.equal(new Set(turns.map((t) => t.questionId)).size, questions.length);
    const typeOf = (i: number) => questions.find((q) => q.id === turns[i].questionId)!.type;
    for (let i = 0; i < turns.length; i += 3) {
      const round = [i, i + 1, i + 2];
      assert.deepEqual(round.map((n) => turns[n].team), turns.slice(0, 3).map((t) => t.team));
      assert.equal(new Set(round.map((n) => turns[n].team)).size, 3);
      assert.equal(new Set(round.map(typeOf)).size, 1);
      assert.equal(new Set(round.map((n) => turns[n].gold)).size, 1);
    }
  }
});

test('the smaller supply decides the number of rounds', () => {
  const few = questions.filter((q) => q.team === 'teal' || q.type === 'math');
  assert.equal(roundsFor(few, settings), 3);
  const { turns } = createGame(few, settings, 1);
  assert.equal(new Set(turns.map((t) => t.questionId)).size, 9);
});

test('a team without questions stays out, one team alone cannot play', () => {
  const two = questions.filter((q) => q.team !== 'teal');
  let game = createGame(two, settings, 1);
  assert.deepEqual(teamsIn(game), ['orange', 'purple']);
  assert.equal(game.turns.length, two.length);
  while (!isFinished(game)) game = skip(game);
  assert.equal(winnerOf(game), null);
  const progress = bookGame(emptyProgress(), game, questions);
  assert.deepEqual([progress.orange.games, progress.teal.games, progress.purple.games], [1, 0, 1]);
  const one = questions.filter((q) => q.team === 'teal');
  assert.equal(roundsFor(one, settings), 0);
  assert.deepEqual(createGame(one, settings, 1).turns, []);
});

test('two teams in front are a draw, the third one behind them does not matter', () => {
  let game = createGame(questions, { ...settings, perTeam: 1 }, 2);
  game = skip(solve(solve(game)));
  assert.equal(winnerOf(game), null);
});

test('comeback counts the distance to the leading team', () => {
  let game = createGame(questions, { ...settings, perTeam: 4 }, 2);
  const [hero, rival] = game.turns.map((t) => t.team);
  while (!isFinished(game)) {
    const { team } = game.turns[game.index];
    const early = game.index < 3;
    game = (early ? team === rival : team === hero) ? solve(game) : skip(game);
  }
  assert.equal(winnerOf(game), hero);
  assert.ok(badgesFor(game, hero, questions).some((b) => b.id === 'comeback'));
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
  game = skip(solve(solve(solve(solve(game)))));
  assert.equal(streakBefore(game, a), 2);
  assert.equal(streakBefore(game, b), 0);
  assert.equal(pointsNow(game, current(game)).total, 110);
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
  game = nextTurn(nextTurn(game));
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

test('progress of the two old teams moves to their color', () => {
  const old = { boys: { xp: 700, games: 2, wins: 1, badges: { start: 1 } }, girls: { xp: 600, games: 2, wins: 1, badges: {} } };
  const { orange, teal, purple } = normalizeProgress(old);
  assert.deepEqual([orange.xp, teal.xp, purple.xp, teal.badges], [600, 700, 0, { start: 1 }]);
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
  const old = { ...game, turns: game.turns.map((t) => ({ ...t, team: 'boys' })) };
  assert.equal(resumeGame(old, questions), null, 'game from the time before the color teams');
  assert.equal(resumeGame(null, questions), null);
  assert.equal(resumeGame({ turns: 'x' }, questions), null);
});
