"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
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
  const heroRef = React.useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const characterY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : 48]);
  const portalScale = useTransform(scrollYProgress, [0, 1], [1, prefersReduced ? 1 : 1.08]);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden border-b border-[#26372C] bg-[#050806] py-16 sm:py-24 lg:py-28"
    >
      {/* Background Cinematic Character & Emerald Portal Composition */}
      <motion.div
        style={{ y: characterY, scale: portalScale }}
        className="pointer-events-none absolute inset-0"
      >
        <Image
          src="/images/doomsday-hero-character.webp"
          alt="Armored Doomsday sovereign before an emerald multiverse portal"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_25%] sm:object-right opacity-55 lg:opacity-85"
        />
      </motion.div>

      {/* Directional dark forest/obsidian scrims so left-aligned text & buttons remain crystal clear */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050806] via-[#050806]/90 to-[#050806]/25 lg:to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050806] via-transparent to-[#050806]/70" />

      {/* Subtle emerald portal pulse ring */}
      {!prefersReduced && (
        <div className="pointer-events-none absolute right-[12%] top-1/2 -translate-y-1/2 h-[380px] w-[380px] rounded-full border border-[#00C853]/25 blur-[1px] animate-emerald-pulse hidden lg:block" />
      )}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-6">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#00C853]/45 bg-[#101B14]/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.24em] text-[#AEB8B1] shadow-[0_0_20px_rgba(0,200,83,0.16)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#39FF88]" />
            <span>{badge}</span>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="space-y-2"
          >
            <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight uppercase text-metallic drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]">
              {title}
            </h1>
            <p className="font-[family-name:var(--font-space-grotesk)] text-sm sm:text-lg font-extrabold uppercase tracking-[0.26em] text-emerald-gradient">
              AVENGERS: DOOMSDAY
            </p>
          </motion.div>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.14 }}
            className="font-[family-name:var(--font-space-grotesk)] text-base sm:text-xl font-bold tracking-wide text-[#F5F7F5]"
          >
            &ldquo;WHEN WORLDS COLLIDE, ONLY THE STRONGEST SURVIVE.&rdquo;
          </motion.p>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="text-sm sm:text-base text-[#A3ADA5] leading-relaxed"
          >
            {description || subtitle}
          </motion.p>

          {/* Dates & Venue strip */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="inline-flex flex-wrap items-center gap-3 sm:gap-5 rounded-2xl border border-[#26372C] bg-[#0A120D]/90 px-4 py-3 text-xs sm:text-sm text-[#F5F7F5] backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-2 font-semibold">
              <Calendar className="h-4 w-4 text-[#00C853]" />
              {datesLabel}
            </span>
            <span className="hidden sm:inline text-[#26372C]">|</span>
            <span className="inline-flex items-center gap-2 font-semibold text-[#AEB8B1]">
              <MapPin className="h-4 w-4 text-[#00C853]" />
              {venueName}
            </span>
          </motion.div>

          {/* Countdown */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.26 }}
          >
            <CountdownTimer targetDate={countdownDate} />
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1"
          >
            <Link href="/events">
              <Button size="lg" className="w-full sm:w-auto px-8">
                Explore Events <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="glass" className="w-full sm:w-auto px-8">
                <UserPlus className="h-4 w-4 text-[#39FF88]" /> Student Registration
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
