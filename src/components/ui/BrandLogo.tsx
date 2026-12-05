import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showEditionBadge?: boolean;
  priority?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 132, height: 55, imgClass: "h-7 w-auto" },
  md: { width: 168, height: 70, imgClass: "h-9 w-auto" },
  lg: { width: 240, height: 100, imgClass: "h-12 sm:h-14 w-auto" },
};

export function BrandLogo({
  size = "md",
  showEditionBadge = true,
  priority = false,
  className,
}: BrandLogoProps) {
  const dim = SIZE_MAP[size];

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <Image
        src="/images/technologia-logo.png"
        alt="TECHNOLOGIA Official Logo"
        width={dim.width}
        height={dim.height}
        priority={priority}
        className={cn(dim.imgClass, "object-contain drop-shadow-[0_0_12px_rgba(0,200,83,0.22)]")}
      />
      {showEditionBadge && (
        <span className="rounded-md border border-[#26372C] bg-[#101B14] px-1.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold tracking-wider text-[#39FF88]">
          2.0
        </span>
      )}
    </div>
  );
}
