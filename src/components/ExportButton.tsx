import React, { useState, useEffect, useRef } from "react";
import { Download, FileText, Table, FileSpreadsheet, Loader2, Sparkles } from "lucide-react";
import { FullDrugData } from "../types";

// Helper to load external libraries on demand
const loadLibrary = (url: string, globalName: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if ((window as any)[globalName]) {
      resolve((window as any)[globalName]);
      return;
    }
    const script = document.createElement("script");
    script.src = url;
    script.async = true;
    script.onload = () => {
      resolve((window as any)[globalName]);
    };
    script.onerror = (err) => {
      reject(err);
    };
    document.body.appendChild(script);
  });
};

interface ExportButtonProps {
  drugData: FullDrugData;
}

export default function ExportButton({ drugData }: ExportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // PDF Export
  const handlePdfExport = () => {
    setIsOpen(false);
    // Directly trigger window.print
    window.print();
  };

  // Excel Export
  const handleExcelExport = async () => {
    setIsOpen(false);
    setIsExporting(true);
    try {
      const XLSX = await loadLibrary(
        "https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js",
        "XLSX"
      );

      if (!XLSX) {
        throw new Error("Excel export engine (SheetJS) could not be initialized.");
      }

      const wb = XLSX.utils.book_new();
      const exportDateStr = new Date().toLocaleString();

      // Standard footer to append
      const appendMetadata = (rows: any[][]) => {
        rows.push([]);
        rows.push([]);
        rows.push(["--- Export Profile ---"]);
        rows.push(["Drug Name", drugData.overview.genericName]);
        rows.push(["Export Date", exportDateStr]);
        rows.push(["DataSource", "Data sourced from PubChem, ChEMBL, OpenFDA via PharmaNexus"]);
        return rows;
      };

      // Sheet 1: Overview
      const overviewRows = [
        ["PharmaNexus Compound Monograph - Overview"],
        [],
        ["Generic Name", drugData.overview.genericName || ""],
        ["Brand Names", (drugData.overview.brandNames || []).join(", ") || ""],
        ["Synonyms", (drugData.overview.synonyms || []).join(", ") || ""],
        ["Therapeutic Class", drugData.overview.therapeuticClass || ""],
        ["Drug Class", drugData.overview.drugClass || ""],
        ["ATC Code", drugData.overview.atcCode || ""],
        ["CAS Number", drugData.overview.casNumber || ""],
        ["UNII", drugData.overview.unii || ""],
        ["PubChem CID", drugData.overview.cid || ""],
        ["DrugBank ID", drugData.overview.drugBankId || ""],
        ["ChEMBL ID", drugData.overview.chemblId || ""],
        ["KEGG ID", drugData.overview.keggId || ""],
        ["Description", drugData.pharmacology.description || ""],
      ];
      const overviewSheet = XLSX.utils.aoa_to_sheet(appendMetadata(overviewRows));
      XLSX.utils.book_append_sheet(wb, overviewSheet, "Overview");

      // Sheet 2: Properties
      const propertiesRows = [
        ["PharmaNexus Compound Monograph - Physicochemical Properties"],
        [],
        ["Molecular Formula", drugData.structure.molecularFormula || ""],
        ["Molecular Weight", drugData.structure.molecularWeight || ""],
        ["Exact Mass", drugData.structure.exactMass || ""],
        ["SMILES", drugData.structure.smiles || ""],
        ["InChIKey", drugData.structure.inchiKey || ""],
        ["Physical State", drugData.properties.physicalState || ""],
        ["Appearance", drugData.properties.appearance || ""],
        ["LogP (Lipophilicity)", drugData.properties.logP || ""],
        ["pKa (Ionization Index)", drugData.properties.pKa || ""],
        ["Solubility", drugData.properties.solubility || ""],
        ["Melting Point", drugData.properties.meltingPoint || ""],
        ["Boiling Point", drugData.properties.boilingPoint || ""],
        ["TPSA", drugData.properties.tpsa || ""],
        ["H-Bond Donors", drugData.properties.hBondDonors || ""],
        ["H-Bond Acceptors", drugData.properties.hBondAcceptors || ""],
      ];
      const propertiesSheet = XLSX.utils.aoa_to_sheet(appendMetadata(propertiesRows));
      XLSX.utils.book_append_sheet(wb, propertiesSheet, "Properties");

      // Sheet 3: Pharmacology
      const pharmacologyRows = [
        ["PharmaNexus Compound Monograph - Pharmacology & Toxicology"],
        [],
        ["Mechanism of Action", drugData.pharmacology.mechanismOfAction || ""],
        ["Indications", drugData.pharmacology.indications || ""],
        ["Contraindications", drugData.pharmacology.contraindications || ""],
        ["Adverse Effects", drugData.pharmacology.adverseEffects || ""],
        ["Pregnancy Category", drugData.pharmacology.pregnancyCategory || ""],
        ["Lactation Safety", drugData.pharmacology.lactationSafety || ""],
        ["Toxicity Profile", drugData.pharmacology.toxicity || ""],
        ["LD50 Value", drugData.pharmacology.ld50 || ""],
      ];
      const pharmacologySheet = XLSX.utils.aoa_to_sheet(appendMetadata(pharmacologyRows));
      XLSX.utils.book_append_sheet(wb, pharmacologySheet, "Pharmacology");

      // Sheet 4: ADME
      const admeRows = [
        ["PharmaNexus Compound Monograph - Pharmacokinetics & ADME"],
        [],
        ["Absorption Pathway", drugData.pk.absorption || ""],
        ["Volume of Distribution", drugData.pk.volumeOfDistribution || ""],
        ["Distribution notes", drugData.pk.distribution || ""],
        ["Metabolism Profile", drugData.pk.metabolism || ""],
        ["Excretion / Elimination Route", drugData.pk.excretion || ""],
        ["Half-life (t1/2)", drugData.pk.halfLife || ""],
        ["Protein Binding", drugData.pk.proteinBinding || ""],
        ["Bioavailability", drugData.pk.bioavailability || ""],
        ["Clearance Rate", drugData.pk.pbpkNotes || ""],
      ];
      const admeSheet = XLSX.utils.aoa_to_sheet(appendMetadata(admeRows));
      XLSX.utils.book_append_sheet(wb, admeSheet, "ADME");

      // Sheet 5: Formulation
      const formulationRows = [
        ["PharmaNexus Compound Monograph - Formulation Specifications"],
        [],
        ["Dosage Forms", drugData.formulation.dosageForms || ""],
        ["Strengths Available", drugData.formulation.strengths || ""],
        ["Route of Administration", drugData.formulation.routeOfAdministration || ""],
        ["Excipients Profile", drugData.formulation.excipients || ""],
        ["Storage Conditions", drugData.formulation.storageConditions || ""],
        ["Stability Studies", drugData.formulation.stabilityStudies || ""],
        ["ICH Stability Guidelines", drugData.formulation.ichGuidelines || ""],
      ];
      const formulationSheet = XLSX.utils.aoa_to_sheet(appendMetadata(formulationRows));
      XLSX.utils.book_append_sheet(wb, formulationSheet, "Formulation");

      // Sheet 6: Analytical
      const analyticalRows = [
        ["PharmaNexus Compound Monograph - Analytical Methods"],
        [],
        ["UV-Vis (Lambda Max)", drugData.analytical.uv?.lambdaMax || ""],
        ["UV Solvent", drugData.analytical.uv?.solvent || ""],
        ["FTIR Spectral Peaks", drugData.analytical.ftir?.peaks || ""],
        ["HPLC Column specifications", drugData.analytical.hplc?.column || ""],
        ["HPLC Mobile Phase", drugData.analytical.hplc?.mobilePhase || ""],
        ["HPLC Flow Rate", drugData.analytical.hplc?.flowRate || ""],
        ["HPLC Detection", drugData.analytical.hplc?.detection || ""],
        ["HPLC Retention Time", drugData.analytical.hplc?.retentionTime || ""],
        ["LC-MS/MS Conditions", drugData.analytical.lcms?.conditions || ""],
        ["Mass Spec Fragmentation", drugData.analytical.massSpec?.fragmentation || ""],
        ["Forced Degradation results", drugData.analytical.forcedDegradation?.results || ""],
        ["Dissolution Apparatus", drugData.analytical.dissolution?.apparatus || ""],
      ];
      const analyticalSheet = XLSX.utils.aoa_to_sheet(appendMetadata(analyticalRows));
      XLSX.utils.book_append_sheet(wb, analyticalSheet, "Analytical");

      // Sheet 7: Regulatory
      const regulatoryRows = [
        ["PharmaNexus Compound Monograph - Regulatory & USP Standards"],
        [],
        ["USP Pharmacopeia status", drugData.regulatory.monographUSP || ""],
        ["BP Pharmacopeia status", drugData.regulatory.monographBP || ""],
        ["EP Pharmacopeia status", drugData.regulatory.monographEP || ""],
        ["Approval Status (FDA)", drugData.regulatory.approvalStatus || ""],
        ["Patent Status", drugData.regulatory.patentInfo || ""],
        ["Clinical Trials Reference", drugData.regulatory.clinicalTrialsLink || ""],
        ["DOI / Scientific Literature Links", drugData.regulatory.doiLinks || ""],
      ];
      const regulatorySheet = XLSX.utils.aoa_to_sheet(appendMetadata(regulatoryRows));
      XLSX.utils.book_append_sheet(wb, regulatorySheet, "Regulatory");

      // Write Workbook to file
      XLSX.writeFile(wb, `${drugData.overview.genericName}_Monograph_Export.xlsx`);
    } catch (err: any) {
      console.error("Excel export error:", err);
      alert("Failed to export Excel monograph: " + err.message);
    } finally {
      setIsExporting(false);
    }
  };

  // Word (DOCX) Export
  const handleWordExport = async () => {
    setIsOpen(false);
    setIsExporting(true);
    try {
      const docx = await loadLibrary(
        "https://unpkg.com/docx@8.5.0/build/index.js",
        "docx"
      );

      if (!docx) {
        throw new Error("Word export engine (docx.js) could not be initialized.");
      }

      const { Document, Paragraph, TextRun, HeadingLevel, Packer } = docx;

      const exportDateStr = new Date().toLocaleDateString();

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: [
              // Title Document Header
              new Paragraph({
                text: `PharmaNexus Research Registry: ${drugData.overview.genericName}`,
                heading: HeadingLevel.HEADING_1,
                spacing: { after: 120, before: 120 }
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: "Export Date: ", bold: true }),
                  new TextRun({ text: exportDateStr }),
                  new TextRun({ text: "  |  Attribution: Data sourced from PubChem, ChEMBL, OpenFDA via PharmaNexus", italic: true })
                ],
                spacing: { after: 400 }
              }),

              // Section 1: Overview
              new Paragraph({ text: "1. Overview", heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } }),
              new Paragraph({ text: `Generic Name: ${drugData.overview.genericName || "Data not available"}` }),
              new Paragraph({ text: `Brand Names: ${(drugData.overview.brandNames || []).join(", ") || "Data not available"}` }),
              new Paragraph({ text: `Synonyms: ${(drugData.overview.synonyms || []).join(", ") || "Data not available"}` }),
              new Paragraph({ text: `Therapeutic Class: ${drugData.overview.therapeuticClass || "Data not available"}` }),
              new Paragraph({ text: `Drug Class: ${drugData.overview.drugClass || "Data not available"}` }),
              new Paragraph({ text: `ATC Code: ${drugData.overview.atcCode || "Data not available"}` }),
              new Paragraph({ text: `CAS Number: ${drugData.overview.casNumber || "Data not available"}` }),
              new Paragraph({ text: `PubChem CID: ${drugData.overview.cid || "Data not available"}` }),
              new Paragraph({ text: `ChEMBL ID: ${drugData.overview.chemblId || "Data not available"}` }),
              new Paragraph({ text: `DrugBank ID: ${drugData.overview.drugBankId || "Data not available"}` }),
              new Paragraph({ text: `Description Summary: ${drugData.pharmacology.description || "Data not available"}` }),

              // Section 2: Properties
              new Paragraph({ text: "2. Physicochemical Properties", heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } }),
              new Paragraph({ text: `Molecular Formula: ${drugData.structure.molecularFormula || "Data not available"}` }),
              new Paragraph({ text: `Molecular Weight: ${drugData.structure.molecularWeight || "Data not available"}` }),
              new Paragraph({ text: `SMILES Structure: ${drugData.structure.smiles || "Data not available"}` }),
              new Paragraph({ text: `InChIKey ID: ${drugData.structure.inchiKey || "Data not available"}` }),
              new Paragraph({ text: `Physical State: ${drugData.properties.physicalState || "Data not available"}` }),
              new Paragraph({ text: `Appearance Profile: ${drugData.properties.appearance || "Data not available"}` }),
              new Paragraph({ text: `LogP (Octanol-Water Partition): ${drugData.properties.logP || "Data not available"}` }),
              new Paragraph({ text: `pKa: ${drugData.properties.pKa || "Data not available"}` }),
              new Paragraph({ text: `Aqueous Solubility: ${drugData.properties.solubility || "Data not available"}` }),
              new Paragraph({ text: `Melting Point: ${drugData.properties.meltingPoint || "Data not available"}` }),
              new Paragraph({ text: `Boiling Point: ${drugData.properties.boilingPoint || "Data not available"}` }),

              // Section 3: Pharmacology
              new Paragraph({ text: "3. Pharmacology & Safety Profiles", heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } }),
              new Paragraph({ text: `Mechanism of Action: ${drugData.pharmacology.mechanismOfAction || "Data not available"}` }),
              new Paragraph({ text: `Approved Indications: ${drugData.pharmacology.indications || "Data not available"}` }),
              new Paragraph({ text: `Absolute Contraindications: ${drugData.pharmacology.contraindications || "Data not available"}` }),
              new Paragraph({ text: `Common Adverse Effects: ${drugData.pharmacology.adverseEffects || "Data not available"}` }),
              new Paragraph({ text: `FDA Pregnancy Category: ${drugData.pharmacology.pregnancyCategory || "Data not available"}` }),
              new Paragraph({ text: `Lactation / Breastfeeding Safety: ${drugData.pharmacology.lactationSafety || "Data not available"}` }),
              new Paragraph({ text: `Toxicity Profile: ${drugData.pharmacology.toxicity || "Data not available"}` }),

              // Section 4: ADME
              new Paragraph({ text: "4. Pharmacokinetics (ADME)", heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } }),
              new Paragraph({ text: `Gastrointestinal/Systemic Absorption: ${drugData.pk.absorption || "Data not available"}` }),
              new Paragraph({ text: `Volume of Distribution: ${drugData.pk.volumeOfDistribution || "Data not available"}` }),
              new Paragraph({ text: `Systemic Distribution Notes: ${drugData.pk.distribution || "Data not available"}` }),
              new Paragraph({ text: `Metabolic Pathways: ${drugData.pk.metabolism || "Data not available"}` }),
              new Paragraph({ text: `Elimination & Excretion: ${drugData.pk.excretion || "Data not available"}` }),
              new Paragraph({ text: `Biological Half-life (t1/2): ${drugData.pk.halfLife || "Data not available"}` }),
              new Paragraph({ text: `Plasma Protein Binding Rate: ${drugData.pk.proteinBinding || "Data not available"}` }),
              new Paragraph({ text: `Bioavailability percentage: ${drugData.pk.bioavailability || "Data not available"}` }),

              // Section 5: Formulation
              new Paragraph({ text: "5. Formulation & Storage Specifications", heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } }),
              new Paragraph({ text: `Available Dosage Forms: ${drugData.formulation.dosageForms || "Data not available"}` }),
              new Paragraph({ text: `Strengths Profile: ${drugData.formulation.strengths || "Data not available"}` }),
              new Paragraph({ text: `Routes of Administration: ${drugData.formulation.routeOfAdministration || "Data not available"}` }),
              new Paragraph({ text: `Inactive Excipients: ${drugData.formulation.excipients || "Data not available"}` }),
              new Paragraph({ text: `Clinical Storage Conditions: ${drugData.formulation.storageConditions || "Data not available"}` }),
              new Paragraph({ text: `Stability Profiles: ${drugData.formulation.stabilityStudies || "Data not available"}` }),

              // Section 6: Analytical Methods
              new Paragraph({ text: "6. Analytical Specifications", heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } }),
              new Paragraph({ text: `UV Absorption Maxima (Lambda max): ${drugData.analytical.uv?.lambdaMax || "N/A"} (${drugData.analytical.uv?.solvent || "No solvent registered"})` }),
              new Paragraph({ text: `FTIR Wave Peaks: ${drugData.analytical.ftir?.peaks || "Data not available"}` }),
              new Paragraph({ text: `HPLC Column specs: ${drugData.analytical.hplc?.column || "Data not available"}` }),
              new Paragraph({ text: `HPLC Mobile Phase: ${drugData.analytical.hplc?.mobilePhase || "Data not available"}` }),
              new Paragraph({ text: `HPLC Retention Time: ${drugData.analytical.hplc?.retentionTime || "Data not available"}` }),
              new Paragraph({ text: `LC-MS / Mass Spec ionization peaks: ${drugData.analytical.massSpec?.peaks || "Data not available"}` }),
              new Paragraph({ text: `Dissolution Apparatus profile: ${drugData.analytical.dissolution?.apparatus || "Data not available"}` }),

              // Section 7: Regulatory
              new Paragraph({ text: "7. Regulatory, Patent, & Monographs", heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } }),
              new Paragraph({ text: `USP Monograph listing: ${drugData.regulatory.monographUSP || "Data not available"}` }),
              new Paragraph({ text: `BP Monograph listing: ${drugData.regulatory.monographBP || "Data not available"}` }),
              new Paragraph({ text: `EP Monograph listing: ${drugData.regulatory.monographEP || "Data not available"}` }),
              new Paragraph({ text: `Official FDA Approval Status: ${drugData.regulatory.approvalStatus || "Data not available"}` }),
              new Paragraph({ text: `Patent holdings information: ${drugData.regulatory.patentInfo || "Data not available"}` }),
              new Paragraph({ text: `Registered Clinical Trials: ${drugData.regulatory.clinicalTrialsLink || "Data not available"}` }),

              // Footer Divider & Disclaimer
              new Paragraph({ text: "" }),
              new Paragraph({
                children: [
                  new TextRun({ text: "Standard Disclaimer: ", bold: true, color: "E11D48" }),
                  new TextRun({ text: "The information supplied is for academic research and industrial validation only. Do not rely on automated registries for clinical decisions. Data sourced from PubChem, ChEMBL, OpenFDA via PharmaNexus.", italic: true })
                ],
                spacing: { before: 400 }
              })
            ]
          }
        ]
      });

      const blob = await Packer.toBlob(doc);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${drugData.overview.genericName}_Monograph_Export.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      console.error("Word export error:", err);
      alert("Failed to export Word document: " + err.message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Stylesheet specifically injected for @media print override */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          /* Full Page Reset for pristine print quality */
          body, html, #root {
            background-color: #ffffff !important;
            background-image: none !important;
            color: #000000 !important;
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          /* Completely eliminate dark navigation header, sidebar buttons, footer, chats and modals */
          header, footer, nav, button, .no-print, [role="tablist"], .print\\:hidden, .chat-widget, .navbar, .ai-summary, #monograph-content-start {
            display: none !important;
          }
          /* Format any elements with print:hidden */
          .print-hidden-element {
            display: none !important;
          }
          /* Ensure our print monograph has complete visibility and occupies full width */
          .print-monograph-container {
            display: block !important;
            background: #ffffff !important;
            color: #000000 !important;
            padding: 1.5in 0.75in !important;
            font-family: ui-sans-serif, system-ui, sans-serif !important;
            font-size: 11pt !important;
            line-height: 1.6 !important;
          }
        }
      ` }} />

      {/* Main Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isExporting}
        className="inline-flex items-center gap-2 px-4 py-2 bg-[#64FFDA]/10 hover:bg-[#64FFDA]/25 border border-[#64FFDA]/30 hover:border-[#64FFDA]/60 text-[#64FFDA] hover:text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer active:scale-95 disabled:opacity-50"
        type="button"
      >
        {isExporting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-[#64FFDA]" />
            <span>Exporting...</span>
          </>
        ) : (
          <>
            <Download className="w-4 h-4 text-[#64FFDA]" />
            <span>Export Report</span>
          </>
        )}
      </button>

      {/* Dropdown Options List */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden z-50 divide-y divide-slate-800/60 font-sans">
          <div className="px-3.5 py-2">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">Select Format</span>
          </div>
          <div className="py-1">
            {/* PDF option */}
            <button
              onClick={handlePdfExport}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-300 hover:text-[#64FFDA] hover:bg-[#64FFDA]/5 text-left transition-all font-semibold"
              type="button"
            >
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Export to PDF (Print)</span>
            </button>

            {/* Excel option */}
            <button
              onClick={handleExcelExport}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-300 hover:text-[#64FFDA] hover:bg-[#64FFDA]/5 text-left transition-all font-semibold"
              type="button"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Export to Excel (XLSX)</span>
            </button>

            {/* Word option */}
            <button
              onClick={handleWordExport}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-300 hover:text-[#64FFDA] hover:bg-[#64FFDA]/5 text-left transition-all font-semibold"
              type="button"
            >
              <Table className="w-4 h-4 text-sky-400" />
              <span>Export to Word (DOCX)</span>
            </button>
          </div>
        </div>
      )}

      {/* 
        PRINT MONOGRAPH CONTAINER:
        Hidden normally on-screen, but pops open when window.print() is executed
        by using absolute styles and 'hidden print:block'
      */}
      <div className="hidden print-monograph-container text-black bg-white p-12 leading-relaxed space-y-8 max-w-4xl mx-auto font-sans">
        <div className="border-b-4 border-black pb-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-black">
            PharmaNexus Active Pharmaceutical Monograph
          </h1>
          <p className="text-sm font-semibold text-gray-700 mt-1">
            Clinical Compounds Monograph Registry • Molecular Reference Report
          </p>
          <div className="flex justify-between items-center text-xs text-gray-500 mt-4">
            <span>Drug Name: <strong className="text-black text-sm">{drugData.overview.genericName}</strong></span>
            <span>Date Generated: {new Date().toLocaleDateString()}</span>
          </div>
        </div>

        {/* Section 1: Overview */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold border-b border-gray-300 pb-1 text-black uppercase tracking-wide">
            1. Drug Monograph Overview
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div><strong>Generic Name:</strong> {drugData.overview.genericName || "N/A"}</div>
            <div><strong>Brand Names:</strong> {(drugData.overview.brandNames || []).join(", ") || "N/A"}</div>
            <div><strong>ATC Code:</strong> {drugData.overview.atcCode || "N/A"}</div>
            <div><strong>Drug Class:</strong> {drugData.overview.drugClass || "N/A"}</div>
            <div><strong>Therapeutic Class:</strong> {drugData.overview.therapeuticClass || "N/A"}</div>
            <div><strong>CAS Number:</strong> {drugData.overview.casNumber || "N/A"}</div>
            <div><strong>PubChem CID:</strong> {drugData.overview.cid || "N/A"}</div>
            <div><strong>ChEMBL ID:</strong> {drugData.overview.chemblId || "N/A"}</div>
          </div>
          <div className="text-xs mt-2 text-gray-800">
            <strong>Description:</strong> {drugData.pharmacology.description || "No registry description entered."}
          </div>
        </div>

        {/* Section 2: Physicochemical Properties */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold border-b border-gray-300 pb-1 text-black uppercase tracking-wide">
            2. Physicochemical Properties
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div><strong>Molecular Formula:</strong> {drugData.structure.molecularFormula || "N/A"}</div>
            <div><strong>Molecular Weight:</strong> {drugData.structure.molecularWeight || "N/A"}</div>
            <div><strong>LogP:</strong> {drugData.properties.logP || "N/A"}</div>
            <div><strong>pKa:</strong> {drugData.properties.pKa || "N/A"}</div>
            <div><strong>Solubility:</strong> {drugData.properties.solubility || "N/A"}</div>
            <div><strong>Melting Point:</strong> {drugData.properties.meltingPoint || "N/A"}</div>
            <div className="col-span-2"><strong>SMILES:</strong> <code className="text-[10px] break-all">{drugData.structure.smiles || "N/A"}</code></div>
            <div className="col-span-2"><strong>InChIKey:</strong> <code className="text-[10px] break-all">{drugData.structure.inchiKey || "N/A"}</code></div>
          </div>
        </div>

        {/* Section 3: Pharmacology */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold border-b border-gray-300 pb-1 text-black uppercase tracking-wide">
            3. Pharmacology & Safety Profile
          </h2>
          <div className="space-y-2 text-xs text-gray-800">
            <div><strong>Mechanism of Action:</strong> {drugData.pharmacology.mechanismOfAction || "N/A"}</div>
            <div><strong>Approved Indications:</strong> {drugData.pharmacology.indications || "N/A"}</div>
            <div><strong>Contraindications:</strong> {drugData.pharmacology.contraindications || "N/A"}</div>
            <div><strong>Adverse Effects:</strong> {drugData.pharmacology.adverseEffects || "N/A"}</div>
            <div><strong>Pregnancy Safety Category:</strong> {drugData.pharmacology.pregnancyCategory || "N/A"}</div>
            <div><strong>Toxicity Metrics:</strong> {drugData.pharmacology.toxicity || "N/A"}</div>
          </div>
        </div>

        {/* Section 4: ADME */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold border-b border-gray-300 pb-1 text-black uppercase tracking-wide">
            4. Pharmacokinetics & ADME Profile
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div><strong>Bioavailability Rate:</strong> {drugData.pk.bioavailability || "N/A"}</div>
            <div><strong>Half-life (t1/2):</strong> {drugData.pk.halfLife || "N/A"}</div>
            <div><strong>Protein Binding rate:</strong> {drugData.pk.proteinBinding || "N/A"}</div>
            <div><strong>Volume of Distribution:</strong> {drugData.pk.volumeOfDistribution || "N/A"}</div>
            <div className="col-span-2"><strong>Gastrointestinal Absorption:</strong> {drugData.pk.absorption || "N/A"}</div>
            <div className="col-span-2"><strong>Metabolic Pathways:</strong> {drugData.pk.metabolism || "N/A"}</div>
            <div className="col-span-2"><strong>Routes of Excretion:</strong> {drugData.pk.excretion || "N/A"}</div>
          </div>
        </div>

        {/* Section 5: Formulation */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold border-b border-gray-300 pb-1 text-black uppercase tracking-wide">
            5. Dosage, Formulation & Stability
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div><strong>Dosage Forms:</strong> {drugData.formulation.dosageForms || "N/A"}</div>
            <div><strong>Strengths Profile:</strong> {drugData.formulation.strengths || "N/A"}</div>
            <div><strong>Route of Administration:</strong> {drugData.formulation.routeOfAdministration || "N/A"}</div>
            <div><strong>Clinical Storage Conditions:</strong> {drugData.formulation.storageConditions || "N/A"}</div>
            <div className="col-span-2"><strong>Excipients Checklist:</strong> {drugData.formulation.excipients || "N/A"}</div>
          </div>
        </div>

        {/* Section 6: Analytical */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold border-b border-gray-300 pb-1 text-black uppercase tracking-wide">
            6. Analytical Specifications
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div><strong>UV Lambda Max:</strong> {drugData.analytical.uv?.lambdaMax || "N/A"}</div>
            <div><strong>UV Solvent:</strong> {drugData.analytical.uv?.solvent || "N/A"}</div>
            <div className="col-span-2"><strong>HPLC Mobile Phase:</strong> {drugData.analytical.hplc?.mobilePhase || "N/A"}</div>
            <div><strong>HPLC Flow Rate:</strong> {drugData.analytical.hplc?.flowRate || "N/A"}</div>
            <div><strong>HPLC Detection wavelength:</strong> {drugData.analytical.hplc?.detection || "N/A"}</div>
            <div className="col-span-2"><strong>Mass Spec peaks:</strong> {drugData.analytical.massSpec?.fragmentation || "N/A"}</div>
          </div>
        </div>

        {/* Section 7: Regulatory */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold border-b border-gray-300 pb-1 text-black uppercase tracking-wide">
            7. Regulatory, Patents & Research Standards
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div><strong>Approval status (FDA):</strong> {drugData.regulatory.approvalStatus || "N/A"}</div>
            <div><strong>USP monograph reference:</strong> {drugData.regulatory.monographUSP || "N/A"}</div>
            <div><strong>BP monograph reference:</strong> {drugData.regulatory.monographBP || "N/A"}</div>
            <div><strong>Clinical trials registry:</strong> {drugData.regulatory.clinicalTrialsLink || "N/A"}</div>
            <div className="col-span-2"><strong>Patent Listings:</strong> {drugData.regulatory.patentInfo || "N/A"}</div>
          </div>
        </div>

        {/* Standard Academic Footer Attribution */}
        <div className="border-t border-black pt-4 text-[10px] text-gray-500 mt-12 flex justify-between items-center">
          <span>Attribution: Data sourced from PubChem, ChEMBL, OpenFDA via PharmaNexus</span>
          <span>PharmaNexus Academic Registry Report</span>
        </div>
      </div>
    </div>
  );
}
