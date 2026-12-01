import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const jar = await cookies();
  const code = jar.get("dperf-once-code")?.value;
  jar.delete("dperf-once-code");
  if (!code) return NextResponse.json({ error: "Code expired or already viewed" }, { status: 404 });
  return NextResponse.json({ code }, { headers: { "Cache-Control": "no-store, private" } });
}
