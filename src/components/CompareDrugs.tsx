import React, { useState, useEffect, useRef } from "react";
import MoleculeBackground from "./MoleculeBackground";
import {
  Search,
  X,
  Pill,
  Loader2,
  Sparkles,
  ArrowRight,
  FlaskConical,
  Activity,
  ShieldAlert,
  Info,
  Scale,
  Check,
  HelpCircle,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { fetchAutocompleteSuggestions, fetchDrugData } from "../services/api";
import { FullDrugData } from "../types";
import { motion, AnimatePresence } from "motion/react";

// Helper to estimate listed adverse effects count
function getAdverseEffectsCount(adverseEffects: string): number {
  if (!adverseEffects || adverseEffects === "Data not available") return 0;
  // Clean text and split by commas, semicolons, or "and" to count distinct items
  const cleaned = adverseEffects.replace(/clinical trials|clinical studies|adverse reactions|adverse effects/gi, "");
  const parts = cleaned.split(/,|\band\b|;/gi).map(p => p.trim()).filter(p => p.length > 2);
  return Math.max(1, parts.length);
}

// Helper to score Pregnancy Category for safety (higher score is safer)
function getPregnancyCategoryScore(categoryStr: string): number {
  if (!categoryStr || categoryStr === "Data not available") return 3; // neutral default
  const norm = categoryStr.toUpperCase();
  if (norm.includes("CATEGORY A")) return 5;
  if (norm.includes("CATEGORY B")) return 4;
  if (norm.includes("CATEGORY C")) return 3;
  if (norm.includes("CATEGORY D")) return 2;
  if (norm.includes("CATEGORY X")) return 1;
  
  // Regex search for standalone letters A, B, C, D, X
  const match = norm.match(/\b([A-BCDX])\b/);
  if (match) {
    const letter = match[1];
    if (letter === "A") return 5;
    if (letter === "B") return 4;
    if (letter === "C") return 3;
    if (letter === "D") return 2;
    if (letter === "X") return 1;
  }
  return 3; // default neutral
}

// Helper to extract numeric percentage of Bioavailability
function getBioavailabilityNum(bioavailStr: string): number {
  if (!bioavailStr) return 0;
  const match = bioavailStr.match(/(\d+)\s*%/);
  return match ? parseInt(match[1], 10) : 0;
}

function renderMarkdown(text: string): string {
  if (!text) return "";

  // Normalize newlines
  let html = text.replace(/\r\n/g, "\n");

  // Replace **text** with <strong>text</strong>
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

  // Replace ### text with <h3>text</h3>
  html = html.replace(/^### (.*?)$/gm, '<h3 style="font-size: 0.85rem; color: #64FFDA; font-weight: 700; margin-top: 16px; margin-bottom: 8px; display: block;">$1</h3>');

  // Replace ## text with <h2>text</h2> styled similarly
  html = html.replace(/^## (.*?)$/gm, '<h2 style="font-size: 0.85rem; color: #64FFDA; font-weight: 700; margin-top: 16px; margin-bottom: 8px; display: block;">$1</h2>');

  // Replace --- with <hr> styled with border-color #233554
  html = html.replace(/^---$/gm, '<hr style="border-color: #233554; margin: 16px 0;" />');

  // Replace lines starting with * or - with <li>text</li> wrapped in <ul>
  const lines = html.split("\n");
  const resultLines: string[] = [];
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      if (!inList) {
        resultLines.push('<ul style="list-style-type: disc; padding-left: 20px; margin-bottom: 12px; margin-top: 8px;">');
        inList = true;
      }
      const itemContent = trimmed.substring(2);
      resultLines.push(`<li style="margin-bottom: 4px;">${itemContent}</li>`);
    } else {
      if (inList) {
        resultLines.push("</ul>");
        inList = false;
      }
      resultLines.push(line);
    }
  }
  if (inList) {
    resultLines.push("</ul>");
  }

  html = resultLines.join("\n");

  // Replace \n\n with </p><p> to create paragraph breaks
  const blocks = html.split(/\n\n+/);
  const wrappedBlocks = blocks.map(block => {
    const trimmed = block.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("<h2") || trimmed.startsWith("<h3") || trimmed.startsWith("<ul") || trimmed.startsWith("<hr")) {
      return trimmed;
    }
    return `<p style="margin-bottom: 12px; line-height: 1.6;">${trimmed}</p>`;
  });

  return wrappedBlocks.join("\n");
}

interface DrugSearchInputProps {
  label: string;
  placeholder: string;
  query: string;
  setQuery: (val: string) => void;
  error: string | null;
  loading?: boolean;
}

function DrugSearchInput({
  label,
  placeholder,
  query,
  setQuery,
  error,
  loading = false
}: DrugSearchInputProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Autocomplete Suggestions
  useEffect(() => {
    if (!query || query.trim().length < 2 || selectedName === query) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      const list = await fetchAutocompleteSuggestions(query);
      setSuggestions(list.filter((s) => s.toLowerCase() !== query.toLowerCase()));
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [query, selectedName]);

  // Handle click outside suggestions
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleClear = () => {
    setQuery("");
    setSelectedName(null);
    setSuggestions([]);
  };

  return (
    <div className="w-full relative" ref={containerRef}>
      <label className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
        {label}
      </label>
      <div className="relative h-12 flex items-center bg-slate-900 border border-slate-800 rounded-xl focus-within:border-indigo-500/50 focus-within:shadow-[0_0_12px_rgba(99,102,241,0.15)] transition-all duration-300">
        <div className="pl-3 text-slate-500">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          className="w-full h-full bg-transparent pl-2.5 pr-10 text-white placeholder-slate-500 text-xs sm:text-sm outline-none font-sans font-medium"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedName(null);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          disabled={loading}
        />
        
        {loading && (
          <div className="absolute right-12 text-indigo-400">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        )}

        {query && (
          <button
            onClick={handleClear}
            className="absolute right-2 text-slate-500 hover:text-slate-300 p-1 cursor-pointer"
            type="button"
            disabled={loading}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Suggestion list */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-30 divide-y divide-slate-800/50 max-h-[200px] overflow-y-auto">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => {
                setQuery(s);
                setSelectedName(s);
                setShowSuggestions(false);
              }}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 text-xs text-slate-300 hover:bg-slate-800/40 text-left transition-colors font-sans"
              type="button"
            >
              <Pill className="w-3.5 h-3.5 text-[#64FFDA] flex-shrink-0" />
              <span>{s}</span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-1 text-[10px] font-mono font-medium text-rose-400 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" /> {error}
        </p>
      )}
    </div>
  );
}

export default function CompareDrugs() {
  const [drugA, setDrugA] = useState<FullDrugData | null>(null);
  const [drugB, setDrugB] = useState<FullDrugData | null>(null);
  
  const [queryA, setQueryA] = useState("");
  const [queryB, setQueryB] = useState("");
  
  const [compareLoading, setCompareLoading] = useState(false);
  const [errorA, setErrorA] = useState<string | null>(null);
  const [errorB, setErrorB] = useState<string | null>(null);
  const [compareError, setCompareError] = useState<string | null>(null);

  // Pool of 20 drug pairs to select 3 randomly on mount
  const [randomPresets] = useState(() => {
    const pool = [
      { label: 'Aspirin vs Ibuprofen', a: 'Aspirin', b: 'Ibuprofen' },
      { label: 'Metformin vs Glipizide', a: 'Metformin', b: 'Glipizide' },
      { label: 'Sildenafil vs Tadalafil', a: 'Sildenafil', b: 'Tadalafil' },
      { label: 'Atorvastatin vs Rosuvastatin', a: 'Atorvastatin', b: 'Rosuvastatin' },
      { label: 'Omeprazole vs Pantoprazole', a: 'Omeprazole', b: 'Pantoprazole' },
      { label: 'Amoxicillin vs Azithromycin', a: 'Amoxicillin', b: 'Azithromycin' },
      { label: 'Metoprolol vs Atenolol', a: 'Metoprolol', b: 'Atenolol' },
      { label: 'Sertraline vs Fluoxetine', a: 'Sertraline', b: 'Fluoxetine' },
      { label: 'Amlodipine vs Nifedipine', a: 'Amlodipine', b: 'Nifedipine' },
      { label: 'Warfarin vs Rivaroxaban', a: 'Warfarin', b: 'Rivaroxaban' },
      { label: 'Paracetamol vs Aspirin', a: 'Paracetamol', b: 'Aspirin' },
      { label: 'Lisinopril vs Enalapril', a: 'Lisinopril', b: 'Enalapril' },
      { label: 'Cetirizine vs Loratadine', a: 'Cetirizine', b: 'Loratadine' },
      { label: 'Diazepam vs Alprazolam', a: 'Diazepam', b: 'Alprazolam' },
      { label: 'Morphine vs Tramadol', a: 'Morphine', b: 'Tramadol' },
      { label: 'Dexamethasone vs Prednisolone', a: 'Dexamethasone', b: 'Prednisolone' },
      { label: 'Ciprofloxacin vs Levofloxacin', a: 'Ciprofloxacin', b: 'Levofloxacin' },
      { label: 'Metronidazole vs Tinidazole', a: 'Metronidazole', b: 'Tinidazole' },
      { label: 'Gabapentin vs Pregabalin', a: 'Gabapentin', b: 'Pregabalin' },
      { label: 'Losartan vs Valsartan', a: 'Losartan', b: 'Valsartan' }
    ];
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  });

  // Trigger preset load
  const loadPreset = (aName: string, bName: string) => {
    setDrugA(null);
    setDrugB(null);
    setAiResult(null);
    setAiError(null);
    setQueryA(aName);
    setQueryB(bName);
    setErrorA(null);
    setErrorB(null);
    setCompareError(null);
  };

  // AI Compare states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleCompareInitiate = async () => {
    if (!queryA.trim() || !queryB.trim()) return;
    setDrugA(null);
    setDrugB(null);
    setAiResult(null);
    setAiError(null);
    setErrorA(null);
    setErrorB(null);
    setCompareError(null);
    setCompareLoading(true);

    try {
      const [resA, resB] = await Promise.allSettled([
        fetchDrugData(queryA.trim()),
        fetchDrugData(queryB.trim())
      ]);

      let dataA: FullDrugData | null = null;
      let dataB: FullDrugData | null = null;

      if (resA.status === "fulfilled") {
        dataA = resA.value;
        setDrugA(dataA);
        setQueryA(dataA.overview.genericName);
      } else {
        setErrorA(resA.reason?.message || "Drug A not found in registries.");
      }

      if (resB.status === "fulfilled") {
        dataB = resB.value;
        setDrugB(dataB);
        setQueryB(dataB.overview.genericName);
      } else {
        setErrorB(resB.reason?.message || "Drug B not found in registries.");
      }

      if (!dataA || !dataB) {
        setCompareError("Could not fetch comparison data. Please ensure both drug names are spelled correctly.");
      }
    } catch (err: any) {
      console.error("Comparison fetch error:", err);
      setCompareError("An unexpected error occurred while fetching comparison data.");
    } finally {
      setCompareLoading(false);
    }
  };

  const handleAiCompare = async () => {
    if (!drugA || !drugB) return;
    setAiLoading(true);
    setAiResult(null);
    setAiError(null);
    try {
      const prompt = `You are a clinical pharmacologist. Compare these two drugs and provide a structured analysis:

Drug A: ${drugA.overview.genericName}
- Drug Class: ${drugA.overview.drugClass || "N/A"}
- Mechanism: ${drugA.pharmacology.mechanismOfAction || "N/A"}
- Indications: ${drugA.pharmacology.indications || "N/A"}
- Half-life: ${drugA.pk.halfLife || "N/A"}
- Bioavailability: ${drugA.pk.bioavailability || "N/A"}
- Protein Binding: ${drugA.pk.proteinBinding || "N/A"}
- Adverse Effects: ${drugA.pharmacology.adverseEffects || "N/A"}
- Pregnancy Category: ${drugA.pharmacology.pregnancyCategory || "N/A"}

Drug B: ${drugB.overview.genericName}
- Drug Class: ${drugB.overview.drugClass || "N/A"}
- Mechanism: ${drugB.pharmacology.mechanismOfAction || "N/A"}
- Indications: ${drugB.pharmacology.indications || "N/A"}
- Half-life: ${drugB.pk.halfLife || "N/A"}
- Bioavailability: ${drugB.pk.bioavailability || "N/A"}
- Protein Binding: ${drugB.pk.proteinBinding || "N/A"}
- Adverse Effects: ${drugB.pharmacology.adverseEffects || "N/A"}
- Pregnancy Category: ${drugB.pharmacology.pregnancyCategory || "N/A"}

Provide a structured comparison covering: 1) Key similarities, 2) Key differences, 3) Clinical preference — when to choose Drug A over Drug B and vice versa, 4) Safety comparison. Keep it concise and clinically focused.`;

      const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || "";
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2
          }
        })
      });
      if (!response.ok) throw new Error("AI comparison request failed");
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated";
      setAiResult(text);
    } catch (err: any) {
      console.error("AI Compare error:", err);
      setAiError("AI comparison failed. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  // Compare highlighting helpers
  const getCellHighlight = (rowId: string, isDrugA: boolean) => {
    if (!drugA || !drugB) return "neutral";

    if (rowId === "bioavailability") {
      const bioA = getBioavailabilityNum(drugA.pk.bioavailability);
      const bioB = getBioavailabilityNum(drugB.pk.bioavailability);
      if (bioA === 0 || bioB === 0 || bioA === bioB) return "neutral";
      if (isDrugA) {
        return bioA > bioB ? "better" : "worse";
      } else {
        return bioB > bioA ? "better" : "worse";
      }
    }

    if (rowId === "adverse_count") {
      const countA = getAdverseEffectsCount(drugA.pharmacology.adverseEffects);
      const countB = getAdverseEffectsCount(drugB.pharmacology.adverseEffects);
      if (countA === 0 || countB === 0 || countA === countB) return "neutral";
      if (isDrugA) {
        return countA < countB ? "better" : "worse"; // fewer adverse effects is safer
      } else {
        return countB < countA ? "better" : "worse";
      }
    }

    if (rowId === "pregnancy") {
      const scoreA = getPregnancyCategoryScore(drugA.pharmacology.pregnancyCategory);
      const scoreB = getPregnancyCategoryScore(drugB.pharmacology.pregnancyCategory);
      if (scoreA === scoreB) return "neutral";
      if (isDrugA) {
        return scoreA > scoreB ? "better" : "worse"; // higher score is safer
      } else {
        return scoreB > scoreA ? "better" : "worse";
      }
    }

    return "neutral";
  };

  const getHighlightClass = (highlight: "better" | "worse" | "neutral") => {
    if (highlight === "better") {
      return "bg-emerald-950/25 border border-emerald-500/30 text-emerald-300 font-medium";
    }
    if (highlight === "worse") {
      return "bg-rose-950/20 border border-rose-500/20 text-rose-300/90";
    }
    return "bg-[#090d16]/40 border border-slate-800/60 text-slate-300";
  };

  // Check if both drugs are loaded
  const bothLoaded = drugA && drugB;

  return (
    <div className="space-y-8 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 relative">
      <MoleculeBackground />
      
      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-gradient-to-tr from-[#64FFDA]/5 to-indigo-500/5 blur-[120px] rounded-full pointer-events-none z-0" />
        <div className="relative z-10 flex-1">
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
            <Scale className="w-8 h-8 text-[#64FFDA] drop-shadow-[0_0_8px_rgba(100,255,218,0.3)]" />
            Active Pharmaceutical Comparison Tool
          </h1>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Perform side-by-side comparative monograph reviews across PubChem chemical descriptors, ChEMBL profiles, and FDA clinical metrics.
          </p>
        </div>
        
        {/* Chips for fast loading examples */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="text-slate-500 font-mono text-[11px] font-bold uppercase">Quick Presets:</span>
          {randomPresets.map((pair) => (
            <button
              key={pair.label}
              onClick={() => loadPreset(pair.a, pair.b)}
              disabled={compareLoading || aiLoading}
              className="px-3 py-1.5 rounded-lg bg-[#112240]/40 border border-slate-800 text-[#64FFDA] hover:text-white hover:bg-indigo-600/20 hover:border-indigo-500/30 text-[11px] font-medium transition-all cursor-pointer disabled:opacity-50"
            >
              {pair.label}
            </button>
          ))}
        </div>
      </div>

      {/* SEARCH CONSOLE GRID */}
      <div className="pharma-card grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#050811] border border-slate-800/80 p-6 rounded-2xl relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 border border-slate-800 text-indigo-400 font-mono text-xs font-bold shadow-lg z-10 pointer-events-none">
          VS
        </div>

        <DrugSearchInput
          label="Drug A (Reference Compound)"
          placeholder="Type name (e.g., Aspirin, Paracetamol...)"
          query={queryA}
          setQuery={setQueryA}
          error={errorA}
          loading={compareLoading}
        />

        <DrugSearchInput
          label="Drug B (Comparator Compound)"
          placeholder="Type name (e.g., Ibuprofen, Celecoxib...)"
          query={queryB}
          setQuery={setQueryB}
          error={errorB}
          loading={compareLoading}
        />

        {queryA.trim() && queryB.trim() && (
          <div className="col-span-1 md:col-span-2 flex justify-center mt-2">
            <button
              onClick={handleCompareInitiate}
              disabled={compareLoading || !queryA.trim() || !queryB.trim()}
              style={{ padding: "12px", borderRadius: "10px" }}
              className="w-full text-[#0A192F] bg-[#64FFDA] hover:bg-[#52ebd0] disabled:bg-slate-800 disabled:text-slate-500 font-bold text-sm tracking-wide shadow-lg transition-all duration-200 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
            >
              {compareLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Retrieving Comparative Profiles...
                </>
              ) : (
                <>
                  Compare Drugs &rarr;
                </>
              )}
            </button>
          </div>
        )}

        {compareError && (
          <div className="col-span-1 md:col-span-2 mt-2 p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-300 text-xs flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 text-rose-400" />
            <span>{compareError}</span>
          </div>
        )}
      </div>

      {/* MAIN VIEW CONTENT */}
      {bothLoaded ? (
        <div className="space-y-8 animate-fadeIn">
          
          {/* AI COMPARE BUTTON & SECTION */}
          <div className="pharma-card bg-gradient-to-r from-[#112240]/60 to-[#070913]/90 border border-[#64FFDA]/20 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#64FFDA]/5 rounded-full blur-[80px] pointer-events-none" />
            
            <div className="space-y-1.5 flex-1 relative z-10">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#64FFDA] bg-[#64FFDA]/10 px-2.5 py-1 rounded">
                <Sparkles className="w-3 h-3 text-[#64FFDA]" /> Gemini Clinical Synthesis
              </span>
              <h3 className="text-base font-bold text-white font-sans">
                AI Pharmacological Comparison Report
              </h3>
              <p className="text-xs text-slate-400 leading-normal max-w-xl">
                Compare these substances using Gemini 3.5. Generates an evidence-backed analysis summarizing structural, kinetic, and safety trade-offs, concluding with preference recommendations.
              </p>
            </div>

            <button
              onClick={handleAiCompare}
              disabled={aiLoading}
              className="relative z-10 flex items-center justify-center gap-2 px-6 py-3 bg-[#64FFDA] hover:bg-[#50ccae] disabled:bg-slate-800 disabled:text-slate-500 text-[#0A192F] font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-lg active:scale-95 transition-all w-full md:w-auto"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Synthesizing Drug Profiles...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> AI Compare
                </>
              )}
            </button>
          </div>

          {/* AI Compare Results with Motion Animate */}
          <AnimatePresence>
            {(aiResult || aiError) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                {aiResult && (
                  <div className="rounded-2xl border border-indigo-500/20 bg-indigo-950/10 text-slate-200 text-xs sm:text-sm leading-relaxed shadow-inner relative overflow-hidden">
                    <style dangerouslySetInnerHTML={{ __html: `
                      .custom-scrollbar::-webkit-scrollbar {
                        width: 6px;
                      }
                      .custom-scrollbar::-webkit-scrollbar-track {
                        background: transparent;
                      }
                      .custom-scrollbar::-webkit-scrollbar-thumb {
                        background: #233554;
                        border-radius: 9999px;
                      }
                      .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                        background: #64FFDA;
                      }
                    `}} />
                    <div className="absolute top-4 right-4 text-[#64FFDA]">
                      <Check className="w-5 h-5" />
                    </div>
                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-5 pr-10">
                      <div 
                        className="font-medium font-sans text-slate-300"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(aiResult) }}
                      />
                    </div>
                    <div className="text-[10px] font-mono text-indigo-400 border-t border-indigo-900/40 py-2.5 px-5 flex items-center gap-1 bg-indigo-950/20 rounded-b-2xl">
                      <Sparkles className="w-3 h-3 text-[#64FFDA]" /> Report generated in real-time by PharmaNexus AI via Gemini 3.5 Flash
                    </div>
                  </div>
                )}
                
                {aiError && (
                  <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-300 text-xs flex items-center gap-3">
                    <ShieldAlert className="w-5 h-5 flex-shrink-0 text-rose-400" />
                    <span>{aiError}</span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* SIDE-BY-SIDE COMPARISON TABLE */}
          <div className="border border-slate-800/80 rounded-2xl overflow-hidden bg-[#050811] shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse table-fixed">
                <thead>
                  <tr className="border-b border-slate-800 bg-[#080b14]">
                    <th className="w-[180px] sm:w-[240px] px-4 py-4 text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
                      Specification Row
                    </th>
                    <th className="px-4 py-4 text-xs font-bold text-[#64FFDA] border-l border-slate-800 font-sans tracking-wide">
                      A: {drugA.overview.genericName}
                    </th>
                    <th className="px-4 py-4 text-xs font-bold text-[#64FFDA] border-l border-slate-800 font-sans tracking-wide">
                      B: {drugB.overview.genericName}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs font-sans">
                  
                  {/* Molecular Formula */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      Molecular Formula
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-white font-mono font-medium">
                      {drugA.structure.molecularFormula}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-white font-mono font-medium">
                      {drugB.structure.molecularFormula}
                    </td>
                  </tr>

                  {/* Molecular Weight */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      Molecular Weight
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-200 font-mono">
                      {drugA.structure.molecularWeight}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-200 font-mono">
                      {drugB.structure.molecularWeight}
                    </td>
                  </tr>

                  {/* LogP */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      LogP (Lipophilicity)
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-200 font-mono">
                      {drugA.properties.logP}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-200 font-mono">
                      {drugB.properties.logP}
                    </td>
                  </tr>

                  {/* pKa */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      pKa (Ionization Index)
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 leading-relaxed">
                      {drugA.properties.pKa}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 leading-relaxed">
                      {drugB.properties.pKa}
                    </td>
                  </tr>

                  {/* Solubility */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      Solubility
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 leading-relaxed truncate-3-lines">
                      {drugA.properties.solubility}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 leading-relaxed truncate-3-lines">
                      {drugB.properties.solubility}
                    </td>
                  </tr>

                  {/* Melting Point */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      Melting Point
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 font-mono">
                      {drugA.properties.meltingPoint}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 font-mono">
                      {drugB.properties.meltingPoint}
                    </td>
                  </tr>

                  {/* Half-life */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      Half-life
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-200">
                      {drugA.pk.halfLife}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-200">
                      {drugB.pk.halfLife}
                    </td>
                  </tr>

                  {/* Protein Binding */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      Protein Binding
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-200">
                      {drugA.pk.proteinBinding}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-200">
                      {drugB.pk.proteinBinding}
                    </td>
                  </tr>

                  {/* Bioavailability */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono flex items-center gap-1.5">
                      Bioavailability
                      <span className="text-slate-500 font-normal hover:text-[#64FFDA] cursor-help" title="Higher bioavailability represents better absorption. Cell highlighted in green where significantly higher.">
                        <HelpCircle className="w-3.5 h-3.5" />
                      </span>
                    </td>
                    <td className={`px-4 py-3.5 border-l border-slate-800 transition-colors duration-300 ${getHighlightClass(getCellHighlight("bioavailability", true))}`}>
                      {drugA.pk.bioavailability}
                    </td>
                    <td className={`px-4 py-3.5 border-l border-slate-800 transition-colors duration-300 ${getHighlightClass(getCellHighlight("bioavailability", false))}`}>
                      {drugB.pk.bioavailability}
                    </td>
                  </tr>

                  {/* Mechanism of Action */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      Mechanism of Action
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 leading-relaxed text-xs line-clamp-3 hover:line-clamp-none pr-3 py-4">
                      {drugA.pharmacology.mechanismOfAction}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 leading-relaxed text-xs line-clamp-3 hover:line-clamp-none pr-3 py-4">
                      {drugB.pharmacology.mechanismOfAction}
                    </td>
                  </tr>

                  {/* Drug Class */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      Drug Class
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300">
                      {drugA.overview.drugClass || "N/A"}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300">
                      {drugB.overview.drugClass || "N/A"}
                    </td>
                  </tr>

                  {/* ATC Code */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono">
                      ATC Code
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 font-mono">
                      {drugA.overview.atcCode}
                    </td>
                    <td className="px-4 py-3.5 border-l border-slate-800 text-slate-300 font-mono">
                      {drugB.overview.atcCode}
                    </td>
                  </tr>

                  {/* Adverse Effects Count */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono flex items-center gap-1.5">
                      Adverse Effects Listed
                      <span className="text-slate-500 font-normal hover:text-[#64FFDA] cursor-help" title="Fewer reported adverse events represents a safer profile. Cell highlighted in green where count is lower.">
                        <HelpCircle className="w-3.5 h-3.5" />
                      </span>
                    </td>
                    <td className={`px-4 py-3.5 border-l border-slate-800 transition-colors duration-300 ${getHighlightClass(getCellHighlight("adverse_count", true))}`}>
                      <div className="font-semibold">{getAdverseEffectsCount(drugA.pharmacology.adverseEffects)} listed effects</div>
                      <div className="text-[10px] text-slate-400 mt-1 line-clamp-2 hover:line-clamp-none leading-relaxed">
                        {drugA.pharmacology.adverseEffects}
                      </div>
                    </td>
                    <td className={`px-4 py-3.5 border-l border-slate-800 transition-colors duration-300 ${getHighlightClass(getCellHighlight("adverse_count", false))}`}>
                      <div className="font-semibold">{getAdverseEffectsCount(drugB.pharmacology.adverseEffects)} listed effects</div>
                      <div className="text-[10px] text-slate-400 mt-1 line-clamp-2 hover:line-clamp-none leading-relaxed">
                        {drugB.pharmacology.adverseEffects}
                      </div>
                    </td>
                  </tr>

                  {/* Pregnancy Category */}
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-slate-400 font-mono flex items-center gap-1.5">
                      Pregnancy Category
                      <span className="text-slate-500 font-normal hover:text-[#64FFDA] cursor-help" title="FDA Pregnancy Category (A > B > C > D > X in safety). Cell highlighted in green where safety category is superior.">
                        <HelpCircle className="w-3.5 h-3.5" />
                      </span>
                    </td>
                    <td className={`px-4 py-3.5 border-l border-slate-800 transition-colors duration-300 ${getHighlightClass(getCellHighlight("pregnancy", true))}`}>
                      <div className="font-semibold">
                        {drugA.pharmacology.pregnancyCategory.split("...")[0]}
                      </div>
                    </td>
                    <td className={`px-4 py-3.5 border-l border-slate-800 transition-colors duration-300 ${getHighlightClass(getCellHighlight("pregnancy", false))}`}>
                      <div className="font-semibold">
                        {drugB.pharmacology.pregnancyCategory.split("...")[0]}
                      </div>
                    </td>
                  </tr>

                </tbody>
              </table>
            </div>
          </div>

          {/* 2D STRUCTURES SIDE BY SIDE AT BOTTOM */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest font-mono flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-indigo-400" />
              Skeletal Formula Comparisons (2D)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Structure A */}
              <div className="bg-slate-900/20 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-between shadow-xl relative overflow-hidden h-[340px]">
                <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur text-[10px] text-slate-300 px-3 py-1 rounded-full border border-slate-800 font-mono font-bold">
                  2D Structural Formula A
                </div>
                
                <div className="flex-1 flex items-center justify-center w-full mt-6">
                  {drugA.overview.cid && drugA.overview.cid !== "Data not available" ? (
                    <div className="bg-white rounded-lg p-2.5 inline-block">
                      <img
                        src={`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${drugA.overview.cid}/PNG`}
                        alt={`${drugA.overview.genericName} 2D skeletal formula`}
                        className="max-h-40 object-contain mix-blend-multiply transition-transform hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ) : (
                    <span className="text-xs font-mono text-slate-400">Skeletal view not found in PubChem</span>
                  )}
                </div>

                <div className="text-center mt-3">
                  <h4 className="text-sm font-bold text-slate-200">{drugA.overview.genericName}</h4>
                  <span className="text-[10px] font-mono text-slate-400">PubChem CID: {drugA.overview.cid}</span>
                </div>
              </div>

              {/* Structure B */}
              <div className="bg-slate-900/20 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-between shadow-xl relative overflow-hidden h-[340px]">
                <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur text-[10px] text-slate-300 px-3 py-1 rounded-full border border-slate-800 font-mono font-bold">
                  2D Structural Formula B
                </div>
                
                <div className="flex-1 flex items-center justify-center w-full mt-6">
                  {drugB.overview.cid && drugB.overview.cid !== "Data not available" ? (
                    <div className="bg-white rounded-lg p-2.5 inline-block">
                      <img
                        src={`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${drugB.overview.cid}/PNG`}
                        alt={`${drugB.overview.genericName} 2D skeletal formula`}
                        className="max-h-40 object-contain mix-blend-multiply transition-transform hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ) : (
                    <span className="text-xs font-mono text-slate-400">Skeletal view not found in PubChem</span>
                  )}
                </div>

                <div className="text-center mt-3">
                  <h4 className="text-sm font-bold text-slate-200">{drugB.overview.genericName}</h4>
                  <span className="text-[10px] font-mono text-slate-400">PubChem CID: {drugB.overview.cid}</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      ) : (
        /* PLACEHOLDER OR INITIAL STATE */
        <div className="flex flex-col items-center justify-center text-center p-12 border border-dashed border-slate-800 rounded-3xl bg-[#03060f]/40 min-h-[300px]">
          <span className="text-4xl animate-pulse">⚖️</span>
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider font-mono mt-4">Waiting for inputs</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1.5 leading-relaxed">
            Please search and load both Drug A and Drug B compounds above to map side-by-side molecular specifications and clinical properties.
          </p>
        </div>
      )}

    </div>
  );
}
