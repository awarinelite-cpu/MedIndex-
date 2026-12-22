// src/components/CombinationGoogleEntry.js
//
// Google search for a drug's combination-therapy partners.
//  - Everyone: a button that opens Google with a ready-made search.
//  - Admin: paste what Google gave you, preview the drug names, and save them on
//    the drug (field `combination_partners`) so they show in Combination Therapy
//    for every user, with a "Google" badge. Nothing is fetched again later.
import React, { useState } from 'react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ClipboardPaste, ChevronDown, ExternalLink, Save, Loader2 } from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import GoogleIcon from './icons/GoogleIcon';
import { parseClassDrugCsv } from './ClassGoogleEntry';
import { normalizeDrugNameForMatch } from '../utils/aiDrugSave';
import { isNonDrugRecord } from '../utils/localDrugInteractions';

export function googleCombinationUrl(drugName) {
  const q = `${drugName} combination therapy: which drugs are commonly taken or prescribed together with ${drugName} for the best therapeutic effect (generic names, with the reason for combining)`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export default function CombinationGoogleEntry({ drug, onSaved }) {
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [state, setState] = useState('idle'); // idle | saving | saved
  const name = drug?.generic_name || 'this drug';
  const canSave = !!drug?.id && !String(drug.id).startsWith('unsaved-');

  const preview = (value) => {
    setText(value); setState('idle');
    if (!value.trim()) { setItems(null); setError(''); return; }
    try {
      const own = normalizeDrugNameForMatch(name);
      const found = parseClassDrugCsv(value)
        .filter(it => normalizeDrugNameForMatch(it.name) !== own && !isNonDrugRecord(it.name));
      if (found.length === 0) throw new Error('No drug names found in the pasted text.');
      setItems(found); setError('');
    } catch (e) { setItems(null); setError(e.message || 'Could not read the pasted text.'); }
  };

  const paste = async () => {
    try { preview(await navigator.clipboard.readText()); }
    catch { setError('Could not read the clipboard. Paste into the box instead.'); }
  };

  const save = async () => {
    if (!items || !canSave) return;
    setState('saving'); setError('');
    try {
      const existing = Array.isArray(drug.combination_partners) ? drug.combination_partners : [];
      const seen = new Set(existing.map(p => normalizeDrugNameForMatch(p.name)));
      const added = items
        .filter(it => !seen.has(normalizeDrugNameForMatch(it.name)))
        .map(it => ({ name: it.name, note: it.indications || '', source: 'google' }));
      await updateDoc(doc(db, 'drugs', drug.id), {
        combination_partners: [...existing, ...added],
        last_updated: serverTimestamp(),
      });
      onSaved?.(added);
      setState('saved'); setText(''); setItems(null);
    } catch (e) { setError(e.message || 'Save failed.'); setState('idle'); }
  };

  return (
    <div className="mt-4 space-y-2">
      <a href={googleCombinationUrl(name)} target="_blank" rel="noopener noreferrer"
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 text-white font-semibold text-sm">
        <GoogleIcon badge className="w-5 h-5" /> Search Google for {name} combinations <ExternalLink className="w-4 h-4" />
      </a>

      {isAdmin && canSave && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 overflow-hidden">
          <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
            className="w-full flex items-center gap-3 px-4 py-3 text-left">
            <ClipboardPaste className="w-5 h-5 text-emerald-700 flex-shrink-0" />
            <span className="flex-1 min-w-0 text-sm font-bold text-emerald-900">Add combination drugs from Google</span>
            <ChevronDown className={`w-4 h-4 text-emerald-700 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <div className="px-3 pb-3 space-y-3">
              <p className="text-xs text-drug-muted">
                Copy the drug names from Google and paste them here (one per line, or a list with a short note).
                They are saved on <strong>{name}</strong> and shown to everyone under Combination Therapy.
              </p>
              <button type="button" onClick={paste}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-emerald-400 text-emerald-700 font-semibold text-sm">
                <ClipboardPaste className="w-4 h-4" /> Paste from Clipboard
              </button>
              <textarea value={text} onChange={e => preview(e.target.value)} rows={4}
                placeholder={'Ibuprofen\nNaproxen\nParacetamol'}
                className="w-full rounded-lg border border-emerald-200 bg-white p-2 text-sm font-mono" />
              {error && <p className="text-xs text-red-600">{error}</p>}
              {items && (
                <p className="text-xs font-semibold text-emerald-900">
                  Found {items.length}: {items.map(i => i.name).join(', ')}
                </p>
              )}
              {state === 'saved' && <p className="text-sm font-semibold text-green-700">Saved. It now shows in the list above.</p>}
              <button type="button" onClick={save} disabled={!items || state === 'saving'}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-sm disabled:opacity-50">
                {state === 'saving' ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : <><Save className="w-4 h-4" /> Save {items ? items.length : ''} to Combination Therapy</>}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
