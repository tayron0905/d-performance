import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { redeemCode } from "@/app/admin/actions";

export default async function RedeemPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  if (!supabase) return <main className="container py-24"><h1 className="text-4xl font-black">DATABASE SETUP<span className="gold">.</span></h1><p className="mt-4 text-zinc-400">Die Datenbankverbindung ist noch nicht eingerichtet.</p></main>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  return <main className="container min-h-screen py-24"><Link href="/" className="eyebrow">D/P PERFORMANCE</Link><h1 className="mt-8 text-5xl font-black">CODE EINLÖSEN<span className="gold">.</span></h1><p className="mt-4 max-w-lg text-sm leading-7 text-zinc-400">Ein Zugangscode kann nur einmal verwendet werden. Nach erfolgreicher Prüfung wird er deinem angemeldeten Konto zugeordnet.</p>{params.error && <p className="mt-6 text-sm text-red-400">Der Code ist ungültig, abgelaufen oder bereits eingelöst.</p>}<form action={redeemCode} className="mt-8 max-w-md space-y-4"><input required name="code" autoComplete="off" placeholder="ZUGANGSCODE" className="field w-full"/><button className="btn-gold w-full">CODE PRÜFEN</button></form></main>;
}
