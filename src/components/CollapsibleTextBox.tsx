import { useState, useRef, useEffect, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";

interface CollapsibleTextBoxProps {
  children?: ReactNode;
  collapsedHeight?: number; // default height in pixels
  className?: string;
  isEditing?: boolean; // ignore collapsing when editing
  boxBg?: "slate-900" | "slate-950";
}

// Recursive inner text extractor to inspect values inside arbitrary React nodes
const getInnerText = (node: any): string => {
  if (!node) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getInnerText).join("");
  if (node.props && node.props.children) return getInnerText(node.props.children);
  return "";
};

const isValueEmpty = (val: any): boolean => {
  if (val === null || val === undefined) return true;
  if (typeof val !== "string") return false;
  const trimmed = val.trim().toLowerCase();
  return (
    trimmed === "" ||
    trimmed === "..." ||
    trimmed === ".." ||
    trimmed === "." ||
    trimmed === "-" ||
    trimmed === "n/a" ||
    trimmed === "none" ||
    trimmed === "data not available" ||
    trimmed === "data not available..." ||
    trimmed === "data not available — add manually" ||
    trimmed === "data not found in primary registries. search pubmed monographs for chemical assays." ||
    trimmed === "no literature dois appended yet" ||
    trimmed === "patent registry data not specified"
  );
};

export default function CollapsibleTextBox({
  children,
  collapsedHeight = 120, // Rule 1: Fixed height of 120px as default
  className = "",
  isEditing = false,
  boxBg = "slate-900",
}: CollapsibleTextBoxProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const textContent = getInnerText(children);
  const isEmpty = isValueEmpty(textContent);

  // Check for overflow whenever content changes or container resizes
  useEffect(() => {
    const checkOverflow = () => {
      if (contentRef.current) {
        const realHeight = contentRef.current.scrollHeight;
        // Overflow exists if content height is greater than the collapsed box container height minus padding
        setHasOverflow(realHeight > collapsedHeight - 20);
      }
    };

    setIsExpanded(false);
    checkOverflow();

    if (typeof window !== "undefined" && contentRef.current) {
      const observer = new ResizeObserver(() => {
        checkOverflow();
      });
      observer.observe(contentRef.current);
      return () => observer.disconnect();
    }
  }, [children, collapsedHeight]);

  if (isEditing) {
    return <div className={className}>{children}</div>;
  }

  // Rule 4: Styled placeholder for empty fields
  if (isEmpty) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/10 text-slate-500 italic text-xs font-mono h-[120px] px-4 text-center ${className}`}
      >
        No data available for this field
      </div>
    );
  }

  // Resolve solid hex code based on slate-900 / slate-950 theme colors to blend the fade smoothly
  const bgHex = boxBg === "slate-950" ? "#0A192F" : "#112240";

  return (
    <div className={`relative flex flex-col w-full ${className}`}>
      <motion.div
        animate={{
          height: isExpanded ? "auto" : collapsedHeight,
        }}
        transition={{ duration: 0.4, ease: "easeInOut" }} // Rule 3 & 5: Smooth 0.4s ease height transition
        className={`overflow-hidden relative rounded-xl border border-slate-800/60 p-4 bg-[#112240]/40 flex flex-col justify-start`}
      >
        <div ref={contentRef} className="w-full text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
          {children}
        </div>

        {/* Rule 2: Elegant fade out overlay at the bottom when collapsed and overflowing */}
        <AnimatePresence>
          {hasOverflow && !isExpanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                background: `linear-gradient(to top, ${bgHex} 0%, rgba(17, 34, 64, 0) 100%)`
              }}
              className="absolute bottom-0 left-0 right-0 h-10 pointer-events-none"
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* Rule 3: Read More → / Show Less ← button at the bottom right */}
      {hasOverflow && (
        <div className="flex justify-end mt-1 self-end z-10">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold rounded bg-[#112240] hover:bg-[#1b2a4a] border border-[#233554] text-[#64FFDA] hover:text-white transition-all cursor-pointer shadow-md active:scale-95 uppercase tracking-wider"
          >
            <span>{isExpanded ? "Show Less ←" : "Read More →"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
