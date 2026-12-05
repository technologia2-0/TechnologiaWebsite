"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, MapPin, ArrowRight, UserPlus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CountdownTimer } from "@/components/public/CountdownTimer";

interface DoomsdayHeroProps {
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  countdownDate: string;
  datesLabel: string;
  venueName: string;
}

export function DoomsdayHero({
  badge,
  title,
  subtitle,
  description,
  countdownDate,
  datesLabel,
  venueName,
}: DoomsdayHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-[#303030] bg-[#090909] py-20 sm:py-28 multiverse-grid">
      {/* Original Avengers: Doomsday-inspired radial portal & crimson atmospheric glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(198,40,40,0.22)_0%,rgba(139,0,0,0.08)_38%,transparent_72%)]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[540px] w-[540px] rounded-full border border-[#C62828]/20 opacity-60" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[740px] w-[740px] rounded-full border border-zinc-700/20 opacity-50" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-[#C62828]/50 bg-[#151515]/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.24em] text-zinc-200 shadow-[0_0_20px_rgba(198,40,40,0.2)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#C62828]" />
          <span>{badge}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="mt-6 font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight uppercase text-metallic"
        >
          {title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14 }}
          className="mt-4 font-[family-name:var(--font-space-grotesk)] text-sm sm:text-lg font-bold uppercase tracking-[0.22em] text-[#C62828]"
        >
          {subtitle}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-[#A1A1AA] leading-relaxed"
        >
          {description}
        </motion.p>

        {/* Dates & Venue strip */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="mt-8 inline-flex flex-wrap items-center justify-center gap-4 sm:gap-6 rounded-2xl border border-[#303030] bg-[#151515]/85 px-5 py-3 text-xs sm:text-sm text-zinc-200"
        >
          <span className="inline-flex items-center gap-2 font-semibold">
            <Calendar className="h-4 w-4 text-[#C62828]" />
            {datesLabel}
          </span>
          <span className="hidden sm:inline text-[#303030]">|</span>
          <span className="inline-flex items-center gap-2 font-semibold">
            <MapPin className="h-4 w-4 text-[#C62828]" />
            {venueName}
          </span>
        </motion.div>

        {/* Fest Countdown */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="mt-8"
        >
          <CountdownTimer targetDate={countdownDate} />
        </motion.div>

        {/* Primary CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.34 }}
          className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/events">
            <Button size="lg" className="w-full sm:w-auto px-8">
              Explore Events <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/register">
            <Button size="lg" variant="outline" className="w-full sm:w-auto px-8">
              <UserPlus className="h-4 w-4" /> Student Registration
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
