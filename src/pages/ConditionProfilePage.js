// src/pages/ConditionProfilePage.js
// Route: /condition/:systemId/:conditionId
// Standalone "Condition Profile" screen: blue app bar, condition header with
// system + profile badges, tab pills, an About card, and the medications used
// for the condition grouped into expandable treatment categories. It reads the
// same live data as the system page (tags, role buckets, clinical info), so
// nothing new is stored or migrated.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Activity, Boxes, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp,
  ExternalLink, FileText, Pencil, GitMerge, ListChecks, MoveRight, X, FlaskConical, Trash2, Heart, Home, Info, Pill, Search, Share2, Target, User,
} from 'lucide-react';
import { useDrugs } from '../hooks/useDrugs';
import { useCustomConditions, renameCondition, moveCondition } from '../hooks/useCustomConditions';
import { useConditionClinicalInfo, saveConditionClinicalInfo } from '../hooks/useConditionClinicalInfo';
import ConditionImagesPanel from '../components/ConditionImagesPanel';
import PasteMedicationsPanel from '../components/PasteMedicationsPanel';
import ConditionGoogleInfo from '../components/ConditionGoogleInfo';
import { useAuth } from '../context/AuthContext';
import { recordRecentCondition } from '../hooks/useRecentlyViewed';
import { removeDrugFromCondition } from '../utils/aiDrugSave';
import { setConditionHeadings } from '../utils/conditionGroupEdit';
import { useFavourites, conditionFavKey } from '../hooks/useFavourites';
import { groupDrugsByCondition } from '../data/systemConditions';
import { ANATOMICAL_SYSTEMS } from '../data/anatomicalSystems';
import { classifyDrugsByRole, getTreatmentCategory, TREATMENT_CATEGORY_ORDER } from '../utils/drugRoleClassification';
import { getDisplayDrugClass } from '../utils/drugCategory';
import { hasNoDistinctTypes, hasNoSurgicalManagement } from '../utils/parseConditionClinicalInfo';
import { renderAiText } from '../utils/renderAiText';
import { shareConditionNotePdf } from '../utils/exportConditionNotePdf';
import { shareConditionNoteDocx } from '../utils/exportConditionNoteDocx';
import GoogleIcon from '../components/icons/GoogleIcon';

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const OTHER = 'Other relevant treatments';
const REGIMENS = 'Combination Treatment Regimens';

// Antibody glyph (Y shape) since the icon set has no antibody icon.
function AntibodyIcon({ size = 24, color = '#6D3FD1' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21v-8" />
      <path d="M12 13 6 6" />
      <path d="M12 13l6-7" />
      <circle cx="5.2" cy="4.8" r="1.3" fill={color} />
      <circle cx="18.8" cy="4.8" r="1.3" fill={color} />
    </svg>
  );
}

function categoryIcon(title) {
  switch (title) {
    case 'Targeted therapies': return <Target size={26} color="#E5322D" strokeWidth={2.2} />;
    case 'Monoclonal antibodies': return <AntibodyIcon size={26} />;
    case 'Chemotherapy': return <FlaskConical size={26} color="#F59E0B" strokeWidth={2.2} />;
    case REGIMENS: return <Boxes size={26} color="#1769E0" strokeWidth={2.2} />;
    default: return <Pill size={26} color="#1769E0" strokeWidth={2.2} />;
  }
}

// Double-tap (two quick taps/clicks) anywhere inside an element closes it.
// Use as onClickCapture. The window only starts when the element was open at
// the first tap; the second tap is swallowed so a header button cannot re-open it.
function useDoubleTapClose(isOpen, onClose, enabled = true) {
  const last = useRef(0);
  return (e) => {
    if (!enabled) { last.current = 0; return; }
    const now = Date.now();
    if (last.current && now - last.current < 350) {
      last.current = 0;
      e.preventDefault();
      e.stopPropagation();
      try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
      onClose();
      return;
    }
    last.current = isOpen ? now : 0;
  };
}

const sentenceCase = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

function DrugThumb({ drug }) {
  const [failed, setFailed] = useState(false);
  if (drug.image_url && !failed) {
    return <img className="cp-thumb" src={drug.image_url} alt="" loading="lazy" onError={() => setFailed(true)} />;
  }
  return (
    <span className="cp-thumb cp-thumb-fallback" aria-hidden="true">
      <Pill size={22} strokeWidth={2} />
    </span>
  );
}

function CategoryGroup({ catKey, title, count, open, onToggle, onClose, canDoubleTap = true, extra = null, actions = null, children }) {
  const onDoubleTap = useDoubleTapClose(open, onClose || (() => {}), canDoubleTap && !!onClose);
  return (
    <div className={`cp-cat ${open ? 'is-open' : ''}`} data-cat-key={catKey} onClickCapture={onDoubleTap}>
      <button type="button" className="cp-cat-head" onClick={onToggle} aria-expanded={open}>
        <span className="cp-cat-icon">{categoryIcon(title)}</span>
        <span className="cp-cat-title">{title}</span>
        <span className="cp-cat-count">{count}</span>
        {open ? <ChevronUp size={22} strokeWidth={2.6} /> : <ChevronDown size={22} strokeWidth={2.6} />}
      </button>
      {actions && <div className="cp-cat-actions" onClick={(e) => e.stopPropagation()}>{actions}</div>}
      {extra}
      {open && <div className="cp-cat-body">{children}</div>}
    </div>
  );
}

// Admin-only small trash icon on a drug row: removes the drug from THIS condition
// only. The drug stays in the system and under any other condition.
function DeleteDrugButton({ drug, conditionId }) {
  const { isAdmin } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!isAdmin) return null;
  const onClick = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (busy) return;
    if (drug._seed) { window.alert(`"${drug.generic_name}" is built-in sample data and cannot be removed here.`); return; }
    if (!window.confirm(`Remove "${drug.generic_name}" from this condition?\n\nThe drug stays in the system and under any other conditions, so you can add it back whenever it is needed.`)) return;
    setBusy(true);
    try { await removeDrugFromCondition({ id: drug.id, conditionId }); }
    catch (err) { window.alert(`Could not remove: ${err.message || err}`); setBusy(false); }
  };
  return (
    <button type="button" className="cp-drug-del" onClick={onClick} disabled={busy} aria-label={`Remove ${drug.generic_name} from this condition`} title="Remove from this condition">
      <Trash2 size={16} strokeWidth={2.2} />
    </button>
  );
}

// Admin bulk-select state handed down from MedicationsCard: { on, ids:Set, toggle(id) }.
function SelectBox({ checked }) {
  return <span className={`cp-sel-check ${checked ? 'is-on' : ''}`} aria-hidden="true">{checked && <Check size={16} strokeWidth={3.2} />}</span>;
}

function DrugRow({ drug, role, inCombination, sel, conditionId }) {
  const label = role === 'main' ? 'First-line option' : 'Alternative option';
  const selecting = !!sel?.on;
  const body = (
    <>
      {selecting && <SelectBox checked={sel.ids.has(drug.id)} />}
      <DrugThumb drug={drug} />
      <span className="cp-drug-text">
        <span className="cp-drug-name">{drug.generic_name}</span>
        <span className="cp-drug-sub">{drug.drug_subclass || getDisplayDrugClass(drug)}</span>
      </span>
      <span className={`cp-tag ${role === 'main' ? 'is-first' : 'is-alt'}`}>
        {label}
        {role === 'main' && inCombination && <span className="cp-tag-extra">(in combinations)</span>}
      </span>
      {!selecting && <DeleteDrugButton drug={drug} conditionId={conditionId} />}
      {!selecting && <ChevronRight size={22} strokeWidth={2.4} className="cp-drug-go" />}
    </>
  );
  if (selecting) {
    return (
      <div role="checkbox" aria-checked={sel.ids.has(drug.id)} tabIndex={0}
        className={`cp-drug cp-drug-select ${sel.ids.has(drug.id) ? 'is-selected' : ''}`}
        onClick={() => sel.toggle(drug.id)}
        onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); sel.toggle(drug.id); } }}>
        {body}
      </div>
    );
  }
  return <Link to={`/drug/${drug.id}`} className="cp-drug">{body}</Link>;
}

function RegimenRow({ regimen, sel, conditionId }) {
  const parts = (Array.isArray(regimen.combination_components) ? regimen.combination_components : [])
    .map(c => (typeof c === 'string' ? c : c?.name)).filter(Boolean);
  const selecting = !!sel?.on;
  const body = (
    <>
      {selecting && <SelectBox checked={sel.ids.has(regimen.id)} />}
      <span className="cp-thumb cp-thumb-fallback" aria-hidden="true"><Boxes size={22} strokeWidth={2} /></span>
      <span className="cp-drug-text">
        <span className="cp-drug-name">{regimen.generic_name}</span>
        {parts.length > 0 && <span className="cp-drug-sub">{parts.join(' + ')}</span>}
      </span>
      <span className="cp-tag is-alt">Regimen</span>
      {!selecting && <DeleteDrugButton drug={regimen} conditionId={conditionId} />}
      {!selecting && <ChevronRight size={22} strokeWidth={2.4} className="cp-drug-go" />}
    </>
  );
  if (selecting) {
    return (
      <div role="checkbox" aria-checked={sel.ids.has(regimen.id)} tabIndex={0}
        className={`cp-drug cp-drug-select ${sel.ids.has(regimen.id) ? 'is-selected' : ''}`}
        onClick={() => sel.toggle(regimen.id)}
        onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); sel.toggle(regimen.id); } }}>
        {body}
      </div>
    );
  }
  return <Link to={`/drug/${regimen.id}`} className="cp-drug">{body}</Link>;
}

// Opens a Google search for the medications used to treat this condition.
function GoogleMedsButton({ name }) {
  const { isAdmin } = useAuth();
  if (!isAdmin || !name) return null; // admin-only
  const url = `https://www.google.com/search?q=${encodeURIComponent(`${name} treatment medications list`)}`;
  return (
    <a className="cp-google-btn" href={url} target="_blank" rel="noopener noreferrer">
      <GoogleIcon badge size={22} />
      <span>Search medications on Google</span>
      <ExternalLink size={16} strokeWidth={2.4} />
    </a>
  );
}

// Admin-only dropdown that keeps the Google search, paste box and guideline note folded away.
function MedsToolsDropdown({ conditionId, conditionName }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`cp-cat ${open ? 'is-open' : ''}`} style={{ marginTop: 14 }}>
      <button type="button" className="cp-cat-head" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className="cp-cat-icon"><Search size={20} strokeWidth={2.4} /></span>
        <span className="cp-cat-title">Search &amp; paste medications</span>
        {open ? <ChevronUp size={22} strokeWidth={2.6} /> : <ChevronDown size={22} strokeWidth={2.6} />}
      </button>
      {open && (
        <div className="cp-cat-body cp-tools-body">
          <GoogleMedsButton name={conditionName} />
          <PasteMedicationsPanel conditionId={conditionId} conditionName={conditionName} />
          <div className="cp-note" role="note">
            <Info size={22} strokeWidth={2.2} />
            <p>Treatment options may vary based on individual patient factors. Always refer to current clinical guidelines.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// A drug class shown as a subheading with its write-up (never as a drug row).
const noteText = (c) => [c.overview, c.therapeutic_note, c.indications, c.primary_indications]
  .map(t => String(t || '').trim()).find(Boolean) || '';
function ClassNote({ cls }) {
  const text = noteText(cls);
  return (
    <div className="cp-class-note">
      <div className="cp-class-note-head">{cls.generic_name}</div>
      {text && <p>{text}</p>}
    </div>
  );
}

// Class records tagged to this condition whose example drugs are not in the
// system yet: they are shown as heading + write-up. (When the examples exist
// they are listed as drugs instead — see splitDrugRecords.)
function classNotesFor(classRecords, conditionId) {
  if (!conditionId) return [];
  return (classRecords || []).filter(c =>
    Array.isArray(c.condition_tags) && c.condition_tags.includes(conditionId)
    && !(Array.isArray(c.condition_excluded) && c.condition_excluded.includes(conditionId))
    && !(c._memberIds && c._memberIds.length));
}

// Admin-only sheet for re-filing medications on this condition page.
//   mode 'move'  : send the selected drugs to an existing or brand-new category
//   mode 'merge' : fold two or more categories into one
function RegroupSheet({ mode, categories, selectedCount, onClose, onApply, busy }) {
  const [picked, setPicked] = useState(() => new Set());
  const [target, setTarget] = useState('');
  const [err, setErr] = useState('');
  const togglePick = (cat) => setPicked(prev => {
    const n = new Set(prev);
    if (n.has(cat)) n.delete(cat); else n.add(cat);
    return n;
  });
  const chosen = categories.filter(c => picked.has(c.key));
  // Merge: the first ticked category supplies the default name.
  useEffect(() => {
    if (mode === 'merge' && !target && chosen.length) setTarget(chosen[0].key);
  }, [mode, chosen, target]);

  const submit = async () => {
    const name = target.trim();
    if (!name) { setErr('Choose or type a category name.'); return; }
    if (mode === 'merge' && chosen.length < 2) { setErr('Tick at least two categories to merge.'); return; }
    setErr('');
    try { await onApply({ heading: name, sources: chosen.map(c => c.key) }); }
    catch (e) { setErr(e.message || 'Could not save the change.'); }
  };

  return (
    <div className="cp-mv-overlay" onClick={busy ? undefined : onClose}>
      <div className="cp-mv-sheet" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <div className="cp-mv-head">
          <h3>{mode === 'move' ? `Move ${selectedCount} medication${selectedCount === 1 ? '' : 's'} to…` : 'Merge categories'}</h3>
          <button type="button" className="cp-mv-x" onClick={onClose} disabled={busy} aria-label="Close"><X size={20} /></button>
        </div>
        <p className="cp-mv-hint">
          {mode === 'move'
            ? 'Pick a category, or type a new one. This only changes where the medication is listed on this condition.'
            : 'Tick the categories to combine, then choose the name to keep. Medications from all of them end up together.'}
        </p>
        {mode === 'merge' && (
          <div className="cp-mv-list">
            {categories.map(c => (
              <button key={c.key} type="button" className={`cp-mv-row ${picked.has(c.key) ? 'is-on' : ''}`} onClick={() => togglePick(c.key)}>
                <SelectBox checked={picked.has(c.key)} />
                <span className="cp-mv-name">{sentenceCase(c.key)}</span>
                <span className="cp-cat-count">{c.count}</span>
              </button>
            ))}
          </div>
        )}
        {mode === 'move' && (
          <div className="cp-mv-list">
            {categories.map(c => (
              <button key={c.key} type="button" className={`cp-mv-row ${target === c.key ? 'is-on' : ''}`} onClick={() => setTarget(c.key)}>
                <span className="cp-mv-radio" aria-hidden="true">{target === c.key && <i />}</span>
                <span className="cp-mv-name">{sentenceCase(c.key)}</span>
                <span className="cp-cat-count">{c.count}</span>
              </button>
            ))}
          </div>
        )}
        <label className="cp-mv-label" htmlFor="cp-mv-name">{mode === 'move' ? 'Or a new category name' : 'Keep this name'}</label>
        {mode === 'merge' && chosen.length > 0 && (
          <div className="cp-mv-chips">
            {chosen.map(c => (
              <button key={c.key} type="button" className={`cp-mv-chip ${target === c.key ? 'is-on' : ''}`} onClick={() => setTarget(c.key)}>{sentenceCase(c.key)}</button>
            ))}
          </div>
        )}
        <input id="cp-mv-name" className="cp-mv-input" value={target} onChange={e => setTarget(e.target.value)}
          placeholder={mode === 'move' ? 'e.g. Alpha-1 blockers' : 'Category name'} />
        {err && <p className="cp-mv-err">{err}</p>}
        <div className="cp-mv-actions">
          <button type="button" className="cp-sel-btn is-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="button" className="cp-sel-btn is-primary" onClick={submit} disabled={busy}>
            {busy ? 'Saving…' : mode === 'move' ? 'Move' : 'Merge'}
          </button>
        </div>
      </div>
    </div>
  );
}

function MedicationsCard({ buckets, conditionName, conditionId, classRecords }) {
  const { isAdmin } = useAuth();
  const classNotes = useMemo(() => classNotesFor(classRecords, conditionId), [classRecords, conditionId]);
  const adminTools = isAdmin ? <MedsToolsDropdown conditionId={conditionId} conditionName={conditionName} /> : null;
  const [openCats, setOpenCats] = useState(null); // null = first group open by default

  const { groups, regimens, comboNames } = useMemo(() => {
    const map = new Map();
    const saved = new Map(); // heading -> lowest paste order, to keep the pasted heading order
    const add = (drug, role) => {
      const g = drug.condition_groups?.[conditionId];
      const cat = g?.heading || getTreatmentCategory(drug) || (getDisplayDrugClass(drug) || '').trim() || OTHER;
      if (g?.heading) saved.set(cat, Math.min(saved.get(cat) ?? Infinity, g.hOrder || 0));
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push({ drug, role, sub: g?.sub || '', order: g?.order ?? Infinity });
    };
    buckets.main.forEach(d => add(d, 'main'));
    buckets.adjunct.forEach(d => add(d, 'adjunct'));
    // A drug class with no drugs of its own listed here is shown as a heading
    // with its write-up, never as a drug row.
    classNotes.forEach(c => {
      const g = c.condition_groups?.[conditionId];
      const cat = g?.heading || (getDisplayDrugClass(c) || '').trim() || OTHER;
      if (g?.heading) saved.set(cat, Math.min(saved.get(cat) ?? Infinity, g.hOrder || 0));
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push({ drug: null, note: c, role: 'note', sub: g?.sub || '', order: g?.order ?? Infinity });
    });

    const rank = (c) => {
      if (saved.has(c)) return -1000 + saved.get(c); // pasted headings first, in pasted order
      const i = TREATMENT_CATEGORY_ORDER.indexOf(c); return i === -1 ? 1000 : i;
    };
    const sorted = [...map.entries()]
      .map(([cat, items]) => [cat, items.sort((a, b) =>
        (a.order - b.order || 0) ||
        (a.role === b.role ? 0 : a.role === 'main' ? -1 : 1) ||
        ((a.drug || a.note).generic_name || '').localeCompare((b.drug || b.note).generic_name || '', 'en', { sensitivity: 'base' }))])
      .sort((a, b) => (rank(a[0]) - rank(b[0])) || ((a[0] === OTHER) - (b[0] === OTHER)) || a[0].localeCompare(b[0]));

    const names = new Set();
    (buckets.combination || []).forEach(r => {
      (Array.isArray(r.combination_components) ? r.combination_components : [])
        .map(c => (typeof c === 'string' ? c : c?.name)).filter(Boolean)
        .forEach(n => names.add(norm(n)));
    });
    return { groups: sorted, regimens: buckets.combination || [], comboNames: names };
  }, [buckets, conditionId, classNotes]);

  const allKeys = [...groups.map(([c]) => c), ...(regimens.length ? [REGIMENS] : [])];
  // Admin-only bulk select / delete.
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [deleting, setDeleting] = useState(false);
  const [delProgress, setDelProgress] = useState('');
  const selectable = useMemo(() => {
    const byId = new Map();
    groups.forEach(([, items]) => items.forEach(({ drug }) => { if (drug) byId.set(drug.id, drug); }));
    regimens.forEach(r => byId.set(r.id, r));
    return [...byId.values()].filter(d => !d._seed);
  }, [groups, regimens]);
  const sel = isAdmin ? {
    on: selectMode,
    ids: selectedIds,
    toggle: (id) => setSelectedIds(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; }),
  } : null;
  const allSelected = selectable.length > 0 && selectable.every(d => selectedIds.has(d.id));
  const exitSelect = () => { setSelectMode(false); setSelectedIds(new Set()); setSheet(null); };

  // ── Admin: move drugs to another category / merge categories ─────────────
  const [sheet, setSheet] = useState(null); // null | 'move' | 'merge'
  const [regrouping, setRegrouping] = useState(false);
  const categoryList = useMemo(() => groups.map(([key, items]) => ({ key, count: items.filter(x => !x.note).length })), [groups]);
  const groupOf = (x) => (x.drug || x.note)?.condition_groups?.[conditionId];
  // Where a heading sorts: its saved position, or after all saved headings.
  const headingPos = (heading) => {
    let saved = null; let maxPos = -1;
    groups.forEach(([, items]) => items.forEach(x => {
      const g = groupOf(x);
      if (!g?.heading) return;
      maxPos = Math.max(maxPos, g.hOrder || 0);
      if (g.heading.toLowerCase() === heading.toLowerCase() && saved === null) saved = g.hOrder || 0;
    }));
    return saved !== null ? saved : maxPos + 1;
  };
  const applyRegroup = async ({ heading, sources }) => {
    // Reuse an existing category's exact spelling if the typed name matches one.
    const existing = categoryList.find(c => c.key.toLowerCase() === heading.toLowerCase());
    const name = existing ? existing.key : heading;
    const byId = new Map();
    groups.forEach(([cat, items]) => items.forEach(x => {
      const rec = x.drug || x.note;
      if (!rec || rec._seed) return;
      const inScope = sheet === 'move' ? (x.drug && selectedIds.has(x.drug.id)) : sources.includes(cat);
      if (inScope) byId.set(rec.id, { id: rec.id, group: groupOf(x) });
    }));
    const items = [...byId.values()];
    if (!items.length) throw new Error('Nothing to change: built-in sample medications cannot be moved.');
    setRegrouping(true);
    try {
      await setConditionHeadings({ conditionId, items, heading: name, hOrder: headingPos(name), clearSub: sheet === 'move' });
      exitSelect();
    } finally { setRegrouping(false); }
  };
  // ── Admin: rename / delete a whole drug class (category) ─────────────────
  const [catBusy, setCatBusy] = useState(false);
  const renameCategory = async (cat, items) => {
    if (catBusy) return;
    const typed = window.prompt('Edit drug class name:', sentenceCase(cat));
    const heading = String(typed || '').trim();
    if (!heading || heading === cat || heading === sentenceCase(cat)) return;
    const existing = categoryList.find(c => c.key.toLowerCase() === heading.toLowerCase());
    const name = existing ? existing.key : heading;
    const recs = items.map(x => ({ rec: x.drug || x.note, g: groupOf(x) })).filter(({ rec }) => rec && !rec._seed);
    if (!recs.length) { window.alert('Built-in sample medications cannot be renamed here.'); return; }
    const own = recs.find(({ g }) => g?.heading);
    const hOrder = existing ? headingPos(name) : (own ? (own.g.hOrder || 0) : headingPos(name));
    setCatBusy(true);
    try {
      await setConditionHeadings({ conditionId, items: recs.map(({ rec, g }) => ({ id: rec.id, group: g })), heading: name, hOrder, clearSub: false });
    } catch (err) { window.alert(`Could not rename: ${err.message || err}`); }
    setCatBusy(false);
  };
  const deleteCategory = async (cat, items) => {
    if (catBusy) return;
    const targets = items.map(x => x.drug || x.note).filter(r => r && !r._seed);
    if (!targets.length) { window.alert('Built-in sample medications cannot be removed here.'); return; }
    if (!window.confirm(`Remove the drug class "${sentenceCase(cat)}" from this condition?\n\nIts ${targets.length} item${targets.length === 1 ? '' : 's'} will only be removed from this condition's list. ${targets.length === 1 ? 'It stays' : 'They stay'} in the system and under any other conditions.`)) return;
    setCatBusy(true);
    const failed = [];
    for (const t of targets) {
      try { await removeDrugFromCondition({ id: t.id, conditionId }); }
      catch (err) { failed.push(`${t.generic_name}: ${err.message || err}`); }
    }
    setCatBusy(false);
    if (failed.length) window.alert(`${targets.length - failed.length} removed. ${failed.length} failed:\n\n${failed.slice(0, 5).join('\n')}`);
  };
  const deleteSelected = async () => {
    const targets = selectable.filter(d => selectedIds.has(d.id));
    if (!targets.length || deleting) return;
    if (!window.confirm(`Remove ${targets.length} item${targets.length === 1 ? '' : 's'} from this condition?\n\n${targets.length === 1 ? 'It stays' : 'They stay'} in the system and under any other conditions, so ${targets.length === 1 ? 'it' : 'they'} can be added back whenever needed.`)) return;
    setDeleting(true);
    const failed = [];
    for (let i = 0; i < targets.length; i++) {
      setDelProgress(`Removing ${i + 1} of ${targets.length}…`);
      try { await removeDrugFromCondition({ id: targets[i].id, conditionId }); }
      catch (err) { failed.push(`${targets[i].generic_name}: ${err.message || err}`); }
    }
    setDelProgress('');
    setDeleting(false);
    if (failed.length) {
      window.alert(`${targets.length - failed.length} removed. ${failed.length} failed:\n\n${failed.slice(0, 5).join('\n')}`);
      setSelectedIds(new Set(targets.filter(d => failed.some(f => f.startsWith(`${d.generic_name}:`))).map(d => d.id)));
    } else {
      exitSelect();
    }
  };

  // Every dropdown starts closed until it is tapped.
  const open = selectMode ? new Set(allKeys) : (openCats || new Set());
  const toggle = (key) => {
    if (selectMode) return; // everything stays open while selecting
    const next = new Set(open);
    if (next.has(key)) next.delete(key); else next.add(key);
    setOpenCats(next);
  };
  const closeCat = (key) => {
    if (selectMode) return;
    const next = new Set(open);
    next.delete(key);
    setOpenCats(next);
  };

  // Tapping anywhere outside an open dropdown closes it. Uses click (not
  // pointerdown) so scrolling with a finger does not close anything. A tap
  // inside a dropdown only keeps that one open.
  const anyOpen = !!openCats && openCats.size > 0;
  useEffect(() => {
    if (!anyOpen || selectMode) return undefined;
    const onClick = (e) => {
      const inside = e.target.closest ? e.target.closest('.cp-cat[data-cat-key]') : null;
      const keep = inside ? inside.getAttribute('data-cat-key') : null;
      setOpenCats(prev => {
        if (!prev || prev.size === 0) return prev;
        const next = new Set([...prev].filter(k => k === keep));
        return next.size === prev.size ? prev : next;
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [anyOpen, selectMode]);

  // Select icon, shown inside the "Medications Used for this Condition" header card.
  const selectIcon = isAdmin && !selectMode ? (
    <button type="button" className="cp-sel-icon" onClick={() => setSelectMode(true)} aria-label="Select medications" title="Select">
      <ListChecks size={16} strokeWidth={2.4} />
    </button>
  ) : null;

  if (allKeys.length === 0) {
    return (
      <section className="cp-card">
        <h2 className="cp-card-title"><span className="cp-card-icon"><Pill size={30} strokeWidth={2.4} /></span>Medications Used for this Condition</h2>
        <p className="cp-empty">No medications have been linked to this condition yet.</p>
        {adminTools}
      </section>
    );
  }

  return (
    <section className="cp-card" id="cp-treatment">
      <div className="cp-meds-hero">
        <span className="cp-meds-icon" aria-hidden="true"><Pill size={30} strokeWidth={2.2} style={{ transform: 'rotate(-45deg)' }} /></span>
        <div className="cp-meds-text">
          <h2 className="cp-meds-title">Medications Used for this Condition</h2>
          <p className="cp-meds-sub">Organised by treatment category</p>
        </div>
        <div className="cp-meds-strip">
          <span className="cp-meds-chip"><i className="cp-dot is-a" /><b>{groups.reduce((n, [, items]) => n + items.filter(x => !x.note).length, 0) + regimens.length}</b> medications</span>
          <span className="cp-meds-chip"><i className="cp-dot is-b" /><b>{groups.length}</b> {groups.length === 1 ? 'category' : 'categories'}</span>
          {selectIcon}
        </div>
      </div>

      {isAdmin && selectMode && (
        <div className="cp-sel-bar" role="toolbar" aria-label="Bulk actions">
          <button type="button" className="cp-sel-btn" disabled={deleting}
            onClick={() => setSelectedIds(allSelected ? new Set() : new Set(selectable.map(d => d.id)))}>
            <ListChecks size={16} strokeWidth={2.4} /> {allSelected ? 'Clear all' : `Select all (${selectable.length})`}
          </button>
          <button type="button" className="cp-sel-btn" disabled={deleting || selectedIds.size === 0} onClick={() => setSheet('move')}>
            <MoveRight size={15} strokeWidth={2.4} /> Move ({selectedIds.size})
          </button>
          <button type="button" className="cp-sel-btn" disabled={deleting || groups.length < 2} onClick={() => setSheet('merge')}>
            <GitMerge size={15} strokeWidth={2.4} /> Merge
          </button>
          <button type="button" className="cp-sel-btn is-danger" disabled={deleting || selectedIds.size === 0} onClick={deleteSelected}>
            <Trash2 size={15} strokeWidth={2.4} /> {delProgress || `Remove (${selectedIds.size})`}
          </button>
          <button type="button" className="cp-sel-btn is-ghost" disabled={deleting} onClick={exitSelect}>Cancel</button>
        </div>
      )}

      <div className="cp-cats">
        {groups.map(([cat, items], gi) => (
          <CategoryGroup key={cat} catKey={cat} title={sentenceCase(cat)} count={items.filter(x => !x.note).length} open={open.has(cat)} onToggle={() => toggle(cat)}
            onClose={() => closeCat(cat)} canDoubleTap={!selectMode}
            actions={isAdmin && !selectMode ? (
              <>
                <button type="button" className="cp-cat-act" disabled={catBusy} onClick={() => renameCategory(cat, items)} aria-label={`Edit ${sentenceCase(cat)}`} title="Edit drug class">
                  <Pencil size={14} strokeWidth={2.4} />
                </button>
                <button type="button" className="cp-cat-act is-del" disabled={catBusy} onClick={() => deleteCategory(cat, items)} aria-label={`Remove ${sentenceCase(cat)} from this condition`} title="Remove drug class from this condition">
                  <Trash2 size={14} strokeWidth={2.4} />
                </button>
              </>
            ) : null}>
            {items.map(({ drug, note, role, sub }, i) => (
              <React.Fragment key={drug ? drug.id : `note-${note.id}`}>
                {sub !== (items[i - 1]?.sub || '') && (sub || items[i - 1]?.sub) && <div className="cp-sub-head">{sub || 'Other'}</div>}
                {note ? <ClassNote cls={note} /> : (
                  <DrugRow drug={drug} role={role} inCombination={comboNames.has(norm(drug.generic_name))} sel={sel} conditionId={conditionId} />
                )}
              </React.Fragment>
            ))}
          </CategoryGroup>
        ))}
        {regimens.length > 0 && (
          <CategoryGroup catKey={REGIMENS} title={REGIMENS} count={regimens.length} open={open.has(REGIMENS)} onToggle={() => toggle(REGIMENS)}
            onClose={() => closeCat(REGIMENS)} canDoubleTap={!selectMode}>
            {regimens.map(r => <RegimenRow key={r.id} regimen={r} sel={sel} conditionId={conditionId} />)}
          </CategoryGroup>
        )}
      </div>

      {adminTools}

      {isAdmin && sheet && (
        <RegroupSheet mode={sheet} categories={categoryList} selectedCount={selectedIds.size}
          busy={regrouping} onClose={() => setSheet(null)} onApply={applyRegroup} />
      )}

      {!isAdmin && (
        <div className="cp-note" role="note">
          <Info size={22} strokeWidth={2.2} />
          <p>Treatment options may vary based on individual patient factors. Always refer to current clinical guidelines.</p>
        </div>
      )}
    </section>
  );
}

// Everything known about a condition, in reading order. Shown inside the
// About card when it is opened.
const DETAIL_SECTIONS = [
  ['types', 'Types'],
  ['organRelated', 'Organ System Involved'],
  ['etiology', 'Etiology'],
  ['pathology', 'Pathophysiology'],
  ['clinicalManifestation', 'Clinical Manifestation'],
  ['diagnosis', 'Diagnosis and Investigation'],
  ['management', 'Medical Management'],
  ['surgicalManagement', 'Surgical Management'],
  ['nursingDiagnosis', 'Nursing Diagnosis'],
  ['nursingConsideration', 'Nursing Consideration'],
];


// Admin: edit a condition's name and every clinical-information section.
const EDIT_FIELDS = [['introduction', 'About this Condition'], ...DETAIL_SECTIONS];

function EditConditionModal({ systemId, condition, info, onClose, onMoved }) {
  const [targetSystem, setTargetSystem] = useState(systemId);
  const [label, setLabel] = useState(condition.label || '');
  const [vals, setVals] = useState(() => {
    const o = {};
    EDIT_FIELDS.forEach(([k]) => { o[k] = typeof info?.[k] === 'string' ? info[k] : ''; });
    return o;
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const save = async () => {
    setErr('');
    if (!label.trim()) { setErr('Condition name cannot be empty.'); return; }
    setBusy(true);
    try {
      const renamed = label.trim() !== (condition.label || '');
      if (renamed && targetSystem === systemId) await renameCondition(systemId, condition.id, label);
      const changed = {};
      EDIT_FIELDS.forEach(([k]) => {
        if ((vals[k] || '').trim() !== (typeof info?.[k] === 'string' ? info[k].trim() : '')) changed[k] = vals[k].trim();
      });
      if (Object.keys(changed).length) await saveConditionClinicalInfo(condition.id, changed);
      if (targetSystem !== systemId) {
        await moveCondition(systemId, targetSystem, { ...condition, label: label.trim() });
        onMoved?.(targetSystem);
        return;
      }
      onClose();
    } catch (e) {
      setErr(e.message || 'Could not save changes.');
      setBusy(false);
    }
  };

  return (
    <div className="cp-mv-overlay" onClick={busy ? undefined : onClose}>
      <div className="cp-mv-sheet" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <div className="cp-mv-head">
          <h3>Edit condition</h3>
          <button type="button" className="cp-mv-x" onClick={onClose} disabled={busy} aria-label="Close"><X size={20} /></button>
        </div>
        <label className="cp-mv-label" htmlFor="cp-ed-name" style={{ marginTop: 12 }}>Condition name</label>
        <input id="cp-ed-name" className="cp-mv-input" value={label} onChange={e => setLabel(e.target.value)} disabled={busy} />
        <label className="cp-mv-label" htmlFor="cp-ed-system" style={{ marginTop: 12 }}>System it belongs to</label>
        <select id="cp-ed-system" className="cp-mv-input" value={targetSystem} onChange={e => setTargetSystem(e.target.value)} disabled={busy}>
          {ANATOMICAL_SYSTEMS.map(sys => <option key={sys.id} value={sys.id}>{sys.name}</option>)}
        </select>
        {EDIT_FIELDS.map(([k, name]) => (
          <div key={k}>
            <label className="cp-mv-label" htmlFor={`cp-ed-${k}`} style={{ marginTop: 12 }}>{name}</label>
            <textarea
              id={`cp-ed-${k}`} className="cp-mv-input" rows={k === 'introduction' ? 5 : 4}
              value={vals[k]} onChange={e => setVals(v => ({ ...v, [k]: e.target.value }))} disabled={busy}
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>
        ))}
        {err && <p className="cp-mv-err">{err}</p>}
        <div className="cp-mv-actions">
          <button type="button" className="cp-sel-btn is-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="button" className="cp-sel-btn is-primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
}

function isApplicable(key, body) {
  if (!body) return false;
  if (key === 'types') return !hasNoDistinctTypes(body);
  if (key === 'surgicalManagement') return !hasNoSurgicalManagement(body);
  return true;
}

export default function ConditionProfilePage() {
  const { systemId, conditionId } = useParams();
  const navigate = useNavigate();
  const { drugs, classRecords } = useDrugs();
  const { customConditionsBySystem, hiddenConditionIdsBySystem, labelOverridesBySystem, loading: condLoading } = useCustomConditions();
  const { clinicalInfoByCondition, imagesByCondition } = useConditionClinicalInfo();

  const { isAdmin } = useAuth();
  const [editing, setEditing] = useState(false);
  const [queryParams] = useSearchParams();
  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutRef = useRef(null);
  const aboutDoubleTap = useDoubleTapClose(aboutOpen, () => setAboutOpen(false));

  // Tapping anywhere outside the About card closes it. Uses click, not
  // pointerdown, so scrolling with a finger on the page does not close it.
  useEffect(() => {
    if (!aboutOpen) return undefined;
    const onClick = (e) => {
      if (aboutRef.current && !aboutRef.current.contains(e.target)) setAboutOpen(false);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [aboutOpen]);
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState('');
  const { isFav, toggle: toggleFav } = useFavourites();
  const favKey = conditionFavKey(systemId, conditionId);
  const saved = isFav('condition', favKey);

  const system = useMemo(() => ANATOMICAL_SYSTEMS.find(s => s.id === systemId) || null, [systemId]);

  const grouped = useMemo(() => groupDrugsByCondition(
    drugs || [], systemId,
    customConditionsBySystem?.[systemId] || [],
    hiddenConditionIdsBySystem?.[systemId] || [],
    labelOverridesBySystem?.[systemId] || {},
  ), [drugs, systemId, customConditionsBySystem, hiddenConditionIdsBySystem, labelOverridesBySystem]);
  const entry = useMemo(() => grouped.get(conditionId) || null, [grouped, conditionId]);

  // Deep links from the Recently viewed long-press menu: ?edit=1 (admin) and ?go=treatment.
  const wantsEdit = queryParams.get('edit') === '1';
  const wantsTreatment = queryParams.get('go') === 'treatment';
  const hasEntry = !!entry?.condition;
  useEffect(() => { if (wantsEdit && isAdmin && hasEntry) setEditing(true); }, [wantsEdit, isAdmin, hasEntry]);
  useEffect(() => {
    if (!wantsTreatment || !hasEntry) return undefined;
    const t = setTimeout(() => document.getElementById('cp-treatment')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
    return () => clearTimeout(t);
  }, [wantsTreatment, hasEntry]);


  const buckets = useMemo(() => {
    if (!entry) return { main: [], adjunct: [], combination: [] };
    return classifyDrugsByRole(entry.drugs, entry.condition);
  }, [entry]);

  const { user } = useAuth();
  const foundEntry = !!entry;
  useEffect(() => {
    if (foundEntry && systemId && conditionId) recordRecentCondition(systemId, conditionId, user?.uid);
  }, [foundEntry, systemId, conditionId, user?.uid]);

  const info = clinicalInfoByCondition?.[conditionId] || null;
  const systemName = (system?.name || systemId || '').split(' & ')[0];

  const toggleSaved = () => {
    if (!entry) return;
    toggleFav({
      type: 'condition', refId: favKey, systemId, conditionId,
      name: entry.condition.label, subtitle: systemName,
    });
  };

  const share = async () => {
    if (!entry || sharing) return;
    setSharing(true);
    setShareError('');
    try {
      await shareConditionNotePdf({ id: systemId, name: system?.name }, entry.condition, entry.drugs, info, imagesByCondition?.[entry.condition.id]);
    } catch (e) {
      setShareError(e.message || 'Could not share this condition.');
    } finally {
      setSharing(false);
    }
  };

  const [sharingWord, setSharingWord] = useState(false);
  const shareWord = async () => {
    if (!entry || sharingWord) return;
    setSharingWord(true);
    setShareError('');
    try {
      await shareConditionNoteDocx({ id: systemId, name: system?.name }, entry.condition, entry.drugs, info, imagesByCondition?.[entry.condition.id]);
    } catch (e) {
      setShareError(e.message || 'Could not share this condition as a Word document.');
    } finally {
      setSharingWord(false);
    }
  };

  // ?share=pdf|word (from the Recently viewed menu): share once the page has its data.
  const autoShare = queryParams.get('share');
  const autoShared = useRef(false);
  useEffect(() => {
    if (!autoShare || autoShared.current || !entry || condLoading) return undefined;
    const t = setTimeout(() => {
      if (autoShared.current) return;
      autoShared.current = true;
      if (autoShare === 'word') shareWord(); else if (autoShare === 'pdf') share();
    }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoShare, entry, condLoading]);

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate('/conditions'));

  const detailSections = DETAIL_SECTIONS.filter(([key]) => isApplicable(key, info?.[key]));

  let content;
  if (!entry && condLoading) {
    content = <p className="cp-empty">Loading condition...</p>;
  } else if (!entry) {
    content = (
      <section className="cp-card">
        <h2 className="cp-card-title">Condition not found</h2>
        <p className="cp-empty">This condition may have been renamed or removed. <Link to="/conditions" className="cp-link">Browse all conditions</Link></p>
      </section>
    );
  } else {
    content = (
      <>
        <section className="cp-card cp-about" ref={aboutRef} onClickCapture={aboutDoubleTap}>
          <button type="button" className="cp-about-head" onClick={() => setAboutOpen(o => !o)} aria-expanded={aboutOpen}>
            <span className="cp-about-main">
              <span className="cp-card-title"><span className="cp-card-icon"><Info size={30} strokeWidth={2.2} /></span>About this Condition</span>
              {info?.introduction
                ? <span className={`cp-about-text ${aboutOpen ? 'is-open' : ''}`}>{renderAiText(info.introduction, { clinical: true })}</span>
                : <span className="cp-about-text is-open">Clinical details have not been added for this condition yet.</span>}
            </span>
            {info?.introduction && (aboutOpen ? <ChevronUp size={22} strokeWidth={2.6} className="cp-about-chev" /> : <ChevronRight size={22} strokeWidth={2.6} className="cp-about-chev" />)}
          </button>
          {aboutOpen && detailSections.length > 0 && (
            <div className="cp-detail">
              {detailSections.map(([key, label]) => (
                <div key={key} className="cp-detail-section">
                  <h3>{label}</h3>
                  <div className="cp-prose">{renderAiText(info[key], { clinical: true })}</div>
                </div>
              ))}
            </div>
          )}
        </section>
        {/* Admin only (the component hides itself for everyone else) */}
        <ConditionGoogleInfo condition={entry.condition} systemName={systemName} existingInfo={info} className="mt-3" />
        <MedicationsCard buckets={buckets} conditionName={entry?.condition?.label} conditionId={entry?.condition?.id} classRecords={classRecords} />
      </>
    );
  }

  const bottomTabs = [
    { to: '/', label: 'Home', icon: <Home size={30} strokeWidth={2} />, active: true },
    { to: '/browse', label: 'Search', icon: <Search size={30} strokeWidth={2} /> },
    { to: '/favourites', label: 'Favourites', icon: <Heart size={30} strokeWidth={2} /> },
    { to: '/more', label: 'Profile', icon: <User size={30} strokeWidth={2} /> },
  ];

  return (
    <div className="cp-screen">
      <header className="cp-bar">
        <button type="button" className="cp-bar-back" onClick={goBack}><ChevronLeft size={30} strokeWidth={2.4} />Back</button>
        <Link to="/" className="cp-bar-brand" aria-label="MedIndex home"><Activity size={40} strokeWidth={2.2} />MedIndex</Link>
        <div className="cp-bar-actions">
          <button type="button" className={`cp-bar-btn ${saved ? 'is-saved' : ''}`} onClick={toggleSaved} disabled={!entry} aria-pressed={saved} aria-label={saved ? 'Remove from favourites' : 'Save to favourites'}>
            <Heart size={36} strokeWidth={2} fill={saved ? 'currentColor' : 'none'} />
          </button>
          <button type="button" className="cp-bar-btn" onClick={shareWord} disabled={!entry || sharingWord} aria-label="Share condition as Word document">
            <FileText size={34} strokeWidth={2} />
          </button>
          <button type="button" className="cp-bar-btn" onClick={share} disabled={!entry || sharing} aria-label="Share condition">
            <Share2 size={34} strokeWidth={2} />
          </button>
        </div>
      </header>

      <main className="cp-main">
        <div className="cp-top">
        <div className="cp-hero">
          <span className="cp-hero-icon" aria-hidden="true">{entry?.condition?.icon || '🩺'}</span>
          <div className="cp-hero-text">
            <h1>{entry?.condition?.label || 'Condition'}</h1>
            <div className="cp-badges">
              <Link to={`/system/${systemId}`} className="cp-badge is-system">{systemName}</Link>
              <span className="cp-badge is-profile"><span className="cp-badge-check"><Check size={16} strokeWidth={3.4} /></span>Condition Profile</span>
              {isAdmin && entry?.condition && (
                <button type="button" className="cp-edit-btn" onClick={() => setEditing(true)} aria-label="Edit condition" title="Edit condition">
                  <Pencil size={20} strokeWidth={2.4} />
                </button>
              )}
            </div>
          </div>
        </div>
        {shareError && <p className="cp-error" role="alert">{shareError}</p>}

        </div>

        <div className="cp-content">
          {entry?.condition && (
            <ConditionImagesPanel hero framed condition={entry.condition} images={imagesByCondition?.[entry.condition.id]} />
          )}
          {content}
        </div>
      </main>

      {editing && entry?.condition && (
        <EditConditionModal systemId={systemId} condition={entry.condition} info={info} onClose={() => setEditing(false)}
          onMoved={(sid) => { setEditing(false); navigate(`/condition/${sid}/${entry.condition.id}`, { replace: true }); }} />
      )}

      <nav className="cp-nav" aria-label="Main">
        {bottomTabs.map(t => (
          <Link key={t.label} to={t.to} className={`cp-nav-item ${t.active ? 'is-active' : ''}`} aria-current={t.active ? 'page' : undefined}>
            {t.icon}
            <span>{t.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
