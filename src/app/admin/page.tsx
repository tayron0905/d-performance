import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase=await createClient();
  if(!supabase) return <main className="container py-24"><p className="eyebrow">D/P CONTROL</p><h1 className="mt-4 text-4xl font-black">ADMIN SETUP<span className="gold">.</span></h1><p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">Verbinde zuerst ein Supabase-Projekt und spiele die Migration aus <code>supabase/migrations</code> ein. Danach kann der Adminbereich mit deinem Admin-Profil freigeschaltet werden.</p><Link className="btn-outline mt-8" href="/">ZUR STARTSEITE</Link></main>;
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:profile}=await supabase.from("profiles").select("role,display_name").eq("id",user.id).maybeSingle();
  if(profile?.role!=="admin") return <main className="container py-24"><p className="eyebrow">PRIVATE AREA</p><h1 className="mt-4 text-4xl font-black">KEIN ADMINZUGRIFF<span className="gold">.</span></h1><p className="mt-4 text-sm text-zinc-400">Dein Account ist angemeldet, besitzt aber keine Admin-Berechtigung.</p><Link className="btn-outline mt-8" href="/">ZUR STARTSEITE</Link></main>;
  const [{count:projects},{count:editions},{count:claims}] = await Promise.all([
    supabase.from("projects").select("*",{count:"exact",head:true}),
    supabase.from("editions").select("*",{count:"exact",head:true}),
    supabase.from("edition_claims").select("*",{count:"exact",head:true}),
  ]);
  return <main className="min-h-screen"><header className="border-b border-white/10"><div className="container flex h-20 items-center justify-between"><Link href="/" className="font-black tracking-[.2em]">D<span className="gold">/</span>P. CONTROL</Link><span className="text-xs text-zinc-500">{profile.display_name||user.email}</span></div></header><div className="container py-16"><p className="eyebrow">ADMIN DASHBOARD</p><h1 className="mt-3 text-5xl font-black">ÜBERSICHT<span className="gold">.</span></h1><div className="mt-10 grid gap-4 sm:grid-cols-3">{[["PROJEKTE",projects],["LIMITED EDITIONS",editions],["VERGABEN",claims]].map(([label,value])=><div key={String(label)} className="border border-white/10 bg-[#111315] p-7"><p className="eyebrow">{label}</p><p className="mt-4 text-4xl font-black">{value??0}</p></div>)}</div><p className="mt-10 max-w-2xl text-sm leading-7 text-zinc-500">Die geschützte Adminoberfläche ist mit der Datenbank verbunden. Projekt- und Editionsverwaltung, Zugangscode-Erstellung und Datei-Uploads werden in den nächsten Ausbauschritten ergänzt.</p></div></main>;
}
