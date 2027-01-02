// src/pages/AdminClassificationPage.js
// Admin-only: move the drug database onto the official classification
// (149 primary classes with subclasses, from MedIndex_Complete_Classification_CORRECTED.csv).
// Every existing class label gets a suggested official class + subclass. Nothing is
// written until the admin approves rows and presses Apply.
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers, Search, Check } from 'lucide-react';
import { useDrugs } from '../hooks/useDrugs';
import { DRUG_CLASSES, CLASSIFICATION_RULES } from '../data/drugTaxonomy';
import { matchLabel, classById } from '../utils/classificationMatch';
import { applyClassMappings } from '../utils/applyClassMapping';
import { isNonDrugRecord } from '../utils/localDrugInteractions';

const PAGE = 40;
const CLASS_OPTIONS = [...DRUG_CLASSES].sort((a, b) => a.name.localeCompare(b.name));

export default function AdminClassificationPage() {
  const navigate = useNavigate();
  const { drugs, loading, invalidateCache } = useDrugs({ includeClasses: true });
  const [filter, setFilter] = useState('review');   // all | matched | review | unmatched | official
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [edits, setEdits] = useState({});           // label -> { classId, subclass, approved }
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [showRules, setShowRules] = useState(false);

  // One row per existing class label.
  const rows = useMemo(() => {
    const map = new Map();
    (drugs || []).forEach(d => {
      const label = (d.drug_class || '').trim();
      if (!label || d._seed) return;
      if (!map.has(label)) map.set(label, { label, count: 0, subs: {} });
      const r = map.get(label);
      r.count += 1;
      const s = (d.drug_subclass || '').trim();
      if (s) r.subs[s] = (r.subs[s] || 0) + 1;
    });
    return [...map.values()]
      .map(r => {
        const topSub = Object.entries(r.subs).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
        const m = matchLabel(r.label, topSub);
        const official = DRUG_CLASSES.some(c => c.id && c.name === r.label) && m.classId && classById(m.classId).name === r.label;
        return { ...r, match: m, nonDrug: isNonDrugRecord({ generic_name: r.label }), official };
      })
      .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }));
  }, [drugs]);

  const valueOf = (r) => {
    const e = edits[r.label] || {};
    const classId = e.classId !== undefined ? e.classId : r.match.classId;
    const subclass = e.subclass !== undefined ? e.subclass : (e.classId !== undefined ? '' : r.match.subclass);
    const approved = e.approved !== undefined ? e.approved : (r.match.status === 'matched' && !r.nonDrug && !r.official);
    return { classId, subclass, approved: approved && !!classId && !r.nonDrug };
  };
  const setEdit = (label, patch) => setEdits(prev => ({ ...prev, [label]: { ...prev[label], ...patch } }));

  const statusOf = (r) => (r.nonDrug ? 'nondrug' : r.official ? 'official' : r.match.status);
  const counts = useMemo(() => {
    const c = { all: rows.length, matched: 0, review: 0, unmatched: 0, official: 0, nondrug: 0 };
    rows.forEach(r => {
      const s = statusOf(r);
      if (s === 'matched') c.matched += 1; else if (s === 'suggested') c.review += 1;
      else if (s === 'unmatched') c.unmatched += 1; else if (s === 'official') c.official += 1; else c.nondrug += 1;
    });
    return c;
  }, [rows]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter(r => {
      const s = statusOf(r);
      if (filter === 'matched' && s !== 'matched') return false;
      if (filter === 'review' && s !== 'suggested') return false;
      if (filter === 'unmatched' && s !== 'unmatched') return false;
      if (filter === 'official' && s !== 'official') return false;
      if (filter === 'nondrug' && s !== 'nondrug') return false;
      return !needle || r.label.toLowerCase().includes(needle);
    });
  }, [rows, filter, q]);

  const selectable = shown.filter(r => !r.nonDrug && valueOf(r).classId);
  const allSelected = selectable.length > 0 && selectable.every(r => valueOf(r).approved);
  const toggleAll = () => {
    const on = !allSelected;
    setEdits(prev => {
      const next = { ...prev };
      selectable.forEach(r => { const v = valueOf(r); next[r.label] = { ...prev[r.label], classId: v.classId, subclass: v.subclass, approved: on }; });
      return next;
    });
  };

  const approvedRows = rows.filter(r => valueOf(r).approved);
  const approvedDrugs = approvedRows.reduce((n, r) => n + r.count, 0);

  const apply = async () => {
    if (!approvedRows.length) return;
    if (!window.confirm(`Apply ${approvedRows.length} class mapping${approvedRows.length === 1 ? '' : 's'} to ${approvedDrugs} drug${approvedDrugs === 1 ? '' : 's'}?\n\nThe drugs' class and subclass will change to the official names. This changes your database.`)) return;
    setBusy(true); setMsg('');
    try {
      const mappings = approvedRows.map(r => {
        const v = valueOf(r);
        return { label: r.label, classId: v.classId, className: classById(v.classId).name, subclass: v.subclass };
      });
      const res = await applyClassMappings(mappings, drugs);
      setMsg(`Done: ${res.drugsUpdated} drugs updated across ${res.labelsMapped} class labels.`);
      setEdits({});
      invalidateCache?.();
    } catch (e) { setMsg(`Failed: ${e.message || 'unknown error'}`); }
    setBusy(false);
  };

  const chip = (id, label) => (
    <button key={id} type="button" onClick={() => { setFilter(id); setLimit(PAGE); }}
      className={`px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap ${filter === id ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-300'}`}>
      {label} {counts[id] ?? 0}
    </button>
  );

  return (
    <div className="max-w-3xl mx-auto p-4 pb-32">
      <div className="flex items-center gap-2 mb-1">
        <button type="button" onClick={() => navigate('/admin')} className="p-2 -ml-2 rounded-full text-gray-600" aria-label="Back to Admin Portal"><ArrowLeft className="w-5 h-5" /></button>
        <Layers className="w-6 h-6 text-teal-600" />
        <h1 className="text-xl font-extrabold text-gray-900">Classification</h1>
      </div>
      <p className="text-sm text-gray-500 mb-3">
        Moves your drugs onto the official list of {DRUG_CLASSES.length} classes and their subclasses. Review each suggestion, tick the ones you approve, then press Apply.
        {' '}<button type="button" className="underline font-semibold" onClick={() => setShowRules(s => !s)}>{showRules ? 'Hide rules' : 'Show database rules'}</button>
      </p>
      {showRules && (
        <ul className="mb-3 rounded-xl border border-gray-200 bg-white p-3 text-xs text-gray-700 space-y-1.5">
          {CLASSIFICATION_RULES.map(r => <li key={r.id}><b>{r.title}:</b> {r.text}</li>)}
        </ul>
      )}

      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2">
        {chip('review', 'Review')}{chip('matched', 'Matched')}{chip('unmatched', 'Unmatched')}{chip('official', 'Already official')}{chip('nondrug', 'Non-drug')}{chip('all', 'All')}
      </div>
      <div className="relative mb-3">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input type="search" value={q} onChange={e => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Search current class names…"
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 bg-white text-sm" />
      </div>

      {loading && <p className="text-sm text-gray-500">Loading…</p>}
      {!loading && shown.length === 0 && <p className="text-sm text-gray-500">Nothing in this group.</p>}

      {selectable.length > 0 && (
        <label className="flex items-center gap-2 mb-2 text-xs font-bold text-gray-700">
          <input type="checkbox" checked={allSelected} onChange={toggleAll} />
          {allSelected ? 'Clear all' : 'Select all'} ({selectable.length} in this list)
        </label>
      )}
      <ul className="space-y-2">
        {shown.slice(0, limit).map(r => {
          const v = valueOf(r);
          const cls = v.classId ? classById(v.classId) : null;
          const s = statusOf(r);
          return (
            <li key={r.label} className={`rounded-xl border p-3 bg-white ${v.approved ? 'border-emerald-300' : 'border-gray-200'}`}>
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900 break-words">{r.label}</p>
                  <p className="text-xs text-gray-500">
                    {r.count} drug{r.count === 1 ? '' : 's'}
                    {s === 'suggested' && r.match.why && <span className="text-amber-700 font-semibold"> · {r.match.why}</span>}
                    {s === 'unmatched' && <span className="text-red-600 font-semibold"> · no match, choose below</span>}
                    {s === 'nondrug' && <span className="text-gray-600 font-semibold"> · not a drug class (rule 6): leave out</span>}
                    {s === 'official' && <span className="text-emerald-700 font-semibold"> · already an official class</span>}
                  </p>
                </div>
                <label className={`shrink-0 inline-flex items-center gap-1 text-xs font-bold ${r.nonDrug || !v.classId ? 'opacity-40' : ''}`}>
                  <input type="checkbox" checked={v.approved} disabled={r.nonDrug || !v.classId}
                    onChange={e => setEdit(r.label, { approved: e.target.checked, classId: v.classId, subclass: v.subclass })} />
                  Approve
                </label>
              </div>
              {!r.nonDrug && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                  <select value={v.classId} aria-label="Official class"
                    onChange={e => setEdit(r.label, { classId: e.target.value, subclass: '', approved: !!e.target.value })}
                    className="text-xs border border-gray-300 rounded-lg px-2 py-2 bg-white">
                    <option value="">— choose official class —</option>
                    {CLASS_OPTIONS.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <select value={v.subclass} aria-label="Subclass" disabled={!cls}
                    onChange={e => setEdit(r.label, { subclass: e.target.value, classId: v.classId, approved: v.approved })}
                    className="text-xs border border-gray-300 rounded-lg px-2 py-2 bg-white disabled:opacity-50">
                    <option value="">{cls ? '— no subclass / keep current —' : 'Choose a class first'}</option>
                    {cls && cls.subclasses.map(sc => <option key={sc} value={sc}>{sc}</option>)}
                  </select>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {shown.length > limit && (
        <button type="button" onClick={() => setLimit(l => l + PAGE)} className="w-full mt-3 py-2.5 rounded-xl border border-gray-300 text-sm font-bold text-gray-700">
          Show more ({shown.length - limit} left)
        </button>
      )}

      <div className="fixed left-0 right-0 bottom-16 z-30 px-4 pointer-events-none">
        <div className="max-w-3xl mx-auto rounded-2xl border border-gray-200 bg-white shadow-lg p-3 flex items-center gap-3 pointer-events-auto">
          <div className="flex-1 min-w-0 text-xs text-gray-600">
            {msg ? <span className="font-semibold text-gray-800">{msg}</span> : <><b>{approvedRows.length}</b> approved · {approvedDrugs} drugs</>}
          </div>
          <button type="button" onClick={apply} disabled={busy || approvedRows.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-600 text-white text-sm font-bold disabled:opacity-40">
            <Check className="w-4 h-4" /> {busy ? 'Applying…' : 'Apply'}
          </button>
        </div>
      </div>
    </div>
  );
}
