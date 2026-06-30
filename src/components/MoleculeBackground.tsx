import React from "react";
import { Hexagon } from "lucide-react";

export default function MoleculeBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Shape 1 */}
      <div className="absolute top-[8%] left-[5%] animate-drift-slow-1 opacity-[0.05]">
        <Hexagon className="w-14 h-14 text-[#64FFDA]" strokeWidth={1} />
      </div>
      {/* Shape 2 */}
      <div className="absolute top-[35%] right-[8%] animate-drift-slow-2 opacity-[0.04]">
        <Hexagon className="w-20 h-20 text-[#64FFDA]" strokeWidth={0.8} />
      </div>
      {/* Shape 3 */}
      <div className="absolute bottom-[20%] left-[10%] animate-drift-slow-1 opacity-[0.04] flex items-center gap-1.5">
        <div className="w-3.5 h-3.5 rounded-full border border-[#64FFDA]" />
        <div className="w-6 h-[1px] bg-[#64FFDA]" />
        <div className="w-3.5 h-3.5 rounded-full border border-[#64FFDA]" />
      </div>
      {/* Shape 4 */}
      <div className="absolute top-[60%] right-[15%] animate-drift-slow-2 opacity-[0.05]">
        <Hexagon className="w-12 h-12 text-[#64FFDA]" strokeWidth={1.2} />
      </div>
      {/* Shape 5 */}
      <div className="absolute top-[18%] right-[32%] animate-drift-slow-1 opacity-[0.03]">
        <div className="w-4 h-4 rounded-full border border-[#64FFDA] animate-pulse" />
      </div>
      {/* Shape 6 */}
      <div className="absolute bottom-[35%] left-[45%] animate-drift-slow-2 opacity-[0.04]">
        <Hexagon className="w-16 h-16 text-[#64FFDA]" strokeWidth={0.7} />
      </div>
      {/* Shape 7 */}
      <div className="absolute top-[50%] left-[3%] animate-drift-slow-1 opacity-[0.03]">
        <Hexagon className="w-24 h-24 text-[#64FFDA]" strokeWidth={0.5} />
      </div>
      {/* Shape 8 */}
      <div className="absolute bottom-[5%] right-[3%] animate-drift-slow-2 opacity-[0.05]">
        <div className="flex flex-col items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full border border-[#64FFDA]" />
          <div className="h-5 w-[1px] bg-[#64FFDA]" />
          <div className="w-2.5 h-2.5 rounded-full border border-[#64FFDA]" />
        </div>
      </div>
    </div>
  );
}
