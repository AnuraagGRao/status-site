"use client";

import { useState, useRef } from "react";
import { ExternalLink, X } from "lucide-react";

export default function MochiBeacon() {
  const [isOpen, setIsOpen] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playZenChime = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      // Pentatonic warm chime: E4 (330Hz) -> G4 (392Hz) -> C5 (523Hz)
      [330, 392, 523].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.1);

        gain.gain.setValueAtTime(0.06, ctx.currentTime + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.1);
        osc.stop(ctx.currentTime + i * 0.1 + 0.38);
      });
    } catch {
      // Audio safety
    }
  };

  const handleToggle = () => {
    playZenChime();
    setIsOpen((open) => !open);
  };

  return (
    <aside aria-label="Mochi companion" className="fixed bottom-20 left-4 sm:left-6 z-40 flex flex-col items-start pointer-events-none select-none">
      {isOpen && (
        <div className="pointer-events-auto mb-3 w-72 max-w-[calc(100vw-2rem)] p-4 rounded-xl bg-[#111416] border border-[#303632] shadow-lg space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#ECEDEE]">Mochi</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md hover:bg-[#202622] text-[#A5AEA9] hover:text-white cursor-pointer"
              aria-label="Close Mochi"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-sm text-[#D0D5D2] leading-relaxed">
            Mochi plays a short chime when you open or close this panel.
          </p>
          <div className="pt-2 border-t border-[#303632] flex justify-end text-xs">
            <a
              href="https://craft.anuraaggrao.com/companions"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 hover:text-emerald-200 flex items-center gap-1"
            >
              <span>Explore companions</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      <button
        onClick={handleToggle}
        className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-lg bg-[#111416] hover:bg-[#1B211D] border border-[#3A423D] text-white transition-colors cursor-pointer"
        aria-label={`${isOpen ? "Close" : "Open"} Mochi companion and play a chime`}
        aria-expanded={isOpen}
      >
        <span className="text-sm font-medium">Mochi</span>
      </button>
    </aside>
  );
}
