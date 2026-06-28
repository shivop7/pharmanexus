import { Database } from "lucide-react";

interface DataSourceBadgeProps {
  sources: (
    | "PubChem"
    | "ChEMBL"
    | "OpenFDA"
    | "PubMed"
    | "LactMed"
    | "ChemAtlas"
    | "Spectrabase"
    | "PharmaWiki"
    | "Drugbase"
    | "DrugWiki"
    | "PharmaMethods"
    | "PharmacoRes"
    | "PharmaDataHub"
    | "Pharmaverse"
    | "PharmaVerse"
    | "PharmaHub"
    | "PharmaDex"
    | "PharmaVault"
    | "PharmaSphere"
    | "Pharmanova"
    | "PharmaInsight"
    | "PharmaOne"
    | "PMI"
    | "AtlasPharma"
    | "BioPharmaHub"
    | "PharmaFusion360"
    | "MoleculeSearch"
    | "User Standard"
  )[];
}

const colorMap = {
  PubChem: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  ChEMBL: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  OpenFDA: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  PubMed: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  LactMed: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  ChemAtlas: "bg-teal-500/10 text-teal-300 border-teal-500/20",
  Spectrabase: "bg-violet-500/10 text-violet-300 border-violet-500/20",
  PharmaWiki: "bg-pink-500/10 text-pink-300 border-pink-500/20",
  Drugbase: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
  DrugWiki: "bg-purple-500/10 text-purple-300 border-purple-500/20",
  PharmaMethods: "bg-orange-500/10 text-orange-300 border-orange-500/20",
  PharmacoRes: "bg-lime-500/10 text-lime-300 border-lime-500/20",
  PharmaDataHub: "bg-blue-500/10 text-blue-300 border-blue-500/20",
  Pharmaverse: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  PharmaVerse: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  PharmaHub: "bg-yellow-500/10 text-yellow-300 border-yellow-500/20",
  PharmaDex: "bg-rose-500/10 text-rose-300 border-rose-500/20",
  PharmaVault: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
  PharmaSphere: "bg-teal-500/10 text-teal-300 border-teal-500/20",
  Pharmanova: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  PharmaInsight: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  PharmaOne: "bg-violet-500/10 text-violet-300 border-violet-500/20",
  PMI: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
  AtlasPharma: "bg-pink-500/10 text-pink-300 border-pink-500/20",
  BioPharmaHub: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  PharmaFusion360: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
  MoleculeSearch: "bg-purple-500/10 text-purple-300 border-purple-500/20",
  "User Standard": "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

export default function DataSourceBadge({ sources }: DataSourceBadgeProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
      {sources.map((source) => (
        <span
          key={source}
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium border ${colorMap[source] || "bg-slate-500/10 text-slate-400 border-slate-500/20"}`}
        >
          <Database className="w-2.5 h-2.5" />
          {source}
        </span>
      ))}
    </div>
  );
}
