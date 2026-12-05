import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "emerald" | "silver" | "success" | "warning" | "danger" | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-[#131619] text-[#B8C0C8] border-[#23272B]",
    emerald: "bg-[#00A859]/12 text-[#34D399] border-[#00A859]/35",
    silver: "bg-[#1A1E22] text-[#F5F6F7] border-[#3B4249]",
    success: "bg-emerald-950/60 text-emerald-300 border-emerald-700/40",
    warning: "bg-amber-950/60 text-amber-300 border-amber-600/40",
    danger: "bg-amber-950/80 text-amber-200 border-amber-500/50",
    outline: "bg-transparent text-[#9BA3AB] border-[#23272B]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
