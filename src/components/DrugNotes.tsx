import React, { useState, useEffect, useRef } from "react";
import { FileEdit, X, Save, Clock, Trash2, CheckCircle } from "lucide-react";

interface DrugNotesProps {
  genericName: string;
}

export default function DrugNotes({ genericName }: DrugNotesProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const sidePanelRef = useRef<HTMLDivElement>(null);

  const storageKey = `phNexus_notes_${genericName.toLowerCase()}`;

  // Load note on genericName change
  useEffect(() => {
    const savedNote = localStorage.getItem(storageKey);
    if (savedNote) {
      setNoteContent(savedNote);
    } else {
      setNoteContent("");
    }
    setLastSaved(null);
  }, [genericName, storageKey]);

  // Handle outside click to close the panel safely
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        isOpen &&
        sidePanelRef.current &&
        !sidePanelRef.current.contains(e.target as Node)
      ) {
        // Only close if we didn't click the main notes trigger button
        const target = e.target as HTMLElement;
        if (!target.closest(".notes-trigger-btn")) {
          setIsOpen(false);
        }
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  // Handle note typing with auto-save to localStorage
  const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNoteContent(value);
    setIsSaving(true);

    // Save to localStorage immediately
    if (value.trim() === "") {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, value);
    }

    // Set auto-saved timestamp after a tiny debounce simulation
    setTimeout(() => {
      setIsSaving(false);
      const timeString = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
      setLastSaved(timeString);
    }, 400);
  };

  const handleClearNote = () => {
    if (window.confirm("Are you sure you want to delete all notes for this compound?")) {
      setNoteContent("");
      localStorage.removeItem(storageKey);
      setLastSaved(null);
    }
  };

  const hasNotes = noteContent.trim().length > 0;

  return (
    <>
      {/* Sticky Notes Button - Fixed bottom left */}
      <div className="fixed bottom-6 left-6 z-40 print:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="notes-trigger-btn flex items-center justify-center w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_4px_20px_rgba(99,102,241,0.4)] hover:shadow-[0_4px_24px_rgba(99,102,241,0.6)] border border-indigo-400/25 cursor-pointer hover:scale-105 active:scale-95 transition-all duration-300 relative group"
          title="Personal Monograph Notes"
          type="button"
        >
          <span className="text-xl">📝</span>

          {/* Tooltip */}
          <span className="absolute left-16 scale-0 group-hover:scale-100 transition-all duration-200 origin-left bg-slate-900 border border-slate-800 text-xs font-semibold px-2.5 py-1.5 rounded-lg text-indigo-300 shadow-xl whitespace-nowrap">
            Personal Notes
          </span>

          {/* Indicator if notes exist */}
          {hasNotes && (
            <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border border-slate-950 text-[9px] items-center justify-center font-bold text-white">
                !
              </span>
            </span>
          )}
        </button>
      </div>

      {/* Slide-over Notes Drawer */}
      {isOpen && (
        <div
          ref={sidePanelRef}
          className="fixed inset-y-0 left-0 w-full sm:w-96 bg-slate-900 border-r border-slate-800 shadow-[8px_0_30px_rgba(0,0,0,0.6)] z-50 flex flex-col font-sans print:hidden animate-in slide-in-from-left duration-300"
        >
          {/* Drawer Header */}
          <div className="p-4 border-b border-slate-800/80 bg-slate-950 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">📝</span>
              <div>
                <h3 className="text-sm font-bold text-white">Research Notes</h3>
                <p className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">
                  {genericName}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Body - Notebook and text editing */}
          <div className="flex-1 p-5 flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                Edit Notes (Autosaved)
              </span>
              {hasNotes && (
                <button
                  onClick={handleClearNote}
                  className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-rose-400 font-semibold cursor-pointer transition-colors"
                  type="button"
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              )}
            </div>

            <textarea
              value={noteContent}
              onChange={handleNoteChange}
              placeholder="Write down scientific findings, dosages, formulations, clinical indications or personal research comments for this compound..."
              className="flex-1 w-full bg-slate-950/70 text-slate-100 placeholder-slate-600 text-xs sm:text-sm rounded-xl p-4 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/35 outline-none resize-none font-sans leading-relaxed focus:bg-slate-950 transition-all"
            />
          </div>

          {/* Drawer Footer - Status Indicators */}
          <div className="p-4 border-t border-slate-800/80 bg-slate-950/70 flex items-center justify-between text-[11px] font-mono">
            <div className="flex items-center gap-1.5 text-slate-500">
              {isSaving ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span>Saving...</span>
                </>
              ) : lastSaved ? (
                <>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-slate-400">Saved {lastSaved}</span>
                </>
              ) : hasNotes ? (
                <>
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-slate-400">Stored locally</span>
                </>
              ) : (
                <span>No notes entered</span>
              )}
            </div>
            <span className="text-[10px] text-slate-600">LocalSession</span>
          </div>
        </div>
      )}
    </>
  );
}
