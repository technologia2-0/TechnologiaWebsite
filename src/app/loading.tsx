import { BrandLogo } from "@/components/ui/BrandLogo";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#070809] px-4">
      <div className="flex flex-col items-center gap-4">
        <BrandLogo size="lg" priority />
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#9BA3AB]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00A859] animate-pulse" />
          <span>Loading...</span>
        </div>
      </div>
    </div>
  );
}
