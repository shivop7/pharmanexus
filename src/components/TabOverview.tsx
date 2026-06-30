import { useState } from "react";
import { 
  Copy, 
  Check, 
  Info, 
  Layers, 
  Tag, 
  Bookmark,
  FlaskConical,
  Beaker,
  ShieldAlert,
  Compass,
  FileText,
  Columns,
  GraduationCap 
} from "lucide-react";
import { DrugOverview, FullDrugData } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabOverviewProps {
  overview: DrugOverview;
  fullData: FullDrugData;
  setActiveTab: (index: number) => void;
}

function hasValue(val: any): boolean {
  if (val === undefined || val === null) return false;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (trimmed === "") return false;
    const lower = trimmed.toLowerCase();
    return !(
      lower.includes("not available") ||
      lower.includes("not specified") ||
      lower.includes("no data") ||
      lower.includes("n/a") ||
      lower.includes("none listed") ||
      lower.includes("not listed") ||
      lower === "data not available"
    );
  }
  if (Array.isArray(val)) {
    return val.length > 0;
  }
  if (typeof val === "object") {
    return Object.values(val).some(hasValue);
  }
  return true;
}

function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}

const paths = [
  "overview.genericName",
  "overview.brandNames",
  "overview.synonyms",
  "overview.iupacName",
  "overview.casNumber",
  "overview.unii",
  "overview.cid",
  "overview.drugBankId",
  "overview.chemblId",
  "overview.keggId",
  "overview.atcCode",
  "overview.drugClass",
  "overview.therapeuticClass",
  "structure.smiles",
  "structure.inchi",
  "structure.inchiKey",
  "structure.molecularFormula",
  "structure.molecularWeight",
  "structure.exactMass",
  "structure.monoisotopicMass",
  "structure.stereochemistry",
  "structure.functionalGroups",
  "structure.scaffoldInfo",
  "properties.physicalState",
  "properties.appearance",
  "properties.odor",
  "properties.density",
  "properties.meltingPoint",
  "properties.boilingPoint",
  "properties.pKa",
  "properties.logP",
  "properties.logD",
  "properties.solubility",
  "properties.hygroscopicity",
  "properties.stability",
  "properties.polymorphism",
  "properties.tpsa",
  "properties.hBondDonors",
  "properties.hBondAcceptors",
  "properties.rotatableBonds",
  "properties.heavyAtomCount",
  "pharmacology.mechanismOfAction",
  "pharmacology.description",
  "pharmacology.indications",
  "pharmacology.offLabelUses",
  "pharmacology.contraindications",
  "pharmacology.adverseEffects",
  "pharmacology.toxicity",
  "pharmacology.ld50",
  "pharmacology.drugInteractions",
  "pharmacology.foodInteractions",
  "pharmacology.pregnancyCategory",
  "pharmacology.lactationSafety",
  "pk.absorption",
  "pk.distribution",
  "pk.metabolism",
  "pk.excretion",
  "pk.halfLife",
  "pk.proteinBinding",
  "pk.bioavailability",
  "pk.volumeOfDistribution",
  "pk.pbpkNotes",
  "formulation.dosageForms",
  "formulation.strengths",
  "formulation.routeOfAdministration",
  "formulation.excipients",
  "formulation.storageConditions",
  "formulation.stabilityStudies",
  "formulation.ichGuidelines",
  "analytical.uv.lambdaMax",
  "analytical.uv.solvent",
  "analytical.uv.absorptivity",
  "analytical.ftir.peaks",
  "analytical.hplc.column",
  "analytical.hplc.mobilePhase",
  "analytical.hplc.flowRate",
  "analytical.hplc.detection",
  "analytical.hplc.retentionTime",
  "analytical.hptlc.stationaryPhase",
  "analytical.hptlc.mobilePhase",
  "analytical.hptlc.rfValue",
  "analytical.hptlc.detection",
  "analytical.validation.ichQ2",
  "analytical.forcedDegradation.conditions",
  "regulatory.monographUSP",
  "regulatory.monographBP",
  "regulatory.monographEP",
  "regulatory.monographIP",
  "regulatory.approvalStatus",
  "regulatory.patentInfo"
];

export default function TabOverview({ overview, fullData, setActiveTab }: TabOverviewProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, fieldName: string) => {
    if (!text || text === "Data not available") return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const infoItems = [
    { label: "CAS Registry Number", value: overview.casNumber, id: "cas" },
    { label: "UNII Code", value: overview.unii, id: "unii" },
    { label: "PubChem CID", value: overview.cid, id: "cid" },
    { label: "DrugBank ID", value: overview.drugBankId, id: "drugbank" },
    { label: "ChEMBL ID", value: overview.chemblId, id: "chembl" },
    { label: "KEGG ID", value: overview.keggId, id: "kegg" },
    { label: "ATC Code", value: overview.atcCode, id: "atc" },
  ];

  const navTabs = [
    { label: "Overview", tabletLabel: "Overview", icon: <Info className="w-3.5 h-3.5 text-[#64FFDA]" />, index: 0 },
    { label: "Structure", tabletLabel: "Structure", icon: <FlaskConical className="w-3.5 h-3.5 text-[#64FFDA]" />, index: 1 },
    { label: "Physicochemical", tabletLabel: "Properties", icon: <Beaker className="w-3.5 h-3.5 text-[#64FFDA]" />, index: 2 },
    { label: "Pharmacology", tabletLabel: "Pharmacology", icon: <ShieldAlert className="w-3.5 h-3.5 text-[#64FFDA]" />, index: 3 },
    { label: "PK / ADME", tabletLabel: "PK/ADME", icon: <Compass className="w-3.5 h-3.5 text-[#64FFDA]" />, index: 4 },
    { label: "Formulation", tabletLabel: "Formulation", icon: <FileText className="w-3.5 h-3.5 text-[#64FFDA]" />, index: 5 },
    { label: "Analytical Methods", tabletLabel: "Analytical", icon: <Columns className="w-3.5 h-3.5 text-[#64FFDA]" />, index: 6 },
    { label: "Regulatory & Research", tabletLabel: "Regulatory", icon: <GraduationCap className="w-3.5 h-3.5 text-[#64FFDA]" />, index: 7 },
  ];

  // Calculate completeness score
  const filledCount = paths.filter(path => {
    try {
      const val = getNestedValue(fullData, path);
      return hasValue(val);
    } catch {
      return false;
    }
  }).length;
  
  const completenessPercentage = Math.round((filledCount / 90) * 100);

  return (
    <div className="space-y-6">
      {/* Quick Navigation & Data Completeness Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Navigation Card */}
        <div className="lg:col-span-2 p-4 sm:p-5 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-[#64FFDA]">⚡</span>
            <h3 className="text-xs sm:text-sm font-semibold text-slate-200 uppercase tracking-wider font-sans">
              Quick Navigation
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {navTabs.map((tab) => (
              <button
                key={tab.index}
                onClick={() => {
                  setActiveTab(tab.index);
                  // Scroll slightly to the top of monograph content
                  document.getElementById("monograph-content-start")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-slate-950 border border-indigo-500/10 hover:border-[#64FFDA]/40 hover:bg-[#112240]/40 transition-all text-left group cursor-pointer text-xs font-medium text-slate-300 hover:text-[#64FFDA]"
              >
                {tab.icon}
                <span className="truncate">{tab.tabletLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Data Completeness Card */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-800 bg-slate-900/40 flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[#64FFDA]">📊</span>
              <h3 className="text-xs sm:text-sm font-semibold text-slate-200 uppercase tracking-wider font-sans">
                Data Completeness
              </h3>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400">
              Database coverage ratio for active pharmaceutical profile fields.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-end text-xs font-mono">
              <span className="text-slate-400">Completed Fields</span>
              <span className="text-[#64FFDA] font-bold">{filledCount} <span className="text-slate-500">/ 90</span></span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-850">
              <div 
                className="bg-gradient-to-r from-indigo-500 via-purple-500 to-[#64FFDA] h-full rounded-full transition-all duration-500"
                style={{ width: `${completenessPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>{completenessPercentage}% Coverage</span>
              <span>{90 - filledCount} empty</span>
            </div>
          </div>
        </div>
      </div>
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/40 relative overflow-hidden">
        {/* Subtle radial gradient glow halo */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-gradient-to-tr from-[#64FFDA]/5 to-indigo-500/5 blur-[120px] rounded-full pointer-events-none z-0" />
        <div className="relative z-10 flex-1">
          <span className="text-[10px] sm:text-xs font-mono uppercase tracking-widest text-indigo-400 font-semibold">
            Active Pharmaceutical Ingredient
          </span>
          <h2 className="text-3xl font-extrabold text-white mt-1" style={{ fontSize: "clamp(1.2rem, 4vw, 1.8rem)" }}>
            {overview.genericName}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 font-mono leading-relaxed">
            <span className="text-slate-500">IUPAC Name:</span> {overview.iupacName}
          </p>
        </div>
        <div className="flex-shrink-0">
          <DataSourceBadge sources={["PubChem", "ChEMBL", "OpenFDA", "PharmaWiki", "Drugbase", "DrugWiki"]} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core Registry Identifiers */}
        <div className="lg:col-span-2 p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-5">
          <h3 className="text-sm sm:text-base font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Info className="w-4.5 h-4.5 text-indigo-400" />
            Core Registry Identifiers
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {infoItems.map((item) => {
              const isAvailable = item.value && item.value !== "Data not available";
              return (
                <div
                  key={item.label}
                  className="p-2 sm:p-3.5 rounded-xl bg-slate-900/50 border border-slate-800/80 flex items-center justify-between group hover:border-slate-800 transition-colors"
                >
                  <div className="space-y-1 min-w-0 pr-2">
                    <span className="block text-[10px] sm:text-[11px] font-mono text-slate-500 uppercase tracking-wider">
                      {item.label}
                    </span>
                    <CollapsibleTextBox collapsedHeight={40} boxBg="slate-900">
                      <span
                        className={`block font-mono text-xs sm:text-sm break-all ${
                          isAvailable ? "text-indigo-300 font-medium" : "text-slate-600 italic text-xs"
                        }`}
                      >
                        {item.value}
                      </span>
                    </CollapsibleTextBox>
                  </div>
                  {isAvailable && (
                    <button
                      onClick={() => copyToClipboard(item.value, item.id)}
                      className="text-slate-500 hover:text-indigo-400 p-1.5 rounded-lg hover:bg-slate-800/60 transition-all cursor-pointer"
                      title={`Copy ${item.label}`}
                    >
                      {copiedField === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400 animate-scaleIn" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Brand Names & Classes */}
        <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-5">
          <h3 className="text-sm sm:text-base font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Bookmark className="w-4.5 h-4.5 text-indigo-400" />
            Therapeutic Classes
          </h3>

          <div className="space-y-4">
            <div>
              <span className="block text-[10px] sm:text-xs font-mono text-slate-500 uppercase tracking-wider mb-1.5">
                Drug Class
              </span>
              <CollapsibleTextBox>
                <span className="text-xs sm:text-sm">{overview.drugClass}</span>
              </CollapsibleTextBox>
            </div>

            <div>
              <span className="block text-[10px] sm:text-xs font-mono text-slate-500 uppercase tracking-wider mb-1.5">
                Clinical Pharmacology / Therapeutic Scope
              </span>
              <CollapsibleTextBox>
                <span className="text-xs sm:text-sm">{overview.therapeuticClass}</span>
              </CollapsibleTextBox>
            </div>
          </div>
        </div>
      </div>

      {/* Brand Names & Synonyms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Brand Names */}
        <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
          <h3 className="text-sm sm:text-base font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Tag className="w-4.5 h-4.5 text-indigo-400" />
            Common Commercial & Brand Names
          </h3>
          <div className="flex flex-wrap gap-2 pt-1">
            {overview.brandNames.length > 0 ? (
              overview.brandNames.map((brand) => (
                <span
                  key={brand}
                  className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[11px] sm:text-xs font-medium font-sans hover:border-indigo-500/40 transition-colors"
                >
                  {brand}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500 italic">No direct brand names indexed.</span>
            )}
          </div>
        </div>

        {/* Synonyms */}
        <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
          <h3 className="text-sm sm:text-base font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Layers className="w-4.5 h-4.5 text-indigo-400" />
            Chemical & Alternate Synonyms
          </h3>
          {overview.synonyms.length > 0 ? (
            <CollapsibleTextBox collapsedHeight={180} boxBg="slate-900">
              <div className="space-y-1.5 pr-1 font-mono text-[11px] sm:text-xs text-slate-400">
                {overview.synonyms.map((syn, idx) => (
                  <div
                    key={`${syn}-${idx}`}
                    className="py-1 border-b border-slate-800/40 last:border-none hover:text-slate-200 break-words"
                    title={syn}
                  >
                    • {syn}
                  </div>
                ))}
              </div>
            </CollapsibleTextBox>
          ) : (
            <span className="text-xs text-slate-500 italic">No alternative synonyms listed.</span>
          )}
        </div>
      </div>
    </div>
  );
}
