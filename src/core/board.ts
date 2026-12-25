/**
 * One board for every drag-and-drop type (Architecture.md, A7): items lie in
 * a pool and are moved onto zones. The types differ only in what counts as an
 * item and a zone — moving, swapping and checking exist exactly once.
 */
import type { BoardQuestion, Placement, Question } from './types.ts';

export interface BoardItem { id: string; label: string; }

export interface BoardZone {
  id: string;
  label: string;
  /** Labels that belong here; also the number of items the zone needs. */
  accepts: string[];
  /** true: takes one item, a second one swaps. false: takes any number. */
  single: boolean;
}

export interface Board { items: BoardItem[]; zones: BoardZone[]; }

const BOARD_TYPES = new Set(['match', 'sort', 'order', 'cloze', 'word', 'puzzle']);

export function isBoardQuestion(question: Question): question is BoardQuestion {
  return BOARD_TYPES.has(question.type);
}

export type ClozePart = { text: string } | { gap: number; word: string };

/** Splits "Der [Hund] bellt." into text and gaps. */
export function parseCloze(text: string): ClozePart[] {
  const parts: ClozePart[] = [];
  let gap = 0;
  let last = 0;
  for (const match of text.matchAll(/\[([^[\]]+)\]/g)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ gap, word: match[1].trim() });
    gap += 1;
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

export function gapWords(text: string): string[] {
  return parseCloze(text).flatMap((part) => ('gap' in part ? [part.word] : []));
}

/** Items come in solution order; shuffling is up to the caller. */
export function boardOf(question: BoardQuestion): Board {
  switch (question.type) {
    case 'match':
      return oneToOne(question.pairs.map((p) => p.right), question.pairs.map((p) => p.left));
    case 'order':
      return oneToOne(question.items, question.items.map((_, i) => String(i + 1)));
    case 'word':
      return oneToOne([...question.word.toLocaleUpperCase('de')], []);
    case 'puzzle':
      return oneToOne(Array.from({ length: question.size ** 2 }, (_, i) => String(i)), []);
    case 'cloze': {
      const words = gapWords(question.text);
      const board = oneToOne(words, []);
      question.extras.forEach((label, i) => board.items.push({ id: `x${i}`, label }));
      return board;
    }
    case 'sort':
      return {
        items: question.groups.flatMap((g, z) => g.items.map((label, i) => ({ id: `i${z}-${i}`, label }))),
        zones: question.groups.map((g, z) => ({ id: `z${z}`, label: g.name, accepts: g.items, single: false })),
      };
  }
}

function oneToOne(labels: string[], zoneLabels: string[]): Board {
  return {
    items: labels.map((label, i) => ({ id: `i${i}`, label })),
    zones: labels.map((label, i) => ({ id: `z${i}`, label: zoneLabels[i] ?? '', accepts: [label], single: true })),
  };
}

/**
 * Moves an item to a zone, or back to the pool with `null`. If a single zone
 * is taken, the occupant moves to where the new item came from.
 */
export function place(board: Board, placement: Placement, itemId: string, zoneId: string | null): Placement {
  const next = { ...placement };
  const from = next[itemId];
  delete next[itemId];
  if (zoneId === null) return next;
  const zone = board.zones.find((z) => z.id === zoneId);
  if (!zone) return placement;
  if (zone.single) {
    const occupant = Object.keys(next).find((id) => next[id] === zoneId);
    if (occupant) {
      if (from) next[occupant] = from;
      else delete next[occupant];
    }
  }
  next[itemId] = zoneId;
  return next;
}

export function firstFreeZone(board: Board, placement: Placement): string | null {
  const taken = new Set(Object.values(placement));
  return board.zones.find((z) => !taken.has(z.id))?.id ?? null;
}

/** Complete means: as many items placed as the solution has. */
export function isBoardComplete(board: Board, placement: Placement): boolean {
  const needed = board.zones.reduce((sum, z) => sum + z.accepts.length, 0);
  if (Object.keys(placement).length !== needed) return false;
  const taken = new Set(Object.values(placement));
  return board.zones.every((z) => !z.single || taken.has(z.id));
}

/**
 * Compares labels, not ids: the two N in "TANNE" are interchangeable.
 */
export function boardHits(board: Board, placement: Placement): { hits: number; total: number } {
  let hits = 0;
  let total = 0;
  for (const zone of board.zones) {
    const open = [...zone.accepts];
    total += open.length;
    for (const item of board.items) {
      if (placement[item.id] !== zone.id) continue;
      const at = open.indexOf(item.label);
      if (at < 0) continue;
      open.splice(at, 1);
      hits += 1;
    }
  }
  return { hits, total };
}

export function solvedPlacement(board: Board): Placement {
  const placement: Placement = {};
  for (const zone of board.zones) {
    for (const label of zone.accepts) {
      const item = board.items.find((i) => i.label === label && !(i.id in placement));
      if (item) placement[item.id] = zone.id;
    }
  }
  return placement;
}
