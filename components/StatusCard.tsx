"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { Briefcase, Moon, Clock } from "lucide-react";
import { StatusType } from "@/lib/timeUtils";

interface StatusCardProps {
  time: string;
  date: string;
  status: StatusType;
}

function StatusCardComponent({ time, date, status }: StatusCardProps) {
  const isWorking = status === "working";
  const mainText = "#ECEDEE";
  const secondaryText = "#889096";

  return (
    <motion.div
      initial={{ opacity: 0, y: 32, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-md mx-auto"
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#303632] bg-[#111416] shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
        <div className={`h-1 w-full ${isWorking ? "bg-emerald-500" : "bg-[#56605A]"}`} />

        <div className="px-8 py-8 flex flex-col gap-6">
          {/* ── Clock section ─────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="flex flex-col items-center gap-1"
          >
            <div className="flex items-center gap-2 mb-1 flex-wrap justify-center">
              <Clock size={14} className="text-[#A5AEA9]" aria-hidden="true" />
              <span
                className="text-sm text-[#A5AEA9]"
              >
                Local time
              </span>
            </div>
            <span
              className="font-medium tracking-tight leading-none select-none"
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "clamp(2.4rem, 5.5vw, 3.4rem)",
                fontFeatureSettings: '"tnum"',
                color: mainText,
              }}
              suppressHydrationWarning
            >
              {time}
            </span>
            <span
              className="text-sm font-normal mt-1"
              style={{
                color: secondaryText,
              }}
              suppressHydrationWarning
            >
              {date}
            </span>
          </motion.div>

          {/* ── Divider ───────────────────────────────── */}
          <div className="h-px bg-[#303632]" />

          {/* ── Status section ────────────────────────── */}
          <div className="flex flex-col items-center">
            <div
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 ${
                isWorking
                  ? "border-emerald-800 bg-[#18251E] text-emerald-200"
                  : "border-[#3A403C] bg-[#191C1A] text-[#D0D5D2]"
              }`}
            >
              {isWorking ? (
                <Briefcase size={16} aria-hidden="true" />
              ) : (
                <Moon size={16} aria-hidden="true" />
              )}
              <span className="text-sm font-semibold" role="status">
                {isWorking ? "Working" : "Away"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Memoize to prevent unnecessary re-renders when parent updates
const StatusCard = memo(StatusCardComponent);
export default StatusCard;
