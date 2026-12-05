"use client";

export function MultiverseBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[#070809]" />
      <div className="absolute inset-0 hairline-grid opacity-55" />
      <div className="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(255,255,255,0.045),transparent_70%)]" />
      <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_45%_35%_at_75%_0%,rgba(0,168,89,0.06),transparent_70%)]" />
    </div>
  );
}
