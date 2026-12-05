import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#090909",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "TECHNOLOGIA 2.0 | Avengers: Doomsday Edition",
    template: "%s | TECHNOLOGIA 2.0",
  },
  description:
    "Official Fest Management & Operations Platform for Technologia 2.0 — organised by Computer Science, Information Technology, and Data Science departments (14–16 December 2026).",
  keywords: [
    "Technologia 2.0",
    "Technical Fest",
    "Computer Science",
    "Information Technology",
    "Data Science",
    "College Fest",
    "Avengers Doomsday",
  ],
  openGraph: {
    title: "TECHNOLOGIA 2.0 — Avengers: Doomsday Edition",
    description:
      "Eight flagship competitions across three days (14–16 Dec 2026). Register, track QR passes, view live schedules, and verify certificates.",
    type: "website",
    siteName: "TECHNOLOGIA 2.0",
  },
  twitter: {
    card: "summary_large_image",
    title: "TECHNOLOGIA 2.0 | Interdepartmental Technical Festival",
    description:
      "Organised by CS, IT & DS Departments. 14–16 December 2026.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="dark h-full antialiased"
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-[#090909] text-white selection:bg-[#C62828]/40 selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
