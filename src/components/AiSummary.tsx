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

        const res = await fetch("/api/gemini/summary", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ drugData: payload }),
        });

        if (!res.ok) {
          throw new Error("Failed to generate AI summary from server");
        }

        const data = await res.json();
        const parsed = parseSummaryText(data.text);

        // Save to cache
        sessionStorage.setItem(cacheKey, JSON.stringify(parsed));
        setSummary(parsed);
      } catch (err: any) {
        console.error("AI summary error:", err);
        setError("AI sync limit reached. Showing high-fidelity structural monograph.");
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

  if (loading) {
    return (
      <div className="w-full rounded-2xl border-2 border-indigo-500/30 bg-[#0e162b] p-6 flex flex-col items-center justify-center min-h-[160px] animate-pulse">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
          </span>
          <span className="text-sm font-medium text-slate-300 font-mono">PharmaNexus AI is analyzing...</span>
        </div>
      </div>
    );
  }

  // Ensure we always have an active summary (using local fallback if needed)
  const activeSummary = summary || getFallbackSummary(drugData);

  return (
    <div className="relative w-full rounded-2xl bg-gradient-to-br from-[#0c1020] to-[#121424] p-5 sm:p-6 border-2 border-indigo-500/20 shadow-xl overflow-hidden shadow-indigo-950/10 transition-all duration-300">
      {/* Decorative backdrop elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>

      {/* Top Header Row with Badge */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold tracking-wider uppercase text-slate-100 font-mono">
            PharmaNexus {error ? "Structural Profile" : "AI Summary"}
          </h3>
        </div>
        {error ? (
          <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
            Monograph Backup
          </div>
        ) : (
          <div className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-500/15 to-purple-500/15 text-indigo-300 text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-indigo-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
            Gemini AI
          </div>
        )}
      </div>

      {/* Structured 4 Sections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        {/* Section 1: Quick Overview */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs sm:text-sm">
            <span className="text-base select-none">🧬</span>
            <span>Quick Overview</span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed font-sans font-normal">
            {activeSummary.overview}
          </p>
        </div>

        {/* Section 2: Clinical Snapshot */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs sm:text-sm">
            <span className="text-base select-none">💊</span>
            <span>Clinical Snapshot</span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed font-sans font-normal">
            {activeSummary.clinical}
          </p>
        </div>

        {/* Section 3: Key Warnings */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-rose-300 font-semibold text-xs sm:text-sm">
            <span className="text-base select-none">⚠️</span>
            <span>Key Warnings</span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed font-sans font-normal">
            {activeSummary.warnings}
          </p>
        </div>

        {/* Section 4: Research Note */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs sm:text-sm">
            <span className="text-base select-none">🔬</span>
            <span>Research Note</span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed font-sans font-normal">
            {activeSummary.research}
          </p>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="border-t border-slate-800/60 pt-3 flex items-center justify-between text-[10px] text-slate-500 font-mono">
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
