// src/data/endemicDiseases.js
// Endemic and regularly occurring diseases in Nigeria, grouped by category
// (nursing education / public health reference). Classification notes follow
// WHO and NCDC categories; not every disease is endemic nationwide.
export const ENDEMIC_CATEGORIES = [
  { id: 'vector', title: 'Vector-borne diseases', items: [
    'Malaria', 'Yellow fever', 'Dengue fever', 'Lassa fever', 'Chikungunya', 'Zika virus disease',
    'West Nile virus infection', 'Onchocerciasis (river blindness)', 'Lymphatic filariasis (elephantiasis)',
    'African trypanosomiasis (sleeping sickness)',
  ] },
  { id: 'bacterial', title: 'Bacterial diseases', items: [
    'Tuberculosis (TB)', "Leprosy (Hansen's disease)", 'Cholera', 'Typhoid fever', 'Bacterial meningitis',
    'Diphtheria', 'Pertussis (whooping cough)', 'Tetanus', 'Bacterial dysentery (shigellosis)', 'Brucellosis',
    'Leptospirosis', 'Trachoma',
  ] },
  { id: 'viral', title: 'Viral diseases', items: [
    'HIV/AIDS', 'Hepatitis B', 'Hepatitis C', 'Poliomyelitis (polio)', 'Measles', 'Rubella', 'Mpox', 'COVID-19',
    'Rotavirus infection', 'Hepatitis E', 'Rabies', 'Crimean-Congo haemorrhagic fever',
  ] },
  { id: 'parasitic', title: 'Parasitic diseases and intestinal worm infections', items: [
    'Schistosomiasis (bilharzia)', 'Ascariasis (roundworm infection)', 'Hookworm infection',
    'Trichuriasis (whipworm infection)', 'Taeniasis (tapeworm infection)', 'Cysticercosis', 'Amoebiasis',
    'Giardiasis', 'Strongyloidiasis', 'Enterobiasis (pinworm infection)',
    'Dracunculiasis (Guinea worm disease)', 'Toxoplasmosis',
  ] },
  { id: 'ntd', title: 'Neglected tropical diseases (NTDs)', items: [
    'Buruli ulcer', 'Soil-transmitted helminthiasis', 'Cutaneous leishmaniasis', 'Noma (cancrum oris)', 'Yaws',
    'Snakebite envenoming', 'Scabies',
  ] },
  { id: 'zoonotic', title: 'Zoonotic diseases', items: [
    'Anthrax', 'Bovine tuberculosis', 'Avian influenza', 'Q fever',
  ] },
  { id: 'other', title: 'Other important endemic or regularly occurring infections', items: [
    'Ringworm (dermatophytosis)', 'Candidiasis', 'Conjunctivitis', 'Acute respiratory infections', 'Pneumonia',
    'Influenza', 'Gastroenteritis', 'Hepatitis A',
  ] },
];

// Public health classification for the key diseases.
export const ENDEMIC_STATUS = {
  'Malaria': 'Widespread endemic disease',
  'Tuberculosis (TB)': 'Endemic',
  'HIV/AIDS': 'Endemic',
  'Lassa fever': 'Endemic zoonotic disease',
  'Cholera': 'Recurrent outbreaks',
  'Yellow fever': 'Endemic risk and outbreaks',
  'Bacterial meningitis': 'Recurrent outbreaks, especially in northern Nigeria',
  'Diphtheria': 'Recurrent outbreaks',
  'Measles': 'Endemic transmission and outbreaks',
  'Dracunculiasis (Guinea worm disease)': 'Eliminated in Nigeria',
  'Poliomyelitis (polio)': 'Nigeria certified free of wild poliovirus in 2020',
};

// Priority diseases for examination and community health nursing.
export const ENDEMIC_PRIORITY = [
  'Malaria', 'Tuberculosis (TB)', 'HIV/AIDS', 'Lassa fever', 'Cholera', 'Bacterial meningitis', 'Yellow fever',
  'Schistosomiasis (bilharzia)', 'Onchocerciasis (river blindness)', 'Lymphatic filariasis (elephantiasis)',
  'Soil-transmitted helminthiasis', 'Trachoma',
];

// Every endemic disease maps to a real condition profile (system + condition id),
// so drugs can be added and Google search used exactly as on other conditions.
export const ENDEMIC_CONDITION_MAP = {
  "Malaria": ['infectious', 'malaria'],
  "Yellow fever": ['infectious', 'yellow_fever'],
  "Dengue fever": ['infectious', 'dengue_fever'],
  "Lassa fever": ['infectious', 'lassa_fever'],
  "Chikungunya": ['infectious', 'chikungunya'],
  "Zika virus disease": ['infectious', 'zika_virus_disease'],
  "West Nile virus infection": ['infectious', 'west_nile_virus'],
  "Onchocerciasis (river blindness)": ['infectious', 'onchocerciasis'],
  "Lymphatic filariasis (elephantiasis)": ['infectious', 'lymphatic_filariasis'],
  "African trypanosomiasis (sleeping sickness)": ['infectious', 'african_trypanosomiasis'],
  "Tuberculosis (TB)": ['infectious', 'tb'],
  "Leprosy (Hansen's disease)": ['infectious', 'leprosy'],
  "Cholera": ['infectious', 'cholera'],
  "Typhoid fever": ['infectious', 'typhoid_fever'],
  "Bacterial meningitis": ['neurological', 'meningitis'],
  "Diphtheria": ['infectious', 'diphtheria'],
  "Pertussis (whooping cough)": ['infectious', 'pertussis'],
  "Tetanus": ['infectious', 'tetanus'],
  "Bacterial dysentery (shigellosis)": ['infectious', 'shigellosis'],
  "Brucellosis": ['infectious', 'brucellosis'],
  "Leptospirosis": ['infectious', 'leptospirosis'],
  "Trachoma": ['infectious', 'trachoma'],
  "HIV/AIDS": ['infectious', 'hiv_infection'],
  "Hepatitis B": ['infectious', 'hepatitis_b'],
  "Hepatitis C": ['infectious', 'hepatitis_c'],
  "Poliomyelitis (polio)": ['infectious', 'poliomyelitis'],
  "Measles": ['infectious', 'measles'],
  "Rubella": ['infectious', 'rubella'],
  "Mpox": ['infectious', 'mpox'],
  "COVID-19": ['infectious', 'covid_19'],
  "Rotavirus infection": ['infectious', 'rotavirus_infection'],
  "Hepatitis E": ['infectious', 'hepatitis_e'],
  "Rabies": ['infectious', 'rabies'],
  "Crimean-Congo haemorrhagic fever": ['infectious', 'crimean_congo_haemorrhagic_fever'],
  "Schistosomiasis (bilharzia)": ['infectious', 'schistosomiasis'],
  "Ascariasis (roundworm infection)": ['infectious', 'ascariasis'],
  "Hookworm infection": ['infectious', 'hookworm_infection'],
  "Trichuriasis (whipworm infection)": ['infectious', 'trichuriasis'],
  "Taeniasis (tapeworm infection)": ['infectious', 'taeniasis'],
  "Cysticercosis": ['infectious', 'cysticercosis'],
  "Amoebiasis": ['infectious', 'amoebiasis'],
  "Giardiasis": ['infectious', 'giardiasis'],
  "Strongyloidiasis": ['infectious', 'strongyloidiasis'],
  "Enterobiasis (pinworm infection)": ['infectious', 'enterobiasis'],
  "Dracunculiasis (Guinea worm disease)": ['infectious', 'dracunculiasis'],
  "Toxoplasmosis": ['infectious', 'toxoplasmosis'],
  "Buruli ulcer": ['infectious', 'buruli_ulcer'],
  "Soil-transmitted helminthiasis": ['infectious', 'soil_transmitted_helminthiasis'],
  "Cutaneous leishmaniasis": ['infectious', 'cutaneous_leishmaniasis'],
  "Noma (cancrum oris)": ['infectious', 'noma'],
  "Yaws": ['infectious', 'yaws'],
  "Snakebite envenoming": ['emergency', 'snake_bites'],
  "Scabies": ['dermatological', 'scabies'],
  "Anthrax": ['infectious', 'anthrax'],
  "Bovine tuberculosis": ['infectious', 'bovine_tuberculosis'],
  "Avian influenza": ['infectious', 'avian_influenza'],
  "Q fever": ['infectious', 'q_fever'],
  "Ringworm (dermatophytosis)": ['dermatological', 'ringworm'],
  "Candidiasis": ['reproductive', 'candidiasis'],
  "Conjunctivitis": ['sensory', 'conjunctivitis'],
  "Acute respiratory infections": ['respiratory', 'respiratory_infection'],
  "Pneumonia": ['respiratory', 'pneumonia'],
  "Influenza": ['respiratory', 'influenza'],
  "Gastroenteritis": ['infectious', 'gastroenteritis'],
  "Hepatitis A": ['infectious', 'hepatitis_a'],
};
