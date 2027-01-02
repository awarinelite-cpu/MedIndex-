// src/pages/AdminCategoriesPage.js
// Admin-only, stage two of the classification restructure: link each official class
// to its therapeutic categories. Suggested defaults can be edited; nothing is written
// until Apply is confirmed. Only drugs already carrying a class_id are affected.
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Tags, Search, Check, X } from 'lucide-react';
import { useDrugs } from '../hooks/useDrugs';
import { DRUG_CLASSES, THERAPEUTIC_CATEGORIES } from '../data/drugTaxonomy';
import { defaultCategoryIds } from '../data/classCategoryDefaults';
import { applyCategoryMappings } from '../utils/applyCategoryMapping';

const CAT = new Map(THERAPEUTIC_CATEGORIES.map(t => [t.id, t]));
const PAGE = 40;

export default function AdminCategoriesPage() {
  const navigate = useNavigate();
  const { drugs, loading, invalidateCache } = useDrugs({ includeClasses: true });
  const [q, setQ] = useState('');
  const [onlyUsed, setOnlyUsed] = useState(true);
  const [limit, setLimit] = useState(PAGE);
  const [edits, setEdits] = useState({});       // classId -> { ids:[], approved }
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const counts = useMemo(() => {
    const m = {};
    (drugs || []).forEach(d => { if (d.class_id) m[d.class_id] = (m[d.class_id] || 0) + 1; });
    return m;
  }, [drugs]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return DRUG_CLASSES.filter(c => (!onlyUsed || counts[c.id]) && (!needle || c.name.toLowerCase().includes(needle)));
  }, [q, onlyUsed, counts]);

  const idsOf = (c) => edits[c.id]?.ids ?? defaultCategoryIds(c.id);
  const approvedOf = (c) => edits[c.id]?.approved ?? false;
  const setEdit = (c, patch) => setEdits(p => ({ ...p, [c.id]: { ids: idsOf(c), approved: approvedOf(c), ...p[c.id], ...patch } }));

  const approved = DRUG_CLASSES.filter(c => approvedOf(c) && idsOf(c).length && counts[c.id]);
  const approvedDrugs = approved.reduce((n, c) => n + counts[c.id], 0);

  const selectable = rows.filter(c => counts[c.id] && idsOf(c).length);
  const allSelected = selectable.length > 0 && selectable.every(c => approvedOf(c));
  const toggleAll = () => {
    const on = !allSelected;
    setEdits(p => {
      const next = { ...p };
      selectable.forEach(c => { next[c.id] = { ...p[c.id], ids: idsOf(c), approved: on }; });
      return next;
    });
  };

  const approveAllSuggested = () => {
    const next = { ...edits };
    DRUG_CLASSES.forEach(c => { if (counts[c.id] && defaultCategoryIds(c.id).length) next[c.id] = { ids: idsOf(c), approved: true }; });
    setEdits(next);
  };

  const apply = async () => {
    if (!approved.length) return;
    if (!window.confirm(`Add therapeutic categories to ${approvedDrugs} drug${approvedDrugs === 1 ? '' : 's'} across ${approved.length} class${approved.length === 1 ? '' : 'es'}?\n\nCategories are added; existing ones are never removed.`)) return;
    setBusy(true); setMsg('');
    try {
      const mappings = approved.map(c => ({ classId: c.id, categories: idsOf(c).map(id => CAT.get(id)).filter(Boolean) }));
      const res = await applyCategoryMappings(mappings, drugs);
      setMsg(`Done: ${res.drugsUpdated} drugs updated.`);
      setEdits({});
      invalidateCache?.();
    } catch (e) { setMsg(`Failed: ${e.message || 'unknown error'}`); }
    setBusy(false);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 pb-32">
      <div className="flex items-center gap-2 mb-1">
        <button type="button" onClick={() => navigate('/admin')} className="p-2 -ml-2 rounded-full text-gray-600" aria-label="Back to Admin Portal"><ArrowLeft className="w-5 h-5" /></button>
        <Tags className="w-6 h-6 text-teal-600" />
        <h1 className="text-xl font-extrabold text-gray-900">Therapeutic categories</h1>
      </div>
      <p className="text-sm text-gray-500 mb-3">
        Each class has suggested categories (a drug can belong to several). Edit them, tick the classes you approve, then press Apply. Only drugs already moved onto an official class (on the Classification page) are affected.
      </p>

      <div className="relative mb-2">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input type="search" value={q} onChange={e => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Search classes…"
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 bg-white text-sm" />
      </div>
      <div className="flex items-center justify-between mb-3 text-xs">
        <label className="inline-flex items-center gap-1.5 font-semibold text-gray-600">
          <input type="checkbox" checked={onlyUsed} onChange={e => { setOnlyUsed(e.target.checked); setLimit(PAGE); }} /> Only classes that have drugs
        </label>
        <button type="button" onClick={approveAllSuggested} className="font-bold underline text-primary-700">Approve all suggestions</button>
      </div>

      {selectable.length > 0 && (
        <label className="flex items-center gap-2 mb-2 text-xs font-bold text-gray-700">
          <input type="checkbox" checked={allSelected} onChange={toggleAll} />
          {allSelected ? 'Clear all' : 'Select all'} ({selectable.length} in this list)
        </label>
      )}
      {loading && <p className="text-sm text-gray-500">Loading…</p>}
      {!loading && rows.length === 0 && (
        <p className="text-sm text-gray-500">{onlyUsed ? 'No drugs are on an official class yet. Apply mappings on the Classification page first, or untick the box above.' : 'Nothing found.'}</p>
      )}

      <ul className="space-y-2">
        {rows.slice(0, limit).map(c => {
          const ids = idsOf(c);
          const avail = THERAPEUTIC_CATEGORIES.filter(t => !ids.includes(t.id));
          const n = counts[c.id] || 0;
          return (
            <li key={c.id} className={`rounded-xl border p-3 bg-white ${approvedOf(c) && n ? 'border-emerald-300' : 'border-gray-200'}`}>
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900">{c.name}</p>
                  <p className="text-xs text-gray-500">{n} drug{n === 1 ? '' : 's'} on this class</p>
                </div>
                <label className={`shrink-0 inline-flex items-center gap-1 text-xs font-bold ${!n || !ids.length ? 'opacity-40' : ''}`}>
                  <input type="checkbox" checked={approvedOf(c) && n > 0 && ids.length > 0} disabled={!n || !ids.length}
                    onChange={e => setEdit(c, { approved: e.target.checked })} /> Approve
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {ids.map(id => (
                  <span key={id} className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold">
                    {CAT.get(id)?.name}
                    <button type="button" aria-label={`Remove ${CAT.get(id)?.name}`} onClick={() => setEdit(c, { ids: ids.filter(x => x !== id) })}><X className="w-3 h-3" /></button>
                  </span>
                ))}
                {!ids.length && <span className="text-xs text-gray-400">No category suggested, add one →</span>}
                <select value="" aria-label="Add category" onChange={e => e.target.value && setEdit(c, { ids: [...ids, e.target.value] })}
                  className="text-xs border border-gray-300 rounded-full px-2 py-1 bg-white max-w-[9rem]">
                  <option value="">+ Add</option>
                  {avail.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            </li>
          );
        })}
      </ul>
      {rows.length > limit && (
        <button type="button" onClick={() => setLimit(l => l + PAGE)} className="w-full mt-3 py-2.5 rounded-xl border border-gray-300 text-sm font-bold text-gray-700">Show more ({rows.length - limit} left)</button>
      )}

      <div className="fixed left-0 right-0 bottom-16 z-30 px-4 pointer-events-none">
        <div className="max-w-3xl mx-auto rounded-2xl border border-gray-200 bg-white shadow-lg p-3 flex items-center gap-3 pointer-events-auto">
          <div className="flex-1 min-w-0 text-xs text-gray-600">
            {msg ? <span className="font-semibold text-gray-800">{msg}</span> : <><b>{approved.length}</b> classes approved · {approvedDrugs} drugs</>}
          </div>
          <button type="button" onClick={apply} disabled={busy || approved.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-600 text-white text-sm font-bold disabled:opacity-40">
            <Check className="w-4 h-4" /> {busy ? 'Applying…' : 'Apply'}
          </button>
        </div>
      </div>
    </div>
  );
}
