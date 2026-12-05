import Link from "next/link";
import { Mail, Phone, MapPin, Globe } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CORE_EIGHT_EVENTS_SEED } from "@/lib/constants";

interface FooterProps {
  contactEmail?: string | null;
  contactPhone?: string | null;
  address?: string | null;
}

export function Footer({
  contactEmail = "technologia@college.edu",
  contactPhone = "+91 98765 43210",
  address = "Main Campus • CS, IT & DS Departments",
}: FooterProps) {
  return (
    <footer className="relative z-10 mt-auto border-t border-[#26372C] bg-gradient-to-b from-[#0A120D] to-[#050806]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Official Brand */}
          <div className="space-y-4 lg:col-span-4">
            <BrandLogo size="md" />
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
              Avengers: Doomsday Edition • 14–16 Dec 2026
            </p>
            <p className="max-w-sm text-sm text-[#A3ADA5] leading-relaxed">
              The flagship interdepartmental technical festival organised collaboratively by Computer
              Science (CS), Information Technology (IT), and Data Science (DS).
            </p>
            <div className="flex flex-wrap gap-2">
              {["CS", "IT", "DS"].map((dept) => (
                <span
                  key={dept}
                  className="rounded-lg border border-[#26372C] bg-[#101B14] px-3 py-1 text-xs font-bold tracking-wider text-[#AEB8B1]"
                >
                  Dept. of {dept}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#F5F7F5]">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A3ADA5]">
              <li><Link href="/about" className="hover:text-[#39FF88] transition-colors">About Fest</Link></li>
              <li><Link href="/schedule" className="hover:text-[#39FF88] transition-colors">Schedule</Link></li>
              <li><Link href="/departments" className="hover:text-[#39FF88] transition-colors">Departments</Link></li>
              <li><Link href="/announcements" className="hover:text-[#39FF88] transition-colors">Announcements</Link></li>
              <li><Link href="/results" className="hover:text-[#39FF88] transition-colors">Results</Link></li>
              <li><Link href="/leaderboard" className="hover:text-[#39FF88] transition-colors">PR Leaderboard</Link></li>
              <li><Link href="/verify-certificate" className="hover:text-[#39FF88] transition-colors">Verify Certificate</Link></li>
            </ul>
          </div>

          {/* Eight Flagship Events */}
          <div className="lg:col-span-3">
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#F5F7F5]">
              Eight Arenas
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 text-sm text-[#A3ADA5]">
              {CORE_EIGHT_EVENTS_SEED.map((ev) => (
                <li key={ev.slug}>
                  <Link href={`/events/${ev.slug}`} className="hover:text-[#39FF88] transition-colors">
                    {ev.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect & Helpdesk */}
          <div className="lg:col-span-3">
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#F5F7F5]">
              Connect & Helpdesk
            </h4>
            <ul className="space-y-3 text-sm text-[#A3ADA5]">
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#00C853] shrink-0 mt-0.5" />
                <span>{contactEmail}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#00C853] shrink-0 mt-0.5" />
                <span>{contactPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#00C853] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="pt-2 flex items-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#39FF88] hover:underline"
                >
                  Open Helpdesk →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#26372C] pt-6 text-xs text-[#A3ADA5]">
          <p>© 2026 Technologia 2.0 • Organised by Computer Science, IT & Data Science Departments.</p>
          <div className="flex items-center gap-4">
            <Link href="/committee" className="hover:text-[#F5F7F5]">Committee</Link>
            <Link href="/sponsors" className="hover:text-[#F5F7F5]">Sponsors</Link>
            <Link href="/gallery" className="hover:text-[#F5F7F5]">Gallery</Link>
            <Link href="/login" className="inline-flex items-center gap-1 hover:text-[#39FF88]">
              <Globe className="h-3.5 w-3.5" /> Portal Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
