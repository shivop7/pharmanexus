import { useState, useEffect } from "react";
import { HelpCircle, Columns, Eye, Sparkles, Bot, AlertCircle, FlaskConical } from "lucide-react";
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

  const getPlaceholderStyle = (val: string) => {
    return val && val.trim().length > 0 ? "text-slate-200" : "text-slate-600 italic font-mono text-xs";
  };

  const renderFieldValue = (val: string) => {
    return val && val.trim().length > 0 ? val : "Data not available";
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

      const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || "";
      const systemPrompt = `You are PharmaNexus AI, an expert analytical chemist and pharmaceutical quality control specialist. Given a drug's structural properties, generate detailed and realistic laboratory testing specifications for UV-Vis spectrophotometry, HPTLC, and Method Validation parameters.

You must generate exactly 3 sections:
1) UV-Vis Wavelength Suggestions: Specify the ideal solvent system (e.g. 0.1N HCl, Methanol, or Phosphate Buffer pH 6.8) and the expected maximum absorption wavelength (lambda_max) with scientific justification based on chromophores.
2) HPTLC Fingerprint Method: Specify stationary phase, precise mobile phase ratio, and expected Rf values for fingerprinting or assay.
3) Validation Targets (LOD/LOQ/Linearity): Provide realistic LOD/LOQ values in mcg/mL, typical linearity range, and precision standards.

Keep each section detailed, highly technical, and formatted as continuous text paragraphs. Use LaTeX-like syntax for chemical formulas or symbols where appropriate.`;

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nDrug Data:\n${JSON.stringify(payload)}` }] }],
          generationConfig: {
            temperature: 0.2
          }
        })
      });

      if (!res.ok) {
        throw new Error("Failed to contact suggestion server");
      }

      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = parseSuggestionsText(text);
      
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 text-xs">
                  <div className="sm:col-span-2">
                    <span className="block text-slate-500 font-mono">Column:</span>
                    <span className={getPlaceholderStyle(analytical.hplc.column)}>{renderFieldValue(analytical.hplc.column)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Mobile Phase:</span>
                    <span className={getPlaceholderStyle(analytical.hplc.mobilePhase)}>{renderFieldValue(analytical.hplc.mobilePhase)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Flow Rate:</span>
                    <span className={getPlaceholderStyle(analytical.hplc.flowRate)}>{renderFieldValue(analytical.hplc.flowRate)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Detection:</span>
                    <span className={getPlaceholderStyle(analytical.hplc.detection)}>{renderFieldValue(analytical.hplc.detection)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Retention Time:</span>
                    <span className={getPlaceholderStyle(analytical.hplc.retentionTime)}>{renderFieldValue(analytical.hplc.retentionTime)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* UPLC Method */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                UPLC Method Development
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 text-xs">
                  <div className="sm:col-span-2">
                    <span className="block text-slate-500 font-mono">Column:</span>
                    <span className={getPlaceholderStyle(analytical.uplc.column)}>{renderFieldValue(analytical.uplc.column)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Mobile Phase:</span>
                    <span className={getPlaceholderStyle(analytical.uplc.mobilePhase)}>{renderFieldValue(analytical.uplc.mobilePhase)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Flow Rate:</span>
                    <span className={getPlaceholderStyle(analytical.uplc.flowRate)}>{renderFieldValue(analytical.uplc.flowRate)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Detection:</span>
                    <span className={getPlaceholderStyle(analytical.uplc.detection)}>{renderFieldValue(analytical.uplc.detection)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Retention Time:</span>
                    <span className={getPlaceholderStyle(analytical.uplc.retentionTime)}>{renderFieldValue(analytical.uplc.retentionTime)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* HPTLC Method */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                HPTLC Fingerprinting
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 text-xs">
                  <div>
                    <span className="block text-slate-500 font-mono">Stationary Phase:</span>
                    <span className={getPlaceholderStyle(analytical.hptlc.stationaryPhase)}>{renderFieldValue(analytical.hptlc.stationaryPhase)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Mobile Phase:</span>
                    <span className={getPlaceholderStyle(analytical.hptlc.mobilePhase)}>{renderFieldValue(analytical.hptlc.mobilePhase)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Rf Value:</span>
                    <span className={getPlaceholderStyle(analytical.hptlc.rfValue)}>{renderFieldValue(analytical.hptlc.rfValue)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Detection:</span>
                    <span className={getPlaceholderStyle(analytical.hptlc.detection)}>{renderFieldValue(analytical.hptlc.detection)}</span>
                  </div>
                </div>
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
                  <p className={`text-xs leading-relaxed ${getPlaceholderStyle(analytical.tlc.details)}`}>
                    {renderFieldValue(analytical.tlc.details)}
                  </p>
                </div>

                {/* GC */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold">GC Parameters & Carrier Gas</span>
                  <p className={`text-xs leading-relaxed ${getPlaceholderStyle(analytical.gc.parameters)}`}>
                    {renderFieldValue(analytical.gc.parameters)}
                  </p>
                </div>

                {/* LC-MS/MS */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold">LC-MS/MS Ion Transitions</span>
                  <p className={`text-xs leading-relaxed ${getPlaceholderStyle(analytical.lcms.conditions)}`}>
                    {renderFieldValue(analytical.lcms.conditions)}
                  </p>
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
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-xs">
                  <div>
                    <span className="block text-slate-500 font-mono">λmax:</span>
                    <span className={getPlaceholderStyle(analytical.uv.lambdaMax)}>{renderFieldValue(analytical.uv.lambdaMax)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Solvent:</span>
                    <span className={getPlaceholderStyle(analytical.uv.solvent)}>{renderFieldValue(analytical.uv.solvent)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Absorptivity:</span>
                    <span className={getPlaceholderStyle(analytical.uv.absorptivity)}>{renderFieldValue(analytical.uv.absorptivity)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* FTIR Spectroscopy */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                FTIR Peak Assignments
              </h3>
              <div className="space-y-2">
                <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold">Major Infrared Frequencies (cm⁻¹)</span>
                <CollapsibleTextBox>
                  {renderFieldValue(analytical.ftir.peaks)}
                </CollapsibleTextBox>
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
                  <CollapsibleTextBox>
                    {renderFieldValue(analytical.nmr1h.shifts)}
                  </CollapsibleTextBox>
                </div>

                <div>
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold mb-1">¹³C NMR Chemical Shifts</span>
                  <CollapsibleTextBox>
                    {renderFieldValue(analytical.nmr13c.shifts)}
                  </CollapsibleTextBox>
                </div>
              </div>
            </div>

            {/* Mass Spec & Raman */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4 md:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold mb-1">Mass Spectrum m/z Peaks</span>
                  <CollapsibleTextBox>
                    {renderFieldValue(analytical.massSpec.peaks)}
                  </CollapsibleTextBox>
                </div>

                <div>
                  <span className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider font-semibold mb-1">Raman Scattering Peaks</span>
                  <CollapsibleTextBox>
                    {renderFieldValue(analytical.raman.peaks)}
                  </CollapsibleTextBox>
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
              <CollapsibleTextBox>
                {renderFieldValue(analytical.dscTga.thermalData)}
              </CollapsibleTextBox>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                X-Ray Powder Diffraction (XRD)
              </h3>
              <CollapsibleTextBox>
                {renderFieldValue(analytical.xrd.diffractionData)}
              </CollapsibleTextBox>
            </div>

            {/* Dissolution Method */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4 md:col-span-2">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                In-Vitro dissolution testing
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="block text-slate-500 font-mono">Apparatus:</span>
                    <span className={getPlaceholderStyle(analytical.dissolution.apparatus)}>{renderFieldValue(analytical.dissolution.apparatus)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Medium:</span>
                    <span className={getPlaceholderStyle(analytical.dissolution.medium)}>{renderFieldValue(analytical.dissolution.medium)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Speed (RPM):</span>
                    <span className={getPlaceholderStyle(analytical.dissolution.speed)}>{renderFieldValue(analytical.dissolution.speed)}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-mono">Time Points:</span>
                    <span className={getPlaceholderStyle(analytical.dissolution.time)}>{renderFieldValue(analytical.dissolution.time)}</span>
                  </div>
                </div>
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
              <CollapsibleTextBox>
                {renderFieldValue(analytical.validation.ichQ2)}
              </CollapsibleTextBox>
            </div>

            {/* Impurity Profile */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                Impurity Profile & Related Substances
              </h3>
              <CollapsibleTextBox>
                {renderFieldValue(analytical.impurityProfile.substances)}
              </CollapsibleTextBox>
            </div>

            {/* Forced Degradation Studies */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4 md:col-span-2">
              <h3 className="text-sm font-semibold text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-800/80 pb-2">
                Forced Degradation (Stress Studies & degradation paths)
              </h3>
              <CollapsibleTextBox>
                {renderFieldValue(analytical.forcedDegradation.conditions)}
              </CollapsibleTextBox>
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
