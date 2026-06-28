import { useState } from "react";

interface ThreeDViewerProps {
  sdf?: string;
  cid?: string;
}

export default function ThreeDViewer({ sdf, cid }: ThreeDViewerProps) {
  const isCidValid = cid && cid !== "Data not available" && cid.trim() !== "";

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-[#0b1329] p-2 flex flex-col items-center justify-center">
      <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur text-xs text-slate-400 px-2.5 py-1 rounded-full border border-slate-800 z-10 pointer-events-none flex items-center gap-1.5 font-mono">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        Interactive 3D Structure (MolView Embed)
      </div>

      {isCidValid ? (
        <iframe
          src={`https://embed.molview.org/v1/?mode=3D&cid=${cid.trim()}`}
          width="100%"
          height="400px"
          className="rounded-xl border-0 bg-[#0b1329]"
          title="3D chemical structure"
        />
      ) : (
        <div className="h-96 w-full flex flex-col items-center justify-center text-center p-6 text-slate-400 bg-[#0b1329]">
          <p className="text-sm font-mono mb-2">3D structural data not available (No PubChem CID)</p>
          <p className="text-xs text-slate-500">
            You can still view the 2D skeletal diagram or copy SMILES/InChI.
          </p>
        </div>
      )}
    </div>
  );
}
