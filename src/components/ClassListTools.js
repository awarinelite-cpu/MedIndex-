// src/components/ClassListTools.js
// Admin tools for the Drug Classes page: export every class as a list (copy /
// text file), and review suggested merges of classes that are the same class.
import React, { useMemo, useState } from 'react';
import { Copy, Download, Merge, Check } from 'lucide-react';
import { suggestClassMerges } from '../utils/suggestClassMerges';
import { mergeDrugClasses } from '../utils/mergeDrugClasses';

export default function ClassListTools({ classRows, drugs, invalidateCache }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [picked, setPicked] = useState({});     // groupId -> label to keep
  const [done, setDone] = useState(() => new Set());

  const names = useMemo(() => classRows.map(r => r.className).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })), [classRows]);
  const groups = useMemo(() => (open ? suggestClassMerges(classRows) : []), [open, classRows]);
  const text = useMemo(() => names.map((n, i) => `${i + 1}. ${n}`).join('\n'), [names]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setMsg(`Copied ${names.length} classes.`); }
    catch { setMsg('Could not copy. Use Download instead.'); }
  };
  const download = () => {
    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `medindex-drug-classes-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const merge = async (g) => {
    const keep = (picked[g.id] ?? g.suggested).trim();
    const others = g.members.map(m => m.name).filter(n => n !== keep);
    if (!keep || others.length === 0) { setMsg('Nothing to merge in this group.'); return; }
    const total = g.members.filter(m => m.name !== keep).reduce((s, m) => s + m.count, 0);
    if (!window.confirm(`Merge ${others.map(o => `"${o}"`).join(', ')} into "${keep}"?\n\n${total} drug${total === 1 ? '' : 's'} will be re-labelled. This changes your database.`)) return;
    setBusyId(g.id); setMsg('');
    try {
      const r = await mergeDrugClasses(keep, others, drugs);
      setDone(prev => new Set(prev).add(g.id));
      setMsg(`Merged into "${keep}": ${r.drugsUpdated} drug${r.drugsUpdated === 1 ? '' : 's'} updated.`);
      invalidateCache?.();
    } catch (e) { setMsg(`Merge failed: ${e.message || 'unknown error'}`); }
    setBusyId(null);
  };

  const likely = groups.filter(g => g.tier === 'likely');
  const possible = groups.filter(g => g.tier === 'possible');

  const Group = ({ g }) => {
    const isDone = done.has(g.id);
    const options = [...new Set([g.suggested, ...g.members.map(m => m.name)])];
    return (
      <li className={`rounded-xl border p-3 ${g.tier === 'likely' ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/40'}`}>
        <ul className="text-xs text-drug-text space-y-0.5 mb-2">
          {g.members.map(m => <li key={m.name} className="break-words">• {m.name} <span className="text-drug-muted">({m.count})</span></li>)}
        </ul>
        <div className="flex items-center gap-2">
          <select
            value={picked[g.id] ?? g.suggested}
            onChange={e => setPicked(p => ({ ...p, [g.id]: e.target.value }))}
            className="flex-1 min-w-0 text-xs border border-drug-border rounded-lg px-2 py-1.5 bg-white"
            aria-label="Class name to keep"
          >
            {options.map(o => <option key={o} value={o}>Keep: {o}</option>)}
          </select>
          <button
            type="button" onClick={() => merge(g)} disabled={busyId === g.id || isDone}
            className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-primary-600 text-white disabled:opacity-50"
          >
            {isDone ? <><Check className="w-3.5 h-3.5" /> Merged</> : busyId === g.id ? 'Merging…' : <><Merge className="w-3.5 h-3.5" /> Merge</>}
          </button>
        </div>
      </li>
    );
  };

  return (
    <div className="mb-4 rounded-xl border border-drug-border bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-drug-border">
          <Copy className="w-3.5 h-3.5" /> Copy list ({names.length})
        </button>
        <button type="button" onClick={download} className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-drug-border">
          <Download className="w-3.5 h-3.5" /> Download .txt
        </button>
        <button type="button" onClick={() => setOpen(o => !o)} className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 ml-auto">
          <Merge className="w-3.5 h-3.5" /> {open ? 'Hide suggested merges' : 'Suggest merges'}
        </button>
      </div>
      {msg && <p className="mt-2 text-xs font-semibold text-drug-muted">{msg}</p>}

      {open && (
        <div className="mt-3 space-y-3">
          {groups.length === 0 && <p className="text-xs text-drug-muted">No duplicate-looking classes found.</p>}
          {likely.length > 0 && (
            <div>
              <p className="text-xs font-extrabold text-emerald-700 mb-1.5">Same class, written differently ({likely.length})</p>
              <ul className="space-y-2">{likely.map(g => <Group key={g.id} g={g} />)}</ul>
            </div>
          )}
          {possible.length > 0 && (
            <div>
              <p className="text-xs font-extrabold text-amber-700 mb-1">Possibly the same: check each one ({possible.length})</p>
              <p className="text-[0.6875rem] text-drug-muted mb-1.5">These differ only in a bracketed note, and some are truly different classes.</p>
              <ul className="space-y-2">{possible.map(g => <Group key={g.id} g={g} />)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
