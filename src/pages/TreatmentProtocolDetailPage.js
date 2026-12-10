// src/pages/TreatmentProtocolDetailPage.js
// Route: /treatment-protocols/:id — one treatment protocol, laid out like the
// posted sheet: numbered steps, bullet lists and "NB" notes.
import React, { useMemo } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, ListChecks, Info, UserRound } from 'lucide-react';
import { getTreatmentProtocol } from '../data/treatmentProtocols';

function Item({ item }) {
  if (typeof item === 'string') return item;
  return <><b>{item.label}</b> {item.text}</>;
}

function SectionBlock({ section }) {
  const { style, items, title, start = 1 } = section;

  if (style === 'numbered') {
    return (
      <section className="em-sec">
        {title && <h2><ListChecks size={18} /> {title}</h2>}
        <ol className="em-steps">
          {items.map((it, i) => (
            <li key={i}><span>{start + i}</span><p><Item item={it} /></p></li>
          ))}
        </ol>
      </section>
    );
  }

  if (style === 'notes') {
    return (
      <section className="em-sec">
        <h2><Info size={18} /> {title || 'Note'}</h2>
        <ul className="em-list">
          {items.map((it, i) => <li key={i}><Item item={it} /></li>)}
        </ul>
      </section>
    );
  }

  return (
    <section className="em-sec">
      {title && <h2><ListChecks size={18} /> {title}</h2>}
      <ul className="em-list">
        {items.map((it, i) => <li key={i}><Item item={it} /></li>)}
      </ul>
    </section>
  );
}

export default function TreatmentProtocolDetailPage() {
  const { id } = useParams();
  const p = useMemo(() => getTreatmentProtocol(id), [id]);
  if (!p) return <Navigate to="/treatment-protocols" replace />;

  return (
    <div className="max-w-2xl mx-auto pb-8" style={{ '--em': p.color }}>
      <div className="em-detail-head">
        <Link to="/treatment-protocols" aria-label="Back to treatment protocols" className="em-back"><ArrowLeft size={22} /></Link>
        <div>
          <div className="em-detail-cat">{p.category}</div>
          <h1>{p.heading || `Protocol for managing ${p.title}`}</h1>
        </div>
      </div>

      <div className="px-4 space-y-3 mt-3">
        {p.sections.map((s, i) => <SectionBlock key={i} section={s} />)}

        {p.by?.length > 0 && (
          <section className="em-sec">
            <h2><UserRound size={18} /> Authored by</h2>
            <ul className="em-list" style={{ listStyle: 'none', paddingLeft: 0 }}>
              {p.by.map((b, i) => <li key={i}>{b}</li>)}
            </ul>
          </section>
        )}

        <div className="em-disclaimer">
          <AlertTriangle size={16} />
          <span>
            {p.source || 'Transcribed from the protocol sheet displayed at 68 Nigerian Army Reference Hospital, Yaba. Quick-reference aid only. Confirm doses and rates with the prescriber before giving.'}
          </span>
        </div>
      </div>
    </div>
  );
}
