"use client";

import * as React from "react";
import Image from "next/image";
import { Plus, Trash2, Upload } from "lucide-react";
import {
  createGalleryAlbumAction,
  addGalleryItemAction,
  deleteGalleryItemAction,
} from "@/app/admin/gallery/actions";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ui/EmptyState";

export function AdminGalleryClient({
  albums,
  items,
}: {
  albums: Array<{ id: string; title: string }>;
  items: Array<{ id: string; title: string | null; url: string; event_name: string | null }>;
}) {
  const [albumTitle, setAlbumTitle] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [eventName, setEventName] = React.useState("");
  const [albumId, setAlbumId] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    const supabase = createClient();
    const path = `gallery-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { data, error: upErr } = await supabase.storage.from("gallery").upload(path, file);
    if (upErr) setError(upErr.message);
    else if (data) {
      const { data: pub } = supabase.storage.from("gallery").getPublicUrl(data.path);
      setUrl(pub.publicUrl);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#26372C] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Gallery & Media Manager
        </h1>
        <p className="text-sm text-[#A3ADA5]">
          Organise photo albums and upload event photographs synced to /gallery and homepage.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const res = await createGalleryAlbumAction({ title: albumTitle });
            setBusy(false);
            if (res.error) setError(res.error);
            else setAlbumTitle("");
          }}
          className="rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-3"
        >
          <h2 className="text-base font-bold text-white">Create Gallery Album</h2>
          <div className="flex gap-2">
            <Input required placeholder="Album Title (e.g. Day 1 Highlights)" value={albumTitle} onChange={(e) => setAlbumTitle(e.target.value)} />
            <Button type="submit" disabled={busy}><Plus className="h-4 w-4" /> Create</Button>
          </div>
        </form>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const res = await addGalleryItemAction({ title, url, event_name: eventName, album_id: albumId || null });
            setBusy(false);
            if (res.error) setError(res.error);
            else {
              setTitle("");
              setUrl("");
              setEventName("");
            }
          }}
          className="rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-3"
        >
          <h2 className="text-base font-bold text-white">Add Photograph</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input required placeholder="Photo Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input placeholder="Event Name (optional)" value={eventName} onChange={(e) => setEventName(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Input required placeholder="Image URL or upload →" value={url} onChange={(e) => setUrl(e.target.value)} />
            <label className="inline-flex items-center gap-1 rounded-xl border border-[#26372C] bg-[#0A120D] px-3 text-xs cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0])} />
            </label>
          </div>
          <div className="flex gap-2">
            <Select value={albumId} onChange={(e) => setAlbumId(e.target.value)}>
              <option value="">No Album</option>
              {albums.map((a) => (
                <option key={a.id} value={a.id}>{a.title}</option>
              ))}
            </Select>
            <Button type="submit" disabled={busy}>Add Photo</Button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div key={item.id} className="rounded-2xl border border-[#26372C] bg-[#101B14] overflow-hidden">
            <div className="relative aspect-video bg-[#0A120D]">
              <Image src={item.url} alt={item.title || "Gallery"} fill className="object-cover" />
            </div>
            <div className="p-3 flex items-center justify-between text-xs">
              <div className="truncate">
                <p className="font-bold text-white truncate">{item.title || "Photo"}</p>
                <p className="text-[#A3ADA5] truncate">{item.event_name || "General"}</p>
              </div>
              <button type="button" onClick={() => deleteGalleryItemAction(item.id)} className="text-amber-400 hover:text-amber-200">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
