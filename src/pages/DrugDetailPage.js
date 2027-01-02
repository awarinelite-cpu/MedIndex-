import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Pill, AlertTriangle, Heart, Baby, Clock,
  FlaskConical, ChevronLeft, Stethoscope, ClipboardList, Check, X, Plus,
  Sparkles, RefreshCw, Save, ImageIcon, Volume2, Share2, Loader2,
  Upload, ClipboardPaste, Tag, ChevronRight, Trash2, ImagePlus,
  Activity, ChevronDown, ShieldCheck, Info, Users, PlusSquare, FileText, Atom, CheckCircle2, Pencil,
} from 'lucide-react';
import { SYSTEM_CONDITIONS } from '../data/systemConditions';
import { useDrugs } from '../hooks/useDrugs';
import { recordRecentDrug } from '../hooks/useRecentlyViewed';
import DrugInteractionChecker from '../components/DrugInteractionChecker';
import FavouriteHeart from '../components/FavouriteHeart';
import { useAuth } from '../context/AuthContext';
import { useAiProvider } from '../context/AiProviderContext';
import { renderAiText } from '../utils/renderAiText';
import { parseAiDrugDetail, cleanCitationsDeep } from '../utils/parseAiDrugDetail';
import { summariseStrength } from '../utils/summariseStrength';
import { needsStrengthOnly, fetchPronunciationText, savePronunciation, fetchBrandsText, saveBrandNames, saveTabAiInsight } from '../utils/aiDrugSave';
import { TAB_SECTIONS, missingTabFields, fillTabWithAi } from '../utils/aiSectionFill';
import { shareDrugPdf } from '../utils/exportDrugPdf';
import PasteZone from '../components/PasteZone';
import { parsePrices, googlePriceUrl } from '../utils/parsePrices';
import ManualDrugInfoEntry from '../components/ManualDrugInfoEntry';
import { splitIntoBullets, justifyStyle } from '../utils/bulletText';
import { imagesFromPasteEvent, imagesFromClipboardApi, ONE_PICTURE_NOTE } from '../utils/clipboardImages';
import useAutoPasteImages from '../hooks/useAutoPasteImages';
import {
  generateDrugImage, saveDrugImage, saveDrugImageUrl, saveDrugImageUrls,
  findRealDrugImage, saveFoundDrugImage, uploadImageToImgChest, uploadImageUrlToImgChest,
  uploadClipboardImageToImgChest, getDrugImages, deleteDrugImage, normalizeImageUrl,
} from '../utils/generateDrugImage';
import {
  collection, doc, updateDoc, addDoc,
  serverTimestamp, Timestamp,
} from 'firebase/firestore';
import { loadUserLists, invalidateUserLists } from '../utils/userListsCache';
import { db } from '../firebase';
import { getDisplayDrugClass } from '../utils/drugCategory';
import GoogleIcon from '../components/icons/GoogleIcon';

// ── Route badges ─────────────────────────────────────────────────────────────
const ROUTE_META = {
  'PO':  { label: 'Oral (PO)',          color: '#1D4ED8', bg: '#EFF6FF' },
  'IV':  { label: 'Intravenous (IV)',   color: '#065F46', bg: '#ECFDF5' },
  'IM':  { label: 'Intramuscular (IM)', color: '#7C3AED', bg: '#F5F3FF' },
  'SC':  { label: 'Subcutaneous (SC)',  color: '#B45309', bg: '#FFFBEB' },
  'SL':  { label: 'Sublingual (SL)',    color: '#BE185D', bg: '#FDF2F8' },
  'PR':  { label: 'Rectal (PR)',        color: '#C2410C', bg: '#FFF7ED' },
  'INH': { label: 'Inhaled (INH)',      color: '#0E7490', bg: '#ECFEFF' },
  'TOP': { label: 'Topical (TOP)',      color: '#166534', bg: '#F0FDF4' },
  'NAS': { label: 'Nasal (NAS)',        color: '#1E40AF', bg: '#EFF6FF' },
  'TD':  { label: 'Transdermal (TD)',   color: '#92400E', bg: '#FFFBEB' },
};

const PROCEDURAL_ROUTE_RE = /\b(?:IV|IM|SC)\s+(?:cannula\w*|catheter\w*|line|access|insertion|puncture|start|placement)\b/gi;

// Detect which routes appear in dosage text
function detectRoutes(doseTexts) {
  // doseTexts can be a single string or an array of strings (adult/child/renal combined)
  const rawCombined = Array.isArray(doseTexts) ? doseTexts.filter(Boolean).join(' \n ') : doseTexts;
  if (!rawCombined) return [];
  // Ignore procedural mentions (e.g. "IV cannulation") - not a route of the drug
  const combined = String(rawCombined).replace(PROCEDURAL_ROUTE_RE, ' ');
  const found = [];
  // Check for route abbreviations as whole words
  const text = combined.toUpperCase();
  Object.keys(ROUTE_META).forEach(r => {
    // Match PO, IV etc. as word boundaries
    const re = new RegExp(`\\b${r}\\b`);
    if (re.test(text)) found.push(r);
  });
  // Also detect "buccal", "rectal", "oral", "sublingual" written out
  if (/\boral\b/i.test(combined) && !found.includes('PO'))   found.push('PO');
  if (/\brectal\b/i.test(combined) && !found.includes('PR')) found.push('PR');
  if (/\bbuccal\b/i.test(combined))                          found.push('SL'); // treat buccal like SL display
  if (/\binhale|inhal|nebul/i.test(combined) && !found.includes('INH')) found.push('INH');
  if (/\btopical|transdermal\b/i.test(combined) && !found.includes('TOP')) found.push('TOP');
  if (/\bsubcutan|SC\b/i.test(combined) && !found.includes('SC')) found.push('SC');
  return [...new Set(found)];
}

// Bulleted + justified list; splits on lines, pipes and sentences.
function renderBullets(value, danger = false) {
  const textClass = danger ? 'text-red-700 dark:text-red-400' : 'text-drug-text';
  const dotClass = danger ? 'text-red-500' : 'text-primary-400';
  const items = splitIntoBullets(value);
  if (items.length === 0) return <em className="text-drug-muted">No data available</em>;
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className={`flex items-start gap-2 leading-relaxed ${textClass}`}>
          <span className={`${dotClass} mt-0.5 flex-shrink-0`}>•</span>
          <span className="flex-1" style={justifyStyle}>{item}</span>
        </li>
      ))}
    </ul>
  );
}

// Render dosage text with route abbreviations highlighted inline
function renderDosageWithRoutes(text) {
  if (!text) return <em className="text-drug-muted">No data available</em>;

  // Split on newlines or pipe for sections
  const sections = splitIntoBullets(text);

  return (
    <div className="space-y-3">
      {sections.map((section, i) => {
        // Highlight route abbreviations within the text
        const parts = section.split(/\b(PO|IV|IM|SC|SL|PR|INH|TOP|NAS|TD)\b(?!\s+(?:cannula\w*|catheter\w*|line|access|insertion|puncture|start|placement))/g);
        return (
          <div key={i} className="flex items-start gap-2">
            <span className="text-primary-400 mt-1 flex-shrink-0">•</span>
            <p className="flex-1 text-drug-text leading-relaxed" style={justifyStyle}>
              {parts.map((part, j) => {
                const meta = ROUTE_META[part];
                if (meta) {
                  return (
                    <span
                      key={j}
                      style={{
                        background: meta.bg,
                        color: meta.color,
                        padding: '1px 6px',
                        borderRadius: 4,
                        fontSize: '0.8em',
                        fontWeight: 700,
                        margin: '0 2px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {part}
                    </span>
                  );
                }
                return part;
              })}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// Nursing action: splits "Label: text" sections, then each sentence into a justified bullet.
function NursingActionList({ value }) {
  if (!value) return <em className="text-drug-muted">No data available</em>;
  const raw = String(value).replace(/\r/g, '').trim();
  const labelRe = /(?:^|\n|(?<=[.!?])\s+)(?=[A-Z][A-Za-z &/,'-]{2,40}:\s)/;
  const chunks = raw.split(labelRe).map(s => s.trim()).filter(Boolean);
  const sections = chunks.map(c => {
    const m = c.match(/^([A-Z][A-Za-z &/,'-]{2,40}):\s*([\s\S]*)$/);
    return m ? { title: m[1], body: m[2] } : { title: '', body: c };
  });
  const toBullets = (body) => body
    .split(/\n+|(?<=[.!?])\s+(?=[A-Z])/)
    .map(s => s.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
  const justify = { textAlign: 'justify', hyphens: 'auto', WebkitHyphens: 'auto' };
  return (
    <div className="space-y-4">
      {sections.map((s, i) => (
        <div key={i}>
          {s.title && <h3 className="text-base font-bold mb-1.5" style={{ color: 'var(--navy-text)' }}>{s.title}</h3>}
          <ul className="space-y-1.5">
            {toBullets(s.body).map((b, j) => (
              <li key={j} className="flex items-start gap-2 text-drug-text leading-relaxed">
                <span className="text-primary-400 mt-0.5 flex-shrink-0">•</span>
                <span className="flex-1" style={justify}>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// Splits on commas, but not on commas that fall inside parentheses — so
// "ACS (NSTEMI, STEMI adjunct — ESSENCE/SYNERGY trials)" stays one item
// instead of being torn apart mid-phrase.
function splitCSVRespectingParens(value) {
  const items = [];
  let current = '';
  let depth = 0;
  for (const char of value) {
    if (char === '(') depth++;
    if (char === ')') depth = Math.max(0, depth - 1);
    if (char === ',' && depth === 0) {
      items.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) items.push(current.trim());
  return items.filter(Boolean);
}

// For a badge like "DVT/PE — treatment and secondary prevention" or
// "ACS (NSTEMI, STEMI adjunct)", use just the core condition ("DVT/PE",
// "ACS") as the search term — the full explanatory clause is unlikely to
// appear verbatim in another drug's indications list.
function coreConditionTerm(indication) {
  return indication.split(/—|\(/)[0].trim() || indication;
}

// Common abbreviations whose trailing period shouldn't be treated as a
// sentence boundary (so "e.g. elderly patients" doesn't get cut in half).
const SENTENCE_ABBREV_RE = /\b(?:e\.g|i\.e|etc|vs|approx|no|fig|dr|mr|mrs|ms|prof|sr|jr|vol|pp|al|st)\.$/i;

// Splits a block of prose into individual sentences, so long AI-generated
// paragraphs (which often pack several distinct facts into one field) can
// be shown as separate bullets instead of one wall of text.
function splitIntoSentences(text) {
  const pieces = text.split(/(?<=[.!?])\s+(?=[A-Z(])/);
  const sentences = [];
  let buffer = '';
  for (const piece of pieces) {
    buffer = buffer ? `${buffer} ${piece}` : piece;
    const lastWord = buffer.trim().split(/\s+/).pop() || '';
    if (SENTENCE_ABBREV_RE.test(lastWord)) continue; // false split, keep accumulating
    sentences.push(buffer.trim());
    buffer = '';
  }
  if (buffer.trim()) sentences.push(buffer.trim());
  return sentences.filter(Boolean);
}

// Indications sometimes come as a short true CSV list ("Hypertension, Heart
// failure, Edema") and sometimes as long AI-generated prose where commas are
// just normal grammar inside a sentence, not list separators (e.g. "used
// with mifepristone, or as a misoprostol-only regimen..." is ONE
// indication, not two). Comma-splitting prose like that chops single facts
// in half, so: if the text has an internal sentence boundary at all, treat
// it as prose and split ONLY by sentence, ignoring commas entirely.
// Otherwise it's a flat list — split by comma as before.
function splitIndicationsForDisplay(value) {
  const trimmed = value.trim();
  const looksLikeProse = /[.!?]\s+[A-Z(]/.test(trimmed);
  if (looksLikeProse) {
    return splitIntoSentences(trimmed);
  }
  return splitCSVRespectingParens(trimmed).map(s => s.replace(/\.$/, '').trim()).filter(Boolean);
}

// Renders "What it's used for" as a bulleted list rather than pill badges —
// pills work for short single-word conditions but wrap into unreadable
// blobs once the field holds full AI-written indication paragraphs. Short
// items (true condition names) stay clickable through to Browse; long,
// sentence-style bullets render as plain text since they're descriptive
// prose rather than a single searchable condition term.
function renderIndicationsList(value, opts = {}) {
  if (!value) return <em className="text-drug-muted">No data available</em>;
  const { linkTo } = opts;
  const items = splitIndicationsForDisplay(value);
  if (items.length <= 1) {
    return <p className="text-drug-text leading-relaxed whitespace-pre-line">{value}</p>;
  }
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-drug-text leading-relaxed">
          <span className="text-primary-500 leading-relaxed">•</span>
          {linkTo && item.length <= 60 ? (
            <Link to={linkTo(item)} className="hover:text-primary-700 hover:underline">
              {item}
            </Link>
          ) : (
            <span>{item}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

// Off-label use is stored as one run-on paragraph ("1. Foo: … 2. Bar: …").
// Split it into its numbered / bulleted / line-separated items so it can be
// shown as a proper bullet list, with the short leading "Label:" in bold.
function splitOffLabelItems(value) {
  if (!value) return [];
  const text = String(value).replace(/\r/g, '').trim();
  const parts = text
    .split(/\n+|(?:^|\s)(?=\d{1,2}[.)]\s+[A-Z(])/)
    .map(p => p.replace(/^\s*(?:\d{1,2}[.)]|[-•*])\s+/, '').trim())
    .filter(Boolean);
  return parts;
}

function renderOffLabelList(value) {
  const items = splitOffLabelItems(value);
  if (items.length <= 1) {
    return <p className="text-drug-text leading-relaxed whitespace-pre-line">{value}</p>;
  }
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => {
        const m = item.match(/^([^:]{2,80}):\s+([\s\S]+)$/);
        return (
          <li key={i} className="flex gap-2 text-drug-text leading-relaxed">
            <span className="text-primary-500 leading-relaxed">•</span>
            <span>
              {m ? <><strong className="font-bold">{m[1]}:</strong> {m[2]}</> : item}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/* Admin-only small pencil beside the drug name: renames the drug (generic_name). */
function EditDrugNameButton({ drug, onSaved }) {
  const { isAdmin } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!isAdmin) return null;
  const onClick = async () => {
    if (busy) return;
    if (drug._seed) { window.alert(`"${drug.generic_name}" is built-in sample data and cannot be renamed here.`); return; }
    const typed = window.prompt('Edit drug name:', drug.generic_name || '');
    const name = String(typed || '').trim();
    if (!name || name === drug.generic_name) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'drugs', drug.firestoreId || drug.id), { generic_name: name, last_updated: serverTimestamp() });
      onSaved({ generic_name: name });
    } catch (err) { window.alert(`Could not rename: ${err.message || err}`); }
    setBusy(false);
  };
  return (
    <button type="button" onClick={onClick} disabled={busy} aria-label={`Edit name of ${drug.generic_name}`} title="Edit drug name"
      className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-50 text-primary-700 border border-primary-100 disabled:opacity-50">
      {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Pencil className="w-3.5 h-3.5" strokeWidth={2.4} />}
    </button>
  );
}

/* ── In-tab AI fill ───────────────────────────────────────────────────────
   Shown inside each information tab. If any of that tab's fields are missing
   on the drug record, an admin can generate JUST that tab's information with
   AI. The result is saved onto the drug and appears in the tab immediately. */
function AiSectionFill({ drug, tabId, onFilled }) {
  const { isAdmin } = useAuth();
  const { provider } = useAiProvider();
  const [state, setState] = useState('idle'); // idle | generating | done | error
  const [error, setError] = useState('');

  const cfg     = TAB_SECTIONS[tabId];
  const missing = missingTabFields(drug, tabId);

  if (!cfg) return null;

  const allMissing = missing.length === cfg.fields.length;
  const hasContent = missing.length === 0;

  const handleGenerate = async (opts = {}) => {
    if (hasContent && !opts.confirmed) {
      const ok = window.confirm(
        `Regenerate ${cfg.label} with AI? This will replace the current ${cfg.label.toLowerCase()} information saved for this drug.`
      );
      if (!ok) return;
    }
    setState('generating');
    setError('');
    try {
      const updates = await fillTabWithAi({ drug, tabId, endpoint: provider.endpoint });
      onFilled(updates);
      setState('done');
    } catch (e) {
      setError(e.message || 'Failed to generate this section.');
      setState('error');
    }
  };

  // This tab's fields are already fully populated — instead of the big
  // "info missing" card, show a small, unobtrusive Regenerate control (same
  // idea as the Regenerate button on the AI Insights tab) so a bad/partial
  // AI generation can always be redone.
  if (hasContent) {
    return (
      <div className="mt-2 flex items-center gap-3 flex-wrap">
        <button
          onClick={() => handleGenerate()}
          disabled={state === 'generating'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-800 disabled:opacity-60"
        >
          {state === 'generating' ? (
            <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Regenerating {cfg.label}…</>
          ) : (
            <><RefreshCw className="w-3.5 h-3.5" /> Regenerate {cfg.label} with AI</>
          )}
        </button>
        {state === 'done' && (
          <span className="text-xs font-semibold text-green-700 inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5" /> Updated
          </span>
        )}
        {state === 'error' && (
          <span className="text-xs text-red-600">{error}</span>
        )}
      </div>
    );
  }

  return (
    <div className="section-card p-5 border border-primary-200 bg-primary-50/50">
      <div className="flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm text-drug-text">
            {allMissing
              ? <>No <strong>{cfg.label}</strong> information saved for this drug yet.</>
              : <>Some <strong>{cfg.label}</strong> information is missing for this drug.</>}
            {' '}{isAdmin ? 'Generate it with AI and save it to this record.' : 'Generate it with AI.'}
          </p>
          {state === 'error' && <p className="text-sm text-red-600 mt-2">{error}</p>}
          {state === 'done' && (
            <p className="text-sm text-green-700 mt-2 inline-flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              {isAdmin
                ? 'Saved — the information above has been added to this drug.'
                : `Here's the ${cfg.label.toLowerCase()} information — see it in the tab above.`}
            </p>
          )}
          {state !== 'done' && (
            <button
              onClick={handleGenerate}
              disabled={state === 'generating'}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-semibold hover:bg-primary-700 transition-colors disabled:opacity-60"
            >
              {state === 'generating'
                ? <><RefreshCw className="w-4 h-4 animate-spin" /> Generating {cfg.label}…</>
                : <><Sparkles className="w-4 h-4" /> {state === 'error' ? 'Try again' : `Generate ${cfg.label} with AI`}</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Name Pronunciation: speaker button (always available, free, uses the
   device's own text-to-speech) + AI-generated phonetic spelling (e.g.
   "am-ox-i-SIL-in"), fetched on demand and cached on the drug record. Kept
   fully separate from REQUIRED_FIELD_GROUPS/isDrugComplete — this is a nice-
   to-have, not something that should ever flag existing drugs as incomplete. */
function speakDrugName(name) {
  if (!name || typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel(); // stop anything already playing
  const utterance = new SpeechSynthesisUtterance(name);
  utterance.lang = 'en-US';
  utterance.rate = 0.85; // a little slower than default for clarity
  window.speechSynthesis.speak(utterance);
}

function NamePronunciation({ drug, onFilled }) {
  const { provider } = useAiProvider();
  const [state, setState] = useState('idle'); // idle | generating | error
  const [error, setError] = useState('');
  const supportsSpeech = typeof window !== 'undefined' && !!window.speechSynthesis;

  const handleGeneratePronunciation = async () => {
    setState('generating');
    setError('');
    try {
      const text = await fetchPronunciationText({ genericName: drug.generic_name, endpoint: provider.endpoint });
      await savePronunciation({ drug, pronunciation: text });
      onFilled({ pronunciation: text });
      setState('idle');
    } catch (e) {
      setError(e.message || 'Failed to generate pronunciation.');
      setState('error');
    }
  };

  const pron = String(drug.pronunciation || '').replace(/^\/+|\/+$/g, '').trim();

  return (
    <div className="flex items-center gap-2 flex-wrap mt-1.5 text-primary-600">
      {supportsSpeech && (
        <button
          onClick={() => speakDrugName(drug.generic_name)}
          title={`Hear "${drug.generic_name}" pronounced`}
          aria-label="Hear pronunciation"
          className="inline-flex items-center justify-center text-primary-600 hover:text-primary-800 flex-shrink-0"
        >
          <Volume2 className="w-6 h-6" />
        </button>
      )}

      {pron ? (
        <span className="text-sm sm:text-base font-semibold">Pronunciation: {pron}</span>
      ) : state === 'generating' ? (
        <span className="text-xs text-drug-muted inline-flex items-center gap-1">
          <RefreshCw className="w-3 h-3 animate-spin" /> Generating pronunciation…
        </span>
      ) : (
        <button
          onClick={handleGeneratePronunciation}
          className="text-sm font-semibold text-primary-600 hover:text-primary-800 inline-flex items-center gap-1"
        >
          <Sparkles className="w-3.5 h-3.5" /> {state === 'error' ? 'Try again' : 'Add pronunciation'}
        </button>
      )}
      {state === 'error' && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}

function normalizeBrandDrugName(name) {
  return (name || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function BrandsButton({ drug, onFilled, drugs }) {
  const { provider } = useAiProvider();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState('idle'); // idle | loading | error
  const [error, setError] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [aiBrands, setAiBrands] = useState(null); // brands fetched this session, not yet reflected in `drug` prop

  const storedBrands = (drug.brand_names || '')
    .split(',')
    .map(b => b.trim())
    .filter(Boolean);

  const brands = aiBrands !== null ? aiBrands : storedBrands;

  // Map of known generic-name drugs so a brand can jump straight to its
  // existing detail page instead of always hitting the AI fallback.
  const existingByName = useMemo(() => {
    const map = new Map();
    (drugs || []).forEach(d => {
      if (d.generic_name) map.set(normalizeBrandDrugName(d.generic_name), d);
    });
    return map;
  }, [drugs]);

  const runFetch = async () => {
    const text = await fetchBrandsText({ genericName: drug.generic_name, drugClass: drug.drug_class, endpoint: provider.endpoint });
    return /^none known$/i.test(text.trim())
      ? []
      : text.split(',').map(b => b.trim()).filter(Boolean);
  };

  const handleOpen = async () => {
    setOpen(v => !v);
    if (storedBrands.length > 0 || aiBrands !== null || state === 'loading') return;

    setState('loading');
    setError('');
    try {
      const found = await runFetch();
      setAiBrands(found);
      setState('idle');
      if (found.length > 0) {
        const brandNames = found.join(', ');
        await saveBrandNames({ drug, brandNames });
        onFilled?.({ brand_names: brandNames });
      }
    } catch (e) {
      setError(e.message || 'Failed to look up brand names.');
      setState('error');
    }
  };

  const handleRegenerate = async (e) => {
    e.stopPropagation();
    if (regenerating) return;
    setRegenerating(true);
    setError('');
    try {
      const found = await runFetch();
      // Merge with whatever is already showing so "regenerate" adds more
      // rather than throwing away brands the user already saw/saved.
      const merged = [...brands];
      const seen = new Set(merged.map(b => normalizeBrandDrugName(b)));
      found.forEach(b => {
        const key = normalizeBrandDrugName(b);
        if (key && !seen.has(key)) {
          seen.add(key);
          merged.push(b);
        }
      });
      setAiBrands(merged);
      setState('idle');
      if (merged.length > 0) {
        const brandNames = merged.join(', ');
        await saveBrandNames({ drug, brandNames });
        onFilled?.({ brand_names: brandNames });
      }
    } catch (e) {
      setError(e.message || 'Failed to regenerate brand names.');
      setState('error');
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold pl-3 pr-2 py-1 rounded-full bg-primary-50 text-primary-800 border border-primary-200 hover:bg-primary-100 transition-colors"
      >
        <Tag className="w-4 h-4 text-primary-700" />
        Brands{brands.length > 0 ? ` (${brands.length})` : ''}
        <ChevronRight className="w-4 h-4" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-white border border-drug-border rounded-xl shadow-lg z-20 p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-xs font-bold text-drug-muted uppercase tracking-wide">
                Other brand names for {drug.generic_name}
              </p>
              <button
                onClick={handleRegenerate}
                disabled={regenerating || state === 'loading'}
                title="Regenerate brand names"
                className="flex-shrink-0 p-1 rounded-full text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
              </button>
            </div>
            {state === 'loading' ? (
              <p className="text-xs text-drug-muted inline-flex items-center gap-1.5 py-1">
                <RefreshCw className="w-3 h-3 animate-spin" /> Asking AI for brand names…
              </p>
            ) : state === 'error' ? (
              <p className="text-xs text-red-600">{error}</p>
            ) : brands.length === 0 ? (
              <p className="text-xs text-drug-muted">No known brand names found for this drug.</p>
            ) : (
              <ul className="space-y-1 max-h-60 overflow-y-auto">
                {brands.map((b, i) => {
                  const existing = existingByName.get(normalizeBrandDrugName(b));
                  const to = existing
                    ? `/drug/${existing.id || existing.firestoreId}`
                    : `/ai-drug/${encodeURIComponent(b)}`;
                  return (
                    <li key={i}>
                      <Link
                        to={to}
                        onClick={() => setOpen(false)}
                        className="block text-sm text-drug-text px-2 py-1.5 rounded-lg bg-gray-50 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                      >
                        {b}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

const TABS = [
  { id: 'overview',     label: 'Overview',     icon: Pill,          color: '#0B3A82' },
  { id: 'dosage',       label: 'Dosage',        icon: Clock,         color: '#0F766E' },
  { id: 'safety',       label: 'Safety',        icon: AlertTriangle, color: '#B91C1C' },
  { id: 'interactions', label: 'Interactions',  icon: FlaskConical,  color: '#C2410C' },
  { id: 'pharmacology', label: 'Pharmacology',  icon: Heart,         color: '#7E22CE' },
  { id: 'nursing',      label: 'Nursing Notes', icon: Stethoscope,   color: '#15803D' },
  { id: 'ai-insights',  label: 'AI Insights',   icon: Sparkles,      color: '#BE185D' },
];

/* ── Drug Image gallery (swipe to view more than one picture) ───────────── */
function DrugImageGallery({ images, altBase }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = (i) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(i, images.length - 1));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  const handleScroll = (e) => {
    const el = e.currentTarget;
    if (!el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== activeIndex) setActiveIndex(i);
  };

  if (images.length <= 1) {
    const img = images[0];
    return img ? (
      <img
        src={img.url}
        alt={img.is_real ? altBase : `AI-generated illustration of ${altBase}`}
        className="w-full aspect-[3/2] object-cover rounded-lg border border-drug-border"
      />
    ) : null;
  }

  return (
    <div className="relative w-full">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        data-swipe-gallery="true"
        // Stop every touch event here from bubbling up to the page's
        // tab-swipe listener, so swiping a picture can NEVER also be
        // read as a page/tab swipe — regardless of any other logic.
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        className="flex overflow-x-auto snap-x snap-mandatory rounded-lg border border-drug-border scroll-smooth"
        style={{ scrollbarWidth: 'none', touchAction: 'pan-x pan-y' }}
      >
        {images.map((img, i) => (
          <img
            key={img.url + i}
            src={img.url}
            alt={img.is_real ? `${altBase} (${i + 1} of ${images.length})` : `AI-generated illustration of ${altBase} (${i + 1} of ${images.length})`}
            className="w-full aspect-[3/2] flex-shrink-0 snap-center object-cover bg-white"
            draggable={false}
          />
        ))}
      </div>

      {/* Desktop/tablet arrows — swipe already covers touch devices */}
      {activeIndex > 0 && (
        <button
          onClick={() => scrollToIndex(activeIndex - 1)}
          aria-label="Previous picture"
          className="hidden sm:flex items-center justify-center absolute left-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-drug-border shadow hover:bg-white"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}
      {activeIndex < images.length - 1 && (
        <button
          onClick={() => scrollToIndex(activeIndex + 1)}
          aria-label="Next picture"
          className="hidden sm:flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-drug-border shadow hover:bg-white"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Dot indicators + count badge */}
      <div className="flex items-center justify-center gap-1.5 mt-2">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollToIndex(i)}
            aria-label={`Go to picture ${i + 1}`}
            className={`w-1.5 h-1.5 rounded-full transition-colors ${i === activeIndex ? 'bg-primary-600' : 'bg-drug-border'}`}
          />
        ))}
      </div>
      <p className="text-[0.6875rem] text-drug-muted text-center mt-1">
        Swipe to see more — {activeIndex + 1} of {images.length}
      </p>
    </div>
  );
}

/* ── Drug Image (AI illustration) ────────────────────────────────────────── */
function DrugImageCard({ drug }) {
  const { isAdmin } = useAuth();
  const docId = drug.firestoreId || drug.id;
  const images = useMemo(() => getDrugImages(drug), [drug]);
  const hasImages = images.length > 0;

  const [state, setState] = useState('idle'); // idle | generating | error
  const [error, setError] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [urlState, setUrlState] = useState('idle'); // idle | saving | error
  const [showUrlField, setShowUrlField] = useState(false);
  // idle | searching | not-found | error
  const [findState, setFindState] = useState('idle');
  const [uploadState, setUploadState] = useState('idle'); // idle | uploading | error
  const [fetchUrlInput, setFetchUrlInput] = useState('');
  const [fetchUrlState, setFetchUrlState] = useState('idle'); // idle | fetching | error
  const [pasteState, setPasteState] = useState('idle'); // idle | uploading | error
  const [pasteNotice, setPasteNotice] = useState('');
  const [batchProgress, setBatchProgress] = useState(''); // e.g. "Uploading 2 of 5…"
  const [deleteState, setDeleteState] = useState('idle'); // idle | deleting | error
  // Pictures just saved whose Firestore snapshot may not have reached `images`
  // yet — merged into the next save so back-to-back auto-pastes never overwrite
  // each other. Entries drop out as soon as the live list contains them.
  const pendingSavedRef = useRef([]);
  const autoPasteOnRef = useRef(false);

  const handleFindReal = async () => {
    setFindState('searching');
    setError('');
    try {
      const found = await findRealDrugImage({ genericName: drug.generic_name });
      if (!found) {
        setFindState('not-found');
        return;
      }
      await saveFoundDrugImage({ docId, existingImages: images, found });
      // Live listener pushes drug.images/image_url etc. in automatically.
      setFindState('idle');
    } catch (e) {
      setError(e.message || 'Failed to search for an image.');
      setFindState('error');
    }
  };

  const handleGenerate = async () => {
    setState('generating');
    setError('');
    try {
      const imageDataUrl = await generateDrugImage({
        genericName: drug.generic_name,
        drugClass:   drug.drug_class,
        strength:    drug.strength,
      });
      await saveDrugImage({ docId, imageDataUrl, existingImages: images });
      // No reload needed — the live useDrugs() listener pushes the new
      // image to this component automatically within about a second.
      setState('idle');
    } catch (e) {
      setError(e.message || 'Failed to generate an image.');
      setState('error');
    }
  };

  const handleSaveUrl = async () => {
    setUrlState('saving');
    setError('');
    try {
      await saveDrugImageUrl({ docId, url: urlInput, existingImages: images });
      // Live listener will push the new image in automatically.
      setUrlState('idle');
      setUrlInput('');
      setShowUrlField(false);
    } catch (e) {
      setError(e.message || 'Failed to save image link.');
      setUrlState('error');
    }
  };

  // Uploads a batch one after another (gentler on the upload proxy), then saves
  // every successful picture in a single write. Failed ones are reported.
  const uploadManyAndSave = async (items, uploadOne, setBusy) => {
    setBusy('uploading');
    setError('');
    setPasteNotice('');
    const urls = [];
    let failed = 0;
    let lastErr = '';
    for (let i = 0; i < items.length; i++) {
      setBatchProgress(items.length > 1 ? `Uploading ${i + 1} of ${items.length}…` : '');
      try {
        urls.push(await uploadOne(items[i]));
      } catch (err) {
        failed += 1;
        lastErr = err.message || 'Upload failed.';
      }
    }
    setBatchProgress('');
    try {
      if (urls.length > 0) {
        const have = new Set(images.map(im => im.url));
        pendingSavedRef.current = pendingSavedRef.current.filter(e => !have.has(e.url));
        await saveDrugImageUrls({ docId, urls, existingImages: [...images, ...pendingSavedRef.current] });
        pendingSavedRef.current.push(...urls.map(u => ({ url: normalizeImageUrl((u || '').trim()), is_real: false })));
      }
      // Live listener will push the new pictures in automatically.
      if (failed > 0) {
        setError(`${urls.length} of ${items.length} pictures added. ${failed} failed: ${lastErr}`);
        setBusy(urls.length > 0 ? 'idle' : 'error');
      } else {
        setBusy('idle');
        if (!autoPasteOnRef.current) setShowUrlField(false);
      }
    } catch (err) {
      setError(err.message || 'Failed to save the pictures.');
      setBusy('error');
    }
  };

  const handlePhotoSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // allow re-selecting the same files later
    if (files.length === 0) return;
    await uploadManyAndSave(files, (file) => uploadImageToImgChest({ file }), setUploadState);
  };

  const handleFetchUrlUpload = async () => {
    setFetchUrlState('fetching');
    setError('');
    try {
      const hostedUrl = await uploadImageUrlToImgChest({ sourceUrl: fetchUrlInput });
      await saveDrugImageUrl({ docId, url: hostedUrl, existingImages: images });
      // Live listener will push the new image in automatically.
      setFetchUrlState('idle');
      setFetchUrlInput('');
      setShowUrlField(false);
    } catch (err) {
      setError(err.message || 'Failed to fetch and upload that image.');
      setFetchUrlState('error');
    }
  };

  const uploadClipboardBlobs = (blobs) =>
    uploadManyAndSave(blobs, (blob) => uploadClipboardImageToImgChest({ blob }), setPasteState);

  // Auto-paste: pictures copied elsewhere are uploaded and saved as soon as the
  // app sees them on the clipboard — no Paste button.
  const autoPaste = useAutoPasteImages({
    busy: pasteState === 'uploading' || uploadState === 'uploading',
    onImages: async (blobs) => {
      await uploadClipboardBlobs(blobs);
      setPasteNotice(`Auto-added ${blobs.length} copied picture${blobs.length > 1 ? 's' : ''}. Keep copying — the next one will be added automatically.`);
    },
  });
  autoPasteOnRef.current = autoPaste.enabled;

  const handleDeleteImage = async (index) => {
    if (!window.confirm('Remove this picture?')) return;
    setDeleteState('deleting');
    setError('');
    try {
      await deleteDrugImage({ docId, images, index });
      setDeleteState('idle');
    } catch (err) {
      setError(err.message || 'Failed to remove image.');
      setDeleteState('error');
    }
  };

  // Ctrl+V / long-press-paste anywhere on the card, when it (or a child)
  // has focus — works when a picture is on the clipboard from "Copy Image".
  const handlePasteEvent = (e) => {
    const blobs = imagesFromPasteEvent(e);
    if (blobs.length > 0) {
      e.preventDefault();
      uploadClipboardBlobs(blobs);
    }
  };

  // Explicit button using the Async Clipboard API — needed on mobile where
  // there's often no keyboard to trigger a native paste event.
  const handlePasteButton = async () => {
    setPasteState('uploading');
    setError('');
    setPasteNotice('');
    try {
      const blobs = await imagesFromClipboardApi();
      if (blobs.length === 0) throw new Error('No image found on the clipboard. Copy a picture first, then try again.');
      await uploadClipboardBlobs(blobs);
      if (blobs.length === 1) setPasteNotice(ONE_PICTURE_NOTE);
    } catch (err) {
      setError(err.message || 'Failed to paste image from clipboard.');
      setPasteState('error');
    }
  };

  const addPhotoControls = (
    <div className="mt-4 flex flex-col gap-2 max-w-md mx-auto">
      <div className={`rounded-xl border-2 px-3 py-2.5 ${autoPaste.enabled ? 'border-emerald-400 bg-emerald-50' : 'border-violet-200 bg-violet-50/50'}`}>
        <button
          onClick={autoPaste.enabled ? autoPaste.disable : autoPaste.enable}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
            autoPaste.enabled ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-violet-600 text-white hover:bg-violet-700'
          }`}
        >
          {autoPaste.enabled
            ? <><span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" /> Auto-paste is ON — tap to stop</>
            : <><ClipboardPaste className="w-4 h-4" /> Turn on Auto-paste</>}
        </button>
        <p className="text-xs text-drug-muted mt-2 text-center">
          {autoPaste.enabled
            ? (pasteState === 'uploading' && batchProgress ? batchProgress : 'Copy a picture in the browser, then come back here — it uploads and saves by itself.')
            : 'Copy pictures from a website one after another; each one is uploaded and saved to this drug automatically.'}
        </p>
        {autoPaste.status === 'denied' && (
          <p className="text-xs text-red-600 mt-1 text-center">Clipboard access was blocked. Allow it for this app in your browser/app settings, then turn Auto-paste on again.</p>
        )}
        {autoPaste.status === 'unsupported' && (
          <p className="text-xs text-red-600 mt-1 text-center">This browser can’t read the clipboard automatically. Use Paste from Clipboard below instead.</p>
        )}
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={urlInput}
          onChange={e => setUrlInput(e.target.value)}
          placeholder="Paste image link (e.g. from imgur.com)"
          className="flex-1 px-3 py-2 border border-drug-border rounded-lg text-sm"
        />
        <button
          onClick={handleSaveUrl}
          disabled={urlState === 'saving' || !urlInput.trim()}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold text-sm hover:bg-primary-700 disabled:opacity-60"
        >
          {urlState === 'saving' ? 'Saving…' : 'Save Link'}
        </button>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-drug-border" />
        <span className="text-xs text-drug-muted">or</span>
        <div className="flex-1 h-px bg-drug-border" />
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={fetchUrlInput}
          onChange={e => setFetchUrlInput(e.target.value)}
          placeholder="Paste picture URL from a website to upload"
          className="flex-1 px-3 py-2 border border-drug-border rounded-lg text-sm"
        />
        <button
          onClick={handleFetchUrlUpload}
          disabled={fetchUrlState === 'fetching' || !fetchUrlInput.trim()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-primary-600 text-primary-600 rounded-lg font-semibold text-sm hover:bg-primary-50 disabled:opacity-60"
        >
          {fetchUrlState === 'fetching' ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</>
          ) : (
            'Fetch & Upload'
          )}
        </button>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-drug-border" />
        <span className="text-xs text-drug-muted">or</span>
        <div className="flex-1 h-px bg-drug-border" />
      </div>
      <button
        onClick={handlePasteButton}
        disabled={pasteState === 'uploading'}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-primary-600 text-primary-600 rounded-lg font-semibold text-sm hover:bg-primary-50 disabled:opacity-60"
      >
        {pasteState === 'uploading' ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> {batchProgress || 'Uploading…'}</>
        ) : (
          <><ClipboardPaste className="w-4 h-4" /> Paste from Clipboard</>
        )}
      </button>
      <PasteZone onImages={uploadClipboardBlobs} disabled={pasteState === 'uploading'} />
      {pasteNotice && <p className="text-xs text-drug-muted">ℹ {pasteNotice}</p>}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-drug-border" />
        <span className="text-xs text-drug-muted">or</span>
        <div className="flex-1 h-px bg-drug-border" />
      </div>
      <label className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-primary-600 text-primary-600 rounded-lg font-semibold text-sm hover:bg-primary-50 cursor-pointer disabled:opacity-60">
        {uploadState === 'uploading' ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> {batchProgress || 'Uploading…'}</>
        ) : (
          <><Upload className="w-4 h-4" /> Upload Photo(s)</>
        )}
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handlePhotoSelected}
          disabled={uploadState === 'uploading'}
          className="hidden"
        />
      </label>
    </div>
  );

  // Already has at least one saved image — show the gallery to everyone.
  if (hasImages) {
    const primary = images[0];
    return (
      <div className="section-card p-3" tabIndex={0} onPaste={handlePasteEvent}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold">
            Image{images.length > 1 ? `s (${images.length})` : ''}
          </h2>
          {isAdmin && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowUrlField(v => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-800"
              >
                <ImagePlus className="w-3.5 h-3.5" /> Add Another Picture
              </button>
              <button
                onClick={handleGenerate}
                disabled={state === 'generating'}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-800 disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${state === 'generating' ? 'animate-spin' : ''}`} />
                {state === 'generating' ? 'Generating…' : 'Generate AI Picture'}
              </button>
            </div>
          )}
        </div>

        <DrugImageGallery images={images} altBase={drug.generic_name} />

        {isAdmin && images.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
            {images.map((img, i) => (
              <button
                key={img.url + i}
                onClick={() => handleDeleteImage(i)}
                disabled={deleteState === 'deleting'}
                className="inline-flex items-center gap-1 text-[0.6875rem] text-red-600 hover:text-red-800 disabled:opacity-60"
                title={`Remove picture ${i + 1}`}
              >
                <Trash2 className="w-3 h-3" /> Remove #{i + 1}
              </button>
            ))}
          </div>
        )}

        {primary.is_real ? (
          <p className="text-xs text-drug-muted mt-3 text-center">
            Source: {primary.source_url ? (
              <a href={primary.source_url} target="_blank" rel="noopener noreferrer" className="underline">
                {primary.source || 'external source'}
              </a>
            ) : (primary.source || 'external source')}
            {primary.license ? ` · ${primary.license}` : ''}
            {primary.attribution ? ` · ${primary.attribution}` : ''}
          </p>
        ) : (
          isAdmin && (
            <p className="text-xs text-drug-muted mt-3 text-center">
              AI-generated or admin-supplied picture(s) for reference only — not verified product packaging unless sourced above.
            </p>
          )
        )}

        {isAdmin && (showUrlField || autoPaste.enabled) && addPhotoControls}
        {error && <p className="text-xs text-red-600 mt-2 text-center">{error}</p>}
      </div>
    );
  }

  // No image yet — only admins can trigger generation; regular users see nothing.
  if (!isAdmin) return null;

  return (
    <div className="section-card p-6 text-center" tabIndex={0} onPaste={handlePasteEvent}>
      <ImageIcon className="w-8 h-8 text-primary-400 mx-auto mb-3" />
      <p className="text-sm text-drug-muted mb-4">No image yet for {drug.generic_name}.</p>
      <button
        onClick={handleFindReal}
        disabled={findState === 'searching'}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl font-semibold text-sm hover:bg-primary-700 transition-colors disabled:opacity-60"
      >
        {findState === 'searching' ? (
          <><RefreshCw className="w-4 h-4 animate-spin" /> Searching Wikimedia / openFDA…</>
        ) : (
          <><ImageIcon className="w-4 h-4" /> Find Real Image</>
        )}
      </button>
      {findState === 'not-found' && (
        <p className="text-xs text-drug-muted mt-2">
          No freely-licensed photo found. Try an AI illustration instead:
        </p>
      )}
      <div className="mt-3">
        <button
          onClick={handleGenerate}
          disabled={state === 'generating'}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-primary-600 text-primary-600 rounded-xl font-semibold text-sm hover:bg-primary-50 transition-colors disabled:opacity-60"
        >
          {state === 'generating' ? (
            <><RefreshCw className="w-4 h-4 animate-spin" /> Generating…</>
          ) : (
            <><Sparkles className="w-4 h-4" /> Generate AI Illustration</>
          )}
        </button>
      </div>
      <div className="flex items-center gap-3 my-4 max-w-xs mx-auto">
        <div className="flex-1 h-px bg-drug-border" />
        <span className="text-xs text-drug-muted">or add a picture directly</span>
        <div className="flex-1 h-px bg-drug-border" />
      </div>
      {addPhotoControls}
      {error && <p className="text-xs text-red-600 mt-3">{error}</p>}
    </div>
  );
}

/* ── AI Insights Tab ─────────────────────────────────────────────────────── */
function AiInsightsTab({ drug }) {
  const { isAdmin }    = useAuth();
  const { provider }   = useAiProvider();
  // If already saved to Firestore, show immediately — no need to regenerate
  const [state, setState]       = useState(drug.ai_insights ? 'done' : 'idle');
  const [text, setText]         = useState(drug.ai_insights || '');
  const [error, setError]       = useState('');
  const [saveState, setSaveState] = useState(drug.ai_insights ? 'saved' : 'idle');
  // idle | saving | confirm | saved | error
  const [saveError, setSaveError] = useState('');

  // Fields the Overview/Dosage/Safety/etc. tabs actually read from.
  const STRUCTURED_FIELDS = [
    'overview', 'strength', 'indications', 'off_label_use', 'therapeutic_note', 'pharmacology',
    'adult_dose', 'child_dose', 'renal_dose', 'administration', 'nstg_recommendations',
    'contraindications', 'precautions', 'pregnancy_lactation', 'interaction',
    'adverse_effect', 'advice_to_patients', 'nursing_action', 'pharmacovigilance',
    'product_description', 'storage_recommendations', 'pack_size_price',
  ];

  const writeToFirestore = async (parsedFields) => {
    await updateDoc(doc(db, 'drugs', drug.firestoreId || drug.id), {
      ...parsedFields,
      ai_insights:  text,
      last_updated: serverTimestamp(),
    });
  };

  const fetchInsights = async () => {
    setState('loading');
    setError('');
    setText('');
    setSaveState('idle');
    try {
      const knownData = [
        drug.overview && `Overview: ${drug.overview}`,
        drug.strength && `Strength: ${drug.strength}`,
        drug.indications && `Indications: ${drug.indications}`,
        drug.off_label_use && `Off-label therapeutic use: ${drug.off_label_use}`,
        drug.therapeutic_note && `Therapeutic note: ${drug.therapeutic_note}`,
        drug.adult_dose && `Adult dose: ${drug.adult_dose}`,
        drug.child_dose && `Child dose: ${drug.child_dose}`,
        drug.renal_dose && `Renal dose: ${drug.renal_dose}`,
        drug.administration && `Administration: ${drug.administration}`,
        drug.nstg_recommendations && `NSTG recommendations: ${drug.nstg_recommendations}`,
        drug.pharmacology && `Pharmacology: ${drug.pharmacology}`,
        drug.advice_to_patients && `Advice to patients: ${drug.advice_to_patients}`,
        drug.contraindications && `Contraindications: ${drug.contraindications}`,
        drug.precautions && `Precautions: ${drug.precautions}`,
        drug.pregnancy_lactation && `Pregnancy/lactation: ${drug.pregnancy_lactation}`,
        drug.interaction && `Interactions: ${drug.interaction}`,
        drug.adverse_effect && `Known adverse effects: ${drug.adverse_effect}`,
        drug.nursing_action && `Nursing action: ${drug.nursing_action}`,
        drug.pharmacovigilance && `Pharmacovigilance: ${drug.pharmacovigilance}`,
        drug.product_description && `Product description: ${drug.product_description}`,
        drug.storage_recommendations && `Storage: ${drug.storage_recommendations}`,
        drug.pack_size_price && `Pack size/price: ${drug.pack_size_price}`,
        drug.nafdac_no && `NAFDAC no.: ${drug.nafdac_no}`,
      ].filter(Boolean).join('\n');

      const res = await fetch(provider.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          genericName: drug.generic_name,
          brandNames:  drug.brand_names || '',
          drugClass:   drug.drug_class  || '',
          knownData,
        }),
      });

      if (!res.ok || !res.body) {
        let message = 'Something went wrong.';
        try { message = (await res.json()).error || message; } catch {}
        throw new Error(message);
      }

      setState('streaming');
      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let full = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setText(full);
      }
      setState('done');

      // Non-admins never see the Save button, a "✓ Saved" badge, or a page
      // reload — but this still saves in the background. Unlike before, it
      // no longer overwrites fields blind: saveTabAiInsight snapshots
      // whatever was there first (if it was previously clean/admin-set) and
      // flags the record `needs_review` so it surfaces on /admin/review
      // instead of silently replacing verified content.
      if (!isAdmin) {
        try {
          const parsedFields = parseAiDrugDetail(full);
          const drugId = drug.firestoreId || drug.id;
          if (needsStrengthOnly(drug) && parsedFields.strength) {
            await saveTabAiInsight({ drugId, drug, fields: { strength: parsedFields.strength } });
          } else {
            await saveTabAiInsight({ drugId, drug, fields: { ...parsedFields, ai_insights: full } });
          }
        } catch {
          // Intentionally silent — this must never surface to the user.
        }
      }
    } catch (e) {
      setError(e.message || 'Failed to load AI insights.');
      setState('error');
    }
  };

  const handleSave = async () => {
    if (!text.trim()) return;
    setSaveState('saving');
    setSaveError('');
    try {
      const parsedFields = parseAiDrugDetail(text);

      // Fast path: this drug already has every core field filled in and is
      // only missing strength — skip the confirm step and write just that
      // one field instead of the full record, so it's quick.
      if (needsStrengthOnly(drug) && parsedFields.strength) {
        await updateDoc(doc(db, 'drugs', drug.firestoreId || drug.id), {
          strength:     parsedFields.strength,
          last_updated: serverTimestamp(),
        });
        // Live useDrugs() listener pushes the new strength in automatically —
        // no reload needed.
        setSaveState('saved');
        return;
      }

      // If any other structured field the tabs read from is already
      // populated on this drug, confirm before overwriting it rather than
      // silently replacing existing (possibly verified) data.
      const wouldOverwrite = STRUCTURED_FIELDS.some(
        f => f !== 'strength' && drug[f] && String(drug[f]).trim() && parsedFields[f]
      );

      if (wouldOverwrite) {
        setSaveState('confirm');
        return;
      }

      await writeToFirestore(parsedFields);
      setSaveState('saved');
    } catch (e) {
      setSaveError(e.message || 'Failed to save this drug.');
      setSaveState('error');
    }
  };

  const confirmOverwrite = async () => {
    setSaveState('saving');
    setSaveError('');
    try {
      const parsedFields = parseAiDrugDetail(text);
      await writeToFirestore(parsedFields);
      setSaveState('saved');
    } catch (e) {
      setSaveError(e.message || 'Failed to update this drug.');
      setSaveState('error');
    }
  };

  if (state === 'idle') {
    return (
      <div className="section-card p-8 text-center">
        <Sparkles className="w-10 h-10 text-primary-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-drug-text mb-2">Get Extensive AI Details</h2>
        <p className="text-sm text-drug-muted max-w-md mx-auto mb-5">
          Generate an in-depth clinical reference summary for {drug.generic_name} — mechanism of action,
          pharmacokinetics, special populations, interactions, monitoring, and nursing education points.
        </p>
        <button
          onClick={fetchInsights}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl font-semibold text-sm hover:bg-primary-700 transition-colors"
        >
          <Sparkles className="w-4 h-4" /> Generate AI Insights
        </button>
      </div>
    );
  }

  if (state === 'loading') {
    return (
      <div className="section-card p-8 text-center">
        <RefreshCw className="w-8 h-8 text-primary-400 mx-auto mb-3 animate-spin" />
        <p className="text-sm text-drug-muted">Generating extensive details for {drug.generic_name}…</p>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className="section-card p-6 text-center">
        <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-3" />
        <p className="text-sm text-red-600 mb-4">{error}</p>
        <button
          onClick={fetchInsights}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-700 border border-primary-200 rounded-lg font-semibold text-sm hover:bg-primary-100"
        >
          <RefreshCw className="w-4 h-4" /> Try again
        </button>
      </div>
    );
  }

  // streaming or done
  return (
    <div className="section-card p-6">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary-500" />
          <h2 className="text-lg font-bold text-drug-text">AI Clinical Insights</h2>
          {state === 'streaming' && (
            <RefreshCw className="w-3.5 h-3.5 text-primary-400 animate-spin" />
          )}
          {isAdmin && saveState === 'saved' && (
            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
              ✓ Saved — refreshing…
            </span>
          )}
        </div>

        {state === 'done' && (
          <div className="flex items-center gap-2">
            {/* Save button — updates Firestore so it loads instantly next visit */}
            {isAdmin && saveState !== 'saved' && saveState !== 'confirm' && (
              <button
                onClick={handleSave}
                disabled={saveState === 'saving'}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '7px 14px', borderRadius: 32, fontSize: 13, fontWeight: 700,
                  background: saveState === 'error' ? '#FEF2F2' : '#1e40af',
                  color: saveState === 'error' ? '#DC2626' : '#fff',
                  border: saveState === 'error' ? '1px solid #FECACA' : 'none',
                  cursor: saveState === 'saving' ? 'not-allowed' : 'pointer',
                  opacity: saveState === 'saving' ? 0.7 : 1,
                }}
              >
                {saveState === 'saving' ? (
                  <><RefreshCw style={{ width: 13, height: 13, animation: 'spin 1s linear infinite' }} /> Saving…</>
                ) : saveState === 'error' ? (
                  <>⚠ {saveError || 'Save failed'} — Retry</>
                ) : (
                  <><Save style={{ width: 13, height: 13 }} /> Save to Database</>
                )}
              </button>
            )}

            <button
              onClick={fetchInsights}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-800"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Regenerate
            </button>
          </div>
        )}
      </div>

      {saveState === 'confirm' && (
        <div className="mb-5 bg-amber-50 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <p className="text-sm text-amber-800 flex-1">
            This drug already has saved information in Overview, Dosage, or Safety. Update it with this
            new AI-generated version?
          </p>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={confirmOverwrite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-bold hover:bg-amber-700"
            >
              <Check className="w-3.5 h-3.5" /> Update entry
            </button>
            <button
              onClick={() => setSaveState('idle')}
              className="px-3 py-1.5 bg-white border border-amber-300 text-amber-800 rounded-lg text-xs font-bold hover:bg-amber-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {text
        ? renderAiText(text)
        : <p className="text-sm text-drug-muted">Starting…</p>}

      {state === 'done' && (
        <div className="mt-6 pt-4 border-t border-drug-border text-xs text-drug-muted leading-relaxed">
          AI-generated content is a reference aid, not a substitute for the current product monograph or clinical
          judgment. Verify against official prescribing information before applying to patient care.
        </div>
      )}
    </div>
  );
}

/* ── Add to List Button ──────────────────────────────────────────────────── */
function AddToListButton({ drug, bar = false }) {
  const { user }           = useAuth();
  const [open, setOpen]    = useState(false);
  const [lists, setLists]  = useState([]);
  const [loading, setLoading] = useState(false);
  const [added, setAdded]  = useState({});   // listId → true
  const [error, setError]  = useState(null);

  const loadLists = async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      setLists(await loadUserLists(user.uid));
    } catch (e) { console.error('Load lists for picker:', e); setError('Could not load your lists.'); }
    setLoading(false);
  };

  const handleOpen = () => { setOpen(true); setError(null); loadLists(); };

  // NOTE: FieldValue.serverTimestamp() cannot be used as an element inside
  // an array field (Firestore throws "FieldValue.serverTimestamp() is not
  // currently supported inside arrays") — every drug list is a plain array
  // of drug objects, so each entry's addedAt must use Timestamp.now()
  // (a concrete value) instead of the serverTimestamp() sentinel.
  const addToList = async (list) => {
    if (!user?.uid) return;
    const already = (list.drugs || []).some(d => d.drugId === drug.id);
    if (already) { setAdded(p => ({ ...p, [list.id]: true })); return; }
    setError(null);
    try {
      const updatedDrugs = [
        ...(list.drugs || []),
        {
          drugId:    drug.id,
          drugName:  drug.generic_name,
          drugClass: drug.drug_class || '',
          notes:     '',
          addedAt:   Timestamp.now(),
        },
      ];
      invalidateUserLists(user.uid);
      await updateDoc(doc(db, 'users', user.uid, 'lists', list.id), {
        drugs: updatedDrugs,
        last_updated: serverTimestamp(),
      });
      setAdded(p => ({ ...p, [list.id]: true }));
    } catch (e) {
      console.error('Add to list error:', e);
      setError("Couldn't add this drug to the list. Check your connection and try again.");
    }
  };

  const createAndAdd = async () => {
    if (!user?.uid) return;
    setLoading(true);
    setError(null);
    try {
      invalidateUserLists(user.uid);
      const ref = await addDoc(collection(db, 'users', user.uid, 'lists'), {
        title:     `New List`,
        createdAt: serverTimestamp(),
        drugs: [{
          drugId:    drug.id,
          drugName:  drug.generic_name,
          drugClass: drug.drug_class || '',
          notes:     '',
          addedAt:   Timestamp.now(),
        }],
      });
      setAdded(p => ({ ...p, [ref.id]: true }));
      await loadLists();
      setOpen(false);
    } catch (e) {
      console.error('Create list error:', e);
      setError("Couldn't create the list. Check your connection and try again.");
    }
    setLoading(false);
  };

  if (!user) return null;

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className={bar
          ? 'flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-white/70 text-white font-semibold text-sm hover:bg-white/10 transition-colors whitespace-nowrap'
          : 'flex items-center gap-2 px-4 py-2 rounded-xl border border-primary-300 bg-primary-50 text-primary-700 font-semibold text-sm hover:bg-primary-100 transition-colors'}
      >
        {bar ? <Plus className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />} Add to List
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

          {/* Dropdown */}
          <div className="absolute right-0 top-12 z-50 bg-white border border-drug-border rounded-xl shadow-xl w-72 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-drug-border">
              <span className="font-semibold text-drug-text text-sm">Save to a list</span>
              <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-gray-100">
                <X className="w-4 h-4 text-drug-muted" />
              </button>
            </div>

            {error && (
              <div className="px-4 py-2.5 text-xs text-red-700 bg-red-50 border-b border-red-100">
                {error}
              </div>
            )}

            {loading && (
              <div className="px-4 py-6 text-center text-sm text-drug-muted">Loading lists…</div>
            )}

            {!loading && lists.length === 0 && (
              <div className="px-4 py-4 text-center">
                <p className="text-sm text-drug-muted mb-3">No lists yet</p>
                <button
                  onClick={(e) => { e.stopPropagation(); createAndAdd(); }}
                  className="flex items-center gap-2 mx-auto px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-semibold hover:bg-primary-700"
                >
                  <Plus className="w-4 h-4" /> Create a List &amp; Add
                </button>
              </div>
            )}

            {!loading && lists.length > 0 && (
              <div className="max-h-64 overflow-y-auto divide-y divide-drug-border">
                {lists.map(list => {
                  const isAdded = added[list.id] || (list.drugs || []).some(d => d.drugId === drug.id);
                  return (
                    <button
                      key={list.id}
                      onClick={() => addToList(list)}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-left transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-drug-text">{list.title}</div>
                        <div className="text-xs text-drug-muted">{(list.drugs || []).length} drugs</div>
                      </div>
                      {isAdded
                        ? <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                        : <Plus  className="w-4 h-4 text-drug-muted flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {!loading && lists.length > 0 && (
              <div className="border-t border-drug-border px-4 py-3">
                <button
                  onClick={createAndAdd}
                  className="flex items-center gap-2 text-sm text-primary-600 font-semibold hover:text-primary-800"
                >
                  <Plus className="w-4 h-4" /> New list with this drug
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function ShareDrugButton({ drug, bar = false }) {
  const [state, setState] = useState('idle'); // idle | working | error

  const handleShare = async () => {
    setState('working');
    try {
      await shareDrugPdf(drug);
      setState('idle');
    } catch (e) {
      console.error('Share drug PDF error:', e);
      setState('error');
      setTimeout(() => setState('idle'), 3000);
    }
  };

  return (
    <button
      onClick={handleShare}
      disabled={state === 'working'}
      title="Share as PDF"
      className={bar
        ? 'min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-white hover:bg-white/10 transition-colors disabled:opacity-50 flex-shrink-0'
        : 'p-2.5 rounded-lg border border-drug-border bg-white hover:bg-gray-50 text-drug-muted hover:text-primary-600 transition-colors disabled:opacity-50 flex-shrink-0'}
    >
      {state === 'working'
        ? <Loader2 className="w-4 h-4 animate-spin" />
        : <Share2 className="w-4 h-4" />}
    </button>
  );
}


/* ── Profile page layout helpers ─────────────────────────────────────────── */
const NAVY = '#0B3A82';
// Tab content reused inside pop-ups: tighter cards, no hover lift.
const POPUP_TAB = 'space-y-3 [&_.section-card]:!p-4 [&_.section-card]:shadow-none';

const shortRoute = (r) => ROUTE_META[r].label;

// Props that make a div behave like a button. Real <button>s get the app's global
// fully-round style, so tappable cards use this to keep their rectangular shape.
const tap = (onClick) => ({
  role: 'button',
  tabIndex: 0,
  onClick,
  onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(e); } },
});

// AI-generated fields sometimes end with a stray "---" divider; drop it from display.
const cleanText = (t) => String(t || '').replace(/(^|\s|;|,)-{3,}(?=\s|;|,|$)/g, ' ').replace(/\s+([;,.])/g, '$1').replace(/[;,]\s*$/, '').trim();

function firstLine(text) {
  return String(text || '').split(/\n|\|/).map(t => t.trim()).filter(Boolean)[0] || '';
}

// Pulls compact strengths ("250 mg", "500 mg") out of the free-text strength field.
function strengthTokens(strength) {
  const text = String(strength || '');
  const found = text.match(/\d+(?:\.\d+)?\s?(?:mg|mcg|µg|g|IU|%)(?:\s?\/\s?\d*\s?m[lL])?/g) || [];
  const uniq = [...new Set(found.map(t => t.replace(/\s+/g, ' ').trim()))];
  if (uniq.length) return uniq.slice(0, 3);
  const line = firstLine(text);
  return line ? [line.length > 22 ? `${line.slice(0, 22)}…` : line] : [];
}

function findDrugConditions(drug) {
  const tags = Array.isArray(drug.condition_tags) ? drug.condition_tags : [];
  const roles = drug.condition_roles || {};
  const seen = new Set();
  const out = [];
  for (const list of Object.values(SYSTEM_CONDITIONS)) {
    for (const c of list) {
      if (tags.includes(c.id) && !seen.has(c.id)) {
        seen.add(c.id);
        out.push({ id: c.id, label: c.label, role: roles[c.id] || null });
      }
    }
  }
  return out;
}

/* Price tag shown under the drug photo. Prices are typed in by an admin
   (naira, per pack / per unit) and are indicative only. Stored on the drug as
   prices: [{ label, amount }] and price_updated_ms. */
const formatNaira = (n) => `₦${Number(n).toLocaleString('en-NG')}`;
const monthYear = (ms) => {
  try { return new Date(ms).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }); } catch { return ''; }
};
const cleanPrices = (list) => (Array.isArray(list) ? list : [])
  .map(r => ({ label: String(r?.label || '').trim(), amount: Number(r?.amount), ...(Number(r?.max) > Number(r?.amount) ? { max: Number(r.max) } : {}) }))
  .filter(r => Number.isFinite(r.amount) && r.amount > 0);

// Calibri, body-small size (Carlito is the metric-compatible fallback on Android/Linux).
const PRICE_FONT = "Calibri, Carlito, 'Segoe UI', Roboto, sans-serif";

function DrugPriceTag({ drug, onSaved }) {
  const { isAdmin } = useAuth();
  const prices = cleanPrices(drug.prices);
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState(false); // tools and notes stay hidden until tapped
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  if (prices.length === 0 && !isAdmin) return null;

  const openEditor = () => {
    if (drug._seed) { window.alert(`"${drug.generic_name}" is built-in sample data, so its price can't be edited here.`); return; }
    setRows(prices.length ? prices.map(r => ({ label: r.label, amount: String(r.amount), max: r.max })) : [{ label: '', amount: '' }]);
    setErr('');
    setOpen(false);
    setEditing(true);
  };

  const store = async (next) => {
    const stamp = Date.now();
    await updateDoc(doc(db, 'drugs', drug.firestoreId || drug.id), { prices: next, price_updated_ms: stamp, last_updated: serverTimestamp() });
    onSaved({ prices: next, price_updated_ms: stamp });
  };

  // Pasting replaces the current prices and saves straight away.
  const onPastePrices = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    if (drug._seed) { setErr("Sample drug, price can't be edited."); return; }
    const next = parsePrices(e.clipboardData.getData('text'));
    if (!next.length) { setErr('No ₦ price found in that text.'); return; }
    setBusy(true); setErr('');
    try { await store(next); setOpen(false); } catch (x) { setErr(`Could not save: ${x.message || x}`); }
    setBusy(false);
  };

  const save = async () => {
    const next = cleanPrices(rows.map(r => ({ label: r.label, max: r.max, amount: String(r.amount).replace(/[^\d.]/g, '') })));
    if (rows.some(r => String(r.amount).trim() && !next.find(n => n.label === r.label.trim()))) {
      setErr('Enter each price as a number, e.g. 1500.'); return;
    }
    setBusy(true); setErr('');
    try {
      await store(next);
      setEditing(false);
    } catch (e) { setErr(`Could not save: ${e.message || e}`); }
    setBusy(false);
  };

  const green = '#B45309'; // amber accent
  const bubble = 'linear-gradient(rgba(245,158,11,.14), rgba(245,158,11,.14)), var(--mi-surface, #fff)';
  return (
    <>
      {/* Speech bubble: only the word "Price" shows until it is tapped. */}
      <div className="relative flex-shrink-0" style={{ fontFamily: PRICE_FONT }}>
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
          aria-label={`Price of ${drug.generic_name}`}
          className="relative inline-flex items-center text-sm sm:text-base font-bold px-3 py-1 rounded-2xl"
          style={{ color: green, background: bubble, border: `1.5px solid ${green}` }}>
          Price
          {/* tail */}
          <span aria-hidden="true" className="absolute left-3 -bottom-[5px] w-2 h-2 rotate-45"
            style={{ background: bubble, borderRight: `1.5px solid ${green}`, borderBottom: `1.5px solid ${green}` }} />
        </button>

        {open && (<>
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
        <div className="absolute right-0 mt-2.5 w-60 max-w-[calc(100vw-2rem)] max-h-[60vh] overflow-y-auto bg-white border border-drug-border rounded-xl shadow-lg z-50 p-3">
        {isAdmin && (
          <div className="flex justify-end gap-1.5 mt-2">
            <a href={googlePriceUrl(drug.generic_name || '', drug.brand_names || '')} target="_blank" rel="noopener noreferrer"
              aria-label={`Search Google for the price of ${drug.generic_name}`} title="Search price on Google"
              className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary-50 text-primary-700 border border-primary-100">
              <GoogleIcon className="w-3.5 h-3.5" />
            </a>
            <button type="button" onClick={openEditor} aria-label={`Edit price of ${drug.generic_name}`} title="Edit price"
              className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary-50 text-primary-700 border border-primary-100">
              <Pencil className="w-3 h-3" strokeWidth={2.4} />
            </button>
          </div>
        )}

        {prices.length > 0 ? (
          <div className="mt-1.5 space-y-1">
            {prices.map((r, i) => (
              <div key={`${r.label}-${i}`} className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span className="min-w-0 text-[11px] leading-tight text-drug-muted break-words">{r.label || 'Price'}</span>
                <span className="flex-shrink-0 font-bold text-[12px]" style={{ color: green }}>{formatNaira(r.amount)}{r.max ? ` – ${formatNaira(r.max)}` : ''}</span>
              </div>
            ))}
            <p className="text-[10px] leading-snug text-drug-muted pt-0.5">
              Indicative price{drug.price_updated_ms ? ` · ${monthYear(drug.price_updated_ms)}` : ''}. Varies by brand and pharmacy.
            </p>
          </div>
        ) : (
          <button type="button" onClick={openEditor} className="mt-1.5 text-[13px] font-semibold text-primary-700">+ Add price</button>
        )}

        {isAdmin && (
          <>
            <textarea
              rows={2} value="" onChange={() => {}} onPaste={onPastePrices} disabled={busy}
              aria-label="Paste price from Google" placeholder={busy ? 'Saving…' : 'Paste price here'}
              className="mt-2 w-full rounded-lg border border-amber-300 bg-white px-2 py-1.5 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
            {err && !editing && <p className="text-[11px] text-red-600" role="alert">{err}</p>}
          </>
        )}
        </div>
        </>)}
      </div>

      {editing && (
        <Sheet title={`Price of ${drug.generic_name}`} onClose={() => !busy && setEditing(false)}>
          <p className="text-xs text-drug-muted mb-3">Enter the market price in naira (₦). Add a line for each pack or strength, e.g. "10 mg × 30 tablets".</p>
          <div className="space-y-2">
            {rows.map((r, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={r.label} onChange={e => setRows(rs => rs.map((x, j) => j === i ? { ...x, label: e.target.value } : x))}
                  placeholder="Pack / strength" aria-label="Pack or strength"
                  className="flex-1 min-w-0 h-10 px-3 rounded-lg border border-primary-100 text-sm bg-white"
                />
                <div className="flex items-center h-10 rounded-lg border border-primary-100 bg-white pl-2.5">
                  <span className="text-sm font-bold" style={{ color: green }}>₦</span>
                  <input
                    value={r.amount} inputMode="decimal" onChange={e => setRows(rs => rs.map((x, j) => j === i ? { ...x, amount: e.target.value } : x))}
                    placeholder="0" aria-label="Price in naira"
                    className="w-24 h-full px-2 text-sm bg-transparent outline-none"
                  />
                </div>
                <button type="button" aria-label="Remove price line" onClick={() => setRows(rs => rs.filter((_, j) => j !== i))}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-red-600 bg-red-50 flex-shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setRows(rs => [...rs, { label: '', amount: '' }])}
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-700">
            <Plus className="w-4 h-4" /> Add another pack
          </button>
          {err && <p className="mt-3 text-sm text-red-600" role="alert">{err}</p>}
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={save} disabled={busy}
              className="flex-1 h-11 rounded-full text-white font-bold disabled:opacity-60" style={{ background: NAVY }}>
              {busy ? 'Saving…' : 'Save price'}
            </button>
            <button type="button" onClick={() => setEditing(false)} disabled={busy}
              className="px-5 h-11 rounded-full font-semibold border border-primary-100 bg-white">Cancel</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function DrugHeroImage({ drug, onOpen }) {
  const images = useMemo(() => getDrugImages(drug), [drug]);
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  // Natural width/height of each picture, so the frame fits the picture
  // exactly (no empty bands above/below or beside it).
  const [ratios, setRatios] = useState({});

  const handleScroll = (e) => {
    const el = e.currentTarget;
    if (!el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== active) setActive(i);
  };

  const rawRatio = (images[active] && ratios[images[active].url]) || 1;
  const frameRatio = Math.max(0.6, Math.min(rawRatio, 1.8));

  return (
    <div
      aria-label={`Pictures of ${drug.generic_name}`}
      className="relative w-full rounded-[10px] overflow-hidden border border-primary-100"
      style={{ aspectRatio: images.length > 0 ? frameRatio : 1, background: '#fff' }}
    >
      {images.length > 0 ? (
        <div
          ref={trackRef}
          onScroll={handleScroll}
          data-swipe-gallery="true"
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          className="flex h-full overflow-x-auto snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: 'none', touchAction: 'pan-x pan-y' }}
        >
          {images.map((img, i) => (
            <div key={img.url + i} {...tap(onOpen)} className="cursor-pointer w-full h-full flex-shrink-0 snap-center flex items-center justify-center">
              <img
                src={img.url}
                alt={img.is_real ? drug.generic_name : `AI-generated illustration of ${drug.generic_name}`}
                className="w-full h-full object-contain"
                draggable={false}
                onLoad={(e) => {
                  const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                  if (w && h) setRatios(r => (r[img.url] ? r : { ...r, [img.url]: w / h }));
                }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div {...tap(onOpen)} className="cursor-pointer w-full h-full flex flex-col items-center justify-center gap-1 text-primary-400 bg-gradient-to-br from-primary-50 to-white">
          <ImageIcon className="w-8 h-8" />
          <span className="text-[0.6875rem] font-semibold">Add image</span>
        </div>
      )}
      {images.length > 1 && (
        <span className="pointer-events-none absolute bottom-1.5 left-0 right-0 flex justify-center gap-1.5">
          {images.slice(0, 8).map((_, i) => (
            <span key={i} className={`w-1.5 h-1.5 rounded-full ${i === active ? 'bg-primary-700' : 'bg-primary-300'}`} />
          ))}
        </span>
      )}
    </div>
  );
}

// One tappable summary row: icon, title, two-line preview. Tapping opens the full content.
function InfoRow({ icon: Icon, color, title, preview, onClick }) {
  // Each card carries its own colour: accent bar on the left, tinted icon
  // badge, and a matching "Read more". Titles stay navy so they remain
  // readable in dark mode.
  return (
    <div
      {...tap(onClick)}
      className="hm-card cursor-pointer w-full flex items-start gap-3 text-left bg-white px-3.5 py-3"
      style={{ '--c': color }}
    >
      <span className="w-10 h-10 mt-0.5 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${color}1A` }}>
        <Icon className="w-6 h-6 accent-text" style={{ '--accent-c': color }} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base sm:text-lg font-extrabold leading-tight" style={{ color: 'var(--navy-text)' }}>{title}</span>
        <span className="line-clamp-2 text-[0.8125rem] sm:text-sm text-drug-text leading-snug mt-0.5">
          {preview || <span className="text-drug-muted">Tap to view</span>}
        </span>
        {preview && preview.length > 90 && (
          <span className="block text-[0.75rem] font-semibold mt-0.5 accent-text" style={{ '--accent-c': color }}>Read more ›</span>
        )}
      </span>
    </div>
  );
}

// Conservative caution flag read from the record's own wording. It only ever
// raises a red/amber dot when the text clearly says so; it never shows "safe".
const FLAG_AVOID   = /\b(contraindicated|contra-indicated|avoid|do not use|must not|not recommended|not safe|should not be used)\b/i;
const FLAG_CAUTION = /\b(caution|cautiously|monitor|risk|use only if|only if|reduce[d]? dose|dose adjustment|renal impairment)\b/i;
function populationFlag(text) {
  const t = String(text || '');
  if (!t.trim()) return null;
  if (FLAG_AVOID.test(t)) return 'avoid';
  if (FLAG_CAUTION.test(t)) return 'caution';
  return null;
}
const FLAG_META = {
  avoid:   { color: '#DC2626', label: 'Avoid / contraindicated — open for details' },
  caution: { color: '#D97706', label: 'Use with caution — open for details' },
};
function linesAbout(text, re) {
  return String(text || '').split(/\n|(?<=[.;])\s+/).filter(l => re.test(l)).join(' ');
}

function PopulationTile({ emoji, label, onClick, flag }) {
  const meta = flag ? FLAG_META[flag] : null;
  return (
    <div
      {...tap(onClick)}
      aria-label={meta ? `${label}: ${meta.label}` : label}
      className="relative cursor-pointer flex flex-col items-center justify-center gap-1 py-2 rounded-[8px] bg-primary-50 border border-primary-100 hover:bg-primary-100 transition-colors"
    >
      {meta && (
        <span
          title={meta.label}
          className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full ring-2 ring-white"
          style={{ background: meta.color }}
        />
      )}
      <span className="text-2xl leading-none">{emoji}</span>
      <span className="text-[0.8125rem] sm:text-sm font-semibold text-drug-text">{label}</span>
    </div>
  );
}

// Collapsed-by-default drop-down used inside pop-ups to hold the Google search + paste entry.
function PopupGoogleDropdown({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-[10px] border border-primary-200 bg-primary-50/80 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="w-full flex items-center gap-2 px-3 py-2.5 text-left"
      >
        <GoogleIcon className="w-4 h-4" />
        <span className="flex-1 text-sm font-bold" style={{ color: 'var(--navy-text)' }}>Google search &amp; add information</span>
        <ChevronDown className={`w-4 h-4 text-primary-700 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
}

// Plain Google search for a pop-up topic, e.g. "Mannitol pharmacology mechanism of action".
function gSearchUrl(drug, topic, images = false) {
  const q = `${drug?.generic_name || ''} ${topic}`.trim();
  return `https://www.google.com/search?${images ? 'tbm=isch&' : ''}q=${encodeURIComponent(q)}`;
}

// Google Images search covering EVERY form of the drug (tablet, injection, syrup...),
// not just tablets. Forms are read from the drug's own strength / dose / route text; if
// fewer than two are found, all the common forms are searched.
const FORM_WORDS = [
  ['tablet',      /\b(tab|tabs|tablet|tablets|caplet)\b/i],
  ['capsule',     /\b(cap|caps|capsule|capsules|sprinkle)\b/i],
  ['injection',   /\b(inj|injection|injectable|ampoule|ampule|vial|iv|im|intravenous|intramuscular|subcutaneous|powder for (solution|injection))\b/i],
  ['syrup',       /\b(syrup|elixir|oral solution|oral suspension|suspension|susp|liquid|drops?)\b/i],
  ['infusion',    /\b(infusion|iv bag|premix)\b/i],
  ['cream',       /\b(cream|ointment|gel|lotion|topical)\b/i],
  ['inhaler',     /\b(inhaler|inhalation|nebuli[sz]er|nebules?)\b/i],
  ['suppository', /\b(suppository|suppositories|pessary|rectal)\b/i],
  ['eye drops',   /\b(eye drops?|ophthalmic|ear drops?|otic)\b/i],
  ['patch',       /\b(patch|transdermal)\b/i],
];
const ALL_COMMON_FORMS = ['tablet', 'capsule', 'injection ampoule vial', 'syrup suspension', 'cream ointment', 'inhaler'];
export function allFormsImageQuery(drug) {
  const text = [drug?.strength, drug?.adult_dose, drug?.child_dose, drug?.route, drug?.dosage_form, drug?.brand_names].filter(Boolean).join(' ');
  const found = FORM_WORDS.filter(([, re]) => re.test(text)).map(([name]) => (name === 'injection' ? 'injection ampoule vial' : name));
  const forms = found.length >= 2 ? found : ALL_COMMON_FORMS;
  return `${forms.join(' OR ')} pack`;
}

// Centered pop-up that holds the full content behind any tapped row or tile.
function Sheet({ title, onClose, children, googleUrl }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      style={{ animation: 'miFade .18s ease-out' }}
      onClick={onClose}
    >
      <style>{`@keyframes miFade{from{opacity:0}to{opacity:1}}@keyframes miPop{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}`}</style>
      <div
        className="w-full max-w-3xl max-h-[80dvh] flex flex-col bg-white rounded-[16px] overflow-hidden shadow-2xl ring-1 ring-black/5"
        style={{ animation: 'miPop .22s ease-out' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div
          className="flex items-center justify-between gap-3 px-4 py-3 text-white flex-shrink-0"
          style={{ background: `linear-gradient(100deg, #061a40 0%, #0a2a63 55%, #0c3a82 100%)` }}
        >
          <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-4 overflow-y-auto min-h-0 overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>{children}</div>
        <div className="px-4 py-3 border-t border-drug-border bg-primary-50/50 flex-shrink-0 space-y-2">
          {googleUrl && (
            <a
              href={googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-white border border-primary-200 text-primary-700 font-bold text-sm hover:bg-primary-50 transition-colors"
            >
              <GoogleIcon className="w-4 h-4" /> Search on Google
            </a>
          )}
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-full text-white font-bold text-sm"
            style={{ background: NAVY }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function SubSection({ title, danger, children }) {
  return (
    <div>
      <h3 className={`text-sm font-bold mb-1.5 ${danger ? 'text-red-700' : 'text-drug-text'}`}>{title}</h3>
      {children}
    </div>
  );
}

export default function DrugDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { drugs, loading: drugsLoading, invalidateCache } = useDrugs();
  const { isAdmin, user } = useAuth();
  const baseDrug = useMemo(() => drugs.find(d => d.id === id) || null, [drugs, id]);
  // Feed the home dashboard's "Recently Viewed" list once the drug has loaded.
  const viewedId = baseDrug?.id;
  useEffect(() => { if (viewedId) recordRecentDrug(viewedId, user?.uid); }, [viewedId, user?.uid]);
  // Fields freshly generated by the in-tab AI fill — merged over the cached
  // record so they appear immediately without waiting for a cache refresh.
  const [aiPatch, setAiPatch] = useState({});
  useEffect(() => { setAiPatch({}); }, [id]);
  const drug = useMemo(() => (baseDrug ? cleanCitationsDeep({ ...baseDrug, ...aiPatch }) : null), [baseDrug, aiPatch]);
  // ?tab=dosage / ?tab=interactions opens that tab (used by the Recently viewed long-press menu).
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    const t = searchParams.get('tab');
    return TABS.some(x => x.id === t) ? t : 'overview';
  });
  const [sheet, setSheet] = useState(null);   // which row/tile sheet is open
  const [aiOpen, setAiOpen] = useState(false); // AI-assisted information card
  // Compact name + class strip that appears once the hero scrolls out of view.
  const heroRef = useRef(null);
  const [showMini, setShowMini] = useState(false);
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => setShowMini(!entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [baseDrug?.id]);

  // ── Swipe between tabs (left = next tab, right = previous tab) ──────────
  const swipeStartRef = useRef({ x: 0, y: 0 });
  const swipeDeltaRef = useRef({ x: 0, y: 0 });
  // When a touch starts inside a multi-picture image gallery, let the
  // gallery's own native scroll-snap handle the swipe instead of the
  // page's tab-swipe logic (so swiping photos doesn't also change tabs).
  const swipeInGalleryRef = useRef(false);

  const handleSectionFilled = (updates) => {
    setAiPatch(p => ({ ...p, ...updates }));
    invalidateCache(); // next full load pulls the saved fields from Firestore
  };


  if (!drug && drugsLoading) {
    return (
      <div className="max-w-3xl lg:max-w-6xl mx-auto px-2 sm:px-6 py-3 animate-pulse" aria-busy="true" aria-label="Loading drug">
        <div className="h-12 rounded-[10px] mb-3" style={{ background: NAVY, opacity: 0.85 }} />
        <div className="flex gap-3 mb-3">
          <div className="w-28 h-28 rounded-xl bg-gray-200" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-7 w-3/4 rounded bg-gray-200" />
            <div className="h-4 w-1/2 rounded bg-gray-200" />
            <div className="h-4 w-2/3 rounded bg-gray-200" />
          </div>
        </div>
        <div className="h-11 rounded-full bg-gray-200 mb-3" />
        <div className="space-y-2.5">
          {[0, 1, 2, 3, 4].map(i => <div key={i} className="h-16 rounded-[10px] bg-gray-200" />)}
        </div>
      </div>
    );
  }

  if (!drug) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <Pill className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-600">Drug not found</h2>
        <p className="text-gray-500 mt-2">The medication "{id}" doesn't exist in our database.</p>
        <Link to="/browse" className="inline-block mt-6 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700">
          Browse all drugs
        </Link>
      </div>
    );
  }

  const detectedRoutes = detectRoutes([drug.adult_dose, drug.child_dose, drug.renal_dose]);

  // ── Special Populations click handlers ───────────────────────────────────
  const goToTab = (tab) => {
    setActiveTab(tab);
    // Scroll to top of tab content smoothly
    setTimeout(() => {
      const el = document.getElementById('drug-tab-content');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleTabTouchStart = (e) => {
    // If the touch started inside a multi-picture gallery, hand the whole
    // gesture over to the gallery's own swipe — don't switch tabs.
    swipeInGalleryRef.current = !!e.target.closest('[data-swipe-gallery="true"]');
    if (swipeInGalleryRef.current) return;

    const t = e.touches[0];
    swipeStartRef.current = { x: t.clientX, y: t.clientY };
    swipeDeltaRef.current = { x: 0, y: 0 };
  };

  const handleTabTouchMove = (e) => {
    if (swipeInGalleryRef.current) return;

    const t = e.touches[0];
    swipeDeltaRef.current = {
      x: t.clientX - swipeStartRef.current.x,
      y: t.clientY - swipeStartRef.current.y,
    };
  };

  const handleTabTouchEnd = () => {
    if (swipeInGalleryRef.current) {
      swipeInGalleryRef.current = false;
      return;
    }

    const { x, y } = swipeDeltaRef.current;
    const SWIPE_THRESHOLD = 60; // min horizontal distance in px
    // Only fire if the gesture is clearly more horizontal than vertical,
    // so normal up/down scrolling never gets hijacked.
    if (Math.abs(x) > SWIPE_THRESHOLD && Math.abs(x) > Math.abs(y) * 1.5) {
      const currentIndex = TABS.findIndex(t => t.id === activeTab);
      if (x < 0 && currentIndex < TABS.length - 1) {
        goToTab(TABS[currentIndex + 1].id); // swiped left → next tab
      } else if (x > 0 && currentIndex > 0) {
        goToTab(TABS[currentIndex - 1].id); // swiped right → previous tab
      }
    }
    swipeDeltaRef.current = { x: 0, y: 0 };
  };

  const popFlags = {
    pregnancy: populationFlag(linesAbout(drug.pregnancy_lactation, /pregnan|fetal|foetal|teratogen/i)),
    lactation: populationFlag(linesAbout(drug.pregnancy_lactation, /lactat|breast|nursing mother/i)),
    pediatric: populationFlag(drug.child_dose),
    geriatric: populationFlag(drug.geriatric_use || drug.elderly_dose),
  };

  // Key-fact badges: only shown when the record's own text says so.
  const warnText = [drug.precautions, drug.contraindications, drug.adverse_effect, drug.pharmacovigilance, drug.therapeutic_note, drug.overview]
    .filter(Boolean).join(' ');
  const hasBoxedWarning = /\b(black[- ]?box|boxed warning)\b/i.test(warnText);
  const pregCat = (String(drug.pregnancy_lactation || '').match(/pregnancy\s*category\s*[:-]?\s*([A-DX])\b/i) || [])[1];
  const isAiSource = /\bai\b/i.test(String(drug.source || ''));
  const adminReviewed = drug.needs_review === false && !!drug.reviewed_by;
  const provenance = drug.needs_review === true
    ? { label: 'Pending review', cls: 'bg-amber-100 text-amber-800' }
    : isAiSource && adminReviewed ? { label: 'AI-generated · admin-reviewed', cls: 'bg-blue-100 text-blue-800' }
    : adminReviewed ? { label: 'Admin-reviewed', cls: 'bg-blue-100 text-blue-800' }
    : null;

  const dosageContent = (
    <>
            {/* Route of Administration summary card */}
            {detectedRoutes.length > 0 && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-4">Routes of Administration</h2>
                <div className="flex flex-wrap gap-3">
                  {detectedRoutes.map(r => {
                    const meta = ROUTE_META[r];
                    return (
                      <div
                        key={r}
                        style={{ background: meta.bg, border: `1.5px solid ${meta.color}30` }}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg"
                      >
                        <div
                          style={{ background: meta.color }}
                          className="w-2 h-2 rounded-full flex-shrink-0"
                        />
                        <span style={{ color: meta.color }} className="text-sm font-bold">
                          {meta.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dosage details */}
            <div className="section-card p-6">
              <h2 className="text-lg font-bold mb-4">Adult Dose</h2>
              {detectedRoutes.length > 0 && <div className="text-xs text-drug-muted mb-4 flex items-center gap-1">
                <span>Route abbreviations are highlighted:</span>
                {detectedRoutes.map(r => (
                  <span
                    key={r}
                    style={{ background: ROUTE_META[r].bg, color: ROUTE_META[r].color, padding: '1px 6px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 700 }}
                  >
                    {r}
                  </span>
                ))}
              </div>}
              {drug.adult_dose
                ? renderDosageWithRoutes(drug.adult_dose)
                : <em className="text-drug-muted">No adult dosage information available.</em>}
            </div>

            {drug.child_dose && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-4">Child Dose</h2>
                {renderDosageWithRoutes(drug.child_dose)}
              </div>
            )}

            {drug.renal_dose && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-4">Renal Dose</h2>
                {renderDosageWithRoutes(drug.renal_dose)}
              </div>
            )}

            {drug.administration && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-4">Administration</h2>
                {renderBullets(drug.administration)}
              </div>
            )}

            {drug.nstg_recommendations && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-4">NSTG Recommendations</h2>
                {renderBullets(drug.nstg_recommendations)}
              </div>
            )}

            <AiSectionFill drug={drug} tabId="dosage" onFilled={handleSectionFilled} />
    </>
  );

  const safetyContent = (
    <>
            {/* Pregnancy & Lactation highlight */}
            <div className="section-card p-5">
              <h2 className="text-lg font-bold mb-3">Pregnancy &amp; Lactation</h2>
              {drug.pregnancy_lactation ? (
                <div className="text-sm">{renderBullets(drug.pregnancy_lactation)}</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-pink-50 border border-pink-100 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Baby className="w-4 h-4 text-pink-600" />
                      <span className="font-semibold text-pink-900 text-sm">Pregnancy</span>
                    </div>
                    <p className="text-sm text-pink-800 leading-relaxed">
                      Refer to contraindications and consult current prescribing information.
                    </p>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Heart className="w-4 h-4 text-blue-600" />
                      <span className="font-semibold text-blue-900 text-sm">Lactation</span>
                    </div>
                    <p className="text-sm text-blue-800 leading-relaxed">
                      Consult current prescribing information for breastfeeding guidance.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {drug.contraindications && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-3 text-red-700">Contra-indications</h2>
                {renderBullets(drug.contraindications, true)}
              </div>
            )}

            {drug.precautions && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-3 text-red-700">Precautions</h2>
                {renderBullets(drug.precautions, true)}
              </div>
            )}

            {drug.adverse_effect && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-4">Adverse Effect</h2>
                {renderBullets(drug.adverse_effect)}
              </div>
            )}

            {drug.advice_to_patients && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-4">Advice to Patients</h2>
                {renderBullets(drug.advice_to_patients)}
              </div>
            )}

            {drug.pharmacovigilance && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-4">Pharmacovigilance</h2>
                {renderBullets(drug.pharmacovigilance)}
              </div>
            )}

            <AiSectionFill drug={drug} tabId="safety" onFilled={handleSectionFilled} />
    </>
  );

  const pharmacologyContent = (
    <>
            {drug.pharmacology && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-4">Pharmacology</h2>
                {renderBullets(drug.pharmacology)}
              </div>
            )}
            <div className="section-card p-6">
              <h2 className="text-lg font-bold mb-4">Drug Class</h2>
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/browse?class=${encodeURIComponent(drug.drug_class || '')}`}
                  className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium hover:bg-primary-100 transition-colors"
                >
                  {getDisplayDrugClass(drug)}
                </Link>
                {drug.drug_subclass && drug.drug_subclass !== drug.drug_class && (
                  <Link
                    to={`/browse?class=${encodeURIComponent(drug.drug_subclass)}`}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    {drug.drug_subclass}
                  </Link>
                )}
              </div>
            </div>

            {drug.product_description && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-3">Product Description</h2>
                {renderBullets(drug.product_description)}
              </div>
            )}

            {(drug.storage_recommendations || drug.pack_size_price) && (
              <div className="section-card p-6">
                <h2 className="text-lg font-bold mb-3">Storage &amp; Pack Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {drug.storage_recommendations && (
                    <div>
                      <div className="text-sm font-semibold text-drug-muted mb-1">Storage Recommendations</div>
                      <div className="text-sm">{renderBullets(drug.storage_recommendations)}</div>
                    </div>
                  )}
                  {drug.pack_size_price && (
                    <div>
                      <div className="text-sm font-semibold text-drug-muted mb-1">Pack Size &amp; Price</div>
                      <div className="text-sm">{renderBullets(drug.pack_size_price)}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <AiSectionFill drug={drug} tabId="pharmacology" onFilled={handleSectionFilled} />
    </>
  );

  return (
    <div className="hm max-w-3xl lg:max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-6">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 hm-bar rounded-[10px] text-white mb-3" style={{ background: NAVY }}>
        <button
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/browse'))}
          className="inline-flex items-center gap-1 text-sm font-semibold px-1 py-1.5 rounded-full hover:bg-white/10 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" /> Back
        </button>
        <div className="flex items-center gap-1.5 text-lg font-bold">
          <Activity className="w-6 h-6" /> <span className="hidden min-[380px]:inline">MedIndex</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShareDrugButton drug={drug} bar />
          <FavouriteHeart bar item={{ type: 'drug', refId: drug.id, name: drug.generic_name, subtitle: getDisplayDrugClass(drug) }} />
          <AddToListButton drug={drug} bar />
        </div>
      </div>

      {/* Hero */}
      <div ref={heroRef} className="flex gap-3 mb-3">
        <div className="w-[44%] max-w-[280px] lg:w-[36%] lg:max-w-[360px] flex-shrink-0 self-start flex flex-col gap-2">
          <div className="hm-photo"><DrugHeroImage drug={drug} onOpen={() => setSheet('images')} /></div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center flex-wrap gap-x-2 gap-y-1">
            <h1 className="hm-name text-2xl sm:text-4xl font-extrabold leading-tight break-words" style={{ color: 'var(--navy-text)' }}>{drug.generic_name}</h1>
            <EditDrugNameButton drug={drug} onSaved={handleSectionFilled} />
            <span className={`inline-flex items-center gap-1 text-xs sm:text-sm font-semibold px-2.5 py-1 rounded-full ${
              drug.prescription_status === 'Controlled' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}>
              <CheckCircle2 className="w-4 h-4" />
              {drug.prescription_status === 'OTC' ? 'OTC' : drug.prescription_status === 'Controlled' ? 'Controlled' : 'Prescription'}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <BrandsButton drug={drug} onFilled={handleSectionFilled} drugs={drugs} />
            <DrugPriceTag drug={drug} onSaved={handleSectionFilled} />
          </div>

          <div className="flex items-start gap-2 mt-2">
            <FlaskConical className="w-6 h-6 flex-shrink-0" style={{ color: 'var(--navy-text)' }} />
            <div className="min-w-0">
              <Link to={`/browse?class=${encodeURIComponent(drug.drug_class || '')}`} className="block text-base sm:text-xl font-extrabold leading-tight hover:underline" style={{ color: 'var(--navy-text)' }}>
                {getDisplayDrugClass(drug)}
              </Link>
              {drug.drug_subclass && drug.drug_subclass !== drug.drug_class && (
                <div className="text-sm sm:text-base text-drug-muted leading-tight">{drug.drug_subclass}</div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Full-width hero details: pronunciation, route/strength, flags, source */}
      <div className="-mt-1 mb-3 min-w-0 break-words">
          <NamePronunciation drug={drug} onFilled={handleSectionFilled} />

          {(detectedRoutes.length > 0 || drug.strength) && (
            <div className="mt-2 inline-flex flex-wrap max-w-full items-center rounded-2xl border border-primary-100 bg-primary-50/70 text-xs sm:text-sm font-semibold text-drug-text divide-x divide-primary-200 overflow-hidden">
              {detectedRoutes.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5">
                  <Pill className="w-4 h-4 text-primary-600" /> {detectedRoutes.slice(0, 2).map(shortRoute).join(', ')}
                </span>
              )}
              {drug.strength && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 min-w-0">
                  <PlusSquare className="w-4 h-4 text-primary-600 flex-shrink-0" />
                  <span className="truncate">{strengthTokens(drug.strength).join(' • ')}</span>
                </span>
              )}
            </div>
          )}
          {(hasBoxedWarning || pregCat || provenance) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {hasBoxedWarning && (
                <span className="inline-flex items-center gap-1 text-[0.6875rem] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                  <AlertTriangle className="w-3 h-3" /> Boxed warning
                </span>
              )}
              {pregCat && (
                <span className={`text-[0.6875rem] font-bold px-2 py-0.5 rounded-full ${
                  pregCat.toUpperCase() === 'X' ? 'bg-red-100 text-red-700'
                  : pregCat.toUpperCase() === 'D' ? 'bg-amber-100 text-amber-800'
                  : 'bg-blue-100 text-blue-800'
                }`}>Pregnancy cat. {pregCat.toUpperCase()}</span>
              )}
              {provenance && (
                <span className={`text-[0.6875rem] font-bold px-2 py-0.5 rounded-full ${provenance.cls}`}>{provenance.label}</span>
              )}
            </div>
          )}
          {drug.source && isAdmin && (
            <p className="text-[0.625rem] text-drug-muted mt-1 uppercase tracking-wide">Source: {drug.source}</p>
          )}
          </div>

      {/* Tabs */}
      <div className="sticky top-0 md:top-16 z-30 -mx-2 sm:mx-0 px-2 sm:px-0 py-1.5 mb-1.5" style={{ background: 'var(--drug-bg)' }}>
      {showMini && (
        <div className="flex items-center gap-2 pb-1.5">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="min-w-0 flex-1 text-left"
            aria-label="Back to top"
          >
            <span className="block text-base font-extrabold leading-tight truncate" style={{ color: 'var(--navy-text)' }}>{drug.generic_name}</span>
            <span className="block text-xs text-drug-muted leading-tight truncate">{getDisplayDrugClass(drug)}</span>
          </button>
          <FavouriteHeart item={{ type: 'drug', refId: drug.id, name: drug.generic_name, subtitle: getDisplayDrugClass(drug) }} />
        </div>
      )}
      <div className="hm-tabs flex gap-2 py-1 px-0.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => goToTab(tab.id)}
            className={`accent-tab flex-1 flex-shrink-0 min-h-[44px] px-3 py-2 rounded-full text-[0.8125rem] sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              activeTab === tab.id ? 'is-active text-white shadow' : 'hover:brightness-95'
            }`}
            // Each tab has its own colour: solid when selected; otherwise a soft tint with
            // text that is automatically lightened in dark mode (see .accent-tab in index.css).
            style={activeTab === tab.id
              ? { background: tab.color, '--accent-c': tab.color }
              : { '--accent-c': tab.color }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      </div>

      {/* Tab Content */}
      <div
        className="space-y-4"
        id="drug-tab-content"
        onTouchStart={handleTabTouchStart}
        onTouchMove={handleTabTouchMove}
        onTouchEnd={handleTabTouchEnd}
      >

        {/* ── OVERVIEW ─────────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-2.5">
            <InfoRow icon={Info} color="#2563EB" title="Overview" preview={cleanText(drug.overview)} onClick={() => setSheet('overview')} />
            <InfoRow
              icon={PlusSquare} color="#0F766E" title="Strength"
              preview={drug.strength ? `Available in ${drug.strength.split('\n').map(l => cleanText(l)).filter(Boolean).join('; ')}` : ''}
              onClick={() => setSheet('strength')}
            />
            <InfoRow
              icon={ShieldCheck} color="#15803D" title="What it's used for"
              preview={(() => {
                const src = drug.indications || drug.primary_indications || '';
                return splitCSVRespectingParens(cleanText(String(src).replace(/\n|\|/g, ', '))).map(t => t.replace(/\.$/, '')).filter(Boolean).join(', ');
              })()}
              onClick={() => setSheet('uses')}
            />
            <InfoRow icon={FileText} color="#C2410C" title="Administration" preview={cleanText(drug.administration)} onClick={() => setSheet('note')} />
            <InfoRow icon={Atom} color="#7E22CE" title="Pharmacology" preview={cleanText(drug.pharmacology || drug.mechanism)} onClick={() => setSheet('pharm')} />

            <div className="bg-white border border-primary-100 rounded-[10px] px-3 py-2.5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-7 h-7" style={{ color: 'var(--blue-text)' }} />
                <h2 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--navy-text)' }}>Special Populations</h2>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <PopulationTile emoji="🤰" label="Pregnancy" flag={popFlags.pregnancy} onClick={() => setSheet('pregnancy')} />
                <PopulationTile emoji="🤱" label="Lactation" flag={popFlags.lactation} onClick={() => setSheet('lactation')} />
                <PopulationTile emoji="👶" label="Pediatric" flag={popFlags.pediatric} onClick={() => setSheet('pediatric')} />
                <PopulationTile emoji="👴" label="Geriatric" flag={popFlags.geriatric} onClick={() => setSheet('geriatric')} />
              </div>
              {Object.values(popFlags).some(Boolean) && (
                <div className="mt-2 flex items-center gap-3 text-[0.6875rem] text-drug-muted">
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: '#DC2626' }} /> Avoid</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: '#D97706' }} /> Caution</span>
                  <span>Based on the record text. No dot does not mean safe.</span>
                </div>
              )}
            </div>

            <div className="rounded-[10px] border border-primary-200 bg-primary-50/80 overflow-hidden">
              <div
                {...tap(() => setAiOpen(o => !o))}
                aria-expanded={aiOpen}
                className="cursor-pointer w-full flex items-center gap-3 px-3 py-3 text-left"
              >
                <Sparkles className="w-6 h-6 text-primary-600" />
                <span className="flex-1 text-base sm:text-lg font-extrabold" style={{ color: 'var(--navy-text)' }}>{isAdmin ? 'AI & Google information' : 'AI-assisted information'}</span>
                <ChevronDown className={`w-5 h-5 text-primary-700 transition-transform ${aiOpen ? 'rotate-180' : ''}`} />
              </div>
              {aiOpen && (
                <div className="px-3 pb-3 space-y-3">
                  <AiSectionFill drug={drug} tabId="overview" onFilled={handleSectionFilled} />
                  <button type="button" onClick={() => goToTab('ai-insights')} className="text-sm font-semibold text-primary-700 hover:underline">
                    Open AI Insights →
                  </button>
                  {isAdmin && <ManualDrugInfoEntry embedded drug={drug} tabId="overview" onSaved={handleSectionFilled} />}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── DOSAGE ───────────────────────────────────────────────────── */}
        {activeTab === 'dosage' && (<>{dosageContent}{isAdmin && <ManualDrugInfoEntry drug={drug} tabId="dosage" onSaved={handleSectionFilled} />}</>)}

        {/* ── SAFETY ───────────────────────────────────────────────────── */}
        {activeTab === 'safety' && (<>{safetyContent}{isAdmin && <ManualDrugInfoEntry drug={drug} tabId="safety" onSaved={handleSectionFilled} />}</>)}

        {/* ── INTERACTIONS ─────────────────────────────────────────────── */}
        {activeTab === 'interactions' && (
          <div className="space-y-4">
            <DrugInteractionChecker drug={drug} allDrugs={drugs} />
            <div className="section-card p-4">
              <AiSectionFill drug={drug} tabId="interactions" onFilled={handleSectionFilled} />
            </div>
            {isAdmin && <ManualDrugInfoEntry drug={drug} tabId="interactions" onSaved={handleSectionFilled} />}
          </div>
        )}

        {/* ── PHARMACOLOGY ─────────────────────────────────────────────── */}
        {activeTab === 'pharmacology' && (<>{pharmacologyContent}{isAdmin && <ManualDrugInfoEntry drug={drug} tabId="pharmacology" onSaved={handleSectionFilled} />}</>)}

        {/* ── NURSING NOTES ────────────────────────────────────────────── */}
        {activeTab === 'nursing' && (
          <div className="section-card p-6">
            <h2 className="text-lg font-bold mb-4">Nursing Action</h2>
            {drug.nursing_action
              ? <NursingActionList value={drug.nursing_action} />
              : <em className="text-drug-muted">No nursing-specific notes available for this drug.</em>}
            <div className="mt-4">
              <AiSectionFill drug={drug} tabId="nursing" onFilled={handleSectionFilled} />
            </div>
            {isAdmin && <ManualDrugInfoEntry drug={drug} tabId="nursing" onSaved={handleSectionFilled} />}
          </div>
        )}

        {/* ── AI INSIGHTS ──────────────────────────────────────────────── */}
        {activeTab === 'ai-insights' && <AiInsightsTab drug={drug} />}

      </div>

      {/* Sheets: full content behind each row / tile */}
      {sheet === 'images' && (
        <Sheet title="Pictures" onClose={() => setSheet(null)} googleUrl={gSearchUrl(drug, allFormsImageQuery(drug), true)}>
          <DrugImageCard drug={drug} />
        </Sheet>
      )}
      {sheet === 'overview' && (
        <Sheet title="Overview" onClose={() => setSheet(null)} googleUrl={isAdmin ? undefined : gSearchUrl(drug, 'overview uses mechanism')}>
          <p className="text-drug-text leading-relaxed">{cleanText(drug.overview) || <em className="text-drug-muted">No overview available.</em>}</p>
        {isAdmin && <PopupGoogleDropdown><ManualDrugInfoEntry embedded drug={drug} tabId="overview" sections={['Overview']} label="Overview" onSaved={handleSectionFilled} /></PopupGoogleDropdown>}
        </Sheet>
      )}
      {sheet === 'strength' && (
        <Sheet title="Strength" onClose={() => setSheet(null)} googleUrl={isAdmin ? undefined : gSearchUrl(drug, 'available strengths dosage forms')}>
          {drug.strength ? (
            <div className="space-y-3">
              {summariseStrength(drug.strength).map((g, i) => (
                <div key={i} className="text-drug-text leading-relaxed">
                  {g.form && <div className="font-bold">{g.form}</div>}
                  {g.items.map((it, j) => <div key={j}>{it}</div>)}
                </div>
              ))}
            </div>
          ) : <em className="text-drug-muted">No data available</em>}
          {detectedRoutes.length > 0 && (
            <SubSection title="Routes">
              <div className="flex flex-wrap gap-2">
                {detectedRoutes.map(r => (
                  <span key={r} style={{ background: ROUTE_META[r].bg, color: ROUTE_META[r].color }} className="text-xs font-bold px-3 py-1 rounded-full">{ROUTE_META[r].label}</span>
                ))}
              </div>
            </SubSection>
          )}
          <div className={POPUP_TAB}>{dosageContent}</div>
        {isAdmin && <PopupGoogleDropdown><ManualDrugInfoEntry embedded drug={drug} tabId="overview" sections={['Strength']} label="Strength" onSaved={handleSectionFilled} /></PopupGoogleDropdown>}
        </Sheet>
      )}
      {sheet === 'uses' && (() => {
        const conds = findDrugConditions(drug);
        return (
          <Sheet title="What it's used for" onClose={() => setSheet(null)} googleUrl={isAdmin ? undefined : gSearchUrl(drug, 'indications uses off-label')}>
            {(drug.indications || drug.primary_indications)
              ? renderIndicationsList(drug.indications || drug.primary_indications, {
                  linkTo: (indication) => `/browse?q=${encodeURIComponent(coreConditionTerm(indication))}`,
                })
              : <em className="text-drug-muted">No data available</em>}
            {drug.off_label_use && <SubSection title="Off-Label Use">{renderOffLabelList(drug.off_label_use)}</SubSection>}
            {conds.length > 0 && (
              <SubSection title="Used in these conditions">
                <ul className="space-y-2">
                  {conds.map(c => (
                    <li key={c.id} className="flex items-center justify-between gap-2 text-drug-text">
                      <span className="font-medium">{c.label}</span>
                      {c.role && (
                        <span className={`text-[0.6875rem] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                          c.role === 'main' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {c.role === 'main' ? 'Main indicated' : 'Adjunct'}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </SubSection>
            )}
          {isAdmin && <PopupGoogleDropdown><ManualDrugInfoEntry embedded drug={drug} tabId="overview" sections={['Indications', 'Off-Label Therapeutic Use']} label="Uses" onSaved={handleSectionFilled} /></PopupGoogleDropdown>}
        </Sheet>
        );
      })()}
      {sheet === 'note' && (
        <Sheet title="Administration" onClose={() => setSheet(null)} googleUrl={isAdmin ? undefined : gSearchUrl(drug, 'administration nursing considerations')}>
          {drug.administration
            ? renderBullets(drug.administration)
            : <em className="text-drug-muted">No administration information available.</em>}
        {isAdmin && <PopupGoogleDropdown><ManualDrugInfoEntry embedded drug={drug} tabId="dosage" sections={['Administration']} label="Administration" onSaved={handleSectionFilled} /></PopupGoogleDropdown>}
        </Sheet>
      )}
      {sheet === 'pharm' && (
        <Sheet title="Pharmacology" onClose={() => setSheet(null)} googleUrl={isAdmin ? undefined : gSearchUrl(drug, 'pharmacology mechanism of action pharmacokinetics')}>
          {!drug.pharmacology && drug.mechanism && <p className="text-drug-text leading-relaxed">{drug.mechanism}</p>}
          <div className={POPUP_TAB}>{pharmacologyContent}</div>
          {drug.nafdac_no && <SubSection title="NAFDAC No."><p className="text-drug-text">{drug.nafdac_no}</p></SubSection>}
        {isAdmin && <PopupGoogleDropdown><ManualDrugInfoEntry embedded drug={drug} tabId="pharmacology" sections={['Mechanism of Action & Pharmacology', 'Pharmacokinetics']} label="Pharmacology" onSaved={handleSectionFilled} /></PopupGoogleDropdown>}
        </Sheet>
      )}
      {(sheet === 'pregnancy' || sheet === 'lactation') && (
        <Sheet title={sheet === 'pregnancy' ? 'Pregnancy' : 'Lactation'} onClose={() => setSheet(null)} googleUrl={isAdmin ? undefined : gSearchUrl(drug, sheet === 'pregnancy' ? 'use in pregnancy safety' : 'use in breastfeeding lactation safety')}>
          <div className={POPUP_TAB}>{safetyContent}</div>
        {isAdmin && <PopupGoogleDropdown><ManualDrugInfoEntry embedded drug={drug} tabId="safety" sections={['Pregnancy & Lactation']} label="Pregnancy & Lactation" onSaved={handleSectionFilled} /></PopupGoogleDropdown>}
        </Sheet>
      )}
      {sheet === 'pediatric' && (
        <Sheet title="Pediatric" onClose={() => setSheet(null)} googleUrl={isAdmin ? undefined : gSearchUrl(drug, 'paediatric dose children')}>
          {drug.child_dose && <SubSection title="Paediatric Dose"><p className="text-drug-text leading-relaxed whitespace-pre-line">{drug.child_dose}</p></SubSection>}
          <div className={POPUP_TAB}>{dosageContent}</div>
        {isAdmin && <PopupGoogleDropdown><ManualDrugInfoEntry embedded drug={drug} tabId="dosage" sections={['Child Dose']} label="Pediatric Dose" onSaved={handleSectionFilled} /></PopupGoogleDropdown>}
        </Sheet>
      )}
      {sheet === 'geriatric' && (
        <Sheet title="Geriatric" onClose={() => setSheet(null)} googleUrl={isAdmin ? undefined : gSearchUrl(drug, 'elderly dose renal dosing')}>
          {(drug.geriatric_use || drug.elderly_dose) && <SubSection title="Geriatric Use"><p className="text-drug-text leading-relaxed whitespace-pre-line">{drug.geriatric_use || drug.elderly_dose}</p></SubSection>}
          {drug.renal_dose && <SubSection title="Renal Dosing"><p className="text-drug-text leading-relaxed whitespace-pre-line">{drug.renal_dose}</p></SubSection>}
          <div className={POPUP_TAB}>{dosageContent}</div>
        {isAdmin && <PopupGoogleDropdown><ManualDrugInfoEntry embedded drug={drug} tabId="dosage" sections={['Renal Dose']} label="Renal and Geriatric Dose" onSaved={handleSectionFilled} /></PopupGoogleDropdown>}
        </Sheet>
      )}
    </div>
  );
}
