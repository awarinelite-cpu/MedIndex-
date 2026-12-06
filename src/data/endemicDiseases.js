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

// Cross-listed diseases (e.g. Lassa fever, Rabies) appear once, in their main category.
