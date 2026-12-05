import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#090909] px-4 text-center multiverse-grid">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C62828]/50 bg-[#C62828]/15 text-[#C62828]">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C62828]">ERROR 404</p>
      <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-4xl font-black text-white">
        Sector Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
        The requested route does not exist in this Technologia 2.0 timeline.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/"><Button>Return Home</Button></Link>
        <Link href="/events"><Button variant="outline">Browse Events</Button></Link>
      </div>
    </div>
  );
}
