// src/pages/AdminIncompleteDrugsPage.js
// Admin-only: every drug that is still missing required information, A to Z.
// Uses the same completeness rule (getMissingGroups) as the Incomplete count
// on the Admin Portal, so the two numbers always match.
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ChevronRight, Search } from 'lucide-react';
import { useDrugs } from '../hooks/useDrugs';
import { getMissingGroups } from '../utils/aiDrugSave';
import RecentItemSheet from '../components/RecentItemSheet';
import useLongPress from '../hooks/useLongPress';

const letterOf = (name) => {
  const c = String(name || '').trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
};

// One drug row: tap opens it, long press opens the options sheet.
function DrugRow({ drug, onMenu, children }) {
  const lp = useLongPress(() => onMenu({ kind: 'drug', key: `drug:${drug.id}`, drug }));
  return <Link to={`/drug/${drug.id}`} className="flex items-center gap-2 px-3 py-2.5 active:bg-gray-50" {...lp}>{children}</Link>;
}

export default function AdminIncompleteDrugsPage() {
  const navigate = useNavigate();
  const { drugs, loading } = useDrugs({ includeClasses: true });
  const [q, setQ] = useState('');
  const [menuItem, setMenuItem] = useState(null); // row whose long-press options are open

  const rows = useMemo(() => {
    return (drugs || [])
      .filter(d => !d._seed && d.generic_name)
      .map(d => ({ drug: d, missing: getMissingGroups(d) }))
      .filter(r => r.missing.length > 0)
      .sort((a, b) => a.drug.generic_name.localeCompare(b.drug.generic_name, undefined, { sensitivity: 'base' }));
  }, [drugs]);

  const needle = q.trim().toLowerCase();
  const shown = useMemo(
    () => (needle ? rows.filter(r => r.drug.generic_name.toLowerCase().includes(needle) || String(r.drug.drug_class || '').toLowerCase().includes(needle)) : rows),
    [rows, needle]
  );

  const groups = useMemo(() => {
    const map = new Map();
    shown.forEach(r => {
      const L = letterOf(r.drug.generic_name);
      if (!map.has(L)) map.set(L, []);
      map.get(L).push(r);
    });
    return [...map.entries()];
  }, [shown]);

  const jump = (L) => document.getElementById(`inc-${L}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="max-w-3xl mx-auto p-4 pb-28">
      <div className="flex items-center gap-2 mb-1">
        <button type="button" onClick={() => navigate('/admin')} className="p-2 -ml-2 rounded-full text-gray-600" aria-label="Back to Admin Portal">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <AlertCircle className="w-6 h-6 text-orange-500" />
        <h1 className="text-xl font-extrabold text-gray-900">Incomplete drugs</h1>
        <span className="ml-auto text-sm font-bold text-orange-600">{loading ? '…' : rows.length}</span>
      </div>
      <p className="text-sm text-gray-500 mb-3">
        Drugs still missing required information, in alphabetical order. Tap a drug to open it, then fill or regenerate what is missing. Long press for more options.
      </p>

      <div className="relative mb-3">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search" value={q} onChange={e => setQ(e.target.value)}
          placeholder="Search incomplete drugs…"
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 bg-white text-sm"
        />
      </div>

      {groups.length > 1 && (
        <div className="flex flex-wrap gap-1 mb-4" aria-label="Jump to letter">
          {groups.map(([L]) => (
            <button key={L} type="button" onClick={() => jump(L)}
              className="w-7 h-7 rounded-full text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200">{L}</button>
          ))}
        </div>
      )}

      {loading && <p className="text-sm text-gray-500">Loading…</p>}
      {!loading && rows.length === 0 && (
        <p className="p-4 rounded-xl bg-green-50 text-green-800 text-sm font-semibold">Every drug is complete. Nothing to fix.</p>
      )}
      {!loading && rows.length > 0 && shown.length === 0 && <p className="text-sm text-gray-500">No incomplete drug matches “{q}”.</p>}

      {groups.map(([L, items]) => (
        <section key={L} id={`inc-${L}`} className="mb-4" style={{ scrollMarginTop: 72 }}>
          <h2 className="text-sm font-extrabold text-orange-600 mb-1.5 px-1">{L} <span className="text-gray-400 font-semibold">· {items.length}</span></h2>
          <ul className="rounded-2xl border border-gray-200 bg-white divide-y divide-gray-100 overflow-hidden">
            {items.map(({ drug, missing }) => (
              <li key={drug.id}>
                <DrugRow drug={drug} onMenu={setMenuItem}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 break-words">{drug.generic_name}</p>
                    {drug.drug_class && <p className="text-xs text-gray-500 truncate">{drug.drug_class}</p>}
                    <p className="mt-1 flex flex-wrap gap-1">
                      {missing.slice(0, 3).map(g => (
                        <span key={g.label} className="px-1.5 py-0.5 rounded-full text-[0.625rem] font-semibold bg-orange-50 text-orange-700">{g.label}</span>
                      ))}
                      {missing.length > 3 && <span className="px-1.5 py-0.5 rounded-full text-[0.625rem] font-semibold bg-gray-100 text-gray-600">+{missing.length - 3} more</span>}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </DrugRow>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {menuItem && <RecentItemSheet item={menuItem} fromRecent={false} onClose={() => setMenuItem(null)} />}
    </div>
  );
}
