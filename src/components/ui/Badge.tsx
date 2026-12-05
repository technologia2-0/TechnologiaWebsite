import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "crimson" | "silver" | "success" | "warning" | "danger" | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-[#151515] text-zinc-200 border-[#303030]",
    crimson: "bg-[#C62828]/20 text-red-300 border-[#C62828]/60",
    silver: "bg-zinc-800/80 text-zinc-200 border-zinc-500/40",
    success: "bg-emerald-950/70 text-emerald-300 border-emerald-700/50",
    warning: "bg-amber-950/70 text-amber-300 border-amber-700/50",
    danger: "bg-red-950/80 text-red-300 border-red-800",
    outline: "bg-transparent text-[#A1A1AA] border-[#303030]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
