// Renders a saved class/subclass note as collapsible sections. Bold drug names
// that exist in the app link to their drug profile.
import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import { renderAiText } from '../utils/renderAiText';
import { CLASS_NOTE_SECTIONS } from '../utils/googleClassNote';
import { drugMatchKey } from '../utils/drugNameKey';

export default function ClassNoteView({ note, drugs }) {
  const sections = CLASS_NOTE_SECTIONS.filter(s => note?.[s.key]);
  const [closed, setClosed] = useState({});

  const byKey = useMemo(() => {
    const m = new Map();
    (drugs || []).forEach(d => { const k = drugMatchKey(d.generic_name); if (k && !m.has(k)) m.set(k, d.id); });
    return m;
  }, [drugs]);
  const getLinkPath = name => { const id = byKey.get(drugMatchKey(name)); return id ? `/drug/${id}` : null; };

  if (sections.length === 0) return null;
  const allClosed = sections.every(s => closed[s.key]);
  const toggleAll = () => setClosed(allClosed ? {} : Object.fromEntries(sections.map(s => [s.key, true])));

  return (
    <div className="space-y-2">
      <button type="button" onClick={toggleAll}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-700">
        {allClosed ? <ChevronsUpDown className="w-4 h-4" /> : <ChevronsDownUp className="w-4 h-4" />}
        {allClosed ? 'Expand all' : 'Collapse all'}
      </button>
      {sections.map(({ key, header }) => {
        const isClosed = !!closed[key];
        return (
          <section key={key} className="rounded-xl border border-drug-border bg-white overflow-hidden">
            <button type="button" aria-expanded={!isClosed}
              onClick={() => setClosed(c => ({ ...c, [key]: !c[key] }))}
              className="w-full flex items-center gap-2 px-4 py-3 text-left font-bold text-[15px] text-drug-text bg-[#F3F7FF]">
              <span className="flex-1">{header}</span>
              {isClosed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {!isClosed && (
              <div className="px-4 py-3">{renderAiText(note[key], { getLinkPath, clinical: false })}</div>
            )}
          </section>
        );
      })}
    </div>
  );
}
