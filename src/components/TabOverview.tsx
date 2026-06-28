import { useState } from "react";
import { Copy, Check, Info, Layers, Tag, Bookmark } from "lucide-react";
import { DrugOverview } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabOverviewProps {
  overview: DrugOverview;
}

export default function TabOverview({ overview }: TabOverviewProps) {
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

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/40">
        <div>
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
