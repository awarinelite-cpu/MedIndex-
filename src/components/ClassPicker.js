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
const byLabel = (x, y) => COLLATOR.compare(x.label, y.label);

// Builds [{ label, count, subs: [{label, count}] }] — each class followed by
// its own subclasses (taken from the drugs that carry both), all A–Z.
// Subclasses whose class is hidden/unknown go in a final "Other subclasses" group.
function buildTree(classes, subclasses, drugs) {
  const classCount = new Map();
  const subCount = new Map();
  const subsOfClass = new Map(); // classKey -> Map(subKey -> label)
  const labelOf = new Map();     // key -> display label

  const remember = (raw) => { const l = cleanClassLabel(raw); if (l) labelOf.set(l.toLowerCase(), l); return l.toLowerCase(); };

  for (const d of drugs || []) {
    const ck = d.drug_class ? remember(d.drug_class) : '';
    const sk = d.drug_subclass ? remember(d.drug_subclass) : '';
    if (ck) classCount.set(ck, (classCount.get(ck) || 0) + 1);
    if (sk) subCount.set(sk, (subCount.get(sk) || 0) + 1);
    if (ck && sk && ck !== sk) {
      if (!subsOfClass.has(ck)) subsOfClass.set(ck, new Set());
      subsOfClass.get(ck).add(sk);
    }
  }

  const classKeys = new Set();
  for (const raw of classes) {
    const l = cleanClassLabel(raw);
    if (!isJunkLabel(l)) { classKeys.add(l.toLowerCase()); labelOf.set(l.toLowerCase(), l); }
  }

  const placed = new Set();
  const tree = [...classKeys].map(ck => {
    const subs = [...(subsOfClass.get(ck) || [])]
      .filter(sk => !classKeys.has(sk) && !isJunkLabel(labelOf.get(sk)))
      .map(sk => { placed.add(sk); return { label: labelOf.get(sk), count: subCount.get(sk) || 0 }; })
      .sort(byLabel);
    return { label: labelOf.get(ck), count: classCount.get(ck) || 0, subs };
  }).sort(byLabel);

  // Subclasses not placed under any visible class.
  const orphanKeys = new Set();
  for (const raw of subclasses) {
    const l = cleanClassLabel(raw); const k = l.toLowerCase();
    if (!isJunkLabel(l) && !classKeys.has(k) && !placed.has(k)) { orphanKeys.add(k); labelOf.set(k, l); }
  }
  const orphans = [...orphanKeys].map(k => ({ label: labelOf.get(k), count: subCount.get(k) || 0 })).sort(byLabel);
  return { tree, orphans };
}

function Row({ label, count, selected, onPick, sub }) {
  return (
    <button
      type="button"
      onClick={() => onPick(label)}
      className={`w-full flex items-center gap-3 text-left ${sub ? 'pl-11 pr-5 py-2' : 'px-5 py-3'}`}
      style={{ background: selected ? 'rgba(23,105,224,.1)' : 'transparent', color: 'var(--mi-ink)' }}
    >
      {sub && <span aria-hidden="true" className="flex-shrink-0 -ml-4 text-base leading-none" style={{ color: 'var(--mi-blue)' }}>•</span>}
      <span
        className={`flex-1 min-w-0 leading-snug ${sub ? 'text-[14px] font-medium' : 'text-[15px] font-extrabold'}`}
        style={{ textAlign: 'left', hyphens: 'auto', overflowWrap: 'anywhere' }}
      >{label}</span>
      {count > 0 && (
        <span className="flex-shrink-0 text-xs font-bold rounded-full px-2 py-0.5" style={{ background: 'rgba(23,105,224,.1)', color: 'var(--mi-blue)' }}>{count}</span>
      )}
      <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
        {selected && <Check size={18} strokeWidth={3} style={{ color: 'var(--mi-blue)' }} />}
      </span>
    </button>
  );
}

function Tree({ tree, orphans, value, onPick, needle }) {
  const sel = (label) => classKey(value) === label.toLowerCase();
  const match = (label) => label.toLowerCase().includes(needle);
  let lastLetter = '';
  const blocks = [];

  for (const c of tree) {
    const classHit = !needle || match(c.label);
    const subs = needle && !classHit ? c.subs.filter(sb => match(sb.label)) : c.subs;
    if (!classHit && !subs.length) continue;
    const letter = c.label[0].toUpperCase();
    if (letter !== lastLetter) {
      lastLetter = letter;
      blocks.push(<div key={`l-${letter}`} className="px-5 pt-3 pb-1 text-xs font-bold" style={{ color: 'var(--mi-muted)' }}>{letter}</div>);
    }
    blocks.push(
      <div key={c.label}>
        <Row label={c.label} count={c.count} selected={sel(c.label)} onPick={onPick} />
        {subs.map(sb => <Row key={`${c.label}::${sb.label}`} sub label={sb.label} count={sb.count} selected={sel(sb.label)} onPick={onPick} />)}
      </div>
    );
  }

  const os = needle ? orphans.filter(o => match(o.label)) : orphans;
  if (os.length) {
    blocks.push(
      <div key="orphans">
        <div className="sticky top-0 z-10 px-5 py-2 mt-2 text-[11px] font-extrabold uppercase tracking-widest" style={{ background: 'var(--mi-surface)', color: 'var(--mi-blue)', borderTop: '1px solid var(--mi-line)', borderBottom: '1px solid var(--mi-line)' }}>Other subclasses</div>
        {os.map(o => <Row key={o.label} sub label={o.label} count={o.count} selected={sel(o.label)} onPick={onPick} />)}
      </div>
    );
  }
  return { blocks, empty: blocks.length === 0 };
}

export default function ClassPicker({ value, onChange, classes, subclasses, drugs }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  const { tree, orphans } = useMemo(() => buildTree(classes, subclasses, drugs), [classes, subclasses, drugs]);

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
  const { blocks, empty } = Tree({ tree, orphans, value, onPick: pick, needle });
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
              {blocks}
              {needle && empty && (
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
