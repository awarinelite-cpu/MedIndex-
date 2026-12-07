import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// App-wide scroll memory. Opening a drug (or any page) from a long list and
// pressing Back returns to the exact spot you left instead of the top of the
// list. Positions are remembered per history entry (location.key) for the
// life of the tab. Forward navigation to a different page starts at the top.
//
// Why not the browser's own restoration: the lists fill in after Firestore
// answers, so the page is still short when the browser tries to scroll and it
// ends up at the top. We keep re-applying the saved position until the page
// height stops changing.

// Pages that already manage their own scroll position.
const SELF_MANAGED = [/^\/system\//];
const storeKey = (key) => `mi_scroll:${key}`;

export default function ScrollRestorer() {
  const location = useLocation();
  const navType = useNavigationType();
  const keyRef = useRef(location.key);
  const restoringRef = useRef(false);
  const prevPathRef = useRef(location.pathname);
  keyRef.current = location.key;

  useEffect(() => {
    const prev = window.history.scrollRestoration;
    try { window.history.scrollRestoration = 'manual'; } catch { /* ignore */ }

    const save = () => {
      try { sessionStorage.setItem(storeKey(keyRef.current), String(Math.round(window.scrollY))); } catch { /* ignore */ }
    };
    const onScroll = () => { if (!restoringRef.current) save(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    // Capture the final position the instant before a tap navigates away.
    document.addEventListener('pointerdown', save, true);
    document.addEventListener('click', save, true);
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerdown', save, true);
      document.removeEventListener('click', save, true);
      window.removeEventListener('pagehide', save);
      try { window.history.scrollRestoration = prev || 'auto'; } catch { /* ignore */ }
    };
  }, []);

  useEffect(() => {
    const pathChanged = prevPathRef.current !== location.pathname;
    prevPathRef.current = location.pathname;
    if (SELF_MANAGED.some(re => re.test(location.pathname))) return undefined;

    if (navType !== 'POP') {
      if (pathChanged) window.scrollTo(0, 0);
      return undefined;
    }

    let saved = 0;
    try { saved = parseInt(sessionStorage.getItem(storeKey(location.key)) || '0', 10) || 0; } catch { /* ignore */ }
    if (saved <= 0) return undefined;

    restoringRef.current = true;
    let stopped = false;
    let stable = 0;
    let lastHeight = -1;
    const started = Date.now();
    const stop = () => {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
      restoringRef.current = false;
    };
    const tick = () => {
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, Math.min(saved, Math.max(0, maxY)));
      const h = document.documentElement.scrollHeight;
      const atSpot = Math.abs(window.scrollY - saved) < 3;
      stable = (atSpot && h === lastHeight) ? stable + 1 : 0;
      lastHeight = h;
      if (stable >= 8 || Date.now() - started > 6000) stop(); // settled ~0.8s, or give up after 6s
    };
    const timer = setInterval(tick, 100);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    tick();
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  return null;
}
