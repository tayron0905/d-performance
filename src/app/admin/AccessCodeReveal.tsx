"use client";

import { useState } from "react";

export default function AccessCodeReveal() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function revealCode() {
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/reveal-code", { method: "POST", cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Code nicht verfügbar");
      setCode(payload.code);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Code nicht verfügbar");
    } finally {
      setLoading(false);
    }
  }

  return <div className="mt-5 border border-[#c9a45c]/50 bg-[#c9a45c]/10 p-5"><p className="eyebrow">NEUER EINMAL-CODE</p>{code ? <><code className="mt-3 block break-all text-lg text-[#e2c58d]">{code}</code><button className="btn-outline mt-4" onClick={() => navigator.clipboard.writeText(code)}>CODE KOPIEREN</button></> : <><p className="mt-3 text-sm text-zinc-300">{message || "Der Code wird erst beim Anzeigen aus dem geschützten Speicher abgerufen."}</p><button className="btn-gold mt-4" onClick={revealCode} disabled={loading}>{loading ? "WIRD GELADEN …" : "CODE JETZT ANZEIGEN"}</button></>}</div>;
}
