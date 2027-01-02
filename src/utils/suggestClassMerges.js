// src/utils/suggestClassMerges.js
//
// Finds drug-class labels that are the same class written differently
// ("ACE Inhibitor" / "ACE Inhibitors" / "Angiotensin-Converting Enzyme Inhibitor",
// "Anti-Parkinson Drug", subclass: 'COMT Inhibitor' → "Anti-Parkinson Drug").
// It only SUGGESTS: nothing changes until the admin confirms a group.
//
//   likely   — same class after fixing case, plural, punctuation, word order,
//              dropping "Drug/Agent/Class" and well-known abbreviations/synonyms.
//   possible — the same again once ALL bracketed qualifiers are ignored. These can be
//              genuinely different classes (e.g. "Alpha-Blocker (Non-selective)" vs
//              "(Selective Alpha-1)"), so they are flagged for a careful look.

// Well-known equivalent names → one short key. Order matters (longer phrases first).
const SYNONYMS = [
  [/non ?steroidal anti ?inflammatory( drug)?s?/g, 'nsaid'],
  [/angiotensin ?(converting)? enzyme/g, 'ace'],
  [/proton pump inhibitor/g, 'ppi'],
  [/selective serotonin reuptake inhibitor/g, 'ssri'],
  [/serotonin( and)? nor ?epinephrine reuptake inhibitor/g, 'snri'],
  [/tricyclic anti ?depressant/g, 'tca'],
  [/calcium channel blocker/g, 'ccb'],
  [/angiotensin (ii )?receptor blocker/g, 'arb'],
  [/beta ?adrenergic (receptor )?(blocking agent|blocker|antagonist)/g, 'beta blocker'],
  [/hmg ?coa reductase inhibitor/g, 'statin'],
  [/h2 (receptor )?(blocker|antagonist)/g, 'h2 blocker'],
  [/dipeptidyl peptidase ?4? inhibitor/g, 'dpp4 inhibitor'],
  [/sodium ?glucose (co ?transporter|cotransporter) ?2? inhibitor/g, 'sglt2 inhibitor'],
  [/monoamine oxidase inhibitor/g, 'maoi'],
  [/anti ?(retroviral|retrovirals)/g, 'antiretroviral'],
];
const DROP_WORDS = new Set(['drug', 'agent', 'class', 'medication', 'medicine', 'therapy', 'the', 'of', 'for', 'and']);

const baseLabel = (label) =>
  String(label || '')
    .split(/["']?,\s*subclass\s*:?/i)[0]   // malformed "X", subclass: 'Y'  →  X
    .replace(/["']+$/g, '')
    .trim();

// "Alpha-Blocker (Selective Alpha-1)" → qualifier "Selective Alpha-1", general class "Alpha-Blocker".
// Capital-letter abbreviations such as "(NSAID)" are not qualifiers.
export const qualifierOf = (label) => {
  const m = baseLabel(label).match(/\(([^)]*)\)/g) || [];
  for (const part of m) {
    const inner = part.slice(1, -1).trim();
    if (inner && !/^[A-Z]{3,8}s?$/.test(inner)) return inner.charAt(0).toUpperCase() + inner.slice(1);
  }
  return '';
};
export const generalClassOf = (label) =>
  baseLabel(label).replace(/\((?![A-Z]{3,8}s?\))[^)]*\)/g, ' ').replace(/\s+/g, ' ').replace(/\s+([,;])/g, '$1').trim();

const singular = (w) => {
  if (w.length <= 3) return w;
  if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
  if (/(ss|us|is)$/.test(w)) return w;
  if (/s$/.test(w)) return w.slice(0, -1);
  return w;
};

function keyOf(label, { dropBrackets }) {
  let s = baseLabel(label);
  // "(NSAID)", "(PPI)", "(ARB)": an abbreviation in capitals is the same class, not a qualifier.
  s = s.replace(/\(\s*[A-Z]{3,8}s?\s*\)/g, ' ');
  s = s.toLowerCase();
  if (dropBrackets) s = s.replace(/\([^)]*\)/g, ' ');
  s = s.replace(/&/g, ' and ').replace(/[—–]/g, ' ').replace(/[^a-z0-9()+ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [re, to] of SYNONYMS) s = s.replace(re, to);
  const words = s.split(' ').filter(Boolean).map(singular).filter(w => !DROP_WORDS.has(w));
  return words.sort().join(' ');
}

/**
 * @param {{className:string,count:number}[]} rows
 * @returns {{id:string, tier:'likely'|'possible', suggested:string, members:{name:string,count:number}[]}[]}
 */
export function suggestClassMerges(rows) {
  const byName = new Map(rows.map(r => [r.className, r.count]));
  const out = [];
  const used = new Set();

  const collect = (opts, tier) => {
    const groups = new Map();
    rows.forEach(r => {
      if (used.has(r.className) || r.className === 'Unknown') return;
      const k = keyOf(r.className, opts);
      if (!k) return;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r.className);
    });
    groups.forEach((names, k) => {
      if (names.length < 2) {
        const only = names[0];
        // A lone bracketed label ("Antihistamine (H1)") is also split: general class + subclass.
        if (tier === 'possible' && qualifierOf(only)) {
          out.push({ id: `${tier}:${k}:${only}`, tier, mode: 'subclass', suggested: generalClassOf(only), members: [{ name: only, count: byName.get(only) || 0 }] });
          used.add(only);
          return;
        }
        // A lone malformed label still deserves a clean-up suggestion.
        const clean = baseLabel(only);
        if (clean && clean !== only && tier === 'likely') {
          out.push({ id: `${tier}:${k}:${only}`, tier, mode: 'merge', suggested: clean, members: [{ name: only, count: byName.get(only) || 0 }] });
          used.add(only);
        }
        return;
      }
      // Suggested label: the clean existing label with most drugs; fall back to the tidied base name.
      const sorted = [...names].sort((a, b) => (byName.get(b) || 0) - (byName.get(a) || 0) || a.length - b.length);
      const cleanExisting = sorted.find(n => baseLabel(n) === n);
      const suggested = cleanExisting || baseLabel(sorted[0]);
      names.forEach(n => used.add(n));
      const general = tier === 'possible' ? (sorted.find(n => !qualifierOf(n)) || generalClassOf(sorted[0])) : suggested;
      out.push({
        id: `${tier}:${k}`, tier, mode: tier === 'possible' ? 'subclass' : 'merge', suggested: general,
        members: sorted.map(n => ({ name: n, count: byName.get(n) || 0 })),
      });
    });
  };

  collect({ dropBrackets: false }, 'likely');
  collect({ dropBrackets: true }, 'possible');
  return out.sort((a, b) => (a.tier === b.tier ? a.suggested.localeCompare(b.suggested) : a.tier === 'likely' ? -1 : 1));
}
