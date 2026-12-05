"use client";

import * as React from "react";
import {
  Plus,
  Edit3,
  Archive,
  SlidersHorizontal,
  Download,
  Trash2,
  Upload,
} from "lucide-react";
import type { EventRecord, EventRegistrationField } from "@/types/database";
import {
  upsertEventAction,
  archiveEventAction,
  saveCustomFormFieldAction,
  deleteCustomFormFieldAction,
} from "@/app/admin/events/actions";
import { EVENT_STATUS_LABELS } from "@/lib/constants";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorBanner } from "@/components/ui/EmptyState";

interface AdminEventsClientProps {
  events: EventRecord[];
  fieldsByEvent: Record<string, EventRegistrationField[]>;
  regCountsByEvent: Record<string, number>;
  coordinators: Array<{ id: string; full_name: string }>;
  canManage: boolean;
}

export function AdminEventsClient({
  events,
  fieldsByEvent,
  regCountsByEvent,
  coordinators,
  canManage,
}: AdminEventsClientProps) {
  const [editing, setEditing] = React.useState<Partial<EventRecord> | null>(null);
  const [formBuilderEvent, setFormBuilderEvent] = React.useState<EventRecord | null>(null);
  const [archiveTarget, setArchiveTarget] = React.useState<EventRecord | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [uploadingBanner, setUploadingBanner] = React.useState(false);

  // Custom field builder state
  const [fieldLabel, setFieldLabel] = React.useState("");
  const [fieldType, setFieldType] = React.useState("short_text");
  const [fieldPlaceholder, setFieldPlaceholder] = React.useState("");
  const [fieldOptionsText, setFieldOptionsText] = React.useState("");
  const [fieldRequired, setFieldRequired] = React.useState(false);

  const openNewEvent = () => {
    setError(null);
    setEditing({
      title: "",
      slug: "",
      category: "Technical",
      tagline: "",
      description: "",
      status: "registration_open",
      registration_type: "individual",
      min_team_size: 1,
      max_team_size: 1,
      registration_limit: 100,
      date: "2026-12-14",
      time: "10:00",
      end_time: "12:00",
      venue: "",
      rules: "",
      eligibility: "Open to all college students.",
      is_featured: true,
      banner_url: "",
      coordinator_id: "",
    });
  };

  const handleUploadBanner = async (file: File | undefined) => {
    if (!file || !editing) return;
    setUploadingBanner(true);
    try {
      const supabase = createClient();
      const name = `banner-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { data, error: upErr } = await supabase.storage.from("events").upload(name, file);
      if (upErr) {
        setError(upErr.message);
      } else if (data) {
        const { data: pub } = supabase.storage.from("events").getPublicUrl(data.path);
        setEditing({ ...editing, banner_url: pub.publicUrl });
      }
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const slugVal =
      editing.slug?.trim() ||
      (editing.title || "event").toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const res = await upsertEventAction({
      id: editing.id,
      title: editing.title || "",
      slug: slugVal,
      category: editing.category || "Technical",
      tagline: editing.tagline || "",
      description: editing.description || "",
      status: editing.status || "registration_open",
      registration_type: editing.registration_type || "individual",
      min_team_size: Number(editing.min_team_size || 1),
      max_team_size: Number(editing.max_team_size || 1),
      registration_limit: editing.registration_limit ? Number(editing.registration_limit) : null,
      date: editing.date || "",
      time: editing.time || "",
      end_time: editing.end_time || "",
      venue: editing.venue || "",
      rules: editing.rules || "",
      eligibility: editing.eligibility || "",
      registration_deadline: editing.registration_deadline || "",
      banner_url: editing.banner_url || "",
      coordinator_id: editing.coordinator_id || null,
      is_featured: Boolean(editing.is_featured),
    });

    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setEditing(null);
  };

  const handleAddField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formBuilderEvent || !fieldLabel.trim()) return;
    setSaving(true);
    const options = fieldOptionsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await saveCustomFormFieldAction({
      event_id: formBuilderEvent.id,
      field_key: fieldLabel,
      label: fieldLabel.trim(),
      field_type: fieldType,
      placeholder: fieldPlaceholder.trim(),
      options,
      is_required: fieldRequired,
    });
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setFieldLabel("");
    setFieldPlaceholder("");
    setFieldOptionsText("");
    setFieldRequired(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#23272B] pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Event Management
          </h1>
          <p className="text-sm text-[#9BA3AB]">
            Create, edit, archive events, configure custom registration fields, and monitor capacities.
          </p>
        </div>
        {canManage && (
          <Button onClick={openNewEvent}>
            <Plus className="h-4 w-4" /> Create Event
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {events.map((ev) => {
          const statusCfg = EVENT_STATUS_LABELS[ev.status] ?? EVENT_STATUS_LABELS.registration_open;
          const regCount = regCountsByEvent[ev.id] ?? 0;
          const customFields = fieldsByEvent[ev.id] ?? [];
          return (
            <div
              key={ev.id}
              className="rounded-2xl border border-[#23272B] bg-[#131619] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#00A859]">
                    {ev.category || ev.event_type}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusCfg.badgeClass}`}>
                      {statusCfg.label}
                    </span>
                    {ev.publication_status === "archived" && <Badge variant="outline">Archived</Badge>}
                  </div>
                </div>
                <h2 className="text-xl font-bold text-white">{ev.title}</h2>
                <p className="text-xs text-[#9BA3AB] line-clamp-2">{ev.description}</p>
                <div className="flex flex-wrap gap-3 pt-2 text-xs text-zinc-300">
                  <span>Registrations: <strong className="font-mono">{regCount}{ev.registration_limit ? `/${ev.registration_limit}` : ""}</strong></span>
                  <span>• {ev.date || "TBA"} {ev.time || ""}</span>
                  <span>• {ev.venue || "TBA"}</span>
                  <span>• Custom Fields: {customFields.length}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-[#23272B] pt-3">
                {canManage && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => { setError(null); setEditing(ev); }}>
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setError(null); setFormBuilderEvent(ev); }}>
                      <SlidersHorizontal className="h-3.5 w-3.5" /> Form Builder ({customFields.length})
                    </Button>
                    {ev.publication_status !== "archived" && (
                      <Button size="sm" variant="ghost" className="text-amber-400" onClick={() => setArchiveTarget(ev)}>
                        <Archive className="h-3.5 w-3.5" /> Archive
                      </Button>
                    )}
                  </>
                )}
                <a
                  href={`/api/admin/export-event-participants?eventId=${ev.id}`}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[#23272B] bg-[#0E1012] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#00A859]"
                >
                  <Download className="h-3.5 w-3.5" /> CSV
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create/Edit Event Modal */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? `Edit ${editing.title}` : "Create New Event"}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSaveEvent} className="space-y-4">
            {error && <ErrorBanner message={error} />}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#9BA3AB]">Event Title *</label>
                <Input
                  required
                  value={editing.title ?? ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#9BA3AB]">URL Slug *</label>
                <Input
                  required
                  value={editing.slug ?? ""}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="quantum-keys"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#9BA3AB]">Category *</label>
                <Input
                  required
                  value={editing.category ?? ""}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#9BA3AB]">Event Status</label>
                <Select
                  value={editing.status ?? "registration_open"}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as EventRecord["status"] })}
                >
                  {Object.entries(EVENT_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#9BA3AB]">Participation Type</label>
                <Select
                  value={editing.registration_type ?? "individual"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      registration_type: e.target.value as EventRecord["registration_type"],
                    })
                  }
                >
                  <option value="individual">Individual Only</option>
                  <option value="team">Team Only</option>
                  <option value="both">Individual or Team</option>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#9BA3AB]">Min Team</label>
                  <Input
                    type="number"
                    min={1}
                    value={editing.min_team_size ?? 1}
                    onChange={(e) => setEditing({ ...editing, min_team_size: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#9BA3AB]">Max Team</label>
                  <Input
                    type="number"
                    min={1}
                    value={editing.max_team_size ?? 1}
                    onChange={(e) => setEditing({ ...editing, max_team_size: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#9BA3AB]">Capacity</label>
                  <Input
                    type="number"
                    min={0}
                    value={editing.registration_limit ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        registration_limit: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#9BA3AB]">Date</label>
                <Input
                  type="date"
                  value={editing.date ?? ""}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#9BA3AB]">Start Time</label>
                  <Input
                    value={editing.time ?? ""}
                    onChange={(e) => setEditing({ ...editing, time: e.target.value })}
                    placeholder="10:30"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#9BA3AB]">End Time</label>
                  <Input
                    value={editing.end_time ?? ""}
                    onChange={(e) => setEditing({ ...editing, end_time: e.target.value })}
                    placeholder="12:30"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#9BA3AB]">Venue</label>
                <Input
                  value={editing.venue ?? ""}
                  onChange={(e) => setEditing({ ...editing, venue: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#9BA3AB]">Assigned Coordinator</label>
                <Select
                  value={editing.coordinator_id ?? ""}
                  onChange={(e) => setEditing({ ...editing, coordinator_id: e.target.value || null })}
                >
                  <option value="">Unassigned</option>
                  {coordinators.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-[#9BA3AB]">Description *</label>
                <Textarea
                  required
                  value={editing.description ?? ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-[#9BA3AB]">Rules & Guidelines</label>
                <Textarea
                  value={editing.rules ?? ""}
                  onChange={(e) => setEditing({ ...editing, rules: e.target.value })}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-[#9BA3AB]">Banner Image</label>
                <div className="flex gap-2">
                  <Input
                    value={editing.banner_url ?? ""}
                    onChange={(e) => setEditing({ ...editing, banner_url: e.target.value })}
                    placeholder="https://... or upload"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#23272B] bg-[#131619] px-3 text-xs font-semibold text-white cursor-pointer shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingBanner ? "..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadBanner(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#23272B] pt-4">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Event"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Form Builder Modal */}
      <Modal
        open={!!formBuilderEvent}
        onClose={() => setFormBuilderEvent(null)}
        title={formBuilderEvent ? `Form Builder: ${formBuilderEvent.title}` : "Form Builder"}
        subtitle="Configure custom registration fields rendered dynamically to students."
      >
        {formBuilderEvent && (
          <div className="space-y-6">
            {error && <ErrorBanner message={error} />}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-white">
                Configured Fields ({(fieldsByEvent[formBuilderEvent.id] ?? []).length})
              </p>
              {(fieldsByEvent[formBuilderEvent.id] ?? []).length === 0 ? (
                <p className="text-xs text-[#9BA3AB]">No custom fields added yet.</p>
              ) : (
                <div className="space-y-2">
                  {(fieldsByEvent[formBuilderEvent.id] ?? []).map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between rounded-xl border border-[#23272B] bg-[#131619] px-4 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">{f.label}</span>
                        <span className="ml-2 text-[#9BA3AB]">
                          ({f.field_type}) {f.is_required ? "• Required" : "• Optional"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteCustomFormFieldAction(f.id)}
                        className="text-amber-400 hover:text-amber-200"
                        aria-label="Delete field"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleAddField} className="space-y-3 border-t border-[#23272B] pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#00A859]">
                Add Custom Field
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  required
                  placeholder="Field Label (e.g. Prompt Tool Used)"
                  value={fieldLabel}
                  onChange={(e) => setFieldLabel(e.target.value)}
                />
                <Select value={fieldType} onChange={(e) => setFieldType(e.target.value)}>
                  <option value="short_text">Short Text</option>
                  <option value="long_text">Long Text</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="dropdown">Dropdown</option>
                  <option value="multiple_choice">Multiple Choice</option>
                  <option value="file_upload">File Upload</option>
                  <option value="team_member">Team Member Field</option>
                </Select>
                <Input
                  placeholder="Placeholder (optional)"
                  value={fieldPlaceholder}
                  onChange={(e) => setFieldPlaceholder(e.target.value)}
                />
                {(fieldType === "dropdown" || fieldType === "multiple_choice") && (
                  <Input
                    placeholder="Comma-separated options (e.g. Midjourney, DALL-E)"
                    value={fieldOptionsText}
                    onChange={(e) => setFieldOptionsText(e.target.value)}
                  />
                )}
              </div>
              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={fieldRequired}
                  onChange={(e) => setFieldRequired(e.target.checked)}
                />
                Required field
              </label>
              <Button type="submit" size="sm" disabled={saving}>
                <Plus className="h-3.5 w-3.5" /> Add Field
              </Button>
            </form>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!archiveTarget}
        onClose={() => setArchiveTarget(null)}
        onConfirm={async () => {
          if (!archiveTarget) return;
          setSaving(true);
          await archiveEventAction(archiveTarget.id);
          setSaving(false);
          setArchiveTarget(null);
        }}
        loading={saving}
        title={`Archive ${archiveTarget?.title}?`}
        description="Archiving closes registration and removes this event from the active public catalog while preserving historical registrations and results."
        confirmLabel="Archive Event"
      />
    </div>
  );
}
