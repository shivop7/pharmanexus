import { useState, useEffect } from "react";
import { X, Search, Loader2, AlertCircle, HelpCircle, FlaskConical, Binary, Tag } from "lucide-react";

interface KetcherModalProps {
  onClose: () => void;
  onSearch: (query: string) => void;
}

export default function KetcherModal({ onClose, onSearch }: KetcherModalProps) {
  const [activeTab, setActiveTab] = useState<"smiles" | "nameCas">("smiles");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // SMILES State
  const [smiles, setSmiles] = useState("");
  const [debouncedSmiles, setDebouncedSmiles] = useState("");
  const [smilesLoading, setSmilesLoading] = useState(false);
  const [smilesError, setSmilesError] = useState(false);

  // Name/CAS State
  const [nameOrCas, setNameOrCas] = useState("");
  const [debouncedNameOrCas, setDebouncedNameOrCas] = useState("");
  const [nameLoading, setNameLoading] = useState(false);
  const [nameError, setNameError] = useState(false);

  // Debounce effect for SMILES structure preview
  useEffect(() => {
    if (!smiles.trim()) {
      setDebouncedSmiles("");
      setSmilesLoading(false);
      setSmilesError(false);
      return;
    }

    setSmilesLoading(true);
    setSmilesError(false);

    const handler = setTimeout(() => {
      setDebouncedSmiles(smiles.trim());
    }, 800);

    return () => {
      clearTimeout(handler);
    };
  }, [smiles]);

  // Debounce effect for Name/CAS structure preview
  useEffect(() => {
    if (!nameOrCas.trim()) {
      setDebouncedNameOrCas("");
      setNameLoading(false);
      setNameError(false);
      return;
    }

    setNameLoading(true);
    setNameError(false);

    const handler = setTimeout(() => {
      setDebouncedNameOrCas(nameOrCas.trim());
    }, 800);

    return () => {
      clearTimeout(handler);
    };
  }, [nameOrCas]);

  // Handle Search Execution
  const handleSearchStructure = async () => {
    if (activeTab === "smiles") {
      const trimmedSmiles = smiles.trim();
      if (!trimmedSmiles) {
        setError("Please enter or paste a SMILES chemical string first.");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Fetch PubChem CID for this SMILES to verify and redirect
        const searchUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(trimmedSmiles)}/cids/JSON`;
        const res = await fetch(searchUrl);
        if (!res.ok) {
          throw new Error("No matching compound found for this chemical structure. Ensure your SMILES formula is correct.");
        }

        const data = await res.json();
        const cids = data.IdentifierList?.CID || [];
        if (cids.length === 0) {
          throw new Error("No matching compound CID found for this chemical structure.");
        }

        const firstCid = cids[0];
        onSearch(String(firstCid));
        onClose();
      } catch (err: any) {
        console.error("Structure search error:", err);
        setError(err.message || "An error occurred while connecting to the PubChem chemical registry.");
      } finally {
        setLoading(false);
      }
    } else {
      const trimmedQuery = nameOrCas.trim();
      if (!trimmedQuery) {
        setError("Please enter a compound name or CAS Registry Number.");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Verify existence of compound name in PubChem before triggering full page load
        const verifyUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(trimmedQuery)}/cids/JSON`;
        const res = await fetch(verifyUrl);
        if (!res.ok) {
          throw new Error("No compound found matching this name or CAS number. Please check the spelling.");
        }

        const data = await res.json();
        const cids = data.IdentifierList?.CID || [];
        if (cids.length === 0) {
          throw new Error("No matching compound CID found for this query.");
        }

        onSearch(trimmedQuery);
        onClose();
      } catch (err: any) {
        console.error("Name/CAS search error:", err);
        setError(err.message || "An error occurred while connecting to the PubChem chemical registry.");
      } finally {
        setLoading(false);
      }
    }
  };

  const smilesPreviewUrl = debouncedSmiles
    ? `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(debouncedSmiles)}/PNG`
    : "";

  const namePreviewUrl = debouncedNameOrCas
    ? `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(debouncedNameOrCas)}/PNG`
    : "";

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {/* 800px wide, 600px tall Modal panel */}
      <div className="relative bg-[#0c0f1a] border border-slate-800 rounded-2xl w-full max-w-[800px] h-[600px] flex flex-col shadow-2xl shadow-indigo-950/50 overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800/80 bg-[#090b13] flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-sm">🖊️</span>
            <h3 className="text-xs sm:text-sm font-bold text-slate-100 uppercase tracking-widest font-mono">
              Draw & Identify Structure
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800/60 border border-slate-800/60 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Custom Tab Switcher */}
        <div className="flex border-b border-slate-800/60 bg-[#070911] px-4 flex-shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab("smiles");
              setError(null);
            }}
            className={`py-3 px-4 font-mono text-xs font-semibold tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "smiles"
                ? "border-indigo-500 text-white bg-slate-900/40"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            SMILES Live Previewer
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("nameCas");
              setError(null);
            }}
            className={`py-3 px-4 font-mono text-xs font-semibold tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "nameCas"
                ? "border-indigo-500 text-white bg-slate-900/40"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            Search by Name or CAS
          </button>
        </div>

        {/* Modal Body / Active Tab Content */}
        <div className="flex-1 p-5 bg-slate-950/40 flex flex-col gap-4 min-h-0 overflow-y-auto">
          
          {activeTab === "smiles" ? (
            /* TAB 1: SMILES INPUT & LIVE PREVIEW */
            <div className="flex-1 flex flex-col gap-4 min-h-0">
              {/* 2D Structure Preview Area (Canvas) */}
              <div className="relative flex-1 min-h-[220px] border border-slate-800 rounded-xl overflow-hidden bg-white shadow-inner flex items-center justify-center p-4">
                {!smiles.trim() ? (
                  <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
                    <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center shadow-sm">
                      <FlaskConical className="w-7 h-7 text-slate-400" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-700 font-mono">
                        Structure Canvas Empty
                      </p>
                      <p className="text-[11px] text-slate-400 max-w-sm">
                        Paste a SMILES string below to preview the chemical structure in real time.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Live Image Rendering */}
                    {smilesPreviewUrl && !smilesError && (
                      <img
                        src={smilesPreviewUrl}
                        alt="SMILES 2D Chemical Structure Preview"
                        referrerPolicy="no-referrer"
                        onLoad={() => setSmilesLoading(false)}
                        onError={() => {
                          setSmilesLoading(false);
                          setSmilesError(true);
                        }}
                        className={`max-h-full max-w-full object-contain mix-blend-multiply transition-all duration-300 ${
                          smilesLoading ? "opacity-30 blur-[2px]" : "opacity-100"
                        }`}
                      />
                    )}

                    {/* Status Overlays */}
                    {smilesLoading && (
                      <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                        <span className="text-[10px] font-mono font-bold text-slate-600 tracking-wide animate-pulse">
                          Generating preview...
                        </span>
                      </div>
                    )}

                    {smilesError && (
                      <div className="absolute inset-0 bg-slate-50 flex flex-col items-center justify-center text-center p-6 space-y-2">
                        <AlertCircle className="w-10 h-10 text-rose-500/80" />
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-slate-700 font-mono">
                            Preview Generation Failed
                          </p>
                          <p className="text-[10px] text-slate-400 max-w-xs leading-normal">
                            Invalid SMILES structure or connection issue. Double check your structural input format.
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* SMILES Input field */}
              <div className="space-y-2 flex-shrink-0">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block">
                    SMILES Chemical Representation
                  </label>
                  <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
                    Tip: You can get SMILES from PubChem, ChemDraw, or ChemSketch and paste it here.
                  </p>
                </div>

                <div className="relative flex items-center bg-slate-900/80 border border-slate-800 rounded-xl focus-within:border-indigo-500/50 transition-colors">
                  <input
                    type="text"
                    placeholder="e.g. CC(=O)OC1=CC=CC=C1C(=O)O"
                    value={smiles}
                    onChange={(e) => {
                      setSmiles(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-transparent py-3 px-4 text-white placeholder-slate-600 text-xs sm:text-sm outline-none font-mono"
                  />
                  {smiles && (
                    <button
                      type="button"
                      onClick={() => setSmiles("")}
                      className="px-4 text-slate-400 hover:text-slate-200 text-xs font-semibold cursor-pointer font-mono"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* TAB 2: SEARCH BY NAME OR CAS */
            <div className="flex-1 flex flex-col gap-4 min-h-0">
              {/* 2D Structure Preview Area (Canvas) */}
              <div className="relative flex-1 min-h-[220px] border border-slate-800 rounded-xl overflow-hidden bg-white shadow-inner flex items-center justify-center p-4">
                {!nameOrCas.trim() ? (
                  <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
                    <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center shadow-sm">
                      <Search className="w-6 h-6 text-slate-400" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-700 font-mono">
                        Input Identifier Query
                      </p>
                      <p className="text-[11px] text-slate-400 max-w-sm">
                        Enter a compound name or CAS registry number below to discover its structure.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Live Image Rendering */}
                    {namePreviewUrl && !nameError && (
                      <img
                        src={namePreviewUrl}
                        alt="Name/CAS 2D Chemical Structure Preview"
                        referrerPolicy="no-referrer"
                        onLoad={() => setNameLoading(false)}
                        onError={() => {
                          setNameLoading(false);
                          setNameError(true);
                        }}
                        className={`max-h-full max-w-full object-contain mix-blend-multiply transition-all duration-300 ${
                          nameLoading ? "opacity-30 blur-[2px]" : "opacity-100"
                        }`}
                      />
                    )}

                    {/* Status Overlays */}
                    {nameLoading && (
                      <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                        <span className="text-[10px] font-mono font-bold text-slate-600 tracking-wide animate-pulse">
                          Searching PubChem...
                        </span>
                      </div>
                    )}

                    {nameError && (
                      <div className="absolute inset-0 bg-slate-50 flex flex-col items-center justify-center text-center p-6 space-y-2">
                        <AlertCircle className="w-10 h-10 text-indigo-400/80" />
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-slate-700 font-mono">
                            No immediate preview
                          </p>
                          <p className="text-[10px] text-slate-400 max-w-xs leading-normal">
                            Preview drawing is pending search or structure has no direct 2D model stored under this name.
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Name/CAS Input field */}
              <div className="space-y-2 flex-shrink-0">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block">
                    Compound Name or CAS Registry ID
                  </label>
                  <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
                    Tip: Enter common names (e.g. Paracetamol) or CAS Registry Numbers (e.g. 103-90-2) to preview and search.
                  </p>
                </div>

                <div className="relative flex items-center bg-slate-900/80 border border-slate-800 rounded-xl focus-within:border-indigo-500/50 transition-colors">
                  <input
                    type="text"
                    placeholder="e.g. Ibuprofen or 15687-27-1"
                    value={nameOrCas}
                    onChange={(e) => {
                      setNameOrCas(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-transparent py-3 px-4 text-white placeholder-slate-600 text-xs sm:text-sm outline-none font-mono"
                  />
                  {nameOrCas && (
                    <button
                      type="button"
                      onClick={() => setNameOrCas("")}
                      className="px-4 text-slate-400 hover:text-slate-200 text-xs font-semibold cursor-pointer font-mono"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Feedback & Errors section */}
          {error && (
            <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/5 flex items-start gap-2.5 text-xs text-rose-300 flex-shrink-0 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Modal Footer / Search Button */}
        <div className="p-4 sm:p-5 border-t border-slate-800/80 bg-[#080a11] flex-shrink-0">
          <button
            onClick={handleSearchStructure}
            disabled={loading || (activeTab === "smiles" ? !smiles.trim() : !nameOrCas.trim())}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-xs transition-all active:scale-95 cursor-pointer shadow-lg shadow-indigo-950/20"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Identifying compound in PubChem Registry...
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5" />
                {activeTab === "smiles" ? "Search this Structure" : "Search this Compound"}
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
