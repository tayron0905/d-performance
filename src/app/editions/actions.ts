"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function claimEdition(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) redirect("/editions?error=setup");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const editionId = String(formData.get("edition_id") || "");
  if (!editionId) redirect("/editions?error=invalid");
  const { error } = await supabase.rpc("claim_edition", { p_edition_id: editionId });
  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("sold out")) redirect("/editions?error=soldout");
    if (message.includes("already claimed")) redirect("/editions?error=claimed");
    if (message.includes("account not eligible")) redirect("/editions?error=restricted");
    redirect("/editions?error=unavailable");
  }
  revalidatePath("/editions");
  redirect("/editions?claimed=1");
}
