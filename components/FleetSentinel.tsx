"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

interface SubdomainTarget {
  name: string;
  domain: string;
  url: string;
  category: string;
  status: "operational" | "probing" | "degraded";
  latencyMs: number | null;
}

const INITIAL_TARGETS: SubdomainTarget[] = [
  { name: "Shift Command Circadian HUD", domain: "time.anuraaggrao.com", url: "https://time.anuraaggrao.com", category: "Circadian Ops", status: "probing", latencyMs: null },
  { name: "Main Systems Portal", domain: "anuraaggrao.com", url: "https://anuraaggrao.com", category: "Portfolio", status: "probing", latencyMs: null },
  { name: "Craft Studio & Atelier", domain: "craft.anuraaggrao.com", url: "https://craft.anuraaggrao.com", category: "3D & Companions", status: "probing", latencyMs: null },
  { name: "Developer Recon Toolkit", domain: "utils.anuraaggrao.com", url: "https://utils.anuraaggrao.com", category: "Dev Tools", status: "probing", latencyMs: null },
  { name: "Battery Health Telemetry", domain: "volt.anuraaggrao.com", url: "https://volt.anuraaggrao.com", category: "IoT & Mobile", status: "probing", latencyMs: null },
  { name: "Context0 Adaptive Quiz", domain: "quiz.anuraaggrao.com", url: "https://quiz.anuraaggrao.com", category: "Edge Native D1", status: "probing", latencyMs: null },
  { name: "Reactive Audio DSP", domain: "music.anuraaggrao.com", url: "https://music.anuraaggrao.com", category: "Web Audio", status: "probing", latencyMs: null },
  { name: "Status Biome Sentinel", domain: "status.anuraaggrao.com", url: "https://status.anuraaggrao.com", category: "Observability", status: "probing", latencyMs: null },
  { name: "Tetra Overflow Ultra", domain: "tetra.anuraaggrao.com", url: "https://tetra.anuraaggrao.com", category: "Arcade Engine", status: "probing", latencyMs: null },
  { name: "EpiCountdown Tracker", domain: "countdown.anuraaggrao.com", url: "https://countdown.anuraaggrao.com", category: "Sync Clock", status: "probing", latencyMs: null },
  { name: "Tactile Sensory Suite", domain: "fidget.anuraaggrao.com", url: "https://fidget.anuraaggrao.com", category: "Canvas Physics", status: "probing", latencyMs: null },
  { name: "Edge Telemetry Hub", domain: "analytics.anuraaggrao.com", url: "https://analytics.anuraaggrao.com", category: "Cloudflare D1", status: "probing", latencyMs: null },
  { name: "Arcade Virtual Portal", domain: "arcade.anuraaggrao.com", url: "https://arcade.anuraaggrao.com", category: "Game Hub", status: "probing", latencyMs: null },
  { name: "Companion Protocol", domain: "companion.anuraaggrao.com", url: "https://companion.anuraaggrao.com", category: "Roguelite", status: "probing", latencyMs: null },
  { name: "Orbital Gravity Lab", domain: "orbit.anuraaggrao.com", url: "https://orbit.anuraaggrao.com", category: "Simulation", status: "probing", latencyMs: null },
  { name: "Re:Start A:Gain?", domain: "restart.anuraaggrao.com", url: "https://restart.anuraaggrao.com", category: "Masocore", status: "probing", latencyMs: null },
  { name: "Party Hub Arena", domain: "party.anuraaggrao.com", url: "https://party.anuraaggrao.com", category: "Multiplayer Arena", status: "probing", latencyMs: null },
];

async function probeEndpoint(target: SubdomainTarget): Promise<SubdomainTarget> {
  const start = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    await fetch(target.url, {
      method: "HEAD",
      mode: "no-cors",
      signal: controller.signal,
      cache: "no-store",
    });

    return {
      ...target,
      status: "operational",
      latencyMs: Math.round(performance.now() - start),
    };
  } catch {
    return {
      ...target,
      status: "degraded",
      latencyMs: null,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export default function FleetSentinel() {
  const [isOpen, setIsOpen] = useState(false);
  const [targets, setTargets] = useState<SubdomainTarget[]>(INITIAL_TARGETS);
  const [lastCheck, setLastCheck] = useState<string | null>(null);

  const runAllProbes = useCallback(async () => {
    setTargets(INITIAL_TARGETS.map((target) => ({
      ...target,
      status: "probing",
      latencyMs: null,
    })));
    const updated = await Promise.all(INITIAL_TARGETS.map(probeEndpoint));
    setTargets(updated);
    setLastCheck(new Date().toLocaleTimeString("en-US", { hour12: false }));
  }, []);

  useEffect(() => {
    const initialCheck = setTimeout(() => {
      void runAllProbes();
    }, 0);
    const interval = setInterval(() => {
      void runAllProbes();
    }, 45000); // Probe every 45s
    return () => {
      clearTimeout(initialCheck);
      clearInterval(interval);
    };
  }, [runAllProbes]);

  const operationalCount = targets.filter((t) => t.status === "operational").length;
  const isChecking = targets.some((t) => t.status === "probing");

  return (
    <div className="w-full max-w-xl mx-auto mt-4 px-2">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full py-3 px-4 rounded-xl border border-[#303632] hover:border-[#53645B] bg-[#111416] text-[#D0D5D2] flex items-center justify-between gap-3 transition-colors cursor-pointer"
        aria-expanded={isOpen}
        aria-controls="fleet-results"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-white text-sm">
            Fleet status
          </span>
          <span className="text-xs text-[#A5AEA9]" aria-live="polite">
            {isChecking ? "Checking services…" : `${operationalCount}/${targets.length} reachable`}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#A5AEA9] shrink-0">
          {lastCheck && <span className="hidden sm:inline">Updated {lastCheck}</span>}
          <span>{isOpen ? "Hide services" : "View services"}</span>
          {isOpen ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            id="fleet-results"
            className="overflow-hidden mt-2 p-3.5 rounded-xl bg-[#111416] border border-[#303632] space-y-2.5 text-xs"
          >
            <div className="flex items-center justify-between px-1 pb-2 border-b border-[#303632] text-[#A5AEA9]">
              <span>Service</span>
              <span>Result · request time</span>
            </div>

            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {targets.map((t) => (
                <a
                  key={t.domain}
                  href={t.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 px-2 py-2 border-b border-[#252B28] hover:bg-[#181D1A] transition-colors group"
                >
                  <div className="min-w-0">
                    <div className="text-[#E1E6E3] group-hover:text-white font-medium truncate">
                      {t.name}
                    </div>
                    <div className="text-[#A5AEA9] truncate">
                      {t.domain}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[#A5AEA9] tabular-nums">
                      {t.latencyMs !== null ? `${t.latencyMs} ms` : "—"}
                    </span>
                    <span className={`min-w-[5.5rem] text-right ${
                      t.status === "operational"
                        ? "text-emerald-300"
                        : t.status === "probing"
                          ? "text-[#A5AEA9]"
                          : "text-[#E39A91]"
                    }`}>
                      {t.status === "operational" ? "Reachable" : t.status === "probing" ? "Checking" : "No response"}
                    </span>
                  </div>
                </a>
              ))}
            </div>

            <div className="pt-2 border-t border-[#303632] flex items-center justify-between text-xs text-[#A5AEA9] px-1">
              <span>{lastCheck ? `Last checked ${lastCheck}` : "First check in progress"}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  void runAllProbes();
                }}
                disabled={isChecking}
                className="text-emerald-300 hover:text-emerald-200 underline cursor-pointer disabled:text-[#77817B] disabled:cursor-not-allowed"
              >
                {isChecking ? "Checking…" : "Check again"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
