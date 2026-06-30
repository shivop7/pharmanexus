import React from "react";
import MoleculeBackground from "./MoleculeBackground";
import { Trash2, ExternalLink, Bookmark, HelpCircle } from "lucide-react";
import { FullDrugData } from "../types";

interface BookmarkListProps {
  bookmarks: FullDrugData[];
  onSelectDrug: (drug: FullDrugData) => void;
  onRemoveBookmark: (genericName: string) => void;
}

export default function BookmarkList({
  bookmarks,
  onSelectDrug,
  onRemoveBookmark
}: BookmarkListProps) {
  return (
    <div className="w-full max-w-7xl mx-auto py-6 font-sans relative">
      <MoleculeBackground />
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-900 pb-5 mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-[#64FFDA]" />
            Saved Drug Bookmarks 🔖
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Access your curated list of active pharmaceutical ingredients saved locally.
          </p>
        </div>
        <div className="bg-[#112240]/40 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-300 font-mono">
          Total Bookmarks: <span className="text-[#64FFDA] font-bold">{bookmarks.length}</span>
        </div>
      </div>

      {bookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-[#0a1122]/40 rounded-3xl border border-slate-900/60 max-w-2xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
            <Bookmark className="w-8 h-8 text-slate-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No bookmarks saved yet</h3>
            <p className="text-slate-400 text-sm mt-1 max-w-md">
              Explore drugs using the main portal and click the bookmark button (🔖) in the top-right of the drug details page to save them here.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookmarks.map((drug) => {
            const genericName = drug.overview.genericName;
            const formula = drug.structure?.molecularFormula || "N/A";
            const weight = drug.structure?.molecularWeight || "N/A";
            const drugClass = drug.overview?.drugClass || drug.overview?.therapeuticClass || "N/A";

            return (
              <div
                key={genericName}
                className="pharma-card group relative flex flex-col justify-between bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-[#64FFDA]/30 rounded-2xl p-5 shadow-lg transition-all duration-300 hover:shadow-[0_4px_20px_-4px_rgba(100,255,218,0.1)] hover:-translate-y-0.5"
              >
                <div>
                  {/* Top line */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-2.5 py-1 rounded-md">
                      {drug.overview.casNumber || "No CAS"}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveBookmark(genericName);
                      }}
                      className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-950/20 active:scale-95 transition-all cursor-pointer"
                      title="Remove from bookmarks"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Drug Title */}
                  <h3 className="text-lg font-bold text-white group-hover:text-[#64FFDA] transition-colors line-clamp-1">
                    {genericName}
                  </h3>

                  {/* Brand names snippet */}
                  {drug.overview.brandNames && drug.overview.brandNames.length > 0 && (
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1 font-sans italic">
                      {(drug.overview.brandNames || []).slice(0, 3).join(", ")}
                    </p>
                  )}

                  {/* Grid details */}
                  <div className="mt-5 space-y-2 text-xs font-sans">
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-800/50">
                      <span className="text-slate-500 font-medium">Formula:</span>
                      <span className="text-slate-200 font-mono font-semibold">{formula}</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-800/50">
                      <span className="text-slate-500 font-medium">Mol. Weight:</span>
                      <span className="text-slate-200 font-mono">{weight} g/mol</span>
                    </div>
                    <div className="flex justify-between items-start py-1.5">
                      <span className="text-slate-500 font-medium shrink-0 mt-0.5">Drug Class:</span>
                      <span className="text-slate-300 font-semibold text-right break-words max-w-[180px]">
                        {drugClass}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Link to Details */}
                <div className="mt-6 pt-4 border-t border-slate-800/50">
                  <button
                    onClick={() => onSelectDrug(drug)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#112240] hover:bg-[#64FFDA] text-[#64FFDA] hover:text-[#0A192F] text-xs font-bold transition-all duration-300 cursor-pointer active:scale-95"
                  >
                    <span>View Full Monograph</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
