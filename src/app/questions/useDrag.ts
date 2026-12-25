/**
 * Drag and drop on Pointer Events (Architecture.md, A7): the native HTML API
 * does not work reliably with touch. Mouse, pen and finger take the same path,
 * and tapping works as an alternative: tap an item, then its destination.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

const THRESHOLD = 7;

export interface DragState { id: string; x: number; y: number; width: number; height: number; over: string | null; }

interface Handlers {
  /** `zone` is the value of `data-drop`, null outside of any zone. */
  onDrop: (item: string, zone: string | null) => void;
}

export function useDrag({ onDrop }: Handlers) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const dropRef = useRef(onDrop);
  const cleanup = useRef<(() => void) | null>(null);
  /** Swallows the click that the browser sends after a drag. */
  const moved = useRef(false);

  useEffect(() => { dropRef.current = onDrop; });
  useEffect(() => () => cleanup.current?.(), []);

  const start = useCallback((event: ReactPointerEvent<HTMLElement>, id: string) => {
    if (event.button !== 0 || cleanup.current) return;
    const { pointerId, clientX, clientY } = event;
    const box = event.currentTarget.getBoundingClientRect();
    const grip = { x: clientX - box.left, y: clientY - box.top };
    let active = false;
    moved.current = false;

    const zoneAt = (x: number, y: number) =>
      document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-drop]')?.dataset.drop ?? null;

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      if (!active && Math.hypot(e.clientX - clientX, e.clientY - clientY) < THRESHOLD) return;
      active = true;
      moved.current = true;
      setDrag({
        id, x: e.clientX - grip.x, y: e.clientY - grip.y, width: box.width, height: box.height,
        over: zoneAt(e.clientX, e.clientY),
      });
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      cleanup.current?.();
      if (active && e.type === 'pointerup') dropRef.current(id, zoneAt(e.clientX, e.clientY));
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    cleanup.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      cleanup.current = null;
      setDrag(null);
      // The click follows right after pointerup, before this timer.
      setTimeout(() => { moved.current = false; }, 0);
    };
  }, []);

  const wasDragged = useCallback(() => moved.current, []);
  return { drag, start, wasDragged };
}
