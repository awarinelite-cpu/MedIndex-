// Which collection tube / container each lab panel is drawn into, with the
// standard cap colour used in most labs (BD Vacutainer colour code).
// Colours vary slightly between manufacturers, so always follow the local
// laboratory's request form when it differs.

export const TUBES = {
  lavender:  { id: 'lavender',  short: 'Lavender',   label: 'Lavender top — EDTA',                 sample: 'Whole blood',            hex: '#9B6FD0', kind: 'tube' },
  pink:      { id: 'pink',      short: 'Pink',       label: 'Pink top — EDTA (blood bank)',        sample: 'Whole blood, cross-match', hex: '#F06BA8', kind: 'tube' },
  lightblue: { id: 'lightblue', short: 'Light blue', label: 'Light blue top — sodium citrate',     sample: 'Citrated plasma (fill to the line)', hex: '#6EC6F0', kind: 'tube' },
  black:     { id: 'black',     short: 'Black',      label: 'Black top — sodium citrate (ESR)',    sample: 'Citrated whole blood',   hex: '#2B2B2B', kind: 'tube' },
  gold:      { id: 'gold',      short: 'Gold',       label: 'Gold top — serum separator (SST)',    sample: 'Serum',                  hex: '#E0A800', kind: 'tube' },
  red:       { id: 'red',       short: 'Red',        label: 'Red top — plain, no gel',             sample: 'Serum (no additive)',    hex: '#D93636', kind: 'tube' },
  green:     { id: 'green',     short: 'Green',      label: 'Green top — heparin',                 sample: 'Heparinised blood / plasma', hex: '#2FA866', kind: 'tube' },
  grey:      { id: 'grey',      short: 'Grey',       label: 'Grey top — fluoride oxalate',         sample: 'Plasma (glycolysis blocked)', hex: '#8B929C', kind: 'tube' },
  royalblue: { id: 'royalblue', short: 'Royal blue', label: 'Royal blue top — trace-metal tube',   sample: 'Whole blood / serum',    hex: '#1D4ED8', kind: 'tube' },
  urine:     { id: 'urine',     short: 'Urine',      label: 'Urine container — yellow cap',        sample: 'Urine (midstream / 24 h)', hex: '#F2C200', kind: 'cup' },
  sterile:   { id: 'sterile',   short: 'Sterile',    label: 'Sterile container / swab — white cap', sample: 'Fluid, swab or culture bottle', hex: '#E5E7EB', kind: 'cup' },
};

// First matching rule wins. Matched against the panel name.
const RULES = [
  [/arterial blood gas|\bABG\b/i, 'green'],               // heparinised syringe, on ice
  [/blood group|\bABO\b|coombs/i, 'pink'],
  [/\bESR\b|sedimentation/i, 'black'],
  [/lead level|blood lead/i, 'royalblue'],
  [/lactate|OGTT|glucose tolerance/i, 'grey'],
  [/quantiferon|QFT/i, 'green'],
  [/ACTH|renin|PTH|parathyroid/i, 'lavender'],            // EDTA, kept cold
  [/CBC|complete blood count|WBC|differential|HbA1c|glycated|blood film|smear|genotype|electrophoresis \(hemoglobin|hemoglobin electro|G6PD|sickling|reticulocyte/i, 'lavender'],
  [/coagulation|protein [cs]\b|PT\b|aPTT|d-dimer|fibrinogen/i, 'lightblue'],
  [/urinalysis|urine|drug of abuse/i, 'urine'],
  [/CSF|microbiology|parasitology|covid|respiratory viral/i, 'sterile'],
  [/digoxin|lithium|valpro|phenytoin|vancomycin/i, 'red'],  // plain tube: gel can absorb drugs
];

// Anything else (chemistry, liver, lipid, thyroid, cardiac, serology, hormones,
// tumour markers) is a serum test.
export function getTube(lab) {
  for (const [re, id] of RULES) if (re.test(lab.name || '')) return TUBES[id];
  return TUBES.gold;
}
