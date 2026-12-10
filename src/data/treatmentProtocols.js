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

export const TP_CATEGORIES = ['All', 'Cardiovascular', 'Neurological', 'Neurosurgery', 'Transfusion', 'Endocrine', 'Infectious', 'Gastrointestinal', 'Respiratory', 'Trauma', 'Haematology'];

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
  {
    id: 'cerebral-malaria',
    title: 'Cerebral Malaria',
    heading: 'Protocol for managing Cerebral Malaria',
    short: 'IV artesunate, glucose, seizures, supportive care',
    category: 'Infectious',
    color: '#4d7c0f',
    by: [],
    source: 'Based on WHO and Nigeria National Malaria guidelines for severe malaria. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it',
        items: [
          { label: 'Cerebral malaria:', text: 'P. falciparum infection (positive RDT or blood film) with unrousable coma (adult GCS < 11; child Blantyre coma score < 3) that is not explained by another cause. Fever is usually present, but may be absent.' },
          'Convulsions, prostration, vomiting, jaundice, pallor, dark urine and fast breathing often come with it.',
          'Treat as an emergency: any child or adult from a malaria area with fever and altered consciousness has severe malaria until proved otherwise.',
        ],
      },
      {
        style: 'numbered',
        title: 'Immediate care',
        items: [
          'Airway, breathing, circulation. Nurse in the recovery position or with head up 30°. Give oxygen if SpO₂ < 94%. Put up an IV line.',
          'Check RBS at once and treat if < 3.9 mmol/L (70 mg/dL): I.V 50% Dextrose 25–50 ml slowly in adults, or 10% Dextrose 2–5 ml/kg in children. Then give 10% Dextrose infusion.',
          'Send RDT or blood film (parasite count), PCV/Hb, FBC, EUCr, RBS, urinalysis, blood culture, and group and crossmatch if Hb is low.',
          'Do a lumbar puncture if meningitis cannot be excluded (after checking for raised ICP). Give empirical antibiotics (e.g. I.V Ceftriaxone) until sepsis or meningitis is ruled out, especially in children.',
          'Pass a urethral catheter and keep a strict fluid input/output chart.',
        ],
      },
      {
        style: 'numbered',
        title: 'Antimalarial treatment (start without delay)',
        items: [
          'FIRST CHOICE: I.V Artesunate 2.4 mg/kg at 0, 12 and 24 hrs, then once daily. Children under 20 kg: 3 mg/kg per dose. Give IM into the anterior thigh if there is no IV access.',
          'If artesunate is not available: I.M Artemether 3.2 mg/kg stat, then 1.6 mg/kg daily.',
          'If neither is available: I.V Quinine 20 mg/kg loading dose in 5% Dextrose over 4 hrs, then 10 mg/kg over 4 hrs every 8 hrs. Do not give the loading dose if quinine or mefloquine was taken in the last 24 hrs. Watch RBS closely (quinine causes hypoglycaemia).',
          'Give parenteral treatment for at least 24 hrs (minimum 3 doses of artesunate), even if the patient can swallow sooner.',
          'When the patient can take oral medicines, complete treatment with a full 3-day course of an oral ACT (e.g. Artemether-Lumefantrine, 6 doses over 3 days with food or milk). After quinine, add Doxycycline or Clindamycin for 7 days.',
          'Pregnant women: give I.V Artesunate in all trimesters.',
        ],
      },
      {
        style: 'numbered',
        title: 'Supportive care and complications',
        items: [
          'Fever: Paracetamol (PCM) 15 mg/kg 6 hrly, and tepid sponging. Avoid NSAIDs when the kidneys are at risk.',
          'Seizures: I.V Diazepam 0.2–0.3 mg/kg slowly (max 10 mg in adults), or rectal Diazepam 0.5 mg/kg if there is no IV line. Repeat once after 10 minutes if still fitting. Look for and treat low RBS. Do not give prophylactic anticonvulsants.',
          'Fluids: give maintenance only. Avoid fluid overload because of the risk of pulmonary and cerebral oedema. Correct dehydration carefully in shock.',
          'Severe anaemia: transfuse fresh whole blood or packed cells if Hb < 5 g/dL (PCV < 15%) in children, or Hb < 7 g/dL in adults.',
          'Shock (cold clammy peripheries, low BP): think of sepsis. Give I.V antibiotics and fluid bolus, and review.',
          'Acute kidney injury (oliguria, rising creatinine): restrict fluids, treat with the doctor and refer early for dialysis.',
          'Pulmonary oedema or ARDS: sit up, give oxygen, stop IV fluids, and give I.V Frusemide if fluid overloaded.',
          'Bleeding or DIC: give fresh whole blood or fresh frozen plasma and vitamin K.',
          'Do NOT give corticosteroids, mannitol, heparin or other adjuncts. They have not been shown to help and can cause harm.',
        ],
      },
      {
        style: 'bullets',
        title: 'Monitoring',
        items: [
          'GCS or Blantyre coma score, pupils and vital signs hourly until improving.',
          'RBS 4 hourly (hourly while on quinine or if previously low).',
          'Urine output hourly and fluid balance. Watch for dark urine (haemolysis).',
          'Repeat parasite count at 24 and 48 hrs, then daily until negative.',
          'Repeat PCV/Hb and EUCr daily.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Look for another cause if the patient is not improving after 48–72 hrs: meningitis, sepsis, hypoglycaemia, encephalitis, stroke, metabolic causes.',
          'After I.V Artesunate, delayed haemolysis can occur 1–4 weeks later. Check Hb at follow-up.',
          'Referral: send to a higher centre with ICU early if GCS < 9, repeated fits, AKI, respiratory distress, or no improvement after 24 hrs.',
          'Counsel on prevention: insecticide-treated nets, environmental sanitation, and early treatment of any fever. In pregnancy, give IPTp-SP.',
        ],
      },
    ],
  },
  {
    id: 'sepsis',
    title: 'Sepsis and Septic Shock',
    heading: 'Protocol for managing Sepsis and Septic Shock',
    short: 'Cultures, antibiotics within 1 hr, fluids, noradrenaline',
    category: 'Infectious',
    color: '#c2410c',
    by: [],
    source: 'Based on Surviving Sepsis Campaign (2021) guidelines for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it',
        items: [
          { label: 'Suspect sepsis:', text: 'suspected or proven infection plus any two of: respiratory rate ≥ 22/min, altered mental state, systolic BP ≤ 100 mmHg (qSOFA ≥ 2). Fever may be absent in the elderly and in the immunocompromised.' },
          { label: 'Septic shock:', text: 'sepsis with low BP that persists after fluids, needing a vasopressor to keep MAP ≥ 65 mmHg, with lactate > 2 mmol/L.' },
          'Always test for malaria in a febrile patient in Nigeria. It can look the same, and can coexist with sepsis.',
        ],
      },
      {
        style: 'numbered',
        title: 'The first hour',
        items: [
          'Airway, breathing, circulation. Give oxygen to keep SpO₂ ≥ 94%. Put up two large IV lines. Record the time.',
          'Send blood cultures (2 sets if possible) BEFORE antibiotics, but do not delay antibiotics by more than 45 minutes. Also send lactate if available, FBC, EUCr, RBS, LFT, malaria test, urinalysis and culture, and any other culture from the likely source.',
          'Give antibiotics within 1 hour (immediately if in shock). I.V Ceftriaxone 2 g stat then daily is a reasonable empirical start. Add I.V Metronidazole 500 mg 8 hrly if the source is abdominal or pelvic. Escalate (e.g. Meropenem) for hospital-acquired sepsis or if a resistant organism is likely, guided by your local antibiogram and the doctor.',
          'FLUIDS: I.V crystalloid (0.9% Normal Saline or Ringer\'s lactate) 30 ml/kg in the first 3 hrs if hypotensive or lactate ≥ 4 mmol/L. Give in boluses of 250–500 ml and reassess after each (BP, heart rate, chest, urine output).',
          'Pass a urethral catheter. Aim for urine output ≥ 0.5 ml/kg/hr.',
          'If MAP stays < 65 mmHg during or after fluids: start I.V Noradrenaline (titrate to MAP ≥ 65 mmHg) and call the senior doctor. It can be given through a good peripheral line initially, then a central line. If noradrenaline is not available, use Adrenaline or Dopamine.',
          'Find and control the source quickly: drain an abscess, remove an infected line or catheter, relieve an obstruction, or operate for peritonitis.',
        ],
      },
      {
        style: 'numbered',
        title: 'After the first hour',
        items: [
          'Reassess often: vitals every 15 minutes at first, then hourly. Check lactate again within 2–4 hrs if it was raised.',
          'Stop fluids if the lungs get wet (crackles, falling SpO₂) or if there is no longer any response.',
          'If a vasopressor is still needed after several hours: I.V Hydrocortisone 50 mg 6 hrly.',
          'Keep RBS 7.8–10 mmol/L (140–180 mg/dL). Treat if above 10, and avoid hypoglycaemia.',
          'Prevent complications: subcut Clexane (enoxaparin) for DVT, I.V Omeprazole for stress ulcer, and early NG feeding if the gut is working.',
          'Review the antibiotics at 48–72 hrs against cultures and the clinical response. Narrow the antibiotics or stop them when the cause is clear.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Children with sepsis need the paediatric protocol (weight-based fluid boluses and different antibiotics). Do not use the adult doses above.',
          'Gentamicin and other nephrotoxic drugs: avoid or adjust in AKI.',
          'Pregnant or postpartum women: involve the obstetrician at once. Retained products and puerperal sepsis need source control.',
          'Refer to ICU early if on a vasopressor, lactate > 4 mmol/L, GCS falling, or if there is no response in 6 hrs.',
        ],
      },
    ],
  },
  {
    id: 'status-epilepticus',
    title: 'Status Epilepticus',
    heading: 'Protocol for managing Status Epilepticus',
    short: 'Benzodiazepine first, then phenytoin or valproate',
    category: 'Neurological',
    color: '#4f46e5',
    by: [],
    source: 'Based on international (NCS / AES / ILAE) guidelines for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Definition',
        items: [
          'A seizure lasting more than 5 minutes, or two or more seizures without full recovery in between. Treat; do not wait for it to stop on its own.',
        ],
      },
      {
        style: 'numbered',
        title: 'First 5 minutes: stabilise',
        items: [
          'Note the time the seizure started. Protect from injury, turn to the side, loosen clothing, and do not put anything in the mouth.',
          'Airway, breathing, circulation. Give oxygen and suction if needed. Put up an IV line.',
          'Check RBS at once. If < 3.9 mmol/L: I.V 50% Dextrose 25–50 ml. Give I.V Thiamine 100 mg first if the patient is alcoholic or malnourished.',
          'Monitor SpO₂, pulse and BP.',
        ],
      },
      {
        style: 'numbered',
        title: 'First line (5–10 minutes): benzodiazepine',
        start: 5,
        items: [
          'I.V Diazepam 10 mg (0.15–0.2 mg/kg, max 10 mg) slowly over 2–5 minutes. Repeat once after 5–10 minutes if the seizure continues.',
          'Or I.V Lorazepam 4 mg (0.1 mg/kg), repeat once after 10 minutes.',
          'No IV access: I.M Midazolam 10 mg (patient over 40 kg) or 5 mg (13–40 kg), or rectal Diazepam 0.5 mg/kg (about 10–20 mg), or buccal Midazolam.',
          'Watch for respiratory depression. Keep bag-valve-mask and oxygen ready.',
        ],
      },
      {
        style: 'numbered',
        title: 'Second line (if still fitting at 10–20 minutes)',
        start: 9,
        items: [
          'I.V Phenytoin 20 mg/kg (max 1.5 g) in NORMAL SALINE ONLY (it precipitates in dextrose), at no more than 50 mg/min, with ECG and BP monitoring.',
          'Or I.V Sodium Valproate 40 mg/kg (max 3 g) over 10 minutes (avoid in pregnancy, and in liver disease).',
          'Or I.V Levetiracetam 60 mg/kg (max 4.5 g) over 10 minutes.',
          'Or I.V Phenobarbital 15 mg/kg at 50–100 mg/min (watch breathing).',
        ],
      },
      {
        style: 'numbered',
        title: 'Third line (refractory, not controlled after 30–40 minutes)',
        start: 13,
        items: [
          'Call the anaesthetist or ICU team. Intubate and ventilate, and start an anaesthetic infusion (Midazolam, Propofol or Thiopentone) with EEG monitoring if possible.',
        ],
      },
      {
        style: 'numbered',
        title: 'Find and treat the cause',
        start: 14,
        items: [
          'Send RBS, EUCr, calcium, magnesium, FBC, malaria test (RDT or film), and a urine pregnancy test. Do CT head or LP if indicated (after checking for raised ICP).',
          'Cerebral malaria, meningitis, hypoglycaemia, stroke or head injury, alcohol or drug withdrawal and poisoning, missed anticonvulsants, eclampsia.',
          'Pregnant or postpartum patient with a fit: treat as eclampsia. Give I.V Magnesium Sulphate (see Emergency Guides: Eclampsia) and call the obstetrician.',
          'Continue regular anticonvulsant after the seizure stops. Keep monitoring GCS, pupils, vitals and RBS.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Children: use the paediatric dose (Diazepam 0.2–0.3 mg/kg I.V or 0.5 mg/kg rectal, max 10 mg). Do not use the adult second-line doses above without a paediatric review.',
          'Do not give more than two doses of a benzodiazepine, and do not combine different benzodiazepines.',
          'Refer to ICU if still fitting after second-line drugs, or if there is respiratory failure or the patient is not waking up.',
        ],
      },
    ],
  },
  {
    id: 'acute-coronary-syndrome',
    title: 'Acute Coronary Syndrome / MI',
    heading: 'Protocol for managing Acute Coronary Syndrome and Myocardial Infarction',
    short: 'ECG in 10 min, aspirin, clopidogrel, reperfusion',
    category: 'Cardiovascular',
    color: '#be123c',
    by: [],
    source: 'Based on AHA / ESC (STEMI and NSTE-ACS) guidelines for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it',
        items: [
          'Central chest pain or pressure for more than 20 minutes, spreading to the arm, jaw or back, with sweating, nausea, breathlessness or collapse.',
          'Diabetic, elderly and female patients often have no chest pain. Think of ACS if they have sudden breathlessness, vomiting, or weakness.',
        ],
      },
      {
        style: 'numbered',
        title: 'First 10 minutes',
        items: [
          'Rest the patient. Do not let them walk. Attach cardiac monitor, SpO₂ and BP. Put up an IV line. Have the defibrillator ready.',
          'Do a 12-lead ECG within 10 minutes and have the doctor read it. STEMI = ST elevation ≥ 1 mm in two contiguous leads (≥ 2 mm in V1–V3), or a new left bundle branch block. Repeat the ECG every 15–30 minutes if the first is normal and the pain continues.',
          'Aspirin 300 mg chewed stat (unless true allergy).',
          'Glyceryl trinitrate 0.4–0.5 mg sublingual, repeated every 5 minutes up to 3 doses, for pain. Do NOT give if SBP < 90 mmHg, if inferior MI with right ventricular involvement is suspected, or after sildenafil/tadalafil in the last 24–48 hrs.',
          'If pain persists: I.V Morphine 2–5 mg slowly, repeated carefully. Watch breathing and BP.',
          'Oxygen only if SpO₂ < 90% or the patient is breathless.',
          'Send troponin (if available), FBC, EUCr, RBS, lipids. Do not wait for the result before treating a STEMI.',
        ],
      },
      {
        style: 'numbered',
        title: 'Antithrombotic and other drugs',
        start: 8,
        items: [
          'Clopidogrel 300 mg loading dose (600 mg if primary PCI is planned; 75 mg if over 75 years and getting a clot-buster).',
          'Subcut Clexane (enoxaparin) 1 mg/kg 12 hrly. Reduce the dose in renal failure.',
          'Atorvastatin 80 mg stat.',
          'Oral beta-blocker within 24 hrs only if no heart failure, shock, bradycardia or heart block. Do not give IV beta-blockers early.',
          'Start an ACE inhibitor within 24 hrs if BP allows and there is no AKI.',
          'Avoid NSAIDs (other than aspirin) and IM injections.',
        ],
      },
      {
        style: 'numbered',
        title: 'STEMI: open the artery (reperfusion)',
        start: 14,
        items: [
          'Primary PCI (angioplasty) within 90–120 minutes of first medical contact is the best treatment. Transfer at once if a PCI centre can be reached in time.',
          'If PCI cannot be done within 120 minutes and the pain started less than 12 hrs ago: give a clot-buster (fibrinolysis) within 30 minutes of arrival.',
          'I.V Streptokinase 1.5 million units in 100 ml normal saline over 60 minutes (do not use it if it was given in the last 12 months or after a recent streptococcal infection). Or Tenecteplase single weight-based I.V bolus, per the pack insert.',
          'Do NOT give fibrinolysis if: previous haemorrhagic stroke or any stroke in the last 3 months, brain tumour, active bleeding, suspected aortic dissection, major surgery or trauma in the last 3 weeks, or BP > 180/110 mmHg that is not controlled.',
          'Watch for reperfusion arrhythmias and bleeding. Expect hypotension during streptokinase, and slow or stop the infusion if SBP falls.',
        ],
      },
      {
        style: 'bullets',
        title: 'Monitoring and complications',
        items: [
          'Continuous ECG. VF or pulseless VT: shock immediately and start CPR. Bradycardia or heart block (especially inferior MI): call the doctor, give Atropine 0.5–1 mg I.V.',
          'Heart failure or pulmonary oedema: sit up, give oxygen, I.V Frusemide, and review the nitrate.',
          'Cardiogenic shock (cold, low BP, low urine): urgent senior and ICU review.',
          'Vitals every 15 minutes at first; pain score; urine output; RBS (keep < 10 mmol/L).',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'NSTEMI and unstable angina (no ST elevation): give aspirin, clopidogrel and Clexane as above, but NO fibrinolysis. Arrange an urgent cardiology review and angiography.',
          'Admit every patient with suspected ACS to a monitored bed. Refer to a cardiac centre early.',
          'Before discharge: aspirin, clopidogrel, statin, beta-blocker and ACE inhibitor. Advise on stopping smoking, diet, exercise and blood pressure and diabetes control.',
        ],
      },
    ],
  },
  {
    id: 'pud-acute-exacerbation',
    title: 'Acute Exacerbation of PUD',
    heading: 'Protocol for managing Acute Exacerbation of Peptic Ulcer Disease',
    short: 'Exclude danger signs, PPI, stop NSAIDs, treat H. pylori',
    category: 'Gastrointestinal',
    color: '#a16207',
    by: [],
    source: 'Based on international guidance for adults (ACG upper GI bleeding and H. pylori guidelines). It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it',
        items: [
          'Burning or gnawing epigastric pain in a known or suspected ulcer patient, with nausea, vomiting, bloating or night pain.',
          'Ask about NSAIDs, aspirin, steroids, anticoagulants, herbal mixtures, alcohol, smoking, missed ulcer drugs and previous ulcer bleeding.',
          { label: 'Danger signs, bleeding:', text: 'vomiting blood or coffee-ground material, black stool, fainting, pallor, fast pulse, low BP.' },
          { label: 'Danger signs, perforation:', text: 'sudden severe pain all over the abdomen, rigid board-like abdomen, patient lies still.' },
          { label: 'Danger signs, obstruction:', text: 'repeated vomiting of old food, upper abdominal distension, weight loss.' },
        ],
      },
      {
        style: 'numbered',
        title: 'Assess',
        items: [
          'Check pulse, BP, respiratory rate, SpO₂, temperature and pain score. Examine the abdomen. Call the doctor at once if there is any danger sign.',
          'Do an ECG in older patients and those with cardiac risk. An inferior MI can present as epigastric pain.',
          'Send FBC/PCV, EUCr, RBS, LFT and serum amylase or lipase. Do a pregnancy test where relevant. Do an erect chest X-ray if perforation is possible.',
        ],
      },
      {
        style: 'numbered',
        title: 'Uncomplicated flare (no danger signs)',
        start: 4,
        items: [
          'STOP all NSAIDs, including I.M Diclofenac and Piroxicam. Review aspirin, steroids and anticoagulants with the doctor; do not stop cardiac aspirin without a medical decision.',
          'If vomiting or unable to take orally: nil by mouth, I.V fluids, and I.V Omeprazole 40 mg 12 hrly.',
          'Once tolerating orally: Cap Omeprazole 20 mg 12 hrly, 30 minutes before meals.',
          'Antacid suspension (e.g. Magnesium trisilicate) 10–20 ml 8 hrly and at bedtime for symptom relief. Space it from other oral drugs.',
          'Nausea or vomiting: I.V Metoclopramide 10 mg 8 hrly, short term.',
          'Pain: Paracetamol (1 g 8 hrly). Do not give NSAIDs.',
          'Reassess pain and vitals 4 hourly. If pain is not settling, review the diagnosis.',
        ],
      },
      {
        style: 'numbered',
        title: 'If bleeding (emergency)',
        start: 11,
        items: [
          'Airway, breathing, circulation. Nil by mouth. Two large I.V lines. Group and crossmatch.',
          'I.V crystalloid in 500 ml boluses and reassess after each.',
          'Transfuse if PCV is below about 21% (Hb < 7 g/dL); use a higher threshold (Hb < 8 g/dL) in heart disease. Do not wait for the PCV if bleeding is massive or the patient is in shock.',
          'I.V Omeprazole 80 mg bolus, then 8 mg/hr infusion for 72 hrs. If no infusion pump: 40–80 mg I.V 12 hrly as prescribed.',
          'Urgent endoscopy within 24 hrs (as soon as resuscitated). Refer if not available. If bleeding recurs, repeat endoscopy; surgery or embolisation if it fails.',
          'Monitor vitals every 15 minutes until stable, urine output hourly, and chart every vomit and melaena stool.',
        ],
      },
      {
        style: 'numbered',
        title: 'If perforation or obstruction',
        start: 17,
        items: [
          { label: 'Perforation:', text: 'nil by mouth, NG tube, I.V fluids, I.V Omeprazole 40 mg 12 hrly, I.V Ceftriaxone 2 g daily plus I.V Metronidazole 500 mg 8 hrly, urinary catheter, and URGENT surgical review.' },
          { label: 'Obstruction:', text: 'nil by mouth, NG tube drainage, I.V Normal Saline with potassium replacement guided by EUCr, I.V Omeprazole, fluid chart, and surgical review.' },
        ],
      },
      {
        style: 'numbered',
        title: 'H. pylori and follow-up',
        start: 19,
        items: [
          'Test for H. pylori (stool antigen, breath test or biopsy). PPIs and antibiotics can give a false negative, so repeat a negative result later.',
          'If positive, preferred regimen for 14 days: PPI twice daily + Bismuth subcitrate 120 mg 6 hrly + Tetracycline 500 mg 6 hrly + Metronidazole 500 mg 8 hrly.',
          'Avoid clarithromycin or levofloxacin regimens unless sensitivity is known. If bismuth or tetracycline is unavailable, the doctor chooses the alternative.',
          'Confirm cure at least 4 weeks after antibiotics, with PPI stopped for 2 weeks.',
          'Continue PPI for 4–8 weeks. Gastric ulcer: repeat endoscopy to confirm healing and exclude cancer.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Tetracycline: do not give in pregnancy, breastfeeding or children. These doses are for adults only.',
          'Advise: no NSAIDs, stop smoking, limit alcohol, take the full course. Warn that bismuth turns stool black, which must be told apart from melaena.',
          'Refer urgently: any danger sign, age over 50 with new symptoms, weight loss, anaemia, difficulty swallowing or a mass.',
        ],
      },
    ],
  },
  {
    id: 'acute-severe-asthma',
    title: 'Acute Severe Asthma',
    heading: 'Protocol for managing Acute Severe Asthma',
    short: 'Oxygen, salbutamol + ipratropium, steroid, magnesium',
    category: 'Respiratory',
    color: '#0369a1',
    by: [],
    source: 'Based on international asthma guidance (GINA, Australian Asthma Handbook) for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise severity',
        items: [
          { label: 'Severe:', text: 'cannot complete a sentence in one breath, respiratory rate ≥ 25/min, pulse ≥ 110/min, using accessory muscles, peak flow 33–50% of best or predicted.' },
          { label: 'Life-threatening:', text: 'silent chest, cyanosis, SpO₂ < 92%, exhaustion, confusion or drowsiness, low BP, slow or irregular pulse, peak flow < 33%. Call the doctor and anaesthetist at once.' },
        ],
      },
      {
        style: 'numbered',
        title: 'Immediate treatment (first hour)',
        items: [
          'Sit the patient up. Do not leave them alone. Give oxygen if SpO₂ < 92%, aiming for 92–96% (88–92% if at risk of CO₂ retention).',
          'Nebulise Salbutamol 5 mg every 20 minutes for the first hour (or 4–10 puffs by inhaler with spacer). Drive the nebuliser with oxygen where possible.',
          'Add nebulised Ipratropium 0.5 mg to the salbutamol every 20 minutes for the first hour, then 4–6 hrly.',
          'Give a steroid within 1 hour: Tab Prednisolone 40–50 mg, or I.V Hydrocortisone 100 mg 6 hrly if unable to swallow.',
          'Poor response or life-threatening: I.V Magnesium Sulphate 2 g in 100 ml normal saline over 20 minutes, once only.',
        ],
      },
      {
        style: 'numbered',
        title: 'Monitor and escalate',
        start: 6,
        items: [
          'Check respiratory rate, pulse, SpO₂, BP and speech every 15 minutes; peak flow before and after treatment.',
          'Do arterial blood gas (if available) and chest X-ray if not improving, or if pneumothorax or pneumonia is suspected.',
          'Call ICU for exhaustion, drowsiness, rising CO₂ or falling SpO₂ despite treatment. Prepare for intubation.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'NO sedatives. A quiet chest or a "normal" CO₂ in a tiring patient is a danger sign, not improvement.',
          'Suspected anaphylaxis: give I.M Adrenaline first (see Emergency Guides: Anaphylaxis).',
          'Before discharge: complete 5–7 days of prednisolone, start or step up inhaled steroid, check inhaler technique, give a review date.',
        ],
      },
    ],
  },
  {
    id: 'trauma-haemorrhagic-shock',
    title: 'Major Trauma and Haemorrhagic Shock',
    heading: 'Protocol for managing Major Trauma and Haemorrhagic Shock',
    short: 'Stop bleeding, <C>ABCDE, TXA within 3 hrs, blood early',
    category: 'Trauma',
    color: '#991b1b',
    by: [],
    source: 'Based on ATLS principles and the European guideline on major bleeding after trauma, for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it',
        items: [
          'Penetrating injury (gunshot, blast, stab), road traffic crash or fall, with fast pulse, cold clammy skin, confusion, weak pulse, low BP or low urine output.',
          'Young fit patients can keep a normal BP until they have lost a lot of blood.',
        ],
      },
      {
        style: 'numbered',
        title: 'Primary survey (<C>ABCDE)',
        items: [
          { label: 'Catastrophic bleeding:', text: 'direct pressure, wound packing, tourniquet for limb bleeding (write the time on it), pelvic binder for suspected pelvic fracture.' },
          { label: 'Airway:', text: 'clear and protect, with the cervical spine immobilised. Intubate if GCS ≤ 8.' },
          { label: 'Breathing:', text: 'high-flow oxygen. Tension pneumothorax: immediate needle decompression then chest tube. Cover open chest wounds with a dressing sealed on 3 sides.' },
          { label: 'Circulation:', text: 'two large I.V or intraosseous lines. Send group and crossmatch, FBC, clotting, EUCr, lactate. Do FAST scan if available.' },
          { label: 'Disability:', text: 'GCS, pupils, RBS.' },
          { label: 'Exposure:', text: 'undress, log-roll, find all wounds (back, axillae, groin), then cover and keep warm.' },
        ],
      },
      {
        style: 'numbered',
        title: 'Resuscitate',
        start: 7,
        items: [
          'I.V Tranexamic acid 1 g over 10 minutes as soon as possible and ONLY within 3 hours of injury, then 1 g over 8 hrs.',
          'Give blood early. In massive bleeding, give red cells and plasma (about 1:1 to 2:1) with platelets, or fresh whole blood. Do not wait for PCV.',
          'Limit crystalloid (250 ml boluses). Until bleeding is controlled, aim for SBP 80–90 mmHg. In head injury aim for MAP ≥ 80 mmHg.',
          'With massive transfusion give I.V Calcium (10 ml of 10% Calcium chloride, or 30 ml of 10% Calcium gluconate) and recheck.',
          'Prevent hypothermia: warm fluids and blankets. Give tetanus prophylaxis and antibiotics for open or penetrating wounds.',
          'Get the surgeon early. Uncontrolled bleeding needs theatre or transfer, not more fluid.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Do not remove impaled objects. Do not pass a urethral catheter if there is blood at the urethral meatus.',
          'Monitor vitals every 15 minutes and urine output hourly. Record times of injury, tourniquet and tranexamic acid.',
          'For head and spine injuries and transfusion steps, see the related Treatment Protocols.',
        ],
      },
    ],
  },
  {
    id: 'burns',
    title: 'Burns',
    heading: 'Protocol for managing Burns',
    short: 'Cool, estimate TBSA, 2 ml/kg/% fluids, urine output',
    category: 'Trauma',
    color: '#ea580c',
    by: [],
    source: 'Based on the American Burn Association resuscitation guideline and ATLS, for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'numbered',
        title: 'First aid and primary survey',
        items: [
          'Stop the burning. Remove clothing and jewellery. Cool the burn with running tap water for 20 minutes (useful up to 3 hrs after injury). No ice, paste or herbs. Keep the patient warm.',
          'Airway, breathing, circulation. Suspect inhalation injury with burns in an enclosed space, singed nasal hair, soot, hoarse voice or stridor: give high-flow oxygen and call the anaesthetist early to intubate.',
          'Look for other injuries. Record the TIME OF BURN and weigh or estimate weight.',
        ],
      },
      {
        style: 'bullets',
        title: 'Estimate burn size (partial and full thickness only)',
        items: [
          { label: 'Rule of 9s:', text: 'head and neck 9%, each arm 9%, each leg 18%, front of trunk 18%, back of trunk 18%, perineum 1%.' },
          'The patient\'s own palm with fingers is about 1% of body surface. Do not count simple redness.',
        ],
      },
      {
        style: 'numbered',
        title: 'Fluids (adults with burns of 20% or more)',
        start: 4,
        items: [
          'Total Ringer\'s lactate in first 24 hrs = 2 ml × weight (kg) × % burn. Give half in the first 8 hrs FROM THE TIME OF BURN, and half over the next 16 hrs.',
          { label: 'Example:', text: '70 kg with 30% burns: 2 × 70 × 30 = 4,200 ml; 2,100 ml by 8 hrs after the burn, then 2,100 ml over 16 hrs.' },
          'Pass a urinary catheter. Adjust the rate hourly to urine output of about 0.5 ml/kg/hr (about 30–50 ml/hr). The formula is only a starting point.',
          'Electrical burns: start at 4 ml/kg/%, aim for urine 1–1.5 ml/kg/hr if urine is dark, and do an ECG.',
        ],
      },
      {
        style: 'numbered',
        title: 'Wound and supportive care',
        start: 8,
        items: [
          'Analgesia: I.V Morphine in small titrated doses. Give Tetanus toxoid.',
          'Clean the wound and apply Silver sulphadiazine or a non-adherent dressing. No routine prophylactic antibiotics.',
          'Check pulses in circumferential burns. Call the surgeon urgently if pulses fade or breathing is restricted (escharotomy).',
          'Start early feeding, and prevent stress ulcer and DVT.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Refer to a burns unit: ≥ 20% burns (≥ 10% in children or elderly), full thickness burns, face, hands, feet, genitals or major joints, inhalation, electrical or chemical burns.',
          'Children need paediatric fluid calculation plus maintenance fluid with glucose. Do not use the adult formula alone.',
        ],
      },
    ],
  },
  {
    id: 'sickle-cell-crisis',
    title: 'Sickle Cell Crisis',
    heading: 'Protocol for managing Sickle Cell Crisis',
    short: 'Analgesia within 30 min, fluids, look for complications',
    category: 'Haematology',
    color: '#9d174d',
    by: [],
    source: 'Based on NICE CG143 and British sickle cell guidance, for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'numbered',
        title: 'First 30 minutes',
        items: [
          'Treat as an emergency. Record pain score, temperature, pulse, BP, respiratory rate and SpO₂.',
          'Give analgesia within 30 minutes. Severe pain: I.V or subcut Morphine 0.1 mg/kg (usually 5–10 mg), repeated carefully. Check what was already taken.',
          'Add Paracetamol 1 g 8 hrly, and an NSAID unless there is kidney disease, ulcer or pregnancy. Do NOT use Pethidine.',
          'Reassess pain every 30 minutes until controlled, and sedation and respiratory rate hourly while on opioids.',
        ],
      },
      {
        style: 'numbered',
        title: 'Supportive care',
        start: 5,
        items: [
          'Oral fluids if able; otherwise I.V fluids, about 3 L in 24 hrs. Chart intake and output and avoid overload.',
          'Give oxygen if SpO₂ is 95% or below.',
          'Send FBC/PCV (compare with steady state), reticulocytes, EUCr, malaria test, group and crossmatch; cultures if febrile; chest X-ray if any chest sign.',
          'Treat malaria and infection promptly. Fever: I.V Ceftriaxone 2 g daily after cultures.',
          'Folic acid 5 mg daily. Laxative with opioids. Subcut Clexane (DVT prophylaxis) unless contraindicated.',
          'Keep warm. Use incentive spirometry.',
        ],
      },
      {
        style: 'bullets',
        title: 'Complications: call the doctor and haematologist at once',
        items: [
          { label: 'Acute chest syndrome:', text: 'chest pain, fever, cough, fast breathing or falling SpO₂. Oxygen, antibiotics (Ceftriaxone plus Azithromycin), careful fluids, likely transfusion, ICU.' },
          { label: 'Stroke:', text: 'any new weakness, speech problem, seizure or altered consciousness. Urgent exchange transfusion.' },
          { label: 'Severe anaemia:', text: 'sudden drop in PCV (aplastic or sequestration crisis, enlarging spleen). Transfuse.' },
          { label: 'Priapism:', text: 'lasting over 2–4 hours is a urological emergency.' },
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Do not transfuse for uncomplicated pain, and avoid raising PCV above about 30%.',
          'Believe the patient\'s report of pain.',
        ],
      },
    ],
  },
  {
    id: 'acute-heart-failure',
    title: 'Acute Heart Failure and Pulmonary Oedema',
    heading: 'Protocol for managing Acute Heart Failure and Pulmonary Oedema',
    short: 'Sit up, oxygen, IV frusemide, nitrate if BP allows',
    category: 'Cardiovascular',
    color: '#1d4ed8',
    by: [],
    source: 'Based on ESC heart failure guidance and the MSF clinical guideline, for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it',
        items: [
          'Severe breathlessness, unable to lie flat, frothy sputum, sweating, fast pulse, lung crackles, raised neck veins or leg swelling.',
        ],
      },
      {
        style: 'numbered',
        title: 'Immediate treatment',
        items: [
          'Sit the patient upright with legs down. Attach monitor. Put up an I.V line. No routine fluids.',
          'Give oxygen if SpO₂ < 90%, aiming for 95% or more (88–92% in COPD). Use CPAP or non-invasive ventilation if available and breathing stays laboured.',
          'I.V Frusemide 40–80 mg. If already on oral frusemide, give at least the usual daily dose I.V. Repeat or increase according to urine output.',
          'If SBP is above 110 mmHg: Glyceryl trinitrate 0.5 mg sublingual every 5 minutes up to 3 doses, or I.V nitrate infusion. Stop if SBP < 90 mmHg.',
          'Find the trigger: do ECG (MI, atrial fibrillation), BP, chest X-ray, EUCr, FBC, RBS, troponin and echo where available.',
        ],
      },
      {
        style: 'numbered',
        title: 'Monitor',
        start: 6,
        items: [
          'Vitals and SpO₂ every 15 minutes until stable. Pass a urinary catheter and chart urine hourly.',
          'Check EUCr and potassium daily. Weigh daily and restrict fluid (about 1.5 L/day).',
          'Once stable, change to oral diuretic and start long-term heart failure drugs as prescribed.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'SBP < 90 mmHg or cold, clammy patient is cardiogenic shock: no nitrates, urgent senior and ICU review.',
          'Do not give NSAIDs. Morphine is not used routinely. Do not start a beta-blocker during acute decompensation.',
          'Severe hypertension: see Hypertensive Emergency. Chest pain or ST changes: see Acute Coronary Syndrome.',
          'In pregnancy or after delivery, involve the obstetrician and cardiologist.',
        ],
      },
    ],
  },
];

export const getTreatmentProtocol = (id) => TREATMENT_PROTOCOLS.find(p => p.id === id);
