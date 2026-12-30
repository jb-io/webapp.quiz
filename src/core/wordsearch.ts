/** Letter grid with hidden words. Same words and seed give the same grid. */
import { createRng, shuffle } from './random.ts';
import type { Rng } from './random.ts';
import type { Point, WordsearchQuestion } from './types.ts';

export interface Place { word: string; from: Point; to: Point; }

export interface LetterGrid {
  size: number;
  /** Row by row. */
  letters: string[];
  places: Place[];
}

const EASY: [number, number][] = [[1, 0], [0, 1]];
const HARD: [number, number][] = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
/** Without rare letters: they stand out and never look like part of a word. */
const FILLER = 'AABDEEEFGHIIKLMNNOPRRSSTTUUW';
const MIN_SIZE = 8;
const TRIES_PER_SIZE = 30;

export function wordsOf(question: WordsearchQuestion): string[] {
  return question.words.map((w) => w.trim().toLocaleUpperCase('de'));
}

export function gridOf(question: WordsearchQuestion, seed: number): LetterGrid {
  const words = wordsOf(question);
  const letters = words.join('').length;
  const start = Math.max(MIN_SIZE, Math.ceil(Math.sqrt(letters * 1.8)), ...words.map((w) => w.length));
  const rng = createRng(seed);
  // Grows until everything fits, which it does at some point.
  for (let attempt = 0; ; attempt += 1) {
    const grid = tryLayout(words, start + Math.floor(attempt / TRIES_PER_SIZE), question.hard ? HARD : EASY, rng);
    if (grid) return grid;
  }
}

function tryLayout(words: string[], size: number, directions: [number, number][], rng: Rng): LetterGrid | null {
  const letters: string[] = Array(size * size).fill('');
  const places: Place[] = [];
  // Long words first: they find room only while the grid is empty.
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    const place = findRoom(word, letters, size, directions, rng);
    if (!place) return null;
    lineOf(place.from, place.to)!.forEach((p, i) => { letters[p.y * size + p.x] = word[i]; });
    places.push(place);
  }
  return { size, letters: letters.map((l) => l || FILLER[Math.floor(rng() * FILLER.length)]), places };
}

function findRoom(word: string, letters: string[], size: number, directions: [number, number][], rng: Rng): Place | null {
  const reach = word.length - 1;
  const inside = (n: number) => n >= 0 && n < size;
  for (const [dx, dy] of shuffle(directions, rng)) {
    for (const cell of shuffle(letters.map((_, i) => i), rng)) {
      const from = { x: cell % size, y: Math.floor(cell / size) };
      const to = { x: from.x + dx * reach, y: from.y + dy * reach };
      if (!inside(to.x) || !inside(to.y)) continue;
      const fits = lineOf(from, to)!.every((p, i) => ['', word[i]].includes(letters[p.y * size + p.x]));
      if (fits) return { word, from, to };
    }
  }
  return null;
}

/** All cells between two ends; null if they are not in one of the eight directions. */
export function lineOf(from: Point, to: Point): Point[] | null {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy)) return null;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  return Array.from({ length: steps + 1 }, (_, i) => ({ x: from.x + Math.sign(dx) * i, y: from.y + Math.sign(dy) * i }));
}

/** The hidden word between two ends, no matter from which side it was marked. */
export function wordBetween(grid: LetterGrid, from: Point, to: Point): string | null {
  const read = lineOf(from, to)?.map((p) => grid.letters[p.y * grid.size + p.x]);
  if (!read) return null;
  const words = [read.join(''), read.reverse().join('')];
  return grid.places.find((p) => words.includes(p.word))?.word ?? null;
}

/** Bends a selection to the nearest of the eight directions: fingers are not exact. */
export function snapLine(from: Point, to: Point, size: number): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
  const [sx, sy] = [Math.round(Math.cos(angle)), Math.round(Math.sin(angle))];
  const room = (at: number, step: number) => (step === 0 ? Infinity : step > 0 ? size - 1 - at : at);
  const steps = Math.min(Math.max(Math.abs(dx), Math.abs(dy)), room(from.x, sx), room(from.y, sy));
  return { x: from.x + sx * steps, y: from.y + sy * steps };
}
