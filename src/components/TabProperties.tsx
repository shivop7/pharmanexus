import { Activity, Beaker } from "lucide-react";
import { DrugProperties } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabPropertiesProps {
  properties: DrugProperties;
}

export default function TabProperties({ properties }: TabPropertiesProps) {
  const physicalFields = [
    { label: "Physical State", value: properties.physicalState },
    { label: "Appearance", value: properties.appearance },
    { label: "Odor", value: properties.odor },
    { label: "Density", value: properties.density },
    { label: "Melting Point", value: properties.meltingPoint },
    { label: "Boiling Point", value: properties.boilingPoint },
    { label: "pKa", value: properties.pKa },
    { label: "LogP / XLogP", value: properties.logP },
    { label: "LogD", value: properties.logD },
    { label: "Solubility", value: properties.solubility },
    { label: "Hygroscopicity", value: properties.hygroscopicity },
    { label: "Stability", value: properties.stability },
    { label: "Polymorphism", value: properties.polymorphism },
  ];

  const chemicalFields = [
    { label: "Topological Polar Surface Area (TPSA)", value: properties.tpsa },
    { label: "Hydrogen Bond Donor Count", value: properties.hBondDonors },
    { label: "Hydrogen Bond Acceptor Count", value: properties.hBondAcceptors },
    { label: "Rotatable Bond Count", value: properties.rotatableBonds },
    { label: "Heavy Atom Count", value: properties.heavyAtomCount },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <Beaker className="w-5 h-5 text-indigo-400" />
          Physicochemical Properties
        </h2>
        <DataSourceBadge sources={["PubChem", "ChEMBL", "ChemAtlas", "Spectrabase"]} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Physical Properties Table */}
        <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
          <h3 className="text-sm sm:text-base font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800/80 pb-2">
            <Activity className="w-4.5 h-4.5 text-indigo-400" />
            Physical State & Experimental Properties
          </h3>

          <div className="divide-y divide-slate-800/50">
            {physicalFields.map((field) => {
              const hasData = field.value && field.value !== "Data not available";
              const isLongField = ["Solubility", "Stability", "Polymorphism"].includes(field.label);
              return (
                <div key={field.label} className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 py-3 text-xs sm:text-sm font-sans hover:bg-slate-900/40 px-2 rounded-lg transition-colors items-start">
                  <span className="text-slate-400 font-medium sm:col-span-1 sm:pt-1">{field.label}</span>
                  <div className="sm:col-span-2">
                    {isLongField ? (
                      <CollapsibleTextBox collapsedHeight={100} boxBg="slate-900">
                        <span className={`font-mono break-words text-xs sm:text-sm ${hasData ? "text-indigo-300" : "text-slate-600 italic"}`}>
                          {field.value || "Data not available — add manually"}
                        </span>
                      </CollapsibleTextBox>
                    ) : (
                      <span className={`font-mono break-words text-xs sm:text-sm ${hasData ? "text-indigo-300" : "text-slate-600 italic"}`}>
                        {field.value || "Data not available — add manually"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chemical/Molecular Attributes */}
        <div className="space-y-6">
          <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
            <h3 className="text-sm sm:text-base font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800/80 pb-2">
              <Beaker className="w-4.5 h-4.5 text-indigo-400" />
              Calculated Chemical Descriptors
            </h3>

            <div className="divide-y divide-slate-800/50">
              {chemicalFields.map((field) => {
                const hasData = field.value && field.value !== "Data not available";
                return (
                  <div key={field.label} className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2 py-3.5 text-xs sm:text-sm font-sans hover:bg-slate-900/40 px-2 rounded-lg transition-colors">
                    <span className="text-slate-400 font-medium sm:col-span-2 pr-2">{field.label}</span>
                    <span className={`sm:col-span-1 text-left sm:text-right font-mono font-semibold text-xs sm:text-sm ${hasData ? "text-indigo-300" : "text-slate-600 italic"}`}>
                      {field.value || "Data not available"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 sm:p-5 rounded-2xl border border-dashed border-slate-800 bg-slate-900/10 text-[10px] sm:text-xs text-slate-500 leading-relaxed font-mono">
            💡 Calculated descriptors correspond to neutral molecule states optimized under PubChem rules. Real experimental pKa and solubility profiles might vary based on pH levels and salt forms used in commercial formulations.
          </div>
        </div>
      </div>
    </div>
  );
}
