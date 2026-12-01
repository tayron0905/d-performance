"use client";

import { useEffect, useState } from "react";

export default function AccessCodeReveal() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("Code wird sicher geladen …");
  useEffect(() => {
    let active = true;
    fetch("/api/admin/reveal-code", { cache: "no-store" })
      .then(async response => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Code nicht verfügbar");
        if (active) { setCode(payload.code); setMessage("Dieser Code wird nur einmal angezeigt. Jetzt kopieren."); }
      })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : "Code nicht verfügbar"); });
    return () => { active = false; };
  }, []);
  return <div className="mt-5 border border-[#c9a45c]/50 bg-[#c9a45c]/10 p-5"><p className="eyebrow">NEUER EINMAL-CODE</p>{code ? <><code className="mt-3 block break-all text-lg text-[#e2c58d]">{code}</code><button className="btn-outline mt-4" onClick={() => navigator.clipboard.writeText(code)}>CODE KOPIEREN</button></> : <p className="mt-3 text-sm text-zinc-300">{message}</p>}</div>;
}
