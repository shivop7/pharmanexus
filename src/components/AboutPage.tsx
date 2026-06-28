import { motion } from "motion/react";
import {
  Pill,
  Database,
  Layers,
  Sparkles,
  Search,
  CheckCircle,
  ShieldAlert,
  Beaker,
  FlaskConical,
  Compass,
  FileText,
  Columns,
  GraduationCap,
  GitCompare,
  Bookmark,
  FileDown,
  PenTool,
  Brain,
  BookmarkCheck,
  Dna,
  HeartPulse,
  BookOpen,
  ClipboardList,
  Waves,
  Scale
} from "lucide-react";

interface AboutPageProps {
  onStartSearch: () => void;
}

export default function AboutPage({ onStartSearch }: AboutPageProps) {
  // 4 Cover Metrics
  const coverMetrics = [
    {
      metric: "120M+",
      label: "Compounds from PubChem",
      desc: "Extensive chemical database coverage of registered synthetic, bioactive, and organic compounds.",
      icon: <Database className="w-5 h-5 text-[#64FFDA]" />
    },
    {
      metric: "90+",
      label: "Data Fields per drug",
      desc: "Granular specifications ranging from clinical profiles to raw spectral and analytical methodologies.",
      icon: <Layers className="w-5 h-5 text-indigo-400" />
    },
    {
      metric: "8",
      label: "Integrated Data Sources",
      desc: "Seamless aggregation of global authorities in pharmacopeia, clinical trials, and chemical registries.",
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />
    },
    {
      metric: "AI-Powered",
      label: "Analysis with Gemini",
      desc: "Live contextual summaries, chemical troubleshooting, and interactive clinical queries.",
      icon: <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
    }
  ];

  // 8 Integrated Sources
  const dataSources = [
    {
      name: "PubChem",
      provider: "NIH / NCBI",
      desc: "Chemical structures, identifiers, and biological activities for over 120 million substances.",
      icon: <Beaker className="w-5 h-5 text-pink-400" />
    },
    {
      name: "ChEMBL",
      provider: "EMBL-EBI",
      desc: "Curated bioactive molecules and quantitative drug-target binding affinity data.",
      icon: <Dna className="w-5 h-5 text-[#64FFDA]" />
    },
    {
      name: "OpenFDA",
      provider: "U.S. FDA",
      desc: "Structured regulatory archives, drug labels, clinical studies, and safety event reports.",
      icon: <ShieldAlert className="w-5 h-5 text-blue-400" />
    },
    {
      name: "LactMed",
      provider: "NLM / NIH",
      desc: "Scientific database focusing on maternal drug exposure and lactation safety profiles.",
      icon: <HeartPulse className="w-5 h-5 text-rose-400" />
    },
    {
      name: "PubMed",
      provider: "NCBI / NLM",
      desc: "Global biomedical research and clinical literature citations from MEDLINE database.",
      icon: <BookOpen className="w-5 h-5 text-emerald-400" />
    },
    {
      name: "ClinicalTrials.gov",
      provider: "U.S. NIH",
      desc: "Registry and database of publicly and privately funded clinical studies.",
      icon: <ClipboardList className="w-5 h-5 text-purple-400" />
    },
    {
      name: "SDBS",
      provider: "AIST Japan",
      desc: "Authoritative spectral database for organic compounds including MS, FT-IR, and NMR spectra.",
      icon: <Waves className="w-5 h-5 text-sky-400" />
    },
    {
      name: "NIST",
      provider: "U.S. Commerce",
      desc: "Standard reference data and thermodynamic properties for chemical compounds.",
      icon: <Scale className="w-5 h-5 text-amber-400" />
    }
  ];

  // 12 Major Features
  const features = [
    {
      title: "Chemical Structure Explorer",
      desc: "Interactive 2D visual structures, 3D conformation renderers, and canonical SMILES mapping.",
      icon: <FlaskConical className="w-5 h-5 text-pink-400" />
    },
    {
      title: "Physicochemical Profiles",
      desc: "Accurate physical properties including partition coefficients (LogP/LogD), stable states, and experimental solubility curves.",
      icon: <Beaker className="w-5 h-5 text-[#64FFDA]" />
    },
    {
      title: "Pharmacology & MOA",
      desc: "Mechanism of action, target receptor binding affinities, cellular pathways, and drug class taxonomy.",
      icon: <HeartPulse className="w-5 h-5 text-rose-400" />
    },
    {
      title: "Pharmacokinetics (PK/ADME)",
      desc: "Clear absorption, distribution, metabolism, excretion pathways, plasma half-lives, and protein binding ratios.",
      icon: <Compass className="w-5 h-5 text-sky-400" />
    },
    {
      title: "Formulation Engineering",
      desc: "Dosage forms, stable pH environments, excipient compatibility, and chemical stabilizers.",
      icon: <FileText className="w-5 h-5 text-indigo-400" />
    },
    {
      title: "Analytical & Assays",
      desc: "Chromatographic conditions (HPLC columns, mobile phases) and UV-Vis/FT-IR spectral assay standards.",
      icon: <Columns className="w-5 h-5 text-amber-400" />
    },
    {
      title: "Regulatory Monographs",
      desc: "Synthesized pharmacopeia standards (USP, BP, EP, IP) and direct peer-reviewed literature lookup.",
      icon: <GraduationCap className="w-5 h-5 text-emerald-400" />
    },
    {
      title: "AI-Assisted Intelligence",
      desc: "Instant contextual summary engines and direct live-chat widgets with advanced clinical reasoning models.",
      icon: <Brain className="w-5 h-5 text-purple-400" />
    },
    {
      title: "Comparative Analysis Matrix",
      desc: "Run comprehensive side-by-side comparisons of structural and clinical traits across multiple chemicals.",
      icon: <GitCompare className="w-5 h-5 text-blue-400" />
    },
    {
      title: "Interaction Guard",
      desc: "Check cross-drug interactions, CYP450 inhibitors/inducers, and clinical contraindications.",
      icon: <ShieldAlert className="w-5 h-5 text-orange-400" />
    },
    {
      title: "Molecular Sketcher Drawer",
      desc: "Draw organic compound structures using an integrated chemical builder to query public database registries.",
      icon: <PenTool className="w-5 h-5 text-teal-400" />
    },
    {
      title: "Bookmarks & Dossier Export",
      desc: "Bookmark chemical monographs for quick offline access and compile comprehensive chemical data sheets to PDF/JSON.",
      icon: <BookmarkCheck className="w-5 h-5 text-[#64FFDA]" />
    }
  ];

  return (
    <div className="space-y-16 py-4 animate-fadeIn">
      {/* 1) Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6 relative py-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-72 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#64FFDA]/5 rounded-full blur-[80px] pointer-events-none -z-10" />

        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-[#64FFDA]/10 border border-[#64FFDA]/20 flex items-center justify-center shadow-[0_0_30px_rgba(100,255,218,0.15)] animate-pulse">
            <Pill className="w-10 h-10 text-[#64FFDA] transform rotate-45" />
          </div>
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
              Pharma<span className="text-[#64FFDA] drop-shadow-[0_0_12px_rgba(100,255,218,0.4)]">Nexus</span>
            </h1>
            <p className="text-[11px] sm:text-xs font-mono tracking-[0.25em] text-[#64FFDA] uppercase font-bold mt-1">
              Drug Discovery & Pharmaceutical Intelligence
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-200 tracking-tight max-w-2xl mx-auto leading-normal">
            The world&apos;s most comprehensive free pharmaceutical intelligence platform
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-3xl mx-auto">
            PharmaNexus is an open-access drug discovery and pharmaceutical intelligence platform designed to integrate public chemical databases with advanced analytical tools. By aggregating high-fidelity registry data, formulation insights, and AI-driven predictions, it streamlines workflow exploration for researchers and pharmaceutical scientists worldwide. Our goal is to make deep pharmacological intelligence universally accessible and highly interactive.
          </p>
        </div>

        <div className="pt-4">
          <button
            onClick={onStartSearch}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#64FFDA] text-[#0A192F] font-bold text-sm uppercase tracking-wider rounded-xl hover:bg-[#52e0be] shadow-[0_0_20px_rgba(100,255,218,0.2)] active:scale-95 transition-all cursor-pointer"
          >
            <Search className="w-4 h-4" /> Start Exploring Compounds
          </button>
        </div>
      </section>

      {/* 2) What We Cover Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-100 tracking-tight font-sans">What We Cover</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            PharmaNexus unifies quantitative data streams and machine intelligence into a single dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {coverMetrics.map((item, index) => (
            <div
              key={index}
              className="bg-slate-900/30 border border-slate-800/80 hover:border-indigo-500/30 hover:bg-slate-900/50 p-5 rounded-2xl space-y-4 transition-all duration-300 shadow-md group hover:scale-[1.02]"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center border border-slate-800/60 group-hover:border-indigo-500/20">
                {item.icon}
              </div>
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                  {item.metric}
                </div>
                <div className="text-xs font-semibold text-[#64FFDA] font-mono tracking-wide">
                  {item.label}
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3) Data Sources Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-100 tracking-tight font-sans">Data Sources</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            We directly aggregate and synthesize curated datasets from authoritative international bio-registries.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {dataSources.map((src, index) => (
            <div
              key={index}
              className="p-4 bg-slate-950 rounded-xl border border-slate-900 hover:border-slate-800 flex flex-col justify-between space-y-3 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-200">{src.name}</span>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold bg-slate-900 px-2 py-0.5 rounded">
                  {src.provider}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-sans flex-1">
                {src.desc}
              </p>
              <div className="flex items-center gap-1.5 pt-1.5 text-[10px] font-mono text-indigo-400">
                {src.icon}
                <span>Active Integration</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4) Features Matrix Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-100 tracking-tight font-sans">Platform Capabilities</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Discover our high-fidelity, researcher-first features and chemical diagnostics tools.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, index) => (
            <div
              key={index}
              className="p-5 bg-gradient-to-b from-[#090d16] to-[#050811] border border-slate-900 hover:border-slate-800 rounded-2xl flex gap-4 transition-all duration-300 hover:scale-[1.01]"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-900/60 flex items-center justify-center shrink-0 border border-slate-800/40">
                {feat.icon}
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-slate-200 font-sans tracking-tight">
                  {feat.title}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5) Disclaimer */}
      <section className="max-w-3xl mx-auto">
        <div className="p-5 bg-amber-500/5 border border-amber-500/20 text-amber-300 rounded-2xl flex items-start gap-4">
          <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider font-mono text-amber-400">
              Regulatory and Medical Disclaimer
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
              PharmaNexus is built for research and educational purposes only. Data is sourced from public databases. Not intended for clinical or diagnostic use.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
