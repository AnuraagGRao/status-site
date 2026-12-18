"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

/**
 * VisitorCounter - Animated visitor counter with localStorage persistence
 */
export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    // Keep a cached value available if the live count cannot be reached.
    const storedCount = localStorage.getItem('visitor-count');
    const parsedCount = storedCount ? Number.parseInt(storedCount, 10) : Number.NaN;
    const localFallback = Number.isFinite(parsedCount) && parsedCount >= 0 ? parsedCount : null;

    // 2. Fire hit to live analytics-hub ingestion endpoint
    try {
      const hitUrl = 'https://analytics.anuraaggrao.com/api/hit?project=status-site&path=/';
      if (navigator.sendBeacon) {
        navigator.sendBeacon(hitUrl, JSON.stringify({ project: 'status-site', path: '/' }));
      } else {
        fetch(hitUrl, { method: 'POST', mode: 'no-cors' }).catch(() => {});
      }
    } catch {}

    // 3. Fetch authoritative live visitor count from Cloudflare D1
    fetch('https://analytics.anuraaggrao.com/api/count')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { ok?: boolean; count?: number }) => {
        if (typeof data.count === 'number' && Number.isFinite(data.count) && data.count >= 0) {
          setCount(data.count);
          localStorage.setItem('visitor-count', data.count.toString());
          setIsLive(true);
        } else if (localFallback !== null) {
          setCount(localFallback);
        }
      })
      .catch(() => {
        if (localFallback !== null) setCount(localFallback);
      })
      .finally(() => {
        setTimeout(() => setIsVisible(true), 300);
      });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 20 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 select-none"
      role="status"
      aria-live="polite"
      aria-label={isLive ? "Visitor count from live analytics" : "Visitor count is not connected to live analytics"}
    >
      <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-[#303632] bg-[#111416]">
        <span
          className={`w-2 h-2 rounded-full ${isLive ? "bg-emerald-400" : "bg-[#77817B]"}`}
          aria-hidden="true"
        />
        <span className="text-sm text-[#A5AEA9]">Visitors</span>
        <span className="text-sm font-semibold tabular-nums text-[#ECEDEE]">
          {count === null ? "—" : count.toLocaleString()}
        </span>
      </div>
    </motion.div>
  );
}
