"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, Search, XCircle, Award } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

interface VerifiedCert {
  id: string;
  certificate_code: string;
  certificate_type: string;
  recipient_name: string;
  recipient_department: string;
  event_title: string;
  event_category: string;
  position_label: string | null;
  issued_at: string;
  verified_count: number;
}

export function VerifyCertificateClient() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") ?? "";
  const [code, setCode] = React.useState(initialCode);
  const [loading, setLoading] = React.useState(Boolean(initialCode));
  const [result, setResult] = React.useState<{
    valid: boolean;
    certificate?: VerifiedCert;
    error?: string;
  } | null>(null);

  const runVerify = React.useCallback(async (targetCode: string) => {
    if (!targetCode.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/certificates/verify?code=${encodeURIComponent(targetCode.trim())}`
      );
      const json = await res.json();
      setResult(json);
    } catch {
      setResult({ valid: false, error: "Unable to connect to verification registry." });
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!initialCode) return;
    let active = true;
    fetch(`/api/certificates/verify?code=${encodeURIComponent(initialCode.trim())}`)
      .then((res) => res.json())
      .then((json) => {
        if (active) setResult(json);
      })
      .catch(() => {
        if (active) setResult({ valid: false, error: "Unable to connect to verification registry." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialCode]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerify(code);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="rounded-2xl border border-[#303030] bg-[#151515] p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#C62828]/50 bg-[#C62828]/15 text-[#C62828]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Certificate Verification
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Enter the unique Certificate ID (e.g. CERT-T2-XXXXXXXX) or QR hash printed on any Technologia 2.0 credential.
          </p>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#71717A]" />
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter Certificate ID or QR Hash"
              className="pl-10 font-mono"
              required
            />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify"}
          </Button>
        </form>
      </div>

      {result &&
        (result.valid && result.certificate ? (
          <div className="rounded-2xl border border-emerald-600/60 bg-emerald-950/20 p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <Badge variant="success">
                <ShieldCheck className="h-3.5 w-3.5" /> Authentic Technologia 2.0 Certificate
              </Badge>
              <span className="font-mono text-xs text-zinc-400">
                Verified {result.certificate.verified_count}x
              </span>
            </div>

            <div className="flex items-start gap-4 pt-2">
              <Award className="h-9 w-9 text-emerald-400 shrink-0" />
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-white">
                  {result.certificate.recipient_name}
                </h2>
                <p className="text-sm text-zinc-300">
                  Department: {result.certificate.recipient_department.toUpperCase()}
                </p>
                <p className="text-sm text-[#A1A1AA]">
                  Event: <strong className="text-white">{result.certificate.event_title}</strong> (
                  {result.certificate.event_category})
                </p>
                {result.certificate.position_label && (
                  <p className="text-sm font-semibold text-emerald-300">
                    Award: {result.certificate.position_label}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-emerald-800/40 pt-4 text-xs text-zinc-300">
              <div>
                <span className="text-[#A1A1AA] block">Certificate ID</span>
                <span className="font-mono font-bold">{result.certificate.certificate_code}</span>
              </div>
              <div>
                <span className="text-[#A1A1AA] block">Issued On</span>
                <span>{new Date(result.certificate.issued_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#C62828]/60 bg-[#8B0000]/20 p-6 flex items-center gap-3 text-red-200">
            <XCircle className="h-6 w-6 text-red-400 shrink-0" />
            <div>
              <p className="font-bold">Verification Failed</p>
              <p className="text-sm text-red-200/80">{result.error || "Certificate not found."}</p>
            </div>
          </div>
        ))}
    </div>
  );
}
