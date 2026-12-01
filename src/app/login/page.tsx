"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export default function LoginPage() {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if(!url||!key){setMessage("Der Login wird aktiv, sobald Supabase eingerichtet ist.");setBusy(false);return;}
    const client=createClient(url,key);
    const {error}=await client.auth.signInWithPassword({email,password});
    setMessage(error?.message ?? "Anmeldung erfolgreich. Bitte öffne den geschützten Bereich erneut.");
    setBusy(false);
  }
  return <main className="flex min-h-screen items-center justify-center px-6 py-20">
    <div className="w-full max-w-md border border-white/10 bg-[#111315] p-8 sm:p-10">
      <Link href="/" className="text-sm font-black tracking-[.2em]">D<span className="gold">/</span>P<span className="gold">.</span></Link>
      <p className="eyebrow mt-12">PRIVATE ACCESS</p><h1 className="mt-3 text-3xl font-black">MEMBER LOGIN<span className="gold">.</span></h1>
      <p className="mt-3 text-sm leading-6 text-zinc-500">Melde dich mit deinem persönlichen Account an, um auf private Inhalte zuzugreifen.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block text-xs tracking-widest text-zinc-400">E-MAIL<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full border border-white/15 bg-black px-4 py-3 text-sm outline-none focus:border-[#c9a45c]" /></label>
        <label className="block text-xs tracking-widest text-zinc-400">PASSWORT<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full border border-white/15 bg-black px-4 py-3 text-sm outline-none focus:border-[#c9a45c]" /></label>
        <button disabled={busy} className="btn-gold w-full disabled:opacity-50">{busy?"BITTE WARTEN…":"SICHER ANMELDEN ↗"}</button>
      </form>
      {message&&<p role="status" className="mt-4 text-xs leading-5 text-[#c9a45c]">{message}</p>}
      <Link href="/" className="mt-8 inline-block text-xs text-zinc-500 hover:text-white">← Zurück zur Website</Link>
    </div>
  </main>;
}
