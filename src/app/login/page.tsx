import Link from "next/link";
import { signIn, signUp } from "./actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const messages: Record<string, string> = {
    missing: "Bitte E-Mail und Passwort eingeben.",
    setup: "Der Login wird aktiv, sobald Supabase eingerichtet ist.",
    invalid: "Anmeldung nicht möglich. Bitte Zugangsdaten prüfen.",
    confirm: "Dein Konto wurde angelegt. Bitte bestätige zuerst deine E-Mail-Adresse.",
    "signup-input": "Name und E-Mail sind erforderlich. Das Passwort muss mindestens 10 Zeichen haben.",
    signup: "Registrierung nicht möglich. Prüfe deine Angaben oder ob die E-Mail bereits verwendet wird.",
  };
  const input = "mt-2 w-full border border-white/15 bg-black px-4 py-3 text-sm outline-none focus:border-[#c9a45c]";
  return <main className="flex min-h-screen items-center justify-center px-6 py-20"><div className="grid w-full max-w-4xl gap-5 md:grid-cols-2">
    <section className="border border-white/10 bg-[#111315] p-8 sm:p-10"><Link href="/" className="text-sm font-black tracking-[.2em]">D<span className="gold">/</span>P<span className="gold">.</span></Link><p className="eyebrow mt-12">PRIVATE ACCESS</p><h1 className="mt-3 text-3xl font-black">MEMBER LOGIN<span className="gold">.</span></h1><p className="mt-3 text-sm leading-6 text-zinc-500">Melde dich mit deinem persönlichen Account an, um freigeschaltete Inhalte zu sehen.</p><form action={signIn} className="mt-8 space-y-4"><label className="block text-xs tracking-widest text-zinc-400">E-MAIL<input required name="email" type="email" autoComplete="email" className={input}/></label><label className="block text-xs tracking-widest text-zinc-400">PASSWORT<input required name="password" type="password" autoComplete="current-password" className={input}/></label><button className="btn-gold w-full">SICHER ANMELDEN ↗</button></form></section>
    <section className="border border-white/10 bg-[#111315] p-8 sm:p-10"><p className="eyebrow mt-1">JOIN THE COMMUNITY</p><h2 className="mt-3 text-3xl font-black">ACCOUNT ERSTELLEN<span className="gold">.</span></h2><p className="mt-3 text-sm leading-6 text-zinc-500">Registriere dich für private Projektinhalte und Besitzer-Guides.</p><form action={signUp} className="mt-8 space-y-4"><label className="block text-xs tracking-widest text-zinc-400">ANZEIGENAME<input required name="display_name" maxLength={80} autoComplete="name" className={input}/></label><label className="block text-xs tracking-widest text-zinc-400">E-MAIL<input required name="email" type="email" autoComplete="email" className={input}/></label><label className="block text-xs tracking-widest text-zinc-400">PASSWORT · MIN. 10 ZEICHEN<input required name="password" type="password" minLength={10} autoComplete="new-password" className={input}/></label><button className="btn-outline w-full">ACCOUNT ERSTELLEN</button></form><p className="mt-5 text-xs leading-5 text-zinc-600">Die Registrierung kann eine E-Mail-Bestätigung erfordern. Ein Konto allein schaltet keine privaten Inhalte frei.</p></section>
    {error && <p role="status" className="border border-[#c9a45c]/30 p-4 text-xs leading-5 text-[#c9a45c] md:col-span-2">{messages[error] || "Es ist ein Fehler aufgetreten."}</p>}
    <Link href="/" className="text-xs text-zinc-500 hover:text-white md:col-span-2">← Zurück zur Website</Link>
  </div></main>;
}
