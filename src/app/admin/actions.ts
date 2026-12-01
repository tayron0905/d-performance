"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isValidEditionSize, isValidProjectSlug } from "@/lib/validation";

async function adminClient() {
  const supabase = await createClient();
  if (!supabase) redirect("/admin?error=database");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (data?.role !== "admin") redirect("/admin?error=forbidden");
  return supabase;
}

export async function saveProject(formData: FormData) {
  const supabase = await adminClient();
  const id = String(formData.get("id") || "");
  const values = {
    slug: String(formData.get("slug") || "").trim().toLowerCase(),
    title: String(formData.get("title") || "").trim(),
    vehicle: String(formData.get("vehicle") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    status: String(formData.get("status") || "concept"),
    is_published: formData.get("is_published") === "on",
    sort_order: Number(formData.get("sort_order") || 0),
  };
  if (!isValidProjectSlug(values.slug) || !values.title || !values.vehicle) redirect("/admin?error=project");
  const result = id
    ? await supabase.from("projects").update(values).eq("id", id)
    : await supabase.from("projects").insert(values);
  if (result.error) redirect("/admin?error=save-project");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=project");
}

export async function deleteProject(formData: FormData) {
  const supabase = await adminClient();
  const id = String(formData.get("id") || "");
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) redirect("/admin?error=delete-project");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=deleted");
}

export async function saveEdition(formData: FormData) {
  const supabase = await adminClient();
  const id = String(formData.get("id") || "");
  const values = {
    slug: String(formData.get("slug") || "").trim().toLowerCase(),
    title: String(formData.get("title") || "").trim(),
    total_copies: Number(formData.get("total_copies") || 0),
    is_open: formData.get("is_open") === "on",
  };
  if (!isValidProjectSlug(values.slug) || !values.title || !isValidEditionSize(values.total_copies)) redirect("/admin?error=edition");
  const result = id ? await supabase.from("editions").update(values).eq("id", id) : await supabase.from("editions").insert(values);
  if (result.error) redirect("/admin?error=save-edition");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=edition");
}

export async function createGuide(formData: FormData) {
  const supabase = await adminClient();
  const values = {
    title: String(formData.get("title") || "").trim(),
    content: String(formData.get("content") || "").trim(),
    project_id: String(formData.get("project_id") || "") || null,
    edition_claim_id: String(formData.get("edition_claim_id") || "") || null,
    is_private: true,
  };
  if (!values.title) redirect("/admin?error=guide");
  const { error } = await supabase.from("build_guides").insert(values);
  if (error) redirect("/admin?error=save-guide");
  revalidatePath("/admin"); revalidatePath("/guides"); redirect("/admin?saved=guide");
}

export async function createAccessCode(formData: FormData) {
  const supabase = await adminClient();
  const guideId = String(formData.get("guide_id") || "");
  if (!guideId) redirect("/admin?error=choose-guide");
  const { data, error } = await supabase.rpc("create_access_code", { p_guide_id: guideId, p_expires_at: null });
  if (error || !data) redirect("/admin?error=code");
  const cookieStore = await cookies();
  cookieStore.set("dperf-once-code", String(data), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/api/admin/reveal-code", maxAge: 90 });
  redirect("/admin?code-ready=1");
}

export async function redeemCode(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) redirect("/login?error=database");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const code = String(formData.get("code") || "").trim();
  const { error } = await supabase.rpc("redeem_access_code", { p_code: code });
  if (error) redirect("/redeem?error=invalid");
  revalidatePath("/guides"); redirect("/guides?redeemed=1");
}

export async function addBlacklistEntry(formData: FormData) {
  const supabase = await adminClient();
  const userId = String(formData.get("user_id") || "").trim();
  const reason = String(formData.get("reason") || "").trim();
  if (!userId || !reason) redirect("/admin?error=blacklist");
  const { error } = await supabase.from("blacklist").insert({ user_id: userId, reason });
  if (error) redirect("/admin?error=save-blacklist");
  revalidatePath("/admin"); redirect("/admin?saved=blacklist");
}

export async function saveSetting(formData: FormData) {
  const supabase = await adminClient();
  const key = String(formData.get("key") || "").trim();
  const value = String(formData.get("value") || "").trim();
  if (!/^public\.[a-z0-9_.-]+$/.test(key)) redirect("/admin?error=setting-key");
  const { error } = await supabase.from("site_settings").upsert({ key, value: JSON.stringify(value), updated_at: new Date().toISOString() });
  if (error) redirect("/admin?error=save-setting");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=setting");
}

export async function removeBlacklistEntry(formData: FormData) {
  const supabase = await adminClient();
  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin?error=blacklist");
  const { error } = await supabase.from("blacklist").delete().eq("id", id);
  if (error) redirect("/admin?error=remove-blacklist");
  revalidatePath("/admin");
  redirect("/admin?saved=unblocked");
}
