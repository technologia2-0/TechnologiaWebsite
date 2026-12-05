import Link from "next/link";
import { Shield, Mail, Phone, MapPin } from "lucide-react";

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
    <footer className="mt-auto border-t border-[#303030] bg-[#090909]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C62828]/60 bg-[#C62828]/15 text-[#C62828]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-extrabold tracking-wider text-white">
                  TECHNOLOGIA <span className="text-[#C62828]">2.0</span>
                </h3>
                <p className="text-xs uppercase tracking-[0.2em] text-[#A1A1AA]">
                  Avengers: Doomsday Edition • 14–16 Dec 2026
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm text-[#A1A1AA] leading-relaxed">
              An interdepartmental technical festival organised by the Departments of Computer
              Science (CS), Information Technology (IT), and Data Science (DS).
            </p>
            <div className="flex flex-wrap gap-2">
              {["CS", "IT", "DS"].map((dept) => (
                <span
                  key={dept}
                  className="rounded-lg border border-[#303030] bg-[#151515] px-3 py-1 text-xs font-bold tracking-wider text-zinc-200"
                >
                  Dept. of {dept}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-white">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A1A1AA]">
              <li><Link href="/events" className="hover:text-white transition-colors">All 8 Events</Link></li>
              <li><Link href="/schedule" className="hover:text-white transition-colors">Fest Schedule</Link></li>
              <li><Link href="/announcements" className="hover:text-white transition-colors">Announcements</Link></li>
              <li><Link href="/results" className="hover:text-white transition-colors">Results & Winners</Link></li>
              <li><Link href="/leaderboard" className="hover:text-white transition-colors">PR Leaderboard</Link></li>
              <li><Link href="/verify-certificate" className="hover:text-white transition-colors">Verify Certificate</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-white">
              Connect & Helpdesk
            </h4>
            <ul className="space-y-3 text-sm text-[#A1A1AA]">
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#C62828] shrink-0 mt-0.5" />
                <span>{contactEmail}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#C62828] shrink-0 mt-0.5" />
                <span>{contactPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#C62828] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-[#C62828] hover:text-red-400"
                >
                  Open Participant Helpdesk →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#303030] pt-6 text-xs text-[#71717A]">
          <p>© 2026 Technologia 2.0 • Organised by CS, IT & DS Departments.</p>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-white">About</Link>
            <Link href="/committee" className="hover:text-white">Committee</Link>
            <Link href="/sponsors" className="hover:text-white">Sponsors</Link>
            <Link href="/login" className="hover:text-white">Portal Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
