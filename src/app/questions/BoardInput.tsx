/** View for all drag-and-drop types: one board (core/board.ts), six layouts. */
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { boardOf, firstFreeZone, parseCloze, place } from '../../core/board.ts';
import type { BoardZone } from '../../core/board.ts';
import { createRng, shuffleAway } from '../../core/random.ts';
import type { BoardQuestion, Placement } from '../../core/types.ts';
import { pictureUrl } from './motifs.ts';
import { useDrag } from './useDrag.ts';

const POOL = 'pool';

interface Props {
  question: BoardQuestion;
  placement: Placement;
  onChange: (placement: Placement) => void;
  seed: number;
  disabled: boolean;
  mark: 'none' | 'right';
}

export default function BoardInput({ question, placement, onChange, seed, disabled, mark }: Props) {
  const board = useMemo(() => boardOf(question), [question]);
  const items = useMemo(() => shuffleAway(board.items, createRng(seed), (i) => i.label), [board, seed]);
  const labels = useMemo(() => new Map(board.items.map((i) => [i.id, i.label])), [board]);
  const [selected, setSelected] = useState<string | null>(null);

  const moveTo = (item: string, zone: string | null) => {
    setSelected(null);
    onChange(place(board, placement, item, zone === POOL ? null : zone));
  };
  // Dropped outside: an item from the pool stays there, a placed one stays put.
  const { drag, start, wasDragged } = useDrag({ onDrop: (item, zone) => { if (zone) moveTo(item, zone); } });

  const tapItem = (id: string) => {
    if (wasDragged()) return;
    // Spelling is quicker without choosing a slot for every letter.
    if (question.type === 'word') {
      moveTo(id, placement[id] ? null : firstFreeZone(board, placement));
      return;
    }
    if (selected && selected !== id && placement[id]) moveTo(selected, placement[id]);
    else setSelected(selected === id ? null : id);
  };
  const tapZone = (zone: string) => {
    if (selected && !wasDragged()) moveTo(selected, zone);
  };

  const face = (id: string): ReactNode => {
    const label = labels.get(id) ?? '';
    return question.type === 'puzzle' ? <Piece picture={question.picture} size={question.size} index={Number(label)} /> : label;
  };

  const token = (id: string) => (
    <button
      key={id}
      type="button"
      className={`token ${selected === id ? 'selected' : ''} ${drag?.id === id ? 'ghosted' : ''}`}
      disabled={disabled}
      aria-pressed={selected === id}
      aria-label={question.type === 'puzzle' ? `Puzzleteil ${items.findIndex((i) => i.id === id) + 1}` : undefined}
      onPointerDown={(e) => start(e, id)}
      onClick={(e) => { e.stopPropagation(); tapItem(id); }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {face(id)}
    </button>
  );

  const zoneBox = (zone: BoardZone, className = '') => {
    const inside = items.filter((i) => placement[i.id] === zone.id);
    return (
      <span
        key={zone.id}
        className={`zone ${className} ${zone.single ? 'single' : 'many'} ${inside.length > 0 ? 'filled' : ''} ${drag?.over === zone.id ? 'over' : ''}`}
        data-drop={zone.id}
        onClick={() => tapZone(zone.id)}
      >
        {inside.map((i) => token(i.id))}
      </span>
    );
  };

  const waiting = items.filter((i) => !placement[i.id]);
  const pool = !disabled && (
    <div
      className={`pool ${drag?.over === POOL ? 'over' : ''} ${selected && placement[selected] ? 'inviting' : ''}`}
      data-drop={POOL}
      style={question.type === 'puzzle' ? { gridTemplateColumns: `repeat(${question.size}, 1fr)` } : undefined}
      onClick={() => tapZone(POOL)}
    >
      {waiting.length > 0 ? waiting.map((i) => token(i.id)) : <span className="pool-empty">Alles gelegt!</span>}
    </div>
  );

  return (
    <div className={`board board-${question.type} ${selected ? 'choosing' : ''} ${mark === 'right' ? 'is-right' : ''}`}>
      {question.type === 'cloze' ? (
        <p className="cloze">
          {parseCloze(question.text).map((part, i) => ('text' in part
            ? <span key={i}>{part.text}</span>
            : zoneBox(board.zones[part.gap], 'gap')))}
        </p>
      ) : (
        <div
          className="zones"
          style={question.type === 'puzzle' ? { gridTemplateColumns: `repeat(${question.size}, 1fr)` } : undefined}
        >
          {board.zones.map((zone) => {
            if (question.type === 'puzzle' || question.type === 'word') return zoneBox(zone);
            return (
              <div className="zone-row" key={zone.id}>
                <span className="zone-label">{zone.label}</span>
                {zoneBox(zone)}
              </div>
            );
          })}
        </div>
      )}
      {pool}
      {drag && createPortal(
        <div
          className={`token drag-ghost ghost-${question.type}`}
          style={{ width: drag.width, height: drag.height, transform: `translate(${drag.x}px, ${drag.y}px) rotate(3deg) scale(1.06)` }}
        >
          {face(drag.id)}
        </div>,
        document.body,
      )}
    </div>
  );
}

function Piece({ picture, size, index }: { picture: string; size: number; index: number }) {
  const at = (n: number) => `${(n / (size - 1)) * 100}%`;
  return (
    <span
      className="piece"
      style={{
        backgroundImage: `url("${pictureUrl(picture)}")`,
        backgroundSize: `${size * 100}% ${size * 100}%`,
        backgroundPosition: `${at(index % size)} ${at(Math.floor(index / size))}`,
      }}
    />
  );
}
