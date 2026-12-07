import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { SYSTEM_CONDITIONS } from '../data/systemConditions';
import { isAnyAdminRole } from '../utils/adminRoles';

const DOC_REF_PATH = ['app_config', 'system_conditions_extra'];

// Live-listener singleton, shared by every useCustomConditions() instance —
// mirrors the pattern in useDrugs.js so updates (e.g. an admin adding
// conditions on one device) show up everywhere else within about a second,
// with no reload needed.
let liveData    = null;
let unsubscribe = null;
const subscribers = new Set();

function notifyAll(data) {
  liveData = data;
  subscribers.forEach(fn => fn(data));
}

// Same live-listener pattern as above, but for the "hidden" map — seeded
// (static) conditions an admin has deleted. Since the seeded list lives in
// systemConditions.js and can't be mutated at runtime, deleting one of those
// just records its id here so every consumer filters it out.
let liveHidden        = null;
const hiddenSubscribers = new Set();

function notifyAllHidden(data) {
  liveHidden = data;
  hiddenSubscribers.forEach(fn => fn(data));
}

// Same pattern again, for renamed *seeded* conditions — systemConditions.js
// can't be mutated at runtime, so an admin rename of a seeded condition is
// recorded here as { [systemId]: { [conditionId]: newLabel } } instead, and
// applied on top of the static label everywhere conditions are read.
let liveOverrides        = null;
const overridesSubscribers = new Set();

function notifyAllOverrides(data) {
  liveOverrides = data;
  overridesSubscribers.forEach(fn => fn(data));
}

function ensureListener() {
  if (unsubscribe) return;
  unsubscribe = onSnapshot(
    doc(db, ...DOC_REF_PATH),
    (snap) => {
      const data = snap.exists() ? snap.data() : {};
      notifyAll(data.systems || {});
      notifyAllHidden(data.hidden || {});
      notifyAllOverrides(data.overrides || {});
    },
    (err) => {
      console.error('[useCustomConditions] listen error:', err.code, err.message);
      notifyAll(liveData || {});
      notifyAllHidden(liveHidden || {});
      notifyAllOverrides(liveOverrides || {});
    }
  );
}

// Kept for backward compatibility with existing callers — a no-op now,
// since the live listener means there's never a stale cache to invalidate.
export function invalidateCustomConditionsCache() {}

// Normalizes a label for duplicate comparison: case-insensitive, trimmed,
// whitespace-collapsed, and punctuation-insensitive (so "Osteoporosis" and
// "Osteoporosis." or "Osteoporosis  " are recognized as the same condition).
export function normalizeConditionLabel(label) {
  return String(label || '')
    .toLowerCase()
    .trim()
    .replace(/[.,;:!?'"()/\\-]/g, '')
    .replace(/\s+/g, ' ');
}

// Returns { customConditionsBySystem: { [systemId]: [{id,label,icon,keywords}] },
//           hiddenConditionIdsBySystem: { [systemId]: [id, ...] },
//           labelOverridesBySystem: { [systemId]: { [id]: newLabel } }, loading }
export function useCustomConditions() {
  const [data, setData]           = useState(liveData || {});
  const [hidden, setHidden]       = useState(liveHidden || {});
  const [overrides, setOverrides] = useState(liveOverrides || {});
  const [loading, setLoading]     = useState(!liveData);

  useEffect(() => {
    ensureListener();
    if (liveData) setLoading(false);

    const setter = (d) => { setData(d); setLoading(false); };
    const hiddenSetter = (h) => setHidden(h);
    const overridesSetter = (o) => setOverrides(o);
    subscribers.add(setter);
    hiddenSubscribers.add(hiddenSetter);
    overridesSubscribers.add(overridesSetter);

    return () => {
      subscribers.delete(setter);
      hiddenSubscribers.delete(hiddenSetter);
      overridesSubscribers.delete(overridesSetter);
      if (subscribers.size === 0 && unsubscribe) {
        unsubscribe();
        unsubscribe = null;
        liveData = null;
        liveHidden = null;
        liveOverrides = null;
      }
    };
  }, []);

  return {
    customConditionsBySystem: data,
    hiddenConditionIdsBySystem: hidden,
    labelOverridesBySystem: overrides,
    loading,
  };
}

export function slugifyConditionLabel(label) {
  return label.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '_').replace(/_+/g, '_');
}

// Cheap, cached admin-role check — mirrors the same pattern used by
// aiDrugSave.js so a condition added by a non-admin (should one ever reach
// this function outside today's admin-gated UI) gets flagged for
// /admin/review instead of silently landing as if pre-approved.
let _conditionRoleCache = null; // { uid, isAdmin }
async function isCurrentUserAdmin(user) {
  if (_conditionRoleCache && _conditionRoleCache.uid === user.uid) return _conditionRoleCache.isAdmin;
  let isAdmin = false;
  try {
    // admins/{email} is the app's real source of truth for admin status —
    // not users/{uid}.role, which nothing ever actually sets.
    const snap = await getDoc(doc(db, 'admins', user.email || ''));
    isAdmin = snap.exists() && isAnyAdminRole(snap.data()?.role);
  } catch {
    isAdmin = false;
  }
  _conditionRoleCache = { uid: user.uid, isAdmin };
  return isAdmin;
}

// Adds one or more new conditions to a system's extras, skipping any whose
// id already exists there (idempotent — safe to call again with overlap).
export async function addCustomConditions(systemId, newConditions) {
  // Wait for Firebase Auth session to fully restore
  await auth.authStateReady();

  const user = auth.currentUser;
  console.log('[addCustomConditions] auth.currentUser:', user ? user.email : 'NULL');
  console.log('[addCustomConditions] systemId:', systemId);
  console.log('[addCustomConditions] conditions count:', newConditions.length);

  if (!user) {
    throw new Error('Not signed in. Please sign in as admin and try again.');
  }

  const isAdmin = await isCurrentUserAdmin(user);
  const reviewTag = isAdmin
    ? {}
    : { needs_review: true, contributed_by_email: user.email || 'unknown', contributed_by_uid: user.uid };
  newConditions = newConditions.map(c => ({ ...c, ...reviewTag, added_at: Date.now() }));

  const ref = doc(db, ...DOC_REF_PATH);

  try {
    const snap = await getDoc(ref);
    const current = snap.exists() ? (snap.data().systems || {}) : {};
    const existingForSystem = current[systemId] || [];
    const baseForSystem     = SYSTEM_CONDITIONS[systemId] || [];

    // Identity set covers BOTH the static base conditions for this system
    // AND any custom conditions already saved to Firestore — a new
    // condition is a duplicate if it matches either by id or by label
    // (case/punctuation/whitespace-insensitive), so the AI suggesting
    // "Osteoporosis" again when the system already has a base condition
    // labeled "Osteoporosis" (under a different id) is correctly rejected.
    const existingIds    = new Set([...baseForSystem, ...existingForSystem].map(c => c.id));
    const existingLabels = new Set([...baseForSystem, ...existingForSystem].map(c => normalizeConditionLabel(c.label)));

    const deduped = [];
    const seenLabels = new Set(existingLabels);
    for (const c of newConditions) {
      const normLabel = normalizeConditionLabel(c.label);
      if (existingIds.has(c.id) || seenLabels.has(normLabel)) continue;
      seenLabels.add(normLabel); // also guards against duplicates within newConditions itself
      deduped.push(c);
    }

    if (deduped.length === 0) {
      return existingForSystem; // nothing new to add — all were duplicates
    }

    const merged = [...existingForSystem, ...deduped];

    console.log('[addCustomConditions] writing', merged.length, 'conditions to Firestore (', deduped.length, 'new,', newConditions.length - deduped.length, 'duplicates skipped)...');

    await setDoc(ref, {
      systems: { ...current, [systemId]: merged },
      last_updated: serverTimestamp(),
    }, { merge: true });

    console.log('[addCustomConditions] ✅ saved successfully');
    return merged;
  } catch (err) {
    console.error('[addCustomConditions] ❌ Firestore error:', err.code, err.message);
    throw err;
  }
}

// Clears the review flag on a custom condition an admin has looked at and
// is happy with — leaves the condition itself untouched.
export async function approveCustomCondition(systemId, conditionId) {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in. Please sign in as admin and try again.');

  const ref = doc(db, ...DOC_REF_PATH);
  const snap = await getDoc(ref);
  const current = snap.exists() ? snap.data() : {};
  const systems = current.systems || {};
  const existingForSystem = systems[systemId] || [];

  await setDoc(ref, {
    systems: {
      ...systems,
      [systemId]: existingForSystem.map(c => c.id === conditionId
        ? { ...c, needs_review: false, reviewed_by: user.email || 'unknown', reviewed_at: Date.now() }
        : c),
    },
    last_updated: serverTimestamp(),
  }, { merge: true });
}

// Deletes a condition from a system's taxonomy.
//   - If it's a custom (admin/AI-added) condition, it's removed outright
//     from the Firestore "systems" list.
//   - If it's one of the seeded conditions from systemConditions.js (which
//     can't be mutated at runtime), its id is instead recorded in a
//     Firestore "hidden" list for that system, so every consumer filters
//     it out of display, matching, and the clinical-info sweep.
// Either way this only affects the taxonomy entry itself — drugs keep their
// condition_tags untouched, so nothing is silently lost if the condition is
// ever un-hidden or re-added later.
export async function removeCondition(systemId, conditionId) {
  await auth.authStateReady();

  const user = auth.currentUser;
  if (!user) {
    throw new Error('Not signed in. Please sign in as admin and try again.');
  }
  if (!(await isCurrentUserAdmin(user))) {
    throw new Error('Only an admin can change or delete conditions.');
  }

  const ref = doc(db, ...DOC_REF_PATH);

  try {
    const snap = await getDoc(ref);
    const current = snap.exists() ? snap.data() : {};
    const systems = current.systems || {};
    const hidden  = current.hidden  || {};

    const existingForSystem = systems[systemId] || [];
    const isCustom = existingForSystem.some(c => c.id === conditionId);

    const update = {};
    if (isCustom) {
      update.systems = {
        ...systems,
        [systemId]: existingForSystem.filter(c => c.id !== conditionId),
      };
    } else {
      const existingHidden = hidden[systemId] || [];
      if (!existingHidden.includes(conditionId)) {
        update.hidden = {
          ...hidden,
          [systemId]: [...existingHidden, conditionId],
        };
      }
    }

    if (Object.keys(update).length === 0) return; // nothing to change

    await setDoc(ref, { ...update, last_updated: serverTimestamp() }, { merge: true });
    console.log('[removeCondition] ✅ removed', conditionId, 'from', systemId, isCustom ? '(custom, deleted)' : '(seeded, hidden)');
  } catch (err) {
    console.error('[removeCondition] ❌ Firestore error:', err.code, err.message);
    throw err;
  }
}

// Renames a condition's display label.
//   - If it's a custom (admin/AI-added) condition, its label is updated
//     directly in the Firestore "systems" list entry.
//   - If it's one of the seeded conditions from systemConditions.js (which
//     can't be mutated at runtime), the new label is instead recorded in a
//     Firestore "overrides" map for that system/condition id, and applied
//     on top of the static label by groupDrugsByCondition.
// The condition's id and keywords are untouched either way, so existing
// drug tags and AI keyword matching keep working under the new name.
export async function renameCondition(systemId, conditionId, newLabel) {
  const trimmed = String(newLabel || '').trim();
  if (!trimmed) throw new Error('Condition name cannot be empty.');

  await auth.authStateReady();

  const user = auth.currentUser;
  if (!user) {
    throw new Error('Not signed in. Please sign in as admin and try again.');
  }
  if (!(await isCurrentUserAdmin(user))) {
    throw new Error('Only an admin can change or delete conditions.');
  }

  const ref = doc(db, ...DOC_REF_PATH);

  try {
    const snap = await getDoc(ref);
    const current = snap.exists() ? snap.data() : {};
    const systems   = current.systems   || {};
    const overrides = current.overrides || {};

    const existingForSystem = systems[systemId] || [];
    const isCustom = existingForSystem.some(c => c.id === conditionId);

    // Reject a rename that collides with another condition already in this
    // system (seeded or custom), same case/punctuation-insensitive rule
    // used when adding conditions — otherwise two cards could end up with
    // identical labels.
    const baseForSystem = SYSTEM_CONDITIONS[systemId] || [];
    const systemOverrides = overrides[systemId] || {};
    const otherLabels = new Set(
      [...baseForSystem, ...existingForSystem]
        .filter(c => c.id !== conditionId)
        .map(c => normalizeConditionLabel(systemOverrides[c.id] || c.label))
    );
    if (otherLabels.has(normalizeConditionLabel(trimmed))) {
      throw new Error(`Another condition in this system is already named "${trimmed}".`);
    }

    // A condition id can exist in BOTH places: as a seeded condition in
    // systemConditions.js AND as a custom copy saved to Firestore earlier
    // (e.g. added by the AI before the seeded one existed). groupDrugsByCondition
    // dedupes by id and keeps the seeded copy first, so updating only the
    // custom copy left the old name on screen. Record the override whenever
    // the id is seeded or already has an override (an old override would
    // otherwise keep winning over the new custom label), and update the custom
    // copy as well when there is one.
    const isSeeded = baseForSystem.some(c => c.id === conditionId);
    const hasOverride = Object.prototype.hasOwnProperty.call(systemOverrides, conditionId);

    const update = {};
    if (isCustom) {
      update.systems = {
        ...systems,
        [systemId]: existingForSystem.map(c => c.id === conditionId ? { ...c, label: trimmed, edited_at: Date.now() } : c),
      };
    }
    if (isSeeded || hasOverride || !isCustom) {
      update.overrides = {
        ...overrides,
        [systemId]: { ...systemOverrides, [conditionId]: trimmed },
      };
    }

    await setDoc(ref, { ...update, last_updated: serverTimestamp() }, { merge: true });
    console.log('[renameCondition] ✅ renamed', conditionId, 'to', trimmed, 'in', systemId, isCustom ? '(custom)' : '', update.overrides ? '(override)' : '');
  } catch (err) {
    console.error('[renameCondition] ❌ Firestore error:', err.code, err.message);
    throw err;
  }
}

// Moves a condition to a different body system (admin only).
//   - Source system: a custom condition is removed from its list; a seeded one
//     (systemConditions.js) is recorded in "hidden" so it no longer shows there.
//   - Destination system: if the destination already has this id as a seeded
//     condition (e.g. moving it back home) it is just un-hidden; otherwise it is
//     added as a custom condition carrying its current label, icon and keywords.
// The condition id never changes, so its clinical info, pictures, favourites'
// medication groupings and drug tags keep working under the new system.
export async function moveCondition(fromSystemId, toSystemId, condition) {
  if (!condition?.id) throw new Error('Missing condition.');
  if (!toSystemId || toSystemId === fromSystemId) return;

  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in. Please sign in as admin and try again.');
  if (!(await isCurrentUserAdmin(user))) throw new Error('Only an admin can change or delete conditions.');

  const ref = doc(db, ...DOC_REF_PATH);
  const snap = await getDoc(ref);
  const current   = snap.exists() ? snap.data() : {};
  const systems   = { ...(current.systems   || {}) };
  const hidden    = { ...(current.hidden    || {}) };
  const overrides = { ...(current.overrides || {}) };
  const id = condition.id;
  const label = String(condition.label || '').trim();

  // Refuse a name clash in the destination.
  const toBase   = SYSTEM_CONDITIONS[toSystemId] || [];
  const toCustom = systems[toSystemId] || [];
  const toOverrides = overrides[toSystemId] || {};
  const toHidden = new Set(hidden[toSystemId] || []);
  const clash = [...toBase, ...toCustom]
    .filter(c => c.id !== id && !toHidden.has(c.id))
    .some(c => normalizeConditionLabel(toOverrides[c.id] || c.label) === normalizeConditionLabel(label));
  if (clash) throw new Error(`The destination system already has a condition named "${label}".`);

  // Leave the source system.
  const fromCustom = systems[fromSystemId] || [];
  if (fromCustom.some(c => c.id === id)) {
    systems[fromSystemId] = fromCustom.filter(c => c.id !== id);
  } else {
    const h = hidden[fromSystemId] || [];
    if (!h.includes(id)) hidden[fromSystemId] = [...h, id];
  }
  if (overrides[fromSystemId]?.[id]) {
    const { [id]: _drop, ...rest } = overrides[fromSystemId];
    overrides[fromSystemId] = rest;
  }

  // Join the destination system.
  if (toBase.some(c => c.id === id)) {
    hidden[toSystemId] = (hidden[toSystemId] || []).filter(x => x !== id);
    if (label) overrides[toSystemId] = { ...(overrides[toSystemId] || {}), [id]: label };
  } else if (!toCustom.some(c => c.id === id)) {
    systems[toSystemId] = [...toCustom, {
      id, label, icon: condition.icon || '🩺', keywords: condition.keywords || [label.toLowerCase()], moved_at: Date.now(),
    }];
  }

  await setDoc(ref, { systems, hidden, overrides, last_updated: serverTimestamp() }, { merge: true });
}
