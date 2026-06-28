import { useState, useEffect } from "react";
import { Edit3, Save, CheckCircle, HelpCircle, Columns, Eye, Sparkles, Bot, AlertCircle, FlaskConical } from "lucide-react";
import { DrugAnalytical, FullDrugData } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabAnalyticalProps {
  analytical: DrugAnalytical;
  onUpdate: (updated: DrugAnalytical) => void;
  drugData: FullDrugData;
}

type MethodCategory = "All" | "Chromatography" | "Spectroscopy" | "Thermal & Solid State" | "Validation & Quality";

export default function TabAnalytical({ analytical, onUpdate, drugData }: TabAnalyticalProps) {
  const [activeCategory, setActiveCategory] = useState<MethodCategory>("All");
  const [isEditing, setIsEditing] = useState(false);
  const [methods, setMethods] = useState<DrugAnalytical>({ ...analytical });
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    onUpdate(methods);
    setIsEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const getPlaceholderStyle = (val: string) => {
    return val && val.trim().length > 0 ? "text-slate-200" : "text-slate-600 italic font-mono text-xs";
  };

  const renderFieldValue = (val: string) => {
    return val && val.trim().length > 0 ? val : "Data not available — add manually";
  };

  // AI-Generated Method Suggestions Logic
  interface ParsedSuggestions {
    hplc: string;
    uv: string;
    hptlc: string;
    validation: string;
  }

  const drugName = drugData.overview.genericName;
  const cacheKey = `phNexus_analytical_suggestions_${drugName.toLowerCase()}`;

  const [suggestions, setSuggestions] = useState<ParsedSuggestions | null>(null);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);

  useEffect(() => {
    console.log("Checking Gemini API key configuration (Analytical):", (import.meta as any).env?.VITE_GEMINI_API_KEY ? "Loaded successfully" : "Not found in environment");
  }, []);

  useEffect(() => {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        setSuggestions(JSON.parse(cached));
      } catch (err) {
        console.warn("Failed to parse cached suggestions:", err);
      }
    } else {
      setSuggestions(null);
    }
    setSuggestionsError(null);
  }, [drugName]);

  const parseSuggestionsText = (text: string): ParsedSuggestions => {
    const findSectionStartIndex = (txt: string, num: number) => {
      const regex = new RegExp(`(?:^|\\n)(?:#|\\s|\\*)*${num}[\\.\\)\\s]`);
      const match = txt.match(regex);
      return match && match.index !== undefined ? match.index : -1;
    };

    const idx1 = findSectionStartIndex(text, 1);
    const idx2 = findSectionStartIndex(text, 2);
    const idx3 = findSectionStartIndex(text, 3);
    const idx4 = findSectionStartIndex(text, 4);

    let hplc = "";
    let uv = "";
    let hptlc = "";
    let validation = "";

    if (idx1 !== -1 && idx2 !== -1 && idx3 !== -1 && idx4 !== -1 && idx1 < idx2 && idx2 < idx3 && idx3 < idx4) {
      hplc = text.substring(idx1, idx2);
      uv = text.substring(idx2, idx3);
      hptlc = text.substring(idx3, idx4);
      validation = text.substring(idx4);
    } else {
      // Fallback: try keyword/regex matching
      const hplcMatch = text.match(/(?:1\)?\s*|#*\s*)(?:Recommended\s+)?HPLC[\s\S]*?(?=(?:2\)?\s*|#*\s*)(?:Recommended\s+)?UV|$)/i);
      const uvMatch = text.match(/(?:2\)?\s*|#*\s*)(?:Recommended\s+)?UV[\s\S]*?(?=(?:3\)?\s*|#*\s*)(?:Recommended\s+)?HPTLC|$)/i);
      const hptlcMatch = text.match(/(?:3\)?\s*|#*\s*)(?:Recommended\s+)?HPTLC[\s\S]*?(?=(?:4\)?\s*|#*\s*)(?:ICH|Method\s+Validation|Validation|$))/i);
      const validationMatch = text.match(/(?:4\)?\s*|#*\s*)(?:ICH|Method\s+Validation|Validation)[\s\S]*?$/i);

      hplc = hplcMatch ? hplcMatch[0] : "";
      uv = uvMatch ? uvMatch[0] : "";
      hptlc = hptlcMatch ? hptlcMatch[0] : "";
      validation = validationMatch ? validationMatch[0] : "";
    }

    // Clean titles and labels from the parsed sections
    const cleanSectionContent = (sectionText: string) => {
      let cleaned = sectionText.trim();
      
      // Split into lines to inspect the first line
      const lines = cleaned.split("\n");
      if (lines.length > 0) {
        const firstLine = lines[0].trim();
        // If the first line is a title like "1) Recommended HPLC Method" or similar, remove it
        if (/^\d[\.\)\s]/i.test(firstLine) || 
            /^#+\s*\d/i.test(firstLine) || 
            /^\*+\d/i.test(firstLine) || 
            (firstLine.toLowerCase().includes("hplc") && firstLine.length < 50) ||
            (firstLine.toLowerCase().includes("uv") && firstLine.length < 50) ||
            (firstLine.toLowerCase().includes("hptlc") && firstLine.length < 50) ||
            (firstLine.toLowerCase().includes("validation") && firstLine.length < 50)) {
          lines.shift();
          cleaned = lines.join("\n").trim();
        }
      }

      // Strip leading colons, asterisks, hyphens, and spaces
      cleaned = cleaned.replace(/^[:\s\-\*#]+/g, "").trim();
      return cleaned;
    };

    const sanitizeLaTeX = (text: string): string => {
      if (!text) return "";
      let result = text;
      // replace specific LaTeX formulas
      result = result.split("$\\pi$").join("π");
      result = result.split("$\\lambda_{max}$").join("λmax");
      result = result.split("$\\lambda$").join("λ");
      result = result.split("$R^2$").join("R²");
      result = result.split("$S_N$").join("SN");
      result = result.split("$T_f$").join("Tf");
      
      // any remaining $...$ patterns with the inner text stripped of backslashes
      result = result.replace(/\$([^\$]+)\$/g, (_, inner) => {
        return inner.replace(/\\/g, "");
      });
      return result;
    };

    return {
      hplc: sanitizeLaTeX(cleanSectionContent(hplc)) || "HPLC method details are currently being computed for this compound structure.",
      uv: sanitizeLaTeX(cleanSectionContent(uv)) || "Solvent system and expected absorption wavelength parameters.",
      hptlc: sanitizeLaTeX(cleanSectionContent(hptlc)) || "Stationary phase, mobile phase, and chromatographic fingerprinting data.",
      validation: sanitizeLaTeX(cleanSectionContent(validation)) || "LOD, LOQ, accuracy, and system suitability testing metrics."
    };
  };

  const generateSuggestions = async () => {
    setSuggestionsLoading(true);
    setSuggestionsError(null);

    try {
      const payload = {
        name: drugData.overview.genericName,
        structure: {
          smiles: drugData.structure.smiles,
          functionalGroups: drugData.structure.functionalGroups,
          molecularFormula: drugData.structure.molecularFormula,
          molecularWeight: drugData.structure.molecularWeight
        },
        properties: {
          logP: drugData.properties.logP
        }
      };

      const res = await fetch("/api/gemini/analytical-suggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ drugData: payload })
      });

      if (!res.ok) {
        throw new Error("Failed to contact suggestion server");
      }

      const data = await res.json();
      const parsed = parseSuggestionsText(data.text);
      
      sessionStorage.setItem(cacheKey, JSON.stringify(parsed));
      setSuggestions(parsed);
    } catch (err: any) {
      console.error("Analytical suggestions generation failed:", err);
      setSuggestionsError("AI features unavailable — check API key configuration");
    } finally {
      setSuggestionsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Columns className="w-5 h-5 text-indigo-400" />
            Standard Testing & Analytical Methods
          </h2>
          <DataSourceBadge sources={["Spectrabase", "PharmaMethods", "ChEMBL"]} />
        </div>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 animate-fadeIn">
              <CheckCircle className="w-4.5 h-4.5" /> Saved changes
            </span>
          )}
          {isEditing ? (
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs sm:text-sm shadow-md cursor-pointer transition-all active:scale-95"
            >
              <Save className="w-4 h-4" /> Save Lab Data
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-medium text-xs sm:text-sm cursor-pointer transition-all active:scale-95"
            >
              <Edit3 className="w-4 h-4 text-indigo-400" /> Edit Lab Parameters
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(["All", "Chromatography", "Spectroscopy", "Thermal & Solid State", "Validation & Quality"] as MethodCategory[]).map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all duration-200 ${
              activeCategory === cat
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "bg-slate-900/60 text-slate-400 border border-slate-800/80 hover:text-slate-200 hover:border-slate-800"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Methods */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ================= CHROMATOGRAPHY CATEGORY ================= */}
        {(activeCategory === "All" || activeCategory === "Chromatography") && (
          <>
            {/* HPLC Method */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                HPLC Method Development
              </h3>
              <div className="space-y-3">
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1 col-span-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Column</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.hplc.column}
                        placeholder="e.g. C18, 250 x 4.6 mm, 5 µm"
                        onChange={(e) => setMethods({ ...methods, hplc: { ...methods.hplc, column: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Mobile Phase</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.hplc.mobilePhase}
                        placeholder="e.g. Methanol : Water (80:20)"
                        onChange={(e) => setMethods({ ...methods, hplc: { ...methods.hplc, mobilePhase: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Flow Rate</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.hplc.flowRate}
                        placeholder="e.g. 1.0 mL/min"
                        onChange={(e) => setMethods({ ...methods, hplc: { ...methods.hplc, flowRate: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Detection</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.hplc.detection}
                        placeholder="e.g. UV at 254 nm"
                        onChange={(e) => setMethods({ ...methods, hplc: { ...methods.hplc, detection: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Retention Time</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.hplc.retentionTime}
                        placeholder="e.g. 5.4 min"
                        onChange={(e) => setMethods({ ...methods, hplc: { ...methods.hplc, retentionTime: e.target.value } })}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 text-xs">
                    <div className="sm:col-span-2">
                      <span className="block text-slate-500 font-mono">Column:</span>
                      <span className={getPlaceholderStyle(methods.hplc.column)}>{renderFieldValue(methods.hplc.column)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Mobile Phase:</span>
                      <span className={getPlaceholderStyle(methods.hplc.mobilePhase)}>{renderFieldValue(methods.hplc.mobilePhase)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Flow Rate:</span>
                      <span className={getPlaceholderStyle(methods.hplc.flowRate)}>{renderFieldValue(methods.hplc.flowRate)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Detection:</span>
                      <span className={getPlaceholderStyle(methods.hplc.detection)}>{renderFieldValue(methods.hplc.detection)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Retention Time:</span>
                      <span className={getPlaceholderStyle(methods.hplc.retentionTime)}>{renderFieldValue(methods.hplc.retentionTime)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* UPLC Method */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                UPLC Method Development
              </h3>
              <div className="space-y-3">
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1 col-span-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Column</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.uplc.column}
                        placeholder="e.g. Acquity BEH C18, 50 x 2.1 mm, 1.7 µm"
                        onChange={(e) => setMethods({ ...methods, uplc: { ...methods.uplc, column: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Mobile Phase</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.uplc.mobilePhase}
                        placeholder="e.g. Acetonitrile : Water (90:10)"
                        onChange={(e) => setMethods({ ...methods, uplc: { ...methods.uplc, mobilePhase: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Flow Rate</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.uplc.flowRate}
                        placeholder="e.g. 0.4 mL/min"
                        onChange={(e) => setMethods({ ...methods, uplc: { ...methods.uplc, flowRate: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Detection</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.uplc.detection}
                        placeholder="e.g. Photo-diode Array PDA"
                        onChange={(e) => setMethods({ ...methods, uplc: { ...methods.uplc, detection: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Retention Time</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.uplc.retentionTime}
                        placeholder="e.g. 1.8 min"
                        onChange={(e) => setMethods({ ...methods, uplc: { ...methods.uplc, retentionTime: e.target.value } })}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 text-xs">
                    <div className="sm:col-span-2">
                      <span className="block text-slate-500 font-mono">Column:</span>
                      <span className={getPlaceholderStyle(methods.uplc.column)}>{renderFieldValue(methods.uplc.column)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Mobile Phase:</span>
                      <span className={getPlaceholderStyle(methods.uplc.mobilePhase)}>{renderFieldValue(methods.uplc.mobilePhase)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Flow Rate:</span>
                      <span className={getPlaceholderStyle(methods.uplc.flowRate)}>{renderFieldValue(methods.uplc.flowRate)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Detection:</span>
                      <span className={getPlaceholderStyle(methods.uplc.detection)}>{renderFieldValue(methods.uplc.detection)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Retention Time:</span>
                      <span className={getPlaceholderStyle(methods.uplc.retentionTime)}>{renderFieldValue(methods.uplc.retentionTime)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* HPTLC Method */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                HPTLC Fingerprinting
              </h3>
              <div className="space-y-3">
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Stationary Phase</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.hptlc.stationaryPhase}
                        placeholder="e.g. Silica gel 60 F254"
                        onChange={(e) => setMethods({ ...methods, hptlc: { ...methods.hptlc, stationaryPhase: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Mobile Phase</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.hptlc.mobilePhase}
                        placeholder="e.g. Ethyl Acetate : Hexane"
                        onChange={(e) => setMethods({ ...methods, hptlc: { ...methods.hptlc, mobilePhase: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Rf Value</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.hptlc.rfValue}
                        placeholder="e.g. 0.45"
                        onChange={(e) => setMethods({ ...methods, hptlc: { ...methods.hptlc, rfValue: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Detection</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.hptlc.detection}
                        placeholder="e.g. Densitometric scanner at 366 nm"
                        onChange={(e) => setMethods({ ...methods, hptlc: { ...methods.hptlc, detection: e.target.value } })}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 text-xs">
                    <div>
                      <span className="block text-slate-500 font-mono">Stationary Phase:</span>
                      <span className={getPlaceholderStyle(methods.hptlc.stationaryPhase)}>{renderFieldValue(methods.hptlc.stationaryPhase)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Mobile Phase:</span>
                      <span className={getPlaceholderStyle(methods.hptlc.mobilePhase)}>{renderFieldValue(methods.hptlc.mobilePhase)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Rf Value:</span>
                      <span className={getPlaceholderStyle(methods.hptlc.rfValue)}>{renderFieldValue(methods.hptlc.rfValue)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Detection:</span>
                      <span className={getPlaceholderStyle(methods.hptlc.detection)}>{renderFieldValue(methods.hptlc.detection)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* TLC, GC & LC-MS/MS Methods */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4 md:col-span-2">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                Secondary Chromatography Methods (TLC, GC & LC-MS/MS)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* TLC */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold">TLC Chromatography details</span>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      placeholder="Specify stationary/mobile system..."
                      value={methods.tlc.details}
                      onChange={(e) => setMethods({ ...methods, tlc: { ...methods.tlc, details: e.target.value } })}
                    />
                  ) : (
                    <p className={`text-xs leading-relaxed ${getPlaceholderStyle(methods.tlc.details)}`}>
                      {renderFieldValue(methods.tlc.details)}
                    </p>
                  )}
                </div>

                {/* GC */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold">GC Parameters & Carrier Gas</span>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      placeholder="Column oven temp, carrier gas flow..."
                      value={methods.gc.parameters}
                      onChange={(e) => setMethods({ ...methods, gc: { ...methods.gc, parameters: e.target.value } })}
                    />
                  ) : (
                    <p className={`text-xs leading-relaxed ${getPlaceholderStyle(methods.gc.parameters)}`}>
                      {renderFieldValue(methods.gc.parameters)}
                    </p>
                  )}
                </div>

                {/* LC-MS/MS */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold">LC-MS/MS Ion Transitions</span>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      placeholder="Precursor / product ions, MRM values..."
                      value={methods.lcms.conditions}
                      onChange={(e) => setMethods({ ...methods, lcms: { ...methods.lcms, conditions: e.target.value } })}
                    />
                  ) : (
                    <p className={`text-xs leading-relaxed ${getPlaceholderStyle(methods.lcms.conditions)}`}>
                      {renderFieldValue(methods.lcms.conditions)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ================= SPECTROSCOPY CATEGORY ================= */}
        {(activeCategory === "All" || activeCategory === "Spectroscopy") && (
          <>
            {/* UV Analysis */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                UV-Visible Spectroscopy
              </h3>
              <div className="space-y-3">
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">λmax (nm)</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none font-mono"
                        value={methods.uv.lambdaMax}
                        placeholder="e.g. 242 nm"
                        onChange={(e) => setMethods({ ...methods, uv: { ...methods.uv, lambdaMax: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Solvent System</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.uv.solvent}
                        placeholder="e.g. 0.1M HCl / Methanol"
                        onChange={(e) => setMethods({ ...methods, uv: { ...methods.uv, solvent: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Absorptivity (E1%)</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.uv.absorptivity}
                        placeholder="e.g. 715"
                        onChange={(e) => setMethods({ ...methods, uv: { ...methods.uv, absorptivity: e.target.value } })}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-xs">
                    <div>
                      <span className="block text-slate-500 font-mono">λmax:</span>
                      <span className={getPlaceholderStyle(methods.uv.lambdaMax)}>{renderFieldValue(methods.uv.lambdaMax)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Solvent:</span>
                      <span className={getPlaceholderStyle(methods.uv.solvent)}>{renderFieldValue(methods.uv.solvent)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Absorptivity:</span>
                      <span className={getPlaceholderStyle(methods.uv.absorptivity)}>{renderFieldValue(methods.uv.absorptivity)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* FTIR Spectroscopy */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                FTIR Peak Assignments
              </h3>
              <div className="space-y-2">
                <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold">Major Infrared Frequencies (cm⁻¹)</span>
                {isEditing ? (
                  <textarea
                    rows={2}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                    placeholder="e.g. 3320 (N-H stretch), 1650 (C=O amide carbonyl stretch)..."
                    value={methods.ftir.peaks}
                    onChange={(e) => setMethods({ ...methods, ftir: { peaks: e.target.value } })}
                  />
                ) : (
                  <CollapsibleTextBox>
                    {renderFieldValue(methods.ftir.peaks)}
                  </CollapsibleTextBox>
                )}
              </div>
            </div>

            {/* NMR Spectroscopy (1H and 13C) */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4 md:col-span-2">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                Nuclear Magnetic Resonance (NMR) Chemical Shifts
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold mb-1">¹H NMR Shifts & Multiplicities</span>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      placeholder="e.g. δ 2.1 (s, 3H, -CH3), δ 6.7 (d, 2H, Ar-H)..."
                      value={methods.nmr1h.shifts}
                      onChange={(e) => setMethods({ ...methods, nmr1h: { shifts: e.target.value } })}
                    />
                  ) : (
                    <CollapsibleTextBox>
                      {renderFieldValue(methods.nmr1h.shifts)}
                    </CollapsibleTextBox>
                  )}
                </div>

                <div>
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold mb-1">¹³C NMR Chemical Shifts</span>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      placeholder="e.g. δ 24.3 (-CH3), δ 115.6 (Ar-CH), δ 168.9 (C=O)..."
                      value={methods.nmr13c.shifts}
                      onChange={(e) => setMethods({ ...methods, nmr13c: { shifts: e.target.value } })}
                    />
                  ) : (
                    <CollapsibleTextBox>
                      {renderFieldValue(methods.nmr13c.shifts)}
                    </CollapsibleTextBox>
                  )}
                </div>
              </div>
            </div>

            {/* Mass Spec & Raman */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4 md:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold mb-1">Mass Spectrum m/z Peaks</span>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      placeholder="Fragments, parent peak, adducts..."
                      value={methods.massSpec.peaks}
                      onChange={(e) => setMethods({ ...methods, massSpec: { ...methods.massSpec, peaks: e.target.value } })}
                    />
                  ) : (
                    <CollapsibleTextBox>
                      {renderFieldValue(methods.massSpec.peaks)}
                    </CollapsibleTextBox>
                  )}
                </div>

                <div>
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold mb-1">Raman Scattering Peaks</span>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      placeholder="Vibrational shift key bands..."
                      value={methods.raman.peaks}
                      onChange={(e) => setMethods({ ...methods, raman: { peaks: e.target.value } })}
                    />
                  ) : (
                    <CollapsibleTextBox>
                      {renderFieldValue(methods.raman.peaks)}
                    </CollapsibleTextBox>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ================= THERMAL & SOLID STATE CATEGORY ================= */}
        {(activeCategory === "All" || activeCategory === "Thermal & Solid State") && (
          <>
            {/* DSC/TGA and XRD */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                Thermal Profiles & DSC/TGA
              </h3>
              {isEditing ? (
                <textarea
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                  placeholder="e.g. Endothermic melting onset at 169°C, complete decomposition at..."
                  value={methods.dscTga.thermalData}
                  onChange={(e) => setMethods({ ...methods, dscTga: { thermalData: e.target.value } })}
                />
              ) : (
                <CollapsibleTextBox>
                  {renderFieldValue(methods.dscTga.thermalData)}
                </CollapsibleTextBox>
              )}
            </div>

            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                X-Ray Powder Diffraction (XRD)
              </h3>
              {isEditing ? (
                <textarea
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                  placeholder="e.g. Crystalline peaks at 2-theta values of 12.1, 15.6, 20.3, 24.5°..."
                  value={methods.xrd.diffractionData}
                  onChange={(e) => setMethods({ ...methods, xrd: { diffractionData: e.target.value } })}
                />
              ) : (
                <CollapsibleTextBox>
                  {renderFieldValue(methods.xrd.diffractionData)}
                </CollapsibleTextBox>
              )}
            </div>

            {/* Dissolution Method */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4 md:col-span-2">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                In-Vitro dissolution testing
              </h3>
              <div className="space-y-3">
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Apparatus</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.dissolution.apparatus}
                        placeholder="e.g. USP Apparatus II (Paddle)"
                        onChange={(e) => setMethods({ ...methods, dissolution: { ...methods.dissolution, apparatus: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Medium</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.dissolution.medium}
                        placeholder="e.g. pH 5.8 Phosphate Buffer"
                        onChange={(e) => setMethods({ ...methods, dissolution: { ...methods.dissolution, medium: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Speed (RPM)</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.dissolution.speed}
                        placeholder="e.g. 50 rpm"
                        onChange={(e) => setMethods({ ...methods, dissolution: { ...methods.dissolution, speed: e.target.value } })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Time Points</span>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                        value={methods.dissolution.time}
                        placeholder="e.g. Q=80% at 30 min"
                        onChange={(e) => setMethods({ ...methods, dissolution: { ...methods.dissolution, time: e.target.value } })}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="block text-slate-500 font-mono">Apparatus:</span>
                      <span className={getPlaceholderStyle(methods.dissolution.apparatus)}>{renderFieldValue(methods.dissolution.apparatus)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Medium:</span>
                      <span className={getPlaceholderStyle(methods.dissolution.medium)}>{renderFieldValue(methods.dissolution.medium)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Speed (RPM):</span>
                      <span className={getPlaceholderStyle(methods.dissolution.speed)}>{renderFieldValue(methods.dissolution.speed)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 font-mono">Time Points:</span>
                      <span className={getPlaceholderStyle(methods.dissolution.time)}>{renderFieldValue(methods.dissolution.time)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* ================= VALIDATION & QUALITY CATEGORY ================= */}
        {(activeCategory === "All" || activeCategory === "Validation & Quality") && (
          <>
            {/* ICH Q2 Validation */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                ICH Q2 Method Validation (LOD, LOQ, Linearity)
              </h3>
              {isEditing ? (
                <textarea
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                  placeholder="LOD, LOQ, Linearity range, system suitability parameters..."
                  value={methods.validation.ichQ2}
                  onChange={(e) => setMethods({ ...methods, validation: { ichQ2: e.target.value } })}
                />
              ) : (
                <CollapsibleTextBox>
                  {renderFieldValue(methods.validation.ichQ2)}
                </CollapsibleTextBox>
              )}
            </div>

            {/* Impurity Profile */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                Impurity Profile & Related Substances
              </h3>
              {isEditing ? (
                <textarea
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                  placeholder="Identity and limits of standard related organic/inorganic impurities..."
                  value={methods.impurityProfile.substances}
                  onChange={(e) => setMethods({ ...methods, impurityProfile: { substances: e.target.value } })}
                />
              ) : (
                <CollapsibleTextBox>
                  {renderFieldValue(methods.impurityProfile.substances)}
                </CollapsibleTextBox>
              )}
            </div>

            {/* Forced Degradation Studies */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4 md:col-span-2">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                Forced Degradation (Stress Studies & degradation paths)
              </h3>
              {isEditing ? (
                <textarea
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                  placeholder="Acid, base, oxidation, thermal, photolytic stress conditions and degradation product findings..."
                  value={methods.forcedDegradation.conditions}
                  onChange={(e) => setMethods({ ...methods, forcedDegradation: { ...methods.forcedDegradation, conditions: e.target.value } })}
                />
              ) : (
                <CollapsibleTextBox>
                  {renderFieldValue(methods.forcedDegradation.conditions)}
                </CollapsibleTextBox>
              )}
            </div>
          </>
        )}
      </div>

      {/* AI-Generated Method Suggestions Section */}
      <div className="border-t border-slate-800/80 pt-8 mt-8 space-y-6">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400" />
            AI-Generated Method Suggestions
          </h3>
          <p className="text-xs text-slate-400 font-normal mt-1 leading-relaxed">
            Generate customized chromatographic, spectroscopic, and validation protocols modeled on this compound's specific functional groups, polarity, and steric parameters.
          </p>
        </div>

        {!suggestions && !suggestionsLoading ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/5 p-6 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-300 font-mono">No Suggestions Generated Yet</h4>
              <p className="text-[11px] text-slate-500 max-w-sm">
                Analyze molecular properties for {drugName} to formulate optimized lab testing protocols.
              </p>
            </div>
            <button
              onClick={generateSuggestions}
              className="mt-2 flex items-center gap-1.5 px-4.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs cursor-pointer transition-all active:scale-95 shadow-md shadow-indigo-950/40 animate-pulse"
            >
              🤖 Generate AI Method Suggestions
            </button>
          </div>
        ) : suggestionsLoading ? (
          <div className="w-full rounded-2xl border border-indigo-500/20 bg-slate-900/10 p-8 flex flex-col items-center justify-center min-h-[180px] animate-pulse space-y-3">
            <div className="relative flex h-5 w-5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-5 w-5 bg-indigo-500"></span>
            </div>
            <div className="text-center space-y-1">
              <span className="text-xs font-bold text-slate-300 font-mono block animate-pulse">PharmaNexus AI Chemist is computing...</span>
              <span className="text-[10px] text-slate-500 block font-sans">Evaluating functional groups, LogP ({drugData.properties.logP}), and MW ({drugData.structure.molecularWeight})</span>
            </div>
          </div>
        ) : suggestionsError ? (
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-rose-400 font-mono">Calculation Failed</h4>
              <p className="text-xs text-slate-400">{suggestionsError}</p>
              <button
                onClick={generateSuggestions}
                className="mt-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
              >
                Retry calculation &rarr;
              </button>
            </div>
          </div>
        ) : (
          <div className="relative rounded-2xl bg-gradient-to-b from-slate-900/30 to-slate-950 border border-slate-800 p-5 sm:p-6 shadow-xl space-y-6 overflow-hidden">
            {/* Header with clear button */}
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4.5 h-4.5 text-emerald-400" />
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">Suggested Protocols for {drugName}</h4>
              </div>
              <button
                type="button"
                onClick={generateSuggestions}
                className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 font-mono hover:underline cursor-pointer flex items-center gap-1"
                title="Recalculate suggestions"
              >
                🔄 Regenerate
              </button>
            </div>

            {/* 4 Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* HPLC Card */}
              <div className="bg-[#090d16] border border-slate-800/80 rounded-2xl overflow-hidden shadow-lg flex flex-col">
                <div className="bg-indigo-950/30 border-b border-indigo-900/40 px-5 py-3.5 flex items-center">
                  <h5 className="text-xs font-bold text-indigo-300 uppercase tracking-widest font-mono flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                    1. Recommended HPLC Method
                  </h5>
                </div>
                <div className="p-5 flex-1 bg-slate-950/20">
                  <MarkdownRenderer text={suggestions.hplc} />
                </div>
              </div>

              {/* UV Card */}
              <div className="bg-[#090d16] border border-slate-800/80 rounded-2xl overflow-hidden shadow-lg flex flex-col">
                <div className="bg-sky-950/30 border-b border-sky-900/40 px-5 py-3.5 flex items-center">
                  <h5 className="text-xs font-bold text-sky-300 uppercase tracking-widest font-mono flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse"></span>
                    2. Recommended UV Analysis
                  </h5>
                </div>
                <div className="p-5 flex-1 bg-slate-950/20">
                  <MarkdownRenderer text={suggestions.uv} />
                </div>
              </div>

              {/* HPTLC Card */}
              <div className="bg-[#090d16] border border-slate-800/80 rounded-2xl overflow-hidden shadow-lg flex flex-col">
                <div className="bg-violet-950/30 border-b border-violet-900/40 px-5 py-3.5 flex items-center">
                  <h5 className="text-xs font-bold text-violet-300 uppercase tracking-widest font-mono flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"></span>
                    3. Recommended HPTLC Method
                  </h5>
                </div>
                <div className="p-5 flex-1 bg-slate-950/20">
                  <MarkdownRenderer text={suggestions.hptlc} />
                </div>
              </div>

              {/* ICH Q2 Card */}
              <div className="bg-[#090d16] border border-slate-800/80 rounded-2xl overflow-hidden shadow-lg flex flex-col">
                <div className="bg-emerald-950/30 border-b border-emerald-900/40 px-5 py-3.5 flex items-center">
                  <h5 className="text-xs font-bold text-emerald-300 uppercase tracking-widest font-mono flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    4. ICH Q2 Method Validation
                  </h5>
                </div>
                <div className="p-5 flex-1 bg-slate-950/20">
                  <MarkdownRenderer text={suggestions.validation} />
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="pt-2 border-t border-slate-800/40 flex items-center gap-2 text-[10px] text-slate-500 font-mono">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500/80 flex-shrink-0" />
              <span>AI-generated suggestions for reference only. Validate experimentally before use.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Markdown formatting renderer helper
function MarkdownRenderer({ text }: { text: string }) {
  if (!text) return null;

  // Sanitize LaTeX notations
  let sanitized = text;
  sanitized = sanitized.split("$\\pi$").join("π");
  sanitized = sanitized.split("$\\lambda_{max}$").join("λmax");
  sanitized = sanitized.split("$\\lambda$").join("λ");
  sanitized = sanitized.split("$R^2$").join("R²");
  sanitized = sanitized.split("$S_N$").join("SN");
  sanitized = sanitized.split("$T_f$").join("Tf");
  sanitized = sanitized.replace(/\$([^\$]+)\$/g, (_, inner) => {
    return inner.replace(/\\/g, "");
  });

  const lines = sanitized.split("\n");
  
  return (
    <div className="space-y-2 text-xs text-slate-300 leading-relaxed font-sans">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        // Check if it's a heading
        if (trimmed.startsWith("###") || trimmed.startsWith("##") || trimmed.startsWith("#")) {
          const headingText = trimmed.replace(/^#+\s*/, "");
          return (
            <h5 key={idx} className="text-xs font-bold text-indigo-300 uppercase tracking-wider font-mono mt-3 mb-1">
              {headingText}
            </h5>
          );
        }

        // Check if it's a list item
        const isBullet = trimmed.startsWith("-") || trimmed.startsWith("*") || trimmed.startsWith("•");
        if (isBullet) {
          const bulletText = trimmed.replace(/^[-*•]\s*/, "");
          return (
            <div key={idx} className="flex items-start gap-2 pl-1 mt-1">
              <span className="text-indigo-400 mt-1 flex-shrink-0 text-[10px]">•</span>
              <span className="flex-1 text-slate-300 leading-relaxed">
                {renderBoldText(bulletText)}
              </span>
            </div>
          );
        }

        return (
          <p key={idx} className="mb-1 text-slate-300 leading-relaxed">
            {renderBoldText(line)}
          </p>
        );
      })}
    </div>
  );
}

// Helper to render **bold** text inline
function renderBoldText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      const boldContent = part.substring(2, part.length - 2);
      return (
        <strong key={index} className="font-semibold text-slate-100 font-sans">
          {boldContent}
        </strong>
      );
    }
    return part;
  });
}
