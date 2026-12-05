"use client";

import * as React from "react";
import { Plus, Trash2, Edit3, Upload } from "lucide-react";
import { upsertSponsorAction, deleteSponsorAction } from "@/app/admin/sponsors/actions";
import type { SponsorRecord } from "@/types/database";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ErrorBanner } from "@/components/ui/EmptyState";

export function AdminSponsorsClient({ sponsors }: { sponsors: SponsorRecord[] }) {
  const [editId, setEditId] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState("gold");
  const [logoUrl, setLogoUrl] = React.useState("");
  const [websiteUrl, setWebsiteUrl] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [contactName, setContactName] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [status, setStatus] = React.useState("active");
  const [isPublic, setIsPublic] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const reset = () => {
    setEditId(null);
    setName("");
    setLogoUrl("");
    setWebsiteUrl("");
    setDescription("");
    setContactName("");
    setContactEmail("");
    setIsPublic(true);
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    const supabase = createClient();
    const path = `sponsor-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { data, error: upErr } = await supabase.storage.from("sponsors").upload(path, file);
    if (upErr) setError(upErr.message);
    else if (data) {
      const { data: pub } = supabase.storage.from("sponsors").getPublicUrl(data.path);
      setLogoUrl(pub.publicUrl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await upsertSponsorAction({
      id: editId || undefined,
      name,
      logo_url: logoUrl,
      website_url: websiteUrl,
      description,
      category,
      contact_name: contactName,
      contact_email: contactEmail,
      status,
      is_public: isPublic,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else reset();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#26372C] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Sponsor Management
        </h1>
        <p className="text-sm text-[#A3ADA5]">
          Manage sponsorship tiers, logos, partner contacts, and public visibility.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-5 rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-3">
          <h2 className="text-lg font-bold text-white">{editId ? "Edit Sponsor" : "Add Sponsor"}</h2>
          {error && <ErrorBanner message={error} />}
          <Input required placeholder="Sponsor Name *" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="title">Title</option>
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
              <option value="bronze">Bronze</option>
              <option value="partner">Partner</option>
            </Select>
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
          <div className="flex gap-2">
            <Input placeholder="Logo URL" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} />
            <label className="inline-flex items-center gap-1 rounded-xl border border-[#26372C] bg-[#0A120D] px-3 text-xs cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0])} />
            </label>
          </div>
          <Input type="url" placeholder="Website URL" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
          <Textarea rows={2} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Contact Person" value={contactName} onChange={(e) => setContactName(e.target.value)} />
            <Input type="email" placeholder="Contact Email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
            Visible on public website
          </label>
          <div className="flex gap-2 pt-2">
            {editId && <Button type="button" variant="outline" onClick={reset}>Cancel</Button>}
            <Button type="submit" disabled={busy} className="flex-1">
              <Plus className="h-4 w-4" /> {busy ? "Saving..." : editId ? "Update Sponsor" : "Add Sponsor"}
            </Button>
          </div>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-lg font-bold text-white">Sponsors ({sponsors.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sponsors.map((s) => (
              <div key={s.id} className="rounded-xl border border-[#26372C] bg-[#101B14] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-white">{s.name}</p>
                    <Badge variant="emerald" className="uppercase">{s.category}</Badge>
                  </div>
                  <p className="text-xs text-[#A3ADA5]">
                    {s.status} • {s.is_public ? "Public" : "Hidden"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditId(s.id);
                      setName(s.name);
                      setCategory(s.category);
                      setLogoUrl(s.logo_url);
                      setWebsiteUrl(s.website_url || "");
                      setDescription(s.description || "");
                      setContactName(s.contact_name || "");
                      setContactEmail(s.contact_email || "");
                      setStatus(s.status || "active");
                      setIsPublic(s.is_public !== false);
                    }}
                    className="text-zinc-300 hover:text-white"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => deleteSponsorAction(s.id)} className="text-amber-400 hover:text-amber-200">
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
