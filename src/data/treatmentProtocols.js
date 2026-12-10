// src/data/treatmentProtocols.js
// Facility treatment protocols, transcribed from the protocol sheets displayed
// at 68 Nigerian Army Reference Hospital, Yaba, Lagos. Bundled with the app so
// they work with no network.
//
// Wording follows the posted sheets. Only plain spelling slips were fixed
// (e.g. "Labetaol", "Ischmeic", "mmh"). Doses, volumes and rates are exactly as
// posted: do NOT "correct" them here without the authoring consultant's sign-off.
//
// Shape:
//   { id, title, short, category, color, heading?, by: [..], sections: [section, ...] }
//   section: { style: 'numbered' | 'bullets' | 'notes', title?, start?, items: [...] }
//   item:    string, or { label, text } to show a bold lead-in.

export const TP_CATEGORIES = ['All', 'Cardiovascular', 'Neurological', 'Neurosurgery', 'Transfusion', 'Endocrine'];

const ASOGWA = ['Dr Asogwa, Consultant Cardiologist', 'Dr. Agu Festus Chijioke'];
const MORGAN = ['Dr Morgan, Consultant Neurosurgeon', 'Dr. Agu Festus Chijioke'];

export const TREATMENT_PROTOCOLS = [
  {
    id: 'hypertensive-emergency',
    title: 'Hypertensive Emergency',
    short: 'IV labetalol, hourly BP, step down to oral',
    category: 'Cardiovascular',
    color: '#d92d3a',
    by: ASOGWA,
    sections: [
      {
        style: 'numbered',
        items: [
          'Confirm Hypertensive Emergency.',
          'Find out premorbid BP (otherwise assume: 140/90 mmHg).',
          'I.V Labetalol 20 mg – 40 mg in 500 mls of 4.3% Dextrose Saline @ 20 drops per minute.',
          'Monitor BP hourly.',
          'Once the Blood Pressure is at premorbid state of 140/90 mmHg or less,',
          'Stop No. 3.',
          'Continue routine oral antihypertensives if patient is conscious and/or can tolerate orally.',
          'Or Tab Labetalol 200 mg TDS through NG tube if patient is unconscious and/or cannot tolerate orally.',
          'Continue BP monitoring.',
        ],
      },
    ],
  },
  {
    id: 'stroke',
    title: 'Stroke',
    short: 'Labetalol, mannitol, frusemide, MAP targets',
    category: 'Neurological',
    color: '#7c3aed',
    by: ASOGWA,
    sections: [
      {
        style: 'numbered',
        items: [
          'Identify it is stroke with severe hypertension.',
          'Identify it is either haemorrhagic or ischaemic.',
          'I.V Labetalol 20 mg – 40 mg in 500 mls of 4.3% Dextrose Saline @ 20 drops per minute.',
          'I.V 20% Mannitol 300 mls over 30 mins stat, then 150 mls over 15 mins 8 hrly × 48 hrs.',
          'I.V Frusemide 40 mg 8 hrly × 48 hrs.',
          'Monitor BP hourly until MAP of 135 mmHg for haemorrhagic stroke, or 140 mmHg for ischaemic stroke, is achieved.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Use MAP = 1/3 of pulse pressure + DBP for BP monitoring. E.g. BP 190/130 mmHg gives 60/3 + 130 = 150 mmHg (RICP). Normal: 70–100 mmHg.',
          { label: 'Haemorrhagic stroke:', text: 'If MAP is 135 mmHg or below, do not give oral antihypertensives immediately. Only monitor BP until after 2 hrs.' },
          { label: 'Ischaemic stroke:', text: 'If MAP is 140 mmHg or below, do not give oral antihypertensives until after 2 hrs.' },
        ],
      },
      {
        style: 'numbered',
        start: 7,
        items: [
          'Continue routine oral antihypertensives if patient is conscious and/or can tolerate orally.',
          'Or Tab Labetalol 200 mg TDS through NG tube if patient is unconscious and/or cannot tolerate orally.',
          'Continue BP monitoring.',
        ],
      },
    ],
  },
  {
    id: 'spinal-injury',
    title: 'Spinal Injury',
    short: 'Work-up, steroids, DVT prophylaxis, nursing care',
    category: 'Neurosurgery',
    color: '#0e7490',
    by: MORGAN,
    sections: [
      {
        style: 'numbered',
        items: [
          'FBC, EUCr, clotting profile / INR. X-ray AP/lateral of affected area (C-spine, thoracic, lumbosacral). MRI of affected area (C-spine, thoracic and lumbosacral).',
          'NPO if C-spine injury.',
          'Pass urethral catheter.',
          'IM PCM and diclofenac @ the appropriate dosage.',
          'IV Methylprednisolone @ 30 mg/kg start dose bolus, follow by 5.4 mg/kg into normal saline over 47 hrs. If no methylprednisolone, give IV Dexamethasone 8 mg 8 hrly × 5 days.',
          'IV Omeprazole 40 mg daily × 5 days.',
          'TED stockings.',
          'Subcut Clexane 40 mg daily.',
          'IVF 5% Dextrose Saline + inj VitBco 5 ml + inj VitC 200 mg 4 hrly.',
          'Dulcolax suppositories 1 daily.',
          'Start feeding after 48 hrs.',
          'Physiotherapy.',
          'Oxygen if SpO₂ < 95%, or patient has difficulty in breathing, or it is a C1–C4 injury.',
          'Counsel the patient on pathology and outcome.',
          'Give tetanus prophylaxis and antibiotics if there is any wound.',
          'Philadelphia neck collar for C-spine injury.',
          'Nurse on water bed & 2 hrly rotation.',
          'Prevent & manage complications of spinal cord injury.',
        ],
      },
    ],
  },
  {
    id: 'tbi-moderate-severe',
    title: 'Moderate & Severe TBI',
    short: 'Moderate TBI (GCS 9–13) and severe TBI (GCS 3–8)',
    category: 'Neurosurgery',
    color: '#b45309',
    by: MORGAN,
    sections: [
      {
        style: 'bullets',
        items: [
          'FBC',
          'EUCr',
          'RBS',
          'Brain CT in all patients, and those with open or eviscerated brain or depressed skull fracture.',
          'C-spine X-ray: AP, lateral and open mouth view. Put Philadelphia neck collar.',
          'Head up 30°.',
          'IVF normal saline to alternate with 5% dextrose saline 4 hourly, plus 3 ml inj VitBcom plus inj VitC 200 mg.',
          'Pass urethral catheter and do input/output chart.',
          'Antibiotics and tetanus.',
          'IV Tranexamic acid 500 mg 12 hrly.',
          'IV Omeprazole 40 mg daily.',
          'IM PCM 900 mg 8 hrly.',
          'IM Diclofenac 75 mg 8 hrly.',
          'Oxygen at 5 L/min if SpO₂ is less than 92%.',
          'Oropharyngeal suctioning PRN.',
          'Admit ICU after intubation in patient with GCS of 3 to 8. Call anaesthetist.',
          'Prophylaxis if there is open wound.',
          { label: 'If there is seizure:', text: 'IV Phenytoin 750 mg into 100 ml of normal saline to run for 30 min, and repeat inj 300 mg into normal saline nocte daily.' },
          { label: 'If mannitol is to be given:', text: 'IVF 20% Mannitol 350 to 400 ml to run fast bolus over 20 mins, and then 100 ml to run over 20 mins. Give 6 hrly × 48 hrs.' },
        ],
      },
    ],
  },
  {
    id: 'tbi-mild',
    title: 'Mild TBI',
    short: 'GCS 14–15: work-up, CT criteria, analgesia',
    category: 'Neurosurgery',
    color: '#15803d',
    by: MORGAN,
    sections: [
      {
        style: 'bullets',
        items: [
          'FBC',
          'EUCr',
          'RBS',
          'Brain CT if loss of consciousness is > 30 min, seizure, vomiting, persistent headache, GCS 14, CSF leak, depressed skull fracture, age 50 yrs and above.',
          'C-spine X-ray: AP, lateral and open mouth view if there is posterior midline neck tenderness, and put neck collar.',
          'Head up 30°.',
          'IVF normal saline to alternate with 5% dextrose saline 4 hourly, plus 3 ml inj VitBcom plus inj VitC 200 mg.',
          'Antibiotics and tetanus prophylaxis if there is open wound and evidence of basal skull fracture.',
          'IM PCM 900 mg 8 hrly.',
          'IM Diclofenac 75 mg 12 hrly.',
        ],
      },
    ],
  },
  {
    id: 'whole-blood-transfusion',
    title: 'Whole Blood Transfusion',
    short: 'Order, vitals and bag record, transfusion reaction steps',
    category: 'Transfusion',
    color: '#be123c',
    heading: 'Whole Blood Transfusion Order',
    by: [],
    sections: [
      {
        style: 'bullets',
        title: 'Order',
        items: [
          'Please transfuse the above named patient with ____ pint(s) of whole blood under Lasix 20 mg cover with each pint.',
          'Blood has been screened for HIV 1 & 2, Hepatitis B & C and syphilis and found non-reactive.',
        ],
      },
      {
        style: 'bullets',
        title: 'Record before starting',
        items: [
          { label: 'Start time:', text: 'record on the order.' },
          { label: 'Patient details and blood group:', text: 'fill in on the order.' },
          { label: 'Pre-transfusion vitals:', text: 'Temp, PR, BP, RR, SpO₂.' },
          { label: 'Blood bag details:', text: 'blood bag no., donor blood group, collected date, expiry date, cross-matched by.' },
        ],
      },
      {
        style: 'bullets',
        title: 'Record after transfusion',
        items: [
          { label: 'Stop time:', text: 'record on the order.' },
          { label: 'Post-transfusion vitals:', text: 'Temp, PR, BP, RR, SpO₂.' },
          { label: 'Sign-off:', text: 'doctor\'s name, signature and date; nurse\'s name, signature and date.' },
        ],
      },
      {
        style: 'numbered',
        title: 'In case of blood transfusion reaction',
        items: [
          'Stop transfusion immediately.',
          'Inform the doctor on call.',
          'Rush IVF 0.9% saline 1 L stat.',
          'Give IV PCM 600 mg (double dilution) stat (if there is fever).',
          'Give IV Promethazine 25 mg stat if vomiting.',
          'Give IV Hydrocortisone 200 mg stat.',
          'Collect blood sample from contralateral hand for a repeat grouping and cross-matching, and send to the lab with the blood bag.',
          'Monitor vital signs.',
          'Give oxygen via nasal prongs.',
          'Send blood bag to the lab with recipient blood samples for further screening.',
        ],
      },
    ],
  },
  {
    id: 'diabetic-emergency',
    title: 'Diabetic Emergency',
    heading: 'Protocol for managing Diabetic Emergencies',
    short: 'Hypoglycaemia, DKA and HHS: fluids, potassium, insulin',
    category: 'Endocrine',
    color: '#0d9488',
    by: [],
    source: 'Based on standard international guidelines (ADA / JBDS) for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it and check RBS first',
        items: [
          { label: 'Hypoglycaemia (RBS < 3.9 mmol/L, 70 mg/dL):', text: 'sweating, tremor, palpitations, hunger, confusion, odd behaviour, convulsion, coma.' },
          { label: 'DKA:', text: 'polyuria, thirst, vomiting, abdominal pain, deep sighing (Kussmaul) breathing, acetone breath, dehydration, drowsiness. RBS usually > 11 mmol/L (200 mg/dL) with ketones.' },
          { label: 'HHS:', text: 'mostly older type 2 patients, days of worsening thirst and weakness, severe dehydration, confusion or coma. RBS usually > 33 mmol/L (600 mg/dL), little or no ketones.' },
          'Any unconscious or confused patient: check RBS immediately. Treat low sugar first if there is any doubt.',
          'Conversion: mmol/L × 18 = mg/dL.',
        ],
      },
      {
        style: 'numbered',
        title: 'A. Hypoglycaemia (RBS < 3.9 mmol/L)',
        items: [
          'Conscious and able to swallow: give 15–20 g fast-acting sugar (3–4 glucose tablets, or 3–4 teaspoons of sugar in water, or about 150 ml of fruit juice).',
          'Recheck RBS after 15 minutes. If still < 3.9 mmol/L, repeat step 1.',
          'Once RBS is normal, give a snack or the next meal (long-acting starch).',
          'Unconscious, fitting or unable to swallow: do not give anything by mouth. Secure airway, give oxygen, and put up an IV line.',
          'I.V 50% Dextrose 25–50 ml slowly into a large vein (or 10% Dextrose 150–200 ml over 15 minutes).',
          'If there is no IV access: Glucagon 1 mg IM or subcut.',
          'Recheck RBS after 10–15 minutes and repeat if still low.',
          'Follow with I.V 10% Dextrose infusion and check RBS hourly until stable and eating.',
          'Find the cause: missed meal, too much insulin, sulphonylurea, alcohol, sepsis, renal failure.',
        ],
      },
      {
        style: 'notes',
        title: 'NB (Hypoglycaemia)',
        items: [
          'Sulphonylurea (e.g. glibenclamide) hypoglycaemia can recur for 24–72 hrs. Admit, monitor RBS closely, and keep on dextrose infusion.',
          'Glucagon may not work in alcohol-related or starvation hypoglycaemia (no glycogen stores).',
        ],
      },
      {
        style: 'numbered',
        title: 'B. Diabetic Ketoacidosis (DKA), adults',
        items: [
          'Airway, breathing, circulation. Give oxygen if SpO₂ < 94%. Put up two IV lines. Nurse in the high-dependency area. Pass urethral catheter if drowsy or shocked.',
          'Send RBS, blood or urine ketones, EUCr (K⁺, Na⁺), bicarbonate or blood gas, FBC, blood culture, malaria test and urinalysis. Do an ECG.',
          'Look for the trigger: infection (including malaria, UTI, chest), missed insulin, MI, stroke, pancreatitis, pregnancy.',
          'FLUIDS: I.V 0.9% Normal Saline 1 L over the first hour (15–20 ml/kg), then 1 L over 2 hrs, 1 L over 4 hrs, 1 L over 4 hrs, then adjust to hydration, urine output and BP. Use less and go slower in the elderly, in heart or renal failure.',
          'POTASSIUM (check K⁺ BEFORE starting insulin): K⁺ < 3.3 mmol/L: hold insulin, give KCl 20–30 mmol/hr until K⁺ > 3.3. K⁺ 3.3–5.2 mmol/L: add 20–30 mmol KCl to each litre of fluid. K⁺ > 5.2 mmol/L: no potassium, recheck in 2 hrs.',
          'INSULIN (once K⁺ ≥ 3.3 mmol/L): I.V soluble (regular) insulin infusion 0.1 unit/kg/hr (e.g. 50 units in 50 ml normal saline via syringe pump).',
          'Aim for RBS to fall by 3–4 mmol/L per hour (50–75 mg/dL/hr). If it falls less than this, check the line and pump, and increase the rate.',
          'When RBS < 14 mmol/L (250 mg/dL): add 5% or 10% Dextrose to the fluids and reduce insulin to 0.05 unit/kg/hr. Keep the infusion going until the ketosis has cleared.',
          'Bicarbonate is not routine. Consider it only if pH < 6.9, with senior review.',
          'Treat the trigger. Give antibiotics or antimalarials if indicated.',
          'Give prophylactic subcut Clexane (enoxaparin) unless contraindicated.',
        ],
      },
      {
        style: 'bullets',
        title: 'DKA monitoring',
        items: [
          'RBS hourly.',
          'Vitals and GCS hourly; fluid input/output chart with hourly urine output.',
          'K⁺, EUCr and bicarbonate or blood gas 2 hourly for the first 6 hrs, then 4–6 hourly.',
          'Watch for: hypokalaemia, hypoglycaemia, fluid overload, and cerebral oedema (headache, falling GCS, bradycardia).',
        ],
      },
      {
        style: 'numbered',
        title: 'DKA resolved and step down to subcut insulin',
        items: [
          'DKA is resolved when ketones < 0.6 mmol/L, venous pH > 7.3 and bicarbonate ≥ 18 mmol/L, and the patient is eating.',
          'Start subcut insulin (basal-bolus or the patient\'s usual regimen) 1–2 hrs BEFORE stopping the IV insulin infusion. Never stop the infusion without overlap.',
          'Counsel on insulin adherence, sick-day rules, and when to return. Arrange diabetic clinic follow-up.',
        ],
      },
      {
        style: 'numbered',
        title: 'C. Hyperosmolar Hyperglycaemic State (HHS)',
        items: [
          'Same first steps as DKA: ABC, oxygen if needed, two IV lines, bloods, ECG, catheter, find the trigger.',
          'FLUIDS are the main treatment: I.V 0.9% Normal Saline 1–1.5 L in the first hour, then 250–500 ml/hr, adjusting to hydration, sodium, urine output and heart function.',
          'POTASSIUM: same rule as DKA. Give KCl 20–30 mmol per litre once K⁺ < 5.2 mmol/L and urine is passing.',
          'INSULIN: start I.V soluble insulin 0.05 unit/kg/hr only when RBS stops falling with fluids alone, or K⁺ is ≥ 3.3 mmol/L and RBS is still rising.',
          'Aim for RBS to fall by no more than 3–5 mmol/L per hour (a quick fall risks cerebral oedema). Add 5% Dextrose when RBS < 14 mmol/L (250 mg/dL).',
          'Give prophylactic subcut Clexane (enoxaparin): clotting risk is high in HHS.',
          'Monitor RBS hourly; K⁺, Na⁺ and EUCr 2–4 hourly; vitals and GCS hourly.',
          'Treat the trigger, and give antibiotics if infection is suspected.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Children (under 18) with DKA need the paediatric DKA protocol: they get slower fluids, no bolus insulin, and a higher risk of cerebral oedema. Do not use the adult regimen above. Call the paediatrician early.',
          'Pregnant patients with DKA: manage with the obstetrician and in a high-dependency setting.',
          'Refer to ICU / senior doctor if pH < 7.0, K⁺ < 3.3 or > 6.0 mmol/L, GCS < 12, SBP < 90 mmHg, or no improvement after 4–6 hrs.',
        ],
      },
    ],
  },
];

export const getTreatmentProtocol = (id) => TREATMENT_PROTOCOLS.find(p => p.id === id);
