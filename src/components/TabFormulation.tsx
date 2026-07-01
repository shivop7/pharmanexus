import { FileText } from "lucide-react";
import { DrugFormulation } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabFormulationProps {
  formulation: DrugFormulation;
  onUpdate: (updated: DrugFormulation) => void;
}

export default function TabFormulation({ formulation, onUpdate }: TabFormulationProps) {
  const fields = [
    {
      key: "dosageForms" as const,
      label: "Dosage Forms",
      placeholder: "e.g., Tablets, Capsules, Solution for Injection, Oral Suspension",
    },
    {
      key: "strengths" as const,
      label: "Available Strengths",
      placeholder: "e.g., 500mg, 1000mg, 50mg/mL",
    },
    {
      key: "routeOfAdministration" as const,
      label: "Route of Administration",
      placeholder: "e.g., Oral, Intravenous, Subcutaneous, Topical",
    },
    {
      key: "excipients" as const,
      label: "Common Excipients / Inactive Ingredients",
      placeholder: "e.g., Microcrystalline cellulose, Magnesium stearate, Lactose monohydrate",
    },
    {
      key: "storageConditions" as const,
      label: "Storage Conditions",
      placeholder: "e.g., Store below 25°C, protect from moisture and direct light",
    },
    {
      key: "stabilityStudies" as const,
      label: "Stability Studies Summary",
      placeholder: "e.g., Stable for 36 months at 25°C/60% RH. Sensitive to photolysis.",
    },
    {
      key: "ichGuidelines" as const,
      label: "ICH Guidelines Reference",
      placeholder: "e.g., Ref: ICH Q1A(R2) Stability Testing guidelines compliant.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            Formulation & Pharmacodynamics
          </h2>
          <DataSourceBadge sources={["OpenFDA", "PharmaWiki", "Drugbase"]} />
        </div>
      </div>

      <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20">
        <div className="space-y-6">
          {fields.map((f) => {
            const val = formulation[f.key];

            return (
              <div key={f.key} className="space-y-2 border-b border-slate-800/50 last:border-none pb-4 last:pb-0">
                <label className="block text-[10px] sm:text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
                  {f.label}
                </label>
                <CollapsibleTextBox>
                  <span className="text-xs sm:text-sm leading-relaxed">{val || "No data available."}</span>
                </CollapsibleTextBox>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
