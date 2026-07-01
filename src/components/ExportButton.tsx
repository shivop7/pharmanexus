import React, { useState, useEffect, useRef } from "react";
import { Download, FileText, Table, FileSpreadsheet, Loader2 } from "lucide-react";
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
  const [toast, setToast] = useState<string | null>(null);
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

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // PDF Export
  const handlePdfExport = () => {
    setIsOpen(false);
    const drugName = drugData.overview.genericName || "Drug";
    const exportDateStr = new Date().toLocaleDateString();
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      alert('Please allow popups for PDF export to work.');
      return;
    }
    printWindow.document.write(`<!DOCTYPE html>
    <html><head><meta charset="utf-8">
    <title>PharmaNexus - ${drugName}</title>
    <style>
      body{font-family:Arial,sans-serif;color:#000;background:#fff;padding:40px;max-width:800px;margin:0 auto;font-size:12px;}
      h1{font-size:20px;border-bottom:3px solid #000;padding-bottom:8px;}
      h2{font-size:14px;margin-top:20px;border-bottom:1px solid #ccc;padding-bottom:4px;text-transform:uppercase;}
      table{width:100%;border-collapse:collapse;margin-bottom:14px;}
      td{padding:5px 8px;border:1px solid #ccc;vertical-align:top;}
      td:first-child{font-weight:bold;background:#f5f5f5;width:35%;}
      .footer{font-size:10px;color:#666;border-top:1px solid #000;margin-top:24px;padding-top:8px;}
    </style></head><body>
    <h1>PharmaNexus Monograph: ${drugName}</h1>
    <p style="font-size:10px;color:#555;">Generated: ${exportDateStr} | Data: PubChem, ChEMBL, OpenFDA</p>
    <h2>1. Overview</h2><table>
    <tr><td>Generic Name</td><td>${drugData.overview.genericName || "N/A"}</td></tr>
    <tr><td>Brand Names</td><td>${(drugData.overview.brandNames || []).join(", ") || "N/A"}</td></tr>
    <tr><td>Therapeutic Class</td><td>${drugData.overview.therapeuticClass || "N/A"}</td></tr>
    <tr><td>Drug Class</td><td>${drugData.overview.drugClass || "N/A"}</td></tr>
    <tr><td>ATC Code</td><td>${drugData.overview.atcCode || "N/A"}</td></tr>
    <tr><td>CAS Number</td><td>${drugData.overview.casNumber || "N/A"}</td></tr>
    <tr><td>PubChem CID</td><td>${drugData.overview.cid || "N/A"}</td></tr>
    <tr><td>ChEMBL ID</td><td>${drugData.overview.chemblId || "N/A"}</td></tr>
    </table>
    <h2>2. Properties</h2><table>
    <tr><td>Molecular Formula</td><td>${drugData.structure.molecularFormula || "N/A"}</td></tr>
    <tr><td>Molecular Weight</td><td>${drugData.structure.molecularWeight || "N/A"}</td></tr>
    <tr><td>SMILES</td><td style="font-size:9px;word-break:break-all;">${drugData.structure.smiles || "N/A"}</td></tr>
    <tr><td>LogP</td><td>${drugData.properties.logP || "N/A"}</td></tr>
    <tr><td>pKa</td><td>${drugData.properties.pKa || "N/A"}</td></tr>
    <tr><td>Solubility</td><td>${drugData.properties.solubility || "N/A"}</td></tr>
    <tr><td>Melting Point</td><td>${drugData.properties.meltingPoint || "N/A"}</td></tr>
    </table>
    <h2>3. Pharmacology</h2><table>
    <tr><td>Mechanism of Action</td><td>${drugData.pharmacology.mechanismOfAction || "N/A"}</td></tr>
    <tr><td>Indications</td><td>${drugData.pharmacology.indications || "N/A"}</td></tr>
    <tr><td>Adverse Effects</td><td>${drugData.pharmacology.adverseEffects || "N/A"}</td></tr>
    <tr><td>Contraindications</td><td>${drugData.pharmacology.contraindications || "N/A"}</td></tr>
    <tr><td>Pregnancy Category</td><td>${drugData.pharmacology.pregnancyCategory || "N/A"}</td></tr>
    <tr><td>Toxicity / LD50</td><td>${drugData.pharmacology.toxicity || "N/A"}</td></tr>
    </table>
    <h2>4. PK / ADME</h2><table>
    <tr><td>Absorption</td><td>${drugData.pk.absorption || "N/A"}</td></tr>
    <tr><td>Distribution</td><td>${drugData.pk.distribution || "N/A"}</td></tr>
    <tr><td>Metabolism</td><td>${drugData.pk.metabolism || "N/A"}</td></tr>
    <tr><td>Excretion</td><td>${drugData.pk.excretion || "N/A"}</td></tr>
    <tr><td>Half-life</td><td>${drugData.pk.halfLife || "N/A"}</td></tr>
    <tr><td>Protein Binding</td><td>${drugData.pk.proteinBinding || "N/A"}</td></tr>
    <tr><td>Bioavailability</td><td>${drugData.pk.bioavailability || "N/A"}</td></tr>
    </table>
    <h2>5. Formulation</h2><table>
    <tr><td>Dosage Forms</td><td>${drugData.formulation.dosageForms || "N/A"}</td></tr>
    <tr><td>Strengths</td><td>${drugData.formulation.strengths || "N/A"}</td></tr>
    <tr><td>Route</td><td>${drugData.formulation.routeOfAdministration || "N/A"}</td></tr>
    <tr><td>Excipients</td><td>${drugData.formulation.excipients || "N/A"}</td></tr>
    <tr><td>Storage</td><td>${drugData.formulation.storageConditions || "N/A"}</td></tr>
    </table>
    <h2>6. Analytical Methods</h2><table>
    <tr><td>UV Lambda Max</td><td>${drugData.analytical.uv?.lambdaMax || "N/A"}</td></tr>
    <tr><td>UV Solvent</td><td>${drugData.analytical.uv?.solvent || "N/A"}</td></tr>
    <tr><td>HPLC Column</td><td>${drugData.analytical.hplc?.column || "N/A"}</td></tr>
    <tr><td>HPLC Mobile Phase</td><td>${drugData.analytical.hplc?.mobilePhase || "N/A"}</td></tr>
    <tr><td>HPLC Flow Rate</td><td>${drugData.analytical.hplc?.flowRate || "N/A"}</td></tr>
    <tr><td>HPLC Detection</td><td>${drugData.analytical.hplc?.detection || "N/A"}</td></tr>
    <tr><td>HPLC Retention Time</td><td>${drugData.analytical.hplc?.retentionTime || "N/A"}</td></tr>
    <tr><td>FTIR Peaks</td><td>${drugData.analytical.ftir?.peaks || "N/A"}</td></tr>
    <tr><td>Mass Spectrum</td><td>${drugData.analytical.massSpec?.peaks || "N/A"}</td></tr>
    </table>
    <h2>7. Regulatory</h2><table>
    <tr><td>FDA Approval</td><td>${drugData.regulatory.approvalStatus || "N/A"}</td></tr>
    <tr><td>USP Monograph</td><td>${drugData.regulatory.monographUSP || "N/A"}</td></tr>
    <tr><td>BP Monograph</td><td>${drugData.regulatory.monographBP || "N/A"}</td></tr>
    <tr><td>Patent Info</td><td>${drugData.regulatory.patentInfo || "N/A"}</td></tr>
    </table>
    <div class="footer">PharmaNexus | For research and educational use only | Not for clinical use</div>
    </body></html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); }, 600);
    showToast('PDF Export initiated ✓');
  };

  // Excel Export
  const handleExcelExport = async () => {
    setIsOpen(false);
    setIsExporting(true);
    try {
      const XLSX = await loadLibrary(
        "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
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
      showToast("Excel downloaded ✓");
    } catch (err: any) {
      console.error("Excel export error:", err);
      alert("Failed to export Excel monograph: " + err.message);
    } finally {
      setIsExporting(false);
    }
  };

  // Word Export using pure HTML-to-Word (.doc) Conversion
  const handleWordExport = async () => {
    setIsOpen(false);
    setIsExporting(true);
    try {
      const drugName = drugData.overview.genericName || "Drug";
      const exportDateStr = new Date().toLocaleDateString();

      // Build HTML content string with inline CSS styles
      let content = `
        <div style="font-family: Arial, sans-serif; color: #000000; background-color: #ffffff; padding: 20px; max-width: 800px; margin: 0 auto;">
          <h1 style="color: #112240; border-bottom: 2px solid #64FFDA; padding-bottom: 10px; font-size: 24px; margin-bottom: 5px;">
            PharmaNexus Research Registry: ${drugName}
          </h1>
          <p style="font-size: 11px; color: #555555; margin-bottom: 25px;">
            <strong>Export Date:</strong> ${exportDateStr} &nbsp;|&nbsp; 
            <em>Attribution: Data sourced from PubChem, ChEMBL, OpenFDA via PharmaNexus</em>
          </p>

          <h2 style="color: #112240; font-size: 18px; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #dddddd; padding-bottom: 4px;">
            1. Overview
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; color: #000000;">
            <tr>
              <td style="width: 30%; font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Generic Name</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.overview.genericName || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Brand Names</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${(drugData.overview.brandNames || []).join(", ") || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Synonyms</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${(drugData.overview.synonyms || []).join(", ") || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Therapeutic Class</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.overview.therapeuticClass || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Drug Class</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.overview.drugClass || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">ATC Code</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.overview.atcCode || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">CAS Number</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.overview.casNumber || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">PubChem CID</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.overview.cid || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">ChEMBL ID</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.overview.chemblId || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">DrugBank ID</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.overview.drugBankId || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Description Summary</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pharmacology.description || "Data not available"}</td>
            </tr>
          </table>

          <h2 style="color: #112240; font-size: 18px; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #dddddd; padding-bottom: 4px;">
            2. Physicochemical Properties
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; color: #000000;">
            <tr>
              <td style="width: 30%; font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Molecular Formula</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.structure.molecularFormula || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Molecular Weight</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.structure.molecularWeight || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">SMILES Structure</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.structure.smiles || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">InChIKey ID</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.structure.inchiKey || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Physical State</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.properties.physicalState || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Appearance Profile</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.properties.appearance || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">LogP (Octanol-Water Partition)</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.properties.logP || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">pKa</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.properties.pKa || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Aqueous Solubility</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.properties.solubility || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Melting Point</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.properties.meltingPoint || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Boiling Point</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.properties.boilingPoint || "Data not available"}</td>
            </tr>
          </table>

          <h2 style="color: #112240; font-size: 18px; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #dddddd; padding-bottom: 4px;">
            3. Pharmacology & Safety Profiles
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; color: #000000;">
            <tr>
              <td style="width: 30%; font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Mechanism of Action</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pharmacology.mechanismOfAction || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Approved Indications</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pharmacology.indications || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Absolute Contraindications</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pharmacology.contraindications || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Common Adverse Effects</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pharmacology.adverseEffects || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">FDA Pregnancy Category</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pharmacology.pregnancyCategory || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Lactation / Breastfeeding Safety</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pharmacology.lactationSafety || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Toxicity Profile</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pharmacology.toxicity || "Data not available"}</td>
            </tr>
          </table>

          <h2 style="color: #112240; font-size: 18px; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #dddddd; padding-bottom: 4px;">
            4. Pharmacokinetics (ADME)
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; color: #000000;">
            <tr>
              <td style="width: 30%; font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Gastrointestinal/Systemic Absorption</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pk.absorption || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Volume of Distribution</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pk.volumeOfDistribution || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Systemic Distribution Notes</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pk.distribution || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Metabolic Pathways</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pk.metabolism || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Elimination & Excretion</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pk.excretion || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Biological Half-life (t1/2)</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pk.halfLife || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Plasma Protein Binding Rate</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pk.proteinBinding || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Bioavailability percentage</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.pk.bioavailability || "Data not available"}</td>
            </tr>
          </table>

          <h2 style="color: #112240; font-size: 18px; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #dddddd; padding-bottom: 4px;">
            5. Formulation & Storage Specifications
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; color: #000000;">
            <tr>
              <td style="width: 30%; font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Available Dosage Forms</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.formulation.dosageForms || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Strengths Profile</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.formulation.strengths || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Routes of Administration</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.formulation.routeOfAdministration || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Inactive Excipients</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.formulation.excipients || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Clinical Storage Conditions</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.formulation.storageConditions || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Stability Profiles</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.formulation.stabilityStudies || "Data not available"}</td>
            </tr>
          </table>

          <h2 style="color: #112240; font-size: 18px; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #dddddd; padding-bottom: 4px;">
            6. Analytical Specifications
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; color: #000000;">
            <tr>
              <td style="width: 30%; font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">UV Absorption Maxima (Lambda max)</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">
                ${drugData.analytical.uv?.lambdaMax || "N/A"} (${drugData.analytical.uv?.solvent || "No solvent registered"})
              </td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">FTIR Wave Peaks</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.analytical.ftir?.peaks || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">HPLC Column specs</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.analytical.hplc?.column || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">HPLC Mobile Phase</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.analytical.hplc?.mobilePhase || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">HPLC Retention Time</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.analytical.hplc?.retentionTime || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">LC-MS / Mass Spec ionization peaks</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">
                ${drugData.analytical.massSpec?.fragmentation || drugData.analytical.massSpec?.peaks || "Data not available"}
              </td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Dissolution Apparatus profile</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.analytical.dissolution?.apparatus || "Data not available"}</td>
            </tr>
          </table>

          <h2 style="color: #112240; font-size: 18px; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #dddddd; padding-bottom: 4px;">
            7. Regulatory, Patent, & Monographs
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 12px; color: #000000;">
            <tr>
              <td style="width: 30%; font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">USP Monograph listing</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.regulatory.monographUSP || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">BP Monograph listing</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.regulatory.monographBP || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">EP Monograph listing</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.regulatory.monographEP || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Official FDA Approval Status</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.regulatory.approvalStatus || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Patent holdings information</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.regulatory.patentInfo || "Data not available"}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 6px; border: 1px solid #cccccc; background-color: #f5f5f5;">Registered Clinical Trials</td>
              <td style="padding: 6px; border: 1px solid #cccccc; background-color: #ffffff;">${drugData.regulatory.clinicalTrialsLink || "Data not available"}</td>
            </tr>
          </table>

          <div style="border-top: 2px solid #112240; padding-top: 10px; font-size: 10px; color: #555555; text-align: justify; line-height: 1.4;">
            <strong>Standard Disclaimer:</strong> The information supplied is for academic research and industrial validation only. 
            Do not rely on automated registries for clinical decisions. Data sourced from PubChem, ChEMBL, OpenFDA via PharmaNexus.
          </div>
        </div>
      `;

      const html = '<html><head><meta charset="utf-8"></head><body>' + content + '</body></html>';
      const blob = new Blob([html], { type: 'application/msword' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = drugName + '_Monograph.doc';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Word document downloaded ✓");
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
            visibility: visible !important;
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            background: #ffffff !important;
            color: #000000 !important;
            padding: 1.5in 0.75in !important;
            font-family: ui-sans-serif, system-ui, sans-serif !important;
            font-size: 11pt !important;
            line-height: 1.6 !important;
          }
          body > *:not(.print-monograph-container) {
            display: none !important;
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
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-300 hover:text-[#64FFDA] hover:bg-[#64FFDA]/5 text-left transition-all font-semibold cursor-pointer"
              type="button"
            >
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Export to PDF (Print)</span>
            </button>

            {/* Excel option */}
            <button
              onClick={handleExcelExport}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-300 hover:text-[#64FFDA] hover:bg-[#64FFDA]/5 text-left transition-all font-semibold cursor-pointer"
              type="button"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Export to Excel (XLSX)</span>
            </button>

            {/* Word option */}
            <button
              onClick={handleWordExport}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-300 hover:text-[#64FFDA] hover:bg-[#64FFDA]/5 text-left transition-all font-semibold cursor-pointer"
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
        by using absolute styles and 'print-monograph-container'
      */}
      <div 
        className="print-monograph-container text-black bg-white p-12 leading-relaxed space-y-8 max-w-4xl mx-auto font-sans"
        style={{ display: "none" }}
      >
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

      {/* Floating Toast Notification */}
      {toast && (
        <div 
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            backgroundColor: "#112240",
            border: "1px solid #64FFDA",
            color: "#64FFDA",
            padding: "10px 16px",
            borderRadius: "8px",
            zIndex: 9999,
            fontFamily: "sans-serif",
            fontSize: "13px",
            fontWeight: "bold",
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
          }}
          className="font-sans"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
