/**
 * Minimal driver for the installed Chrome over the DevTools protocol — no
 * browser dependency in the project (Architecture.md, A12). Input goes through
 * real mouse and touch events: `dispatchEvent` would bypass exactly the bugs
 * that drag and drop can have.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { SCENE_HEIGHT, SCENE_WIDTH, spotsOf } from '../src/core/scenes.ts';
import { lineOf } from '../src/core/wordsearch.ts';

const BROWSERS = ['google-chrome', 'chromium', 'chromium-browser', 'google-chrome-stable'];

export const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

export class Chrome {
  #id = 0;
  #waiting = new Map();
  touch = false;
  /** Console errors and uncaught exceptions of the page. */
  errors = [];

  static async launch(url, port = 9333) {
    const chrome = new Chrome();
    chrome.profile = mkdtempSync(join(tmpdir(), 'teamquiz-chrome-'));
    for (const binary of BROWSERS) {
      const child = spawn(binary, [
        '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${chrome.profile}`,
        '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', '--mute-audio', 'about:blank',
      ], { stdio: 'ignore' });
      const started = await new Promise((resolve) => {
        child.once('error', () => resolve(false));
        setTimeout(() => resolve(true), 300);
      });
      if (started) { chrome.process = child; break; }
    }
    if (!chrome.process) throw new Error(`Kein Chrome gefunden (${BROWSERS.join(', ')}).`);

    let target;
    for (let i = 0; !target; i += 1) {
      try {
        target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
      } catch (err) {
        if (i > 40) throw err;
        await sleep(150);
      }
    }
    chrome.ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { chrome.ws.onopen = resolve; chrome.ws.onerror = reject; });
    chrome.ws.onmessage = (event) => chrome.#receive(JSON.parse(event.data));
    for (const domain of ['Page', 'Runtime', 'Network']) await chrome.send(`${domain}.enable`);
    await chrome.goto(url);
    return chrome;
  }

  #receive(message) {
    if (message.method === 'Runtime.exceptionThrown') this.errors.push(message.params.exceptionDetails.exception?.description ?? 'exception');
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      this.errors.push(message.params.args.map((a) => a.value ?? a.description).join(' '));
    }
    // confirm() would block the page
    if (message.method === 'Page.javascriptDialogOpening') this.send('Page.handleJavaScriptDialog', { accept: true });
    const waiter = this.#waiting.get(message.id);
    if (!waiter) return;
    this.#waiting.delete(message.id);
    if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
    else waiter.resolve(message.result);
  }

  send(method, params = {}) {
    this.#id += 1;
    const id = this.#id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => { this.#waiting.set(id, { resolve, reject }); });
  }

  async evaluate(expression) {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? 'Fehler im Seitenkontext');
    return result.value;
  }

  async goto(url) {
    await this.send('Page.navigate', { url });
    await this.until('document.readyState === "complete" && document.querySelector("#root")?.childElementCount > 0');
  }

  async until(expression, ms = 5000) {
    const end = Date.now() + ms;
    for (;;) {
      if (await this.evaluate(`Boolean(${expression})`).catch(() => false)) return;
      if (Date.now() > end) throw new Error(`Zeit abgelaufen: ${expression}`);
      await sleep(30);
    }
  }

  async view(width, height, { touch = false, scale = 1 } = {}) {
    this.touch = touch;
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: touch });
    await this.send('Emulation.setTouchEmulationEnabled', { enabled: touch, maxTouchPoints: touch ? 5 : 1 });
  }

  /** Center of the element that `expression` yields, scrolled into view. */
  async #center(expression) {
    const at = await this.evaluate(`(() => {
      const el = ${expression};
      if (!el) return null;
      let r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); r = el.getBoundingClientRect(); }
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    })()`);
    if (!at) throw new Error(`Element fehlt: ${expression}`);
    return at;
  }

  async #pointer(kind, { x, y }) {
    if (this.touch) {
      const type = { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[kind];
      await this.send('Input.dispatchTouchEvent', { type, touchPoints: kind === 'up' ? [] : [{ x, y }] });
    } else {
      const type = { down: 'mousePressed', move: 'mouseMoved', up: 'mouseReleased' }[kind];
      await this.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: kind === 'up' ? 0 : 1, clickCount: kind === 'move' ? 0 : 1 });
    }
  }

  /** Waits for the element: navigation may still be rendering. */
  async tap(expression) {
    await this.until(expression);
    const at = await this.#center(expression);
    await this.#pointer('down', at);
    await this.#pointer('up', at);
    await sleep(20);
  }

  /** Taps inside an element; `x` and `y` are shares of its size. */
  async tapIn(expression, x, y) {
    await this.until(expression);
    await this.#center(expression);
    const at = await this.evaluate(`(() => { const r = (${expression}).getBoundingClientRect(); return { x: r.x + r.width * ${x}, y: r.y + r.height * ${y} }; })()`);
    await this.#pointer('down', at);
    await this.#pointer('up', at);
    await sleep(20);
  }

  /** `hold` runs while the item hangs in the air, e.g. for a picture. */
  async drag(fromExpression, toExpression, hold) {
    // Scroll first: measuring afterwards keeps both points valid.
    await this.#center(toExpression);
    const from = await this.#center(fromExpression);
    const to = await this.evaluate(`(() => { const r = (${toExpression}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await this.#pointer('down', from);
    for (const share of [0.15, 0.6, 1]) {
      await this.#pointer('move', { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share });
    }
    await hold?.();
    await this.#pointer('up', to);
    // Emulated touch swallows the first tap after a drag, even on an empty
    // page without this app. A tap on nothing takes the hit.
    if (this.touch) {
      await this.#pointer('down', { x: 2, y: 2 });
      await this.#pointer('up', { x: 2, y: 2 });
    }
    await sleep(20);
  }

  async chooseFile(expression, path) {
    const { result } = await this.send('Runtime.evaluate', { expression });
    await this.send('DOM.setFileInputFiles', { files: [path], objectId: result.objectId });
  }

  async shot(path) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(path, Buffer.from(data, 'base64'));
  }

  async close() {
    this.ws.close();
    this.process.kill();
    await sleep(300);
    try { rmSync(this.profile, { recursive: true, force: true }); } catch { /* Chrome still tidies up */ }
  }
}

/**
 * Answers the question on screen with its solution — by hand, like a player.
 * `question` is the entry from the imported set.
 */
export async function solve(chrome, question, { hold } = {}) {
  const byText = (scope, text) => `[...document.querySelectorAll(${JSON.stringify(scope)})].find((e) => e.textContent.trim() === ${JSON.stringify(text)})`;
  const toZone = (label, zone) => chrome.drag(byText('.pool .token', label), `document.querySelector('[data-drop="z${zone}"]')`, zone === 0 ? hold : undefined);
  switch (question.type) {
    case 'choice':
      for (const a of question.answers.filter((x) => x.correct)) await chrome.tap(byText('.option', a.text));
      break;
    case 'truefalse': await chrome.tap(byText('.verdict', question.correct ? 'Stimmt' : 'Stimmt nicht')); break;
    case 'math':
      for (const key of question.answer) await chrome.tap(byText('.keypad button', key === '-' ? '−' : key));
      break;
    case 'estimate': {
      // Touch the track where the solution is.
      const share = (question.answer - question.min) / (question.max - question.min);
      const width = await chrome.evaluate('document.querySelector(".slider input").getBoundingClientRect().width');
      await chrome.tapIn('document.querySelector(".slider input")', (24 + (width - 48) * share) / width, 0.5);
      break;
    }
    case 'spot':
      // Both pictures take marks.
      for (const [i, spot] of spotsOf(question).entries()) {
        await chrome.tapIn(`document.querySelectorAll('.spot-picture')[${i % 2}]`, spot.x / SCENE_WIDTH, spot.y / SCENE_HEIGHT);
      }
      await hold?.();
      break;
    case 'wordsearch': {
      const letters = await chrome.evaluate('[...document.querySelectorAll(".letters span")].map((s) => s.textContent)');
      const size = Math.sqrt(letters.length);
      const cell = ({ x, y }) => `document.querySelectorAll('.letters span')[${y * size + x}]`;
      for (const [i, { from, to }] of findWords(question.words, letters, size).entries()) {
        // Alternate between the two ways to mark a word.
        if (i % 2 === 0) await chrome.drag(cell(from), cell(to), i === 2 ? hold : undefined);
        else { await chrome.tap(cell(from)); await chrome.tap(cell(to)); }
      }
      break;
    }
    case 'match': for (const [i, p] of question.pairs.entries()) await toZone(p.right, i); break;
    case 'order': for (const [i, item] of question.items.entries()) await toZone(item, i); break;
    case 'cloze': for (const [i, m] of [...question.text.matchAll(/\[([^\]]+)\]/g)].entries()) await toZone(m[1], i); break;
    case 'sort': for (const [z, g] of question.groups.entries()) for (const item of g.items) await toZone(item, z); break;
    case 'word': for (const letter of question.word) await chrome.tap(byText('.pool .token', letter)); break;
    case 'puzzle':
      for (let i = 0; i < question.size ** 2; i += 1) {
        const at = (n) => (n / (question.size - 1)) * 100;
        const piece = `[...document.querySelectorAll('.pool .token')].find((t) => { const [x, y] = t.firstChild.style.backgroundPosition.split(' ').map(parseFloat); return Math.abs(x - ${at(i % question.size)}) < 0.1 && Math.abs(y - ${at(Math.floor(i / question.size))}) < 0.1; })`;
        await chrome.drag(piece, `document.querySelector('[data-drop="z${i}"]')`, i === 0 ? hold : undefined);
      }
      break;
    default: throw new Error(question.type);
  }
}

function findWords(words, letters, size) {
  const cells = letters.map((_, i) => ({ x: i % size, y: Math.floor(i / size) }));
  return words.map((raw) => {
    const word = raw.toLocaleUpperCase('de');
    for (const from of cells) {
      for (const to of cells) {
        const line = lineOf(from, to);
        if (line?.length === word.length && line.every((p, i) => letters[p.y * size + p.x] === word[i])) return { from, to };
      }
    }
    throw new Error(`${word} steht nicht im Gitter`);
  });
}
