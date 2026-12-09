// Google search + parser for the in-depth Drug Class note (Drug Classes page).
// Same flow as googleClinicalInfo.js (conditions): search Google -> paste ->
// preview -> save. Sections are fixed so every class note reads the same way.
const EM = '\u2014';

export const CLASS_NOTE_SECTIONS = [
  { key: 'overview', header: 'Overview and Classification', part: 1,
    prompt: () => 'A clear definition of the class, its history and clinical significance, how it is classified, and how its subclasses differ.' },
  { key: 'mechanism', header: 'Mechanism of Action', part: 1,
    prompt: () => 'Detailed pharmacology: receptors/enzymes/targets, how the effect is produced, pharmacokinetic features common to the class (absorption, metabolism, excretion, half-life trends).' },
  { key: 'subclasses', header: 'Subclasses and Representative Drugs', part: 1,
    prompt: () => 'Every recognized subclass, each as a "### Subclass name" sub-header, with a one-line distinguishing note and bullet points starting with the **generic drug name in bold** for each important drug in it, with route and key distinguishing feature.' },
  { key: 'indications', header: 'Indications', part: 1,
    prompt: () => 'Approved and common clinical uses of the class, as bullet points, noting first-line vs second-line use.' },
  { key: 'dosing', header: 'Dosing Principles', part: 1,
    prompt: () => 'General dosing and administration principles (routes, titration, timing, dose adjustment rules). Refer to specific agents by name; do not fabricate exact numeric doses.' },
  { key: 'adverse', header: 'Adverse Effects', part: 2,
    prompt: () => 'Common, serious and class-specific adverse effects, as bullet points, with the black-box/serious warnings called out.' },
  { key: 'contraindications', header: 'Contraindications and Precautions', part: 2,
    prompt: () => 'Absolute and relative contraindications and conditions needing caution, as bullet points.' },
  { key: 'interactions', header: 'Drug Interactions', part: 2,
    prompt: () => 'Clinically important drug-drug, drug-food and drug-herbal interactions, as bullet points.' },
  { key: 'special', header: 'Special Populations', part: 2,
    prompt: () => 'Use in pregnancy, breastfeeding, children, the elderly, and renal and hepatic impairment, as bullet points under bold labels.' },
  { key: 'monitoring', header: 'Monitoring Parameters', part: 2,
    prompt: () => 'What to monitor (clinical signs, laboratory tests, levels) and how often, as bullet points.' },
  { key: 'nursing', header: 'Nursing Considerations', part: 2,
    prompt: () => 'Assessment before and during therapy, administration safety, interventions, and documentation, as bullet points.' },
  { key: 'education', header: 'Patient Education', part: 2,
    prompt: () => 'Key counselling points for patients and families, as bullet points.' },
  { key: 'nigeria', header: 'Availability and Use in Nigeria', part: 2,
    prompt: () => 'Availability in Nigeria, Essential Medicines List status, common brands, cost/access issues and local practice notes.' },
];

export const CLASS_SECTION_LABEL = Object.fromEntries(CLASS_NOTE_SECTIONS.map(s => [s.key, s.header]));

// part: 0 = everything, 1 = Overview..Dosing, 2 = Adverse..Nigeria
export function googleClassNoteUrl(label, parentLabel = '', part = 0) {
  const sections = CLASS_NOTE_SECTIONS.filter(s => !part || s.part === part);
  const where = parentLabel ? ` (a subclass of "${parentLabel}")` : '';
  const body = sections.map(s => `## ${s.header}\n${s.prompt(label)}`).join('\n\n');
  const q = `You are assisting a licensed nurse and pharmacology educator using a clinical drug reference app in Nigeria. `
    + `Write a very in-depth, extensive teaching note on the drug class "${label}"${where}.\n\n`
    + `Respond with exactly these sections, using these exact markdown headers, in this order. Do not add any other sections, preamble, or closing text.\n\n`
    + `${body}\n\n`
    + `Within each section use bullet points (lines starting with "- ") for lists and bold sub-labels using **double asterisks** where useful. `
    + `Be as detailed, precise and clinically accurate as possible ${EM} this is educational/reference material only.`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function googleClassPlainUrl(label) {
  return `https://www.google.com/search?q=${encodeURIComponent(`${label} drug class pharmacology mechanism indications adverse effects nursing considerations`)}`;
}

const ALIASES = [
  [/^(overview|overview and classification|introduction|definition|classification)$/, 'overview'],
  [/^(mechanism of action|mechanism|pharmacology|mode of action)$/, 'mechanism'],
  [/^(subclasses and representative drugs|subclasses|sub-classes|representative drugs|subclasses and drugs|drugs in the class)$/, 'subclasses'],
  [/^(indications|uses|clinical uses|indications and uses)$/, 'indications'],
  [/^(dosing principles|dosing|dosage and administration|administration|dosing and administration)$/, 'dosing'],
  [/^(adverse effects|side effects|adverse reactions|adverse effects and side effects)$/, 'adverse'],
  [/^(contraindications and precautions|contraindications|precautions|contraindications and cautions)$/, 'contraindications'],
  [/^(drug interactions|interactions)$/, 'interactions'],
  [/^(special populations|use in special populations)$/, 'special'],
  [/^(monitoring parameters|monitoring)$/, 'monitoring'],
  [/^(nursing considerations?|nursing management|nursing care|nursing interventions)$/, 'nursing'],
  [/^(patient education|patient counselling|patient counseling|patient teaching)$/, 'education'],
  [/^(availability and use in nigeria|nigeria|availability in nigeria|use in nigeria)$/, 'nigeria'],
];

const HEADING_LINE = /^\s*(#{1,6})?\s*(?:\d+[.)]\s*)?(?:\*\*|__)?\s*(.+?)\s*(?:\*\*|__)?\s*:?\s*$/;

function keyFor(raw) {
  const t = String(raw || '').replace(/[*_`]/g, '').replace(/&/g, ' and ').replace(/\s+/g, ' ').replace(/[:.]+$/, '').trim().toLowerCase();
  if (!t || t.length > 60) return null;
  const hit = ALIASES.find(([re]) => re.test(t));
  return hit ? hit[1] : null;
}

// -> { updates: {key: text}, found: [keys], missing: [keys] }
export function parseGoogleClassNote(text) {
  const cleaned = String(text || '').replace(/\r\n?/g, '\n').replace(/```[a-z]*\s*/gi, '')
    .replace(/^\s*(markdown|md)\s*\n/i, '').trim();
  if (!cleaned) throw new Error('Nothing to read \u2014 paste Google\u2019s answer first.');
  const updates = {};
  const seen = new Set();
  let cur = null;
  for (const line of cleaned.split('\n')) {
    const m = line.match(HEADING_LINE);
    const key = m && !/^\s*[-\u2022*]\s/.test(line) ? keyFor(m[2]) : null;
    if (key && !seen.has(key)) { seen.add(key); cur = key; updates[cur] = []; continue; }
    if (!cur) continue;
    if (m?.[1]) updates[cur].push(`### ${m[2].replace(/[*_]/g, '').trim()}`);
    else updates[cur].push(line);
  }
  const out = {};
  Object.entries(updates).forEach(([k, lines]) => {
    const body = lines.join('\n').trim();
    if (body) out[k] = body;
  });
  const found = Object.keys(out);
  if (found.length === 0) {
    throw new Error('No sections found. The answer needs headings like Overview, Mechanism of Action, Adverse Effects\u2026 Search again and paste the full answer.');
  }
  const missing = CLASS_NOTE_SECTIONS.map(s => s.key).filter(k => !out[k]);
  return { updates: out, found, missing };
}
