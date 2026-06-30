import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Info,
  FlaskConical,
  Beaker,
  ShieldAlert,
  Compass,
  FileText,
  Columns,
  GraduationCap,
  Pill
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Navbar from "./components/Navbar";
import SearchBox from "./components/SearchBox";
import TabOverview from "./components/TabOverview";
import TabStructure from "./components/TabStructure";
import TabProperties from "./components/TabProperties";
import TabPharmacology from "./components/TabPharmacology";
import TabPK from "./components/TabPK";
import TabFormulation from "./components/TabFormulation";
import TabAnalytical from "./components/TabAnalytical";
import TabRegulatory from "./components/TabRegulatory";
import AiSummary from "./components/AiSummary";
import ChatWidget from "./components/ChatWidget";
import KetcherModal from "./components/KetcherModal";
import CompareDrugs from "./components/CompareDrugs";
import InteractionChecker from "./components/InteractionChecker";
import ExportButton from "./components/ExportButton";
import BookmarkList from "./components/BookmarkList";
import DrugNotes from "./components/DrugNotes";
import AboutPage from "./components/AboutPage";
import { fetchDrugData } from "./services/api";
import { FullDrugData } from "./types";

export default function App() {
  const [activeView, setActiveView] = useState<"search" | "compare" | "interactions" | "bookmarks" | "about">(() => {
    try {
      const hasVisited = localStorage.getItem("phNexus_hasVisited");
      return hasVisited === "true" ? "search" : "about";
    } catch {
      return "about";
    }
  });

  // Track navigation away from About page to set first-visit persistence
  useEffect(() => {
    if (activeView !== "about") {
      try {
        localStorage.setItem("phNexus_hasVisited", "true");
      } catch (e) {
        console.error("Error setting hasVisited in localStorage:", e);
      }
    }
  }, [activeView]);

  const [activeDrug, setActiveDrug] = useState<string | null>(null);
  const [drugData, setDrugData] = useState<FullDrugData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [isDrawModalOpen, setIsDrawModalOpen] = useState(false);

  // Navigation stack for similar compounds
  const [drugStack, setDrugStack] = useState<string[]>(() => {
    try {
      const saved = sessionStorage.getItem("phNexus_drug_stack");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Bookmarks State & Handlers
  const [bookmarks, setBookmarks] = useState<FullDrugData[]>(() => {
    try {
      const saved = localStorage.getItem("phNexus_bookmarks");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Error loading bookmarks:", e);
      return [];
    }
  });

  const handleToggleBookmark = (drug: FullDrugData) => {
    const isBookmarked = bookmarks.some(b => b.overview.genericName.toLowerCase() === drug.overview.genericName.toLowerCase());
    let newBookmarks: FullDrugData[];
    if (isBookmarked) {
      newBookmarks = bookmarks.filter(b => b.overview.genericName.toLowerCase() !== drug.overview.genericName.toLowerCase());
    } else {
      newBookmarks = [...bookmarks, drug];
    }
    setBookmarks(newBookmarks);
    localStorage.setItem("phNexus_bookmarks", JSON.stringify(newBookmarks));
  };

  const handleRemoveBookmark = (genericName: string) => {
    const newBookmarks = bookmarks.filter(b => b.overview.genericName.toLowerCase() !== genericName.toLowerCase());
    setBookmarks(newBookmarks);
    localStorage.setItem("phNexus_bookmarks", JSON.stringify(newBookmarks));
  };

  // Handle back to home page action
  const handleBackToHome = () => {
    setActiveDrug(null);
    setDrugData(null);
    setSearchError(null);
    setActiveTab(0);
    setDrugStack([]);
    sessionStorage.removeItem("phNexus_drug_stack");
  };

  // Perform search query and API fetch
  const handleSearch = async (query: string, keepStack = false) => {
    if (!query || query.trim().length === 0) return;
    setIsLoading(true);
    setSearchError(null);

    if (!keepStack) {
      setDrugStack([]);
      sessionStorage.removeItem("phNexus_drug_stack");
    }

    try {
      const data = await fetchDrugData(query);
      const drugNameKey = data.overview.genericName.toLowerCase();

      // Check if user has saved edits in localStorage for this drug
      const savedLocalStr = localStorage.getItem(`phNexus_saved_${drugNameKey}`);
      if (savedLocalStr) {
        try {
          const savedData = JSON.parse(savedLocalStr);
          // Merge local specifications with API fetched data
          if (savedData.formulation) data.formulation = { ...data.formulation, ...savedData.formulation };
          if (savedData.analytical) data.analytical = { ...data.analytical, ...savedData.analytical };
          if (savedData.regulatory) {
            data.regulatory = {
              ...data.regulatory,
              ...savedData.regulatory,
              // Maintain the dynamic PubMed articles from API
              pubmedArticles: data.regulatory.pubmedArticles
            };
          }
        } catch (localErr) {
          console.warn("Failed to parse saved local state:", localErr);
        }
      }

      setDrugData(data);
      setActiveDrug(data.overview.genericName);
      setActiveTab(0);
    } catch (err: any) {
      console.error("Drug search error:", err);
      setSearchError(err.message || "An unexpected error occurred while fetching chemical registries.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSimilar = async (similarName: string) => {
    if (activeDrug) {
      const newStack = [...drugStack, activeDrug];
      setDrugStack(newStack);
      sessionStorage.setItem("phNexus_drug_stack", JSON.stringify(newStack));
    }
    await handleSearch(similarName, true);
  };

  const handleBackToPreviousDrug = async () => {
    if (drugStack.length === 0) return;
    const newStack = [...drugStack];
    const previousDrug = newStack.pop()!;
    setDrugStack(newStack);
    sessionStorage.setItem("phNexus_drug_stack", JSON.stringify(newStack));
    await handleSearch(previousDrug, true);
  };

  // Persist edits to localStorage when Formulation, Analytical, or Regulatory tabs update
  const handleLocalSpecUpdate = (updatedSectionKey: "formulation" | "analytical" | "regulatory", updatedData: any) => {
    if (!drugData) return;

    // Update state first
    const updatedFullData = {
      ...drugData,
      [updatedSectionKey]: updatedData
    };
    setDrugData(updatedFullData);

    // Save to localStorage
    const drugNameKey = drugData.overview.genericName.toLowerCase();
    const existingStr = localStorage.getItem(`phNexus_saved_${drugNameKey}`);
    let recordToSave: any = {};

    if (existingStr) {
      try {
        recordToSave = JSON.parse(existingStr);
      } catch (e) {
        recordToSave = {};
      }
    }

    recordToSave[updatedSectionKey] = updatedData;
    localStorage.setItem(`phNexus_saved_${drugNameKey}`, JSON.stringify(recordToSave));
  };

  // Tabs layout configuration
  const tabs = [
    { label: "Overview", tabletLabel: "Overview", icon: <Info className="w-4 h-4" /> },
    { label: "Structure", tabletLabel: "Structure", icon: <FlaskConical className="w-4 h-4" /> },
    { label: "Physicochemical", tabletLabel: "Properties", icon: <Beaker className="w-4 h-4" /> },
    { label: "Pharmacology", tabletLabel: "Pharmacology", icon: <ShieldAlert className="w-4 h-4" /> },
    { label: "PK / ADME", tabletLabel: "PK/ADME", icon: <Compass className="w-4 h-4" /> },
    { label: "Formulation", tabletLabel: "Formulation", icon: <FileText className="w-4 h-4" /> },
    { label: "Analytical Methods", tabletLabel: "Analytical", icon: <Columns className="w-4 h-4" /> },
    { label: "Regulatory & Research", tabletLabel: "Regulatory", icon: <GraduationCap className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans border-t-4 border-indigo-500">
      {/* Navigation */}
      <Navbar onBackToHome={handleBackToHome} activeView={activeView} onViewChange={setActiveView} bookmarkCount={bookmarks.length} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-center">
        {activeDrug && (activeView === "compare" || activeView === "interactions" || activeView === "bookmarks") && (
          <div className="mb-6 bg-slate-900/60 border border-indigo-500/30 rounded-xl p-3.5 flex items-center justify-between shadow-lg shadow-indigo-950/20 w-full">
            <div className="flex items-center gap-2">
              <span className="text-indigo-400">🧪</span>
              <span className="text-xs sm:text-sm font-sans text-slate-300">
                Active Drug: <strong className="text-indigo-300">{activeDrug}</strong>
              </span>
            </div>
            <button
              onClick={() => setActiveView("search")}
              className="text-xs font-mono font-bold text-[#64FFDA] hover:text-[#52e0be] transition-colors cursor-pointer bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-850 hover:border-[#64FFDA]/30"
            >
              Return to Monograph →
            </button>
          </div>
        )}

        {activeView === "compare" ? (
          <CompareDrugs />
        ) : activeView === "interactions" ? (
          <InteractionChecker />
        ) : activeView === "bookmarks" ? (
          <BookmarkList
            bookmarks={bookmarks}
            onSelectDrug={(drug) => {
              setDrugData(drug);
              setActiveDrug(drug.overview.genericName);
              setActiveTab(0);
              setActiveView("search");
            }}
            onRemoveBookmark={handleRemoveBookmark}
          />
        ) : activeView === "about" ? (
          <AboutPage 
            onStartSearch={() => setActiveView("search")} 
            onViewChange={setActiveView}
          />
        ) : !activeDrug ? (
          /* HOMEPAGE VIEW */
          <div className="py-2 sm:py-4 md:py-6 w-full">
            <SearchBox
              onSearch={handleSearch}
              isLoading={isLoading}
              searchError={searchError}
              onOpenDrawModal={() => setIsDrawModalOpen(true)}
            />
          </div>
        ) : (
          /* DRUG DETAIL MONOGRAPH VIEW */
          <div className="space-y-6">
            {/* Back Button & Sub Navigation */}
            {drugStack.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBackToPreviousDrug}
                  className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-mono font-semibold cursor-pointer py-1.5 px-3 rounded-lg bg-slate-900 border border-indigo-500/20 hover:border-indigo-500/40 active:scale-95 transition-all w-fit"
                >
                  ← Back to {drugStack[drugStack.length - 1]}
                </button>
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                onClick={handleBackToHome}
                className="inline-flex items-center gap-1.5 text-xs text-[#64FFDA] hover:text-[#52e0be] font-mono font-semibold cursor-pointer py-1.5 px-3 rounded-lg bg-slate-900 border border-slate-800/80 hover:border-[#64FFDA]/30 active:scale-95 transition-all w-fit"
              >
                <ChevronLeft className="w-4 h-4 text-[#64FFDA]" /> Back to Search
              </button>

              <div className="flex flex-wrap items-center gap-4">
                <div className="text-xs font-mono text-slate-500">
                  Active Chemical: <span className="text-indigo-400 font-bold">{activeDrug}</span>
                </div>
                {drugData && (
                  <button
                    onClick={() => handleToggleBookmark(drugData)}
                    className={`inline-flex items-center gap-2 px-3 py-2 border rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer active:scale-95 ${
                      bookmarks.some(b => b.overview.genericName.toLowerCase() === drugData.overview.genericName.toLowerCase())
                        ? "bg-amber-500/10 hover:bg-amber-500/25 border-amber-500/40 text-amber-400"
                        : "bg-[#112240] hover:bg-[#1b2a4a] border-slate-800 text-slate-300 hover:text-[#64FFDA]"
                    }`}
                    title="Toggle Bookmark"
                    type="button"
                  >
                    <span>🔖</span>
                    <span>
                      {bookmarks.some(b => b.overview.genericName.toLowerCase() === drugData.overview.genericName.toLowerCase())
                        ? "Bookmarked"
                        : "Bookmark"}
                    </span>
                  </button>
                )}
                {drugData && <ExportButton drugData={drugData} />}
              </div>
            </div>

            {drugData && <AiSummary drugData={drugData} />}
            {drugData && <ChatWidget drugData={drugData} />}

             {/* Smooth, high-fidelity monograph tab container */}
             <div className="flex flex-col gap-6 w-full">
               {/* Tab navigation list - Grid structure for 100% visible, easy access */}
               <div className="grid grid-cols-8 gap-1.5 sm:gap-2 w-full border-b border-slate-800 pb-4">
                 {tabs.map((tab, idx) => {
                   const isActive = activeTab === idx;
                   return (
                     <button
                       key={tab.label}
                       id={`tab-button-${idx}`}
                       title={tab.label}
                       onClick={() => {
                         setActiveTab(idx);
                         document.getElementById("monograph-content-start")?.scrollIntoView({ behavior: "smooth" });
                       }}
                       className={`relative flex items-center justify-center gap-1.5 px-1 py-3 sm:px-2 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-300 border overflow-hidden ${
                         isActive
                           ? "bg-[#64FFDA] text-[#0A192F] border-[#64FFDA] shadow-[0_0_15px_rgba(100,255,218,0.25)] scale-[1.02]"
                           : "bg-[#112240]/40 text-slate-400 border-slate-800/80 hover:text-white hover:bg-[#112240]/80 hover:border-slate-700"
                       }`}
                     >
                       {/* Active indicator dot or line */}
                       {isActive && (
                         <motion.span 
                           layoutId="activeTabUnderline"
                           className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#0A192F]"
                           transition={{ type: "spring", stiffness: 380, damping: 30 }}
                         />
                       )}
                       <span className={`transition-transform duration-300 ${isActive ? "scale-110 text-[#0A192F]" : "text-indigo-400"}`}>
                         {tab.icon}
                       </span>
                       <span className="hidden lg:inline whitespace-nowrap">{tab.label}</span>
                       <span className="hidden md:inline lg:hidden whitespace-nowrap">{tab.tabletLabel}</span>
                     </button>
                   );
                 })}
               </div>

               {/* Anchor element to scroll to on tab change */}
               <div id="monograph-content-start" className="scroll-mt-24" />

               {/* Tab active content layout with entry transitions */}
               <div className="min-h-[500px] relative">
                 {drugData && (
                   <AnimatePresence mode="wait">
                     <motion.div
                       key={activeTab}
                       initial={{ opacity: 0, y: 15 }}
                       animate={{ opacity: 1, y: 0 }}
                       exit={{ opacity: 0, y: -15 }}
                       transition={{ duration: 0.25, ease: "easeOut" }}
                       className="w-full"
                     >
                       {activeTab === 0 && <TabOverview overview={drugData.overview} fullData={drugData} setActiveTab={setActiveTab} />}
                       {activeTab === 1 && (
                         <TabStructure
                           structure={drugData.structure}
                           properties={drugData.properties} genericName={drugData.overview.genericName} cid={drugData.overview.cid} onOpenDrawModal={() => setIsDrawModalOpen(true)}
                           onSearch={handleSearchSimilar}
                         />
                       )}
                       {activeTab === 2 && <TabProperties properties={drugData.properties} />}
                       {activeTab === 3 && <TabPharmacology pharmacology={drugData.pharmacology} />}
                       {activeTab === 4 && <TabPK pk={drugData.pk} />}
                       {activeTab === 5 && (
                         <TabFormulation
                           formulation={drugData.formulation}
                           onUpdate={(updated) => handleLocalSpecUpdate("formulation", updated)}
                         />
                       )}
                       {activeTab === 6 && (
                         <TabAnalytical
                           analytical={drugData.analytical}
                           onUpdate={(updated) => handleLocalSpecUpdate("analytical", updated)}
                           drugData={drugData}
                         />
                       )}
                       {activeTab === 7 && (
                         <TabRegulatory
                           regulatory={drugData.regulatory}
                           genericName={drugData.overview.genericName}
                           onUpdate={(updated) => handleLocalSpecUpdate("regulatory", updated)}
                         />
                       )}
                     </motion.div>
                   </AnimatePresence>
                 )}
               </div>

               {/* Monograph Stepwise Navigation Footer */}
               {drugData && (
                 <div className="flex items-center justify-between border-t border-slate-800 pt-6 mt-4">
                   {activeTab > 0 ? (
                     <button
                       onClick={() => {
                         const prevIdx = activeTab - 1;
                         setActiveTab(prevIdx);
                         document.getElementById("monograph-content-start")?.scrollIntoView({ behavior: "smooth" });
                       }}
                       className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold cursor-pointer transition-all active:scale-95"
                     >
                       <ChevronLeft className="w-4 h-4 text-[#64FFDA]" />
                       <span className="hidden sm:inline">Previous:</span> {tabs[activeTab - 1].label}
                     </button>
                   ) : (
                     <div />
                   )}

                   <div className="text-xs font-mono text-slate-500">
                     Tab <span className="text-white font-bold">{activeTab + 1}</span> of 8
                   </div>

                   {activeTab < 7 ? (
                     <button
                       onClick={() => {
                         const nextIdx = activeTab + 1;
                         setActiveTab(nextIdx);
                         document.getElementById("monograph-content-start")?.scrollIntoView({ behavior: "smooth" });
                       }}
                       className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#112240] hover:bg-[#1b2a4a] border border-[#233554] text-[#64FFDA] hover:text-white text-xs font-semibold cursor-pointer transition-all active:scale-95 shadow-md shadow-[#64FFDA]/5"
                     >
                       <span className="hidden sm:inline">Next:</span> {tabs[activeTab + 1].label}
                       <ChevronRight className="w-4 h-4 text-[#64FFDA]" />
                     </button>
                   ) : (
                     <div className="text-xs font-mono text-emerald-400 font-semibold flex items-center gap-1.5 bg-emerald-950/25 px-3 py-1.5 rounded-lg border border-emerald-800/30">
                       <span>✓ Completed Monograph Review</span>
                     </div>
                   )}
                 </div>
               )}
             </div>
           </div>
         )}
      </main>

      {/* Redesigned Minimal Footer */}
      <footer className="border-t border-slate-900 subtle-footer-gradient py-6 text-slate-500 font-sans text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-center sm:text-left text-[11px] leading-relaxed text-slate-500 max-w-xl">
            PharmaNexus — Data sourced from PubChem, ChEMBL, OpenFDA · Built for research and education · Not for clinical use
          </p>
          <div className="flex items-center gap-4 flex-wrap justify-center text-[11px] font-medium">
            {["Compare Drugs", "Interactions", "Bookmarks 🔖", "About"].map((link) => (
              <button
                key={link}
                onClick={() => {
                  if (link === "Compare Drugs") {
                    setActiveView("compare");
                  } else if (link === "Interactions") {
                    setActiveView("interactions");
                  } else if (link.startsWith("Bookmarks")) {
                    setActiveView("bookmarks");
                  } else if (link === "About") {
                    setActiveView("about");
                  } else {
                    console.log(`${link} footer navigation clicked`);
                  }
                }}
                className="hover:text-[#64FFDA] transition-colors cursor-pointer"
              >
                {link}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {activeDrug && <DrugNotes genericName={activeDrug} />}

      {isDrawModalOpen && (
        <KetcherModal
          onClose={() => setIsDrawModalOpen(false)}
          onSearch={handleSearch}
        />
      )}
    </div>
  );
}
