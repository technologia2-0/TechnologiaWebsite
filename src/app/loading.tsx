import { BrandLogo } from "@/components/ui/BrandLogo";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050806] px-4 doomsday-atmosphere">
      <div className="relative flex flex-col items-center gap-5">
        <div className="pointer-events-none absolute -inset-10 rounded-full bg-[#00C853]/15 blur-2xl animate-emerald-pulse" />
        <BrandLogo size="lg" priority />
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-[#AEB8B1]">
          <span className="h-2 w-2 rounded-full bg-[#00C853] animate-pulse" />
          <span>Synchronizing Multiverse Portal...</span>
        </div>
      </div>
    </div>
  );
}
