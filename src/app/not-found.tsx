import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050806] px-4 text-center doomsday-atmosphere">
      <BrandLogo size="md" className="mb-6" />
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">ERROR 404</p>
      <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-4xl font-black text-metallic">
        Timeline Sector Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#A3ADA5]">
        The requested route does not exist in this Technologia 2.0 dimension.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/"><Button>Return Home</Button></Link>
        <Link href="/events"><Button variant="outline">Browse Events</Button></Link>
      </div>
    </div>
  );
}
