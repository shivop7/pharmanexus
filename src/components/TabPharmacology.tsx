import { ShieldAlert, Activity, HeartHandshake, EyeOff, AlertCircle } from "lucide-react";
import { DrugPharmacology } from "../types";
import DataSourceBadge from "./DataSourceBadge";
import CollapsibleTextBox from "./CollapsibleTextBox";

interface TabPharmacologyProps {
  pharmacology: DrugPharmacology;
}

export default function TabPharmacology({ pharmacology }: TabPharmacologyProps) {
  const getParagraphs = (text: string) => {
    if (!text || text === "Data not available") return ["Data not available"];
    return text.split("\n\n").filter(Boolean);
  };

  const sections = [
    {
      title: "Mechanism of Action",
      value: pharmacology.mechanismOfAction,
      icon: <Activity className="w-4 h-4 text-emerald-400" />,
      badgeColor: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    },
    {
      title: "Clinical Indications & Prescribing Guidelines",
      value: pharmacology.indications,
      icon: <HeartHandshake className="w-4 h-4 text-indigo-400" />,
      badgeColor: "text-indigo-400 border-indigo-500/20 bg-indigo-500/5",
    },
    {
      title: "Contraindications & Hypersensitivities",
      value: pharmacology.contraindications,
      icon: <EyeOff className="w-4 h-4 text-rose-400" />,
      badgeColor: "text-rose-400 border-rose-500/20 bg-rose-500/5",
    },
    {
      title: "Adverse Drug Reactions & Side Effects",
      value: pharmacology.adverseEffects,
      icon: <ShieldAlert className="w-4 h-4 text-amber-400" />,
      badgeColor: "text-amber-400 border-amber-500/20 bg-amber-500/5",
    },
    {
      title: "Physiological Drug Interactions",
      value: pharmacology.drugInteractions,
      icon: <AlertCircle className="w-4 h-4 text-sky-400" />,
      badgeColor: "text-sky-400 border-sky-500/20 bg-sky-500/5",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Tab Header with Badge */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-indigo-400" />
          Pharmacology & Clinical Safety
        </h2>
        <DataSourceBadge sources={["OpenFDA", "ChEMBL", "LactMed", "PharmacoRes", "PharmaDataHub"]} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Pharmacology Details */}
        <div className="xl:col-span-2 space-y-5">
          {sections.map((section) => {
            const hasData = section.value && section.value !== "Data not available";
            const paragraphs = getParagraphs(section.value);
            return (
              <div
                key={section.title}
                className="p-3 sm:p-6 rounded-2xl border border-slate-800/80 bg-slate-900/20 space-y-3"
              >
                <h3 className="text-xs sm:text-base font-semibold text-slate-200 flex items-center gap-2.5">
                  <span className={`p-1.5 rounded-lg border ${section.badgeColor}`}>
                    {section.icon}
                  </span>
                  {section.title}
                </h3>
                <CollapsibleTextBox>
                  <div className="space-y-3 font-sans">
                    {paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className={!hasData ? "text-slate-500 italic font-mono text-xs sm:text-sm" : "text-slate-300/90 text-xs sm:text-sm"}
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                </CollapsibleTextBox>
              </div>
            );
          })}
        </div>

        {/* Right Sidebar: Toxicology, Pregnancy & Lactation */}
        <div className="space-y-6">
          {/* Pregnancy & Lactation Card */}
          <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
            <h3 className="text-xs sm:text-base font-semibold text-slate-200 flex items-center gap-2.5 border-b border-slate-800 pb-3">
              <span className="p-1.5 rounded-lg border border-rose-500/20 text-rose-400 bg-rose-500/5">
                🍼
              </span>
              Maternal & Reproductive Safety
            </h3>

            <div className="space-y-4">
              <div>
                <span className="block text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Pregnancy Category Notes
                </span>
                <CollapsibleTextBox>
                  <span className="text-xs sm:text-sm">{pharmacology.pregnancyCategory !== "Data not available..." ? pharmacology.pregnancyCategory : "Class parameters vary based on FDA labeling. Verify against latest clinical monograph."}</span>
                </CollapsibleTextBox>
              </div>

              <div>
                <span className="block text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Lactation & Breastmilk Safety
                </span>
                <CollapsibleTextBox>
                  <span className="text-xs sm:text-sm">{pharmacology.lactationSafety}</span>
                </CollapsibleTextBox>
              </div>
            </div>
          </div>

          {/* Toxicity & LD50 Card */}
          <div className="p-3 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/20 space-y-4">
            <h3 className="text-xs sm:text-base font-semibold text-slate-200 flex items-center gap-2.5 border-b border-slate-800 pb-3">
              <span className="p-1.5 rounded-lg border border-amber-500/20 text-amber-400 bg-amber-500/5">
                ☠️
              </span>
              Toxicity & Overdosage Profiles
            </h3>

            <div className="space-y-4">
              <div>
                <span className="block text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Acute Toxicity & LD50
                </span>
                <CollapsibleTextBox>
                  <span className="text-xs sm:text-sm">{pharmacology.ld50 === "Data not available" ? "LD50 data not found in primary registries. Search PubMed monographs for chemical assays." : pharmacology.ld50}</span>
                </CollapsibleTextBox>
              </div>

              <div>
                <span className="block text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Overdosage Management
                </span>
                <CollapsibleTextBox>
                  <span className="text-xs sm:text-sm">{pharmacology.toxicity !== "Data not available" ? pharmacology.toxicity : "Monitor vitals, establish airway and administer gastric lavage if acute. Consult local poison control centers."}</span>
                </CollapsibleTextBox>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
