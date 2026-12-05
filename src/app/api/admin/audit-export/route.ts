import { NextResponse } from "next/server";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function POST(request: Request) {
  try {
    await requireStaffPermission("reports.export");
    const body = await request.json();

    await logAuditAction({
      action: "EXPORT_REPORT",
      entity: "reports",
      details: {
        reportType: body?.reportType,
        format: body?.format,
        rowCount: body?.rowCount,
        filters: body?.filters,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unauthorized" },
      { status: 403 }
    );
  }
}
