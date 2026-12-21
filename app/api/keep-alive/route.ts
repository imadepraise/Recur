import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ ok: false, error: "Supabase environment variables are not configured." }, { status: 503 });
  }

  try {
    // A real, lightweight read against the public service catalog. This checks
    // database/API reachability; it is not a guarantee against Supabase pausing.
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/services?select=id&limit=1`, {
      method: "GET",
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ ok: false, databaseStatus: response.status }, { status: 502 });
    }

    return NextResponse.json({ ok: true, service: "Recur KeepAlive", database: "reachable", checkedAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ ok: false, error: "Supabase health check failed." }, { status: 502 });
  }
}
