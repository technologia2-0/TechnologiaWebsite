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
      <div className="rounded-2xl border border-[#26372C] bg-[#0A120D] p-6 sm:p-8 space-y-6 emerald-glow-border">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#00C853]/50 bg-[#008F52]/20 text-[#39FF88]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-metallic">
            Certificate Verification
          </h1>
          <p className="text-sm text-[#A3ADA5]">
            Enter the unique Certificate ID (e.g. CERT-T2-XXXXXXXX) or QR hash printed on any Technologia 2.0 credential.
          </p>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6E7A72]" />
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
          <div className="rounded-2xl border border-[#00C853]/60 bg-[#101B14] p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <Badge variant="success">
                <ShieldCheck className="h-3.5 w-3.5" /> Authentic Technologia 2.0 Certificate
              </Badge>
              <span className="font-mono text-xs text-[#AEB8B1]">
                Verified {result.certificate.verified_count}x
              </span>
            </div>

            <div className="flex items-start gap-4 pt-2">
              <Award className="h-9 w-9 text-[#39FF88] shrink-0" />
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-[#F5F7F5]">
                  {result.certificate.recipient_name}
                </h2>
                <p className="text-sm text-[#AEB8B1]">
                  Department: {result.certificate.recipient_department.toUpperCase()}
                </p>
                <p className="text-sm text-[#A3ADA5]">
                  Event: <strong className="text-[#F5F7F5]">{result.certificate.event_title}</strong> (
                  {result.certificate.event_category})
                </p>
                {result.certificate.position_label && (
                  <p className="text-sm font-semibold text-[#39FF88]">
                    Award: {result.certificate.position_label}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-[#26372C] pt-4 text-xs text-[#AEB8B1]">
              <div>
                <span className="text-[#A3ADA5] block">Certificate ID</span>
                <span className="font-mono font-bold text-[#F5F7F5]">{result.certificate.certificate_code}</span>
              </div>
              <div>
                <span className="text-[#A3ADA5] block">Issued On</span>
                <span>{new Date(result.certificate.issued_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-amber-500/60 bg-amber-950/30 p-6 flex items-center gap-3 text-amber-200">
            <XCircle className="h-6 w-6 text-amber-400 shrink-0" />
            <div>
              <p className="font-bold">Verification Failed</p>
              <p className="text-sm text-amber-200/80">{result.error || "Certificate not found."}</p>
            </div>
          </div>
        ))}
    </div>
  );
}
