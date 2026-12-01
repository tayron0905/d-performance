import Link from "next/link";
import { signIn } from "./actions";

export default async function LoginPage({searchParams}:{searchParams:Promise<{error?:string}>}) {
  const {error}=await searchParams;
  const messages:Record<string,string>={missing:"Bitte E-Mail und Passwort eingeben.",setup:"Der Login wird aktiv, sobald Supabase eingerichtet ist.",invalid:"Anmeldung nicht möglich. Bitte Zugangsdaten prüfen."};
  return <main className="flex min-h-screen items-center justify-center px-6 py-20">
    <div className="w-full max-w-md border border-white/10 bg-[#111315] p-8 sm:p-10">
      <Link href="/" className="text-sm font-black tracking-[.2em]">D<span className="gold">/</span>P<span className="gold">.</span></Link>
      <p className="eyebrow mt-12">PRIVATE ACCESS</p><h1 className="mt-3 text-3xl font-black">MEMBER LOGIN<span className="gold">.</span></h1>
      <p className="mt-3 text-sm leading-6 text-zinc-500">Melde dich mit deinem persönlichen Account an, um auf private Inhalte zuzugreifen.</p>
      <form action={signIn} className="mt-8 space-y-4">
        <label className="block text-xs tracking-widest text-zinc-400">E-MAIL<input required name="email" type="email" autoComplete="email" className="mt-2 w-full border border-white/15 bg-black px-4 py-3 text-sm outline-none focus:border-[#c9a45c]" /></label>
        <label className="block text-xs tracking-widest text-zinc-400">PASSWORT<input required name="password" type="password" autoComplete="current-password" className="mt-2 w-full border border-white/15 bg-black px-4 py-3 text-sm outline-none focus:border-[#c9a45c]" /></label>
        <button className="btn-gold w-full">SICHER ANMELDEN ↗</button>
      </form>
      {error&&<p role="status" className="mt-4 text-xs leading-5 text-[#c9a45c]">{messages[error]||"Es ist ein Fehler aufgetreten."}</p>}
      <Link href="/" className="mt-8 inline-block text-xs text-zinc-500 hover:text-white">← Zurück zur Website</Link>
    </div>
  </main>;
}
