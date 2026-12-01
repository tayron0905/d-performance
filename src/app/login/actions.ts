"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const email=String(formData.get("email")||"").trim();
  const password=String(formData.get("password")||"");
  if(!email||!password) redirect("/login?error=missing");
  const supabase=await createClient();
  if(!supabase) redirect("/login?error=setup");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) redirect("/login?error=invalid");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  redirect(profile?.role === "admin" ? "/admin" : "/guides");
}

export async function signUp(formData: FormData) {
  const displayName = String(formData.get("display_name") || "").trim().slice(0, 80);
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  if (!displayName || !email || password.length < 10) redirect("/login?error=signup-input");
  const supabase = await createClient();
  if (!supabase) redirect("/login?error=setup");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });
  if (error) redirect("/login?error=signup");
  if (data.session) redirect("/guides?welcome=1");
  redirect("/login?error=confirm");
}
