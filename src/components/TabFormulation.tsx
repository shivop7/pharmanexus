import { useState } from "react";
import { Edit3, Save, CheckCircle, HelpCircle, FileText } from "lucide-react";
import { DrugFormulation } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabFormulationProps {
  formulation: DrugFormulation;
  onUpdate: (updated: DrugFormulation) => void;
}

export default function TabFormulation({ formulation, onUpdate }: TabFormulationProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<DrugFormulation>({ ...formulation });
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync state if props change (e.g. searching a new drug)
  useState(() => {
    setFormData({ ...formulation });
  });

  const handleSave = () => {
    onUpdate(formData);
    setIsEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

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

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 animate-fadeIn">
              <CheckCircle className="w-4.5 h-4.5" /> Saved to session
            </span>
          )}
          {isEditing ? (
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs sm:text-sm shadow-md cursor-pointer transition-all active:scale-95"
            >
              <Save className="w-4 h-4" /> Save Specifications
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-medium text-xs sm:text-sm cursor-pointer transition-all active:scale-95"
            >
              <Edit3 className="w-4 h-4 text-indigo-400" /> Edit Specifications
            </button>
          )}
        </div>
      </div>

      <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20">
        <div className="space-y-6">
          {fields.map((f) => {
            const val = formData[f.key];
            const hasData = val && val.trim().length > 0;

            return (
              <div key={f.key} className="space-y-2 border-b border-slate-800/50 last:border-none pb-4 last:pb-0">
                <label className="block text-[10px] sm:text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
                  {f.label}
                </label>
                {isEditing ? (
                  <textarea
                    rows={2}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-slate-200 text-xs sm:text-sm focus:border-indigo-500 outline-none transition-colors font-sans"
                    placeholder={f.placeholder}
                    value={val}
                    onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                  />
                ) : (
                  <CollapsibleTextBox>
                    <span className="text-xs sm:text-sm leading-relaxed">{val}</span>
                  </CollapsibleTextBox>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
