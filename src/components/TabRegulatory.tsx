import { useState } from "react";
import { Edit3, Save, CheckCircle, GraduationCap, Quote, Copy, ExternalLink, BookOpen, Landmark, Link } from "lucide-react";
import { DrugRegulatoryResearch } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabRegulatoryProps {
  regulatory: DrugRegulatoryResearch;
  genericName: string;
  onUpdate: (updated: DrugRegulatoryResearch) => void;
}

type CitationStyle = "AMA" | "APA" | "Harvard" | "NLM";

export default function TabRegulatory({ regulatory, genericName, onUpdate }: TabRegulatoryProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<DrugRegulatoryResearch>({ ...regulatory });
  const [savedNotice, setSavedNotice] = useState(false);
  const [citationStyle, setCitationStyle] = useState<CitationStyle>("AMA");
  const [copiedCitation, setCopiedCitation] = useState(false);

  const handleSave = () => {
    onUpdate(formData);
    setIsEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const getPlaceholderStyle = (val: string) => {
    return val && val.trim().length > 0 ? "text-slate-200" : "text-slate-600 italic font-mono text-xs";
  };

  const renderFieldValue = (val: string, fallback: string = "Data not available — add manually") => {
    return val && val.trim().length > 0 ? val : fallback;
  };

  // Dynamically generate academic citations
  const generateCitation = (): string => {
    const today = new Date();
    const year = today.getFullYear();
    const formattedDate = today.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const recordUrl = window.location.href;

    switch (citationStyle) {
      case "AMA":
        return `PharmaNexus Editorial Board. ${genericName} Monograph. PharmaNexus Drug Information Portal. Published June 2026. Updated June 2026. Accessed ${formattedDate}. Available at: ${recordUrl}`;
      case "APA":
        return `PharmaNexus Editorial Board. (2026). ${genericName} Monograph: Academic & Clinical Standards. PharmaNexus. Retrieved ${formattedDate}, from ${recordUrl}`;
      case "Harvard":
        return `PharmaNexus, 2026. '${genericName} Monograph: Chemical & Analytical Index', PharmaNexus Drug Portal, [online]. Available at: <${recordUrl}> [Accessed ${formattedDate}].`;
      case "NLM":
        return `PharmaNexus [Internet]. PharmaNexus Editorial Board; 2026. ${genericName} Monograph: Clinical & Analytical standards; [retrieved ${formattedDate}]. Available from: ${recordUrl}`;
      default:
        return "";
    }
  };

  const handleCopyCitation = () => {
    const citation = generateCitation();
    navigator.clipboard.writeText(citation);
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-400" />
            Regulatory Compliance & Academic Research
          </h2>
          <DataSourceBadge sources={["PubMed", "OpenFDA", "PharmaVerse", "PharmaDex", "PharmaVault"]} />
        </div>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 animate-fadeIn">
              <CheckCircle className="w-4.5 h-4.5" /> Saved regulatory data
            </span>
          )}
          {isEditing ? (
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs sm:text-sm shadow-md cursor-pointer transition-all active:scale-95"
            >
              <Save className="w-4 h-4" /> Save Regulatory Details
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-medium text-xs sm:text-sm cursor-pointer transition-all active:scale-95"
            >
              <Edit3 className="w-4 h-4 text-indigo-400" /> Edit Compliance Records
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monographs & Regulatory Parameters (Left) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pharmacopeia Monograph references */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Landmark className="w-4 h-4 text-indigo-400" />
              Pharmacopoeia Monograph References
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">USP Monograph Reference</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      value={formData.monographUSP}
                      placeholder="e.g. USP 43-NF 38, Page 1284"
                      onChange={(e) => setFormData({ ...formData, monographUSP: e.target.value })}
                    />
                  ) : (
                    <span className={`block font-mono text-xs ${getPlaceholderStyle(formData.monographUSP)}`}>
                      {renderFieldValue(formData.monographUSP, "USP reference not specified")}
                    </span>
                  )}
                </div>
                {!isEditing && (
                  <a
                    href="https://www.usp.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-center text-[10px] font-mono py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-colors block"
                  >
                    Visit Official Site →
                  </a>
                )}
              </div>

              <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">BP Monograph Reference</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      value={formData.monographBP}
                      placeholder="e.g. British Pharmacopoeia 2023 Vol 1"
                      onChange={(e) => setFormData({ ...formData, monographBP: e.target.value })}
                    />
                  ) : (
                    <span className={`block font-mono text-xs ${getPlaceholderStyle(formData.monographBP)}`}>
                      {renderFieldValue(formData.monographBP, "BP reference not specified")}
                    </span>
                  )}
                </div>
                {!isEditing && (
                  <a
                    href="https://www.pharmacopoeia.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-center text-[10px] font-mono py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-colors block"
                  >
                    Visit Official Site →
                  </a>
                )}
              </div>

              <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">EP Monograph Reference</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      value={formData.monographEP}
                      placeholder="e.g. Ph. Eur. 10th Edition compliant"
                      onChange={(e) => setFormData({ ...formData, monographEP: e.target.value })}
                    />
                  ) : (
                    <span className={`block font-mono text-xs ${getPlaceholderStyle(formData.monographEP)}`}>
                      {renderFieldValue(formData.monographEP, "EP reference not specified")}
                    </span>
                  )}
                </div>
                {!isEditing && (
                  <a
                    href="https://www.edqm.eu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-center text-[10px] font-mono py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-colors block"
                  >
                    Visit Official Site →
                  </a>
                )}
              </div>

              <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">IP Monograph Reference</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                      value={formData.monographIP}
                      placeholder="e.g. Indian Pharmacopoeia 2022 standards"
                      onChange={(e) => setFormData({ ...formData, monographIP: e.target.value })}
                    />
                  ) : (
                    <span className={`block font-mono text-xs ${getPlaceholderStyle(formData.monographIP)}`}>
                      {renderFieldValue(formData.monographIP, "IP reference not specified")}
                    </span>
                  )}
                </div>
                {!isEditing && (
                  <a
                    href="https://www.ipc.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-center text-[10px] font-mono py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-colors block"
                  >
                    Visit Official Site →
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Clinical Trials and Regulatory Status */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              Approval Status & Trials Lookup
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">Global Regulatory Approval</span>
                {isEditing ? (
                  <input
                    type="text"
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                    value={formData.approvalStatus}
                    onChange={(e) => setFormData({ ...formData, approvalStatus: e.target.value })}
                  />
                ) : (
                  <span className="font-sans text-sm text-indigo-300 font-semibold">{formData.approvalStatus || "Approved"}</span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-0.5">ClinicalTrials.gov Directory</span>
                  <span className="text-xs text-slate-400">Search matching trials on ClinicalTrials.gov</span>
                </div>
                <a
                  href={formData.clinicalTrialsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
                >
                  Search active studies <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Patents & DOI Links */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Link className="w-4 h-4 text-indigo-400" />
              Patents & External Literature
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">Patent Details & Orange Book filings</span>
                {isEditing ? (
                  <textarea
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                    value={formData.patentInfo}
                    placeholder="Enter active patent IDs or expiration windows..."
                    onChange={(e) => setFormData({ ...formData, patentInfo: e.target.value })}
                  />
                ) : (
                  <CollapsibleTextBox>
                    {formData.patentInfo}
                  </CollapsibleTextBox>
                )}
              </div>

              <div className="space-y-1 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">Literature DOIs & Resources</span>
                {isEditing ? (
                  <textarea
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                    value={formData.doiLinks}
                    placeholder="Specify external DOI links..."
                    onChange={(e) => setFormData({ ...formData, doiLinks: e.target.value })}
                  />
                ) : (
                  <CollapsibleTextBox>
                    {formData.doiLinks}
                  </CollapsibleTextBox>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* PubMed Bibliography & Citation Generator (Right) */}
        <div className="space-y-6">
          {/* Academic Citation Generator */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Quote className="w-4 h-4 text-indigo-400" />
              Academic Citation Generator
            </h3>

            <div className="flex gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800">
              {(["AMA", "APA", "Harvard", "NLM"] as CitationStyle[]).map((style) => (
                <button
                  key={style}
                  onClick={() => setCitationStyle(style)}
                  className={`flex-1 py-1 text-[10px] font-semibold tracking-wider font-mono rounded cursor-pointer transition-colors ${
                    citationStyle === style ? "bg-indigo-600 text-white shadow" : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>

            <CollapsibleTextBox>
              <div className="font-mono text-xs text-indigo-300 break-words select-all select-none">
                "{generateCitation()}"
              </div>
            </CollapsibleTextBox>

            <button
              onClick={handleCopyCitation}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold tracking-wide shadow transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedCitation ? (
                <>
                  <CheckCircle className="w-4 h-4 text-emerald-300" /> Citation Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy Citation to Clipboard
                </>
              )}
            </button>
          </div>

          {/* PubMed Bibliography */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 border-b border-slate-800 pb-2">
              PubMed Indexed Literature (Latest)
            </h3>
            <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
              {regulatory.pubmedArticles.length > 0 ? (
                regulatory.pubmedArticles.map((art) => (
                  <div
                    key={art.id}
                    className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5 hover:border-slate-700 transition-colors"
                  >
                    <h4 className="text-xs font-semibold text-slate-200 leading-relaxed font-sans">
                      {art.title}
                    </h4>
                    <span className="block text-[10px] text-slate-500 font-sans">
                      {art.authors} ({art.year}) | <span className="italic">{art.journal}</span>
                    </span>
                    <a
                      href={art.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                    >
                      Read on PubMed (PMID: {art.id}) <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-slate-600 text-xs font-mono">
                  No active PubMed articles indexed for this compound.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
