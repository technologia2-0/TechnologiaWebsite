"use client";

import * as React from "react";
import { Plus, Trash2, Edit3, Upload } from "lucide-react";
import {
  upsertCommitteeMemberAction,
  deleteCommitteeMemberAction,
} from "@/app/admin/committee/actions";
import type { CommitteeMemberRecord } from "@/types/database";
import { COMMITTEE_GROUPS } from "@/lib/constants";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ErrorBanner } from "@/components/ui/EmptyState";

export function AdminCommitteeClient({ members }: { members: CommitteeMemberRecord[] }) {
  const [editId, setEditId] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [designation, setDesignation] = React.useState("Chairperson");
  const [teamGroup, setTeamGroup] = React.useState<string>("Chairperson");
  const [department, setDepartment] = React.useState("CS");
  const [year, setYear] = React.useState("TY");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [priority, setPriority] = React.useState(0);
  const [isActive, setIsActive] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const reset = () => {
    setEditId(null);
    setName("");
    setEmail("");
    setPhone("");
    setImageUrl("");
    setPriority(0);
    setIsActive(true);
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    const supabase = createClient();
    const path = `member-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { data, error: upErr } = await supabase.storage.from("committee").upload(path, file);
    if (upErr) setError(upErr.message);
    else if (data) {
      const { data: pub } = supabase.storage.from("committee").getPublicUrl(data.path);
      setImageUrl(pub.publicUrl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await upsertCommitteeMemberAction({
      id: editId || undefined,
      name,
      designation,
      team_group: teamGroup,
      department,
      year,
      email,
      phone,
      image_url: imageUrl,
      priority,
      is_active: isActive,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else reset();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#26372C] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Committee Management
        </h1>
        <p className="text-sm text-[#A3ADA5]">
          Add, assign, or deactivate Technologia 2.0 team members synced automatically to /committee.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-5 rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-3">
          <h2 className="text-lg font-bold text-white">{editId ? "Edit Member" : "Add Committee Member"}</h2>
          {error && <ErrorBanner message={error} />}
          <Input required placeholder="Full Name *" value={name} onChange={(e) => setName(e.target.value)} />
          <Select value={teamGroup} onChange={(e) => { setTeamGroup(e.target.value); setDesignation(e.target.value); }}>
            {COMMITTEE_GROUPS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </Select>
          <Input required placeholder="Role Title *" value={designation} onChange={(e) => setDesignation(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Select value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="CS">CS</option>
              <option value="IT">IT</option>
              <option value="DS">DS</option>
            </Select>
            <Input placeholder="Year (e.g. TY)" value={year} onChange={(e) => setYear(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Input placeholder="Photo URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
            <label className="inline-flex items-center gap-1 rounded-xl border border-[#26372C] bg-[#0A120D] px-3 text-xs cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0])} />
            </label>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
              Active & Publicly Visible
            </label>
            <Input type="number" className="w-24" value={priority} onChange={(e) => setPriority(Number(e.target.value))} placeholder="Order" />
          </div>
          <div className="flex gap-2 pt-2">
            {editId && <Button type="button" variant="outline" onClick={reset}>Cancel</Button>}
            <Button type="submit" disabled={busy} className="flex-1">
              <Plus className="h-4 w-4" /> {busy ? "Saving..." : editId ? "Update" : "Add Member"}
            </Button>
          </div>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-lg font-bold text-white">Committee Roster ({members.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {members.map((m) => (
              <div key={m.id} className="rounded-xl border border-[#26372C] bg-[#101B14] p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-white">{m.name}</p>
                    <Badge variant={m.is_active ? "success" : "outline"}>
                      {m.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#00C853]">{m.team_group || m.designation}</p>
                  <p className="text-[11px] text-[#A3ADA5]">{m.department} {m.year ? `• ${m.year}` : ""}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditId(m.id);
                      setName(m.name);
                      setDesignation(m.designation);
                      setTeamGroup(m.team_group || "Core Advisory");
                      setDepartment(m.department);
                      setYear(m.year || "");
                      setEmail(m.email || "");
                      setPhone(m.phone || "");
                      setImageUrl(m.image_url || "");
                      setPriority(m.priority || 0);
                      setIsActive(m.is_active !== false);
                    }}
                    className="text-zinc-300 hover:text-white"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => deleteCommitteeMemberAction(m.id)} className="text-amber-400 hover:text-amber-200">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
