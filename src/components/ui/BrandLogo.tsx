import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showEditionBadge?: boolean;
  priority?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 128, height: 53, imgClass: "h-6 sm:h-7 w-auto" },
  md: { width: 164, height: 68, imgClass: "h-8 sm:h-9 w-auto" },
  lg: { width: 220, height: 91, imgClass: "h-12 w-auto" },
};

export function BrandLogo({
  size = "md",
  showEditionBadge = true,
  priority = false,
  className,
}: BrandLogoProps) {
  const dim = SIZE_MAP[size];

  return (
    <div className={cn("inline-flex items-center gap-2 select-none", className)}>
      <Image
        src="/images/technologia-logo.png"
        alt="TECHNOLOGIA Official Logo"
        width={dim.width}
        height={dim.height}
        priority={priority}
        className={cn(dim.imgClass, "object-contain")}
      />
      {showEditionBadge && (
        <span className="rounded border border-[#2C3137] bg-[#131619] px-1.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold tracking-wider text-[#B8C0C8]">
          2.0
        </span>
      )}
    </div>
  );
}
