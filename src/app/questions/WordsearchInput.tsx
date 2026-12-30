/**
 * Letter grid: drag across a word, or tap its first and its last letter.
 * Pointer Events as in useDrag.ts, but here a line is drawn, nothing is moved.
 */
import { useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';

import type { Point, WordsearchQuestion } from '../../core/types.ts';
import { gridOf, snapLine, wordBetween, wordsOf } from '../../core/wordsearch.ts';

interface Props {
  question: WordsearchQuestion;
  found: string[];
  onChange: (found: string[]) => void;
  seed: number;
  disabled: boolean;
}

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

export default function WordsearchInput({ question, found, onChange, seed, disabled }: Props) {
  const grid = useMemo(() => gridOf(question, seed), [question, seed]);
  const { size } = grid;
  const box = useRef<HTMLDivElement>(null);
  /** First letter of a selection made by tapping. */
  const [anchor, setAnchor] = useState<Point | null>(null);
  const [line, setLine] = useState<{ from: Point; to: Point } | null>(null);

  const cellAt = (event: PointerEvent): Point => {
    const r = box.current!.getBoundingClientRect();
    const index = (at: number, length: number) => Math.min(size - 1, Math.max(0, Math.floor((at / length) * size)));
    return { x: index(event.clientX - r.left, r.width), y: index(event.clientY - r.top, r.height) };
  };
  /** true if the line hits a hidden word. */
  const attempt = (from: Point, to: Point): boolean => {
    const word = wordBetween(grid, from, to);
    if (word && !found.includes(word)) onChange([...found, word]);
    return word !== null;
  };

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const cell = cellAt(event);
    setLine({ from: cell, to: cell });
  };
  const move = (event: PointerEvent) => {
    if (line) setLine({ from: line.from, to: snapLine(line.from, cellAt(event), size) });
  };
  const up = (event: PointerEvent) => {
    if (!line) return;
    setLine(null);
    const { from } = line;
    // Not `line.to`: after a quick swipe the last move is not rendered yet.
    const to = snapLine(from, cellAt(event), size);
    if (!same(from, to)) {
      setAnchor(null);
      attempt(from, to);
    } else if (anchor && (same(anchor, to) || attempt(anchor, to))) setAnchor(null);
    else setAnchor(to);
  };

  const stroke = (from: Point, to: Point, className: string, key?: string) => (
    <line key={key} className={className} x1={from.x + 0.5} y1={from.y + 0.5} x2={to.x + 0.5} y2={to.y + 0.5} />
  );

  return (
    <div className="wordsearch">
      <div
        ref={box} className="letters" style={{ '--size': size } as React.CSSProperties}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setLine(null)}
      >
        <svg viewBox={`0 0 ${size} ${size}`} aria-hidden>
          {grid.places.filter((p) => found.includes(p.word)).map((p) => stroke(p.from, p.to, 'hit', p.word))}
          {line && stroke(line.from, line.to, 'trace')}
          {!line && anchor && stroke(anchor, anchor, 'trace')}
        </svg>
        {grid.letters.map((letter, i) => <span key={i}>{letter}</span>)}
      </div>
      <ul className="word-list" aria-label="Gesuchte Wörter">
        {wordsOf(question).map((word) => (
          <li key={word} className={found.includes(word) ? 'found' : ''}>
            {question.hard && !found.includes(word) ? <>{word[0]}{' _'.repeat(word.length - 1)}</> : word}
          </li>
        ))}
      </ul>
      {!disabled && <p className="type-note">Zieht über das Wort oder tippt auf den ersten und den letzten Buchstaben.</p>}
    </div>
  );
}
