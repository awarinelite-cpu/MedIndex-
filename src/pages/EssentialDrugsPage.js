import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Pill, Search, ShieldCheck, ArrowLeft, ExternalLink } from 'lucide-react';
import { useDrugs } from '../hooks/useDrugs';
import { ESSENTIAL_CATEGORIES, ESSENTIAL_REFERENCES, matchEssentialList } from '../data/essentialMedicines';
import { getDisplayDrugClass } from '../utils/drugCategory';
import AddToFavoritesHeart from '../components/AddToFavoritesHeart';
import { useAuth } from '../context/AuthContext';
import { createPlaceholderDrug } from '../utils/aiDrugSave';

// One colour per category (dark for light mode, light for dark mode).
const HEAD_COLORS = [
  ['#c2410c', '#fdba74'], ['#1d4ed8', '#93c5fd'], ['#0f766e', '#5eead4'], ['#7e22ce', '#d8b4fe'], ['#be123c', '#fda4af'],
  ['#4d7c0f', '#bef264'], ['#0369a1', '#7dd3fc'], ['#a16207', '#fde047'], ['#c026d3', '#f0abfc'], ['#047857', '#6ee7b7'],
];

const TOTAL_LISTED = ESSENTIAL_CATEGORIES.reduce((n, c) => n + c.items.length, 0);

export default function EssentialDrugsPage() {
  const { drugs: ALL_DRUGS, loading } = useDrugs();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [openingName, setOpeningName] = useState('');
  const [openError, setOpenError] = useState('');

  // Every listed medicine gets a profile, even if it is empty. Admin: create a
  // name-only drug and open it, so the Google / AI tools on the drug page can
  // fill it in. Everyone else: open the AI profile (same as other lists).
  const openMissing = async (name, categoryTitle) => {
    if (openingName) return;
    setOpenError('');
    if (!isAdmin) {
      navigate(`/ai-drug/${encodeURIComponent(name)}?class=${encodeURIComponent(categoryTitle)}`);
      return;
    }
    setOpeningName(name);
    try {
      const id = await createPlaceholderDrug(name);
      navigate(`/drug/${id}`);
    } catch (e) {
      setOpenError(e.message || `Could not open ${name}.`);
      setOpeningName('');
    }
  };

  // For every medicine on the list, which of the app's drugs it matches.
  const matches = useMemo(() => matchEssentialList(ALL_DRUGS), [ALL_DRUGS]);
  const inApp = useMemo(() => {
    let n = 0;
    ESSENTIAL_CATEGORIES.forEach(c => c.items.forEach(name => { if (matches.has(`${c.id}|${name}`)) n += 1; }));
    return n;
  }, [matches]);

  const q = searchQuery.trim().toLowerCase();
  const sections = useMemo(() => ESSENTIAL_CATEGORIES.map(cat => {
    const rows = cat.items.map(name => {
      const found = matches.get(`${cat.id}|${name}`) || [];
      return { name, drug: found[0] || null };
    }).filter(r => {
      if (!q) return true;
      const hay = [r.name, r.drug?.generic_name, r.drug ? getDisplayDrugClass(r.drug) : '', r.drug?.indications, r.drug?.primary_indications]
        .filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });
    return { cat, rows };
  }).filter(s => s.rows.length > 0), [matches, q]);

  const visibleCount = sections.reduce((n, s) => n + s.rows.length, 0);

  const jump = (id) => {
    const el = document.getElementById(`ess-cat-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-drug-muted hover:text-drug-text mb-4">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="flex items-center gap-3 mb-2">
        <div className="p-2.5 bg-green-50 rounded-lg">
          <ShieldCheck className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Essential Drugs</h1>
          <p className="text-drug-muted text-sm mt-0.5">
            {loading
              ? 'Loading…'
              : `${TOTAL_LISTED} essential medicines in Nigeria, in ${ESSENTIAL_CATEGORIES.length} categories — ${inApp} are in your MedIndex library.`}
          </p>
        </div>
      </div>

      <div className="bg-white border border-drug-border rounded-xl p-4 my-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search essential drugs by name, class, indication…"
            className="w-full pl-10 pr-4 py-2.5 border border-drug-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300 text-sm"
          />
        </div>
        {!q && (
          <div className="flex gap-2 overflow-x-auto mt-3 pb-1" style={{ WebkitOverflowScrolling: 'touch' }}>
            {ESSENTIAL_CATEGORIES.map(c => (
              <button key={c.id} type="button" onClick={() => jump(c.id)}
                      className="flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full bg-green-50 text-green-700 whitespace-nowrap">
                {c.id}. {c.title.split(' and ')[0].split(',')[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      {openError && <p className="text-sm text-red-600 mb-3" role="alert">{openError}</p>}

      {visibleCount === 0 ? (
        <div className="text-center py-20">
          <Pill className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-drug-muted text-lg">No essential drugs match your search.</p>
        </div>
      ) : (
        sections.map(({ cat, rows }) => (
          <section key={cat.id} id={`ess-cat-${cat.id}`} className="mb-8" style={{ scrollMarginTop: 80 }}>
            <h2
              className="ess-head"
              style={{ '--c': HEAD_COLORS[(cat.id - 1) % HEAD_COLORS.length][0], '--cd': HEAD_COLORS[(cat.id - 1) % HEAD_COLORS.length][1] }}
            >
              <span className="ess-head-num">{cat.id}</span>
              <span className="ess-head-title">{cat.title}</span>
              <span className="ess-head-count">{rows.length}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rows.map(({ name, drug }) => (drug ? (
                <Link key={name} to={`/drug/${drug.id}`}
                      className="group bg-white border border-drug-border rounded-xl p-4 hover:border-green-300 hover:shadow-lg transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div className="p-2 bg-green-50 rounded-lg">
                      <Pill className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex items-center gap-1">
                      <AddToFavoritesHeart drug={drug} />
                      {drug.prescription_status && (
                        <span className={`text-xs font-bold px-2 py-1 rounded ${
                          drug.prescription_status === 'OTC'        ? 'bg-green-100 text-green-700' :
                          drug.prescription_status === 'Controlled' ? 'bg-red-100 text-red-700' :
                                                                       'bg-blue-100 text-blue-700'
                        }`}>
                          {drug.prescription_status}
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="text-base font-bold group-hover:text-green-700 transition-colors">{name}</h3>
                  <p className="text-sm text-primary-600 font-medium mt-1">{getDisplayDrugClass(drug)}</p>
                  <p className="text-sm text-drug-muted mt-1.5 line-clamp-2">{drug.indications || drug.primary_indications}</p>
                </Link>
              ) : (
                <button key={name} type="button" onClick={() => openMissing(name, cat.title)} disabled={!!openingName}
                        className="text-left w-full bg-white/60 border border-dashed border-drug-border rounded-xl p-4 flex items-center gap-3 hover:border-green-300 hover:bg-white transition-all">
                  <div className="p-2 bg-gray-100 rounded-lg"><Pill className="w-5 h-5 text-gray-400" /></div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-drug-text">{name}</h3>
                    <p className="text-xs text-drug-muted">{openingName === name ? 'Opening…' : 'Not in your library yet — tap to open its profile'}</p>
                  </div>
                </button>
              )))}
            </div>
          </section>
        ))
      )}

      <div className="mt-6 text-sm text-drug-muted border-t border-drug-border pt-5">
        <p className="font-semibold text-drug-text mb-2">Official Nigerian references</p>
        <ul className="space-y-1.5 mb-3">
          {ESSENTIAL_REFERENCES.map(r => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary-600 font-medium">
                <ExternalLink className="w-4 h-4" /> {r.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-xs">
          Clinical note: this list is a practical selection of commonly used medicines, not a verbatim copy of the official NEML.
          Some medicines have restricted or specialist-only indications, so check inclusion, formulation and level-of-care restrictions in the official documents.
        </p>
      </div>
    </div>
  );
}
