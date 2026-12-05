"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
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
  description,
  countdownDate,
  datesLabel,
  venueName,
}: DoomsdayHeroProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-[#23272B] bg-[#070809] py-20 sm:py-28">
      {/* Subtle monochrome-metallic character key art on right side — desaturated so green is restrained */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/images/doomsday-hero-character.webp"
          alt="Armored figure silhouette"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[76%_22%] sm:object-right opacity-45 lg:opacity-65 saturate-[0.38] contrast-[1.08]"
        />
      </div>

      {/* Strong editorial scrims for clean readability and zero green wash */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070809] via-[#070809]/92 to-[#070809]/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070809] via-transparent to-[#070809]/70" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl space-y-6"
        >
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-[0.18em] text-[#9BA3AB]">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00A859]" />
              {badge}
            </span>
            <span className="text-[#3B4249]">•</span>
            <span>Avengers: Doomsday Edition</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-6xl lg:text-[68px] font-black tracking-[-0.03em] leading-[1.02] text-metallic">
              {title}
            </h1>
            <p className="text-lg sm:text-xl font-medium text-[#B8C0C8]">
              When worlds collide, only the sharpest minds prevail.
            </p>
          </div>

          <p className="text-sm sm:text-base text-[#9BA3AB] leading-relaxed max-w-xl">
            {description}
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#B8C0C8] pt-1">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#9BA3AB]" />
              {datesLabel}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#9BA3AB]" />
              {venueName}
            </span>
          </div>

          <div className="pt-1">
            <CountdownTimer targetDate={countdownDate} />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto px-7">
                Student Registration <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/events">
              <Button size="lg" variant="outline" className="w-full sm:w-auto px-7">
                Explore Events
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
