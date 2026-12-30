/**
 * Renews the pictures of the README. They show the demo questions of the
 * tests, never a private question set. Needs a running server:
 *
 *   npm run build && npm run preview
 *   npm run screenshots
 */
import { mkdirSync } from 'node:fs';

import { confirmsItself } from '../src/core/check.ts';
import { demoDoc } from '../test/fixture.ts';
import { Chrome, sleep, solve } from './chrome.mjs';

const BASE = process.env.QUIZ_URL ?? 'http://localhost:3000/';
const OUT = 'docs/bilder';
const demo = demoDoc();
const button = (text) => `[...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(${JSON.stringify(text)}))`;

mkdirSync(OUT, { recursive: true });
const chrome = await Chrome.launch(BASE);
let visit = 0;
const open = async (route, doc, progress = null) => {
  visit += 1;
  await chrome.evaluate(`localStorage.clear(); localStorage.setItem('teamquiz-doc', ${JSON.stringify(JSON.stringify(doc))}); localStorage.setItem('teamquiz-progress', ${JSON.stringify(JSON.stringify(progress))})`);
  await chrome.goto(`${BASE}?${visit}#${route}`);
};
const shot = async (name) => {
  await chrome.evaluate('document.getAnimations().forEach((a) => a.finish())');
  await sleep(100);
  await chrome.shot(`${OUT}/${name}.png`);
  console.log(`  ${OUT}/${name}.png`);
};
const play = async (type) => {
  await open('/', { ...demo, questions: demo.questions.filter((q) => q.type === type) });
  await chrome.tap(button('Los!'));
  const { turns } = await chrome.evaluate('JSON.parse(localStorage.getItem("teamquiz-game"))');
  await chrome.tap(button('Frage zeigen'));
  return demo.questions.find((q) => q.id === turns[0].questionId);
};

try {
  await chrome.view(1180, 820, { touch: true });
  await open('/', demo, {
    orange: { xp: 1900, games: 4, wins: 2, badges: { start: 1, puzzle: 2, grit: 1, gold: 1 } },
    teal: { xp: 2300, games: 4, wins: 1, badges: { start: 2, puzzle: 1, streak: 1 } },
    purple: { xp: 2700, games: 4, wins: 1, badges: { start: 1, eagle: 1, streak: 2 } },
  });
  await shot('01-start');
  await solve(chrome, await play('match'), { hold: () => shot('02-zuordnen') });
  await solve(chrome, await play('puzzle'), { hold: () => shot('03-puzzle') });

  await open('/', { ...demo, settings: { perTeam: 5 } });
  await chrome.tap(button('Los!'));
  const { turns } = await chrome.evaluate('JSON.parse(localStorage.getItem("teamquiz-game"))');
  for (const [i, turn] of turns.entries()) {
    const question = demo.questions.find((q) => q.id === turn.questionId);
    if (i === 0) await shot('04-ansage');
    await chrome.tap(button('Frage zeigen'));
    if (i === 3) await chrome.tap(button('Auflösen'));
    else {
      await solve(chrome, question);
      if (!confirmsItself(question)) await chrome.tap(button('Prüfen'));
    }
    await chrome.tap(button(i === turns.length - 1 ? 'Zum Ergebnis' : 'Weiter'));
  }
  await chrome.until('document.querySelector(".podium")');
  await shot('05-ergebnis');

  await solve(chrome, await play('spot'), { hold: () => shot('08-fehlerbild') });
  await solve(chrome, await play('wordsearch'), { hold: () => shot('09-suchsel') });
  await open('/', demo);
  await chrome.tap(button('Zwei Lügen'));
  const { run } = await chrome.evaluate('JSON.parse(localStorage.getItem("teamquiz-truth"))');
  const trio = demo.trios.find((t) => t.id === run.rounds[0].trioId);
  await chrome.tap(`[...document.querySelectorAll('.option')].find((o) => o.children[1].textContent === ${JSON.stringify(trio.lies[0])})`);
  await chrome.tap(button('Das ist wahr!'));
  await chrome.until('document.querySelector(".option.lie")');
  await shot('10-wahrheit');

  await chrome.view(1280, 860);
  await open('/verwaltung', demo);
  await shot('06-verwaltung');
  await open('/verwaltung/frage/demo-orange-0-6', demo);
  await shot('07-editor');
} finally {
  await chrome.close();
}
