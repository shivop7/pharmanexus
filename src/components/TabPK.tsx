import { Compass, Repeat, ShieldCheck, Heart, Layers } from "lucide-react";
import { DrugPK } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabPKProps {
  pk: DrugPK;
}

export default function TabPK({ pk }: TabPKProps) {
  const admeStages = [
    {
      title: "Absorption",
      value: pk.absorption,
      icon: <Repeat className="w-5 h-5 text-indigo-400" />,
      color: "border-indigo-500/20 bg-indigo-500/5",
    },
    {
      title: "Distribution",
      value: pk.distribution,
      icon: <Heart className="w-5 h-5 text-rose-400" />,
      color: "border-rose-500/20 bg-rose-500/5",
    },
    {
      title: "Metabolism (CYP Pathways)",
      value: pk.metabolism,
      icon: <Layers className="w-5 h-5 text-amber-400" />,
      color: "border-amber-500/20 bg-amber-500/5",
    },
    {
      title: "Excretion",
      value: pk.excretion,
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      color: "border-emerald-500/20 bg-emerald-500/5",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <Compass className="w-5 h-5 text-indigo-400" />
          Pharmacokinetics & ADME Pathway
        </h2>
        <DataSourceBadge sources={["OpenFDA", "ChEMBL", "PharmaHub", "PharmaSphere"]} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ADME Progression Grid */}
        <div className="space-y-5">
          {admeStages.map((stage) => {
            const hasData = stage.value && stage.value !== "Data not available";
            return (
              <div
                key={stage.title}
                className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 flex gap-4"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 ${stage.color}`}>
                  {stage.icon}
                </div>
                <div className="space-y-1.5 min-w-0 flex-1">
                  <h3 className="text-xs sm:text-base font-semibold text-slate-200">
                    {stage.title}
                  </h3>
                  <CollapsibleTextBox>
                    <span className="text-xs sm:text-sm">{stage.value}</span>
                  </CollapsibleTextBox>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quantitative PK Parameters */}
        <div className="space-y-6">
          <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-5">
            <h3 className="text-sm sm:text-base font-semibold text-slate-200 border-b border-slate-800 pb-2.5">
              Quantitative Pharmacokinetic Index
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-2 sm:p-3.5 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="block text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Plasma Half-Life (t½)
                </span>
                <span className="font-mono text-xs sm:text-sm text-slate-300 font-semibold block">
                  {pk.halfLife === "Data not available" ? "Not Indexed" : pk.halfLife}
                </span>
              </div>

              <div className="p-2 sm:p-3.5 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="block text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Protein Binding (%)
                </span>
                <span className="font-mono text-xs sm:text-sm text-slate-300 font-semibold block">
                  {pk.proteinBinding === "Data not available" ? "Not Indexed" : pk.proteinBinding}
                </span>
              </div>

              <div className="p-2 sm:p-3.5 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="block text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Bioavailability (F)
                </span>
                <span className="font-mono text-xs sm:text-sm text-slate-300 font-semibold block">
                  {pk.bioavailability === "Data not available" ? "Not Indexed" : pk.bioavailability}
                </span>
              </div>
            </div>

            <div className="p-2 sm:p-3.5 rounded-xl bg-slate-950 border border-slate-800/80">
              <span className="block text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                Volume of Distribution (Vd)
              </span>
              <span className="font-mono text-xs sm:text-sm text-slate-300">
                {pk.volumeOfDistribution === "Data not available" ? "Not Indexed / Variable based on body clearance rate." : pk.volumeOfDistribution}
              </span>
            </div>
          </div>

          {/* Physiologically Based PK (PBPK) */}
          <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-3">
            <h3 className="text-xs sm:text-sm font-semibold text-slate-200">
              Physiologically-Based PK (PBPK) Modeling Notes
            </h3>
            <CollapsibleTextBox>
              <span className="text-xs sm:text-sm">{pk.pbpkNotes}</span>
            </CollapsibleTextBox>
          </div>
        </div>
      </div>
    </div>
  );
}
