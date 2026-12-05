"use client";

import * as React from "react";
import { Award, Plus, Sparkles, Upload } from "lucide-react";
import {
  createCertificateTemplateAction,
  issueSingleCertificateAction,
  bulkGenerateCertificatesAction,
} from "@/app/admin/certificates/actions";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ErrorBanner } from "@/components/ui/EmptyState";

interface CertRow {
  id: string;
  certificate_code: string | null;
  certificate_type: string;
  recipient_name: string | null;
  recipient_department: string | null;
  position_label: string | null;
  event_title: string;
  download_count: number;
  verified_count: number;
  created_at: string;
}

interface TemplateRow {
  id: string;
  name: string;
  certificate_type: string;
  title_text: string;
  background_url: string | null;
}

export function AdminCertificatesClient({
  events,
  students,
  templates,
  certificates,
}: {
  events: Array<{ id: string; title: string }>;
  students: Array<{ id: string; full_name: string; department_code: string }>;
  templates: TemplateRow[];
  certificates: CertRow[];
}) {
  const [bulkEventId, setBulkEventId] = React.useState(events[0]?.id ?? "");
  const [bulkMode, setBulkMode] = React.useState<"checked_in_participation" | "event_winners">(
    "checked_in_participation"
  );
  const [tplId, setTplId] = React.useState(templates[0]?.id ?? "");

  // Individual issuance
  const [userId, setUserId] = React.useState(students[0]?.id ?? "");
  const [eventId, setEventId] = React.useState(events[0]?.id ?? "");
  const [certType, setCertType] = React.useState<
    "participation" | "winner" | "special_recognition" | "coordinator"
  >("participation");
  const [positionLabel, setPositionLabel] = React.useState("");

  // Template creator
  const [tplName, setTplName] = React.useState("");
  const [tplType, setTplType] = React.useState<
    "participation" | "winner" | "special_recognition" | "coordinator"
  >("participation");
  const [tplTitle, setTplTitle] = React.useState("CERTIFICATE OF ACHIEVEMENT");
  const tplSub = "TECHNOLOGIA 2.0 • AVENGERS: DOOMSDAY";
  const [tplBody, setTplBody] = React.useState(
    "Presented to {{student_name}} ({{department}}) for {{achievement_text}} in {{event_name}}."
  );
  const [tplBg, setTplBg] = React.useState("");

  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleBulk = async () => {
    if (!bulkEventId) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    const res = await bulkGenerateCertificatesAction({
      eventId: bulkEventId,
      mode: bulkMode,
      templateId: tplId || null,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else setFeedback(`Bulk generation complete: ${res.issuedCount} new certificate(s) issued.`);
  };

  const handleSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFeedback(null);
    const res = await issueSingleCertificateAction({
      userId,
      eventId,
      certificateType: certType,
      templateId: tplId || null,
      positionLabel,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else {
      setFeedback(`Issued certificate ${res.certificateCode}.`);
      setPositionLabel("");
    }
  };

  const handleUploadBg = async (file: File | undefined) => {
    if (!file) return;
    const supabase = createClient();
    const path = `tpl-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { data, error: upErr } = await supabase.storage.from("certificates").upload(path, file);
    if (upErr) setError(upErr.message);
    else if (data) {
      const { data: pub } = supabase.storage.from("certificates").getPublicUrl(data.path);
      setTplBg(pub.publicUrl);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await createCertificateTemplateAction({
      name: tplName,
      certificate_type: tplType,
      title_text: tplTitle,
      subtitle_text: tplSub,
      body_template: tplBody,
      background_url: tplBg,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else {
      setFeedback("Certificate template saved.");
      setTplName("");
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#26372C] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Certificate Management
        </h1>
        <p className="text-sm text-[#A3ADA5]">
          Configure certificate templates, bulk-issue credentials, and monitor QR verification history.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}
      {feedback && (
        <div className="rounded-xl border border-emerald-600/50 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bulk Generator */}
        <div className="rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#00C853]" /> Bulk Certificate Generator
          </h2>
          <Select value={bulkEventId} onChange={(e) => setBulkEventId(e.target.value)}>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.title}</option>
            ))}
          </Select>
          <Select value={bulkMode} onChange={(e) => setBulkMode(e.target.value as typeof bulkMode)}>
            <option value="checked_in_participation">All Checked-In Participants</option>
            <option value="event_winners">Recorded Event Winners</option>
          </Select>
          <Select value={tplId} onChange={(e) => setTplId(e.target.value)}>
            <option value="">Default Template</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </Select>
          <Button type="button" onClick={handleBulk} disabled={busy} className="w-full">
            {busy ? "Generating..." : "Bulk Generate Certificates"}
          </Button>
        </div>

        {/* Single Certificate Issuer */}
        <form onSubmit={handleSingle} className="rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="h-4 w-4 text-[#00C853]" /> Issue Individual Certificate
          </h2>
          <Select value={userId} onChange={(e) => setUserId(e.target.value)}>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.full_name} ({s.department_code})</option>
            ))}
          </Select>
          <Select value={eventId} onChange={(e) => setEventId(e.target.value)}>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.title}</option>
            ))}
          </Select>
          <Select value={certType} onChange={(e) => setCertType(e.target.value as typeof certType)}>
            <option value="participation">Participation</option>
            <option value="winner">Winner</option>
            <option value="special_recognition">Special Recognition</option>
            <option value="coordinator">Coordinator</option>
          </Select>
          <Input
            value={positionLabel}
            onChange={(e) => setPositionLabel(e.target.value)}
            placeholder="Award label (e.g. 1st Place / Best Prompt)"
          />
          <Button type="submit" disabled={busy} className="w-full">
            <Plus className="h-4 w-4" /> Issue Certificate
          </Button>
        </form>

        {/* Template Builder */}
        <form onSubmit={handleCreateTemplate} className="rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-3">
          <h2 className="text-base font-bold text-white">Create Template</h2>
          <Input required placeholder="Template Name" value={tplName} onChange={(e) => setTplName(e.target.value)} />
          <Select value={tplType} onChange={(e) => setTplType(e.target.value as typeof tplType)}>
            <option value="participation">Participation</option>
            <option value="winner">Winner</option>
            <option value="special_recognition">Special Recognition</option>
          </Select>
          <Input placeholder="Title Heading" value={tplTitle} onChange={(e) => setTplTitle(e.target.value)} />
          <Textarea rows={2} value={tplBody} onChange={(e) => setTplBody(e.target.value)} />
          <div className="flex gap-2">
            <Input placeholder="Background URL" value={tplBg} onChange={(e) => setTplBg(e.target.value)} />
            <label className="inline-flex items-center gap-1 rounded-xl border border-[#26372C] bg-[#0A120D] px-3 text-xs cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadBg(e.target.files?.[0])} />
            </label>
          </div>
          <Button type="submit" variant="outline" disabled={busy} className="w-full">
            Save Template
          </Button>
        </form>
      </div>

      {/* Issued Certificates Registry */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-white">Issued Certificates ({certificates.length})</h2>
        <div className="overflow-x-auto rounded-2xl border border-[#26372C] bg-[#101B14]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#26372C] bg-[#0A120D] text-[11px] uppercase text-[#A3ADA5]">
              <tr>
                <th className="px-4 py-3">Certificate ID</th>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Downloads</th>
                <th className="px-4 py-3">Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26372C]">
              {certificates.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-mono font-bold text-white">{c.certificate_code}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-white">{c.recipient_name}</span>
                    <span className="block text-[#A3ADA5]">{c.recipient_department}</span>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{c.event_title}</td>
                  <td className="px-4 py-3">
                    <Badge variant={c.certificate_type === "winner" ? "emerald" : "outline"} className="capitalize">
                      {c.certificate_type.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-mono text-zinc-300">{c.download_count}</td>
                  <td className="px-4 py-3 font-mono text-zinc-300">{c.verified_count}x</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
