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

export const TP_CATEGORIES = ['All', 'Cardiovascular', 'Neurological', 'Neurosurgery', 'Transfusion', 'Endocrine', 'Infectious', 'Gastrointestinal', 'Respiratory', 'Trauma', 'Haematology', 'ENT', 'Psychiatric'];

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
        style: 'numbered',
        title: 'When the pain may not be an ulcer',
        start: 24,
        items: [
          'Epigastric pain can also be an inferior MI, pancreatitis, biliary colic, reflux, gastric cancer or a perforation. Get an ECG, amylase or lipase and an abdominal ultrasound where the picture is not typical.',
          'ALARM features that need endoscopy and senior review, not just a PPI: age 50 or over with new symptoms, unintended weight loss, difficulty or pain on swallowing, persistent vomiting, anaemia, black stool or blood in vomit, an epigastric mass, or a family history of stomach cancer.',
          'Do not label every epigastric pain as an ulcer. If there is no response after 2 weeks of a PPI, review the diagnosis and the drug history.',
        ],
      },
      {
        style: 'numbered',
        title: 'Ulcers that keep coming back or will not heal',
        start: 27,
        items: [
          'Check the usual causes first: hidden NSAID or aspirin use (including herbal mixtures and drugs bought over the counter), missed doses, smoking, alcohol, and H. pylori that was not eradicated.',
          'Retest for H. pylori. If treatment failed once, the doctor chooses a second-line regimen guided by what was used before.',
          'Gastric ulcers must be biopsied and rechecked by endoscopy after 8–12 weeks to exclude cancer.',
          'Multiple or distal (duodenal or jejunal) ulcers, ulcers with diarrhoea or high acid output, or ulcers that persist despite proper treatment: refer to the gastroenterologist to look for Zollinger-Ellison syndrome (fasting gastrin) and other rare causes.',
        ],
      },
      {
        style: 'numbered',
        title: 'Protect the stomach in at-risk patients',
        start: 31,
        items: [
          'If an NSAID or aspirin cannot be stopped (e.g. cardiac aspirin, arthritis): add Omeprazole 20 mg daily for as long as the drug is taken. Use the lowest dose for the shortest time. The doctor may switch to a safer option in high-risk patients.',
          'High risk for ulcers on NSAIDs: age over 60, previous ulcer or bleed, steroids or an anticoagulant taken together, or two NSAIDs at once. Never combine NSAIDs.',
          'ICU stress-ulcer prophylaxis: I.V Omeprazole 40 mg daily for ventilated patients (over 48 hrs), coagulopathy, shock, severe burns or head injury. Stop it when the risk is over.',
        ],
      },
      {
        style: 'bullets',
        title: 'Advice before discharge',
        items: [
          'Take the PPI 30 minutes before meals and finish every course, especially the 14-day H. pylori treatment.',
          'No NSAIDs or aspirin unless the doctor prescribes them with a PPI. Use Paracetamol for pain. Avoid herbal mixtures and unlabelled pain tablets.',
          'Stop smoking and limit alcohol. Eat regular small meals. There is no need for a strict bland diet, but avoid foods that clearly bring on pain.',
          { label: 'Return at once for:', text: 'vomiting blood, black stool, fainting, sudden severe belly pain, repeated vomiting, or weight loss. Review in clinic in 4–8 weeks.' },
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
    "id": "acute-pulmonary-oedema",
    "title": "Acute Heart Failure and Pulmonary Oedema",
    "heading": "Protocol for managing Acute Heart Failure and Pulmonary Oedema",
    "short": "Sit up, oxygen, frusemide, nitrates, find the trigger",
    "category": "Cardiovascular",
    "color": "#0369a1",
    "by": [],
    "source": "Based on ESC / AHA acute heart failure guidelines for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Sudden severe breathlessness, unable to lie flat (orthopnoea), sweating, anxiety, frothy or pink sputum, fast breathing, crackles on both lungs, raised JVP, and low SpO₂.",
          "Common triggers: MI, fast arrhythmia (e.g. AF), uncontrolled hypertension, missed drugs, infection, anaemia, renal failure, too much IV fluid, and peripartum cardiomyopathy."
        ]
      },
      {
        "style": "numbered",
        "title": "Immediate care",
        "items": [
          "Sit the patient upright with the legs hanging down. Reassure. Stay with the patient.",
          "Give oxygen to keep SpO₂ 94–98% (88–92% in COPD). Use CPAP or non-invasive ventilation if available and the patient is still struggling.",
          "Put up an IV line. Attach cardiac monitor, SpO₂ and BP. Do an ECG at once.",
          "Send EUCr, K⁺, FBC, troponin, RBS, and a CXR when stable.",
          "I.V Frusemide 40 mg slowly (if already on oral frusemide, at least the usual daily dose I.V, usually 80 mg or more). Repeat after 30–60 minutes if the urine output is poor.",
          "Pass a urethral catheter and record hourly urine output.",
          "If SBP > 110 mmHg: Glyceryl trinitrate 0.4–0.5 mg sublingual every 5 minutes up to 3 doses, or an I.V nitrate infusion titrated to BP and symptoms. SBP 90–110: only on a doctor's order. SBP < 90 mmHg: do NOT give.",
          "Treat the cause: see ECG for MI (follow the ACS protocol) or a fast arrhythmia; control severe hypertension; stop IV fluids; treat infection."
        ]
      },
      {
        "style": "bullets",
        "title": "Monitoring",
        "items": [
          "SpO₂, respiratory rate, pulse and BP every 15 minutes at first, then hourly.",
          "Urine output hourly, daily weight and fluid balance. Restrict fluids and salt.",
          "K⁺, Na⁺ and creatinine after the diuretic (every 6–12 hrs at first). Replace potassium if low."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Do not give morphine routinely. It can depress breathing and has been linked to worse outcomes.",
          "Do not give routine IV fluids or NSAIDs. Do not start a beta-blocker during acute decompensation.",
          "Hypotension or shock with pulmonary oedema (cardiogenic shock): do not use nitrates or big diuretic doses. Call the senior doctor and ICU for an inotrope (e.g. Dobutamine).",
          "Pregnant or postpartum women: involve the obstetrician and cardiologist (consider peripartum cardiomyopathy).",
          "Intubate and ventilate if exhausted, SpO₂ < 90% despite oxygen or CPAP, or if the patient is drowsy. Refer to ICU early."
        ]
      }
    ]
  },
  {
    "id": "sickle-cell-crisis",
    "title": "Sickle Cell Crisis",
    "heading": "Protocol for managing Sickle Cell Crisis",
    "short": "Pain relief in 30 min, fluids, find the trigger, red flags",
    "category": "Haematology",
    "color": "#9f1239",
    "by": [],
    "source": "Based on NHLBI / British Society for Haematology sickle cell guidelines for adults (children need weight-based doses). It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          {
            "label": "Vaso-occlusive (pain) crisis:",
            "text": "sudden severe pain in the bones, chest, back or abdomen in a known SS or SC patient. Fever is often present."
          },
          {
            "label": "Red flags (treat as emergencies):",
            "text": "chest pain with cough and low SpO₂ (acute chest syndrome), weakness, fits or speech problems (stroke), priapism over 4 hrs, rapidly falling Hb with pallor (aplastic or sequestration crisis), fever ≥ 38.5 °C, and shock."
          }
        ]
      },
      {
        "style": "numbered",
        "title": "Immediate care",
        "items": [
          "Assess pain with a pain score and give analgesia within 30 minutes of arrival. Do not wait for blood results or doubt the patient.",
          "Give oxygen only if SpO₂ < 95%. Put up an IV line.",
          "Send FBC, reticulocyte count, compare Hb with the patient's baseline (usually 6–9 g/dL), malaria test, blood culture if febrile, EUCr, urinalysis, and group and crossmatch. Do a CXR if there are chest signs.",
          "Pain relief, step up quickly: Paracetamol 1 g 6 hrly and, if there is no kidney disease, ulcer or pregnancy, Diclofenac 50 mg 8 hrly. For moderate or severe pain add I.V or IM Morphine 0.1 mg/kg (about 5–10 mg), and repeat carefully (reassess about every 30 minutes) until pain is controlled, only if the patient is alert and breathing well. Avoid Pethidine.",
          "Reassess the pain score, sedation and respiratory rate every 15–30 minutes while on opioids.",
          "Hydrate: encourage oral fluids. If drinking is poor, give I.V fluids at 1–1.5 times maintenance. Do not over-hydrate.",
          "Warm the patient, and treat the cause: infection, dehydration, cold, hypoxia, and malaria.",
          "Test for malaria and treat if positive. Give I.V Ceftriaxone if febrile (fever ≥ 38.5 °C) or an infection is suspected. These patients cannot clear certain bacteria well.",
          "Continue Folic acid 5 mg daily.",
          "Give a laxative with opioids. Give DVT prophylaxis (subcut Clexane) unless contraindicated. Encourage incentive spirometry."
        ]
      },
      {
        "style": "numbered",
        "title": "Complications",
        "items": [
          "ACUTE CHEST SYNDROME: give oxygen, I.V Ceftriaxone plus a macrolide (e.g. Azithromycin), give pain relief carefully (avoid over-sedation), encourage deep breathing, avoid over-hydration, and transfuse if Hb is falling or SpO₂ is low. Call a senior doctor early.",
          "STROKE or neurological signs: urgent senior review and CT. Exchange or simple transfusion is needed.",
          "PRIAPISM (> 4 hrs): give analgesia and fluids, and call the surgeon or urologist urgently.",
          "APLASTIC CRISIS or SEQUESTRATION: transfuse. Splenic sequestration can cause shock, so give fluids and blood urgently."
        ]
      },
      {
        "style": "notes",
        "title": "NB (Transfusion)",
        "items": [
          "Simple transfusion if Hb < 5 g/dL or has dropped by 2 g/dL or more from baseline with symptoms. Do not raise Hb above 10 g/dL (thick blood can cause more sickling).",
          "Use matched blood (Rhesus and Kell) when available. Watch for delayed transfusion reactions."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Children: use weight-based doses. Fever in a child with sickle cell disease is an emergency.",
          "Pregnant patients: manage with the obstetrician.",
          "Refer if pain is not controlled in 4–6 hrs, or if any red flag is present. Review the plan for hydroxyurea, vaccines and penicillin prophylaxis at follow-up."
        ]
      }
    ]
  },
  {
    id: 'sickle-cell-routine-care',
    title: 'Sickle Cell Disease: Routine Care',
    heading: 'Protocol for the routine (steady-state) care of Sickle Cell Disease',
    short: 'Hydroxyurea, folic acid, penicillin, vaccines, malaria prophylaxis, screening',
    category: 'Haematology',
    color: '#be123c',
    by: [],
    source: 'Based on NHLBI (2014) and British Society for Haematology sickle cell guidance, adapted for Nigeria. It was NOT transcribed from a 68 NARH protocol sheet. Doses are for adults unless stated; children need weight-based doses. Have the consultant sign off before it is treated as a facility protocol. For an acute painful crisis, use the Sickle Cell Crisis protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Know the patient',
        items: [
          { label: 'Genotype:', text: 'HbSS (sickle cell anaemia) is the most severe. HbSC and HbS-beta thalassaemia are usually milder. Confirm with Hb electrophoresis and record it in the folder.' },
          { label: 'Baseline Hb:', text: 'record the usual Hb (HbSS is often 6–9 g/dL) and the usual SpO₂. Every acute illness is judged against these.' },
          { label: 'Review schedule:', text: 'infants and children every 3 months in the first years, then every 6 months. Adults at least every 6–12 months, more often if on hydroxyurea or after a complication.' },
        ],
      },
      {
        style: 'numbered',
        title: 'Daily medicines',
        items: [
          'Folic acid 5 mg once daily for life (children 1–5 mg daily by age).',
          'Penicillin V prophylaxis for children from 2–3 months until age 5: 125 mg twice daily up to age 3, then 250 mg twice daily. Use Erythromycin if allergic.',
          'Malaria prophylaxis for life in Nigeria, because malaria is a common trigger of crisis and severe anaemia. Use a locally recommended regimen (e.g. Proguanil daily, dose by age and weight, or the regimen the haematologist prefers). Do not skip it. Treat any fever as malaria until a test says otherwise.',
          'HYDROXYUREA (the main disease-modifying drug). Offer to all children from 9 months and adults with HbSS or HbS-beta⁰ thalassaemia, and to others with frequent crises, acute chest syndrome, stroke or severe anaemia. Start at 15 mg/kg/day in adults (20 mg/kg/day in children) as a single daily dose, and increase by 5 mg/kg/day every 8–12 weeks to the maximum tolerated dose, up to 35 mg/kg/day.',
          'Monitor hydroxyurea: FBC with reticulocytes every 4 weeks while adjusting the dose, then every 2–3 months. HOLD and recheck in 1 week if neutrophils < 2.0 × 10⁹/L, platelets < 80 × 10⁹/L, or Hb < 4.5 g/dL. Restart at a lower dose once recovered. A rising HbF and MCV shows that it is working.',
          'Hydroxyurea safety: it must NOT be used in pregnancy or when trying to conceive (stop it for at least 3 months before conception, for men and women). Advise reliable contraception. Teach the patient to take it every day and to keep up the clinic visits.',
        ],
      },
      {
        style: 'numbered',
        title: 'Vaccines',
        start: 7,
        items: [
          'Pneumococcal: PCV13 series, then PPSV23 from age 2 with a booster 5 years later. These patients have no working spleen.',
          'Meningococcal (ACWY, and B where available), Haemophilus influenzae type b (Hib), and Hepatitis B if not immune.',
          'Yearly influenza vaccine from 6 months. Keep the routine childhood schedule (including measles, rotavirus and typhoid where offered) up to date.',
        ],
      },
      {
        style: 'numbered',
        title: 'Screening and monitoring',
        start: 10,
        items: [
          'Stroke: transcranial Doppler (TCD) once a year for children with HbSS from age 2 to 16, where available. A raised velocity needs regular transfusion, so refer to the haematologist.',
          'Eyes: dilated eye exam yearly from age 10 for retinopathy.',
          'Kidneys: urine albumin and creatinine yearly from age 10 and BP at every visit. Start an ACE inhibitor (e.g. Lisinopril) if there is persistent albuminuria, as the doctor orders.',
          'Lungs and heart: ask about snoring, breathlessness and exercise tolerance. Refer for echocardiography if SpO₂ is persistently low or there are symptoms of pulmonary hypertension.',
          'Hips and joints: ask about hip or shoulder pain that is persistent (avascular necrosis). Refer for X-ray or MRI and orthopaedic review.',
          'Iron: check serum ferritin yearly in patients on regular transfusion. Treat iron overload with a chelator under haematology care. Do not give iron tablets unless iron deficiency is proven.',
          'Growth and puberty in children, school performance, mood and sleep. Refer for support if the patient is struggling.',
        ],
      },
      {
        style: 'numbered',
        title: 'Prevent crises: advice for the patient and family',
        start: 17,
        items: [
          'Drink plenty of fluids every day (adults about 3 litres, more in hot weather, exercise or illness). Avoid dehydration, extreme cold, high altitude and over-exertion.',
          'Treat any fever of 38.5 °C or above, chest pain, severe pain that tablets do not control, weakness of an arm or leg, difficulty speaking, a painful erection lasting over 4 hrs, a swollen painful belly, or sudden paleness as an emergency. Go to the hospital at once.',
          'Start Paracetamol and fluids at home for mild pain, and go to the hospital if it is not controlled in a few hours. Keep a card with the genotype, usual Hb, medicines and the doctor\'s number.',
          'Avoid alcohol and smoking. Eat a good diet. Avoid infections: wash hands, use treated bed nets, and keep vaccines up to date.',
          'Genetic counselling: offer genotype testing for partners before marriage and for the family. Two carriers (AS) can have a child with sickle cell disease.',
        ],
      },
      {
        style: 'numbered',
        title: 'Special situations',
        start: 22,
        items: [
          'PREGNANCY: high risk. Refer to the obstetrician and haematologist from the first visit. Stop Hydroxyurea and any ACE inhibitor, continue Folic acid 5 mg daily and malaria prophylaxis, and give low-dose Aspirin 75 mg daily from 12 weeks if the doctor advises. Expect more frequent crises. Plan delivery in a facility with blood available.',
          'SURGERY or general anaesthesia: tell the anaesthetist. Admit early, hydrate (do not starve for long), keep the patient warm, give oxygen, treat pain well, and transfuse to an Hb of about 10 g/dL beforehand if the doctor orders. Mobilise early and give incentive spirometry.',
          'LEG ULCERS: keep clean and dressed, elevate the leg, treat infection, and refer for wound care.',
          'BLOOD TRANSFUSION: give only when needed (see the Sickle Cell Crisis protocol). Use matched blood (Rhesus and Kell) where available and record any reaction.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Children with sickle cell disease and fever of 38.5 °C or above need urgent review and antibiotics. Their risk of sepsis is high.',
          'Splenic sequestration in a child (sudden big spleen, paleness, weakness) is an emergency. Alert the senior doctor and prepare blood.',
          'Doses here are adult doses unless stated. Children need weight-based doses from the paediatrician or haematologist.',
          'Avoid pethidine for repeated pain (seizure risk). Use the Sickle Cell Crisis protocol for pain management.',
        ],
      },
    ],
  },
  {
    id: 'upper-gi-bleed',
    title: 'Upper GI Bleed',
    heading: 'Protocol for managing Upper Gastrointestinal Bleeding',
    short: 'Resuscitate, PPI, blood, varices, early endoscopy',
    category: 'Gastrointestinal',
    color: '#b45309',
    by: [],
    source: 'Based on NICE / ACG / Baveno VII guidelines for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it',
        items: [
          'Vomiting blood (haematemesis), black tarry stool (melaena), pallor, fast pulse, low BP, dizziness or collapse.',
          { label: 'Think of varices:', text: 'known liver disease, ascites, jaundice, splenomegaly or heavy alcohol use. Bleeding can be torrential.' },
        ],
      },
      {
        style: 'numbered',
        title: 'Resuscitation',
        items: [
          'Airway, breathing, circulation. Keep the patient nil by mouth. Turn to the side if vomiting. Give oxygen.',
          'Put up two large IV lines (14–16 G). Send FBC, EUCr (urea is often high), clotting (INR), LFT, RBS, and urgent group and crossmatch (4 units).',
          'Give I.V crystalloid 250–500 ml boluses to restore the BP, and reassess. Avoid too much fluid, especially in suspected varices.',
          'Blood transfusion: transfuse if Hb < 7 g/dL (< 8 g/dL if heart disease). Aim for Hb 7–9 g/dL. In shock or massive bleeding, give blood at once, whatever the Hb.',
          'Pass a urethral catheter and keep a strict fluid chart.',
          'Correct clotting: I.V Vitamin K 10 mg slowly if INR is high (liver disease or warfarin). Give fresh frozen plasma or platelets (if < 50 × 10⁹/L) for severe bleeding.',
          'Stop NSAIDs, steroids and anticoagulants (and review aspirin with the doctor).',
        ],
      },
      {
        style: 'numbered',
        title: 'Drug treatment',
        start: 8,
        items: [
          'I.V PPI: Omeprazole 80 mg (or 40 mg 12 hrly) while awaiting endoscopy.',
          'If varices are suspected (give before endoscopy): I.V Terlipressin 2 mg 4–6 hrly (avoid in ischaemic heart disease), or I.V Octreotide 50 mcg bolus then 50 mcg/hr if available.',
          'Also give I.V Ceftriaxone 1 g daily (for up to 7 days) to prevent infection in cirrhotic patients with bleeding.',
          'Lactulose 30 ml 8 hrly if there is liver failure or confusion, to prevent encephalopathy.',
          'Urgent endoscopy within 24 hrs (within 12 hrs if varices are suspected, after resuscitation). Banding for varices, and clips or injection for ulcer bleeding.',
          'Uncontrolled variceal bleeding: a Sengstaken-Blakemore tube can be used as a temporary measure by a trained doctor. Refer for surgery or TIPS.',
        ],
      },
      {
        style: 'bullets',
        title: 'Monitoring',
        items: [
          'Pulse and BP every 15 minutes until stable, then hourly.',
          'Urine output hourly. Hb every 6 hrs for the first 24 hrs, then daily.',
          'Watch for re-bleeding: fresh haematemesis, melaena, rising pulse, falling BP or falling Hb.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'After an ulcer bleed: test for H. pylori and treat if positive. Continue the PPI orally for 8 weeks or longer.',
          'In cirrhosis, do not over-transfuse, because a high portal pressure can restart bleeding. Give lactulose and avoid sedatives.',
          'Refer to a surgeon or higher centre if bleeding is not controlled by endoscopy, or the patient is in refractory shock.',
        ],
      },
    ],
  },
  {
    "id": "uncomplicated-malaria",
    "title": "Uncomplicated Malaria",
    "heading": "Protocol for managing Uncomplicated Malaria",
    "short": "Confirm with RDT, then 3-day ACT",
    "category": "Infectious",
    "color": "#15803d",
    "by": [],
    "source": "Based on the Nigeria National Malaria Elimination Programme (NMEP) and WHO guidelines. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Fever (or history of fever), headache, chills, body pains, weakness, vomiting or loss of appetite, WITHOUT any danger sign.",
          {
            "label": "Danger signs (this is severe malaria, use the Cerebral Malaria / severe malaria protocol):",
            "text": "unable to drink or keep fluids or drugs down, repeated vomiting, convulsions, drowsiness or coma, severe pallor, jaundice, dark urine, fast or difficult breathing, shock, bleeding, or low urine output."
          }
        ]
      },
      {
        "style": "numbered",
        "title": "Diagnose and treat",
        "items": [
          "Confirm the diagnosis with a malaria RDT or microscopy BEFORE treating. Do not treat fever alone as malaria if the test is negative. Look for another cause.",
          "FIRST-LINE ACT (3 days): Artemether-Lumefantrine (AL) or Artesunate-Amodiaquine (AS-AQ). Dihydroartemisinin-Piperaquine (DHA-PQP) is an alternative.",
          "Artemether-Lumefantrine 20/120 mg tablets, twice daily for 3 days (6 doses): 5–14 kg: 1 tablet; 15–24 kg: 2 tablets; 25–34 kg: 3 tablets; 35 kg and above (adults): 4 tablets. Give the second dose 8 hours after the first, then 12 hourly. Take with milk or a fatty meal.",
          "Artesunate-Amodiaquine once daily for 3 days, by age or weight: 2–11 months (4.5–8 kg): 25/67.5 mg, 1 tablet; 1–5 years (9–17 kg): 50/135 mg, 1 tablet; 6–13 years (18–35 kg): 100/270 mg, 1 tablet; 14 years and above (36 kg and over): 100/270 mg, 2 tablets.",
          "Give the first dose in the clinic and watch the patient. If the patient vomits within 30 minutes, repeat the full dose; if between 30 and 60 minutes, repeat half.",
          "Fever: Paracetamol (PCM) 15 mg/kg (adults 1 g) 6 hrly. Give oral fluids. Tepid sponging for high fever.",
          "Do not give oral artemisinin alone (monotherapy)."
        ]
      },
      {
        "style": "numbered",
        "title": "Special groups",
        "items": [
          "Pregnancy, first trimester: Artemether-Lumefantrine (WHO recommendation since 2022). Check national policy and involve the obstetrician.",
          "Pregnancy, second and third trimesters: ACT (AL or AS-AQ) as above.",
          "Infants under 5 kg: seek senior review. Give weight-based dosing under a doctor.",
          "HIV patients on Efavirenz or Zidovudine: avoid AS-AQ. Use AL or DHA-PQP."
        ],
        "start": 8
      },
      {
        "style": "bullets",
        "title": "Follow-up",
        "items": [
          "Review if still unwell on day 3 or if the fever returns within 28 days. Repeat the test. If positive, treat with a different ACT.",
          "Return at once if danger signs appear. Refer to a hospital for severe malaria.",
          "Counsel on finishing the course, sleeping under a long-lasting insecticide net (LLIN), and removing stagnant water."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Pregnant women: give IPTp with Sulphadoxine-Pyrimethamine (SP) from the second trimester, at each ANC visit, at least a month apart.",
          "Malaria and typhoid often coexist in Nigeria. If fever continues with a negative malaria test, think of typhoid and other causes."
        ]
      }
    ]
  },
  {
    "id": "typhoid-fever",
    "title": "Typhoid Fever",
    "heading": "Protocol for managing Typhoid (Enteric) Fever",
    "short": "Blood culture, then ceftriaxone, azithromycin or cefixime",
    "category": "Infectious",
    "color": "#a16207",
    "by": [],
    "source": "Based on WHO and international guidelines. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Fever rising step by step over several days, headache, abdominal pain, constipation or diarrhoea, loss of appetite, a slow pulse for the fever, coated tongue, and splenomegaly. Rose spots are uncommon.",
          "Dangerous complications appear in week 2–3: intestinal bleeding and perforation, shock, confusion or coma, and myocarditis."
        ]
      },
      {
        "style": "numbered",
        "title": "Diagnose",
        "items": [
          "Send blood culture BEFORE antibiotics if possible (the best test). Widal test is unreliable, and a single positive result should not be used alone to diagnose.",
          "Send FBC, EUCr, LFT, malaria test, RBS and urinalysis. Do an abdominal X-ray (erect) or ultrasound if there is severe abdominal pain."
        ]
      },
      {
        "style": "numbered",
        "title": "Treat",
        "items": [
          "Uncomplicated (can take oral drugs): Azithromycin 1 g on day 1, then 500 mg daily for 6 more days. Or Cefixime 200 mg 12 hrly for 10–14 days. Or Ciprofloxacin 500 mg 12 hrly for 7–10 days (only if the isolate is sensitive, because resistance is common).",
          "Severe or complicated (vomiting, confusion, shock, bleeding, suspected perforation): I.V Ceftriaxone 2 g daily (12 hrly in very severe cases as prescribed) for 10–14 days. Oral Azithromycin may complete the course once fever is falling and the patient can eat. Add I.V Metronidazole 500 mg 8 hrly if there is perforation.",
          "Children: Azithromycin 10–20 mg/kg (max 1 g) daily for 7 days. Or Ceftriaxone 75 mg/kg (max 2 g) I.V daily for 10–14 days.",
          "Severe typhoid with shock or encephalopathy: ask the senior doctor about I.V Dexamethasone 1 mg/kg then 0.25 mg/kg 6 hrly for 48 hrs (8 doses), started with the antibiotic.",
          "Perforation or major bleeding: urgent surgical review, resuscitate, and transfuse as needed.",
          "Support: oral or I.V fluids, Paracetamol for fever, soft diet. Monitor temperature, pulse, BP and abdomen daily."
        ],
        "start": 3
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Fever usually takes 3–5 days to settle on treatment. Do not change the antibiotic too early.",
          "Relapse can happen 1–3 weeks after stopping. Carriers should be traced, and food handlers should not work until cleared.",
          "Prevention: safe water, handwashing, food hygiene, and typhoid conjugate vaccine."
        ]
      }
    ]
  },
  {
    "id": "lassa-fever",
    "title": "Lassa Fever",
    "heading": "Protocol for managing Lassa Fever",
    "short": "Isolate, PPE, early IV ribavirin, notify NCDC",
    "category": "Infectious",
    "color": "#7f1d1d",
    "by": [],
    "source": "Based on Nigeria Centre for Disease Control (NCDC) and WHO Lassa fever guidance. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Suspect it",
        "items": [
          "Fever with malaise, headache, sore throat, cough, retrosternal or abdominal pain, vomiting, diarrhoea, facial swelling, bleeding (late), or unexplained deafness, especially in the dry season.",
          {
            "label": "Risk:",
            "text": "contact with rats or food contaminated by rat urine or droppings, contact with a Lassa patient, or a recent hospital stay. Also suspect it when fever does not respond to malaria and typhoid treatment, or in a pregnant woman with fever and bleeding."
          }
        ]
      },
      {
        "style": "numbered",
        "title": "Protect staff first",
        "items": [
          "Isolate the patient in a single room. Use standard precautions for EVERY patient. For a suspected case wear gown, double gloves, face shield or goggles, and a mask (N95 if possible). Use a dedicated stethoscope and BP cuff.",
          "Notify the state epidemiologist and NCDC immediately. Send samples for PCR through the designated laboratory. Handle blood and body fluids as dangerous. Never recap needles.",
          "Avoid unnecessary IM injections and invasive procedures. Dispose of waste safely."
        ]
      },
      {
        "style": "numbered",
        "title": "Treat",
        "items": [
          "Do not wait for the result if suspicion is high. Early ribavirin works best (within 6 days of fever).",
          "I.V Ribavirin: loading dose 30 mg/kg (max 2 g), then 16 mg/kg (max 1 g) 6 hrly for 4 days, then 8 mg/kg (max 500 mg) 8 hrly for 6 days. Oral ribavirin can be used where IV is not available, per the NCDC national guideline.",
          "Ribavirin is used in pregnancy because the risk of untreated Lassa fever is higher than the risk of the drug. Counsel the patient and use it with the doctor.",
          "Give oral rehydration or I.V fluids carefully. Correct electrolytes. Monitor urine output. Fluid overload is a risk.",
          "Treat malaria and give broad-spectrum antibiotics for possible co-infection and sepsis while awaiting the result.",
          "Give blood or platelets for bleeding. Watch for shock, pulmonary oedema, seizures and kidney failure. Pregnant women need obstetric care in isolation.",
          "Check hearing after recovery (deafness is common)."
        ],
        "start": 4
      },
      {
        "style": "bullets",
        "title": "Contacts",
        "items": [
          "List all contacts (family, health workers). Monitor temperature twice a day for 21 days and refer at once if fever starts.",
          "Health workers with an exposure should be reported and assessed for prophylaxis."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Safe burial: handle the body with PPE and follow NCDC guidance.",
          "Prevention: store food in rat-proof containers, keep the home clean, avoid eating rats, and use rat traps."
        ]
      }
    ]
  },
  {
    "id": "cholera",
    "title": "Cholera and Severe Dehydration",
    "heading": "Protocol for managing Cholera and Acute Watery Diarrhoea",
    "short": "Assess dehydration, ORS or IV Ringer lactate, notify",
    "category": "Infectious",
    "color": "#0e7490",
    "by": [],
    "source": "Based on WHO and Global Task Force on Cholera Control guidance. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Sudden profuse watery diarrhoea (rice-water stools) with vomiting. Severe dehydration can develop in a few hours: sunken eyes, very dry mouth, skin pinch goes back very slowly, weak pulse, low BP, drowsiness.",
          "Cholera is a notifiable disease. Notify the state epidemiologist and NCDC at once for any suspected case."
        ]
      },
      {
        "style": "numbered",
        "title": "Rehydrate (the key treatment)",
        "items": [
          "NO dehydration (Plan A): give ORS after each loose stool. Under 2 years: 50–100 ml; 2–9 years: 100–200 ml; 10 years and above: as much as wanted. Continue feeding.",
          "SOME dehydration (Plan B): ORS 75 ml/kg over 4 hours. Reassess every hour. Then change to Plan A.",
          "SEVERE dehydration (Plan C): I.V Ringer lactate (or 0.9% Normal Saline). Adults and children over 1 year: 30 ml/kg as fast as possible (within 30 minutes), repeat once if the pulse is still weak or the patient still lethargic; then 70 ml/kg over 2.5–3 hours. Infants: 30 ml/kg in 1 hour, then 70 ml/kg over 5 hours. Reassess the pulse and hydration hourly. Give ORS as soon as the patient can drink.",
          "Keep replacing the ongoing losses with ORS (or I.V fluid if vomiting). Weigh the patient and chart stool and urine volumes.",
          "Check RBS in children. Give 10% Dextrose if low."
        ]
      },
      {
        "style": "numbered",
        "title": "Antibiotics and zinc",
        "items": [
          "Give an antibiotic for severe dehydration, heavy ongoing purging, pregnancy or serious co-illness, guided by local sensitivity: Doxycycline 300 mg single dose (adults, not in pregnancy), or Azithromycin 1 g single dose (adults and pregnant women), or Azithromycin 20 mg/kg single dose (children, max 1 g).",
          "Children: Zinc 10 mg daily (under 6 months) or 20 mg daily (6 months and over) for 10–14 days."
        ],
        "start": 6
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Isolate in a cholera treatment centre. Disinfect stools, vomit and soiled linen with chlorine solution. Use gloves and handwashing with soap.",
          "Refer the patient if shock does not improve after fluids, or if there is kidney failure or an altered level of consciousness.",
          "Prevention: safe water, handwashing, proper sanitation, and the oral cholera vaccine in outbreaks."
        ]
      }
    ]
  },
  {
    "id": "bacterial-meningitis",
    "title": "Bacterial Meningitis (CSM)",
    "heading": "Protocol for managing Bacterial Meningitis (Cerebrospinal Meningitis)",
    "short": "Ceftriaxone at once, dexamethasone, notify, contacts",
    "category": "Infectious",
    "color": "#5b21b6",
    "by": [],
    "source": "Based on WHO meningitis belt and international guidelines. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Sudden fever, severe headache, neck stiffness, vomiting, photophobia, confusion, fits or coma. A purple non-blanching rash points to meningococcus.",
          "Infants: fever, poor feeding, irritability, high-pitched cry, bulging fontanelle. Neck stiffness may be absent.",
          "Meningitis belt (northern Nigeria), dry season: think of CSM in any febrile patient with these signs. Notify the state epidemiologist at once."
        ]
      },
      {
        "style": "numbered",
        "title": "Treat without delay",
        "items": [
          "Airway, breathing, circulation. Put up an IV line and check RBS. Check for malaria with an RDT, because cerebral malaria can look the same.",
          "Take blood culture, then give antibiotics at once. Do not delay them for a lumbar puncture or CT.",
          "Adults: I.V Ceftriaxone 2 g 12 hrly (outside epidemics: stop at 7 days if no organism is found and the patient has been well for 48 hrs; pneumococcus usually 10–14 days). Add I.V Ampicillin 2 g 4 hrly if over 60 years, pregnant or immunocompromised.",
          "Children over 1 month: I.V Ceftriaxone 50 mg/kg 12 hrly (max 4 g per day) for 7–10 days. Under 1 month: refer to a paediatrician. They need Ampicillin plus Cefotaxime or Gentamicin.",
          "EPIDEMIC: Ceftriaxone for 5 days for meningococcus, 10 days for pneumococcus (children 100 mg/kg daily, max 4 g, per national outbreak guidance).",
          "Dexamethasone 10 mg I.V 6 hrly for up to 4 days (children 0.15 mg/kg 6 hrly), just before or with the first antibiotic dose. Stop if the organism is not pneumococcus or H. influenzae. DO NOT give steroids in a meningococcal epidemic.",
          "Do a lumbar puncture if there are no signs of raised intracranial pressure (no coma, no fits, no focal deficit, no papilloedema). Send CSF for cell count, protein, glucose, Gram stain and culture.",
          "Support: Paracetamol for fever, careful fluids, and treat seizures (see Status Epilepticus). Monitor GCS, vitals and RBS hourly at first."
        ]
      },
      {
        "style": "bullets",
        "title": "Contacts and prevention",
        "items": [
          "Droplet isolation for the first 24 hours of antibiotics.",
          "Close contacts of meningococcal disease: Ciprofloxacin 500 mg single dose (adults); Ceftriaxone 250 mg I.M single dose (125 mg if under 12 years). Give as soon as possible.",
          "Vaccinate contacts and high-risk groups during an outbreak."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Check hearing before discharge. Deafness and neurological sequelae are common.",
          "Refer to a higher centre if GCS is falling, there are repeated fits, or shock."
        ]
      }
    ]
  },
  {
    "id": "measles",
    "title": "Measles",
    "heading": "Protocol for managing Measles",
    "short": "Vitamin A, treat complications, isolate, notify",
    "category": "Infectious",
    "color": "#be185d",
    "by": [],
    "source": "Based on WHO and Nigeria national measles guidance. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Fever, cough, runny nose and red eyes, then a red blotchy rash starting on the face and spreading down the body, 3–5 days after the fever. Koplik spots (white spots inside the cheeks) may be seen early.",
          "Measles is a notifiable disease. Notify the state epidemiologist and give the details of any suspected case."
        ]
      },
      {
        "style": "numbered",
        "title": "Treat",
        "items": [
          "Isolate until 4 days after the rash starts. Keep children away from school and from other unvaccinated children.",
          "VITAMIN A, give on day 1 and day 2: age under 6 months: 50,000 IU; 6–11 months: 100,000 IU; 12 months and over: 200,000 IU. Give a third dose 2–4 weeks later if there are eye signs.",
          "Paracetamol for fever (15 mg/kg 6 hrly). Encourage fluids and breastfeeding. Continue feeding.",
          "Treat complications: pneumonia (Amoxicillin 40–50 mg/kg/day, divided 12 hrly for 5 days); ear infection; diarrhoea (ORS and Zinc); mouth sores (gentian violet or chlorhexidine mouthwash); eye infection or corneal ulcer (Tetracycline eye ointment 1% and refer); croup or encephalitis (admit).",
          "Check nutrition. Treat malnutrition and give a catch-up diet."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Admit if there is severe pneumonia, dehydration, convulsions, or severe malnutrition.",
          "Contacts: vaccinate susceptible contacts (over 6 months) within 72 hours of exposure.",
          "Prevention: two doses of measles vaccine at 9 and 15 months."
        ]
      }
    ]
  },
  {
    "id": "yellow-fever",
    "title": "Yellow Fever",
    "heading": "Protocol for managing Yellow Fever",
    "short": "Supportive care, avoid aspirin, notify, vaccinate",
    "category": "Infectious",
    "color": "#ca8a04",
    "by": [],
    "source": "Based on WHO and NCDC yellow fever guidance. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Sudden fever, headache, muscle and back pain, nausea and vomiting. After a brief improvement, some patients develop jaundice, bleeding (gums, vomit, stools), abdominal pain, oliguria and shock.",
          "Think of it in an unvaccinated person with fever and jaundice. Notify the state epidemiologist and NCDC immediately for any suspected case. Take blood for PCR and IgM."
        ]
      },
      {
        "style": "numbered",
        "title": "Treat (supportive, there is no specific antiviral)",
        "items": [
          "Admit and nurse under a mosquito net during the first 5 days of illness so the patient does not infect mosquitoes. Use standard precautions.",
          "Give oral or I.V fluids to correct dehydration, and monitor urine output hourly. Watch for fluid overload.",
          "Fever and pain: Paracetamol only. Avoid Aspirin and NSAIDs because of bleeding risk.",
          "Check RBS regularly and treat hypoglycaemia (I.V 50% Dextrose).",
          "Treat malaria with an RDT-guided ACT, and give antibiotics if there is suspected bacterial infection. Malaria is a common co-infection.",
          "Severe bleeding: give fresh blood, fresh frozen plasma and I.V Vitamin K 10 mg. Treat shock with careful fluids. Kidney failure may need dialysis.",
          "Monitor vitals, GCS, bleeding, urine output and liver and kidney tests daily."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Vaccinate everyone aged 9 months and over: one dose gives life-long protection. Ring vaccination of the community is done in outbreaks.",
          "Refer severe cases (jaundice with bleeding, shock, or kidney failure) to a higher centre early."
        ]
      }
    ]
  },
  {
    "id": "tuberculosis",
    "title": "Tuberculosis (Drug-susceptible)",
    "heading": "Protocol for managing Tuberculosis",
    "short": "GeneXpert test, HRZE 2 months then HR 4 months, HIV test",
    "category": "Infectious",
    "color": "#334155",
    "by": [],
    "source": "Based on the Nigeria National TB and Leprosy Control Programme (NTBLCP) and WHO. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Suspect it",
        "items": [
          "Cough for 2 weeks or more, fever, night sweats, weight loss, loss of appetite, or coughing blood. Also suspect TB in anyone with HIV, diabetes, malnutrition, or a TB contact.",
          "Extra-pulmonary TB: swollen neck glands, spine pain or deformity, effusions, meningitis, and abdominal TB."
        ]
      },
      {
        "style": "numbered",
        "title": "Diagnose",
        "items": [
          "Send sputum for GeneXpert MTB/RIF first. It tests for TB and for Rifampicin resistance. Send a second sample for smear and culture if the lab can. Do a chest X-ray.",
          "Test every TB patient for HIV. Also check RBS, LFT and EUCr. Record the weight.",
          "Register the patient with the state TB programme and give a treatment card."
        ]
      },
      {
        "style": "numbered",
        "title": "Treat (new patient, adults): 6 months",
        "items": [
          "INTENSIVE PHASE, 2 months: Isoniazid (H), Rifampicin (R), Pyrazinamide (Z) and Ethambutol (E) daily, as a fixed-dose combination (HRZE 75/150/400/275 mg). By weight: 30–37 kg: 2 tablets; 38–54 kg: 3 tablets; 55–70 kg: 4 tablets; over 70 kg: 5 tablets daily.",
          "CONTINUATION PHASE, 4 months: Isoniazid and Rifampicin (HR 75/150 mg) daily. Same tablet numbers by weight.",
          "Give Pyridoxine (Vitamin B6) 10–25 mg daily with Isoniazid to prevent nerve damage.",
          "Take the drugs on an empty stomach, once daily. Use directly observed treatment (DOT) by a treatment supporter or a health worker.",
          "Children: use the paediatric weight-band dispersible fixed-dose tablets per the NTBLCP guideline.",
          "HIV-positive patients: start ART within 2 weeks if CD4 is below 50, and within 2–8 weeks in others. Give Cotrimoxazole prophylaxis. Rifampicin interacts with several ART drugs, so the doctor should adjust the regimen."
        ],
        "start": 4
      },
      {
        "style": "bullets",
        "title": "Monitoring",
        "items": [
          "Sputum smear at the end of month 2, month 5 and month 6. If still positive at month 2, send GeneXpert and refer.",
          "Weigh monthly and adjust doses. Check adherence at every visit.",
          "Stop the drugs and check LFT if there is jaundice, persistent vomiting or severe abdominal pain. Restart under a specialist. Rifampicin turns urine orange. This is normal.",
          "Other side effects: rash (stop and review), numb feet (increase B6), vision changes (stop Ethambutol and refer), joint pain (Pyrazinamide)."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Rifampicin-resistant TB (shown on GeneXpert): refer to a DR-TB treatment centre at once.",
          "Screen household contacts. Give TB preventive therapy to children under 5 years and to people with HIV who have no active TB.",
          "Rifampicin reduces the effect of oral contraceptives. Advise another method. Infection control: cough etiquette, ventilation, masks."
        ]
      }
    ]
  },
  {
    "id": "tetanus",
    "title": "Tetanus",
    "heading": "Protocol for managing Tetanus",
    "short": "Quiet room, TIG, metronidazole, diazepam, airway",
    "category": "Infectious",
    "color": "#475569",
    "by": [],
    "source": "Based on WHO and international guidelines. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Jaw stiffness (trismus, lockjaw), stiff neck, difficulty swallowing, muscle rigidity, and painful spasms triggered by noise, light or touch. A wound, burn, otitis, or an unclean umbilical stump or abortion is the usual source.",
          "Severe cases: spasms that block breathing, sweating, fast and unstable pulse and BP, and fever."
        ]
      },
      {
        "style": "numbered",
        "title": "Treat",
        "items": [
          "Admit to a quiet, dark room with minimal touching and noise. Airway, breathing, circulation. Give oxygen. Be ready to intubate or do a tracheostomy.",
          "Human Tetanus Immunoglobulin (TIG) 500 IU I.M single dose, split between 2 sites (up to 3,000–6,000 IU in some centres). If TIG is not available, use equine antitoxin after a test dose, per the doctor. Give before cleaning the wound.",
          "Clean and debride the wound well (after TIG).",
          "I.V Metronidazole 500 mg 8 hrly for 7–10 days (preferred). Or Benzylpenicillin 2–4 million units I.V 6 hrly.",
          "Control spasms: I.V Diazepam 5–10 mg titrated, then repeat as needed while the respiratory rate is 12/min or more (higher doses in severe cases, with the airway protected). In ICU, Magnesium Sulphate 5 g I.V loading then 1–2 g/hr infusion helps.",
          "Give pain relief. Feed through an NG tube. Keep fluids up. Catheterise, and give DVT prophylaxis (Clexane).",
          "Give tetanus toxoid 0.5 ml I.M (and complete the course), because the disease itself does not give immunity."
        ]
      },
      {
        "style": "bullets",
        "title": "Monitoring",
        "items": [
          "Continuous SpO₂, pulse and BP. Watch for laryngospasm, aspiration, autonomic storms, pneumonia, and pressure sores."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Neonatal tetanus: refer urgently. They need TIG, Metronidazole, Diazepam, NG feeding and respiratory support.",
          "Wound prophylaxis: clean the wound. Fully vaccinated: give toxoid only if the last dose was over 10 years ago (clean minor wound) or over 5 years ago (other wounds). Dirty wound with unknown or fewer than 3 doses: toxoid plus TIG 250 IU I.M (500 IU if the wound is over 24 hrs old) at a different site.",
          "Prevention: Td in pregnancy (as scheduled), clean delivery and cord care."
        ]
      }
    ]
  },
  {
    "id": "schistosomiasis",
    "title": "Schistosomiasis (Bilharzia)",
    "heading": "Protocol for managing Schistosomiasis",
    "short": "Praziquantel 40 mg/kg single dose",
    "category": "Infectious",
    "color": "#0369a1",
    "by": [],
    "source": "Based on WHO schistosomiasis guidelines. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Blood in the urine at the end of passing urine (S. haematobium), painful urination, and lower abdominal pain, after contact with fresh water (pond, stream, river or dam).",
          "S. mansoni: abdominal pain, blood in the stool, and an enlarged liver and spleen. Itchy rash after swimming may occur early (swimmer itch)."
        ]
      },
      {
        "style": "numbered",
        "title": "Diagnose and treat",
        "items": [
          "Do a urine dipstick for blood and send a urine microscopy for eggs (best collected between 10 am and 2 pm). For S. mansoni, send stool microscopy.",
          "Praziquantel 40 mg/kg single oral dose after food, for all species. Repeat after 4–6 weeks if eggs are still present. It can be given in children aged 2 years and over, and in pregnancy and breastfeeding (after the first trimester).",
          "Check Hb, and treat anaemia. Check kidney function.",
          "Refer patients with painful or obstructed urine flow, hydronephrosis, bladder masses, or signs of portal hypertension (variceal bleeding)."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Prevention: avoid fresh-water contact, safe water supply, latrines, and school-based mass treatment with Praziquantel.",
          "Long-term untreated disease can lead to kidney damage, bladder cancer and liver fibrosis."
        ]
      }
    ]
  },
  {
    "id": "onchocerciasis",
    "title": "Onchocerciasis (River Blindness)",
    "heading": "Protocol for managing Onchocerciasis",
    "short": "Ivermectin by height, check for Loa loa, eye care",
    "category": "Infectious",
    "color": "#7c2d12",
    "by": [],
    "source": "Based on WHO onchocerciasis guidance and the Nigeria NTD programme. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Severe itching, skin changes (\"leopard skin\", thickened or wrinkled skin), nodules under the skin, and eye signs: blurred vision, night blindness, and loss of vision.",
          "Seen in people living near fast-flowing rivers (blackfly breeding sites)."
        ]
      },
      {
        "style": "numbered",
        "title": "Diagnose and treat",
        "items": [
          "Diagnose with a skin-snip for microfilariae, nodule examination, or a rapid antibody test. Examine the eyes (slit lamp if available).",
          "Ivermectin 150 microgram/kg single oral dose, once or twice a year for 10–15 years or more. By height: 90–119 cm: 1 tablet (3 mg); 120–140 cm: 2 tablets (6 mg); 141–158 cm: 3 tablets (9 mg); over 158 cm: 4 tablets (12 mg).",
          "Do NOT give Ivermectin to: children under 5 years or under 15 kg, pregnant women, breastfeeding mothers in the first week after delivery, or severely ill patients.",
          "Loa loa co-infection (southern Nigeria and some forest areas): high Loa loa microfilariae can cause serious brain reactions after Ivermectin. Ask about eyeworm and swellings (Calabar), and refer for testing before treating in these areas.",
          "Doxycycline 200 mg daily for 4–6 weeks can kill adult worms. Do not give it in pregnancy or to children under 8 years.",
          "Itching: antihistamine and emollient. Refer all eye cases to an ophthalmologist."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Expect itching, rash, fever and swollen glands in the first days after treatment (Mazzotti reaction). Treat with Paracetamol and antihistamine.",
          "Prevention: community-directed treatment with Ivermectin (CDTI) and vector control."
        ]
      }
    ]
  },
  {
    "id": "lymphatic-filariasis",
    "title": "Lymphatic Filariasis",
    "heading": "Protocol for managing Lymphatic Filariasis (Elephantiasis)",
    "short": "Albendazole + ivermectin, limb and hygiene care",
    "category": "Infectious",
    "color": "#6d28d9",
    "by": [],
    "source": "Based on WHO lymphatic filariasis guidance and the Nigeria NTD programme. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Swollen limb (lymphoedema, elephantiasis), swelling of the scrotum (hydrocele) or breast, and repeated attacks of fever with red, painful skin and swollen glands.",
          "Spread by mosquito bites, mostly at night."
        ]
      },
      {
        "style": "numbered",
        "title": "Diagnose and treat",
        "items": [
          "Do a night-time blood film for microfilariae (10 pm to 2 am), or a rapid antigen test (can be done at any time of day).",
          "Treatment in areas that also have onchocerciasis or Loa loa: Albendazole 400 mg plus Ivermectin 150–200 microgram/kg single dose, given yearly for at least 5 years.",
          "Where DEC is allowed (no onchocerciasis or Loa loa): Diethylcarbamazine (DEC) 6 mg/kg single dose with Albendazole 400 mg.",
          "Acute attacks (red, hot, painful limb with fever): rest, elevate, Paracetamol, and oral antibiotics (e.g. Amoxicillin or Flucloxacillin) for 7 days.",
          "Lymphoedema care: wash the limb daily with soap and water, dry well, treat skin cracks and fungal infections, elevate and exercise the limb, and wear well-fitting shoes.",
          "Hydrocele: refer to a surgeon for repair."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Prevention: yearly mass drug administration, sleeping under a long-lasting insecticidal net, and vector control."
        ]
      }
    ]
  },
  {
    "id": "mpox",
    "title": "Mpox",
    "heading": "Protocol for managing Mpox",
    "short": "Isolate, PPE, notify NCDC, supportive care",
    "category": "Infectious",
    "color": "#9a3412",
    "by": [],
    "source": "Based on WHO and NCDC mpox guidance. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Fever, headache, muscle pain, swollen glands (lymphadenopathy, a key sign), and a rash 1–3 days later. The rash goes through macules, papules, vesicles, pustules and then scabs, with all lesions at the same stage in an area. It starts on the face or genitals and can spread to the palms and soles.",
          "Spread by close contact with an infected person or animal (rodents, monkeys), sex, and shared bedding. Mouth, genital or anal lesions are common."
        ]
      },
      {
        "style": "numbered",
        "title": "Manage",
        "items": [
          "Isolate in a single room. Wear gown, gloves, eye protection and a mask (N95 if possible). Notify the state epidemiologist and NCDC. Take a swab from the lesion (unroof a vesicle) for PCR.",
          "Supportive care is the main treatment: fluids, nutrition, Paracetamol, and pain control. Give gentle skin care and keep lesions clean and dry.",
          "Treat secondary bacterial infection of the skin with antibiotics. Watch for eye involvement (refer to an ophthalmologist), pneumonia, encephalitis, and sepsis.",
          "Tecovirimat is not routinely available and is reserved for severe cases or those at high risk, under a protocol approved by NCDC.",
          "Screen for HIV. People with advanced HIV and pregnant women are at higher risk and need hospital care.",
          "Isolate until all scabs have fallen off and the skin is healed."
        ]
      },
      {
        "style": "bullets",
        "title": "Contacts",
        "items": [
          "List contacts and monitor for 21 days. Offer vaccination (MVA-BN) to high-risk contacts as advised by NCDC."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Refer: severe disease, eye lesions, immunosuppression, young children, and pregnancy."
        ]
      }
    ]
  },
  {
    "id": "diphtheria",
    "title": "Diphtheria",
    "heading": "Protocol for managing Diphtheria",
    "short": "Isolate, antitoxin, azithromycin, airway, notify",
    "category": "Infectious",
    "color": "#1e3a8a",
    "by": [],
    "source": "Based on WHO and NCDC diphtheria guidance. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Recognise it",
        "items": [
          "Sore throat, low fever, and a grey-white membrane on the tonsils or throat that sticks and bleeds if scraped. Bull neck (swollen neck glands), hoarse voice, noisy breathing (stridor) and a foul smell can follow.",
          "The toxin can damage the heart (myocarditis), nerves and kidneys. Unvaccinated children are at highest risk."
        ]
      },
      {
        "style": "numbered",
        "title": "Treat at once",
        "items": [
          "Isolate (droplet and contact). Staff wear mask and gloves. Notify the state epidemiologist and NCDC immediately. Take a throat swab and send for culture and PCR, but do NOT wait for the result to start treatment.",
          "DIPHTHERIA ANTITOXIN (DAT): after a skin or eye sensitivity test, give I.V in 100 ml Normal Saline over 60 minutes. Pharyngeal or laryngeal disease for up to 48 hrs: 20,000–40,000 IU. Nasopharyngeal disease: 40,000–60,000 IU. Extensive disease, bull neck or more than 3 days of illness: 80,000–100,000 IU. Have adrenaline ready.",
          "Antibiotic: Azithromycin 10–12 mg/kg (max 500 mg) once daily for 14 days. Alternative: I.V Benzylpenicillin or Erythromycin for 14 days.",
          "Keep the airway safe. Call the anaesthetist or ENT early for stridor. Be ready for intubation or tracheostomy. Give oxygen.",
          "Strict bed rest for 2–3 weeks. Monitor the ECG, pulse and BP daily for myocarditis. Check for nerve palsy, especially of the palate and breathing.",
          "Diphtheria does not give lasting immunity, so give a full vaccine course after recovery."
        ]
      },
      {
        "style": "bullets",
        "title": "Contacts",
        "items": [
          "Swab and examine all close contacts. Give them Azithromycin prophylaxis, observe for 7 days, and update their vaccination (Td or pentavalent)."
        ]
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Refer early: airway obstruction, myocarditis, severe bull neck, or kidney failure.",
          "Prevention: three doses of pentavalent vaccine in infancy, with boosters."
        ]
      }
    ]
  },
  {
    "id": "rabies-exposure",
    "title": "Rabies: Animal Bite Exposure",
    "heading": "Protocol for managing Animal Bites and Rabies Exposure",
    "short": "Wash 15 min, vaccine, immunoglobulin, tetanus",
    "category": "Infectious",
    "color": "#0f766e",
    "by": [],
    "source": "Based on WHO rabies guidance. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and rates before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.",
    "sections": [
      {
        "style": "bullets",
        "title": "Assess",
        "items": [
          "Dog bites are the main source in Nigeria. Ask: which animal, was it provoked, behaving oddly, vaccinated, and can it be observed for 10 days?",
          "Category I: touching or feeding the animal, or licks on intact skin: no treatment needed.",
          "Category II: nibbling of uncovered skin, minor scratches without bleeding: wound care and vaccine.",
          "Category III: bites or scratches that break the skin, licks on broken skin or mucous membranes, or any bat exposure: wound care, vaccine AND rabies immunoglobulin."
        ]
      },
      {
        "style": "numbered",
        "title": "Immediate care",
        "items": [
          "Wash the wound at once and thoroughly with soap and running water for at least 15 minutes. Then apply povidone iodine or alcohol.",
          "Do not suture the wound. Do not put herbs, pepper or chemicals on it. Delay suturing if possible. If needed, suture loosely after rabies immunoglobulin infiltration.",
          "Give oral Amoxicillin-Clavulanate for 5–7 days for a bite wound. Give tetanus toxoid (and TIG for a deep, dirty wound with unknown immunity)."
        ]
      },
      {
        "style": "numbered",
        "title": "Post-exposure prophylaxis (PEP)",
        "items": [
          "Start the vaccine on the same day. It is never too late while the patient is alive and has no symptoms.",
          "Intramuscular: 1 dose (1 vial) in the deltoid (thigh in infants) on days 0, 3, 7 and once between days 14 and 28. Never the buttock.",
          "Or intradermal (trained staff): 0.1 ml at 2 sites on days 0, 3 and 7.",
          "Previously fully vaccinated: wound care and vaccine on days 0 and 3 only. NO immunoglobulin.",
          "Immunocompromised: seek senior advice; they need a full course and immunoglobulin for category II and III.",
          "Category III: also give Rabies Immunoglobulin (RIG) on day 0, at the wound: human RIG 20 IU/kg, or equine RIG 40 IU/kg. Infiltrate as much as possible around the wounds. Do not inject into a vessel. If delayed, it can be given up to day 7 after the first vaccine dose.",
          "Observe the biting dog for 10 days. If it is healthy at 10 days, rabies is unlikely and the vaccine can be stopped. If it dies, becomes sick, or cannot be found, complete the full course.",
          "Pre-exposure vaccine: vets, animal handlers, and travellers to endemic areas."
        ],
        "start": 4
      },
      {
        "style": "notes",
        "title": "NB",
        "items": [
          "Once symptoms start (fear of water, hydrophobia, spasms, agitation, paralysis) rabies is almost always fatal. Give comfort care, sedation and isolation.",
          "Report all animal bites to the veterinary and public health authorities. Vaccinate dogs and all pets yearly."
        ]
      }
    ]
  },
  {
    id: 'epistaxis',
    title: 'Epistaxis (Nosebleed)',
    heading: 'Protocol for managing Epistaxis (Nosebleed)',
    short: 'Lean forward, pinch 15 min, vasoconstrictor, cautery or pack',
    category: 'ENT',
    color: '#dc2626',
    by: [],
    source: 'Based on international ENT guidance (UK ENT / ENT UK epistaxis guideline, AAO-HNS) for adults. It was NOT transcribed from a 68 NARH protocol sheet. Have the consultant sign off on doses and techniques before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it',
        items: [
          { label: 'Anterior (most common):', text: 'bleeding from one nostril, usually from the front of the septum (Little\'s area); blood runs out of the nose.' },
          { label: 'Posterior:', text: 'heavy bleeding, often both sides, blood running down the throat; more likely in older patients, hypertension, or those on blood thinners.' },
          'Ask about: side, duration and amount, trauma or nose picking, hypertension, anticoagulants (warfarin, rivaroxaban), aspirin or NSAIDs, bleeding disorders, liver disease, alcohol, cocaine, and repeated bleeds.',
          { label: 'Danger signs:', text: 'fast pulse, low BP, pallor, dizziness, fainting, vomiting blood, bleeding for over 30 minutes, or any difficulty breathing. Call the doctor at once.' },
        ],
      },
      {
        style: 'numbered',
        title: 'First aid (start immediately)',
        items: [
          'Sit the patient UPRIGHT, leaning FORWARD. Do not tilt the head back. Tell them to spit out blood, not swallow it. Give a kidney dish and tissue.',
          'Pinch the SOFT part of the nose (below the bony bridge) firmly with thumb and finger for 15 minutes by the clock, breathing through the mouth. Do not release to check.',
          'An ice pack on the nose or neck may be added for comfort. Reassure the patient; anxiety raises BP.',
          'Check pulse, BP, respiratory rate, SpO₂. Put up an I.V line if bleeding is heavy or the patient is unwell.',
        ],
      },
      {
        style: 'numbered',
        title: 'If bleeding continues after 15 minutes',
        start: 5,
        items: [
          'Repeat firm pinching for another 15 minutes. Ask the patient to gently blow out clots first, or suck them out.',
          'Doctor or trained nurse: put a cotton pledget soaked in a vasoconstrictor (Oxymetazoline 0.05% or Xylometazoline spray, or Adrenaline 1:1000) with local anaesthetic into the nostril for 5–10 minutes. A pledget soaked in Tranexamic acid 500 mg (5 ml I.V solution) can be used instead.',
          'Look for the bleeding point. If seen, cauterise with a Silver nitrate stick for a few seconds. Never cauterise BOTH sides of the septum at the same visit.',
          'If no bleeding point can be seen or cautery fails: anterior nasal packing (e.g. Merocel or inflatable pack, or ribbon gauze with petroleum jelly or antibiotic ointment). Record the type and number of packs.',
          'Bleeding still running down the throat despite an anterior pack, or heavy bleeding: it is probably POSTERIOR. Give oxygen, call ENT at once, and prepare for a posterior pack (e.g. a Foley catheter balloon).',
        ],
      },
      {
        style: 'numbered',
        title: 'Resuscitation and tests (heavy or recurrent bleeding)',
        start: 10,
        items: [
          'I.V line, I.V fluids (500 ml boluses), and reassess after each. Send FBC/PCV, group and crossmatch, PT/INR, aPTT, EUCr and RBS.',
          'Transfuse if Hb is below 7 g/dL (about PCV 21%), or earlier if shocked or still bleeding.',
          'On Warfarin: check INR urgently. If INR is high and bleeding is severe, the doctor decides on Vitamin K or other reversal. Do not stop anticoagulants without a medical decision.',
          'High BP: control pain, anxiety and bleeding first, then recheck. Do not lower BP aggressively unless there is another emergency.',
          'Admit all patients with a posterior pack, uncontrolled bleeding, a bleeding disorder, anticoagulation with significant bleeding, or an unstable patient.',
        ],
      },
      {
        style: 'numbered',
        title: 'After a pack is placed',
        start: 15,
        items: [
          'Keep the patient sitting up. Monitor pulse, BP, SpO₂ and bleeding every 15 minutes at first, then hourly. Posterior packs need continuous monitoring and oxygen.',
          'Keep the nose pack visible, and tape or secure any catheter or string so it cannot slip into the throat.',
          'Analgesia: Paracetamol 1 g 8 hrly. Avoid NSAIDs and aspirin. Doctors may add an antibiotic (e.g. Amoxicillin-clavulanate) while a pack is in place.',
          'Remove anterior packs after 24–48 hours (or as the ENT surgeon orders). Check for bleeding for 30 minutes after removal.',
          'Persistent bleeding despite packing: ENT or senior doctor for sphenopalatine artery ligation or embolisation.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Fever, rash, diarrhoea or collapse with a nasal pack may be toxic shock syndrome. Remove the pack and call the doctor at once.',
          'Unilateral bleeding with a blocked nose, a mass, weight loss or neck lumps in an older adult, or in a teenage boy, needs ENT review for a tumour.',
          'Children: bleeding is usually from nose picking; pinch and lean forward as above. A foul-smelling one-sided discharge suggests a foreign body. Use paediatric doses.',
          'Advice before discharge: do not pick or blow the nose for 1–2 weeks, avoid hot drinks, strain and heavy lifting for 24–48 hours, use saline spray or petroleum jelly, sleep with the head raised, avoid NSAIDs and aspirin. Return if bleeding restarts and does not stop after 15 minutes of pinching.',
        ],
      },
    ],
  },
  {
    id: 'drug-induced-psychosis',
    title: 'Drug-Induced Psychosis',
    heading: 'Protocol for the emergency management of substance-induced (drug-induced) psychosis',
    short: 'Safety, de-escalation, benzodiazepines, antipsychotics, withdrawal states, follow-up',
    category: 'Psychiatric',
    color: '#7c3aed',
    by: [],
    source: 'Based on NICE (violence and aggression, psychosis with substance misuse), WHO mhGAP and Maudsley prescribing guidance, adapted for Nigeria. It was NOT transcribed from a 68 NARH protocol sheet. Doses are for healthy adults unless stated; use half doses in the elderly, the frail and the medically ill, and ask the doctor about children and pregnancy. Have the consultant psychiatrist sign off before it is treated as a facility protocol. Quick-reference aid only; confirm with the prescriber before giving.',
    sections: [
      {
        style: 'bullets',
        title: 'Recognise it',
        items: [
          { label: 'What it is:', text: 'hallucinations, delusions, disorganised speech or odd behaviour that start during or soon after drug use, intoxication or withdrawal. The patient is usually awake and alert (not drowsy and disorientated, as in delirium).' },
          { label: 'Common causes:', text: 'cannabis (including strong "skunk"), amphetamines and methamphetamine, cocaine, tramadol, codeine cough syrups and pentazocine, alcohol and benzodiazepine withdrawal, glue or solvents, LSD and other hallucinogens.' },
          { label: 'Prescribed drugs that can cause it:', text: 'steroids, trihexyphenidyl and other anticholinergics, levodopa, efavirenz, isoniazid, mefloquine and some antibiotics. Always ask about herbal mixtures and drinks bought on the street.' },
          { label: 'Clues:', text: 'stimulants often cause suspicion, fear of being followed and the feeling of insects on the skin, with a fast pulse and wide pupils. Cannabis often causes paranoia and strange ideas. Alcohol withdrawal causes tremor, sweating, fear and seeing small animals or people.' },
          { label: 'Always ask:', text: 'what, how much, how long, when last used, any mixing, any head injury, seizures, fever, previous mental illness, and whether the patient is a risk to self or others. Ask friends or family, because the patient may not give a reliable history.' },
        ],
      },
      {
        style: 'numbered',
        title: 'First 10 minutes: safety and life threats',
        items: [
          'Make the area safe: a quiet, calm room with few people and little noise. Remove sharp objects, belts, cords and bottles. Keep the door clear so that staff can leave. Have enough staff nearby (at least 3–4) and call security if needed. Never leave the patient alone.',
          'Airway, breathing, circulation. Check pulse, BP, respiratory rate, SpO₂, TEMPERATURE and GCS. Check Random Blood Sugar at once: hypoglycaemia looks like psychosis and is quickly fatal if missed. Treat if RBS < 3.9 mmol/L (I.V Thiamine 100 mg first if the patient drinks heavily).',
          'Look for a MEDICAL EMERGENCY behind the behaviour: temperature ≥ 38.5 °C with rigidity, a very high pulse or BP (stimulant toxicity, serotonin syndrome, neuroleptic malignant syndrome, heat stroke), seizures, head injury, malaria, meningitis, sepsis, hepatic encephalopathy, stroke. These need the senior doctor now.',
          'Approach: speak slowly and calmly in a simple language, keep a safe distance, stand at an angle, keep your hands visible. Use the patient\'s name. Do not argue with or laugh at delusions and hallucinations: say that you can see that they are frightened and that you are there to keep them safe.',
          'Offer a drink of water and a quiet place to sit. Ask if there is anything they need. Many patients settle with calm talk alone. Treat pain, hunger, thirst and a full bladder.',
        ],
      },
      {
        style: 'numbered',
        title: 'Calm the patient (rapid tranquillisation)',
        start: 6,
        items: [
          'Try oral medicine first for a patient who will accept it: Diazepam 5–10 mg orally, or Lorazepam 1–2 mg orally. For a patient with clear psychosis, an oral antipsychotic may be added: Haloperidol 5 mg orally, or Olanzapine 5–10 mg orally, or Risperidone 1–2 mg orally.',
          'A patient who is severely agitated, violent or refusing: give Diazepam 10 mg SLOW I.V (not faster than 5 mg per minute) with the airway equipment ready, or Midazolam 5–10 mg I.M, or Lorazepam 2 mg I.M/I.V where available. Diazepam I.M is absorbed poorly and unevenly, so use the I.V route.',
          'If psychosis is severe and a benzodiazepine alone is not enough: add Haloperidol 5 mg I.M (2.5 mg in the elderly), often with Promethazine 25–50 mg I.M to reduce stiffness and add sedation. Do not give them in the same syringe. Record an ECG first if possible (long QT is a risk).',
          'Wait 30–60 minutes and reassess before a repeat dose. Total Haloperidol must not pass 20 mg in 24 hours. Stop adding drugs once the patient is calm but awake and can be roused.',
          'Restraint is the LAST option, used only for the shortest time, by trained staff, with a doctor present. Never restrain face-down or put weight on the chest or neck. Once a patient has been held or sedated, check pulse, BP, respiratory rate, SpO₂ and temperature every 15 minutes for the first hour, then hourly until awake. Nurse in the recovery position.',
          'Watch for over-sedation and a slow or shallow breathing. Give oxygen and support the airway. Flumazenil is only for a proven benzodiazepine overdose, and must NOT be given if the patient takes tramadol, drinks heavily or is epileptic (it can cause fits).',
          'Dystonia (muscle spasm of the neck, jaw or eyes) after an antipsychotic: Procyclidine 5 mg I.M/I.V, or Biperiden 2 mg I.M/I.V, then oral Trihexyphenidyl 2 mg twice daily for a few days.',
        ],
      },
      {
        style: 'numbered',
        title: 'Treat by substance',
        start: 13,
        items: [
          'STIMULANTS (amphetamine, methamphetamine, cocaine, MDMA): Benzodiazepines are first choice (Diazepam 10 mg I.V, repeat as ordered). Cool the patient and give I.V fluids (0.9% Saline). Check temperature, ECG, urea, creatinine and CK (muscle breakdown, kidney injury). Treat chest pain as a heart emergency. Use an antipsychotic only if psychosis continues after the patient is calm. Avoid beta-blockers alone in cocaine toxicity.',
          'CANNABIS: Reassure in a quiet room and use a benzodiazepine for fear and agitation. If psychotic symptoms continue for more than a few hours, add Olanzapine 5–10 mg or Risperidone 1–2 mg orally. Symptoms usually clear in days, but can last weeks.',
          'ALCOHOL or BENZODIAZEPINE WITHDRAWAL and DELIRIUM TREMENS: this is life-threatening. Give I.V or I.M Thiamine 100 mg (or Pabrinex if available) BEFORE any glucose. Diazepam 10–20 mg orally or I.V every 1–2 hours until calm (or Chlordiazepoxide orally), then reduce over 5–7 days. Give I.V fluids, correct low Potassium and Magnesium, check RBS 4 hourly and nurse in a well-lit room. Use an antipsychotic only as an extra after adequate benzodiazepine, because it lowers the fit threshold. Admit.',
          'TRAMADOL, CODEINE and PENTAZOCINE: seizures are the main danger, so use a benzodiazepine for agitation and AVOID Chlorpromazine and be careful with Haloperidol early on. Give Naloxone 0.4–2 mg I.V only if breathing is slow (RR < 10) or SpO₂ is low, and watch for fits. Codeine-promethazine cough syrup also causes anticholinergic effects: hot dry skin, wide pupils, fast pulse, retention of urine.',
          'GLUE, SOLVENTS and HALLUCINOGENS (LSD, "mushrooms"): supportive care in a calm place, a benzodiazepine for agitation, check heart rhythm after solvents.',
          'PRESCRIBED or HERBAL cause: do not stop an important drug yourself. Tell the prescriber, who may stop or lower the dose (e.g. steroids, efavirenz).',
        ],
      },
      {
        style: 'numbered',
        title: 'Investigations',
        start: 19,
        items: [
          'Bedside: RBS, malaria test, SpO₂, temperature, ECG (QTc before and after Haloperidol), urinalysis, pregnancy test in women who can be pregnant.',
          'Blood: FBC, urea, electrolytes and creatinine, calcium, liver function, CK for stimulant or restrained patients, HIV (with consent), VDRL, and blood culture if febrile.',
          'Urine drug screen where available. A negative result does not rule out drug use, because many local drugs and mixtures are not detected.',
          'CT head: if there is a head injury, focal signs, a fit, first-ever psychosis after age 40, or no clear cause. Lumbar puncture if meningitis or encephalitis is suspected.',
        ],
      },
      {
        style: 'numbered',
        title: 'Admission, observation and nursing care',
        start: 23,
        items: [
          'ADMIT if: severe agitation or violence, risk of suicide or harm to others, withdrawal delirium, abnormal vital signs, seizures, hyperthermia, no safe place or person to supervise, or a first episode of psychosis. Use a side room if possible.',
          'Observation: 1-to-1 nursing until settled. Vital signs every 15 minutes for the first hour after sedation, hourly until awake, then 4 hourly. Keep a fluid chart. Seizure precautions for tramadol, alcohol and stimulant cases.',
          'Do a risk assessment on every shift: suicide thoughts, plans or hearing voices that command harm, violence and aggression, absconding. Record each assessment.',
          'Daily mental state review: orientation, hallucinations, delusions, mood, sleep and insight. Orientation that gets worse, fever or fluctuating consciousness suggests delirium or a medical cause, so call the doctor.',
          'Give food and plenty of fluids, ensure sleep, and keep the patient in a calm routine. Allow a trusted family member to visit if it calms the patient.',
        ],
      },
      {
        style: 'numbered',
        title: 'After the emergency: ongoing treatment and follow-up',
        start: 28,
        items: [
          'Symptoms from most drugs clear within 1–7 days of stopping the drug (up to 4 weeks for some). Stop the sedatives as soon as the patient is calm. Do not keep a patient on regular benzodiazepines for more than a few days.',
          'If psychosis continues after the drug has cleared: Olanzapine 5–10 mg at night, or Risperidone 1–2 mg twice daily, or Haloperidol 2–5 mg twice daily, as the psychiatrist orders. Check weight, BP, glucose and ECG, and watch for stiffness or restlessness. Continue until symptoms have been gone for some weeks, then reduce slowly as the doctor advises.',
          'Psychosis that lasts more than 1 month after stopping the drug, returns without drug use, or began before the drug use suggests schizophrenia or bipolar disorder. Refer to a psychiatrist. A substantial number of people with cannabis or methamphetamine psychosis go on to develop a long-term psychosis, and this risk is higher if they use again.',
          'Brief advice and counselling: explain that the drug caused the illness, that using it again can bring it back, and that stopping is the best treatment. Use a non-judgmental approach and agree the next small step. Refer for addiction treatment and counselling, e.g. the Federal Neuro-Psychiatric Hospital, Yaba, or the nearest neuropsychiatric hospital or drug treatment centre.',
          'Educate the family: how to recognise early signs (poor sleep, suspicion, talking to self), to bring the patient back early, to keep medicines safe and to avoid blame. Treat depression and anxiety, and screen for HIV, hepatitis B and C where there was injecting or risky behaviour.',
          'Follow up within 1 week of discharge and then monthly for at least 6 months. Do a suicide risk assessment before every discharge.',
        ],
      },
      {
        style: 'notes',
        title: 'NB',
        items: [
          'Always check RBS, temperature and vital signs before calling it a psychiatric problem. Missing hypoglycaemia, infection, head injury or withdrawal can kill.',
          'Fever, stiffness, a high CK and confusion after an antipsychotic is neuroleptic malignant syndrome. Stop the antipsychotic, cool, give fluids and call the senior doctor at once. Fever with sweating, tremor, clonus and diarrhoea may be serotonin syndrome (tramadol, with other drugs).',
          'Avoid Chlorpromazine in stimulant, alcohol-withdrawal and tramadol patients (fits, low BP). Avoid giving antipsychotics alone in alcohol withdrawal. Never use I.V Haloperidol unless the doctor orders it with ECG monitoring.',
          'Pregnancy, children and the elderly need the doctor to choose the drug and the dose. Use the lowest dose that works.',
          'Do not discharge a patient who is still psychotic, still intoxicated or at risk. Document everything, including the reason for any restraint or forced medicine.',
          'Doses here are adult doses unless stated. Confirm every dose and route with the prescriber before giving.',
        ],
      },
    ],
  },
];

export const getTreatmentProtocol = (id) => TREATMENT_PROTOCOLS.find(p => p.id === id);
