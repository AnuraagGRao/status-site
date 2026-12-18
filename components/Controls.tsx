"use client";

import { useState, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Shuffle, Download, ChevronDown, ChevronUp, Sun, Sunset, Moon, Sunrise, RotateCcw } from "lucide-react";
import { type TimeOfDay } from "@/lib/timeUtils";
import { PresetButton } from "@/components/PresetButton";
import { getAllThemes, type ThemeName } from "@/lib/themes";

interface ControlsProps {
  /** Visual time override for backgrounds (independent of displayed time) */
  visualTimeOverride: TimeOfDay | null;
  onVisualTimeChange: (tod: TimeOfDay | null) => void;
  onSaveScenery: () => void;
  onSaveLoading?: boolean;
  onSaveError?: string | null;
  onRandomizeScenery: () => void;
  onRandomizeAll?: () => void;
  darkModeEnabled: boolean;
  onToggleDarkMode: () => void;
  currentTheme?: ThemeName;
  onThemeChange?: (theme: ThemeName) => void;
}

function ControlsComponent({
  visualTimeOverride,
  onVisualTimeChange,
  onSaveScenery,
  onSaveLoading = false,
  onSaveError,
  onRandomizeScenery,
  onRandomizeAll,
  darkModeEnabled,
  onToggleDarkMode,
  currentTheme = "lush_lake",
  onThemeChange,
}: ControlsProps) {
  const [open, setOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themes = getAllThemes();

  // Determine which lighting preset is active (visual override only, clock remains untouched)
  const currentPreset: "live" | TimeOfDay = visualTimeOverride ?? "live";

  const setPreset = (p: "live" | TimeOfDay) => {
    if (p === "live") {
      onVisualTimeChange(null);
      return;
    }
    onVisualTimeChange(p);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-md mx-auto"
    >
      <div
        className="overflow-hidden rounded-2xl border border-[#303632] bg-[#111416]"
      >
        {/* ── Toggle header ──────────────────────────────────────── */}
        <button
          className="flex w-full items-center justify-between px-6 py-3.5 transition-colors duration-200 cursor-pointer group hover:bg-[#181D1A]"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle scene controls"
          style={{
            color: "#ECEDEE",
          }}
        >
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-white group-hover:text-amber-300 transition-colors" />
            <span className="text-sm font-semibold text-[#ECEDEE]">
              Scene Controls
            </span>
          </div>
          <span className="text-sm text-[#A5AEA9] group-hover:text-white transition-colors flex items-center gap-1.5">
            <span>{open ? "Close" : "Customize"}</span>
            {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </button>

        {/* ── Expandable body ────────────────────────────────────── */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="controls-body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="px-6 pb-5 flex flex-col gap-4">
                <div className="h-px bg-[#303632]" />

                {/* 1. Scene Lighting Selector (Strictly visual — local clock is decoupled) */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#D0D5D2]">
                      Scene lighting
                    </span>
                    <span className="text-xs text-[#A5AEA9]">
                      Changes the scenery, not the clock
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    <PresetButton
                      icon={<RotateCcw size={13} />}
                      label="Live"
                      isActive={currentPreset === "live"}
                      onClick={() => setPreset("live")}
                      ariaLabel="Match scenery lighting to the current time"
                    />
                    <PresetButton
                      icon={<Sun size={13} />}
                      label="Day"
                      isActive={currentPreset === "day"}
                      onClick={() => setPreset("day")}
                      ariaLabel="Use day lighting for the scenery"
                    />
                    <PresetButton
                      icon={<Sunrise size={13} />}
                      label="Afternoon"
                      isActive={currentPreset === "afternoon"}
                      onClick={() => setPreset("afternoon")}
                      ariaLabel="Use afternoon lighting for the scenery"
                    />
                    <PresetButton
                      icon={<Sunset size={13} />}
                      label="Evening"
                      isActive={currentPreset === "evening"}
                      onClick={() => setPreset("evening")}
                      ariaLabel="Use evening lighting for the scenery"
                    />
                    <PresetButton
                      icon={<Moon size={13} />}
                      label="Night"
                      isActive={currentPreset === "night"}
                      onClick={() => setPreset("night")}
                      ariaLabel="Use night lighting for the scenery"
                    />
                  </div>

                  {/* Active scene-time override */}
                  {visualTimeOverride && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between gap-3 rounded-md border border-[#46534C] bg-[#171D19] px-3 py-2 text-xs text-[#D0D5D2]"
                    >
                      <span>
                        Using a fixed scene time. The clock stays live.
                      </span>
                      <button
                        onClick={() => setPreset("live")}
                        className="shrink-0 text-emerald-300 hover:text-emerald-200 underline cursor-pointer"
                      >
                        Reset
                      </button>
                    </motion.div>
                  )}
                </div>

                {/* 2. Procedural Landscape Controls */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#D0D5D2]">
                      Landscape
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={onRandomizeScenery}
                      disabled={onSaveLoading}
                      className="flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-3 sm:py-2.5 text-[#ECEDEE] hover:text-white bg-[#171B19] hover:bg-[#202622] border border-[#3A423D] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-12 sm:min-h-10"
                      aria-label="Create a new landscape"
                    >
                      <Shuffle size={14} />
                      <span>New landscape</span>
                    </button>

                    {onRandomizeAll && (
                      <button
                        onClick={onRandomizeAll}
                        disabled={onSaveLoading}
                        className="flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-3 sm:py-2.5 text-xs font-medium text-[#ECEDEE] bg-[#202622] hover:bg-[#29332C] border border-[#46534C] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-12 sm:min-h-10"
                        aria-label="Change the landscape and theme"
                      >
                        <Sparkles size={14} />
                        <span>Change scene and theme</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 3. Scene Theme Selector */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#D0D5D2]">
                      Theme
                    </span>
                    <button
                      onClick={() => setThemeMenuOpen(!themeMenuOpen)}
                      className="transition-colors cursor-pointer text-sm flex items-center gap-1 text-[#A5AEA9] hover:text-[#ECEDEE]"
                      aria-label="Toggle theme menu"
                      aria-expanded={themeMenuOpen}
                    >
                      <span>{themes.find((t) => t.id === currentTheme)?.name || "Select"}</span>
                      {themeMenuOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>

                  <AnimatePresence>
                    {themeMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-1.5"
                      >
                        {themes.map((t) => {
                          const isSelected = currentTheme === t.id;
                          const todKey = visualTimeOverride ?? "afternoon";
                          const palettePreview = t.palettes?.[todKey] ?? t.palettes?.day;
                          return (
                            <button
                              key={t.id}
                              onClick={() => {
                                onThemeChange?.(t.id);
                                setThemeMenuOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all cursor-pointer ${
                                isSelected
                                 ? "bg-[#202622] text-white border border-[#53645B]"
                                 : "bg-[#151917] text-[#D0D5D2] hover:bg-[#1B211D] hover:text-white border border-[#303632]"
                              }`}
                              aria-current={isSelected ? "true" : "false"}
                            >
                              <div className="flex flex-col text-left">
                                <div className="font-medium flex items-center gap-1.5">
                                  {t.name}
                                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />}
                                </div>
                              </div>
                              {palettePreview && (
                                <div className="flex items-center gap-1.5 ml-2 shrink-0">
                                   <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ backgroundColor: palettePreview.sky[0] }} />
                                   <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ backgroundColor: palettePreview.primary }} />
                                   <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ backgroundColor: palettePreview.ground }} />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Dark scene mode */}
                <div className="flex items-center justify-between gap-3 pt-1 border-t border-[#303632]">
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-[#D0D5D2]">
                      Dark scene mode
                    </span>
                    <span className="text-xs text-[#A5AEA9]">Use darker scene colors</span>
                  </div>
                  <button
                    onClick={onToggleDarkMode}
                    className={`min-w-[84px] flex items-center justify-center rounded-xl px-3 py-2 text-xs font-medium border transition-all duration-200 cursor-pointer ${
                      darkModeEnabled
                        ? "text-[#0F1011] bg-[#DDE5E0] border-[#DDE5E0] font-semibold"
                        : "text-[#ECEDEE]/85 bg-[#171B19] hover:bg-[#202622] border-[#3A423D] hover:text-white"
                    }`}
                    aria-pressed={darkModeEnabled}
                    aria-label="Toggle darker scene colors"
                  >
                    {darkModeEnabled ? "Enabled" : "Disabled"}
                  </button>
                </div>

                {/* Save Scenery Button */}
                <button
                  onClick={onSaveScenery}
                  disabled={onSaveLoading}
                  className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-[#ECEDEE] hover:text-white bg-[#202622] hover:bg-[#29332C] border border-[#46534C] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-11"
                  aria-label="Save scenery as PNG image"
                >
                  <Download size={14} />
                  <span>{onSaveLoading ? "Creating image…" : "Save image"}</span>
                </button>

                {/* Save error feedback */}
                {onSaveError && (
                  <div className="rounded-md bg-[#321B1B] border border-[#7A3F3F] px-3 py-2 text-sm text-[#F2C9C9]">
                    {onSaveError}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

const Controls = memo(ControlsComponent);
export default Controls;
