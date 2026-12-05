import { requireStaffPermission } from "@/lib/rbac";
import {
  updateHomepageAndPlatformSettingsAction,
  addFaqAction,
  deleteFaqAction,
} from "@/app/admin/settings/actions";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Trash2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const { supabase } = await requireStaffPermission("settings.manage");
  const [{ data: homepage }, { data: settings }, { data: faqs }] = await Promise.all([
    supabase.from("homepage_content").select("*").eq("id", 1).maybeSingle(),
    supabase.from("platform_settings").select("*").limit(1).maybeSingle(),
    supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
  ]);

  return (
    <div className="space-y-10">
      <div className="border-b border-[#26372C] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Platform Settings & Homepage CMS
        </h1>
        <p className="text-sm text-[#A3ADA5]">
          Manage homepage content, countdown date, contact details, and published FAQs.
        </p>
      </div>

      <form
        action={updateHomepageAndPlatformSettingsAction}
        className="rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-5"
      >
        <h2 className="text-lg font-bold text-white">Homepage & Contact Configuration</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">Hero Badge</label>
            <Input name="hero_badge" defaultValue={homepage?.hero_badge ?? "CS × IT × DS PRESENT"} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">Hero Title</label>
            <Input name="hero_title" defaultValue={homepage?.hero_title ?? "TECHNOLOGIA 2.0"} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-[#A3ADA5]">Hero Subtitle</label>
            <Input name="hero_subtitle" defaultValue={homepage?.hero_subtitle ?? "AVENGERS: DOOMSDAY EDITION"} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-[#A3ADA5]">Hero Description</label>
            <Textarea name="hero_description" defaultValue={homepage?.hero_description ?? ""} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">Fest Dates Label</label>
            <Input name="fest_dates_label" defaultValue={homepage?.fest_dates_label ?? "14–16 December 2026"} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">Countdown Target ISO</label>
            <Input name="countdown_date" defaultValue={homepage?.countdown_date ?? "2026-12-14T09:00:00+05:30"} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-[#A3ADA5]">Venue Label</label>
            <Input name="venue_name" defaultValue={homepage?.venue_name ?? "Main Campus Auditorium & Tech Labs"} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">About Title</label>
            <Input name="about_title" defaultValue={homepage?.about_title ?? "About Technologia 2.0"} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">Contact Email</label>
            <Input name="contact_email" defaultValue={settings?.contact_email ?? ""} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">Contact Phone</label>
            <Input name="contact_phone" defaultValue={settings?.contact_phone ?? ""} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">Campus Address</label>
            <Input name="address" defaultValue={settings?.address ?? ""} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-[#A3ADA5]">About Description</label>
            <Textarea name="about_description" defaultValue={homepage?.about_description ?? ""} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">Vision</label>
            <Textarea name="vision_text" defaultValue={homepage?.vision_text ?? ""} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#A3ADA5]">Mission</label>
            <Textarea name="mission_text" defaultValue={homepage?.mission_text ?? ""} />
          </div>
        </div>
        <Button type="submit">Save Settings & Publish</Button>
      </form>

      {/* FAQs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form action={addFaqAction} className="lg:col-span-5 rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-3 h-fit">
          <h2 className="text-lg font-bold text-white">Add FAQ</h2>
          <Input name="category" placeholder="Category (General)" defaultValue="General" />
          <Input name="question" required placeholder="Question *" />
          <Textarea name="answer" required placeholder="Answer *" />
          <Button type="submit">Add FAQ</Button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-lg font-bold text-white">Published FAQs ({(faqs ?? []).length})</h2>
          {(faqs ?? []).map((f) => (
            <div key={f.id} className="rounded-xl border border-[#26372C] bg-[#101B14] p-4 flex justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-white">{f.question}</p>
                <p className="mt-1 text-xs text-[#A3ADA5]">{f.answer}</p>
              </div>
              <form action={deleteFaqAction.bind(null, f.id)}>
                <button type="submit" className="text-amber-400 hover:text-amber-200 cursor-pointer">
                  <Trash2 className="h-4 w-4" />
                </button>
              </form>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
