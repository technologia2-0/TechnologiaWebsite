import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = (searchParams.get("code") ?? "").trim();

  if (!code) {
    return NextResponse.json({ error: "Certificate code or QR hash is required." }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: cert, error } = await supabase
    .from("certificates")
    .select("*, events(title, date, category), profiles(full_name, department_code, department)")
    .or(`certificate_code.eq.${code},qr_hash.eq.${code}`)
    .maybeSingle();

  if (error || !cert) {
    return NextResponse.json({ valid: false, error: "No matching certificate found." }, { status: 404 });
  }

  // Record verification event
  await supabase.from("certificate_verifications").insert({ certificate_id: cert.id });
  await supabase
    .from("certificates")
    .update({ verified_count: (cert.verified_count ?? 0) + 1 })
    .eq("id", cert.id);

  const prof = cert.profiles as { full_name?: string; department_code?: string; department?: string } | null;
  const ev = cert.events as { title?: string; date?: string; category?: string } | null;

  return NextResponse.json({
    valid: true,
    certificate: {
      id: cert.id,
      certificate_code: cert.certificate_code,
      certificate_type: cert.certificate_type,
      recipient_name: cert.recipient_name || prof?.full_name || "Participant",
      recipient_department: cert.recipient_department || prof?.department_code || prof?.department || "N/A",
      event_title: ev?.title || "Technologia 2.0",
      event_category: ev?.category || "Technical Fest",
      position_label: cert.position_label,
      issued_at: cert.created_at,
      verified_count: (cert.verified_count ?? 0) + 1,
    },
  });
}
