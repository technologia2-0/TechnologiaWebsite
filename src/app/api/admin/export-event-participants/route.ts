import { NextResponse } from "next/server";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function GET(request: Request) {
  try {
    const { supabase } = await requireStaffPermission("registrations.view");
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("eventId");

    if (!eventId) {
      return NextResponse.json({ error: "eventId is required" }, { status: 400 });
    }

    const { data: rows } = await supabase
      .from("registrations")
      .select("registration_code, registration_type, status, checked_in, created_at, profiles(full_name, email, phone, department_code, college_name, course, year_semester), teams(name, team_code)")
      .eq("event_id", eventId)
      .order("created_at", { ascending: false });

    const header = [
      "Registration Code",
      "Full Name",
      "Email",
      "Phone",
      "Department",
      "College",
      "Course",
      "Year/Sem",
      "Type",
      "Team",
      "Status",
      "Checked In",
      "Registered At",
    ];

    const lines = [
      header.join(","),
      ...(rows ?? []).map((r) => {
        const p = r.profiles as unknown as Record<string, string | null> | null;
        const t = r.teams as unknown as Record<string, string | null> | null;
        const cols = [
          r.registration_code || "",
          p?.full_name || "",
          p?.email || "",
          p?.phone || "",
          p?.department_code || "",
          p?.college_name || "",
          p?.course || "",
          p?.year_semester || "",
          r.registration_type || "",
          t?.name ? `${t.name} (${t.team_code || ""})` : "",
          r.status || "",
          r.checked_in ? "Yes" : "No",
          r.created_at || "",
        ];
        return cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",");
      }),
    ];

    await logAuditAction({
      action: "EXPORT_EVENT_PARTICIPANTS",
      entity: "registrations",
      entityId: eventId,
      details: { count: rows?.length ?? 0 },
    });

    return new NextResponse("\uFEFF" + lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="event-participants-${eventId.slice(0, 8)}.csv"`,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unauthorized" },
      { status: 403 }
    );
  }
}
