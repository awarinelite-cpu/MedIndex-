// src/components/LongPressMenu.js
// App-wide long press. Mounted once in App. Holding any link to a drug or a
// condition, or any element marked data-lp="drug:<id>" or
// data-lp="condition:<systemId>:<conditionId>", opens the options sheet.
// New lists get this for free when they use a <Link>.
import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import RecentItemSheet from './RecentItemSheet';
import { useDrugs } from '../hooks/useDrugs';
import { useCustomConditions } from '../hooks/useCustomConditions';
import { SYSTEM_CONDITIONS } from '../data/systemConditions';
import { ANATOMICAL_SYSTEMS } from '../data/anatomicalSystems';

const HOLD_MS = 500;
const MOVE_PX = 10;

// The item under the finger. A button or field inside a row keeps its own job.
function targetOf(node) {
  const el = node?.closest?.('a[href], button, input, select, textarea, label, [data-lp]');
  if (!el) return null;
  const fromRecent = el.hasAttribute('data-lp-recent');
  const marked = el.getAttribute('data-lp');
  if (marked) {
    const [kind, ...rest] = marked.split(':');
    if (kind === 'drug') return { kind, id: rest.join(':'), fromRecent };
    return { kind: 'condition', systemId: rest[0], id: rest.slice(1).join(':'), fromRecent };
  }
  if (el.tagName !== 'A') return null;
  const path = (el.getAttribute('href') || '').split(/[?#]/)[0];
  const drug = path.match(/^\/drug\/([^/]+)$/);
  if (drug) return { kind: 'drug', id: decodeURIComponent(drug[1]), fromRecent };
  const cond = path.match(/^\/condition\/([^/]+)\/([^/]+)$/);
  if (cond) return { kind: 'condition', systemId: decodeURIComponent(cond[1]), id: decodeURIComponent(cond[2]), fromRecent };
  return null;
}

// Loads the data only once something has actually been long-pressed.
function TargetSheet({ target, onClose }) {
  const { drugs } = useDrugs({ includeClasses: true });
  const { customConditionsBySystem, labelOverridesBySystem } = useCustomConditions();
  let item = null;
  if (target.kind === 'drug') {
    const drug = drugs.find(d => d.id === target.id);
    if (drug) item = { kind: 'drug', key: `drug:${drug.id}`, drug };
  } else {
    const { systemId, id } = target;
    const found = [...(SYSTEM_CONDITIONS[systemId] || []), ...(customConditionsBySystem?.[systemId] || [])].find(c => c.id === id);
    if (found) {
      const system = ANATOMICAL_SYSTEMS.find(s => s.id === systemId);
      item = {
        kind: 'condition', key: `cond:${systemId}:${id}`, systemId, id,
        label: labelOverridesBySystem?.[systemId]?.[id] || found.label,
        systemName: (system?.name || systemId).split(' & ')[0],
      };
    }
  }
  return item ? <RecentItemSheet item={item} fromRecent={target.fromRecent} onClose={onClose} /> : null;
}

export default function LongPressMenu() {
  const [target, setTarget] = useState(null);
  const { pathname, search } = useLocation();
  const close = useCallback(() => setTarget(null), []);
  useEffect(() => { setTarget(null); }, [pathname, search]);

  useEffect(() => {
    let timer = null;
    let fired = false;
    let lastTouch = 0;
    let x = 0, y = 0;
    const clear = () => { clearTimeout(timer); timer = null; };
    const fire = (t) => {
      clear();
      fired = true;
      try { navigator.vibrate?.(30); } catch { /* ignore */ }
      setTarget(t);
    };
    const begin = (node, cx, cy) => {
      clear();
      fired = false;
      const t = targetOf(node);
      if (!t) return;
      x = cx; y = cy;
      timer = setTimeout(() => fire(t), HOLD_MS);
    };
    const move = (cx, cy) => {
      if (timer && (Math.abs(cx - x) > MOVE_PX || Math.abs(cy - y) > MOVE_PX)) clear();
    };
    // Browsers imitate mouse events after a touch: ignore those.
    const imitated = () => Date.now() - lastTouch < 1000;
    const handlers = {
      touchstart: (e) => { lastTouch = Date.now(); const p = e.touches[0]; if (e.touches.length === 1) begin(e.target, p.clientX, p.clientY); else clear(); },
      touchmove: (e) => { const p = e.touches[0]; move(p.clientX, p.clientY); },
      touchend: (e) => { lastTouch = Date.now(); clear(); if (fired && e.cancelable) e.preventDefault(); },
      touchcancel: clear,
      mousedown: (e) => { if (!imitated() && e.button === 0) begin(e.target, e.clientX, e.clientY); },
      mousemove: (e) => move(e.clientX, e.clientY),
      mouseup: clear,
      dragstart: clear,
      scroll: clear,
      contextmenu: (e) => {
        const t = targetOf(e.target);
        if (!t) return;
        e.preventDefault();
        if (!fired) fire(t);
      },
      // Swallow the click that follows a long press so the item does not open.
      click: (e) => { if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; } },
    };
    const opts = { capture: true, passive: false };
    Object.entries(handlers).forEach(([type, fn]) => window.addEventListener(type, fn, opts));
    return () => {
      clear();
      Object.entries(handlers).forEach(([type, fn]) => window.removeEventListener(type, fn, opts));
    };
  }, []);

  return target ? <TargetSheet target={target} onClose={close} /> : null;
}
