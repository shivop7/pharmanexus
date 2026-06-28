export interface DrugOverview {
  genericName: string;
  brandNames: string[];
  synonyms: string[];
  iupacName: string;
  casNumber: string;
  unii: string;
  cid: string;
  drugBankId: string;
  chemblId: string;
  keggId: string;
  atcCode: string;
  drugClass: string;
  therapeuticClass: string;
}

export interface DrugStructure {
  smiles: string;
  inchi: string;
  inchiKey: string;
  molecularFormula: string;
  molecularWeight: string;
  exactMass: string;
  monoisotopicMass: string;
  stereochemistry: string;
  functionalGroups: string;
  scaffoldInfo: string;
  sdf3d: string; // 3D SDF data for 3Dmol.js
}

export interface DrugProperties {
  physicalState: string;
  appearance: string;
  odor: string;
  density: string;
  meltingPoint: string;
  boilingPoint: string;
  pKa: string;
  logP: string;
  logD: string;
  solubility: string;
  hygroscopicity: string;
  stability: string;
  polymorphism: string;
  tpsa: string;
  hBondDonors: string;
  hBondAcceptors: string;
  rotatableBonds: string;
  heavyAtomCount: string;
}

export interface DrugPharmacology {
  mechanismOfAction: string;
  description: string;
  indications: string;
  offLabelUses: string;
  contraindications: string;
  adverseEffects: string;
  toxicity: string;
  ld50: string;
  drugInteractions: string;
  foodInteractions: string;
  pregnancyCategory: string;
  lactationSafety: string;
}

export interface DrugPK {
  absorption: string;
  distribution: string;
  metabolism: string;
  excretion: string;
  halfLife: string;
  proteinBinding: string;
  bioavailability: string;
  volumeOfDistribution: string;
  pbpkNotes: string;
}

export interface DrugFormulation {
  dosageForms: string;
  strengths: string;
  routeOfAdministration: string;
  excipients: string;
  storageConditions: string;
  stabilityStudies: string;
  ichGuidelines: string;
}

export interface AnalyticalMethodField {
  label: string;
  value: string;
}

export interface DrugAnalytical {
  uv: { lambdaMax: string; solvent: string; absorptivity: string };
  ftir: { peaks: string };
  hplc: { column: string; mobilePhase: string; flowRate: string; detection: string; retentionTime: string };
  uplc: { column: string; mobilePhase: string; flowRate: string; detection: string; retentionTime: string };
  hptlc: { stationaryPhase: string; mobilePhase: string; rfValue: string; detection: string };
  tlc: { details: string };
  gc: { parameters: string };
  lcms: { conditions: string; transitions: string };
  massSpec: { peaks: string; fragmentation: string };
  nmr1h: { shifts: string };
  nmr13c: { shifts: string };
  raman: { peaks: string };
  dscTga: { thermalData: string };
  xrd: { diffractionData: string };
  validation: { ichQ2: string };
  impurityProfile: { substances: string };
  forcedDegradation: { conditions: string; results: string };
  dissolution: { apparatus: string; medium: string; speed: string; time: string };
}

export interface PubMedArticle {
  id: string;
  title: string;
  authors: string;
  year: string;
  journal: string;
  link: string;
}

export interface DrugRegulatoryResearch {
  monographUSP: string;
  monographBP: string;
  monographEP: string;
  monographIP: string;
  approvalStatus: string;
  clinicalTrialsLink: string;
  patentInfo: string;
  pubmedArticles: PubMedArticle[];
  doiLinks: string;
}

export interface FullDrugData {
  overview: DrugOverview;
  structure: DrugStructure;
  properties: DrugProperties;
  pharmacology: DrugPharmacology;
  pk: DrugPK;
  formulation: DrugFormulation;
  analytical: DrugAnalytical;
  regulatory: DrugRegulatoryResearch;
}
