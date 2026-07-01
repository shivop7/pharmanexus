import React, { useState, useEffect, useRef } from "react";
import MoleculeBackground from "./MoleculeBackground";
import {
  Search,
  X,
  Pill,
  Loader2,
  Sparkles,
  AlertOctagon,
  AlertTriangle,
  Info,
  CheckCircle2,
  Plus,
  Trash2,
  Activity,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  HelpCircle as HelpIcon,
  BookOpen
} from "lucide-react";
import { fetchAutocompleteSuggestions } from "../services/api";
import { motion, AnimatePresence } from "motion/react";

interface InteractionResult {
  drug1: string;
  drug2: string;
  severity: "Severe" | "Moderate" | "Minor" | "No known interaction";
  mechanism: string;
}

export default function InteractionChecker() {
  const [drugs, setDrugs] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  
  // Pool of 15 drug combinations to select 3 randomly on mount
  const [randomPresets] = useState(() => {
    const pool = [
      'Sildenafil + Nitroglycerin',
      'Aspirin + Warfarin + Ibuprofen',
      'Metformin + Contrast Dye',
      'Warfarin + Aspirin',
      'SSRIs + MAOIs',
      'Methotrexate + NSAIDs',
      'Digoxin + Amiodarone',
      'Clopidogrel + Omeprazole',
      'Lithium + NSAIDs',
      'Theophylline + Ciprofloxacin',
      'Warfarin + Fluconazole',
      'ACE Inhibitors + Potassium',
      'Alcohol + Metronidazole',
      'Tramadol + SSRIs',
      'Gentamicin + Furosemide'
    ];
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3).map(comboStr => ({
      label: comboStr,
      list: comboStr.split('+').map(s => s.trim())
    }));
  });
  
  // Checking states
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [interactions, setInteractions] = useState<InteractionResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Autocomplete debouncing
  useEffect(() => {
    if (!inputValue || inputValue.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const list = await fetchAutocompleteSuggestions(inputValue);
        // Exclude already added drugs
        const filtered = list.filter(
          (item) => !drugs.some((d) => d.toLowerCase() === item.toLowerCase())
        );
        setSuggestions(filtered);
      } catch (err) {
        console.error("Autocomplete error:", err);
      } finally {
        setSearchLoading(false);
      }
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [inputValue, drugs]);

  const addDrug = (drugName: string) => {
    const cleaned = drugName.trim();
    if (!cleaned) return;
    if (drugs.some((d) => d.toLowerCase() === cleaned.toLowerCase())) {
      setInputValue("");
      setShowSuggestions(false);
      return;
    }
    if (drugs.length >= 5) {
      setError("Maximum of 5 drugs can be checked simultaneously.");
      return;
    }
    setDrugs([...drugs, cleaned]);
    setInputValue("");
    setShowSuggestions(false);
    setError(null);
  };

  const removeDrug = (index: number) => {
    const updated = [...drugs];
    updated.splice(index, 1);
    setDrugs(updated);
    setInteractions([]); // reset previous results
    setError(null);
  };

  const loadPreset = (presetDrugs: string[]) => {
    setDrugs(presetDrugs);
    setInteractions([]);
    setError(null);
  };

  const checkInteractions = async () => {
    if (drugs.length < 2) {
      setError("Please add at least 2 drugs to check for potential interactions.");
      return;
    }

    setLoading(true);
    setError(null);
    setInteractions([]);

    try {
      // Step 1: Query OpenFDA label API for each drug
      setLoadingStep("Querying FDA labeling drug interactions database...");
      const fdaData: Record<string, string> = {};

      await Promise.all(
        drugs.map(async (drug) => {
          try {
            const url = `https://api.fda.gov/drug/label.json?search=drug_interactions:"${encodeURIComponent(
              drug
            )}"\&limit=1`;
            const response = await fetch(url);
            if (response.ok) {
              const resJson = await response.json();
              const interactionsText = resJson.results?.[0]?.drug_interactions?.[0];
              if (interactionsText) {
                fdaData[drug] = interactionsText.slice(0, 3000); // limit payload size
              }
            }
          } catch (e) {
            console.warn(`FDA API call failed or timed out for drug: ${drug}`, e);
          }
        })
      );

      // Step 2: Send drug names and FDA data to backend for Gemini parsing
      setLoadingStep("Synthesizing chemical interactions with PharmaNexus AI...");
      const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || "";
      const systemPrompt = "You are a clinical pharmacologist. Analyze potential drug-drug interactions between the following drugs: " + drugs.join(", ") + ". For each pair, classify the interaction as: Severe (avoid combination), Moderate (use with caution), Minor (monitor), or No known interaction. Explain the mechanism of each significant interaction in 1-2 sentences.";
      const contents = `Drugs to analyze: ${drugs.join(", ")}\n\nReference FDA Drug-Drug Interaction Info from Label queries:\n${JSON.stringify(fdaData)}`;

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\n${contents}` }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                interactions: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      drug1: { type: "STRING" },
                      drug2: { type: "STRING" },
                      severity: { 
                        type: "STRING", 
                        enum: ["Severe", "Moderate", "Minor", "No known interaction"] 
                      },
                      mechanism: { type: "STRING" }
                    },
                    required: ["drug1", "drug2", "severity", "mechanism"]
                  }
                }
              },
              required: ["interactions"]
            },
          }
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to process request with AI clinical pharmacology model.");
      }

      const resJson = await res.json();
      const text = resJson.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      const parsed = JSON.parse(text);
      if (parsed && Array.isArray(parsed.interactions)) {
        setInteractions(parsed.interactions);
      } else {
        throw new Error("Invalid response format received from AI model.");
      }
    } catch (err: any) {
      console.error("Interactions calculation error:", err);
      setError(err.message || "An unexpected error occurred during database synthesis.");
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  // Helper to retrieve cell details for the matrix
  const getCellInteraction = (d1: string, d2: string): InteractionResult => {
    if (d1.toLowerCase() === d2.toLowerCase()) {
      return {
        drug1: d1,
        drug2: d2,
        severity: "No known interaction",
        mechanism: "Self reference.",
      };
    }

    // Try finding exact pair or reversed pair
    const match = interactions.find(
      (item) =>
        (item.drug1.toLowerCase() === d1.toLowerCase() &&
          item.drug2.toLowerCase() === d2.toLowerCase()) ||
        (item.drug1.toLowerCase() === d2.toLowerCase() &&
          item.drug2.toLowerCase() === d1.toLowerCase())
    );

    return (
      match || {
        drug1: d1,
        drug2: d2,
        severity: "No known interaction",
        mechanism: "No known interactive pathway flagged.",
      }
    );
  };

  // Color config for severity
  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case "Severe":
        return {
          bg: "bg-rose-500/10 hover:bg-rose-500/15 border-rose-500/30 text-rose-400",
          cellBg: "bg-rose-950/40 text-rose-300 border-rose-500/30 font-bold",
          badge: "bg-rose-500/20 text-rose-300 border border-rose-500/30",
          icon: <AlertOctagon className="w-4 h-4 text-rose-400 flex-shrink-0" />,
        };
      case "Moderate":
        return {
          bg: "bg-amber-500/10 hover:bg-amber-500/15 border-amber-500/30 text-amber-400",
          cellBg: "bg-amber-950/35 text-amber-300 border-amber-500/20 font-semibold",
          badge: "bg-amber-500/20 text-amber-300 border border-amber-500/20",
          icon: <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />,
        };
      case "Minor":
        return {
          bg: "bg-yellow-500/5 hover:bg-yellow-500/10 border-yellow-500/20 text-yellow-400",
          cellBg: "bg-yellow-950/20 text-yellow-300 border-yellow-500/10",
          badge: "bg-yellow-500/10 text-yellow-300 border border-yellow-500/10",
          icon: <Info className="w-4 h-4 text-yellow-400 flex-shrink-0" />,
        };
      default:
        return {
          bg: "bg-slate-900/40 border-slate-800 text-slate-400",
          cellBg: "bg-emerald-950/15 text-emerald-400/90 border-slate-800/40",
          badge: "bg-emerald-950/20 text-emerald-400/90 border border-emerald-500/20",
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />,
        };
    }
  };

  // Filter significant interactions (Severe, Moderate, Minor)
  const significantInteractions = interactions.filter(
    (item) => item.severity !== "No known interaction"
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 relative">
      <MoleculeBackground />
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-gradient-to-tr from-[#64FFDA]/5 to-indigo-500/5 blur-[120px] rounded-full pointer-events-none z-0" />
        <div className="relative z-10 flex-1">
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
            <Activity className="w-8 h-8 text-[#64FFDA] drop-shadow-[0_0_8px_rgba(100,255,218,0.3)]" />
            Active Drug-Drug Interaction Checker
          </h1>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Synthesize safe treatment plans by checking pharmacokinetic and pharmacodynamic interactions among up to 5 concurrent compounds.
          </p>
        </div>

        {/* Quick presets */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="text-slate-500 font-mono text-[11px] font-bold uppercase">Clinical Presets:</span>
          {randomPresets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => loadPreset(preset.list)}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg bg-[#112240]/40 border border-slate-800 text-[#64FFDA] hover:text-white hover:bg-indigo-600/20 hover:border-indigo-500/30 text-[11px] font-medium transition-all cursor-pointer disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* SEARCH AND DRUG LIST CHIPS */}
      <div className="pharma-card bg-[#050811] border border-slate-800/80 p-6 rounded-2xl space-y-5" ref={containerRef}>
        <div className="max-w-xl">
          <label className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
            Add Active Drugs / Compounds
          </label>
          <div className="relative h-12 flex items-center bg-slate-900 border border-slate-800 rounded-xl focus-within:border-[#64FFDA]/50 focus-within:shadow-[0_0_12px_rgba(100,255,218,0.1)] transition-all duration-300">
            <div className="pl-3.5 text-slate-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              className="w-full h-full bg-transparent pl-2.5 pr-24 text-white placeholder-slate-500 text-xs sm:text-sm outline-none font-sans font-medium"
              placeholder={drugs.length >= 5 ? "Maximum drugs reached" : "Type active substance (e.g., Warfarin, Aspirin...)"}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && inputValue.trim()) {
                  addDrug(inputValue);
                }
              }}
              disabled={drugs.length >= 5 || loading}
            />
            {searchLoading && (
              <div className="absolute right-14 text-indigo-400">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
            )}
            <button
              onClick={() => addDrug(inputValue)}
              disabled={!inputValue.trim() || drugs.length >= 5 || loading}
              className="absolute right-2 px-3.5 py-1.5 bg-[#64FFDA]/15 hover:bg-[#64FFDA]/25 text-[#64FFDA] disabled:opacity-30 disabled:hover:bg-[#64FFDA]/15 font-bold text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Autocomplete suggestions dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-6 right-6 md:right-auto md:w-[480px] mt-1.5 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-30 divide-y divide-slate-800/50 max-h-[220px] overflow-y-auto">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => addDrug(s)}
                  className="w-full flex items-center gap-2 px-4 py-3 text-xs text-slate-300 hover:bg-slate-800/40 text-left transition-colors font-sans"
                  type="button"
                >
                  <Pill className="w-3.5 h-3.5 text-[#64FFDA] flex-shrink-0" />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* CHIPS AREA */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-mono text-slate-500 font-bold uppercase">
              Current Patient Drug Registry ({drugs.length}/5)
            </h4>
            {drugs.length > 0 && (
              <button
                onClick={() => {
                  setDrugs([]);
                  setInteractions([]);
                  setError(null);
                }}
                className="text-[10px] font-mono text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3 h-3" /> Clear All
              </button>
            )}
          </div>

          {drugs.length === 0 ? (
            <div className="py-6 border border-dashed border-slate-800/60 rounded-xl flex flex-col items-center justify-center text-center text-slate-500">
              <span className="text-xl">🧪</span>
              <p className="text-[11px] font-mono uppercase tracking-wider mt-1.5 font-bold">Registry is empty</p>
              <p className="text-[11px] text-slate-600 max-w-xs mt-0.5 font-sans leading-normal">
                Search and add active ingredients to run cross-referenced FDA & molecular interaction checks.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              <AnimatePresence>
                {drugs.map((drug, index) => (
                  <motion.div
                    key={drug}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0d1527] border border-slate-800 text-slate-200 text-xs font-medium group"
                  >
                    <Pill className="w-3.5 h-3.5 text-[#64FFDA] flex-shrink-0" />
                    <span>{drug}</span>
                    <button
                      onClick={() => removeDrug(index)}
                      className="text-slate-500 hover:text-rose-400 transition-colors ml-1 p-0.5 hover:bg-slate-800/60 rounded cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Action Button */}
        {drugs.length >= 2 && (
          <div className="pt-3 border-t border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[11px] text-slate-400 leading-normal max-w-lg">
              PharmaNexus will compile molecular data, search FDA labels on the fly, and execute high-fidelity interaction diagnostics via clinical LLM models.
            </p>
            <button
              onClick={checkInteractions}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-[#64FFDA] hover:bg-[#50ccae] disabled:bg-slate-800 disabled:text-slate-500 text-[#0A192F] font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-lg active:scale-95 transition-all w-full sm:w-auto flex-shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Analyzing Synergies...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Check Interactions
                </>
              )}
            </button>
          </div>
        )}

        {/* Loading overlay / spinner */}
        {loading && (
          <div className="p-6 border border-dashed border-[#64FFDA]/30 rounded-xl bg-[#64FFDA]/5 flex flex-col items-center justify-center text-center space-y-3.5 animate-pulse">
            <Loader2 className="w-7 h-7 animate-spin text-[#64FFDA]" />
            <div className="space-y-1">
              <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Running Pharmacology Algorithms</h5>
              <p className="text-[11px] text-slate-400 font-sans">{loadingStep}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-300 text-xs flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* MATRIX AND CARDS GRID */}
      {interactions.length > 0 && !loading && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* SYMMETRIC INTERACTION MATRIX */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest font-mono flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#64FFDA]" />
                Interaction Severity Matrix Table
              </h3>
              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> Severe</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Moderate</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-yellow-500" /> Minor</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> None</span>
              </div>
            </div>

            <div className="border border-slate-800/80 rounded-2xl overflow-hidden bg-[#050811] shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-center border-collapse table-fixed">
                  <thead>
                    <tr className="border-b border-slate-800 bg-[#080b14]">
                      <th className="px-4 py-4 text-xs font-mono text-slate-400 font-bold uppercase tracking-wider text-left border-r border-slate-800/80 w-[140px] sm:w-[180px]">
                        Active Substance
                      </th>
                      {drugs.map((d) => (
                        <th key={d} className="px-4 py-4 text-xs font-bold text-slate-200 font-sans truncate" title={d}>
                          {d}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-xs font-sans">
                    {drugs.map((d1) => (
                      <tr key={d1} className="hover:bg-slate-900/10">
                        {/* Row Header */}
                        <td className="px-4 py-3.5 font-bold text-slate-300 font-sans text-left border-r border-slate-800/80 truncate bg-[#080b14]/50" title={d1}>
                          {d1}
                        </td>
                        
                        {/* Cells */}
                        {drugs.map((d2) => {
                          const interaction = getCellInteraction(d1, d2);
                          const isSelf = d1.toLowerCase() === d2.toLowerCase();
                          const style = getSeverityStyle(interaction.severity);
                          
                          return (
                            <td
                              key={d2}
                              className={`px-4 py-4 border-l border-slate-800/40 font-mono text-[10px] transition-all duration-300 ${
                                isSelf ? "bg-[#0c0f1d]/20 text-slate-600 font-light" : style.cellBg
                              }`}
                            >
                              {isSelf ? (
                                <span className="text-slate-600">—</span>
                              ) : (
                                <div className="flex flex-col items-center justify-center gap-1">
                                  <span className="font-bold tracking-wide uppercase text-[9px]">{interaction.severity}</span>
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* DETAILED INTERACTION CARDS */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Pharmacological Interaction Diagnostics
            </h3>

            {significantInteractions.length === 0 ? (
              <div className="p-6 rounded-2xl border border-emerald-500/10 bg-emerald-950/5 text-center flex flex-col items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 animate-pulse mb-3" />
                <h4 className="text-xs font-mono text-emerald-300 uppercase font-bold">No High-Risk Pathways Found</h4>
                <p className="text-xs text-slate-400 max-w-md mt-1.5 leading-relaxed">
                  The clinical models did not detect any known clinically significant (Severe, Moderate, or Minor) interactions for this combined cohort. Always consult an attending physician or clinical board.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {significantInteractions.map((item, index) => {
                  const style = getSeverityStyle(item.severity);
                  return (
                    <div
                      key={index}
                      className={`p-5 rounded-2xl border bg-gradient-to-br from-[#050811] to-[#0a0f1d]/50 hover:shadow-lg transition-all flex flex-col justify-between gap-4 h-full ${style.bg}`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-800/30 pb-2.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-white font-sans">
                            <span className="text-[#64FFDA]">{item.drug1}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                            <span className="text-[#64FFDA]">{item.drug2}</span>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold font-mono uppercase ${style.badge}`}>
                            {item.severity}
                          </span>
                        </div>

                        <div className="flex gap-3 items-start">
                          {style.icon}
                          <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium">
                            {item.mechanism}
                          </p>
                        </div>
                      </div>

                      <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1 border-t border-slate-800/30 pt-2.5">
                        <Activity className="w-3.5 h-3.5 text-[#64FFDA]" /> Pharmacological pathway mapped
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
