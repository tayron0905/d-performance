import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { claimEdition } from "./actions";

export default async function EditionsPage({ searchParams }: { searchParams: Promise<{ error?: string; claimed?: string }> }) {
  const supabase = await createClient();
  const { data: editions } = supabase
    ? await supabase.from("editions").select("id,slug,title,total_copies,allocated_copies,is_open").eq("is_open", true).order("created_at", { ascending: false })
    : { data: null };
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const { data: claims } = supabase && user
    ? await supabase.from("edition_claims").select("id,edition_id,serial_number").eq("owner_id", user.id)
    : { data: null };
  const params = await searchParams;
  const messages: Record<string, string> = {
    setup: "Die Datenbank ist noch nicht verbunden.",
    invalid: "Diese Edition konnte nicht zugeordnet werden.",
    soldout: "Diese Edition ist bereits vollständig vergeben.",
    claimed: "Du hast bereits einen Platz in dieser Edition.",
    restricted: "Dein Konto kann derzeit keine Edition beanspruchen.",
    unavailable: "Diese Edition ist aktuell nicht verfügbar.",
  };
  return <main className="container min-h-screen py-20"><Link href="/" className="eyebrow">D/P PERFORMANCE</Link><p className="eyebrow mt-12">NUMBERED RELEASES</p><h1 className="mt-3 text-5xl font-black">LIMITED EDITIONS<span className="gold">.</span></h1><p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">Jede Vergabe wird serverseitig nummeriert. Die Datenbank schützt die Seriennummern vor Doppelvergaben, auch wenn mehrere Personen gleichzeitig teilnehmen.</p>
    {params.claimed && <p className="mt-7 border border-emerald-500/30 p-4 text-sm text-emerald-300">Deine Vergabe wurde erfolgreich registriert.</p>}
    {params.error && <p className="mt-7 border border-red-500/30 p-4 text-sm text-red-300">{messages[params.error] || "Es ist ein Fehler aufgetreten."}</p>}
    {claims?.length ? <section className="mt-10 border border-[#c9a45c]/30 bg-[#c9a45c]/5 p-6"><p className="eyebrow">YOUR COLLECTION</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{claims.map(c=><div key={c.id} className="border border-white/10 bg-black/30 p-5"><p className="text-xs text-zinc-500">SERIAL NUMBER</p><p className="mt-2 text-3xl font-black">{String(c.serial_number).padStart(3,"0")}</p></div>)}</div></section> : null}
    <div className="mt-10 grid gap-5 md:grid-cols-2">{editions?.length ? editions.map(e=><article key={e.id} className="border border-white/10 bg-[#111315] p-7"><p className="eyebrow">D/P EXCLUSIVE RELEASE</p><h2 className="mt-3 text-2xl font-black">{e.title}</h2><p className="mt-3 text-sm text-zinc-400">{e.allocated_copies} von {e.total_copies} Exemplaren vergeben</p><div className="mt-5 h-1.5 overflow-hidden bg-white/10"><div className="h-full bg-[#c9a45c]" style={{ width: `${Math.min(100, (e.allocated_copies / e.total_copies) * 100)}%` }}/></div>{user ? <form action={claimEdition} className="mt-7"><input type="hidden" name="edition_id" value={e.id}/><button className="btn-gold w-full" disabled={e.allocated_copies >= e.total_copies}>MEINE NUMMER SICHERN</button></form> : <Link className="btn-outline mt-7 inline-flex" href="/login">ANMELDEN ZUR TEILNAHME</Link>}</article>) : <div className="border border-white/10 p-8 text-sm text-zinc-500 md:col-span-2">Aktuell sind keine Editionen zur Vergabe geöffnet.</div>}</div><Link href="/" className="btn-outline mt-10 inline-flex">ZUR STARTSEITE</Link></main>;
}
