// src/hooks/useRecentlyViewed.js
// Remembers what a person opened on this device (drugs and conditions) so the
// home dashboard can show a "Recently viewed" list. Stored per signed-in user
// so a shared phone doesn't mix up two people's history.
import { useState, useEffect } from 'react';

const MAX_RECENT = 20;
const drugKey = (uid) => `medindex_recent_drugs:${uid || 'anon'}`;
const timeKey = (uid) => `medindex_recent_drug_times:${uid || 'anon'}`;
const condKey = (uid) => `medindex_recent_conditions:${uid || 'anon'}`;
const hiddenKey = (uid) => `medindex_recent_hidden:${uid || 'anon'}`;   // { rowKey: hiddenAtMs }
const clearedKey = (uid) => `medindex_recent_cleared:${uid || 'anon'}`; // ms: everything older is hidden
const CHANGED = 'medindex-recent-changed';

function readJson(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function readActivity(uid) {
  const ids = readJson(drugKey(uid), []);
  const times = readJson(timeKey(uid), {});
  const conds = readJson(condKey(uid), []);
  const hidden = readJson(hiddenKey(uid), {});
  const clearedAt = Number(readJson(clearedKey(uid), 0)) || 0;
  return {
    hidden: hidden && typeof hidden === 'object' && !Array.isArray(hidden) ? hidden : {},
    clearedAt,
    drugIds: Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : [],
    times: times && typeof times === 'object' && !Array.isArray(times) ? times : {},
    conditions: Array.isArray(conds)
      ? conds.filter(c => c && typeof c.s === 'string' && typeof c.id === 'string')
      : [],
  };
}

// Call when a drug detail page opens. Newest first, no duplicates.
export function recordRecentDrug(drugId, uid) {
  if (!drugId) return;
  try {
    const { drugIds, times } = readActivity(uid);
    const next = [drugId, ...drugIds.filter(id => id !== drugId)].slice(0, MAX_RECENT);
    const nextTimes = {};
    next.forEach(id => { if (times[id]) nextTimes[id] = times[id]; });
    nextTimes[drugId] = Date.now();
    localStorage.setItem(drugKey(uid), JSON.stringify(next));
    localStorage.setItem(timeKey(uid), JSON.stringify(nextTimes));
  } catch {
    // Storage can be unavailable (private mode / quota): history is a nicety, never block on it.
  }
}

// Call when a condition card is opened on a system page.
export function recordRecentCondition(systemId, conditionId, uid) {
  if (!systemId || !conditionId) return;
  try {
    const { conditions } = readActivity(uid);
    const next = [
      { s: systemId, id: conditionId, t: Date.now() },
      ...conditions.filter(c => !(c.s === systemId && c.id === conditionId)),
    ].slice(0, MAX_RECENT);
    localStorage.setItem(condKey(uid), JSON.stringify(next));
  } catch {
    // see above
  }
}

// Hides one row from Recently viewed. It comes back only if that item is opened
// or updated again afterwards (its time becomes newer than the hide time).
export function hideRecentItem(rowKey, uid) {
  try {
    const { hidden } = readActivity(uid);
    localStorage.setItem(hiddenKey(uid), JSON.stringify({ ...hidden, [rowKey]: Date.now() }));
    window.dispatchEvent(new Event(CHANGED));
  } catch { /* history is a nicety */ }
}

// Hides everything shown now; anything opened or updated later shows again.
export function clearRecentItems(uid) {
  try {
    localStorage.setItem(clearedKey(uid), JSON.stringify(Date.now()));
    window.dispatchEvent(new Event(CHANGED));
  } catch { /* ignore */ }
}

export function useRecentActivity(uid) {
  const [activity, setActivity] = useState(() => readActivity(uid));
  useEffect(() => {
    setActivity(readActivity(uid));
    const onStorage = () => setActivity(readActivity(uid));
    window.addEventListener('storage', onStorage);
    window.addEventListener(CHANGED, onStorage);
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener(CHANGED, onStorage); };
  }, [uid]);
  return activity;
}

// Kept for any caller that only needs the drug ids.
export function useRecentlyViewed(uid) {
  return useRecentActivity(uid).drugIds;
}
