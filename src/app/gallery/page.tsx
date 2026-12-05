import type { Metadata } from "next";
import Image from "next/image";
import { Camera } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { createClient } from "@/utils/supabase/server";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Event photography, albums, and highlights from Technologia 2.0.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const supabase = await createClient();
  const [{ data: albums }, { data: items }] = await Promise.all([
    supabase.from("gallery_albums").select("*").eq("is_published", true).order("sort_order", { ascending: true }),
    supabase
      .from("gallery_items")
      .select("*")
      .neq("visibility", "hidden")
      .order("created_at", { ascending: false })
      .limit(36),
  ]);

  const photos = items ?? [];

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 space-y-12">
        <header className="space-y-3 border-b border-[#23272B] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00A859]">
            MEDIA CHRONICLES
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            Fest Gallery
          </h1>
          <p className="max-w-2xl text-base text-[#9BA3AB]">
            Captured moments, event highlights, and behind-the-scenes snapshots across Technologia 2.0.
          </p>
        </header>

        {albums && albums.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#F5F7F5]">Albums</h2>
            <div className="flex flex-wrap gap-3">
              {albums.map((alb) => (
                <Badge key={alb.id} variant="emerald" className="px-4 py-1.5 text-xs">
                  {alb.title}
                </Badge>
              ))}
            </div>
          </section>
        )}

        {photos.length === 0 ? (
          <EmptyState
            icon={<Camera className="h-6 w-6" />}
            title="Gallery Albums Empty"
            description="Media uploaded through the Admin Gallery Manager will render here with lazy loading."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.map((item) => (
              <figure
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-[#23272B] bg-[#131619]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#0E1012]">
                  <Image
                    src={item.url}
                    alt={item.title || item.event_name || "Technologia photo"}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                {(item.title || item.event_name || item.description) && (
                  <figcaption className="p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#F5F7F5]">
                        {item.title || item.event_name || "Technologia Highlight"}
                      </span>
                      {item.event_name && (
                        <Badge variant="outline" className="text-[10px]">
                          {item.event_name}
                        </Badge>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-[#9BA3AB] line-clamp-2">{item.description}</p>
                    )}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
