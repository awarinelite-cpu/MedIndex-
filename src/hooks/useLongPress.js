// src/hooks/useLongPress.js
// Long press for touch and mouse. Returns props to spread on an element.
// A press that fires the long-press does NOT also trigger the tap/click that
// follows it, and moving the finger (scrolling) cancels the press.
import { useRef, useCallback } from 'react';

const HOLD_MS = 500;
const MOVE_PX = 10;

export default function useLongPress(onLongPress) {
  const timer = useRef(null);
  const start = useRef({ x: 0, y: 0 });
  const fired = useRef(false);

  const clear = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
  }, []);

  const begin = useCallback((x, y) => {
    fired.current = false;
    start.current = { x, y };
    clear();
    timer.current = setTimeout(() => {
      timer.current = null;
      fired.current = true;
      try { navigator.vibrate?.(30); } catch { /* ignore */ }
      onLongPress();
    }, HOLD_MS);
  }, [clear, onLongPress]);

  const move = useCallback((x, y) => {
    if (!timer.current) return;
    if (Math.abs(x - start.current.x) > MOVE_PX || Math.abs(y - start.current.y) > MOVE_PX) clear();
  }, [clear]);

  return {
    onTouchStart: (e) => { const t = e.touches[0]; begin(t.clientX, t.clientY); },
    onTouchMove: (e) => { const t = e.touches[0]; move(t.clientX, t.clientY); },
    onTouchEnd: clear,
    onTouchCancel: clear,
    onMouseDown: (e) => { if (e.button === 0) begin(e.clientX, e.clientY); },
    onMouseMove: (e) => move(e.clientX, e.clientY),
    onMouseUp: clear,
    onMouseLeave: clear,
    // Phones show a context menu on long press: use it instead of the browser's.
    onContextMenu: (e) => { e.preventDefault(); if (!fired.current) { fired.current = true; onLongPress(); } },
    // Swallow the click that follows a long press so the item does not open.
    onClickCapture: (e) => { if (fired.current) { e.preventDefault(); e.stopPropagation(); fired.current = false; } },
    style: { WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' },
    draggable: false,
  };
}
