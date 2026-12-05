import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "emerald" | "crimson" | "silver" | "success" | "warning" | "danger" | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-[#0A120D] text-[#AEB8B1] border-[#26372C]",
    emerald: "bg-[#008F52]/20 text-[#39FF88] border-[#00C853]/50",
    crimson: "bg-[#008F52]/20 text-[#39FF88] border-[#00C853]/50",
    silver: "bg-[#16231A] text-[#F5F7F5] border-[#AEB8B1]/35",
    success: "bg-emerald-950/80 text-[#39FF88] border-[#00C853]/50",
    warning: "bg-amber-950/75 text-amber-300 border-amber-600/50",
    danger: "bg-amber-950/90 text-amber-200 border-amber-500/60",
    outline: "bg-transparent text-[#A3ADA5] border-[#26372C]",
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
