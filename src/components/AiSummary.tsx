import { useState, useEffect } from "react";
import { FullDrugData } from "../types";
import { Sparkles, AlertCircle } from "lucide-react";

interface AiSummaryProps {
  drugData: FullDrugData;
}

interface ParsedSummary {
  overview: string;
  clinical: string;
  warnings: string;
  research: string;
}

export default function AiSummary({ drugData }: AiSummaryProps) {
  const [summary, setSummary] = useState<ParsedSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Reset expanded state when changing drugs
  useEffect(() => {
    setIsExpanded(false);
  }, [drugData]);

  const drugName = drugData.overview.genericName;

  const getFallbackSummary = (data: FullDrugData): ParsedSummary => {
    return {
      overview: `${data.overview.genericName} (${data.overview.brandNames?.join(", ") || "generic"}) is a pharmaceutical agent of the class ${data.overview.drugClass || "N/A"}. It features an ATC code of ${data.overview.atcCode || "N/A"} and IUPAC name "${data.overview.iupacName || "N/A"}".`,
      clinical: data.pharmacology.indications 
        ? `${data.pharmacology.indications} Mechanism of action: ${data.pharmacology.mechanismOfAction || "Therapeutic biochemical targeting under clinical review."}`
        : "Therapeutic clinical applications and biological pharmacokinetic mechanism of action are referenced in molecular databases.",
      warnings: data.pharmacology.contraindications || data.pharmacology.adverseEffects
        ? `Primary contraindications include: ${data.pharmacology.contraindications || "None documented"}. Essential safety considerations: ${data.pharmacology.adverseEffects || "Review full prescribing information before initiation."}`
        : "Clinical safety precautions and adverse effect monitoring. Monitor patient tolerance, toxicological markers, and systemic clearance carefully.",
      research: data.pharmacology.description 
        ? data.pharmacology.description
        : `Active drug research monograph. Properties such as LogP (${data.properties.logP || "N/A"}), molecular formula ${data.structure.molecularFormula || "N/A"}, and weight ${data.structure.molecularWeight || "N/A"} support target interaction profiling.`
    };
  };

  useEffect(() => {
    console.log("Checking Gemini API key configuration:", (import.meta as any).env?.VITE_GEMINI_API_KEY ? "Loaded successfully" : "Not found in environment");
  }, []);

  useEffect(() => {
    const fetchAiSummary = async () => {
      // 1. Check sessionStorage cache first
      const cacheKey = `phNexus_ai_summary_${drugName.toLowerCase()}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          setSummary(JSON.parse(cached));
          setError(null);
          return;
        } catch (e) {
          console.warn("Failed to parse cached AI summary:", e);
        }
      }

      // 2. Fetch from proxy backend
      setLoading(true);
      setError(null);
      try {
        // Construct clean payload with relevant fields as requested
        const payload = {
          name: drugData.overview.genericName,
          brandNames: drugData.overview.brandNames,
          formula: drugData.structure.molecularFormula,
          mechanismOfAction: drugData.pharmacology.mechanismOfAction,
          indications: drugData.pharmacology.indications,
          adverseEffects: drugData.pharmacology.adverseEffects,
          pharmacology: drugData.pharmacology.description
        };

        const systemPrompt = "You are PharmaNexus AI, a pharmaceutical expert assistant. Given the following drug data, generate a structured summary with exactly 4 sections: 1) Quick Overview: 2-3 sentences explaining what this drug is in plain English. 2) Clinical Snapshot: What conditions it treats, how it works in the body. 3) Key Warnings: The 3 most important safety considerations. 4) Research Note: One interesting pharmacological or clinical fact about this drug. Keep each section concise — maximum 3 sentences each. Format as clean readable paragraphs, no bullet points.";

        const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || "";
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\nDrug Data:\n${JSON.stringify(payload)}` }] }],
            generationConfig: {
              temperature: 0.2,
            },
          }),
        });

        if (!res.ok) {
          throw new Error("Failed to generate AI summary from Gemini API");
        }

        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const parsed = parseSummaryText(text);

        // Save to cache
        sessionStorage.setItem(cacheKey, JSON.stringify(parsed));
        setSummary(parsed);
      } catch (err: any) {
        console.error("AI summary error:", err);
        setError("AI features unavailable — check API key configuration");
        setSummary(getFallbackSummary(drugData));
      } finally {
        setLoading(false);
      }
    };

    fetchAiSummary();
  }, [drugName, drugData]);

  // Robust parser to extract sections: 1) Quick Overview, 2) Clinical Snapshot, 3) Key Warnings, 4) Research Note
  const parseSummaryText = (text: string): ParsedSummary => {
    const sections: ParsedSummary = {
      overview: "",
      clinical: "",
      warnings: "",
      research: "",
    };

    const overviewMatch = text.match(/(?:1\)?\s*|#*\s*)Quick Overview:?\*?\*?\s*([\s\S]*?)(?=(?:2\)?\s*|#*\s*)Clinical Snapshot|$)/i);
    const clinicalMatch = text.match(/(?:2\)?\s*|#*\s*)Clinical Snapshot:?\*?\*?\s*([\s\S]*?)(?=(?:3\)?\s*|#*\s*)Key Warnings|$)/i);
    const warningsMatch = text.match(/(?:3\)?\s*|#*\s*)Key Warnings:?\*?\*?\s*([\s\S]*?)(?=(?:4\)?\s*|#*\s*)Research Note|$)/i);
    const researchMatch = text.match(/(?:4\)?\s*|#*\s*)Research Note:?\*?\*?\s*([\s\S]*?)$/i);

    sections.overview = overviewMatch ? overviewMatch[1].trim() : "";
    sections.clinical = clinicalMatch ? clinicalMatch[1].trim() : "";
    sections.warnings = warningsMatch ? warningsMatch[1].trim() : "";
    sections.research = researchMatch ? researchMatch[1].trim() : "";

    // Fallback if structured regex fails
    if (!sections.overview && !sections.clinical && !sections.warnings && !sections.research) {
      const parts = text.split(/(?=\d\)\s+|Quick Overview:|Clinical Snapshot:|Key Warnings:|Research Note:)/i);
      let currentKey: 'overview' | 'clinical' | 'warnings' | 'research' | null = null;
      for (const part of parts) {
        const trimmed = part.trim();
        if (!trimmed) continue;
        if (/Quick Overview/i.test(trimmed)) {
          currentKey = 'overview';
          sections.overview = trimmed.replace(/^.*Quick Overview:?\s*/i, '');
        } else if (/Clinical Snapshot/i.test(trimmed)) {
          currentKey = 'clinical';
          sections.clinical = trimmed.replace(/^.*Clinical Snapshot:?\s*/i, '');
        } else if (/Key Warnings/i.test(trimmed)) {
          currentKey = 'warnings';
          sections.warnings = trimmed.replace(/^.*Key Warnings:?\s*/i, '');
        } else if (/Research Note/i.test(trimmed)) {
          currentKey = 'research';
          sections.research = trimmed.replace(/^.*Research Note:?\s*/i, '');
        } else if (currentKey) {
          sections[currentKey] += "\n" + trimmed;
        }
      }
    }

    const sanitize = (val: string) => {
      return val
        .replace(/^[*:\s\-\d\)]+/, '') // remove leading characters
        .replace(/\*\*+/g, '') // remove extra asterisks
        .trim();
    };

    return {
      overview: sanitize(sections.overview) || "Comprehensive pharmaceutical overview of the compound is currently being analyzed.",
      clinical: sanitize(sections.clinical) || "Indicated therapeutic applications and biological mechanisms of action.",
      warnings: sanitize(sections.warnings) || "Essential contraindications, toxicological parameters, and clinical safety precautions.",
      research: sanitize(sections.research) || "Recent literature citations, regulatory milestones, or chemical design highlights."
    };
  };

  // Ensure we always have an active summary (using local fallback if needed)
  const activeSummary = summary || getFallbackSummary(drugData);

  return (
    <div className={`relative w-full rounded-2xl bg-gradient-to-br from-[#0c1020] to-[#121424] p-5 sm:p-6 shadow-xl overflow-hidden shadow-indigo-950/10 transition-all duration-300 ${
      loading ? "animate-border-glow-shimmer border-2" : "border-2 border-indigo-500/20"
    }`}>
      {/* Decorative backdrop elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>

      {/* Top Header Row with Badge */}
      <div className="flex items-center justify-between mb-5 relative z-10">
        <div className="flex items-center gap-2">
          <Sparkles className={`w-4 h-4 text-indigo-400 ${loading ? "animate-spin" : ""}`} />
          <h3 className="text-sm font-bold tracking-wider uppercase text-slate-100 font-mono">
            {loading ? "AI Parsing Monograph..." : `PharmaNexus ${error ? "Structural Profile" : "AI Summary"}`}
          </h3>
        </div>
        {loading ? (
          <div className="flex items-center gap-1.5 bg-[#64FFDA]/10 text-[#64FFDA] text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-[#64FFDA]/20">
            <span className="w-1.5 h-1.5 rounded-full bg-[#64FFDA] animate-ping"></span>
            Syncing...
          </div>
        ) : error ? (
          <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
            Monograph Backup
          </div>
        ) : (
          <div className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-500/15 to-purple-500/15 text-indigo-300 text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-indigo-500/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400"></span>
            </span>
            Gemini AI
          </div>
        )}
      </div>

      {/* Structured Content Container with transition-all */}
      <div className="relative z-10">
        <div 
          className="transition-all duration-500 ease-in-out overflow-hidden relative"
          style={{ maxHeight: isExpanded ? "1000px" : "140px" }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5 pb-4">
            {/* Section 1: Quick Overview */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs sm:text-sm">
                <span className="text-base select-none">🧬</span>
                <span>Quick Overview</span>
              </div>
              {loading ? (
                <div className="space-y-2 animate-pulse mt-2">
                  <div className="h-3.5 bg-slate-800/60 rounded w-full"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-11/12"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-4/5"></div>
                </div>
              ) : (
                <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed font-sans font-normal">
                  {activeSummary.overview}
                </p>
              )}
            </div>

            {/* Section 2: Clinical Snapshot */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs sm:text-sm">
                <span className="text-base select-none">💊</span>
                <span>Clinical Snapshot</span>
              </div>
              {loading ? (
                <div className="space-y-2 animate-pulse mt-2">
                  <div className="h-3.5 bg-slate-800/60 rounded w-full"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-11/12"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-4/5"></div>
                </div>
              ) : (
                <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed font-sans font-normal">
                  {activeSummary.clinical}
                </p>
              )}
            </div>

            {/* Section 3: Key Warnings */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-rose-300 font-semibold text-xs sm:text-sm">
                <span className="text-base select-none">⚠️</span>
                <span>Key Warnings</span>
              </div>
              {loading ? (
                <div className="space-y-2 animate-pulse mt-2">
                  <div className="h-3.5 bg-slate-800/60 rounded w-full"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-11/12"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-4/5"></div>
                </div>
              ) : (
                <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed font-sans font-normal">
                  {activeSummary.warnings}
                </p>
              )}
            </div>

            {/* Section 4: Research Note */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs sm:text-sm">
                <span className="text-base select-none">🔬</span>
                <span>Research Note</span>
              </div>
              {loading ? (
                <div className="space-y-2 animate-pulse mt-2">
                  <div className="h-3.5 bg-slate-800/60 rounded w-full"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-11/12"></div>
                  <div className="h-3.5 bg-slate-800/60 rounded w-4/5"></div>
                </div>
              ) : (
                <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed font-sans font-normal">
                  {activeSummary.research}
                </p>
              )}
            </div>
          </div>

          {/* Smooth gradient fade overlay at the bottom of the card when collapsed */}
          <div className={`absolute bottom-0 left-0 right-0 h-[60px] bg-gradient-to-t from-[#0f1224] to-transparent pointer-events-none transition-opacity duration-500 ${isExpanded ? "opacity-0" : "opacity-100"}`} />
        </div>
      </div>

      {/* Centered Read More / Show Less Toggle Button (hidden during loading) */}
      {!loading && (
        <div className="flex justify-center mt-3 mb-4 relative z-20">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="px-4 py-1.5 rounded-full border border-[#64FFDA]/30 hover:border-[#64FFDA] bg-[#64FFDA]/5 hover:bg-[#64FFDA]/15 text-[#64FFDA] font-mono text-xs font-bold transition-all duration-300 active:scale-95 cursor-pointer flex items-center gap-1.5 shadow-[0_4px_12px_rgba(100,255,218,0.05)]"
          >
            {isExpanded ? (
              <>
                <span>Show Less</span>
                <span>↑</span>
              </>
            ) : (
              <>
                <span>Read Full AI Summary</span>
                <span>↓</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Footer Disclaimer */}
      <div className="border-t border-slate-800/60 pt-3 mt-1 flex items-center justify-between text-[10px] text-slate-500 font-mono relative z-10">
        <span className="flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            {error ? error : "AI-generated summary for educational reference only. Always consult official sources."}
          </span>
        </span>
      </div>
    </div>
  );
}
