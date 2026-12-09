// Which collection tube / container each lab panel is drawn into, with the cap
// colour. Follows the "Order of Blood Draw" chart of the 68 Nigerian Army
// Reference Hospital Laboratory (Doc No. SPM903.0t, signed 7 Apr 2026):
//   1 Blood culture bottle · 2 Sodium citrate (blue) · 3 Plain bottle (yellow / red)
//   4 Lithium heparin (green) · 5 EDTA/K3 (purple) · 6 Fluoride oxalate (grey)
// If the lab changes its chart, adjust here — nothing else depends on it.

export const TUBES = {
  purple:    { id: 'purple',    short: 'Purple',   label: 'Purple top — EDTA/K3',            sample: 'Whole blood', hex: '#7B2FA0', kind: 'tube',
               note: 'Haematology (FBC, PBS, platelets, blood group & cross-match), flow cytometry, PCR, microfilaria.' },
  blue:      { id: 'blue',      short: 'Blue',     label: 'Blue top — sodium citrate',       sample: 'Citrated plasma', hex: '#2E90E5', kind: 'tube',
               note: 'Fill exactly: 0.5 mL anticoagulant + 4.5 mL whole blood.' },
  yellow:    { id: 'yellow',    short: 'Yellow',   label: 'Yellow top — plain bottle (serum)', sample: 'Serum', hex: '#F0B000', kind: 'tube',
               note: 'General biochemistry, endocrinology and serology.' },
  red:       { id: 'red',       short: 'Red',      label: 'Red top — plain bottle',          sample: 'Serum (no gel)', hex: '#C8302F', kind: 'tube',
               note: 'Therapeutic drug monitoring.' },
  green:     { id: 'green',     short: 'Green',    label: 'Green top — lithium heparin',     sample: 'Heparinised blood / plasma', hex: '#1F9A55', kind: 'tube',
               note: 'General biochemistry assays.' },
  grey:      { id: 'grey',      short: 'Grey',     label: 'Grey top — fluoride oxalate',     sample: 'Plasma / CSF for glucose', hex: '#8B929C', kind: 'tube',
               note: 'Send immediately. Fasting sugar: fast 10–12 hours first.' },
  urine:     { id: 'urine',     short: 'Urine',    label: 'Urine container — yellow cap',    sample: 'Urine (midstream / 24 h)', hex: '#F2C200', kind: 'cup' },
  sterile:   { id: 'sterile',   short: 'Sterile',  label: 'Sterile container, swab or blood-culture bottle', sample: 'Fluid, swab or culture', hex: '#E5E7EB', kind: 'cup' },
};

// First matching rule wins. Matched against the panel name.
const RULES = [
  [/arterial blood gas|\bABG\b/i, 'green'],                 // heparinised
  [/quantiferon|QFT/i, 'green'],
  [/CSF glucose|lactate|OGTT|glucose tolerance/i, 'grey'],  // chart: "Plasma / CSF glucose"
  [/blood group|\bABO\b|coombs/i, 'purple'],                // chart: EDTA for group & cross-match
  [/\bESR\b|sedimentation|lead level|blood lead/i, 'purple'], // no black / royal-blue tube on the chart
  [/ACTH|renin|PTH|parathyroid/i, 'purple'],
  [/CBC|complete blood count|WBC|differential|HbA1c|glycated|blood film|smear|genotype|hemoglobin electro|G6PD|sickling|reticulocyte/i, 'purple'],
  [/coagulation|protein [cs]\b|\bPT\b|aPTT|d-dimer|fibrinogen/i, 'blue'],
  [/urinalysis|urine|drug of abuse/i, 'urine'],
  [/CSF|microbiology|parasitology|covid|respiratory viral/i, 'sterile'],
  [/digoxin|lithium|valpro|phenytoin|vancomycin/i, 'red'],    // chart: plain bottle for drug monitoring
];

// Panels the chart calls "general biochemistry": the lab accepts EITHER the plain
// bottle (yellow) OR lithium heparin (green), so both bottles are shown.
// Endocrine, serology, tumour markers and drug levels are plain-bottle only.
const EITHER_YELLOW_OR_GREEN = new Set(['Liver', 'Lipid Panel', 'Electrolytes', 'Chemistry', 'Cardiac']);

// All tubes a panel can be drawn into (first one is the main choice).
export function getTubes(lab) {
  for (const [re, id] of RULES) if (re.test(lab.name || '')) return [TUBES[id]];
  if (EITHER_YELLOW_OR_GREEN.has(lab.cat)) return [TUBES.yellow, TUBES.green];
  return [TUBES.yellow];
}

// Main tube only (kept for callers that want a single one).
export function getTube(lab) { return getTubes(lab)[0]; }
