import { useState } from "react";
import { GraduationCap, Quote, CheckCircle, Copy, ExternalLink, BookOpen, Landmark, Link } from "lucide-react";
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
  const [citationStyle, setCitationStyle] = useState<CitationStyle>("AMA");
  const [copiedCitation, setCopiedCitation] = useState(false);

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
                  <span className={`block font-mono text-xs ${getPlaceholderStyle(regulatory.monographUSP)}`}>
                    {renderFieldValue(regulatory.monographUSP, "USP reference not specified")}
                  </span>
                </div>
                <a
                  href="https://www.usp.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-center text-[10px] font-mono py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-colors block"
                >
                  Visit Official Site →
                </a>
              </div>

              <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">BP Monograph Reference</span>
                  <span className={`block font-mono text-xs ${getPlaceholderStyle(regulatory.monographBP)}`}>
                    {renderFieldValue(regulatory.monographBP, "BP reference not specified")}
                  </span>
                </div>
                <a
                  href="https://www.pharmacopoeia.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-center text-[10px] font-mono py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-colors block"
                >
                  Visit Official Site →
                </a>
              </div>

              <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">EP Monograph Reference</span>
                  <span className={`block font-mono text-xs ${getPlaceholderStyle(regulatory.monographEP)}`}>
                    {renderFieldValue(regulatory.monographEP, "EP reference not specified")}
                  </span>
                </div>
                <a
                  href="https://www.edqm.eu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-center text-[10px] font-mono py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-colors block"
                >
                  Visit Official Site →
                </a>
              </div>

              <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">IP Monograph Reference</span>
                  <span className={`block font-mono text-xs ${getPlaceholderStyle(regulatory.monographIP)}`}>
                    {renderFieldValue(regulatory.monographIP, "IP reference not specified")}
                  </span>
                </div>
                <a
                  href="https://www.ipc.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-center text-[10px] font-mono py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-colors block"
                >
                  Visit Official Site →
                </a>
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
                <span className="font-sans text-sm text-indigo-300 font-semibold">{regulatory.approvalStatus || "Approved"}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-0.5">ClinicalTrials.gov Directory</span>
                  <span className="text-xs text-slate-400">Search matching trials on ClinicalTrials.gov</span>
                </div>
                <a
                  href={regulatory.clinicalTrialsLink}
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
                <CollapsibleTextBox>
                  {regulatory.patentInfo || "Patent details not specified"}
                </CollapsibleTextBox>
              </div>

              <div className="space-y-1 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">Literature DOIs & Resources</span>
                <CollapsibleTextBox>
                  {regulatory.doiLinks || "Literature DOI links not specified"}
                </CollapsibleTextBox>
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
