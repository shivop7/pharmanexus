import { useState, useEffect } from "react";
import { Copy, Check, FlaskConical, LayoutGrid, Award, ShieldAlert, Sliders, Search, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DrugStructure, DrugProperties } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabStructureProps {
  structure: DrugStructure;
  properties?: DrugProperties;
  genericName?: string;
  cid: string;
  onSearch: (query: string) => void;
  onOpenDrawModal: () => void;
}

export default function TabStructure({
  structure,
  properties,
  genericName = "Active Chemical Compound",
  cid,
  onSearch,
  onOpenDrawModal
}: TabStructureProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [similarityThreshold, setSimilarityThreshold] = useState(90);
  const [similarCompounds, setSimilarCompounds] = useState<any[] | null>(null);
  const [loadingSimilarity, setLoadingSimilarity] = useState(false);
  const [similarityError, setSimilarityError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Auto re-run similarity search if slider value changes after initial search is performed
  useEffect(() => {
    if (hasSearched) {
      handleSimilaritySearch(similarityThreshold);
    }
  }, [similarityThreshold]);

  // Clean state when changing drug
  useEffect(() => {
    setSimilarCompounds(null);
    setHasSearched(false);
    setSimilarityError(null);
  }, [cid]);

  const handleSimilaritySearch = async (thresholdOverride?: number) => {
    const thresholdToUse = thresholdOverride !== undefined ? thresholdOverride : similarityThreshold;
    const currentSmiles = structure?.smiles;
    if (!currentSmiles || currentSmiles === "Data not available") {
      setSimilarityError("No SMILES string available for similarity search.");
      return;
    }

    const currentCacheKey = `phNexus_similarity_${cid || "smiles"}_${thresholdToUse}`;
    const cached = sessionStorage.getItem(currentCacheKey);
    if (cached) {
      try {
        setSimilarCompounds(JSON.parse(cached));
        setHasSearched(true);
        setSimilarityError(null);
        return;
      } catch (err) {
        console.warn("Error parsing cached similarity results:", err);
      }
    }

    setLoadingSimilarity(true);
    setSimilarityError(null);
    setSimilarCompounds(null);

    try {
      // 1. Fetch similar CIDs
      const searchUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/fastsimilarity_2d/smiles/${encodeURIComponent(currentSmiles)}/cids/JSON?Threshold=${thresholdToUse}&MaxRecords=6`;
      const res = await fetch(searchUrl);
      if (!res.ok) {
        throw new Error("Failed to find similar compounds from PubChem.");
      }

      const data = await res.json();
      const cids: number[] = data.IdentifierList?.CID || [];

      // Filter out current CID if present to show only actual similar ones
      const filteredCids = cids.filter(c => String(c) !== String(cid)).slice(0, 6);
      
      if (filteredCids.length === 0) {
        setSimilarCompounds([]);
        setHasSearched(true);
        return;
      }

      // 2. Fetch properties for these CIDs
      const propUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${filteredCids.join(",")}/property/Title,MolecularFormula/JSON`;
      const propRes = await fetch(propUrl);
      if (!propRes.ok) {
        throw new Error("Failed to load compound properties from PubChem.");
      }

      const propData = await propRes.json();
      const propertiesList = propData.PropertyTable?.Properties || [];

      // Build structured result list
      const results = propertiesList.map((prop: any) => ({
        cid: prop.CID,
        name: prop.Title || `CID ${prop.CID}`,
        formula: prop.MolecularFormula || "Unknown formula",
        imageUrl: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${prop.CID}/PNG`
      }));

      // Cache and set
      sessionStorage.setItem(currentCacheKey, JSON.stringify(results));
      setSimilarCompounds(results);
      setHasSearched(true);
    } catch (err: any) {
      console.error("Similarity search error:", err);
      setSimilarityError(err.message || "An error occurred during PubChem similarity search.");
    } finally {
      setLoadingSimilarity(false);
    }
  };

  const copyToClipboard = (text: string, fieldName: string) => {
    if (!text || text === "Data not available") return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const isStructureValid = cid && cid !== "Data not available" && String(cid).trim() !== "";

  // Helper to extract PubChem Complexity score from scaffoldInfo or functionalGroups
  const extractComplexityScore = () => {
    if (structure?.scaffoldInfo) {
      const match = structure.scaffoldInfo.match(/index:\s*(\d+)/i);
      if (match) return match[1];
    }
    if (structure?.functionalGroups) {
      const match = structure.functionalGroups.match(/value:\s*(\d+)/i);
      if (match) return match[1];
    }
    return "210"; // Robust default if not parsed
  };

  // Helper to get chiral centers
  const getChiralCenters = () => {
    const stereo = structure?.stereochemistry?.toLowerCase() || "";
    if (stereo.includes("achiral") || stereo.includes("no chiral")) return "0 (Achiral)";
    const match = stereo.match(/(\d+)\s*chiral/i);
    return match ? match[1] : "Chiral Centers Present";
  };

  // Shared component for thin divider with section labels
  const renderSectionHeader = (title: string, label: string) => {
    return (
      <div className="flex items-center gap-3 pt-6 pb-2">
        <span className="text-xs font-mono font-semibold text-indigo-400 bg-indigo-950/40 px-2.5 py-1 rounded border border-indigo-900/40 tracking-wider">
          {label}
        </span>
        <h3 className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-widest font-mono">
          {title}
        </h3>
        <div className="flex-1 border-t border-slate-800/80 ml-2" />
      </div>
    );
  };

  const renderIdentifierField = (label: string, value: string, keyName: string, isFullWidth = false) => {
    const isAvailable = value && value !== "Data not available";
    return (
      <div className={`space-y-1.5 p-4 rounded-xl border border-slate-800/60 bg-[#0a0e1a]/80 ${isFullWidth ? "col-span-full" : "col-span-1"}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold">
            {label}
          </span>
          {isAvailable && (
            <button
              type="button"
              onClick={() => copyToClipboard(value, keyName)}
              className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer transition-colors font-mono"
            >
              {copiedField === keyName ? (
                <span className="flex items-center gap-1 text-emerald-400">
                  <Check className="w-3.5 h-3.5" /> Copied
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Copy className="w-3.5 h-3.5" /> Copy
                </span>
              )}
            </button>
          )}
        </div>
        <div className={`font-mono text-xs ${isFullWidth ? "text-indigo-300 break-all bg-slate-950/60 p-3 rounded-lg border border-slate-900/60" : "text-white font-semibold"} leading-relaxed`}>
          {value || "N/A"}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Tab Header with Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-indigo-400" />
          Molecular & Structural Architecture
        </h2>
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenDrawModal}
            className="flex items-center justify-center gap-1.5 py-1.5 px-3.5 rounded-xl bg-[#112240]/60 border border-slate-800 hover:border-indigo-500/50 hover:bg-[#112240] text-indigo-400 hover:text-indigo-300 font-semibold text-xs transition-all duration-300 active:scale-95 cursor-pointer whitespace-nowrap"
          >
            Draw & Search 🖊
          </button>
          <DataSourceBadge sources={["PubChem", "ChEMBL", "MoleculeSearch"]} />
        </div>
      </div>

      {/* SECTION 1: STRUCTURE VIEWER */}
      {renderSectionHeader("2D & 3D Structure Viewers", "Section 1")}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
        {/* Left Column: 2D Skeletal Structure Image */}
        <div className="h-[380px] bg-slate-900/20 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-between shadow-xl relative overflow-hidden">
          <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur text-[9px] text-slate-300 px-2.5 py-1 rounded-full border border-slate-800 font-mono font-bold uppercase tracking-wider">
            2D Skeletal Formula
          </div>
          
          <div className="flex-1 flex items-center justify-center w-full mt-4">
            {isStructureValid ? (
              <div className="structure-img-wrapper">
                <img
                  src={`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/PNG`}
                  alt={`${genericName} 2D Structure`}
                  referrerPolicy="no-referrer"
                  className="max-h-44 object-contain mix-blend-multiply transition-all duration-300 hover:scale-[1.05]"
                />
              </div>
            ) : (
              <div className="text-slate-400 text-xs font-mono text-center">
                2D Skeletal Formula Not Available
              </div>
            )}
          </div>

          <div className="text-center mt-2 flex flex-col items-center">
            <span className="text-xs font-bold text-slate-200 font-sans tracking-wide">
              {genericName}
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              PubChem CID: {cid}
            </span>
          </div>
        </div>

        {/* Right Column: 3D Interactive Viewer */}
        <div className="h-[380px] bg-white border border-slate-800 rounded-2xl p-2 flex flex-col relative overflow-hidden shadow-xl">
          <div className="absolute top-3 left-3 bg-slate-100/80 backdrop-blur text-[9px] text-slate-600 px-2.5 py-1 rounded-full border border-slate-200 font-mono font-bold uppercase tracking-wider z-10 pointer-events-none">
            3D Ball-and-Stick Model
          </div>
          
          <div className="absolute bottom-3 right-3 bg-slate-900/90 text-[10px] text-[#64FFDA] px-2.5 py-1.5 rounded-full border border-slate-800 z-10 pointer-events-none font-mono">
            ↔ Rotate/Zoom/Pan
          </div>

          {isStructureValid ? (
            <iframe
              src={`https://embed.molview.org/v1/?mode=3D&cid=${String(cid).trim()}`}
              width="100%"
              height="100%"
              className="rounded-xl border-0 w-full h-full bg-white"
              title="3D chemical structure"
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400 bg-white rounded-xl">
              <p className="text-sm font-mono mb-2">3D model not available</p>
              <p className="text-xs text-slate-500 font-mono">No PubChem CID associated</p>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: CHEMICAL IDENTIFIERS */}
      {renderSectionHeader("Chemical Identifiers & Dimension Data", "Section 2")}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderIdentifierField("Molecular Formula", structure?.molecularFormula, "formula")}
        {renderIdentifierField("Molecular Weight", structure?.molecularWeight, "weight")}
        {renderIdentifierField("Exact Mass", structure?.exactMass, "exactMass")}
        {renderIdentifierField("Monoisotopic Mass", structure?.monoisotopicMass, "monoisotopicMass")}
        {renderIdentifierField("Canonical SMILES", structure?.smiles, "smiles", true)}
        {renderIdentifierField("IUPAC InChI", structure?.inchi, "inchi", true)}
        {renderIdentifierField("InChIKey", structure?.inchiKey, "inchikey", true)}
      </div>

      {/* SECTION 3: STRUCTURAL COMPLEXITY AND STEREOCHEMISTRY */}
      {renderSectionHeader("Structural Complexity & Stereochemistry", "Section 3")}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#0a0e1a]/80 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
          <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
            Stereochemistry / Chirality
          </span>
          <span className="font-sans text-xs font-medium text-slate-200 leading-relaxed">
            {structure?.stereochemistry || "Achiral (no stereocenters)"}
          </span>
        </div>

        <div className="bg-[#0a0e1a]/80 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
          <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
            Chiral Centers Count
          </span>
          <span className="font-mono text-xs font-bold text-indigo-300">
            {getChiralCenters()}
          </span>
        </div>

        <div className="bg-[#0a0e1a]/80 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
          <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
            Complexity Index
          </span>
          <span className="font-mono text-xs font-bold text-indigo-300">
            {extractComplexityScore()}
          </span>
        </div>

        <div className="bg-[#0a0e1a]/80 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between lg:col-span-2">
          <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
            Functional Groups & Features
          </span>
          <span className="font-sans text-xs text-slate-300 leading-relaxed">
            {structure?.functionalGroups || "Aromatic systems and saturated carbon nodes"}
          </span>
        </div>

        <div className="bg-[#0a0e1a]/80 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between lg:col-span-1">
          <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
            Structural Scaffold Core
          </span>
          <span className="font-sans text-xs text-slate-300 leading-relaxed">
            {structure?.scaffoldInfo || "High-integrity chemical core ring system"}
          </span>
        </div>

        <div className="bg-[#0a0e1a]/80 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
          <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
            H-Bond Donors
          </span>
          <span className="font-mono text-xs font-bold text-slate-200">
            {properties?.hBondDonors || "N/A"}
          </span>
        </div>

        <div className="bg-[#0a0e1a]/80 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
          <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
            H-Bond Acceptors
          </span>
          <span className="font-mono text-xs font-bold text-slate-200">
            {properties?.hBondAcceptors || "N/A"}
          </span>
        </div>

        <div className="bg-[#0a0e1a]/80 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
          <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
            Rotatable Bonds Count
          </span>
          <span className="font-mono text-xs font-bold text-slate-200">
            {properties?.rotatableBonds || "N/A"}
          </span>
        </div>

        <div className="bg-[#0a0e1a]/80 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between lg:col-span-3">
          <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
            Topological Polar Surface Area (TPSA)
          </span>
          <span className="font-mono text-xs font-semibold text-emerald-400">
            {properties?.tpsa || "N/A"}
          </span>
        </div>
      </div>

      {/* SECTION 4: CHEMICAL SIMILARITY SEARCH */}
      {renderSectionHeader("Chemical Similarity Search", "Section 4")}
      
      <div className="p-6 rounded-2xl border border-slate-800 bg-[#060914] space-y-5">
        
        {/* Slider on one line */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-1.5 border-b border-slate-800/50 pb-4">
          <div className="space-y-0.5">
            <span className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              Tanimoto Fingerprint Coefficient
            </span>
            <p className="text-[10px] text-slate-500">
              Matching based on PubChem 2D structural fingerprints.
            </p>
          </div>
          <div className="flex items-center gap-4 flex-1 max-w-md w-full sm:justify-end">
            <span className="text-xs text-slate-300 font-semibold whitespace-nowrap min-w-[75px]">
              Threshold: <strong className="font-mono text-indigo-400">{similarityThreshold}%</strong>
            </span>
            <input
              type="range"
              min="70"
              max="99"
              value={similarityThreshold}
              onChange={(e) => setSimilarityThreshold(Number(e.target.value))}
              className="flex-1 accent-indigo-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Connected Search Button & Results Card */}
        <div className="flex flex-col">
          <button
            type="button"
            onClick={() => handleSimilaritySearch(similarityThreshold)}
            disabled={loadingSimilarity || !structure?.smiles || structure.smiles === "Data not available"}
            className={`w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs transition-all duration-300 active:scale-[0.99] cursor-pointer shadow-lg shadow-indigo-950/20 ${
              (hasSearched || loadingSimilarity)
                ? "rounded-t-2xl rounded-b-none border-b border-indigo-500/20"
                : "rounded-2xl"
            }`}
          >
            {loadingSimilarity ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Searching Chemical Database...
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5" />
                Find Similar Compounds
              </>
            )}
          </button>

          {/* Results grid showing directly below with no gaps */}
          <AnimatePresence>
            {(hasSearched || loadingSimilarity) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="bg-[#050811]/90 border-x border-b border-slate-800/80 rounded-b-2xl overflow-hidden"
              >
                {loadingSimilarity ? (
                  <div className="p-12 flex flex-col items-center justify-center min-h-[180px]">
                    <Loader2 className="w-6 h-6 text-indigo-400 animate-spin mb-2" />
                    <span className="text-xs font-bold text-slate-400 font-mono animate-pulse">
                      Analyzing structural permutations...
                    </span>
                  </div>
                ) : similarityError ? (
                  <div className="p-5 flex items-center gap-2.5 text-rose-400 text-xs">
                    <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                    <span>{similarityError}</span>
                  </div>
                ) : similarCompounds && similarCompounds.length === 0 ? (
                  <div className="p-10 flex flex-col items-center justify-center text-center gap-1">
                    <span className="text-2xl">🔬</span>
                    <h4 className="text-xs font-bold text-slate-300 font-mono">No Similar Compounds Found</h4>
                    <p className="text-[11px] text-slate-500 max-w-xs leading-normal">
                      Try lowering the Tanimoto threshold slider to match more remote structural neighbors.
                    </p>
                  </div>
                ) : (
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 bg-slate-950/10">
                    {similarCompounds?.map((comp) => (
                      <div
                        key={comp.cid}
                        onClick={() => onSearch(comp.name)}
                        className="group flex flex-col bg-[#0b0e1b] hover:bg-[#12162b] border border-slate-800/80 hover:border-indigo-500/40 rounded-xl p-3 text-left transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_12px_rgba(99,102,241,0.15)] cursor-pointer"
                      >
                        {/* Compound PNG Image */}
                        <div className="aspect-square bg-white rounded-lg p-2.5 flex items-center justify-center mb-3 group-hover:bg-slate-50 transition-colors">
                          <img
                            src={comp.imageUrl}
                            alt={comp.name}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain mix-blend-multiply"
                          />
                        </div>
                        
                        {/* Compound Metadata */}
                        <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                          <div>
                            <CollapsibleTextBox collapsedHeight={30} boxBg="slate-950">
                              <h4 className="text-xs font-bold text-slate-200 leading-tight group-hover:text-indigo-300 transition-colors">
                                {comp.name}
                              </h4>
                            </CollapsibleTextBox>
                            <span className="block text-[10px] font-mono text-slate-500 mt-1">
                              CID: {comp.cid}
                            </span>
                          </div>
                          <CollapsibleTextBox collapsedHeight={25} boxBg="slate-950">
                            <span className="block font-mono text-[10px] text-indigo-400 font-semibold">
                              {comp.formula}
                            </span>
                          </CollapsibleTextBox>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

    </div>
  );
}
