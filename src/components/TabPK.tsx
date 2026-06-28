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

  const renderPKIndex = (label: string, value: string, fallbackText: string) => {
    const isAvailable = value && value !== "Data not available";
    const rawVal = isAvailable ? value : fallbackText;
    const isAi = rawVal && (rawVal.startsWith("🤖 AI:") || rawVal.startsWith("🤖 AI"));
    const cleanVal = isAi ? rawVal.replace(/^🤖\s*AI:\s*|^🤖\s*AI\s*/, "") : rawVal;

    return (
      <div className="p-2 sm:p-3.5 rounded-xl bg-slate-950 border border-slate-800/80">
        <div className="flex items-center justify-between gap-1 mb-1">
          <span className="block text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase tracking-wider">
            {label}
          </span>
          {isAi && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
              🤖 AI
            </span>
          )}
        </div>
        <span className="font-mono text-xs sm:text-sm text-slate-300 font-semibold block">
          {cleanVal}
        </span>
      </div>
    );
  };

  const isPbpkAi = pk.pbpkNotes && (pk.pbpkNotes.startsWith("🤖 AI:") || pk.pbpkNotes.startsWith("🤖 AI"));
  const cleanPbpk = isPbpkAi ? pk.pbpkNotes.replace(/^🤖\s*AI:\s*|^🤖\s*AI\s*/, "") : pk.pbpkNotes;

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
            const isAi = stage.value && (stage.value.startsWith("🤖 AI:") || stage.value.startsWith("🤖 AI"));
            const cleanText = isAi ? stage.value.replace(/^🤖\s*AI:\s*|^🤖\s*AI\s*/, "") : stage.value;
            return (
              <div
                key={stage.title}
                className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 flex gap-4"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 ${stage.color}`}>
                  {stage.icon}
                </div>
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs sm:text-base font-semibold text-slate-200">
                      {stage.title}
                    </h3>
                    {isAi && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                        🤖 AI
                      </span>
                    )}
                  </div>
                  <CollapsibleTextBox>
                    <span className="text-xs sm:text-sm">{cleanText}</span>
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
              {renderPKIndex("Plasma Half-Life (t½)", pk.halfLife, "Not Indexed")}
              {renderPKIndex("Protein Binding (%)", pk.proteinBinding, "Not Indexed")}
              {renderPKIndex("Bioavailability (F)", pk.bioavailability, "Not Indexed")}
            </div>

            {renderPKIndex(
              "Volume of Distribution (Vd)",
              pk.volumeOfDistribution,
              "Not Indexed / Variable based on body clearance rate."
            )}
          </div>

          {/* Physiologically Based PK (PBPK) */}
          <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-semibold text-slate-200">
                Physiologically-Based PK (PBPK) Modeling Notes
              </h3>
              {isPbpkAi && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                  🤖 AI
                </span>
              )}
            </div>
            <CollapsibleTextBox>
              <span className="text-xs sm:text-sm">{cleanPbpk}</span>
            </CollapsibleTextBox>
          </div>
        </div>
      </div>
    </div>
  );
}
