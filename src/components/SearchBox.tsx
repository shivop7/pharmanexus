import React, { useState, useEffect, useRef } from "react";
import { Search, X, Pill, AlertTriangle, Hexagon, Loader2, ChevronDown, Award, Activity, Sparkles, Shield, Calendar, Building, Tag } from "lucide-react";
import { fetchAutocompleteSuggestions } from "../services/api";

interface SearchBoxProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  searchError: string | null;
  onOpenDrawModal: () => void;
}

interface LatestApprovalItem {
  name: string;
  genericName?: string;
  date: string;
  manufacturer: string;
  therapeuticClass: string;
}

const DRUG_POOL = [
  "Aspirin", "Ibuprofen", "Paracetamol", "Amoxicillin", "Ciprofloxacin",
  "Atorvastatin", "Metoprolol", "Sertraline", "Alprazolam", "Dexamethasone",
  "Prednisolone", "Vitamin C", "Folic Acid", "Metformin", "Omeprazole",
  "Sildenafil", "Morphine", "Caffeine", "Warfarin", "Lisinopril",
  "Gabapentin", "Amlodipine", "Cetirizine", "Azithromycin", "Pantoprazole",
  "Losartan", "Tramadol", "Simvastatin", "Levothyroxine", "Albuterol"
];

const FALLBACK_APPROVALS: LatestApprovalItem[] = [
  { name: "Donanemab", date: "Jul 2, 2024", manufacturer: "Eli Lilly", therapeuticClass: "Amyloid Beta-Directed Antibody" },
  { name: "Resmetirom", date: "Mar 14, 2024", manufacturer: "Madrigal Pharmaceuticals", therapeuticClass: "Thyroid Hormone Receptor-beta Agonist" },
  { name: "Zuranolone", date: "Aug 4, 2023", manufacturer: "Sage Therapeutics", therapeuticClass: "GABA-A Receptor Positive Modulator" },
  { name: "Lecanemab", date: "Jul 6, 2023", manufacturer: "Eisai / Biogen", therapeuticClass: "Amyloid Beta-Directed Antibody" },
  { name: "Pegcetacoplan", date: "Feb 17, 2023", manufacturer: "Apellis Pharmaceuticals", therapeuticClass: "Complement C3 Inhibitor" }
];

export default function SearchBox({ onSearch, isLoading, searchError, onOpenDrawModal }: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const [exampleDrugs] = useState<string[]>(() => {
    // Select exactly 4 random drugs from the pool of 30 drugs
    const shuffled = [...DRUG_POOL].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 4);
  });
  
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // FDA Approvals state with 24h caching
  const [latestApprovals, setLatestApprovals] = useState<LatestApprovalItem[]>([]);
  const [approvalsLoading, setApprovalsLoading] = useState(false);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>("");
  const [isViewAllOpen, setIsViewAllOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchLatestApprovals = async () => {
      setApprovalsLoading(true);
      try {
        const cacheKey = "phNexus_latest_approvals_cache";
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            const cacheTime = parsed.timestamp || 0;
            // 24 hours
            if (Date.now() - cacheTime < 86400000 && Array.isArray(parsed.data) && parsed.data.length > 0) {
              if (isMounted) {
                setLatestApprovals(parsed.data);
                setLastUpdatedTime(parsed.lastUpdated || new Date(cacheTime).toLocaleString());
                setApprovalsLoading(false);
                return;
              }
            }
          } catch (e) {
            console.error("Failed to parse cached approvals:", e);
          }
        }

        // Fetch from OpenFDA (25 items for rich list)
        const res = await fetch("https://api.fda.gov/drug/label.json?sort=effective_time:desc&limit=25");
        if (!res.ok) {
          throw new Error(`Failed to fetch from openFDA: ${res.status}`);
        }
        const json = await res.json();
        
        const parsedItems: LatestApprovalItem[] = [];
        const seenNames = new Set<string>();

        if (json.results && Array.isArray(json.results)) {
          for (const item of json.results) {
            const brandName = item.openfda?.brand_name?.[0];
            const genericName = item.openfda?.generic_name?.[0];
            
            if (!brandName && !genericName) continue;

            const name = brandName 
              ? brandName.split(" ").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ")
              : genericName
                ? genericName.split(" ").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ")
                : "Unknown Drug";

            const normalized = name.toLowerCase().trim();
            if (seenNames.has(normalized)) continue;
            seenNames.add(normalized);

            // Date formatting
            const rawDate = item.effective_time || "";
            let formattedDate = "Approved Recently";
            if (rawDate && rawDate.length === 8) {
              const y = rawDate.slice(0, 4);
              const m = parseInt(rawDate.slice(4, 6), 10);
              const d = parseInt(rawDate.slice(6, 8), 10);
              const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
              if (m >= 1 && m <= 12) {
                formattedDate = `${months[m - 1]} ${d}, ${y}`;
              }
            }

            // Manufacturer
            const manufacturer = item.openfda?.manufacturer_name?.[0]
              ? item.openfda.manufacturer_name[0].split(" ").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ")
              : "Unknown Sponsor";

            // Therapeutic class
            let therapeuticClass = "Therapeutic Class N/A";
            const tcList = [
              ...(item.openfda?.pharm_class_tc || []),
              ...(item.openfda?.pharm_class_epc || []),
              ...(item.openfda?.pharm_class_cs || [])
            ];
            if (tcList.length > 0) {
              const rawClass = tcList[0];
              const cleanClass = rawClass.replace(/\s*\[.*?\]\s*/g, "").trim();
              if (cleanClass) {
                therapeuticClass = cleanClass.split(" ").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
              }
            }

            parsedItems.push({
              name,
              genericName: genericName ? genericName.split(" ").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ") : undefined,
              date: formattedDate,
              manufacturer,
              therapeuticClass
            });
          }
        }

        if (parsedItems.length === 0) {
          throw new Error("No items could be parsed from openFDA response");
        }

        const formattedNow = new Date().toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });

        const cacheData = {
          timestamp: Date.now(),
          data: parsedItems,
          lastUpdated: formattedNow
        };

        localStorage.setItem(cacheKey, JSON.stringify(cacheData));

        if (isMounted) {
          setLatestApprovals(parsedItems);
          setLastUpdatedTime(formattedNow);
        }
      } catch (err) {
        console.error("Could not fetch from openFDA, using fallback approvals:", err);
        if (isMounted) {
          setLatestApprovals(FALLBACK_APPROVALS);
          setLastUpdatedTime("Offline Fallback");
        }
      } finally {
        if (isMounted) setApprovalsLoading(false);
      }
    };

    fetchLatestApprovals();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch autocomplete suggestions as user types
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      const list = await fetchAutocompleteSuggestions(query);
      setSuggestions(list.filter((s) => s.toLowerCase() !== query.toLowerCase()));
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  // Click outside suggestions list to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setShowSuggestions(false);
    onSearch(trimmed);
  };

  const handleSuggestionClick = (val: string) => {
    setQuery(val);
    setShowSuggestions(false);
    onSearch(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter") {
      if (activeSuggestionIndex >= 0 && activeSuggestionIndex < suggestions.length) {
        e.preventDefault();
        handleSuggestionClick(suggestions[activeSuggestionIndex]);
      }
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="w-full relative select-none" ref={containerRef}>
      
      {/* BACKGROUND DRIFTING MOLECULE SHAPES (Opacity max 0.06, subtle, non-distracting) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Shape 1 */}
        <div className="absolute top-[8%] left-[5%] animate-drift-slow-1 opacity-[0.05]">
          <Hexagon className="w-14 h-14 text-[#64FFDA]" strokeWidth={1} />
        </div>
        {/* Shape 2 */}
        <div className="absolute top-[35%] right-[8%] animate-drift-slow-2 opacity-[0.04]">
          <Hexagon className="w-20 h-20 text-[#64FFDA]" strokeWidth={0.8} />
        </div>
        {/* Shape 3 */}
        <div className="absolute bottom-[20%] left-[10%] animate-drift-slow-1 opacity-[0.04] flex items-center gap-1.5">
          <div className="w-3.5 h-3.5 rounded-full border border-[#64FFDA]" />
          <div className="w-6 h-[1px] bg-[#64FFDA]" />
          <div className="w-3.5 h-3.5 rounded-full border border-[#64FFDA]" />
        </div>
        {/* Shape 4 */}
        <div className="absolute top-[60%] right-[15%] animate-drift-slow-2 opacity-[0.05]">
          <Hexagon className="w-12 h-12 text-[#64FFDA]" strokeWidth={1.2} />
        </div>
        {/* Shape 5 */}
        <div className="absolute top-[18%] right-[32%] animate-drift-slow-1 opacity-[0.03]">
          <div className="w-4 h-4 rounded-full border border-[#64FFDA] animate-pulse" />
        </div>
        {/* Shape 6 */}
        <div className="absolute bottom-[35%] left-[45%] animate-drift-slow-2 opacity-[0.04]">
          <Hexagon className="w-16 h-16 text-[#64FFDA]" strokeWidth={0.7} />
        </div>
        {/* Shape 7 */}
        <div className="absolute top-[50%] left-[3%] animate-drift-slow-1 opacity-[0.03]">
          <Hexagon className="w-24 h-24 text-[#64FFDA]" strokeWidth={0.5} />
        </div>
        {/* Shape 8 */}
        <div className="absolute bottom-[5%] right-[3%] animate-drift-slow-2 opacity-[0.05]">
          <div className="flex flex-col items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full border border-[#64FFDA]" />
            <div className="h-5 w-[1px] bg-[#64FFDA]" />
            <div className="w-2.5 h-2.5 rounded-full border border-[#64FFDA]" />
          </div>
        </div>
      </div>

      {/* COMPACT HERO CONTENT (Z-Index is 10 to float above drifting elements) */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center">
        
        {/* Radial Background Glow - Subtle teal halo behind title */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-gradient-to-tr from-[#64FFDA]/5 to-indigo-500/5 blur-[120px] rounded-full pointer-events-none z-0" />

        {/* Polished Badge above title */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#112240]/60 border border-slate-800 hover:border-[#64FFDA]/30 text-[#64FFDA] text-[11px] font-semibold mb-5 font-mono shadow-md shadow-[#64FFDA]/5 backdrop-blur-md transition-colors">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 animate-pulse-green"></span>
          </span>
          PubChem, ChEMBL & OpenFDA Search
        </div>

        {/* Title */}
        <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-center text-white mb-4 font-display">
          Pharma<span className="text-[#64FFDA] text-glow-teal">Nexus</span>
        </h1>

        {/* Subtitle text */}
        <p className="text-slate-400 text-center text-xs sm:text-sm max-w-2xl mb-6 font-sans leading-relaxed tracking-wide">
          The most comprehensive free pharmaceutical intelligence platform.<br />
          Search 120M+ compounds across molecular structures, pharmacology, analytical methods, and clinical data.
        </p>

        {/* WIDER SEARCH BAR + INTEGRATED STRUCTURE BUTTON ON THE SAME LINE (Desktop max-w-[680px], height 54px) */}
        <div className="w-full max-w-[680px] flex flex-col sm:flex-row items-stretch sm:items-center gap-3 px-4 sm:px-0">
          <form onSubmit={handleSubmit} className="flex-1 relative group w-full">
            <div className="relative h-[54px] flex items-center bg-slate-900/90 border border-slate-800/80 rounded-2xl shadow-2xl focus-within:border-[#64FFDA]/50 focus-within:shadow-[0_0_20px_rgba(100,255,218,0.25)] transition-all duration-300">
              <div className="pl-4 text-slate-500 pointer-events-none">
                <Search className="w-5 h-5 group-focus-within:text-[#64FFDA] transition-colors" />
              </div>
              <input
                type="text"
                className="w-full h-full bg-transparent pl-3 pr-24 text-white placeholder-slate-500 text-xs sm:text-sm outline-none font-sans"
                placeholder="Search drug name, CAS number, or molecular formula..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                  setActiveSuggestionIndex(-1);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSuggestions([]);
                  }}
                  className="absolute right-20 text-slate-500 hover:text-slate-300 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="absolute right-2 top-2 bottom-2 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-[#0A192F] font-bold text-xs sm:text-sm tracking-wide shadow-lg hover:shadow-[#64FFDA]/20 active:scale-[0.98] transition-all duration-200 flex items-center justify-center cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#0A192F]" />
                ) : (
                  "Lookup"
                )}
              </button>
            </div>

            {/* Autocomplete Suggestions Box */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-30 divide-y divide-slate-800/60 max-h-[250px] overflow-y-auto custom-scrollbar">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={suggestion}
                    className={`flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm cursor-pointer transition-colors ${
                      index === activeSuggestionIndex ? "bg-[#64FFDA]/20 text-white" : "text-slate-300 hover:bg-slate-800/40"
                    }`}
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    <Pill className="w-3.5 h-3.5 text-[#64FFDA] flex-shrink-0" />
                    <span>{suggestion}</span>
                  </div>
                ))}
              </div>
            )}
          </form>

          {/* Redesigned Structure Lookup Button adjacent on desktop, below on mobile */}
          <button
            type="button"
            onClick={onOpenDrawModal}
            className="flex items-center justify-center gap-2 h-[54px] px-5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800/80 hover:border-[#64FFDA]/40 text-[#64FFDA] hover:text-white font-semibold text-xs sm:text-sm transition-all duration-300 active:scale-95 cursor-pointer whitespace-nowrap shadow-xl flex-shrink-0"
          >
            <Hexagon className="w-4 h-4 text-[#64FFDA]" />
            Structure Lookup
          </button>
        </div>

        {/* EXACTLY 4 STYLISH EXAMPLE CHIPS */}
        <div className="flex items-center gap-2 mt-4 flex-wrap justify-center max-w-[680px] px-4">
          <span className="text-[10px] sm:text-xs text-slate-500 font-mono">Example chemicals:</span>
          {exampleDrugs.map((drug) => (
            <button
              key={drug}
              onClick={() => {
                setQuery(drug);
                onSearch(drug);
              }}
              disabled={isLoading}
              className="px-3 py-1 rounded-full text-[10px] sm:text-xs font-medium bg-[#112240]/40 hover:bg-[#64FFDA]/10 text-[#64FFDA] hover:text-white border border-slate-800/80 hover:border-[#64FFDA]/30 hover:scale-105 hover:shadow-[0_0_12px_rgba(100,255,218,0.25)] transition-all duration-300 active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {drug}
            </button>
          ))}
        </div>

        {/* LATEST APPROVALS SECTION - Horizontal scrollable live OpenFDA cards */}
        <div className="w-full mt-8 border-t border-slate-900/60 pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-widest font-mono flex items-center gap-2">
                <span className="text-[#64FFDA]">📅</span> Latest FDA Approvals
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5 font-sans">
                Most recently updated drug labels and therapeutics in the openFDA database.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono shrink-0">
              <span className="text-[10px] text-slate-500">
                Last updated: {lastUpdatedTime}
              </span>
              <button
                type="button"
                onClick={() => setIsViewAllOpen(true)}
                className="text-[#64FFDA] hover:text-[#64FFDA]/80 hover:underline font-bold text-[11px] cursor-pointer flex items-center gap-0.5"
              >
                View All Recent Approvals &rarr;
              </button>
            </div>
          </div>

          {approvalsLoading ? (
            <div className="w-full flex flex-col items-center justify-center py-10 rounded-2xl bg-[#080b14]/50 border border-slate-900">
              <Loader2 className="w-5 h-5 text-[#64FFDA] animate-spin mb-2" />
              <span className="text-[10px] font-mono text-slate-500 animate-pulse">Syncing with openFDA registry...</span>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scroll-smooth custom-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
              {latestApprovals.slice(0, 5).map((drug, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSearch(drug.genericName || drug.name)}
                  disabled={isLoading}
                  className="group flex flex-col justify-between bg-[#080b14]/90 hover:bg-[#0f1426]/95 border border-slate-900 hover:border-[#64FFDA]/30 rounded-2xl p-5 text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_8px_25px_-4px_rgba(100,255,218,0.1)] cursor-pointer disabled:opacity-50 w-[280px] sm:w-[300px] flex-shrink-0 snap-start relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#64FFDA]/5 via-transparent to-transparent pointer-events-none" />
                  
                  <div>
                    {/* Header line with date */}
                    <div className="flex items-center justify-between mb-3.5">
                      <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-[#64FFDA] bg-[#64FFDA]/10 px-2.5 py-1 rounded-md">
                        Label Sync
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {drug.date}
                      </span>
                    </div>

                    {/* Drug Name */}
                    <h4 className="text-base font-extrabold text-slate-100 group-hover:text-[#64FFDA] transition-colors line-clamp-1 mb-3.5 font-sans leading-snug">
                      {drug.name}
                    </h4>

                    {/* Meta properties */}
                    <div className="space-y-2 mt-2 border-t border-slate-900/80 pt-3">
                      <div className="flex items-start gap-2 text-[10px] text-slate-400">
                        <Building className="w-3.5 h-3.5 text-[#64FFDA] shrink-0 mt-0.5" />
                        <span className="line-clamp-1 font-medium text-slate-300 font-sans">{drug.manufacturer}</span>
                      </div>
                      <div className="flex items-start gap-2 text-[10px] text-slate-400">
                        <Tag className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2 font-mono text-slate-400" title={drug.therapeuticClass}>
                          {drug.therapeuticClass}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Micro-interactive action cue */}
                  <div className="mt-4 pt-3 border-t border-slate-900/40 flex items-center justify-between text-[10px] text-[#64FFDA] font-bold tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                    <span>Analyze Drug</span>
                    <span>&rarr;</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* THIN DIVIDER + REDESIGNED STATS ROW (Exactly 4 Cards, full width) */}
        <div className="w-full border-t border-slate-900/80 mt-8 pt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
            {[
              { num: "120M+", label: "Compounds" },
              { num: "90", label: "Data Fields" },
              { num: "8", label: "Data Sources" },
              { num: "AI", label: "Powered Analysis" }
            ].map((stat, idx) => (
              <div 
                key={idx}
                className="bg-[#0b0f1b]/60 border border-slate-900 rounded-xl p-4 text-center hover:border-slate-800 transition-colors"
              >
                <div className="text-2xl sm:text-3xl font-extrabold text-[#64FFDA] font-display">
                  {stat.num}
                </div>
                <div className="text-[10px] uppercase font-mono tracking-wider text-slate-500 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Subtle bouncing scroll indicator */}
        <div className="flex flex-col items-center justify-center mt-5 mb-3">
          <ChevronDown className="w-4 h-4 text-[#64FFDA]/60 animate-bounce" />
        </div>

      </div>

      {/* Search Error Alert */}
      {searchError && (
        <div className="w-full max-w-lg mx-auto mt-6 p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-300 flex items-start gap-3.5 animate-fadeIn">
          <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">Registry Search Issue</h4>
            <p className="text-xs mt-1.5 leading-relaxed text-slate-400">{searchError}</p>
          </div>
        </div>
      )}

      {/* View All Recent Approvals Modal */}
      {isViewAllOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-300">
          <div className="relative w-full max-w-4xl max-h-[85vh] bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-6">
              <div>
                <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <span className="text-[#64FFDA]">📅</span> Recent openFDA Drug Approvals
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Displaying up to 25 recently synchronized drug label and formulation submissions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsViewAllOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Grid of approvals */}
            <div className="flex-1 overflow-y-auto pr-2 gap-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 custom-scrollbar">
              {latestApprovals.map((drug, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setIsViewAllOpen(false);
                    onSearch(drug.genericName || drug.name);
                  }}
                  disabled={isLoading}
                  className="group flex flex-col justify-between bg-slate-950/55 hover:bg-slate-950 border border-slate-800 hover:border-[#64FFDA]/30 rounded-xl p-4.5 text-left transition-all duration-200 hover:shadow-[0_4px_15px_-3px_rgba(100,255,218,0.08)] cursor-pointer disabled:opacity-50"
                >
                  <div className="flex items-center justify-between gap-2 mb-2 w-full">
                    <span className="text-[9px] font-mono font-bold text-[#64FFDA] bg-[#64FFDA]/10 px-2 py-0.5 rounded">
                      Label Sync
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {drug.date}
                    </span>
                  </div>
                  
                  <h4 className="text-sm font-bold text-slate-200 group-hover:text-[#64FFDA] transition-colors line-clamp-1 mb-1 font-sans">
                    {drug.name}
                  </h4>
                  
                  <div className="space-y-1.5 mt-2 pt-2 border-t border-slate-900/40">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 truncate">
                      <Building className="w-3 h-3 text-[#64FFDA] shrink-0" />
                      <span className="truncate">{drug.manufacturer}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 truncate">
                      <Tag className="w-3 h-3 text-indigo-400 shrink-0" />
                      <span className="truncate font-mono">{drug.therapeuticClass}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-800 pt-4 mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-slate-500">
              <div>
                Last synced: <span className="text-slate-400">{lastUpdatedTime}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsViewAllOpen(false)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all active:scale-95 cursor-pointer text-center"
              >
                Close Registry
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
