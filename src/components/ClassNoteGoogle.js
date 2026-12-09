// Admin-only Google search for a drug class / subclass note — same flow as
// ConditionGoogleInfo: search Google, paste the answer, preview, save.
import React, { useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, ClipboardPaste, ExternalLink, Loader2, Save, Search, Upload, Trash2 } from 'lucide-react';
import useAutoSaveOnPaste from '../utils/useAutoSaveOnPaste';
import { useAuth } from '../context/AuthContext';
import { saveClassNote, deleteClassNote } from '../hooks/useClassNotes';
import { CLASS_NOTE_SECTIONS, CLASS_SECTION_LABEL, googleClassNoteUrl, parseGoogleClassNote } from '../utils/googleClassNote';

const wordCount = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;

export default function ClassNoteGoogle({ classId, noteKey, label, parentLabel = '', existing = null }) {
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const result = useMemo(() => {
    if (!text.trim()) return null;
    try { return { parsed: parseGoogleClassNote(text) }; } catch (e) { return { error: e.message }; }
  }, [text]);
  const auto = useAutoSaveOnPaste(!!result?.parsed);

  if (!isAdmin) return null;
  const parsed = result?.parsed || null;
  const change = t => { setText(t); setState('idle'); setError(''); };

  const onFile = async e => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) { auto.arm(); change(await f.text()); }
  };
  const pasteFromClipboard = async () => {
    try { const t = await navigator.clipboard.readText(); auto.arm(); change(t); }
    catch { setError('Could not read the clipboard — long-press in the box below and choose Paste.'); }
  };
  const save = async () => {
    if (!parsed || state === 'saving') return;
    setState('saving'); setError('');
    try { await saveClassNote(classId, noteKey, parsed.updates); setState('saved'); setText(''); }
    catch (e) { setState('error'); setError(e.message || 'Save failed.'); }
  };
  auto.saveRef.current = save;

  const remove = async () => {
    if (!window.confirm(`Delete the saved note for "${label}"?`)) return;
    try { await deleteClassNote(classId, noteKey); } catch (e) { setError(e.message || 'Delete failed.'); }
  };

  const linkCls = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold text-sm';
  const hasNote = existing && Object.keys(existing).length > 0;

  return (
    <div className="mt-3">
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
        className="w-full flex items-center gap-2.5 rounded-xl bg-[#E4EEFF] border border-[#C9DAF6] px-3 py-2.5 text-[15px] font-semibold text-[#0A1F5C]">
        <span className="text-primary-600 flex-shrink-0"><Search className="w-5 h-5" /></span>
        <span className="flex-1 min-w-0 text-left truncate">Search Google for in-depth {label} info</span>
        {open ? <ChevronUp className="w-5 h-5 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 flex-shrink-0" />}
      </button>
      {open && (
        <div className="mt-2 space-y-3">
          <a href={googleClassNoteUrl(label, parentLabel, 0)} target="_blank" rel="noopener noreferrer"
            className={`${linkCls} w-full px-4 py-3 bg-violet-600 text-white`}>
            <Search className="w-4 h-4" /> Get {label} full note on Google <ExternalLink className="w-4 h-4" />
          </a>
          <p className="text-xs text-drug-muted">
            Opens Google asking for an extensive note on <strong>{label}</strong>: Overview, Mechanism of Action, Subclasses and Drugs,
            Indications, Dosing, Adverse Effects, Contraindications, Interactions, Special Populations, Monitoring, Nursing
            Considerations, Patient Education and Use in Nigeria. Copy the answer, then paste it below.
          </p>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-drug-muted">Google cut the answer short? Search in two parts:</span>
            {[1, 2].map(p => (
              <a key={p} href={googleClassNoteUrl(label, parentLabel, p)} target="_blank" rel="noopener noreferrer"
                className={`${linkCls} px-3 py-1.5 border border-violet-400 text-violet-700`}>
                Part {p} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ))}
            <span className="text-xs text-drug-muted">Paste and save each part; saved sections are kept.</span>
          </div>
          <div className="rounded-[10px] border border-violet-200 bg-violet-50/60 p-3 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-violet-900">
              <BookOpen className="w-5 h-5 text-violet-600" /> Paste Google's answer
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={pasteFromClipboard}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-violet-400 text-violet-700 font-semibold text-sm">
                <ClipboardPaste className="w-4 h-4" /> Paste from Clipboard
              </button>
              <button type="button" onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-violet-400 text-violet-700 font-semibold text-sm">
                <Upload className="w-4 h-4" /> Upload file
              </button>
              <input ref={fileRef} type="file" accept=".md,.markdown,.txt,text/plain,text/markdown" className="hidden" onChange={onFile} />
            </div>
            <textarea value={text} onChange={e => change(e.target.value)} onPaste={auto.arm} rows={6}
              placeholder={'## Overview and Classification\n...\n## Mechanism of Action\n...'}
              className="w-full rounded-lg border border-violet-200 bg-white p-2 text-sm font-mono" />
            {(error || result?.error) && <p className="text-xs text-red-600">{error || result.error}</p>}
            {parsed && (
              <div className="rounded-lg bg-white border border-violet-200 p-2 text-xs space-y-2">
                <p className="font-semibold text-violet-900">
                  Preview — {parsed.found.length} of {CLASS_NOTE_SECTIONS.length} sections will be saved to {label}:
                </p>
                <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                  {CLASS_NOTE_SECTIONS.filter(s => parsed.updates[s.key]).map(({ key, header }) => (
                    <div key={key} className="rounded-md border border-violet-100 bg-violet-50/50 p-2">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-violet-700">
                        {header} · {wordCount(parsed.updates[key])} words
                        {existing?.[key] ? <span className="text-amber-700 normal-case font-semibold"> · replaces existing</span> : null}
                      </p>
                      <p className="text-sm text-drug-text whitespace-pre-line break-words line-clamp-4">{parsed.updates[key]}</p>
                    </div>
                  ))}
                </div>
                {parsed.missing.length > 0 && (
                  <p className="text-amber-700">Not found in this answer (left as they are): {parsed.missing.map(k => CLASS_SECTION_LABEL[k]).join(', ')}.</p>
                )}
              </div>
            )}
            {state === 'saved' && <p className="text-sm font-semibold text-green-700">Saved to {label}.</p>}
            <div className="flex gap-2">
              <button type="button" onClick={save} disabled={!parsed || state === 'saving'}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-violet-600 text-white font-semibold text-sm disabled:opacity-50">
                {state === 'saving' ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : <><Save className="w-4 h-4" /> Save class note</>}
              </button>
              {text && (
                <button type="button" onClick={() => change('')} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 font-semibold text-sm">Clear</button>
              )}
              {hasNote && (
                <button type="button" onClick={remove} aria-label="Delete saved note"
                  className="px-3 py-2 rounded-lg border border-red-300 text-red-600"><Trash2 className="w-4 h-4" /></button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
