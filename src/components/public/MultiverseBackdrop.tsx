"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";

const PARTICLES = [
  { left: "8%", top: "20%", size: 3, delay: 0, dur: 9 },
  { left: "18%", top: "68%", size: 2, delay: 1.5, dur: 11 },
  { left: "32%", top: "36%", size: 4, delay: 0.7, dur: 10 },
  { left: "47%", top: "78%", size: 2.5, delay: 2.1, dur: 12 },
  { left: "63%", top: "24%", size: 3.5, delay: 1.1, dur: 9.5 },
  { left: "76%", top: "58%", size: 2, delay: 2.8, dur: 11.5 },
  { left: "88%", top: "34%", size: 3, delay: 0.4, dur: 10.5 },
  { left: "92%", top: "76%", size: 2.5, delay: 1.9, dur: 13 },
];

export function MultiverseBackdrop() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Base black-to-forest gradient & subtle multiverse fissures texture */}
      <div
        className="absolute inset-0 opacity-45 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/doomsday-multiverse-bg.webp')" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(0,143,82,0.14),transparent_70%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#050806]/60 via-[#050806]/82 to-[#050806]" />

      {/* Ambient emerald light rays */}
      <div className="absolute -top-36 left-1/4 h-[420px] w-[420px] rounded-full bg-[#008F52]/10 blur-[130px]" />
      <div className="absolute bottom-0 right-1/5 h-[360px] w-[360px] rounded-full bg-[#00C853]/8 blur-[140px]" />

      {/* Floating emerald energy particles (disabled when reduced motion requested) */}
      {!prefersReduced &&
        PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            className="absolute rounded-full bg-[#39FF88] shadow-[0_0_10px_#00C853]"
            style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
            animate={{
              y: [0, -28, 0],
              opacity: [0.18, 0.72, 0.18],
            }}
            transition={{
              duration: p.dur,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
    </div>
  );
}
