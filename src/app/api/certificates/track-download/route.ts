import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const certificateId = String(body?.certificateId ?? "");
    if (!certificateId) {
      return NextResponse.json({ error: "certificateId required" }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: cert } = await supabase
      .from("certificates")
      .select("id, download_count")
      .eq("id", certificateId)
      .maybeSingle();

    if (cert) {
      await supabase
        .from("certificates")
        .update({ download_count: (cert.download_count ?? 0) + 1 })
        .eq("id", cert.id);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to track download" }, { status: 500 });
  }
}
