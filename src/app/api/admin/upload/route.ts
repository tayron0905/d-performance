import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) return NextResponse.redirect(new URL("/admin?error=database", request.url), 303));
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", request.url), 303));
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") return NextResponse.redirect(new URL("/admin?error=forbidden", request.url), 303));

  const form = await request.formData();
  const guideId = String(form.get("guide_id") || "");
  const file = form.get("file");
  if (!(file instanceof File) || !guideId) return NextResponse.redirect(new URL("/admin?error=upload-input", request.url), 303));
  const allowed = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
  if (!allowed.has(file.type) || file.size < 1 || file.size > 15 * 1024 * 1024) {
    return NextResponse.redirect(new URL("/admin?error=upload-type-or-size", request.url), 303));
  }
  const { data: guide } = await supabase.from("build_guides").select("id").eq("id", guideId).maybeSingle();
  if (!guide) return NextResponse.redirect(new URL("/admin?error=guide-not-found", request.url), 303));
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${guideId}/${randomUUID()}.${ext}`;
  const { error: uploadError } = await supabase.storage.from("private-guides").upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) return NextResponse.redirect(new URL("/admin?error=storage-upload", request.url), 303));
  const { error: updateError } = await supabase.from("build_guides").update({ guide_file_path: path }).eq("id", guideId);
  if (updateError) {
    await supabase.storage.from("private-guides").remove([path]);
    return NextResponse.redirect(new URL("/admin?error=guide-attachment", request.url), 303));
  }
  return NextResponse.redirect(new URL("/admin?saved=upload", request.url), 303));
}
