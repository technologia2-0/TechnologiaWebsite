"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Trash2,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  Ticket,
  Upload,
} from "lucide-react";
import type {
  EventRecord,
  EventRegistrationField,
  RegistrationRecord,
} from "@/types/database";
import {
  submitEventRegistrationAction,
  cancelRegistrationAction,
  type TeamMemberInput,
} from "@/app/dashboard/registrations/actions";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { QrCodeDisplay } from "@/components/ui/QrCodeDisplay";
import { EmptyState, ErrorBanner } from "@/components/ui/EmptyState";

interface RegistrationsClientProps {
  events: EventRecord[];
  fieldsByEvent: Record<string, EventRegistrationField[]>;
  registrations: RegistrationRecord[];
}

export function RegistrationsClient({
  events,
  fieldsByEvent,
  registrations,
}: RegistrationsClientProps) {
  const searchParams = useSearchParams();
  const deepSlug = searchParams.get("event");

  const initialSelected = React.useMemo(
    () => (deepSlug ? events.find((e) => e.slug === deepSlug) ?? null : null),
    [deepSlug, events]
  );

  const [selectedEvent, setSelectedEvent] = React.useState<EventRecord | null>(initialSelected);

  const [mode, setMode] = React.useState<"individual" | "team">(() =>
    initialSelected?.registration_type === "team" ? "team" : "individual"
  );
  const [teamName, setTeamName] = React.useState("");
  const [projectTitle, setProjectTitle] = React.useState("");
  const [problemStatement, setProblemStatement] = React.useState("");
  const [proposedSolution, setProposedSolution] = React.useState("");
  const [submissionUrl, setSubmissionUrl] = React.useState("");
  const [submissionNotes, setSubmissionNotes] = React.useState("");
  const [members, setMembers] = React.useState<TeamMemberInput[]>(() => {
    if (initialSelected?.registration_type === "team") {
      const count = Math.max(1, (initialSelected.min_team_size || 2) - 1);
      return Array.from({ length: count }).map(() => ({
        member_name: "",
        member_email: "",
        member_phone: "",
        department: "CS",
        roll_number: "",
      }));
    }
    return [];
  });
  const [answers, setAnswers] = React.useState<Record<string, { text: string; fileUrl?: string }>>({});
  const [uploadingKey, setUploadingKey] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = React.useState<string | null>(null);
  const [cancelling, setCancelling] = React.useState(false);

  const registeredEventIds = React.useMemo(
    () => new Set(registrations.filter((r) => r.status !== "cancelled").map((r) => r.event_id)),
    [registrations]
  );

  const openModalForEvent = (ev: EventRecord) => {
    setSelectedEvent(ev);
    setError(null);
    setSuccessMsg(null);
    const defaultMode = ev.registration_type === "team" ? "team" : "individual";
    setMode(defaultMode);
    setTeamName("");
    setProjectTitle("");
    setProblemStatement("");
    setProposedSolution("");
    setSubmissionUrl("");
    setSubmissionNotes("");
    setAnswers({});
    const initialMembersCount = defaultMode === "team" ? Math.max(0, (ev.min_team_size || 2) - 1) : 0;
    setMembers(
      Array.from({ length: initialMembersCount }).map(() => ({
        member_name: "",
        member_email: "",
        member_phone: "",
        department: "CS",
        roll_number: "",
      }))
    );
  };

  const handleFileUpload = async (fieldKey: string, file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be 10 MB or smaller.");
      return;
    }
    setUploadingKey(fieldKey);
    setError(null);
    try {
      const supabase = createClient();
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { data, error: upErr } = await supabase.storage
        .from("submissions")
        .upload(safeName, file, { upsert: false });

      if (upErr) {
        setError(`Upload failed: ${upErr.message}`);
      } else if (data) {
        const { data: pub } = supabase.storage.from("submissions").getPublicUrl(data.path);
        setAnswers((prev) => ({
          ...prev,
          [fieldKey]: { text: file.name, fileUrl: pub.publicUrl },
        }));
      }
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setSubmitting(true);
    setError(null);

    const customFields = fieldsByEvent[selectedEvent.id] ?? [];
    const formattedAnswers = customFields.map((f) => ({
      field_id: f.id,
      field_key: f.field_key,
      field_label: f.label,
      answer_text: answers[f.field_key]?.text ?? "",
      file_url: answers[f.field_key]?.fileUrl ?? null,
    }));

    const res = await submitEventRegistrationAction({
      eventId: selectedEvent.id,
      mode,
      teamName,
      projectTitle,
      problemStatement,
      proposedSolution,
      submissionUrl,
      submissionNotes,
      members,
      answers: formattedAnswers,
    });

    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setSuccessMsg(
      `Registration confirmed! ID: ${res.registrationCode}${
        res.teamCode ? ` • Team Code: ${res.teamCode}` : ""
      }`
    );
    setTimeout(() => {
      setSelectedEvent(null);
    }, 1200);
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    await cancelRegistrationAction(cancelTarget);
    setCancelling(false);
    setCancelTarget(null);
  };

  const activeRegs = registrations.filter((r) => r.status !== "cancelled");
  const pastRegs = registrations.filter((r) => r.status === "cancelled");
  const currentFields = selectedEvent ? fieldsByEvent[selectedEvent.id] ?? [] : [];

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#26372C] pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Registrations & QR Passes
          </h1>
          <p className="text-sm text-[#A3ADA5]">
            Manage your Technologia 2.0 registrations, team rosters, and check-in QR codes.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-600/60 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Active Registrations */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Ticket className="h-5 w-5 text-[#00C853]" /> Active Passes ({activeRegs.length})
        </h2>
        {activeRegs.length === 0 ? (
          <EmptyState
            title="No Active Registrations"
            description="Select any open event below to register individually or as a team."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {activeRegs.map((reg) => {
              const ev = reg.event;
              const qrPayload = JSON.stringify({
                registrationId: reg.id,
                registrationCode: reg.registration_code,
                qrToken: reg.qr_token,
                eventId: reg.event_id,
              });
              return (
                <div
                  key={reg.id}
                  className="rounded-2xl border border-[#26372C] bg-[#101B14] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            reg.status === "approved"
                              ? "success"
                              : reg.status === "rejected"
                              ? "danger"
                              : "warning"
                          }
                          className="capitalize"
                        >
                          {reg.status}
                        </Badge>
                        {reg.checked_in && <Badge variant="emerald">Checked In</Badge>}
                        <span className="font-mono text-xs text-zinc-300">
                          {reg.registration_code}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-white">{ev?.title || "Event"}</h3>
                      <p className="text-xs text-[#A3ADA5] flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#00C853]" />
                        {ev?.date || "14–16 Dec 2026"} {ev?.time ? `• ${ev.time}` : ""}
                      </p>
                      <p className="text-xs text-[#A3ADA5] flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-[#00C853]" />
                        {ev?.venue || "Main Campus"}
                      </p>

                      {reg.team && (
                        <div className="mt-2 rounded-xl border border-[#26372C] bg-[#0A120D] p-3 text-xs space-y-1">
                          <p className="font-bold text-white">
                            Team: {reg.team.name} ({reg.team.team_code})
                          </p>
                          {reg.team.team_members && reg.team.team_members.length > 0 && (
                            <p className="text-[#A3ADA5]">
                              Members: {reg.team.team_members.map((m) => m.member_name).join(", ")}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 flex flex-col items-center">
                      <QrCodeDisplay value={qrPayload} size={110} label={reg.registration_code ?? undefined} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#26372C] pt-3">
                    <span className="text-xs text-[#6E7A72]">
                      Registered {new Date(reg.created_at).toLocaleDateString()}
                    </span>
                    {!reg.checked_in && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-amber-400 hover:text-amber-200"
                        onClick={() => setCancelTarget(reg.id)}
                      >
                        Cancel Registration
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Available Events to Register */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">Available Competitions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => {
            const already = registeredEventIds.has(ev.id);
            const open = ev.is_registration_open && ev.status === "registration_open";
            return (
              <div
                key={ev.id}
                className="rounded-2xl border border-[#26372C] bg-[#0A120D] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#00C853]">
                      {ev.category || ev.event_type}
                    </span>
                    <Badge variant={open ? "success" : "outline"}>
                      {open ? "Open" : ev.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-white">{ev.title}</h3>
                  <p className="mt-1.5 text-xs text-[#A3ADA5] line-clamp-2">{ev.description}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[#00C853]" />
                      {ev.registration_type === "individual"
                        ? "Solo"
                        : ev.registration_type === "team"
                        ? `Team (${ev.min_team_size}-${ev.max_team_size})`
                        : "Solo / Team"}
                    </span>
                    <span>• {ev.venue || "Main Campus"}</span>
                  </div>
                </div>

                {already ? (
                  <Button variant="secondary" disabled className="w-full">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Already Registered
                  </Button>
                ) : (
                  <Button
                    disabled={!open || ev.id.startsWith("seed-")}
                    onClick={() => openModalForEvent(ev)}
                    className="w-full"
                  >
                    {ev.id.startsWith("seed-")
                      ? "Run DB Migration to Register"
                      : open
                      ? "Register Now"
                      : "Registration Closed"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {pastRegs.length > 0 && (
        <section className="space-y-3 pt-4 border-t border-[#26372C]">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#A3ADA5]">
            Cancelled History ({pastRegs.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pastRegs.map((r) => (
              <div key={r.id} className="rounded-xl border border-[#26372C] bg-[#0A120D] px-4 py-3 flex items-center justify-between text-xs text-[#A3ADA5]">
                <span>{r.event?.title} ({r.registration_code})</span>
                <Badge variant="outline">Cancelled</Badge>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Registration Modal */}
      <Modal
        open={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent ? `Register: ${selectedEvent.title}` : "Register"}
        subtitle={selectedEvent?.category || undefined}
      >
        {selectedEvent && (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <ErrorBanner message={error} />}

            {selectedEvent.registration_type === "both" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                  Participation Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(["individual", "team"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMode(m);
                        if (m === "team" && members.length === 0) {
                          setMembers([
                            {
                              member_name: "",
                              member_email: "",
                              member_phone: "",
                              department: "CS",
                              roll_number: "",
                            },
                          ]);
                        }
                      }}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-semibold capitalize cursor-pointer ${
                        mode === m
                          ? "border-[#00C853] bg-[#00C853]/20 text-white"
                          : "border-[#26372C] bg-[#101B14] text-[#A3ADA5]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === "team" && (
              <div className="space-y-4 rounded-xl border border-[#26372C] bg-[#101B14] p-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                    Team Name *
                  </label>
                  <Input
                    required
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Stark Protocols"
                  />
                </div>

                {selectedEvent.slug === "the-vision-project" && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                        Startup / Project Title *
                      </label>
                      <Input
                        required
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        placeholder="Project title"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                        Problem Statement *
                      </label>
                      <Textarea
                        required
                        value={problemStatement}
                        onChange={(e) => setProblemStatement(e.target.value)}
                        placeholder="What problem are you solving?"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                        Proposed Solution *
                      </label>
                      <Textarea
                        required
                        value={proposedSolution}
                        onChange={(e) => setProposedSolution(e.target.value)}
                        placeholder="Summarize your technical or startup solution"
                      />
                    </div>
                  </>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                      Team Members (You are Team Leader • Max {selectedEvent.max_team_size} total)
                    </span>
                    {1 + members.length < selectedEvent.max_team_size && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setMembers((prev) => [
                            ...prev,
                            {
                              member_name: "",
                              member_email: "",
                              member_phone: "",
                              department: "CS",
                              roll_number: "",
                            },
                          ])
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Member
                      </Button>
                    )}
                  </div>

                  {members.map((m, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-[#26372C] bg-[#0A120D] p-3"
                    >
                      <Input
                        placeholder={`Member ${idx + 2} Name *`}
                        value={m.member_name}
                        required
                        onChange={(e) => {
                          const next = [...members];
                          next[idx].member_name = e.target.value;
                          setMembers(next);
                        }}
                      />
                      <Input
                        placeholder="Email"
                        type="email"
                        value={m.member_email}
                        onChange={(e) => {
                          const next = [...members];
                          next[idx].member_email = e.target.value;
                          setMembers(next);
                        }}
                      />
                      <Input
                        placeholder="Department (e.g. IT)"
                        value={m.department}
                        onChange={(e) => {
                          const next = [...members];
                          next[idx].department = e.target.value;
                          setMembers(next);
                        }}
                      />
                      <div className="flex gap-2">
                        <Input
                          placeholder="Roll / ID"
                          value={m.roll_number}
                          onChange={(e) => {
                            const next = [...members];
                            next[idx].roll_number = e.target.value;
                            setMembers(next);
                          }}
                        />
                        {1 + members.length > (selectedEvent.min_team_size || 1) && (
                          <button
                            type="button"
                            onClick={() => setMembers((prev) => prev.filter((_, i) => i !== idx))}
                            className="rounded-lg border border-[#26372C] px-2.5 text-amber-400 hover:border-amber-500"
                            aria-label="Remove member"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Event-specific Submission link/notes for creative/AI/pitch events */}
            {["infinity-imagination", "reality-glitch", "the-vision-project"].includes(
              selectedEvent.slug
            ) && (
              <div className="space-y-3 rounded-xl border border-[#26372C] bg-[#101B14] p-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                    Submission / Portfolio / Deck Link (Optional)
                  </label>
                  <Input
                    type="url"
                    value={submissionUrl}
                    onChange={(e) => setSubmissionUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                    Prompt / Creative Notes (Optional)
                  </label>
                  <Textarea
                    value={submissionNotes}
                    onChange={(e) => setSubmissionNotes(e.target.value)}
                    placeholder="Optional prompt logs, reel concept, or notes"
                  />
                </div>
              </div>
            )}

            {/* Admin-configured custom form builder fields */}
            {currentFields.length > 0 && (
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#00C853]">
                  Event Specific Questions
                </p>
                {currentFields.map((field) => {
                  const val = answers[field.field_key]?.text ?? "";
                  return (
                    <div key={field.id} className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                        {field.label} {field.is_required ? "*" : ""}
                      </label>

                      {field.field_type === "long_text" ? (
                        <Textarea
                          required={field.is_required}
                          placeholder={field.placeholder ?? ""}
                          value={val}
                          onChange={(e) =>
                            setAnswers((p) => ({ ...p, [field.field_key]: { text: e.target.value } }))
                          }
                        />
                      ) : field.field_type === "dropdown" || field.field_type === "multiple_choice" ? (
                        <Select
                          required={field.is_required}
                          value={val}
                          onChange={(e) =>
                            setAnswers((p) => ({ ...p, [field.field_key]: { text: e.target.value } }))
                          }
                        >
                          <option value="">Select an option</option>
                          {(field.options ?? []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </Select>
                      ) : field.field_type === "file_upload" ? (
                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center gap-2 rounded-xl border border-[#26372C] bg-[#101B14] px-4 py-2 text-xs font-semibold text-white hover:border-[#00C853] cursor-pointer">
                            <Upload className="h-4 w-4 text-[#00C853]" />
                            {uploadingKey === field.field_key ? "Uploading..." : "Upload File"}
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => handleFileUpload(field.field_key, e.target.files?.[0])}
                            />
                          </label>
                          {val && <span className="text-xs text-emerald-400">{val}</span>}
                        </div>
                      ) : (
                        <Input
                          type={
                            field.field_type === "email"
                              ? "email"
                              : field.field_type === "phone"
                              ? "tel"
                              : "text"
                          }
                          required={field.is_required}
                          placeholder={field.placeholder ?? ""}
                          value={val}
                          onChange={(e) =>
                            setAnswers((p) => ({ ...p, [field.field_key]: { text: e.target.value } }))
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-[#26372C] pt-4">
              <Button type="button" variant="outline" onClick={() => setSelectedEvent(null)}>
                Close
              </Button>
              <Button type="submit" disabled={submitting || uploadingKey !== null}>
                {submitting ? "Submitting..." : "Confirm Registration"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelConfirm}
        loading={cancelling}
        title="Cancel Event Registration?"
        description="Your seat and QR pass for this event will be deactivated. You can re-register later only if slots remain open."
        confirmLabel="Yes, Cancel Pass"
      />
    </div>
  );
}
