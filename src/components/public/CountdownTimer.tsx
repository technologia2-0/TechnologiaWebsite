"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function CountdownTimer({ targetDate }: { targetDate: string }) {
  const prefersReduced = useReducedMotion();

  const compute = React.useCallback((): TimeLeft => {
    const diff = new Date(targetDate).getTime() - Date.now();
    if (Number.isNaN(diff) || diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  }, [targetDate]);

  const [timeLeft, setTimeLeft] = React.useState<TimeLeft>(() => compute());

  React.useEffect(() => {
    const timer = setInterval(() => setTimeLeft(compute()), 1000);
    return () => clearInterval(timer);
  }, [compute]);

  const blocks = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  return (
    <div className="inline-flex flex-wrap items-center gap-2.5 sm:gap-3">
      {blocks.map((b) => {
        const formatted = String(b.value).padStart(2, "0");
        return (
          <div
            key={b.label}
            className="min-w-[68px] sm:min-w-[78px] rounded-xl border border-[#26372C] bg-[#101B14]/90 px-3.5 py-2.5 text-center shadow-[0_0_24px_rgba(0,143,82,0.16)] backdrop-blur-md"
          >
            <div className="h-8 overflow-hidden flex items-center justify-center">
              {prefersReduced ? (
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-2xl sm:text-3xl font-bold text-[#F5F7F5] tabular-nums">
                  {formatted}
                </span>
              ) : (
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={formatted}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="font-[family-name:var(--font-jetbrains-mono)] text-2xl sm:text-3xl font-bold text-[#F5F7F5] tabular-nums"
                  >
                    {formatted}
                  </motion.span>
                </AnimatePresence>
              )}
            </div>
            <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#AEB8B1]">
              {b.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
