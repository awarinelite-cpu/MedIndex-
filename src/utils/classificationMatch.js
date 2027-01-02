// src/utils/classificationMatch.js
// Suggests where each EXISTING drug-class label belongs in the official
// classification (src/data/drugTaxonomy.js). It only suggests: the admin
// approves every mapping on /admin/classification before anything is changed.
import { DRUG_CLASSES } from '../data/drugTaxonomy';

const STOP = new Set(['drug', 'agent', 'class', 'medication', 'the', 'of', 'and', 'for']);
const singular = (w) => {
  if (w.length <= 3) return w;
  if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
  if (/(ss|us|is)$/.test(w)) return w;
  return /s$/.test(w) ? w.slice(0, -1) : w;
};
export const words = (s) =>
  String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).map(singular).filter(w => !STOP.has(w));
const keyOf = (s) => words(s).sort().join(' ');
const jaccard = (a, b) => {
  const A = new Set(a), B = new Set(b);
  if (!A.size || !B.size) return 0;
  let i = 0; A.forEach(x => { if (B.has(x)) i += 1; });
  return i / (A.size + B.size - i);
};

const BY_ID = new Map(DRUG_CLASSES.map(c => [c.id, c]));
export const classById = (id) => BY_ID.get(id);

// Most specific first. [pattern, class id, subclass (must be a real subclass of that class, or '')]
const ALIASES = [
  [/anticholinesterase.*(nmb|reversal)|neuromuscular.*reversal|sugammadex/, 'DC143', '', 0],
  [/benzodiazepine antagonist|flumazenil/, 'DC144', 'Drug-specific antidotes', 0],
  [/anti.?parkinson/, 'DC105', '', 0],
  [/cholinesterase inhibitor/, 'DC106', 'Acetylcholinesterase inhibitors', 0],
  [/alcohol deterrent|anti.?craving|opioid.?dependence|smoking cessation/, 'DC109', '', 0],
  [/antithyroid|thionamide/, 'DC050', 'thionamides', 0],
  [/cholesterol absorption|ezetimibe/, 'DC040', 'ezetimibe', 0],
  [/centrally acting antihypertensive|alpha.?2 (agonist|adrenergic)/, 'DC032', 'central alpha-2 agonists', 0],
  [/alpha.?(1.?)?(adrenergic )?(blocker|antagonist)/, 'DC032', 'Alpha-1 antagonists', 0],
  [/inhaled corticosteroid|corticosteroid.*inhaled/, 'DC090', 'Inhaled glucocorticoids', 0],
  [/benzodiazepine/, 'DC102', 'Benzodiazepines', 1],
  [/non.?steroidal anti.?inflammatory|^nsaids?$|\bnsaid\b/, 'DC002', 'NSAIDs'],
  [/proton pump|^ppis?$|\bppi\b/, 'DC076', 'Proton pump inhibitors'],
  [/h2.?(receptor )?(blocker|antagonist)/, 'DC076', 'H2-receptor antagonists'],
  [/\bssris?\b|selective serotonin reuptake/, 'DC099', 'SSRIs'],
  [/\bsnris?\b|serotonin.?nor.?epinephrine/, 'DC099', 'SNRIs'],
  [/tricyclic/, 'DC099', 'TCAs'],
  [/\bmaois?\b|monoamine oxidase inhibitor/, 'DC099', 'MAOIs'],
  [/statin|hmg.?coa/, 'DC040', 'Statins'],
  [/fibrate/, 'DC040', 'fibrates'],
  [/ace inhibitor|angiotensin.?converting/, 'DC028', 'ACE inhibitors'],
  [/angiotensin (ii )?receptor blocker|^arbs?$|\barb\b/, 'DC029', 'ARBs'],
  [/arni|neprilysin/, 'DC030', 'ARNIs'],
  [/beta.?blocker|beta.?adrenergic (blocking|antagonist)/, 'DC031', ''],
  [/dihydropyridine/, 'DC033', 'Dihydropyridines'],
  [/calcium channel/, 'DC033', ''],
  [/loop diuretic/, 'DC039', 'loop'],
  [/thiazide/, 'DC039', 'Thiazide'],
  [/potassium.?sparing/, 'DC039', 'potassium-sparing'],
  [/diuretic/, 'DC039', ''],
  [/cephalosporin/, 'DC008', ''],
  [/carbapenem/, 'DC009', 'Carbapenems'],
  [/penicillin/, 'DC007', ''],
  [/macrolide/, 'DC012', ''],
  [/quinolone/, 'DC014', ''],
  [/aminoglycoside/, 'DC011', ''],
  [/tetracycline/, 'DC013', ''],
  [/nitroimidazole/, 'DC016', ''],
  [/antiretroviral|\bnrtis?\b|\bnnrtis?\b|integrase/, 'DC022', ''],
  [/antimalarial|artemisinin/, 'DC024', ''],
  [/anthelmint/, 'DC025', ''],
  [/antifungal/, 'DC020', ''],
  [/antiviral/, 'DC021', ''],
  [/opioid analgesic|opioid agonist|^opioids?$/, 'DC001', 'opioid analgesics'],
  [/sulfonylurea/, 'DC048', 'sulfonylureas'],
  [/biguanide/, 'DC048', 'biguanides'],
  [/insulin/, 'DC048', 'Insulins'],
  [/dpp.?4/, 'DC048', 'DPP-4 inhibitors'],
  [/sglt.?2/, 'DC048', 'SGLT2 inhibitors'],
  [/glp.?1/, 'DC048', 'GLP-1 receptor agonists'],
  [/antidiabetic|hypoglyc/, 'DC048', ''],
  [/antipsychotic|neuroleptic/, 'DC100', ''],
  [/antidepressant/, 'DC099', ''],
  [/anticonvulsant|antiepileptic/, 'DC101', ''],
  [/anxiolytic/, 'DC102', ''],
  [/sedative|hypnotic/, 'DC103', ''],
  [/antihistamine/, 'DC096', ''],
  [/corticosteroid|glucocorticoid/, 'DC051', ''],
  [/anticoagulant/, 'DC042', ''],
  [/antiplatelet/, 'DC041', ''],
  [/antiemetic/, 'DC079', ''],
  [/laxative/, 'DC082', ''],
  [/antacid/, 'DC075', ''],
  [/muscle relaxant/, 'DC110', ''],
  [/local an(a)?esthetic/, 'DC004', ''],
  [/general an(a)?esthetic/, 'DC142', ''],
  [/immunosuppress/, 'DC125', ''],
  [/antineoplastic|chemotherap|cytotoxic/, 'DC115', ''],
  [/vaccine/, 'DC128', ''],
  [/vitamin/, 'DC140', ''],
  [/antitussive/, 'DC094', ''],
  [/decongestant/, 'DC095', ''],
  [/bronchodilator|beta.?2/, 'DC088', ''],
  [/antidote/, 'DC144', ''],
];

// Index: every class name, and every subclass name (a subclass may exist under several classes).
const CLASS_KEY = new Map(DRUG_CLASSES.map(c => [keyOf(c.name), c]));
const SUB_INDEX = new Map();
DRUG_CLASSES.forEach(c => c.subclasses.forEach(s => {
  const k = keyOf(s);
  if (!SUB_INDEX.has(k)) SUB_INDEX.set(k, []);
  SUB_INDEX.get(k).push({ cls: c, sub: s });
}));

const splitLabel = (label) => {
  const base = String(label || '').split(/["']?,\s*subclass\s*:?/i)[0].replace(/["']+$/g, '').trim();
  const q = (base.match(/\(([^)]*)\)/) || [])[1] || '';
  const noBrackets = base.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  // "Anticonvulsant / Analgesic": use the first part, and flag it for a careful look.
  const parts = noBrackets.split(/\s+[/+]\s+/).filter(Boolean);
  const combo = parts.length > 1;
  return { base, general: (combo ? parts[0] : noBrackets) || base, qualifier: q.trim(), combo };
};

const bestSub = (cls, hints) => {
  const hw = words(hints.filter(Boolean).join(' '));
  if (!hw.length) return '';
  let best = '', bs = 0;
  cls.subclasses.forEach(s => { const j = jaccard(hw, words(s)); if (j > bs) { bs = j; best = s; } });
  return bs >= 0.34 ? best : '';
};

/**
 * @returns {{status:'matched'|'suggested'|'unmatched', classId:string, subclass:string, why:string}}
 */
export function matchLabel(label, existingSubclass = '') {
  const { general, qualifier, combo } = splitLabel(label);
  // A combination label can only be a suggestion: the other part may be the better class.
  const soften = (r) => (combo && r.status === 'matched' ? { ...r, status: 'suggested', why: 'combination label: check' } : r);
  const hints = [qualifier, existingSubclass];

  const aliasFirst = () => {
    const lower = `${general} ${qualifier}`.toLowerCase();
    for (const [re, id, sub, soft] of ALIASES) {
      if (re.test(lower)) {
        const cls = BY_ID.get(id);
        return soften({ status: soft ? 'suggested' : 'matched', classId: id, subclass: sub || bestSub(cls, hints), why: soft ? 'could be several classes' : 'known name' });
      }
    }

    return null;
  };
  if (qualifier) { const r = aliasFirst(); if (r) return r; }
  const exact = CLASS_KEY.get(keyOf(general));
  if (exact) return soften({ status: 'matched', classId: exact.id, subclass: bestSub(exact, hints), why: 'same name' });

  { const r = aliasFirst(); if (r) return r; }

  const subHits = SUB_INDEX.get(keyOf(general));
  if (subHits && subHits.length === 1) {
    return { status: 'suggested', classId: subHits[0].cls.id, subclass: subHits[0].sub, why: 'name is a subclass' };
  }

  const gw = words(general);
  let best = null, bs = 0;
  DRUG_CLASSES.forEach(c => {
    const j = jaccard(gw, words(c.name));
    if (j > bs) { bs = j; best = c; }
  });
  if (best && bs >= 0.5) return { status: 'suggested', classId: best.id, subclass: bestSub(best, hints), why: 'similar name' };
  return { status: 'unmatched', classId: '', subclass: '', why: '' };
}
