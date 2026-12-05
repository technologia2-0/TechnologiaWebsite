"use client";

import * as React from "react";
import { Award, Download, ShieldCheck } from "lucide-react";
import { QrCodeDisplay } from "@/components/ui/QrCodeDisplay";
import { Button } from "@/components/ui/Button";
import { jsPDF } from "jspdf";

interface CertificateCardProps {
  certificateId: string;
  certificateCode: string;
  qrHash: string;
  studentName: string;
  department: string;
  eventTitle: string;
  certificateType: string;
  positionLabel?: string | null;
  issuedAt: string;
  backgroundUrl?: string | null;
  onDownloadTracked?: (certificateId: string) => void;
}

export function CertificateCard({
  certificateId,
  certificateCode,
  qrHash,
  studentName,
  department,
  eventTitle,
  certificateType,
  positionLabel,
  issuedAt,
  backgroundUrl,
  onDownloadTracked,
}: CertificateCardProps) {
  const verifyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/verify-certificate?code=${encodeURIComponent(certificateCode)}`
      : `https://technologia.edu/verify-certificate?code=${encodeURIComponent(certificateCode)}`;

  const handleDownloadPdf = async () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();

    // Dark Emerald Doomsday certificate backdrop
    doc.setFillColor(5, 8, 6);
    doc.rect(0, 0, w, h, "F");

    // Outer emerald & metallic silver border
    doc.setDrawColor(0, 200, 83);
    doc.setLineWidth(1.8);
    doc.rect(10, 10, w - 20, h - 20);
    doc.setDrawColor(174, 184, 177);
    doc.setLineWidth(0.4);
    doc.rect(14, 14, w - 28, h - 28);

    // Header
    doc.setTextColor(0, 200, 83);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("TECHNOLOGIA 2.0  •  AVENGERS: DOOMSDAY EDITION", w / 2, 32, { align: "center" });

    doc.setTextColor(245, 247, 245);
    doc.setFontSize(30);
    const title =
      certificateType === "winner"
        ? "CERTIFICATE OF EXCELLENCE"
        : certificateType === "special_recognition"
        ? "SPECIAL RECOGNITION AWARD"
        : "CERTIFICATE OF PARTICIPATION";
    doc.text(title, w / 2, 50, { align: "center" });

    doc.setTextColor(163, 173, 165);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text("THIS CREDENTIAL IS PROUDLY CONFERRED UPON", w / 2, 68, { align: "center" });

    doc.setTextColor(245, 247, 245);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(26);
    doc.text(studentName.toUpperCase(), w / 2, 84, { align: "center" });

    doc.setTextColor(174, 184, 177);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(13);
    const line1 = `Department of ${department.toUpperCase()}`;
    const achievement = positionLabel
      ? `for securing ${positionLabel} in ${eventTitle}`
      : `for active participation in ${eventTitle}`;
    doc.text(line1, w / 2, 95, { align: "center" });
    doc.text(achievement, w / 2, 106, { align: "center" });
    doc.text("Organised by CS, IT & DS Departments  |  14–16 December 2026", w / 2, 117, {
      align: "center",
    });

    // Signatures
    doc.setDrawColor(174, 184, 177);
    doc.line(35, 160, 95, 160);
    doc.line(w - 95, 160, w - 35, 160);
    doc.setFontSize(10);
    doc.setTextColor(245, 247, 245);
    doc.text("Chairperson, Technologia 2.0", 65, 167, { align: "center" });
    doc.text("Faculty Convener (CS • IT • DS)", w - 65, 167, { align: "center" });

    // Footer verification metadata
    doc.setFontSize(9);
    doc.setTextColor(163, 173, 165);
    doc.text(`Certificate ID: ${certificateCode}   |   Hash: ${qrHash.slice(0, 16)}`, w / 2, 185, {
      align: "center",
    });
    doc.text(`Issued: ${new Date(issuedAt).toLocaleDateString()}   |   Verify at /verify-certificate`, w / 2, 191, {
      align: "center",
    });

    doc.save(`${certificateCode}-${studentName.replace(/\s+/g, "_")}.pdf`);

    try {
      await fetch("/api/certificates/track-download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certificateId }),
      });
      onDownloadTracked?.(certificateId);
    } catch {
      // non-blocking
    }
  };

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-[#00C853]/40 bg-[#0A120D] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
      style={
        backgroundUrl
          ? {
              backgroundImage: `linear-gradient(rgba(5,8,6,0.88), rgba(5,8,6,0.92)), url(${backgroundUrl})`,
              backgroundSize: "cover",
            }
          : undefined
      }
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#39FF88]">
            <Award className="h-4 w-4 text-[#00C853]" />
            <span>
              {certificateType === "winner"
                ? "Victor Citation"
                : certificateType === "special_recognition"
                ? "Special Recognition"
                : "Participation Credential"}
            </span>
          </div>
          <h3 className="text-2xl font-extrabold tracking-tight text-[#F5F7F5]">{eventTitle}</h3>
          <p className="text-sm text-[#A3ADA5]">
            Awarded to <span className="font-semibold text-[#F5F7F5]">{studentName}</span> ({department.toUpperCase()})
            {positionLabel ? ` • ${positionLabel}` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#A3ADA5]">
            <span className="inline-flex items-center gap-1 font-mono text-[#AEB8B1]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00C853]" />
              {certificateCode}
            </span>
            <span>Issued {new Date(issuedAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <QrCodeDisplay value={verifyUrl} size={92} />
          <Button type="button" onClick={handleDownloadPdf} className="w-full sm:w-auto">
            <Download className="h-4 w-4" /> Download PDF
          </Button>
        </div>
      </div>
    </div>
  );
}
