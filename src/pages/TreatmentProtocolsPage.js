// src/pages/TreatmentProtocolsPage.js
// Route: /treatment-protocols — list of facility treatment protocols. Each one
// opens on its own page (/treatment-protocols/:id). Bundled, so works offline.
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronRight, AlertTriangle, Stethoscope } from 'lucide-react';
import { TREATMENT_PROTOCOLS, TP_CATEGORIES } from '../data/treatmentProtocols';

export default function TreatmentProtocolsPage() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return TREATMENT_PROTOCOLS.filter(p =>
      (cat === 'All' || p.category === cat) &&
      (!needle || `${p.title} ${p.short} ${p.category}`.toLowerCase().includes(needle))
    );
  }, [q, cat]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
      <div className="em-hero" style={{ background: 'linear-gradient(135deg, #1e5bd8, #14398f)' }}>
        <Stethoscope size={30} />
        <div>
          <h1>Treatment protocols</h1>
          <p>Facility treatment protocols. Works offline.</p>
        </div>
      </div>

      <div className="em-search">
        <Search size={18} />
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search: stroke, TBI, spinal, hypertensive…"
          aria-label="Search treatment protocols"
          type="search"
        />
      </div>

      <div className="em-chips" role="tablist" aria-label="Category">
        {TP_CATEGORIES.map(c => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            className={`em-chip ${cat === c ? 'is-on' : ''}`}
            style={cat === c ? { background: '#14398f', borderColor: '#14398f' } : undefined}
            onClick={() => setCat(c)}
          >{c}</button>
        ))}
      </div>

      <div className="space-y-2.5">
        {list.map(p => (
          <Link key={p.id} to={`/treatment-protocols/${p.id}`} className="em-card" style={{ '--em': p.color }}>
            <span className="em-card-bar" />
            <span className="em-card-text">
              <span className="em-card-title">{p.title}</span>
              <span className="em-card-sub">{p.short}</span>
              <span className="em-card-cat">{p.category}</span>
            </span>
            <ChevronRight size={22} />
          </Link>
        ))}
        {list.length === 0 && <p className="text-center text-sm opacity-70 py-6">No protocol matches "{q}".</p>}
      </div>

      <div className="em-disclaimer">
        <AlertTriangle size={16} />
        <span>
          Quick-reference aid, not a substitute for clinical judgement. Always confirm doses against the
          patient's condition and the prescriber's order.
        </span>
      </div>
    </div>
  );
}
