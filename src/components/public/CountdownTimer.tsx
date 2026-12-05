"use client";

import * as React from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function CountdownTimer({ targetDate }: { targetDate: string }) {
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
    { label: "Mins", value: timeLeft.minutes },
    { label: "Secs", value: timeLeft.seconds },
  ];

  return (
    <div className="inline-grid grid-cols-4 divide-x divide-[#23272B] rounded-xl border border-[#23272B] bg-[#0E1012]/90 backdrop-blur-md">
      {blocks.map((b) => (
        <div key={b.label} className="px-4 sm:px-5 py-3 text-center">
          <div className="font-[family-name:var(--font-jetbrains-mono)] text-xl sm:text-2xl font-bold text-[#F5F6F7] tabular-nums">
            {String(b.value).padStart(2, "0")}
          </div>
          <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#687078]">
            {b.label}
          </div>
        </div>
      ))}
    </div>
  );
}
