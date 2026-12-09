// src/pages/DrugClassesPage.js  (/classes)
// All major drug classes. Tapping one opens its full note page.
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Layers, Search } from 'lucide-react';
import { useDrugs } from '../hooks/useDrugs';
import { DRUG_CLASS_TAXONOMY } from '../data/drugClassTaxonomy';
import { classifyDrugTaxonomyAll } from '../utils/classifyDrugTaxonomy';
import { classVisual } from '../components/TaxonomyBrowser';

export default function DrugClassesPage() {
  const navigate = useNavigate();
  const { drugs, loading } = useDrugs();
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const counts = new Map();
    for (const drug of drugs) {
      const seen = new Set();
      for (const { classId } of classifyDrugTaxonomyAll(drug)) {
        if (seen.has(classId)) continue;
        seen.add(classId);
        counts.set(classId, (counts.get(classId) || 0) + 1);
      }
    }
    return [...DRUG_CLASS_TAXONOMY]
      .sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base', numeric: true }))
      .map(classDef => ({ classDef, total: counts.get(classDef.id) || 0 }));
  }, [drugs]);

  const q = query.trim().toLowerCase();
  const shown = q
    ? rows.filter(({ classDef }) => classDef.name.toLowerCase().includes(q)
        || classDef.subclasses.some(s => s.name.toLowerCase().includes(q)))
    : rows;

  return (
    <div className="cp-page max-w-3xl lg:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/browse'))} className="cp-back">
        <ArrowLeft className="w-6 h-6" /> Back
      </button>

      <div className="cp-hero">
        <Layers className="cp-hero-icon" strokeWidth={1.4} />
        <span className="cp-hero-divider" />
        <div className="min-w-0">
          <h1 className="cp-hero-title">Drug Classes</h1>
          <p className="cp-hero-sub">{rows.length} major classes {'\u2022'} full notes, subclasses and drugs</p>
        </div>
      </div>

      <div className="bx-filters">
        <label className="bx-search">
          <Search size={22} strokeWidth={2.2} />
          <input type="text" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search drug classes or subclasses…" aria-label="Search drug classes" />
        </label>
      </div>

      <div className="tx-list">
        {shown.map(({ classDef, total }) => {
          const { icon: ClassIcon, color, bg } = classVisual(classDef.id);
          return (
            <div className="tx-card" key={classDef.id}>
              <Link to={`/classes/${classDef.id}`} className="tx-row">
                <span className={`tx-icon ${bg}`}><ClassIcon className={`w-6 h-6 ${color}`} /></span>
                <h3 className="tx-name">{classDef.name}</h3>
                <span className="tx-count">{loading ? '…' : `${total} drug${total === 1 ? '' : 's'}`}</span>
                <span className="tx-go"><ChevronRight className="w-5 h-5" /></span>
              </Link>
            </div>
          );
        })}
        {shown.length === 0 && <p className="text-center text-drug-muted py-12">No drug class matches "{query}".</p>}
      </div>
    </div>
  );
}
