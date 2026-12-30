/** Two pictures side by side; differences are marked by tapping either of them. */
import { useMemo } from 'react';
import type { MouseEvent } from 'react';

import { SCENE_HEIGHT, SCENE_WIDTH } from '../../core/scenes.ts';
import type { Point, SpotQuestion } from '../../core/types.ts';
import { sceneUrl } from './motifs.ts';

/** Tapping this close to a mark takes it away again. */
const GRAB = 14;
const MARK_RADIUS = 16;

interface Props {
  question: SpotQuestion;
  marks: Point[];
  onChange: (marks: Point[]) => void;
  disabled: boolean;
  mark: 'none' | 'right';
}

export default function SpotInput({ question, marks, onChange, disabled, mark }: Props) {
  const { scene, count } = question;
  const pictures = useMemo(() => [sceneUrl(scene, 0), sceneUrl(scene, count)], [scene, count]);

  const tap = (event: MouseEvent<HTMLElement>) => {
    if (disabled) return;
    const box = event.currentTarget.getBoundingClientRect();
    const point = {
      x: Math.round(((event.clientX - box.left) / box.width) * SCENE_WIDTH),
      y: Math.round(((event.clientY - box.top) / box.height) * SCENE_HEIGHT),
    };
    const old = marks.findIndex((m) => Math.hypot(m.x - point.x, m.y - point.y) <= GRAB);
    if (old >= 0) onChange(marks.filter((_, i) => i !== old));
    else if (marks.length < count) onChange([...marks, point]);
  };

  return (
    <div className={`spot ${mark === 'right' ? 'is-right' : ''}`}>
      <div className="spot-pictures">
        {pictures.map((url, side) => (
          <div key={side} className="spot-picture" onClick={tap} role="img" aria-label={side === 0 ? 'Original' : 'Bild mit Unterschieden'}>
            <img src={url} alt="" draggable={false} />
            <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} aria-hidden>
              {marks.map((m) => <circle key={`${m.x}-${m.y}`} cx={m.x} cy={m.y} r={MARK_RADIUS} />)}
            </svg>
          </div>
        ))}
      </div>
      {!disabled && (
        <p className="type-note" aria-live="polite">
          {marks.length < count
            ? `${marks.length} von ${count} Unterschieden markiert`
            : 'Alle Markierungen gesetzt. Zum Entfernen noch einmal antippen.'}
        </p>
      )}
    </div>
  );
}
