import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";
import { createServerClient } from "@supabase/ssr";

const STAFF_ROLE_KEYS = new Set([
  "super_admin",
  "chairperson",
  "vcp",
  "event_head",
  "coordinator",
  "core_advisory",
  "logistics",
  "pr_team",
  "volunteer",
]);

const LEGACY_STAFF_ROLES = new Set(["admin", "super_admin", "coordinator", "volunteer"]);

export async function proxy(request: NextRequest) {
  const response = await updateSession(request);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll() {},
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;

  // Legacy path redirects for backwards compatibility
  if (pathname === "/signup") {
    return NextResponse.redirect(new URL("/register", request.url));
  }
  if (pathname.startsWith("/student")) {
    const mapped = pathname.replace(/^\/student/, "/dashboard");
    return NextResponse.redirect(new URL(mapped, request.url));
  }
  if (pathname.startsWith("/organizer")) {
    const mapped = pathname.replace(/^\/organizer/, "/admin");
    return NextResponse.redirect(new URL(mapped, request.url));
  }

  // Protected Student Dashboard
  if (pathname.startsWith("/dashboard")) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protected Admin Portal
  if (pathname.startsWith("/admin")) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, role_key, is_active")
      .eq("id", user.id)
      .single();

    const isStaff =
      profile &&
      profile.is_active !== false &&
      (STAFF_ROLE_KEYS.has(profile.role_key) || LEGACY_STAFF_ROLES.has(profile.role));

    if (!isStaff) {
      return NextResponse.redirect(
        new URL("/dashboard?error=Access denied. Staff clearance required.", request.url)
      );
    }
  }

  // Redirect already authenticated users away from /login or /register
  if (pathname === "/login" || pathname === "/register") {
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, role_key, is_active")
        .eq("id", user.id)
        .single();

      const isStaff =
        profile &&
        profile.is_active !== false &&
        (STAFF_ROLE_KEYS.has(profile.role_key) || LEGACY_STAFF_ROLES.has(profile.role));

      return NextResponse.redirect(new URL(isStaff ? "/admin" : "/dashboard", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
