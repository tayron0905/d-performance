import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function GuidesPage() {
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: guides } = await supabase.from("build_guides").select("id,title,content,created_at,project_id,edition_claim_id").order("created_at", { ascending: false });
  return <main className="container min-h-screen py-20"><Link href="/" className="eyebrow">D/P PERFORMANCE</Link><p className="eyebrow mt-12">PRIVATE OWNER AREA</p><h1 className="mt-3 text-5xl font-black">BUILD GUIDES<span className="gold">.</span></h1><p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">Geschützte Inhalte für freigeschaltete Besitzerkonten.</p><div className="mt-10 grid gap-4 md:grid-cols-2">{guides?.length ? guides.map(g => <article key={g.id} className="border border-white/10 bg-[#111315] p-7"><p className="eyebrow">PRIVATE DOCUMENT</p><h2 className="mt-3 text-2xl font-bold">{g.title}</h2><p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-zinc-300">{g.content}</p></article>) : <div className="border border-white/10 p-8 text-sm text-zinc-500">Für dieses Konto sind noch keine Guides freigeschaltet. Falls du einen Zugangscode hast, kannst du ihn <Link className="gold underline" href="/redeem">hier einlösen</Link>.</div>}</div><Link className="btn-outline mt-10 inline-flex" href="/redeem">ZUGANGSCODE EINLÖSEN</Link></main>;
}
