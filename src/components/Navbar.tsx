import { Pill } from "lucide-react";

interface NavbarProps {
  onBackToHome: () => void;
  activeView: "search" | "compare" | "interactions" | "bookmarks" | "about";
  onViewChange: (view: "search" | "compare" | "interactions" | "bookmarks" | "about") => void;
  bookmarkCount: number;
}

export default function Navbar({ onBackToHome, activeView, onViewChange, bookmarkCount }: NavbarProps) {
  const handleLinkClick = (name: string) => {
    if (name === "Compare") {
      onViewChange("compare");
    } else if (name === "Interactions") {
      onViewChange("interactions");
    } else if (name.startsWith("Bookmarks")) {
      onViewChange("bookmarks");
    } else if (name === "About") {
      onViewChange("about");
    } else {
      // Elegant, non-disruptive feedback for visual links
      console.log(`${name} navigation clicked`);
    }
  };

  const menuItems = ["Compare", "Interactions", "Bookmarks 🔖", "About"];

  return (
    <header className="border-b border-slate-900 bg-[#070913]/90 backdrop-blur-lg sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo (Left Aligned) */}
        <button
          onClick={() => {
            onViewChange("search");
            onBackToHome();
          }}
          className="flex items-center gap-2.5 group cursor-pointer text-left bg-transparent border-none p-0 outline-none"
        >
          <div className="w-9 h-9 rounded-lg bg-[#64FFDA]/10 border border-[#64FFDA]/20 flex items-center justify-center group-hover:border-[#64FFDA]/50 group-hover:bg-[#64FFDA]/20 transition-all duration-300">
            <Pill className="w-5 h-5 text-[#64FFDA] group-hover:rotate-45 transition-transform duration-300" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white font-sans">
              Pharma<span className="text-[#64FFDA] drop-shadow-[0_0_8px_rgba(100,255,218,0.4)]">Nexus</span>
            </span>
            <span className="block text-[9px] font-mono tracking-widest text-[#64FFDA]/80 uppercase font-bold leading-none mt-0.5">
              Drug Discovery Portal
            </span>
          </div>
        </button>

        {/* Redesigned Nav Links */}
        <nav className="flex items-center gap-1 sm:gap-6 text-xs sm:text-sm">
          {menuItems.map((link) => {
            const isCompareLink = link === "Compare";
            const isInteractionsLink = link === "Interactions";
            const isBookmarksLink = link.startsWith("Bookmarks");
            const isAboutLink = link === "About";
            const isLinkActive = 
              (isCompareLink && activeView === "compare") || 
              (isInteractionsLink && activeView === "interactions") ||
              (isBookmarksLink && activeView === "bookmarks") ||
              (isAboutLink && activeView === "about");
            return (
              <button
                key={link}
                onClick={() => handleLinkClick(link)}
                className={`px-2.5 py-1.5 rounded-lg font-medium transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  isLinkActive
                    ? "text-[#64FFDA] bg-[#64FFDA]/10 border border-[#64FFDA]/20"
                    : "text-slate-300 hover:text-[#64FFDA] hover:bg-[#64FFDA]/5"
                }`}
              >
                <span>{link}</span>
                {isBookmarksLink && bookmarkCount > 0 && (
                  <span className="bg-[#64FFDA] text-[#0A192F] text-[10px] font-extrabold px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
                    {bookmarkCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
