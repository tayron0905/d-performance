import { createClient } from "@/lib/supabase/server";
const projects = [
  { no: "01", name: "AUDI RS6", spec: "PERFORMANCE / AVANT", detail: "Kraft. Präzision. Alltagstauglichkeit.", tag: "IN PLANUNG", tone: "from-zinc-800 via-zinc-950 to-black" },
  { no: "02", name: "BMW M3", spec: "COMPETITION / TRACK", detail: "Entwickelt für die perfekte Linie.", tag: "KONZEPT", tone: "from-neutral-700 via-zinc-950 to-black" },
  { no: "03", name: "PORSCHE 911", spec: "CARRERA / SPORT", detail: "Ikonische Form, neu gedacht.", tag: "VORSCHAU", tone: "from-stone-700 via-zinc-950 to-black" },
];

function Mark() {
  return <a href="#" className="text-xl font-black tracking-[.22em]">D<span className="gold">/</span>P<span className="gold">.</span></a>;
}

export default async function Home() {
  const supabase = await createClient();
  const { data: liveProjects } = supabase
    ? await supabase.from("projects").select("id,title,vehicle,description,status,sort_order").eq("is_published", true).order("sort_order")
    : { data: null };
  const { data: liveEditions } = supabase
    ? await supabase.from("editions").select("title,total_copies,allocated_copies,is_open").eq("is_open", true).order("created_at", { ascending: false }).limit(1).maybeSingle()
    : { data: null };
  const displayProjects = liveProjects?.length
    ? liveProjects.map((p, i) => ({
        no: String(i + 1).padStart(2, "0"),
        name: p.title.toUpperCase(),
        spec: p.vehicle.toUpperCase(),
        detail: p.description,
        tag: p.status.toUpperCase(),
        tone: ["from-zinc-800 via-zinc-950 to-black", "from-neutral-700 via-zinc-950 to-black", "from-stone-700 via-zinc-950 to-black"][i % 3],
      }))
    : projects;
  return <main className="min-h-screen overflow-hidden">
    <header className="fixed inset-x-0 top-0 z-30 border-b border-white/10 bg-black/75 backdrop-blur-xl">
      <div className="container flex h-[76px] items-center justify-between">
        <Mark />
        <nav className="hidden items-center gap-9 text-[10px] font-bold tracking-[.18em] text-zinc-300 md:flex">
          <a className="hover:text-[#c9a45c]" href="#philosophie">PHILOSOPHIE</a><a className="hover:text-[#c9a45c]" href="#projekte">PROJEKTE</a><a className="hover:text-[#c9a45c]" href="#editions">LIMITED EDITIONS</a><a className="hover:text-[#c9a45c]" href="#kontakt">KONTAKT</a>
        </nav>
        <div className="flex items-center gap-3"><a href="/login" className="hidden text-[10px] font-bold tracking-[.16em] text-zinc-300 hover:text-[#c9a45c] sm:inline">MEMBER LOGIN</a><a href="#projekte" className="btn-outline">ENTDECKEN <span className="ml-3 gold">↗</span></a></div>
      </div>
    </header>

    <section className="relative flex min-h-[760px] items-center border-b border-white/10 pt-20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_42%,#65502b55_0%,transparent_38%),linear-gradient(115deg,#090a0b_20%,#151515_65%,#080909)]" />
      <div className="absolute right-[-8%] top-[18%] h-[440px] w-[65%] -skew-x-12 border border-white/[0.06] bg-gradient-to-br from-white/[0.07] to-transparent" />
      <div className="absolute right-[5%] top-[25%] hidden h-[340px] w-[48%] items-center justify-center lg:flex">
        <div className="relative h-full w-full">
          <div className="absolute inset-x-0 bottom-10 h-24 rounded-[100%] bg-black/80 blur-2xl" />
          <div className="absolute bottom-20 left-[8%] h-28 w-[84%] -skew-x-[18deg] rounded-[48%_30%_22%_28%] border border-[#d1b276]/35 bg-gradient-to-b from-zinc-500/60 via-zinc-800 to-zinc-950 shadow-[0_35px_80px_#000]" />
          <div className="absolute bottom-[170px] left-[28%] h-20 w-[42%] -skew-x-[25deg] rounded-t-[90%] border border-white/15 bg-gradient-to-br from-zinc-500/70 to-zinc-950" />
          <div className="absolute bottom-[175px] left-[35%] h-12 w-[28%] -skew-x-[25deg] rounded-t-full bg-black/70" />
          <div className="absolute bottom-[102px] left-[12%] h-2 w-20 rounded-full bg-[#f3d9a1] shadow-[0_0_22px_#f3d9a1]" />
          <div className="absolute bottom-[102px] right-[8%] h-2 w-16 rounded-full bg-red-500 shadow-[0_0_22px_#ef4444]" />
          <div className="absolute bottom-[58px] left-[22%] h-20 w-20 rounded-full border-[10px] border-zinc-700 bg-black shadow-[inset_0_0_0_5px_#171717]" />
          <div className="absolute bottom-[58px] right-[15%] h-20 w-20 rounded-full border-[10px] border-zinc-700 bg-black shadow-[inset_0_0_0_5px_#171717]" />
        </div>
      </div>
      <div className="container relative z-10 pb-24">
        <p className="eyebrow mb-7">AUTOMOTIVE CULTURE · EST. 2025</p>
        <h1 className="max-w-3xl text-6xl font-black leading-[.94] tracking-[-.055em] sm:text-7xl lg:text-[100px]">BUILT FOR<br/><span className="gold">THE</span> PASSION.</h1>
        <p className="mt-8 max-w-md text-sm leading-7 text-zinc-400">Mehr als Leistung. Eine Plattform für außergewöhnliche Fahrzeugprojekte, kompromisslose Details und echte Begeisterung für Automotive Engineering.</p>
        <div className="mt-9 flex flex-wrap gap-3"><a className="btn-gold" href="#projekte">PROJEKTE ENTDECKEN <span className="ml-4">↗</span></a><a className="btn-outline" href="#philosophie">UNSERE PHILOSOPHIE</a></div>
        <div className="mt-20 flex items-center gap-5 text-[9px] tracking-[.22em] text-zinc-500"><span className="h-px w-12 bg-[#c9a45c]"/><span>SCROLL TO EXPLORE</span><span className="text-[#c9a45c]">↓</span></div>
      </div>
      <div className="absolute bottom-0 right-0 hidden border-l border-t border-white/10 px-8 py-5 text-right md:block"><p className="eyebrow">D/P STANDARD</p><p className="mt-1 text-xs tracking-widest text-zinc-400">DETAIL IS EVERYTHING.</p></div>
    </section>

    <section id="philosophie" className="container grid gap-12 py-28 md:grid-cols-[.8fr_1.2fr]">
      <div><p className="eyebrow">01 / DIE PHILOSOPHIE</p><h2 className="mt-5 text-4xl font-bold leading-tight tracking-tight">PERFORMANCE<br/>IST EIN <span className="gold">GEFÜHL.</span></h2></div>
      <div className="max-w-xl"><p className="text-lg leading-8 text-zinc-300">Wir glauben an Fahrzeuge mit Charakter. An durchdachte Konzepte, saubere Umsetzung und Details, die den Unterschied machen.</p><p className="mt-5 text-sm leading-7 text-zinc-500">D-PERFORMANCE bündelt Projekte, Inspiration und Wissen rund um individuelle Fahrzeugkultur. Jedes Projekt erzählt seine eigene Geschichte. Jedes Detail hat einen Grund.</p></div>
    </section>

    <section id="projekte" className="border-y border-white/10 bg-[#0d0e0f] py-24">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-6"><div><p className="eyebrow">02 / SELECTED BUILDS</p><h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">PROJEKTE<span className="gold">.</span></h2></div><p className="max-w-xs text-sm leading-6 text-zinc-500">Ausgewählte Fahrzeugkonzepte. Von der ersten Idee bis zum letzten Detail.</p></div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {displayProjects.map((p) => <article key={p.no} className="group border border-white/10 bg-[#111315]">
            <div className={`relative flex h-56 items-end overflow-hidden bg-gradient-to-br ${p.tone} p-6`}><span className="absolute right-5 top-4 text-6xl font-black text-white/[0.06]">{p.no}</span><div className="absolute bottom-12 left-8 h-14 w-[78%] -skew-x-12 rounded-[50%_30%_20%_25%] border border-white/20 bg-gradient-to-b from-zinc-500/60 to-black shadow-2xl transition-transform group-hover:translate-x-2"/><div className="absolute bottom-8 left-[22%] h-10 w-10 rounded-full border-[6px] border-zinc-600 bg-black"/><div className="absolute bottom-8 right-[18%] h-10 w-10 rounded-full border-[6px] border-zinc-600 bg-black"/><span className="relative z-10 text-[9px] font-bold tracking-[.2em] text-[#e2c58d]">{p.tag}</span></div>
            <div className="p-6"><p className="eyebrow">{p.spec}</p><h3 className="mt-3 text-2xl font-black tracking-wide">{p.name}<span className="gold">.</span></h3><p className="mt-2 text-xs text-zinc-500">{p.detail}</p><div className="mt-6 border-t border-white/10 pt-4 text-[10px] tracking-[.16em] text-zinc-400">PROJEKT ANSEHEN <span className="float-right gold">↗</span></div></div>
          </article>)}
        </div>
      </div>
    </section>

    <section id="editions" className="container grid gap-10 py-24 md:grid-cols-2 md:items-center">
      <div><p className="eyebrow">03 / EXCLUSIVE RELEASES</p><h2 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">NICHT FÜR<br/><span className="gold">JEDEN.</span></h2><p className="mt-6 max-w-md text-sm leading-7 text-zinc-400">Limitierte Editionen mit nummerierten Exemplaren. Jeder Release erhält eine eindeutige Seriennummer und einen privaten Bereich für Besitzer.</p><a className="btn-outline mt-8" href="/editions">MEHR ERFAHREN <span className="ml-3 gold">↗</span></a></div>
      <div className="relative border border-[#c9a45c]/30 bg-gradient-to-br from-[#c9a45c]/10 to-transparent p-10"><div className="absolute right-7 top-6 text-5xl font-black text-[#c9a45c]/10">LIMITED</div><p className="eyebrow">{liveEditions?.title.toUpperCase() || "D/P PRIVATE COLLECTION"}</p><div className="my-12 border-y border-[#c9a45c]/25 py-8 text-center"><p className="text-[10px] tracking-[.3em] text-zinc-500">YOUR NUMBER. YOUR BUILD.</p><p className="mt-3 text-6xl font-black tracking-tight">{liveEditions ? String(liveEditions.allocated_copies).padStart(3, "0") : "001"}<span className="gold">/</span>{liveEditions ? String(liveEditions.total_copies).padStart(3, "0") : "100"}</p></div><p className="text-center text-[10px] tracking-[.2em] text-zinc-500">INDIVIDUAL · NUMBERED · EXCLUSIVE</p></div>
    </section>

    <section id="kontakt" className="border-t border-white/10 bg-[#0d0e0f] py-20"><div className="container flex flex-col justify-between gap-8 md:flex-row md:items-end"><div><p className="eyebrow">04 / STAY CONNECTED</p><h2 className="mt-4 text-4xl font-bold">DAS NÄCHSTE KAPITEL<br/>BEGINNT <span className="gold">HIER.</span></h2></div><a className="btn-gold" href="#projekte">PROJEKTE ENTDECKEN ↗</a></div></section>
    <footer className="container flex flex-col gap-4 py-8 text-[10px] tracking-wider text-zinc-600 sm:flex-row sm:items-center sm:justify-between"><Mark/><p>© {new Date().getFullYear()} D-PERFORMANCE. ALL RIGHTS RESERVED.</p><p>UNABHÄNGIGES FANPROJEKT · KEINE HERSTELLER-AFFILIATION</p></footer>
  </main>;
}
