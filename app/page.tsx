/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useLayoutEffect, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Palette } from "lucide-react";

import MochiBeacon from "@/components/MochiBeacon";

import AnimatedBackground from "@/components/AnimatedBackground";
import StatusCard from "@/components/StatusCard";
import Controls from "@/components/Controls";
import Toast from "@/components/Toast";
import VisitorCounter from "@/components/VisitorCounter";
import KeyboardShortcuts from "@/components/KeyboardShortcuts";
import FleetSentinel from "@/components/FleetSentinel";

import {
  getStatus,
  getTimeOfDay,
  formatTime,
  formatDate,
  type TimeOfDay,
} from "@/lib/timeUtils";
import { usePageVisibility } from "@/lib/hooks/usePageVisibility";
import { useSaveScenery } from "@/lib/hooks/useSaveScenery";
import { usePrefersDarkMode } from "@/lib/hooks/usePrefersDarkMode";
import { type ThemeName, getThemeNames } from "@/lib/themes";

const UI_THEMES = ["obsidian", "cyber", "arcade"] as const;
type UITheme = (typeof UI_THEMES)[number];
const UI_THEME_NAMES: Record<UITheme, string> = {
  obsidian: "Obsidian",
  cyber: "Cyber",
  arcade: "Arcade",
};
const PRESET_CYCLE: Array<TimeOfDay | null> = [null, "day", "afternoon", "evening", "night"];

export default function Home() {
  /* ── Time state ─────────────────────────────────────────────────── */
  const [now, setNow] = useState<Date>(() => new Date());
  const [visualTimeOverride, setVisualTimeOverride] = useState<TimeOfDay | null>(null);
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState(false);
  const bgRef = useRef<SVGSVGElement | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [sceneVariant, setSceneVariant] = useState<number>(1);
  const [theme, setTheme] = useState<ThemeName>("lush_lake");

  const [uiTheme, setUiTheme] = useState<UITheme>("obsidian");

  useEffect(() => {
    const saved = localStorage.getItem("user-theme") as UITheme;
    if (saved && UI_THEMES.includes(saved)) {
      setUiTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    } else {
      document.documentElement.setAttribute("data-theme", "obsidian");
    }
  }, []);

  const cycleUiTheme = () => {
    setUiTheme((cur) => {
      const idx = UI_THEMES.indexOf(cur);
      const next = UI_THEMES[(idx + 1) % UI_THEMES.length];
      localStorage.setItem("user-theme", next);
      document.documentElement.setAttribute("data-theme", next);
      return next;
    });
  };

  // Dark mode: auto-detect from prefers-color-scheme, can be toggled
  const prefersDark = usePrefersDarkMode();
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const effectiveDarkMode = mounted ? darkMode : prefersDark;

  // Page visibility: catch up clock when tab becomes visible
  usePageVisibility(
    useCallback(() => {
      setNow(new Date());
    }, [])
  );

  // Save scenery with error handling and loading state
  const { isLoading: saveLoading, error: saveError, save: handleSaveAction } = useSaveScenery(
    bgRef,
    "scenery",
    () => {
      setToast(true);
      setTimeout(() => setToast(false), 2800);
    },
    (error) => {
      console.error("Save failed:", error);
      // Error is shown in Controls via saveError prop
    }
  );

  // Avoid hydration mismatch by rendering stable placeholders on the server
  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (mounted) {
      setDarkMode(prefersDark);
    }
  }, [prefersDark, mounted]);

  /* Live clock — always ticks to show current time */
  useEffect(() => {
    intervalRef.current = setInterval(() => setNow(new Date()), 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  /* Effective time: always use live system time (no overrides) */
  const effectiveTime = now;
  // Stable fallback date (midday avoids TZ day-boundary shifts)
  const fallbackDate = new Date("2020-01-01T12:00:00");

  const status = mounted ? getStatus(effectiveTime) : ("away" as const);
  const tod: TimeOfDay = mounted ? (visualTimeOverride ?? getTimeOfDay(effectiveTime)) : ("afternoon" as TimeOfDay);
  const timeStr = mounted ? formatTime(effectiveTime) : "--:--:--";
  const dateStr = mounted ? formatDate(effectiveTime) : formatDate(fallbackDate);

  // Deterministic variant seed: depends on date + time-of-day (stable across minutes)
  const variantSeed = mounted
    ? (() => {
      const d = effectiveTime;
      const start = new Date(d.getFullYear(), 0, 0);
      const diff = d.getTime() - start.getTime();
      const dayOfYear = Math.floor(diff / 86400000);
      const todIdx = tod === "day" ? 1 : tod === "afternoon" ? 2 : tod === "evening" ? 3 : 4;
      // Mix in a user-randomized scene variant so time/status remain unchanged
      return ((dayOfYear * 97 + todIdx * 7919) ^ (sceneVariant >>> 0)) >>> 0;
    })()
    : 1;

  const handleNextPreset = useCallback(() => {
    setVisualTimeOverride((current) => {
      const idx = PRESET_CYCLE.indexOf(current);
      const nextIdx = (idx + 1) % PRESET_CYCLE.length;
      return PRESET_CYCLE[nextIdx];
    });
  }, []);

  const handlePrevPreset = useCallback(() => {
    setVisualTimeOverride((current) => {
      const idx = PRESET_CYCLE.indexOf(current);
      const prevIdx = (idx - 1 + PRESET_CYCLE.length) % PRESET_CYCLE.length;
      return PRESET_CYCLE[prevIdx];
    });
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-center py-12 px-4">
      {/* ── Mochi the Zen Capybara Companion Beacon ──────────────── */}
      <MochiBeacon />

      {/* ── Animated background ──────────────────────────────────── */}
      <motion.div
        key={tod}
        className="fixed inset-0 z-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4 }}
      >
        <AnimatedBackground
          tod={tod}
          bgRef={bgRef}
          variantSeed={variantSeed}
          darkMode={effectiveDarkMode}
          themeName={theme}
        />
      </motion.div>

      {/* ── Content layer ────────────────────────────────────────── */}
      <div className="relative z-10 w-full max-w-lg px-2 sm:px-4 flex flex-col items-center gap-4">
        {/* Page heading */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-1 flex flex-col items-center"
        >
          <h1
            className="tracking-tight text-[#ECEDEE]"
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(2.2rem, 5.5vw, 3rem)",
              fontWeight: 600,
            }}
          >
            Status
          </h1>
        </motion.div>

        {/* Status card */}
        <StatusCard time={timeStr} date={dateStr} status={status} />

        {/* Scene controls */}
        <Controls
          visualTimeOverride={visualTimeOverride}
          onVisualTimeChange={setVisualTimeOverride}
          onSaveScenery={handleSaveAction}
          onSaveLoading={saveLoading}
          onSaveError={saveError}
          onRandomizeScenery={() => setSceneVariant((v) => (v * 1664525 + 1013904223) >>> 0)}
          onRandomizeAll={() => {
            setSceneVariant((v) => (v * 1664525 + 1013904223) >>> 0);
            const themeNames = getThemeNames();
            const randomThemeIdx = Math.floor(Math.random() * themeNames.length);
            setTheme(themeNames[randomThemeIdx]);
          }}
          darkModeEnabled={effectiveDarkMode}
          onToggleDarkMode={() => setDarkMode((v) => !v)}
          currentTheme={theme}
          onThemeChange={setTheme}
        />

        {/* Fleet Telemetry Sentinel */}
        <FleetSentinel />

        {/* Back to portfolio & Theme toggle */}
        <div className="flex items-center gap-2 mt-3 flex-wrap justify-center">
          <motion.a
            href="https://anuraaggrao.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="group text-sm font-medium text-[#B4BBB8] hover:text-white transition-colors px-4 py-2 rounded-lg border border-[#343A37] hover:border-[#53645B] bg-[#111416] flex items-center gap-2 cursor-pointer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <span className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
            <span>Back to Portfolio</span>
          </motion.a>

          <motion.button
            onClick={cycleUiTheme}
            className="text-sm font-medium text-[#B4BBB8] hover:text-white transition-colors px-3 py-2 rounded-lg border border-[#343A37] hover:border-[#53645B] bg-[#111416] flex items-center gap-2 cursor-pointer"
            aria-label={`Change interface theme. Current theme: ${UI_THEME_NAMES[uiTheme]}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Palette size={15} aria-hidden="true" />
            <span>{UI_THEME_NAMES[uiTheme]}</span>
          </motion.button>
        </div>
      </div>

      {/* ── Toast notification ───────────────────────────────────── */}
      <Toast visible={toast} message="Scenery saved!" />

      {/* ── Visitor Counter ──────────────────────────────────────── */}
      <VisitorCounter />

      {/* ── Keyboard Shortcuts ───────────────────────────────────── */}
      <KeyboardShortcuts
        onSaveScenery={handleSaveAction}
        onToggleDarkMode={() => setDarkMode((v) => !v)}
        onRandomizeScenery={() => setSceneVariant((v) => (v * 1664525 + 1013904223) >>> 0)}
        onCycleTheme={() => {
          const themeNames = getThemeNames();
          setTheme((cur) => {
            const idx = themeNames.indexOf(cur);
            return themeNames[(idx + 1) % themeNames.length];
          });
        }}
        onNextTimePreset={handleNextPreset}
        onPrevTimePreset={handlePrevPreset}
      />
    </main>
  );
}
