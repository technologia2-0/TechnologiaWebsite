"use client";

import * as React from "react";
import { QrCode, Camera, CameraOff, CheckCircle2, AlertTriangle, XCircle, Search } from "lucide-react";
import {
  processQrCheckInAction,
  manualAttendanceOverrideAction,
} from "@/app/admin/attendance/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

interface AttendanceRow {
  id: string;
  registration_code: string | null;
  status: string;
  checked_in: boolean;
  checked_in_at: string | null;
  event_id: string;
  event_title: string;
  student_name: string;
  student_dept: string;
}

export function AdminAttendanceClient({
  events,
  registrations,
  canOverride,
}: {
  events: Array<{ id: string; title: string }>;
  registrations: AttendanceRow[];
  canOverride: boolean;
}) {
  const [selectedEventId, setSelectedEventId] = React.useState<string>("");
  const [manualCode, setManualCode] = React.useState("");
  const [scannerActive, setScannerActive] = React.useState(false);
  const [scanResult, setScanResult] = React.useState<{
    status: string;
    message: string;
  } | null>(null);
  const [search, setSearch] = React.useState("");

  // Manual override modal
  const [overrideTarget, setOverrideTarget] = React.useState<AttendanceRow | null>(null);
  const [overrideReason, setOverrideReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const scannerRef = React.useRef<{ stop: () => Promise<void> } | null>(null);

  const handleVerifyCode = React.useCallback(
    async (raw: string) => {
      const res = await processQrCheckInAction({
        rawInput: raw,
        selectedEventId: selectedEventId || undefined,
      });
      setScanResult(res);
    },
    [selectedEventId]
  );

  React.useEffect(() => {
    if (!scannerActive) {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
      return;
    }

    let cancelled = false;
    import("html5-qrcode").then(({ Html5Qrcode }) => {
      if (cancelled) return;
      const qr = new Html5Qrcode("qr-reader-region");
      scannerRef.current = qr;
      qr.start(
        { facingMode: "environment" },
        { fps: 8, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          handleVerifyCode(decodedText);
        },
        () => {}
      ).catch((err) => {
        setScanResult({
          status: "invalid",
          message: `Camera unavailable (${err?.message || "permission denied"}). Use manual Registration ID check-in below.`,
        });
        setScannerActive(false);
      });
    });

    return () => {
      cancelled = true;
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [scannerActive, handleVerifyCode]);

  const filteredRegs = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((r) => {
      const matchEvent = !selectedEventId || r.event_id === selectedEventId;
      const matchQ =
        !q ||
        r.student_name.toLowerCase().includes(q) ||
        (r.registration_code ?? "").toLowerCase().includes(q) ||
        r.event_title.toLowerCase().includes(q);
      return matchEvent && matchQ;
    });
  }, [registrations, selectedEventId, search]);

  const checkedInCount = filteredRegs.filter((r) => r.checked_in).length;
  const totalCount = filteredRegs.length;
  const pct = totalCount > 0 ? Math.round((checkedInCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="border-b border-[#26372C] pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            QR Attendance Command
          </h1>
          <p className="text-sm text-[#A3ADA5]">
            Mobile-friendly QR check-in scanner with duplicate detection and audited manual corrections.
          </p>
        </div>
        <div className="rounded-xl border border-[#00C853]/40 bg-[#101B14] px-4 py-2 text-xs">
          Checked In: <strong className="font-mono text-white">{checkedInCount} / {totalCount}</strong> ({pct}%)
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scanner Panel */}
        <div className="lg:col-span-5 rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <QrCode className="h-5 w-5 text-[#00C853]" /> Scanner Terminal
          </h2>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#A3ADA5]">Scope to Event (Optional)</label>
            <Select value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)}>
              <option value="">Any Event Pass</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </Select>
          </div>

          <Button
            type="button"
            variant={scannerActive ? "danger" : "default"}
            className="w-full"
            onClick={() => setScannerActive((v) => !v)}
          >
            {scannerActive ? (
              <>
                <CameraOff className="h-4 w-4" /> Stop Camera Scanner
              </>
            ) : (
              <>
                <Camera className="h-4 w-4" /> Launch QR Camera Scanner
              </>
            )}
          </Button>

          <div
            id="qr-reader-region"
            className={`overflow-hidden rounded-xl border border-[#26372C] bg-[#050806] ${
              scannerActive ? "min-h-[260px]" : "hidden"
            }`}
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyCode(manualCode);
            }}
            className="flex gap-2 pt-2 border-t border-[#26372C]"
          >
            <Input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Or enter Registration ID (e.g. T26-...)"
              className="font-mono"
            />
            <Button type="submit" variant="outline">
              Check In
            </Button>
          </form>

          {scanResult && (
            <div
              className={`rounded-xl border p-4 flex items-start gap-3 text-xs ${
                scanResult.status === "success"
                  ? "border-emerald-600/60 bg-emerald-950/30 text-emerald-200"
                  : scanResult.status === "duplicate"
                  ? "border-amber-600/60 bg-amber-950/30 text-amber-200"
                  : "border-[#00C853]/60 bg-[#008F52]/25 text-amber-200"
              }`}
            >
              {scanResult.status === "success" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
              ) : scanResult.status === "duplicate" ? (
                <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
              ) : (
                <XCircle className="h-5 w-5 text-amber-400 shrink-0" />
              )}
              <span className="font-semibold">{scanResult.message}</span>
            </div>
          )}
        </div>

        {/* Participant Attendance Roster */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6E7A72]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search participant or registration code..."
              className="pl-10"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#26372C] bg-[#101B14]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#26372C] bg-[#0A120D] text-[11px] uppercase text-[#A3ADA5]">
                <tr>
                  <th className="px-4 py-3">Reg Code</th>
                  <th className="px-4 py-3">Participant</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Attendance</th>
                  {canOverride && <th className="px-4 py-3 text-right">Manual</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26372C]">
                {filteredRegs.slice(0, 60).map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-mono text-white">{r.registration_code}</td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-white">{r.student_name}</span>
                      <span className="block text-[#A3ADA5]">{r.student_dept}</span>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{r.event_title}</td>
                    <td className="px-4 py-3">
                      {r.checked_in ? (
                        <Badge variant="success">
                          Present {r.checked_in_at ? `• ${new Date(r.checked_in_at).toLocaleTimeString()}` : ""}
                        </Badge>
                      ) : (
                        <Badge variant="outline">Absent</Badge>
                      )}
                    </td>
                    {canOverride && (
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setOverrideTarget(r);
                            setOverrideReason("");
                          }}
                        >
                          {r.checked_in ? "Revoke" : "Mark Present"}
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={!!overrideTarget}
        onClose={() => setOverrideTarget(null)}
        title="Manual Attendance Override"
        subtitle="Requires a reason recorded in the immutable audit log."
        maxWidthClass="max-w-md"
      >
        {overrideTarget && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              await manualAttendanceOverrideAction({
                registrationId: overrideTarget.id,
                markPresent: !overrideTarget.checked_in,
                reason: overrideReason,
              });
              setBusy(false);
              setOverrideTarget(null);
            }}
            className="space-y-4"
          >
            <p className="text-sm text-zinc-200">
              {overrideTarget.checked_in ? "Revoke attendance for" : "Manually mark present:"}{" "}
              <strong>{overrideTarget.student_name}</strong> ({overrideTarget.registration_code})
            </p>
            <Input
              required
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder="Audit reason (e.g. Damaged QR / Verified physical ID)"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOverrideTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Saving..." : "Confirm Override"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
