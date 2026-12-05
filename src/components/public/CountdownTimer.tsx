"use client";

import * as React from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  started: boolean;
}

export function CountdownTimer({ targetDate }: { targetDate: string }) {
  const compute = React.useCallback((): TimeLeft => {
    const diff = new Date(targetDate).getTime() - Date.now();
    if (Number.isNaN(diff) || diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, started: true };
    }
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      started: false,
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
    <div className="inline-flex flex-wrap items-center justify-center gap-3">
      {blocks.map((b) => (
        <div
          key={b.label}
          className="min-w-[74px] rounded-xl border border-[#303030] bg-[#151515]/90 px-4 py-3 text-center shadow-[0_0_20px_rgba(198,40,40,0.12)]"
        >
          <div className="font-[family-name:var(--font-jetbrains-mono)] text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {String(b.value).padStart(2, "0")}
          </div>
          <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A1A1AA]">
            {b.label}
          </div>
        </div>
      ))}
    </div>
  );
}
