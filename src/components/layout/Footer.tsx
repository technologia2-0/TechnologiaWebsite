import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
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
    <footer className="relative z-10 mt-auto border-t border-[#23272B] bg-[#0A0B0D]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="space-y-4 lg:col-span-4">
            <BrandLogo size="md" />
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#9BA3AB]">
              December 14–16, 2026 • Avengers: Doomsday
            </p>
            <p className="max-w-sm text-sm text-[#9BA3AB] leading-relaxed">
              The annual interdepartmental technical festival organised jointly by Computer Science,
              Information Technology, and Data Science.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {["CS", "IT", "DS"].map((dept) => (
                <span
                  key={dept}
                  className="rounded border border-[#23272B] bg-[#131619] px-2.5 py-1 text-xs font-medium text-[#B8C0C8]"
                >
                  Dept. of {dept}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F6F7]">
              Festival
            </h4>
            <ul className="space-y-2.5 text-sm text-[#9BA3AB]">
              <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
              <li><Link href="/schedule" className="hover:text-white transition-colors">Schedule</Link></li>
              <li><Link href="/departments" className="hover:text-white transition-colors">Departments</Link></li>
              <li><Link href="/announcements" className="hover:text-white transition-colors">Announcements</Link></li>
              <li><Link href="/results" className="hover:text-white transition-colors">Results</Link></li>
              <li><Link href="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link></li>
              <li><Link href="/verify-certificate" className="hover:text-white transition-colors">Verify Certificate</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F6F7]">
              Competitions
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 text-sm text-[#9BA3AB]">
              {CORE_EIGHT_EVENTS_SEED.map((ev) => (
                <li key={ev.slug}>
                  <Link href={`/events/${ev.slug}`} className="hover:text-white transition-colors">
                    {ev.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F6F7]">
              Contact & Support
            </h4>
            <ul className="space-y-3 text-sm text-[#9BA3AB]">
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#9BA3AB] shrink-0 mt-0.5" />
                <span>{contactEmail}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#9BA3AB] shrink-0 mt-0.5" />
                <span>{contactPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#9BA3AB] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center text-xs font-semibold text-[#00A859] hover:text-emerald-400"
                >
                  Open Participant Helpdesk →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#23272B] pt-6 text-xs text-[#687078]">
          <p>© 2026 Technologia 2.0 • Organised by CS, IT & DS Departments.</p>
          <div className="flex items-center gap-4">
            <Link href="/committee" className="hover:text-[#F5F6F7]">Committee</Link>
            <Link href="/sponsors" className="hover:text-[#F5F6F7]">Sponsors</Link>
            <Link href="/gallery" className="hover:text-[#F5F6F7]">Gallery</Link>
            <Link href="/login" className="hover:text-[#F5F6F7]">Portal Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
