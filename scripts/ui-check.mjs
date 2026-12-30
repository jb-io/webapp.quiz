/**
 * Plays complete games in the real browser: every question of a set, once with
 * touch on a tablet, once with the mouse on a PC, including fails, jokers,
 * reload, import, PIN and offline mode. Needs a running server:
 *
 *   npm run build && npm run preview
 *   npm run check:ui                            # demo questions of the tests
 *   npm run check:ui -- fragensets/mein-set.json
 *
 * The parts do not depend on each other and run side by side, each in its own
 * browser. PARTS=tablet,pin runs a selection.
 */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { confirmsItself } from '../src/core/check.ts';
import { roundsFor, teamsWith } from '../src/core/game.ts';
import { importJson } from '../src/core/storage.ts';
import { demoDoc } from '../test/fixture.ts';
import { SCENE_HEIGHT, SCENE_WIDTH, spotsOf } from '../src/core/scenes.ts';
import { Chrome, sleep, solve } from './chrome.mjs';

const BASE = process.env.QUIZ_URL ?? 'http://localhost:3000/';
/** Set to a folder to get a picture of every question type and size. */
const SHOTS = process.env.SHOTS;
const scratch = mkdtempSync(join(tmpdir(), 'teamquiz-check-'));
const setFile = process.argv[2] ? resolve(process.argv[2]) : join(scratch, 'demo.json');
if (!process.argv[2]) writeFileSync(setFile, JSON.stringify(demoDoc()));
const { questions, trios } = importJson(readFileSync(setFile, 'utf8'));
const teams = teamsWith(questions);
const total = teams.length * roundsFor(questions, { perTeam: 0 });
const button = (text) => `[...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(${JSON.stringify(text)}))`;

if (SHOTS) mkdirSync(SHOTS, { recursive: true });

function part(chrome) {
const shot = (name) => (SHOTS ? chrome.shot(`${SHOTS}/${name}.png`) : undefined);
/** Animations only matter for pictures. */
const settle = (ms) => (SHOTS ? sleep(ms) : undefined);
const stored = (key) => chrome.evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`);
const overflow = () => chrome.evaluate(`({ x: document.documentElement.scrollWidth - innerWidth, y: document.documentElement.scrollHeight - innerHeight })`);
/** Puts the set into the store without going through the import. */
const preload = async () => {
  await chrome.evaluate(`localStorage.setItem('teamquiz-doc', ${JSON.stringify(readFileSync(setFile, 'utf8'))})`);
};

async function importSet() {
  await chrome.chooseFile('document.querySelector(".first-steps input[type=file]")', setFile);
  await chrome.until('document.querySelector(".segments")');
}

async function playAll(name) {
  await chrome.evaluate('localStorage.clear()');
  await chrome.goto(`${BASE}?${name}#/`);
  await shot(`${name}-empty`);
  await importSet();
  await shot(`${name}-start`);
  await chrome.tap(button('Alle'));
  await chrome.tap(button('Los!'));
  const seen = new Set();
  const scrolling = new Set();
  let fails = 0;

  for (let turn = 0; turn < total; turn += 1) {
    const game = await stored('teamquiz-game');
    assert.equal(game.index, turn);
    const question = questions.find((q) => q.id === game.turns[turn].questionId);
    const key = `${question.type}-${question.grade}`;
    const first = !seen.has(key);
    seen.add(key);
    if (turn === 0 || turn === 8) await shot(`${name}-announce-${turn}`);
    if (turn === 2) await chrome.tap(button('Joker: doppelte'));
    await chrome.tap(button('Frage zeigen'));
    await chrome.until('document.querySelector(".prompt")');
    if (first) await settle(320);
    // Measure the final position, not a moving card.
    await chrome.evaluate('document.getAnimations().forEach((a) => a.finish())');
    const { x, y } = await overflow();
    assert.ok(x <= 0, `${name} ${key}: läuft seitlich über (${x}px)`);
    if (y > 0) scrolling.add(`${key} (${y}px)`);

    if (question.type === 'choice' && !question.multiple && fails < 2) {
      const wrong = question.answers.find((a) => !a.correct).text;
      await chrome.tap(`[...document.querySelectorAll('.option')].find((e) => e.textContent.trim() === ${JSON.stringify(wrong)})`);
      await chrome.tap(button('Prüfen'));
      fails += 1;
      await chrome.until('document.querySelector(".message.miss")');
      if (fails === 1) {
        await settle(500);
        await shot(`${name}-miss`);
        // The fail count must survive a reload.
        await chrome.send('Page.reload');
        await chrome.until('document.querySelector(".announcement")');
        assert.equal((await stored('teamquiz-game')).turns[turn].fails, 1);
        await chrome.tap(button('Frage zeigen'));
        await chrome.until('document.querySelector(".fail-count.some")');
      }
    }
    await solve(chrome, question, { hold: first ? () => shot(`${name}-${key}`) : undefined });
    if (first && !['match', 'order', 'cloze', 'sort', 'puzzle', 'spot', 'wordsearch'].includes(question.type)) await shot(`${name}-${key}`);
    if (!confirmsItself(question)) await chrome.tap(button('Prüfen'));
    await chrome.until('document.querySelector(".card.done.solved")').catch(async (err) => {
      await chrome.shot(join(scratch, 'failure.png'));
      throw new Error(`${name} ${question.id} nicht gelöst, Bild in ${scratch}: ${err.message}`);
    });
    if (first) { await settle(1500); await shot(`${name}-${key}-done`); }
    await chrome.tap(turn === total - 1 ? button('Zum Ergebnis') : button('Weiter'));
  }

  await chrome.until('document.querySelector(".podium")');
  await settle(1200);
  await shot(`${name}-result`);
  const progress = await stored('teamquiz-progress');
  for (const team of teams) assert.equal(progress[team].games, 1);
  assert.equal(await stored('teamquiz-game'), null);
  console.log(`✓ ${name}: ${total} Fragen gelöst, ${fails} Fehlversuche, Punkte ${teams.map((t) => progress[t].xp).join(':')}${scrolling.size ? `, Scrollen nötig: ${[...scrolling].join(', ')}` : ''}`);
}

async function checkPin() {
  await preload();
  await chrome.goto(`${BASE}?pin#/verwaltung/quiz`);
  const type = async (index, text) => {
    await chrome.evaluate(`document.querySelectorAll('input[type=password]')[${index}].focus()`);
    await chrome.send('Input.insertText', { text });
  };
  await type(0, '4711');
  await type(1, '4711');
  await chrome.tap(button('Finalisieren'));
  await chrome.until('document.querySelector(".status.final")');
  // Leaving the area locks it, a reload does not open it.
  await chrome.evaluate('location.hash = "#/"');
  await chrome.until('document.querySelector(".court")');
  await chrome.evaluate('location.hash = "#/verwaltung"');
  await chrome.until('document.querySelector(".gate")');
  await chrome.goto(`${BASE}?pin2#/verwaltung/daten`);
  assert.ok(await chrome.evaluate('Boolean(document.querySelector(".gate")) && !document.querySelector(".admin")'));
  await shot('pin');
  await type(0, '1234');
  await chrome.tap(button('OK'));
  await chrome.until('document.querySelector(".gate .bad").textContent.includes("stimmt nicht")');
  await type(0, '4711');
  await chrome.tap(button('OK'));
  await chrome.until('document.querySelector(".admin")');
  console.log('✓ PIN: sperrt nach dem Verlassen, falsche PIN abgelehnt, richtige öffnet');
}

async function checkAdmin() {
  await preload();
  await chrome.goto(`${BASE}?admin#/verwaltung`);
  await chrome.until(`document.querySelectorAll(".question-list li").length === ${questions.length}`);
  await shot('admin-list');
  const { x } = await overflow();
  assert.ok(x <= 0, `Verwaltung läuft seitlich über (${x}px)`);
  for (const question of questions.filter((q, i) => questions.findIndex((o) => o.type === q.type) === i)) {
    await chrome.goto(`${BASE}?${question.type}#/verwaltung/frage/${question.id}`);
    await solve(chrome, question);
    await shot(`admin-${question.type}`);
    await chrome.tap(`[...document.querySelectorAll('.preview button')].find((b) => b.textContent === 'Prüfen')`);
    await chrome.until('document.querySelector(".preview .grow").textContent === "Richtig!"');
  }
  // Create a question from scratch and find it in the list.
  await chrome.goto(`${BASE}?new#/verwaltung/frage/neu?typ=word&team=purple`);
  const fill = async (label, text) => {
    await chrome.evaluate(`[...document.querySelectorAll('label')].find((l) => l.textContent.startsWith('${label}')).querySelector('input, textarea').focus()`);
    await chrome.send('Input.insertText', { text });
  };
  await fill('Frage', 'Was fällt im Winter?');
  await fill('Lösungswort', 'Schnee');
  await chrome.tap(button('Speichern'));
  await chrome.until(`document.querySelectorAll(".question-list li").length === ${questions.length + 1}`);
  const added = (await stored('teamquiz-doc')).questions.at(-1);
  assert.deepEqual([added.word, added.team], ['Schnee', 'purple']);
  console.log('✓ Verwaltung: Vorschau aller Typen lösbar, neue Frage angelegt');
}

/** What a normal playthrough does not touch: help, limits, time, keyboard, import dialog. */
async function checkRules() {
  // A set need not contain every type; the demo questions fill the gaps.
  const pool = [...questions, ...demoDoc().questions];
  // One type and two teams, so it is certain what comes up. Two teams must work, too.
  const only = async (type, settings) => {
    const pick = (team) => pool.find((q) => q.type === type && q.team === team && !q.multiple);
    await chrome.evaluate(`localStorage.clear(); localStorage.setItem('teamquiz-doc', ${JSON.stringify(JSON.stringify({ questions: [pick('teal'), pick('orange')], settings }))})`);
    await chrome.goto(`${BASE}?${Math.random()}#/`);
    await chrome.tap(button('Los!'));
    const game = await stored('teamquiz-game');
    await chrome.tap(button('Frage zeigen'));
    return pool.find((q) => q.id === game.turns[0].questionId);
  };
  const turn = async () => (await stored('teamquiz-game')).turns[0];

  const choice = await only('choice', { maxTries: 2 });
  await chrome.tap(button('Joker: Hilfe'));
  await chrome.until('document.querySelectorAll(".option:disabled").length === 2');
  assert.ok(!(await chrome.evaluate(`Boolean(${button('Joker: Hilfe')})`)), 'Joker nur einmal');
  const wrong = await chrome.evaluate(`[...document.querySelectorAll('.option:enabled')].map((o) => o.textContent.trim()).find((t) => t !== ${JSON.stringify(choice.answers.find((a) => a.correct).text)})`);
  assert.ok(wrong, 'eine falsche Antwort bleibt übrig');
  await chrome.tap(`[...document.querySelectorAll('.option:enabled')].find((o) => o.textContent.trim() === ${JSON.stringify(wrong)})`);
  await chrome.tap(button('Prüfen'));
  await chrome.until('document.querySelectorAll(".fails .used").length === 1');

  const math = await only('math', { maxTries: 2 });
  for (const attempt of [1, 2]) {
    for (const key of ['9', '9', '9', '9']) await chrome.send('Input.dispatchKeyEvent', { type: 'keyDown', key, text: key });
    await chrome.until('document.querySelector(".result").textContent === "9999"');
    await chrome.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter' });
    await chrome.until(`JSON.parse(localStorage.getItem('teamquiz-game')).turns[0].fails === ${attempt}`);
  }
  await chrome.until('document.querySelector(".card.done.missed")');
  assert.equal(await chrome.evaluate('document.querySelector(".result").textContent'), math.answer, 'zeigt die Lösung');
  assert.equal((await turn()).points, 0);

  await only('sort', { seconds: 1 });
  await chrome.until('document.querySelector(".card.done.missed")', 4000);
  assert.ok(await chrome.evaluate('document.querySelector(".outcome").textContent.includes("Die Zeit ist um")'));

  // A wrong mark disappears after the check, right ones stay; the joker completes them.
  const spot = await only('spot', {});
  const picture = 'document.querySelector(".spot-picture")';
  const [first, ...others] = spotsOf(spot);
  await chrome.tapIn(picture, 0.5, 0.985);
  await chrome.tapIn(picture, 0.5, 0.985);
  assert.equal(await chrome.evaluate('document.querySelectorAll(".spot-picture:first-child circle").length'), 0, 'zweites Tippen entfernt');
  await chrome.tapIn(picture, 0.5, 0.985);
  for (const s of others) await chrome.tapIn(picture, s.x / SCENE_WIDTH, s.y / SCENE_HEIGHT);
  await chrome.tap(button('Prüfen'));
  await chrome.until(`document.querySelectorAll(".spot-picture:first-child circle").length === ${others.length}`);
  assert.ok(await chrome.evaluate(`document.querySelector(".message.miss").textContent.includes("${others.length} von ${spot.count}")`));
  await chrome.tapIn(picture, first.x / SCENE_WIDTH, first.y / SCENE_HEIGHT);
  await chrome.tap(button('Prüfen'));
  await chrome.until('document.querySelector(".card.done.solved")');

  const hidden = await only('wordsearch', {});
  await chrome.tap(button('Joker: Hilfe'));
  await chrome.until(`document.querySelectorAll(".word-list .found").length === ${Math.floor(hidden.words.length / 2)}`);
  await solve(chrome, hidden);
  await chrome.until('document.querySelector(".card.done.solved")');
  assert.ok((await turn()).helped, 'Joker bleibt verbucht');

  // Importing into an existing quiz: add keeps, replace drops.
  await preload();
  await chrome.goto(`${BASE}?import#/verwaltung/daten`);
  const extra = join(scratch, 'extra.json');
  writeFileSync(extra, JSON.stringify({ questions: [{ ...questions[0], id: 'extra' }, questions[1]] }));
  for (const [choiceLabel, count] of [['Hinzufügen', questions.length + 1], ['Ersetzen', 2]]) {
    await chrome.chooseFile('document.querySelector("input[type=file]")', extra);
    await chrome.tap(`[...document.querySelectorAll('dialog[open] button')].find((b) => b.textContent === '${choiceLabel}')`);
    await chrome.until('!document.querySelector("dialog[open]")');
    assert.equal((await stored('teamquiz-doc')).questions.length, count, choiceLabel);
  }
  writeFileSync(extra, '{ kaputt');
  await chrome.chooseFile('document.querySelector("input[type=file]")', extra);
  await chrome.until('document.querySelector(".import-error")?.textContent === "Das ist keine gültige JSON-Datei."');
  console.log('✓ Regeln: Hilfe-Joker, Versuchslimit, Zeitlimit, Tastatur, Fehlerbild, Suchsel, Import mit Hinzufügen und Ersetzen');
}

/** The joint game: fall for one lie, then for both, solve the rest, with a reload in between. */
async function checkTruth() {
  await preload();
  await chrome.goto(`${BASE}?truth#/`);
  await shot('truth-start');
  await chrome.tap(button('Zwei Lügen'));
  const rounds = Math.min(10, trios.length);
  const pick = async (text) => {
    await chrome.tap(`[...document.querySelectorAll('.statements .option')].find((o) => o.children[1].textContent === ${JSON.stringify(text)})`);
    await chrome.tap(button('Das ist wahr!'));
  };
  for (let i = 0; i < rounds; i += 1) {
    const { run } = await stored('teamquiz-truth');
    assert.equal(run.index, i);
    const trio = trios.find((t) => t.id === run.rounds[i].trioId);
    const { x } = await overflow();
    assert.ok(x <= 0, `Wahrheit läuft seitlich über (${x}px)`);
    await settle(350);
    if (i < 2) await pick(trio.lies[0]);
    if (i === 0) {
      await settle(400);
      await shot('truth-lie');
      const order = () => chrome.evaluate('[...document.querySelectorAll(".statements .option")].map((o) => o.children[1].textContent).join()');
      const before = await order();
      await chrome.send('Page.reload');
      await chrome.until('document.querySelectorAll(".option.lie").length === 1');
      assert.equal(await order(), before, 'gleiche Reihenfolge nach dem Neuladen');
    }
    if (i === 1) await pick(trio.lies[1]);
    else await pick(trio.truth);
    await chrome.until(`document.querySelector(".card.done.${i === 1 ? 'missed' : 'solved'}")`);
    if (i < 3) { await settle(1500); await shot(`truth-done-${i}`); }
    await chrome.tap(i === rounds - 1 ? button('Zum Ergebnis') : button('Weiter'));
  }
  await chrome.until('document.querySelector(".truth-result")');
  await settle(1500);
  await shot('truth-result');
  assert.equal((await stored('teamquiz-truth')).best, 40 + (rounds - 2) * 100);

  await chrome.goto(`${BASE}?trios#/verwaltung/wahrheit`);
  await chrome.until(`document.querySelectorAll(".trio").length === ${trios.length}`);
  await shot('truth-admin');
  await chrome.tap(button('Neue Runde'));
  await chrome.until('document.querySelector(".trio .bad").textContent.includes("Es fehlt ein Satz")');
  for (const [i, text] of ['wahr', 'falsch', 'auch falsch'].entries()) {
    await chrome.evaluate(`document.querySelectorAll('.trio')[0].querySelectorAll('input')[${i}].focus()`);
    await chrome.send('Input.insertText', { text });
  }
  await chrome.until('!document.querySelector(".trio .bad")');
  const [added] = (await stored('teamquiz-doc')).trios;
  assert.deepEqual([added.truth, added.lies], ['wahr', ['falsch', 'auch falsch']]);
  console.log(`✓ Zwei Lügen, eine Wahrheit: ${rounds} Runden gespielt, neu geladen, Rekord gespeichert, Runde angelegt`);
}

async function checkOffline() {
  await chrome.goto(`${BASE}?sw#/`);
  await chrome.evaluate('navigator.serviceWorker.ready.then(() => true)');
  await chrome.until('navigator.serviceWorker.controller');
  await chrome.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await chrome.goto(`${BASE}#/`);
  await chrome.until('document.querySelector(".court") && document.fonts.check("20px Fredoka")');
  await chrome.goto(`${pathToFileURL(resolve('dist/teamquiz-offline.html'))}#/`);
  await importSet();
  await chrome.tap(button('Los!'));
  await chrome.tap(button('Frage zeigen'));
  await chrome.until('document.querySelector(".prompt")');
  assert.equal(await chrome.evaluate('document.fonts.load("20px Fredoka").then((f) => f.length)'), 1);
  await chrome.send('Page.reload');
  await chrome.until('document.querySelector(".announcement")');
  await chrome.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  console.log('✓ Offline: Service Worker und Einzeldatei (file://) laufen ohne Netz');
}

return { playAll, checkTruth, checkRules, checkAdmin, checkPin, checkOffline };
}

const PARTS = {
  tablet: { view: [1024, 768, { touch: true }], run: (p) => p.playAll('tablet') },
  hochkant: { view: [800, 1280, { touch: true }], run: (p) => p.playAll('hochkant') },
  pc: { view: [1440, 900], run: (p) => p.playAll('pc') },
  wahrheit: { view: [1024, 768, { touch: true }], run: (p) => p.checkTruth() },
  regeln: { view: [1440, 900], run: (p) => p.checkRules() },
  verwaltung: { view: [1440, 900], run: (p) => p.checkAdmin() },
  pin: { view: [1024, 768], run: (p) => p.checkPin() },
  offline: { view: [1440, 900], run: (p) => p.checkOffline() },
};

const chosen = process.env.PARTS?.split(',') ?? Object.keys(PARTS);
const results = await Promise.allSettled(chosen.map(async (name, i) => {
  const { view, run } = PARTS[name];
  const chrome = await Chrome.launch(BASE, 9340 + i);
  try {
    await chrome.view(...view);
    await run(part(chrome));
    assert.deepEqual(chrome.errors, [], `${name}: Fehler in der Konsole`);
  } finally {
    await chrome.close();
  }
}));
for (const { reason } of results.filter((r) => r.status === 'rejected')) {
  console.error(`✗ ${reason.message}`);
  process.exitCode = 1;
}
// Pictures of failures stay for a look.
if (!process.exitCode) rmSync(scratch, { recursive: true, force: true });
