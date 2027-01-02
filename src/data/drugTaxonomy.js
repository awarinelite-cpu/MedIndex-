// src/data/drugTaxonomy.js
// Official MedIndex drug classification (from MedIndex_Complete_Classification_CORRECTED.csv).
// 149 primary classes with their subclasses, 98 therapeutic categories, the database rules and worked examples.
export const DRUG_CLASSES = [
 {
  "id": "DC001",
  "name": "Analgesics",
  "subclasses": [
   "Non-opioid analgesics",
   "opioid analgesics",
   "centrally acting non-opioid analgesics",
   "analgesic combinations"
  ]
 },
 {
  "id": "DC002",
  "name": "Anti-inflammatory agents",
  "subclasses": [
   "NSAIDs",
   "corticosteroids",
   "other anti-inflammatory agents"
  ]
 },
 {
  "id": "DC003",
  "name": "Neuropathic pain agents",
  "subclasses": [
   "Gabapentinoids",
   "anticonvulsants used for neuropathic pain",
   "tricyclic antidepressants",
   "SNRIs"
  ]
 },
 {
  "id": "DC004",
  "name": "Local anaesthetics",
  "subclasses": [
   "Amide-type local anaesthetics",
   "ester-type local anaesthetics",
   "local anaesthetic–vasoconstrictor combinations"
  ]
 },
 {
  "id": "DC005",
  "name": "Migraine agents",
  "subclasses": [
   "Triptans",
   "CGRP receptor antagonists (gepants)",
   "anti-CGRP monoclonal antibodies"
  ]
 },
 {
  "id": "DC006",
  "name": "Opioid antagonists",
  "subclasses": [
   "Competitive opioid antagonists",
   "peripherally acting opioid antagonists"
  ]
 },
 {
  "id": "DC007",
  "name": "Penicillins",
  "subclasses": [
   "Natural penicillins",
   "aminopenicillins",
   "antipseudomonal penicillins",
   "penicillinase-resistant penicillins"
  ]
 },
 {
  "id": "DC008",
  "name": "Cephalosporins",
  "subclasses": [
   "First-generation",
   "second-generation",
   "third-generation",
   "fourth-generation",
   "fifth-generation"
  ]
 },
 {
  "id": "DC009",
  "name": "Other beta-lactam antibiotics",
  "subclasses": [
   "Carbapenems",
   "monobactams"
  ]
 },
 {
  "id": "DC010",
  "name": "Beta-lactam/beta-lactamase inhibitor combinations",
  "subclasses": [
   "Penicillin combinations",
   "cephalosporin combinations",
   "other beta-lactam combinations"
  ]
 },
 {
  "id": "DC011",
  "name": "Aminoglycosides",
  "subclasses": [
   "Systemic aminoglycosides",
   "ophthalmic aminoglycosides",
   "otic aminoglycosides"
  ]
 },
 {
  "id": "DC012",
  "name": "Macrolides",
  "subclasses": [
   "Macrolide antibiotics"
  ]
 },
 {
  "id": "DC013",
  "name": "Tetracyclines",
  "subclasses": [
   "Tetracyclines",
   "glycylcyclines"
  ]
 },
 {
  "id": "DC014",
  "name": "Fluoroquinolones",
  "subclasses": [
   "Systemic fluoroquinolones",
   "ophthalmic fluoroquinolones",
   "otic fluoroquinolones"
  ]
 },
 {
  "id": "DC015",
  "name": "Sulfonamide antibacterials",
  "subclasses": [
   "Sulfonamides",
   "trimethoprim–sulfonamide combinations"
  ]
 },
 {
  "id": "DC016",
  "name": "Nitroimidazoles",
  "subclasses": [
   "Systemic nitroimidazoles",
   "topical nitroimidazoles"
  ]
 },
 {
  "id": "DC017",
  "name": "Nitrofurans",
  "subclasses": [
   "Nitrofurantoin and other nitrofuran antibacterials"
  ]
 },
 {
  "id": "DC018",
  "name": "Other antibacterial agents",
  "subclasses": [
   "Lincosamides",
   "glycopeptides",
   "oxazolidinones",
   "polymyxins",
   "chloramphenicol",
   "fosfomycin",
   "mupirocin",
   "other agents"
  ]
 },
 {
  "id": "DC019",
  "name": "Antimycobacterial agents",
  "subclasses": [
   "Antitubercular agents",
   "agents for non-tuberculous mycobacteria",
   "leprosy agents"
  ]
 },
 {
  "id": "DC020",
  "name": "Antifungals",
  "subclasses": [
   "Azoles",
   "polyenes",
   "echinocandins",
   "allylamines",
   "antimetabolites",
   "other antifungals"
  ]
 },
 {
  "id": "DC021",
  "name": "Antivirals",
  "subclasses": [
   "Anti-herpesvirus agents",
   "anti-influenza agents",
   "anti-hepatitis agents",
   "other antiviral agents"
  ]
 },
 {
  "id": "DC022",
  "name": "Antiretroviral agents",
  "subclasses": [
   "NRTIs",
   "NNRTIs",
   "protease inhibitors",
   "integrase inhibitors",
   "entry/fusion inhibitors",
   "CCR5 antagonists"
  ]
 },
 {
  "id": "DC023",
  "name": "Interferons",
  "subclasses": [
   "Interferon alfa",
   "interferon beta",
   "other interferons"
  ]
 },
 {
  "id": "DC024",
  "name": "Antimalarials",
  "subclasses": [
   "Artemisinin derivatives",
   "ACT combinations",
   "4-aminoquinolines",
   "quinoline methanols",
   "antifolates",
   "8-aminoquinolines",
   "other antimalarials"
  ]
 },
 {
  "id": "DC025",
  "name": "Anthelmintics",
  "subclasses": [
   "Benzimidazoles",
   "macrocyclic lactones",
   "tetrahydropyrimidines",
   "imidazothiazoles",
   "other anthelmintics"
  ]
 },
 {
  "id": "DC026",
  "name": "Antiprotozoals",
  "subclasses": [
   "Nitroimidazoles",
   "diamidines",
   "other antiprotozoal agents"
  ]
 },
 {
  "id": "DC027",
  "name": "Antifilarial agents",
  "subclasses": [
   "Microfilaricides",
   "macrofilaricides",
   "combination antifilarial regimens"
  ]
 },
 {
  "id": "DC028",
  "name": "ACE inhibitors",
  "subclasses": [
   "ACE inhibitors"
  ]
 },
 {
  "id": "DC029",
  "name": "Angiotensin II receptor blockers",
  "subclasses": [
   "ARBs"
  ]
 },
 {
  "id": "DC030",
  "name": "Angiotensin receptor–neprilysin inhibitors",
  "subclasses": [
   "ARNIs"
  ]
 },
 {
  "id": "DC031",
  "name": "Beta-blockers",
  "subclasses": [
   "Beta-1 selective",
   "non-selective",
   "combined alpha/beta blockers"
  ]
 },
 {
  "id": "DC032",
  "name": "Alpha-adrenergic agents",
  "subclasses": [
   "Alpha-1 antagonists",
   "central alpha-2 agonists",
   "alpha-adrenergic agonists"
  ]
 },
 {
  "id": "DC033",
  "name": "Calcium channel blockers",
  "subclasses": [
   "Dihydropyridines",
   "non-dihydropyridines"
  ]
 },
 {
  "id": "DC034",
  "name": "Vasodilators",
  "subclasses": [
   "Direct arterial vasodilators",
   "venodilators",
   "pulmonary vasodilators"
  ]
 },
 {
  "id": "DC035",
  "name": "Nitrates",
  "subclasses": [
   "Organic nitrates"
  ]
 },
 {
  "id": "DC036",
  "name": "Antiarrhythmics",
  "subclasses": [
   "Class I",
   "Class II",
   "Class III",
   "Class IV",
   "other antiarrhythmics"
  ]
 },
 {
  "id": "DC037",
  "name": "Cardiac glycosides",
  "subclasses": [
   "Cardiac glycosides"
  ]
 },
 {
  "id": "DC038",
  "name": "Other antianginal agents",
  "subclasses": [
   "Ivabradine",
   "other antianginal agents"
  ]
 },
 {
  "id": "DC039",
  "name": "Diuretics",
  "subclasses": [
   "Thiazide",
   "thiazide-like",
   "loop",
   "potassium-sparing",
   "osmotic",
   "carbonic anhydrase inhibitor diuretics"
  ]
 },
 {
  "id": "DC040",
  "name": "Lipid-lowering agents",
  "subclasses": [
   "Statins",
   "fibrates",
   "bile acid sequestrants",
   "PCSK9 inhibitors",
   "ezetimibe",
   "niacin",
   "omega-3 fatty acids",
   "other agents"
  ]
 },
 {
  "id": "DC041",
  "name": "Antiplatelet agents",
  "subclasses": [
   "COX inhibitors",
   "P2Y12 inhibitors",
   "GP IIb/IIIa inhibitors",
   "other antiplatelets"
  ]
 },
 {
  "id": "DC042",
  "name": "Anticoagulants",
  "subclasses": [
   "Unfractionated heparin",
   "LMWH",
   "vitamin K antagonists",
   "direct thrombin inhibitors",
   "factor Xa inhibitors"
  ]
 },
 {
  "id": "DC043",
  "name": "Thrombolytics",
  "subclasses": [
   "Fibrinolytic agents"
  ]
 },
 {
  "id": "DC044",
  "name": "Hemostatic agents",
  "subclasses": [
   "Antifibrinolytics",
   "coagulation factors",
   "systemic and topical hemostatics"
  ]
 },
 {
  "id": "DC045",
  "name": "Inotropes",
  "subclasses": [
   "Beta-adrenergic agonists",
   "PDE-3 inhibitors",
   "other non-glycoside inotropes"
  ]
 },
 {
  "id": "DC046",
  "name": "Vasopressors",
  "subclasses": [
   "Catecholamines",
   "vasopressin and analogues",
   "other vasopressors"
  ]
 },
 {
  "id": "DC047",
  "name": "Potassium management agents",
  "subclasses": [
   "Potassium binders",
   "potassium supplements",
   "potassium-sparing agents"
  ]
 },
 {
  "id": "DC048",
  "name": "Antidiabetic agents",
  "subclasses": [
   "Insulins",
   "biguanides",
   "sulfonylureas",
   "meglitinides",
   "thiazolidinediones",
   "DPP-4 inhibitors",
   "SGLT2 inhibitors",
   "GLP-1 receptor agonists",
   "dual GIP/GLP-1 agonists",
   "alpha-glucosidase inhibitors",
   "combination products"
  ]
 },
 {
  "id": "DC049",
  "name": "Anti-obesity agents",
  "subclasses": [
   "Lipase inhibitors",
   "centrally acting agents",
   "incretin-based agents",
   "combination products"
  ]
 },
 {
  "id": "DC050",
  "name": "Thyroid agents",
  "subclasses": [
   "Thyroid hormones",
   "thionamides",
   "radioactive iodine"
  ]
 },
 {
  "id": "DC051",
  "name": "Corticosteroids",
  "subclasses": [
   "Glucocorticoids",
   "mineralocorticoids"
  ]
 },
 {
  "id": "DC052",
  "name": "Steroidogenesis inhibitors",
  "subclasses": [
   "Adrenal steroidogenesis inhibitors",
   "specific enzyme inhibitors"
  ]
 },
 {
  "id": "DC053",
  "name": "Growth hormone agents",
  "subclasses": [
   "Growth hormone preparations",
   "growth hormone receptor antagonists",
   "growth hormone secretagogues"
  ]
 },
 {
  "id": "DC054",
  "name": "Pituitary and hypothalamic agents",
  "subclasses": [
   "Pituitary hormones",
   "hormone analogues",
   "hormone antagonists"
  ]
 },
 {
  "id": "DC055",
  "name": "Somatostatin analogues",
  "subclasses": [
   "Short-acting",
   "long-acting somatostatin analogues"
  ]
 },
 {
  "id": "DC056",
  "name": "Vasopressin agents",
  "subclasses": [
   "Vasopressin agonists",
   "vasopressin antagonists"
  ]
 },
 {
  "id": "DC057",
  "name": "Parathyroid and calcium-regulating agents",
  "subclasses": [
   "PTH analogues",
   "calcimimetics",
   "calcitonin"
  ]
 },
 {
  "id": "DC058",
  "name": "Vitamin D agents",
  "subclasses": [
   "Active vitamin D analogues",
   "vitamin D metabolites"
  ]
 },
 {
  "id": "DC059",
  "name": "Androgens",
  "subclasses": [
   "Testosterone preparations",
   "other androgen preparations"
  ]
 },
 {
  "id": "DC060",
  "name": "Anti-androgens",
  "subclasses": [
   "Steroidal anti-androgens",
   "non-steroidal anti-androgens"
  ]
 },
 {
  "id": "DC061",
  "name": "Androgen synthesis inhibitors",
  "subclasses": [
   "Androgen biosynthesis inhibitors"
  ]
 },
 {
  "id": "DC062",
  "name": "Androgen receptor inhibitors",
  "subclasses": [
   "Androgen receptor antagonists",
   "androgen receptor pathway inhibitors"
  ]
 },
 {
  "id": "DC063",
  "name": "Aromatase inhibitors",
  "subclasses": [
   "Steroidal",
   "non-steroidal"
  ]
 },
 {
  "id": "DC064",
  "name": "Estrogens",
  "subclasses": [
   "Natural",
   "synthetic",
   "conjugated estrogens"
  ]
 },
 {
  "id": "DC065",
  "name": "Progestins",
  "subclasses": [
   "Progesterone",
   "synthetic progestins"
  ]
 },
 {
  "id": "DC066",
  "name": "Hormonal contraceptives",
  "subclasses": [
   "Combined hormonal contraceptives",
   "progestin-only contraceptives",
   "emergency contraceptives"
  ]
 },
 {
  "id": "DC067",
  "name": "Long-acting reversible contraceptives",
  "subclasses": [
   "Injectable progestins",
   "implants",
   "hormonal intrauterine systems"
  ]
 },
 {
  "id": "DC068",
  "name": "Gonadotropins",
  "subclasses": [
   "FSH",
   "LH",
   "hCG",
   "human menopausal gonadotropin"
  ]
 },
 {
  "id": "DC069",
  "name": "GnRH agents",
  "subclasses": [
   "GnRH agonists",
   "GnRH antagonists"
  ]
 },
 {
  "id": "DC070",
  "name": "Ovulation induction agents",
  "subclasses": [
   "Gonadotropins",
   "selective estrogen receptor modulators",
   "aromatase inhibitors"
  ]
 },
 {
  "id": "DC071",
  "name": "Benign prostatic hyperplasia agents",
  "subclasses": [
   "Alpha-1 blockers",
   "5-alpha-reductase inhibitors",
   "combination products"
  ]
 },
 {
  "id": "DC072",
  "name": "Overactive bladder agents",
  "subclasses": [
   "Antimuscarinics",
   "beta-3 adrenergic agonists"
  ]
 },
 {
  "id": "DC073",
  "name": "Urinary tract analgesics",
  "subclasses": [
   "Urinary analgesics"
  ]
 },
 {
  "id": "DC074",
  "name": "Uterotonics",
  "subclasses": [
   "Oxytocin",
   "ergot alkaloids",
   "prostaglandins",
   "other uterotonics"
  ]
 },
 {
  "id": "DC075",
  "name": "Antacids",
  "subclasses": [
   "Aluminium salts",
   "magnesium salts",
   "calcium salts",
   "sodium bicarbonate"
  ]
 },
 {
  "id": "DC076",
  "name": "Acid-suppressing agents",
  "subclasses": [
   "Proton pump inhibitors",
   "H2-receptor antagonists",
   "potassium-competitive acid blockers"
  ]
 },
 {
  "id": "DC077",
  "name": "Gastrointestinal mucosal protectants",
  "subclasses": [
   "Barrier agents",
   "cytoprotective agents",
   "mucosal protectants"
  ]
 },
 {
  "id": "DC078",
  "name": "Antidiarrhoeals",
  "subclasses": [
   "Antimotility agents",
   "adsorbents",
   "antisecretory agents"
  ]
 },
 {
  "id": "DC079",
  "name": "Antiemetics",
  "subclasses": [
   "Dopamine antagonists",
   "5-HT3 antagonists",
   "H1 antihistamines",
   "antimuscarinics",
   "NK1 antagonists",
   "other antiemetics"
  ]
 },
 {
  "id": "DC080",
  "name": "Prokinetics",
  "subclasses": [
   "Dopamine antagonists",
   "5-HT4 agonists",
   "other prokinetics"
  ]
 },
 {
  "id": "DC081",
  "name": "Antispasmodics",
  "subclasses": [
   "Antimuscarinic antispasmodics",
   "direct smooth-muscle relaxants"
  ]
 },
 {
  "id": "DC082",
  "name": "Laxatives",
  "subclasses": [
   "Bulk-forming",
   "osmotic",
   "stimulant",
   "stool softeners",
   "lubricant laxatives"
  ]
 },
 {
  "id": "DC083",
  "name": "Irritable bowel syndrome agents",
  "subclasses": [
   "Antispasmodics",
   "chloride-channel activators",
   "guanylate cyclase-C agonists",
   "other IBS agents"
  ]
 },
 {
  "id": "DC084",
  "name": "Inflammatory bowel disease agents",
  "subclasses": [
   "Aminosalicylates",
   "corticosteroids",
   "immunomodulators",
   "biologics",
   "JAK inhibitors"
  ]
 },
 {
  "id": "DC085",
  "name": "Pancreatic enzyme preparations",
  "subclasses": [
   "Pancreatic enzyme replacement therapy"
  ]
 },
 {
  "id": "DC086",
  "name": "Bile acid and hepatobiliary agents",
  "subclasses": [
   "Bile acids",
   "bile acid sequestrants",
   "ursodeoxycholic acid and related agents"
  ]
 },
 {
  "id": "DC087",
  "name": "Microbiome-modifying agents",
  "subclasses": [
   "Probiotics",
   "prebiotics",
   "synbiotics"
  ]
 },
 {
  "id": "DC088",
  "name": "Beta-2 adrenergic agonists",
  "subclasses": [
   "Short-acting (SABA)",
   "long-acting (LABA)"
  ]
 },
 {
  "id": "DC089",
  "name": "Inhaled antimuscarinics",
  "subclasses": [
   "Short-acting (SAMA)",
   "long-acting (LAMA)"
  ]
 },
 {
  "id": "DC090",
  "name": "Inhaled corticosteroids",
  "subclasses": [
   "Inhaled glucocorticoids"
  ]
 },
 {
  "id": "DC091",
  "name": "Combination inhalers",
  "subclasses": [
   "LABA/ICS",
   "LABA/LAMA",
   "LABA/ICS/LAMA"
  ]
 },
 {
  "id": "DC092",
  "name": "Mucolytics",
  "subclasses": [
   "Direct mucolytics",
   "other mucus-modifying agents"
  ]
 },
 {
  "id": "DC093",
  "name": "Expectorants",
  "subclasses": [
   "Expectorants"
  ]
 },
 {
  "id": "DC094",
  "name": "Antitussives",
  "subclasses": [
   "Opioid",
   "non-opioid antitussives"
  ]
 },
 {
  "id": "DC095",
  "name": "Decongestants",
  "subclasses": [
   "Nasal",
   "oral decongestants"
  ]
 },
 {
  "id": "DC096",
  "name": "Antihistamines",
  "subclasses": [
   "First-generation H1",
   "second-generation H1",
   "H2-receptor antagonists"
  ]
 },
 {
  "id": "DC097",
  "name": "Leukotriene modifiers",
  "subclasses": [
   "Leukotriene receptor antagonists",
   "leukotriene synthesis inhibitors"
  ]
 },
 {
  "id": "DC098",
  "name": "Pulmonary vasodilators",
  "subclasses": [
   "Endothelin receptor antagonists",
   "PDE-5 inhibitors",
   "prostacyclin pathway agents",
   "inhaled nitric oxide"
  ]
 },
 {
  "id": "DC099",
  "name": "Antidepressants",
  "subclasses": [
   "SSRIs",
   "SNRIs",
   "TCAs",
   "MAOIs",
   "atypical and other antidepressants"
  ]
 },
 {
  "id": "DC100",
  "name": "Antipsychotics",
  "subclasses": [
   "First-generation",
   "second-generation antipsychotics"
  ]
 },
 {
  "id": "DC101",
  "name": "Anticonvulsants",
  "subclasses": [
   "Hydantoins",
   "barbiturates",
   "benzodiazepines",
   "succinimides",
   "sodium-channel agents",
   "broad-spectrum agents",
   "other antiepileptics"
  ]
 },
 {
  "id": "DC102",
  "name": "Anxiolytics",
  "subclasses": [
   "Benzodiazepines",
   "azapirones",
   "other anxiolytics"
  ]
 },
 {
  "id": "DC103",
  "name": "Sedative-hypnotics",
  "subclasses": [
   "Benzodiazepines",
   "Z-drugs",
   "barbiturates",
   "orexin receptor antagonists",
   "other hypnotics"
  ]
 },
 {
  "id": "DC104",
  "name": "Mood stabilizers",
  "subclasses": [
   "Lithium",
   "anticonvulsant mood stabilizers",
   "other mood stabilizers"
  ]
 },
 {
  "id": "DC105",
  "name": "Antiparkinsonian agents",
  "subclasses": [
   "Dopamine agonists",
   "levodopa combinations",
   "MAO-B inhibitors",
   "COMT inhibitors",
   "antimuscarinics",
   "other agents"
  ]
 },
 {
  "id": "DC106",
  "name": "Cholinesterase inhibitors",
  "subclasses": [
   "Acetylcholinesterase inhibitors",
   "other cholinesterase inhibitors"
  ]
 },
 {
  "id": "DC107",
  "name": "CNS stimulants",
  "subclasses": [
   "Amphetamine-type",
   "methylphenidate-type",
   "other CNS stimulants"
  ]
 },
 {
  "id": "DC108",
  "name": "Movement-disorder agents",
  "subclasses": [
   "VMAT2 inhibitors",
   "antimuscarinics",
   "other agents"
  ]
 },
 {
  "id": "DC109",
  "name": "Substance-dependence medications",
  "subclasses": [
   "Alcohol-dependence agents",
   "opioid-dependence agents",
   "smoking-cessation agents",
   "other agents"
  ]
 },
 {
  "id": "DC110",
  "name": "Muscle relaxants",
  "subclasses": [
   "Centrally acting",
   "direct-acting",
   "antispasticity agents"
  ]
 },
 {
  "id": "DC111",
  "name": "Neuromuscular blocking agents",
  "subclasses": [
   "Depolarizing",
   "non-depolarizing"
  ]
 },
 {
  "id": "DC112",
  "name": "Antigout agents",
  "subclasses": [
   "Xanthine oxidase inhibitors",
   "uricosurics",
   "uricase agents",
   "anti-inflammatory flare treatments"
  ]
 },
 {
  "id": "DC113",
  "name": "Disease-modifying antirheumatic drugs",
  "subclasses": [
   "Conventional synthetic",
   "biologic",
   "targeted synthetic DMARDs"
  ]
 },
 {
  "id": "DC114",
  "name": "Osteoporosis agents",
  "subclasses": [
   "Bisphosphonates",
   "RANKL inhibitors",
   "SERMs",
   "PTH analogues",
   "sclerostin inhibitors",
   "calcitonin"
  ]
 },
 {
  "id": "DC115",
  "name": "Antineoplastic agents",
  "subclasses": [
   "Alkylating agents",
   "antimetabolites",
   "cytotoxic antibiotics",
   "taxanes",
   "vinca alkaloids",
   "topoisomerase inhibitors",
   "other cytotoxic agents"
  ]
 },
 {
  "id": "DC116",
  "name": "Targeted antineoplastic agents",
  "subclasses": [
   "Tyrosine kinase inhibitors",
   "BCL-2 inhibitors",
   "IDH inhibitors",
   "HIF-2α inhibitors",
   "other targeted agents"
  ]
 },
 {
  "id": "DC117",
  "name": "Hormonal antineoplastic agents",
  "subclasses": [
   "Aromatase inhibitors",
   "anti-androgens",
   "GnRH agents",
   "SERMs",
   "other hormonal cancer therapies"
  ]
 },
 {
  "id": "DC118",
  "name": "Cancer immunotherapies",
  "subclasses": [
   "Checkpoint inhibitors",
   "therapeutic monoclonal antibodies",
   "bispecific antibodies",
   "antibody-drug conjugates",
   "cytokines"
  ]
 },
 {
  "id": "DC119",
  "name": "Epigenetic antineoplastic agents",
  "subclasses": [
   "Hypomethylating agents",
   "histone deacetylase inhibitors"
  ]
 },
 {
  "id": "DC120",
  "name": "Hematopoietic growth factors",
  "subclasses": [
   "Erythropoiesis-stimulating agents",
   "G-CSF",
   "GM-CSF",
   "thrombopoietin receptor agonists"
  ]
 },
 {
  "id": "DC121",
  "name": "Antianemic agents",
  "subclasses": [
   "Iron preparations",
   "vitamin B12",
   "folic acid",
   "other haematinics"
  ]
 },
 {
  "id": "DC122",
  "name": "Iron chelators",
  "subclasses": [
   "Iron-binding agents"
  ]
 },
 {
  "id": "DC123",
  "name": "Radiopharmaceuticals",
  "subclasses": [
   "Diagnostic",
   "therapeutic radiopharmaceuticals",
   "peptide receptor radionuclide therapy"
  ]
 },
 {
  "id": "DC124",
  "name": "Gene and advanced therapies",
  "subclasses": [
   "Gene replacement/modification",
   "exon-skipping therapies",
   "cell-based therapies"
  ]
 },
 {
  "id": "DC125",
  "name": "Immunosuppressants",
  "subclasses": [
   "Calcineurin inhibitors",
   "antimetabolites",
   "corticosteroids",
   "mTOR inhibitors",
   "other immunosuppressants"
  ]
 },
 {
  "id": "DC126",
  "name": "Immunomodulators",
  "subclasses": [
   "Conventional",
   "biologic",
   "targeted immunomodulators"
  ]
 },
 {
  "id": "DC127",
  "name": "Immunoglobulins and immune sera",
  "subclasses": [
   "Normal immunoglobulins",
   "specific immunoglobulins",
   "antisera",
   "antitoxins",
   "antivenoms"
  ]
 },
 {
  "id": "DC128",
  "name": "Vaccines",
  "subclasses": [
   "Live attenuated",
   "inactivated",
   "subunit",
   "conjugate",
   "toxoid",
   "recombinant",
   "mRNA",
   "viral-vector"
  ]
 },
 {
  "id": "DC129",
  "name": "Complement inhibitors",
  "subclasses": [
   "C3 inhibitors",
   "C5 inhibitors",
   "factor B inhibitors",
   "other complement inhibitors"
  ]
 },
 {
  "id": "DC130",
  "name": "Topical dermatological agents",
  "subclasses": [
   "Topical corticosteroids",
   "topical antibacterials",
   "topical antifungals",
   "topical antivirals",
   "topical immunomodulators"
  ]
 },
 {
  "id": "DC131",
  "name": "Acne agents",
  "subclasses": [
   "Topical retinoids",
   "benzoyl peroxide",
   "topical antibiotics",
   "other acne agents"
  ]
 },
 {
  "id": "DC132",
  "name": "Keratolytics",
  "subclasses": [
   "Salicylic acid",
   "urea",
   "other keratolytics"
  ]
 },
 {
  "id": "DC133",
  "name": "Emollients and skin protectants",
  "subclasses": [
   "Moisturizers",
   "barrier creams",
   "skin protectants"
  ]
 },
 {
  "id": "DC134",
  "name": "Wound-care products",
  "subclasses": [
   "Dressings",
   "wound cleansers",
   "topical wound-care agents"
  ]
 },
 {
  "id": "DC135",
  "name": "Hair-growth agents",
  "subclasses": [
   "Topical and systemic hair-growth stimulants"
  ]
 },
 {
  "id": "DC136",
  "name": "Ophthalmic agents",
  "subclasses": [
   "Ophthalmic antibiotics",
   "antifungals",
   "antivirals",
   "corticosteroids",
   "NSAIDs",
   "lubricants",
   "antiglaucoma agents",
   "mydriatics",
   "cycloplegics",
   "miotics"
  ]
 },
 {
  "id": "DC137",
  "name": "Otic and ENT agents",
  "subclasses": [
   "Otic antibiotics",
   "otic corticosteroids",
   "cerumenolytics",
   "nasal corticosteroids",
   "nasal antihistamines",
   "nasal decongestants",
   "ENT antiseptics"
  ]
 },
 {
  "id": "DC138",
  "name": "Intravenous fluids",
  "subclasses": [
   "Crystalloids",
   "colloids",
   "carbohydrate solutions",
   "parenteral nutrition solutions"
  ]
 },
 {
  "id": "DC139",
  "name": "Electrolyte preparations",
  "subclasses": [
   "Sodium",
   "potassium",
   "calcium",
   "magnesium",
   "phosphate",
   "bicarbonate preparations"
  ]
 },
 {
  "id": "DC140",
  "name": "Vitamins and micronutrients",
  "subclasses": [
   "Fat-soluble vitamins",
   "water-soluble vitamins",
   "B-complex",
   "trace elements",
   "mineral supplements"
  ]
 },
 {
  "id": "DC141",
  "name": "Nutritional products",
  "subclasses": [
   "Amino acids",
   "protein supplements",
   "enteral formulas",
   "specialized formulas",
   "parenteral nutrition",
   "omega-3 supplements"
  ]
 },
 {
  "id": "DC142",
  "name": "General anaesthetics",
  "subclasses": [
   "Intravenous anaesthetics",
   "inhalational anaesthetics"
  ]
 },
 {
  "id": "DC143",
  "name": "Neuromuscular block reversal agents",
  "subclasses": [
   "Acetylcholinesterase inhibitors",
   "selective binding reversal agents"
  ]
 },
 {
  "id": "DC144",
  "name": "Antidotes",
  "subclasses": [
   "Drug-specific antidotes",
   "toxin-specific antidotes",
   "anticoagulant reversal agents"
  ]
 },
 {
  "id": "DC145",
  "name": "Antivenoms and antitoxins",
  "subclasses": [
   "Snake antivenoms",
   "other antivenoms",
   "bacterial antitoxins"
  ]
 },
 {
  "id": "DC146",
  "name": "Emergency and resuscitation agents",
  "subclasses": [
   "Vasopressors",
   "inotropes",
   "emergency antiarrhythmics",
   "anaphylaxis agents",
   "emergency electrolyte agents"
  ]
 },
 {
  "id": "DC147",
  "name": "Antiseptics and disinfectants",
  "subclasses": [
   "Skin antiseptics",
   "mucosal antiseptics",
   "surface disinfectants"
  ]
 },
 {
  "id": "DC148",
  "name": "Enzyme replacement and enzyme therapies",
  "subclasses": [
   "Enzyme replacement",
   "therapeutic enzymes",
   "proteolytic enzyme preparations"
  ]
 },
 {
  "id": "DC149",
  "name": "Other specialized pharmacological agents",
  "subclasses": [
   "Melanocortin receptor agonists",
   "transthyretin stabilizers",
   "ornithine decarboxylase inhibitors",
   "FGF23-targeted agents",
   "other defined specialist classes"
  ]
 }
];

export const THERAPEUTIC_CATEGORIES = [
 {
  "id": "TC001",
  "name": "Pain management"
 },
 {
  "id": "TC002",
  "name": "Fever management"
 },
 {
  "id": "TC003",
  "name": "Bacterial infections"
 },
 {
  "id": "TC004",
  "name": "Fungal infections"
 },
 {
  "id": "TC005",
  "name": "Viral infections"
 },
 {
  "id": "TC006",
  "name": "Parasitic infections"
 },
 {
  "id": "TC007",
  "name": "Malaria"
 },
 {
  "id": "TC008",
  "name": "Tuberculosis"
 },
 {
  "id": "TC009",
  "name": "HIV/AIDS"
 },
 {
  "id": "TC010",
  "name": "Hepatitis"
 },
 {
  "id": "TC011",
  "name": "Hypertension"
 },
 {
  "id": "TC012",
  "name": "Heart failure"
 },
 {
  "id": "TC013",
  "name": "Ischaemic heart disease"
 },
 {
  "id": "TC014",
  "name": "Cardiac arrhythmias"
 },
 {
  "id": "TC015",
  "name": "Angina pectoris"
 },
 {
  "id": "TC016",
  "name": "Thromboembolic disorders"
 },
 {
  "id": "TC017",
  "name": "Bleeding disorders"
 },
 {
  "id": "TC018",
  "name": "Dyslipidaemia"
 },
 {
  "id": "TC019",
  "name": "Diabetes mellitus"
 },
 {
  "id": "TC020",
  "name": "Obesity"
 },
 {
  "id": "TC021",
  "name": "Thyroid disorders"
 },
 {
  "id": "TC022",
  "name": "Adrenal disorders"
 },
 {
  "id": "TC023",
  "name": "Pituitary disorders"
 },
 {
  "id": "TC024",
  "name": "Calcium and bone disorders"
 },
 {
  "id": "TC025",
  "name": "Osteoporosis"
 },
 {
  "id": "TC026",
  "name": "Male reproductive disorders"
 },
 {
  "id": "TC027",
  "name": "Female reproductive disorders"
 },
 {
  "id": "TC028",
  "name": "Infertility"
 },
 {
  "id": "TC029",
  "name": "Contraception"
 },
 {
  "id": "TC030",
  "name": "Menopausal symptoms"
 },
 {
  "id": "TC031",
  "name": "Benign prostatic hyperplasia"
 },
 {
  "id": "TC032",
  "name": "Erectile dysfunction"
 },
 {
  "id": "TC033",
  "name": "Overactive bladder"
 },
 {
  "id": "TC034",
  "name": "Urinary tract disorders"
 },
 {
  "id": "TC035",
  "name": "Gastrointestinal disorders"
 },
 {
  "id": "TC036",
  "name": "Peptic ulcer disease"
 },
 {
  "id": "TC037",
  "name": "Gastroesophageal reflux disease"
 },
 {
  "id": "TC038",
  "name": "Diarrhoea"
 },
 {
  "id": "TC039",
  "name": "Constipation"
 },
 {
  "id": "TC040",
  "name": "Nausea and vomiting"
 },
 {
  "id": "TC041",
  "name": "Irritable bowel syndrome"
 },
 {
  "id": "TC042",
  "name": "Inflammatory bowel disease"
 },
 {
  "id": "TC043",
  "name": "Liver and biliary disorders"
 },
 {
  "id": "TC044",
  "name": "Pancreatic disorders"
 },
 {
  "id": "TC045",
  "name": "Asthma"
 },
 {
  "id": "TC046",
  "name": "Chronic obstructive pulmonary disease"
 },
 {
  "id": "TC047",
  "name": "Allergic disorders"
 },
 {
  "id": "TC048",
  "name": "Respiratory infections"
 },
 {
  "id": "TC049",
  "name": "Cough and cold"
 },
 {
  "id": "TC050",
  "name": "Epilepsy and seizure disorders"
 },
 {
  "id": "TC051",
  "name": "Neuropathic pain"
 },
 {
  "id": "TC052",
  "name": "Parkinson's disease"
 },
 {
  "id": "TC053",
  "name": "Alzheimer's disease and dementia"
 },
 {
  "id": "TC054",
  "name": "Depression"
 },
 {
  "id": "TC055",
  "name": "Anxiety disorders"
 },
 {
  "id": "TC056",
  "name": "Psychotic disorders"
 },
 {
  "id": "TC057",
  "name": "Bipolar disorder"
 },
 {
  "id": "TC058",
  "name": "Sleep disorders"
 },
 {
  "id": "TC059",
  "name": "Substance use disorders"
 },
 {
  "id": "TC060",
  "name": "Migraine and headache disorders"
 },
 {
  "id": "TC061",
  "name": "Musculoskeletal disorders"
 },
 {
  "id": "TC062",
  "name": "Rheumatoid arthritis"
 },
 {
  "id": "TC063",
  "name": "Osteoarthritis"
 },
 {
  "id": "TC064",
  "name": "Gout and hyperuricaemia"
 },
 {
  "id": "TC065",
  "name": "Muscle spasms and spasticity"
 },
 {
  "id": "TC066",
  "name": "Cancer and malignancies"
 },
 {
  "id": "TC067",
  "name": "Anaemia"
 },
 {
  "id": "TC068",
  "name": "Sickle cell disease"
 },
 {
  "id": "TC069",
  "name": "Immunological disorders"
 },
 {
  "id": "TC070",
  "name": "Autoimmune diseases"
 },
 {
  "id": "TC071",
  "name": "Transplant rejection prevention"
 },
 {
  "id": "TC072",
  "name": "Dermatological disorders"
 },
 {
  "id": "TC073",
  "name": "Acne"
 },
 {
  "id": "TC074",
  "name": "Psoriasis"
 },
 {
  "id": "TC075",
  "name": "Wound management"
 },
 {
  "id": "TC076",
  "name": "Ophthalmic disorders"
 },
 {
  "id": "TC077",
  "name": "Glaucoma"
 },
 {
  "id": "TC078",
  "name": "Eye infections"
 },
 {
  "id": "TC079",
  "name": "ENT disorders"
 },
 {
  "id": "TC080",
  "name": "Ear infections"
 },
 {
  "id": "TC081",
  "name": "Nutritional deficiencies"
 },
 {
  "id": "TC082",
  "name": "Vitamin and mineral deficiencies"
 },
 {
  "id": "TC083",
  "name": "Dehydration and electrolyte imbalances"
 },
 {
  "id": "TC084",
  "name": "Nutritional support"
 },
 {
  "id": "TC085",
  "name": "Anaesthesia"
 },
 {
  "id": "TC086",
  "name": "Surgical prophylaxis"
 },
 {
  "id": "TC087",
  "name": "Emergency and critical care"
 },
 {
  "id": "TC088",
  "name": "Poisoning and toxicity"
 },
 {
  "id": "TC089",
  "name": "Anaphylaxis"
 },
 {
  "id": "TC090",
  "name": "Haemorrhage management"
 },
 {
  "id": "TC091",
  "name": "Thrombolysis"
 },
 {
  "id": "TC092",
  "name": "Palliative care"
 },
 {
  "id": "TC093",
  "name": "Supportive care"
 },
 {
  "id": "TC094",
  "name": "Immunization and disease prevention"
 },
 {
  "id": "TC095",
  "name": "Fertility treatment"
 },
 {
  "id": "TC096",
  "name": "Hormone replacement"
 },
 {
  "id": "TC097",
  "name": "Renal disorders"
 },
 {
  "id": "TC098",
  "name": "Electrolyte disorders"
 }
];

export const CLASSIFICATION_RULES = [
 {
  "id": "RULE001",
  "title": "Primary class",
  "text": "Assign one primary pharmacological class to each medication wherever possible."
 },
 {
  "id": "RULE002",
  "title": "Subclass",
  "text": "Assign the most specific supported subclass; do not create a subclass from an indication."
 },
 {
  "id": "RULE003",
  "title": "Therapeutic category",
  "text": "A medication may link to multiple therapeutic categories; store these as linked records or a many-to-many relation."
 },
 {
  "id": "RULE004",
  "title": "Combination products",
  "text": "Use a defined combination class where appropriate, while retaining the component classes for search/filtering."
 },
 {
  "id": "RULE005",
  "title": "Strength and dosage form",
  "text": "Strengths (e.g. 250 mg), dosage forms, routes and pack sizes are medication attributes, not drug classes."
 },
 {
  "id": "RULE006",
  "title": "Non-drug entries",
  "text": "Surgical management, oxygen support, dressings, procedures and general supportive measures should be stored in appropriate product/intervention tables, not drug-class taxonomy."
 },
 {
  "id": "RULE007",
  "title": "Avoid catch-all labels",
  "text": "Do not use Unknown, Other, Miscellaneous, Adjunctive Therapies or Supportive Care as permanent drug classes."
 },
 {
  "id": "RULE008",
  "title": "Clinical validation",
  "text": "Confirm each drug's class, subclass and approved/local therapeutic uses against authoritative references and current Nigerian regulatory information before publication."
 }
];

export const CLASSIFICATION_EXAMPLES = [
 {
  "name": "Ceftriaxone",
  "class": "Beta-lactam antibiotics",
  "subclass": "Cephalosporins — third generation",
  "categories": [
   "Bacterial infections"
  ]
 },
 {
  "name": "Amlodipine",
  "class": "Calcium channel blockers",
  "subclass": "Dihydropyridines",
  "categories": [
   "Hypertension",
   "angina pectoris"
  ]
 },
 {
  "name": "Metformin",
  "class": "Antidiabetic agents",
  "subclass": "Biguanides",
  "categories": [
   "Diabetes mellitus"
  ]
 },
 {
  "name": "Salbutamol",
  "class": "Beta-2 adrenergic agonists",
  "subclass": "Short-acting beta-2 agonists (SABA)",
  "categories": [
   "Asthma",
   "chronic obstructive pulmonary disease"
  ]
 },
 {
  "name": "Omeprazole",
  "class": "Acid-suppressing agents",
  "subclass": "Proton pump inhibitors",
  "categories": [
   "Peptic ulcer disease",
   "gastroesophageal reflux disease"
  ]
 }
];
