import * as React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { VerifyCertificateClient } from "@/components/public/VerifyCertificateClient";

export const metadata: Metadata = {
  title: "Verify Certificate",
  description: "Verify authentic Technologia 2.0 participation and winner certificates.",
};

export default function VerifyCertificatePage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16">
        <React.Suspense
          fallback={<div className="mx-auto max-w-2xl h-64 animate-pulse rounded-2xl bg-[#151515]" />}
        >
          <VerifyCertificateClient />
        </React.Suspense>
      </div>
    </PublicShell>
  );
}
