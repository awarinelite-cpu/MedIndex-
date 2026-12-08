import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { LayoutGrid, ChevronDown, Search, Check, X } from 'lucide-react';

// Class / subclass names come from AI + pasted lists, so many carry stray
// punctuation (". Genitourinary …Agents."), and a few are whole sentences
// that leaked in as "classes". Clean them for display and matching.
export function cleanClassLabel(raw) {
  return String(raw || '')
    .replace(/^[\s.\-–—:;,•·*]+/, '')     // leading ". " etc.
    .replace(/[\s.:;,]+$/, '')            // trailing "." / ":"
    .replace(/\s+/g, ' ')
    .trim();
}

function isJunkLabel(label) {
  if (!label) return true;
  const words = label.split(' ').length;
  return (
    words > 12 ||
    /^(rather|however|note|this|these|it|such as|including)\b/i.test(label) ||
    /,\s*it\s/i.test(label) ||
    /\bsuch as$/i.test(label)
  );
}

export const classKey = (raw) => cleanClassLabel(raw).toLowerCase();

const COLLATOR = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true, ignorePunctuation: true });

function buildItems(rawList, counts, isSub) {
  const seen = new Map();
  for (const raw of rawList) {
    const label = cleanClassLabel(raw);
    if (isJunkLabel(label)) continue;
    const key = label.toLowerCase();
    if (!seen.has(key)) seen.set(key, { label, count: counts.get(key) || 0, isSub });
  }
  return [...seen.values()];
}

function Section({ title, items, value, onPick }) {
  if (!items.length) return null;
  let lastLetter = '';
  return (
    <div>
      <div className="sticky top-0 z-10 px-5 py-2 text-[11px] font-extrabold uppercase tracking-widest" style={{ background: 'var(--mi-surface)', color: 'var(--mi-blue)', borderBottom: '1px solid var(--mi-line)' }}>
        {title} · {items.length}
      </div>
      {items.map(it => {
        const letter = it.label[0].toUpperCase();
        const showLetter = letter !== lastLetter;
        lastLetter = letter;
        const selected = classKey(value) === it.label.toLowerCase();
        return (
          <React.Fragment key={it.label}>
            {showLetter && <div className="px-5 pt-3 pb-1 text-xs font-bold" style={{ color: 'var(--mi-muted)' }}>{letter}</div>}
            <button
              type="button"
              onClick={() => onPick(it.label)}
              className="w-full flex items-center gap-3 px-5 py-3 text-left"
              style={{ background: selected ? 'rgba(23,105,224,.1)' : 'transparent', color: 'var(--mi-ink)' }}
            >
              <span className="flex-1 min-w-0 text-[15px] leading-snug font-semibold" style={{ textAlign: 'left', hyphens: 'auto', overflowWrap: 'anywhere' }}>
                {it.label}
                {it.isSub && <span className="ml-2 align-middle text-[10px] font-bold uppercase tracking-wide rounded px-1.5 py-0.5" style={{ background: 'rgba(23,105,224,.1)', color: 'var(--mi-muted)' }}>Subclass</span>}
              </span>
              {it.count > 0 && (
                <span className="flex-shrink-0 text-xs font-bold rounded-full px-2 py-0.5" style={{ background: 'rgba(23,105,224,.1)', color: 'var(--mi-blue)' }}>{it.count}</span>
              )}
              <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                {selected && <Check size={18} strokeWidth={3} style={{ color: 'var(--mi-blue)' }} />}
              </span>
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function ClassPicker({ value, onChange, classes, subclasses, drugs }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  // One list, strictly A–Z (case- and punctuation-insensitive). Classes and
  // subclasses are mixed together; subclasses carry a small tag.
  const items = useMemo(() => {
    const cc = new Map(); const sc = new Map();
    for (const d of drugs || []) {
      const c = classKey(d.drug_class); if (c) cc.set(c, (cc.get(c) || 0) + 1);
      const s = classKey(d.drug_subclass); if (s) sc.set(s, (sc.get(s) || 0) + 1);
    }
    const classItems = buildItems(classes, cc, false);
    const taken = new Set(classItems.map(i => i.label.toLowerCase()));
    // A name already shown as a class isn't repeated as a subclass.
    const subItems = buildItems(subclasses, sc, true).filter(i => !taken.has(i.label.toLowerCase()));
    return [...classItems, ...subItems].sort((x, y) => COLLATOR.compare(x.label, y.label));
  }, [classes, subclasses, drugs]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open]);

  const pick = (label) => { onChange(label); setOpen(false); setQ(''); };
  const needle = q.trim().toLowerCase();
  const shown = items.filter(i => !needle || i.label.toLowerCase().includes(needle));
  const shownLabel = value ? cleanClassLabel(value) : 'All Classes & Subclasses';

  return (
    <>
      <div className="bx-select">
        <LayoutGrid size={20} strokeWidth={2.4} className="bx-select-icon" />
        <button type="button" className="bx-select-btn" onClick={() => setOpen(true)} aria-label="Filter by class" aria-haspopup="dialog">
          {shownLabel}
        </button>
        <ChevronDown size={18} strokeWidth={2.6} className="bx-select-caret" />
      </div>

      {open && createPortal(
        <div className="mi-page fixed inset-0 z-[1000] flex items-end justify-center" role="dialog" aria-modal="true" aria-label="Choose a drug class">
          <div className="absolute inset-0" style={{ background: 'rgba(8,20,45,.55)' }} onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-xl flex flex-col" style={{ maxHeight: '86vh', background: 'var(--mi-surface)', color: 'var(--mi-ink)', borderRadius: '28px 28px 0 0', boxShadow: '0 -20px 50px -20px rgba(8,20,45,.6)' }}>
            <div className="flex items-center gap-3 px-5 pt-5 pb-3">
              <h2 className="flex-1 text-lg font-extrabold">Choose a class</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(23,105,224,.1)', color: 'var(--mi-blue)' }}>
                <X size={18} strokeWidth={2.6} />
              </button>
            </div>
            <div className="px-5 pb-3">
              <label className="flex items-center gap-2 h-11 px-4 rounded-full" style={{ border: '1px solid var(--mi-line)', color: 'var(--mi-blue)' }}>
                <Search size={18} strokeWidth={2.4} />
                <input
                  value={q} onChange={e => setQ(e.target.value)} placeholder="Search classes…" aria-label="Search classes"
                  className="flex-1 min-w-0 bg-transparent outline-none border-0 text-[15px]" style={{ color: 'var(--mi-ink)', boxShadow: 'none' }}
                />
              </label>
            </div>
            <div className="overflow-y-auto pb-6" style={{ WebkitOverflowScrolling: 'touch' }}>
              {!needle && (
                <button type="button" onClick={() => pick('')} className="w-full flex items-center gap-3 px-5 py-3 text-left" style={{ background: !value ? 'rgba(23,105,224,.1)' : 'transparent', color: 'var(--mi-ink)' }}>
                  <span className="flex-1 text-[15px] font-extrabold">All Classes &amp; Subclasses</span>
                  {!value && <Check size={18} strokeWidth={3} style={{ color: 'var(--mi-blue)' }} />}
                </button>
              )}
              <Section title="A – Z" items={shown} value={value} onPick={pick} />
              {needle && !shown.length && (
                <p className="px-5 py-8 text-center text-sm" style={{ color: 'var(--mi-muted)' }}>No class matches “{q}”.</p>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
