"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#090909] px-4 text-center">
      <AlertTriangle className="h-10 w-10 text-[#C62828] mb-3" />
      <h2 className="text-2xl font-bold text-white">Something went wrong</h2>
      <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
        {error.message || "An unexpected error occurred while processing your request."}
      </p>
      <Button className="mt-6" onClick={() => reset()}>
        Retry
      </Button>
    </div>
  );
}
