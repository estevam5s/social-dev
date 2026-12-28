"use client";
import Link from "next/link"; import { useEffect, useState } from "react";
const K = "sd-on"; let pedido: Promise<boolean> | null = null;
const pergunta = () => (pedido ??= fetch("/api/sessao", { cache: "no-store" }).then((r) => r.json()).then((x) => !!x.on).catch(() => false));
/** Há sessão aberta neste navegador? A lembrança local só evita o botão piscar; quem decide é o servidor. */
export function useSessao() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let vivo = true;
    try { if (localStorage.getItem(K)) setOn(true); } catch { /* sem armazenamento */ }
    pergunta().then((x) => { if (!vivo) return; setOn(x); try { if (x) localStorage.setItem(K, "1"); else localStorage.removeItem(K); } catch { /* sem armazenamento */ } });
    return () => { vivo = false; };
  }, []);
  return on;
}
/** Um botão só: "Entrar" para quem está de fora, "Painel" para quem já entrou. */
export function Acesso({ className, fora = "Entrar", dentro = "Painel" }: { className?: string; fora?: string; dentro?: string }) {
  const on = useSessao(); return <Link className={className} href={on ? "/app" : "/entrar"}>{on ? dentro : fora}</Link>;
}
/** Aparece no meio, embaixo, depois da primeira tela. */
export function AoTopo() {
  const [v, setV] = useState(false);
  useEffect(() => { const f = () => setV(scrollY > innerHeight * 0.8); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  return <button type="button" className={"tpo" + (v ? " on" : "")} tabIndex={v ? 0 : -1} aria-hidden={!v} onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>Voltar ao topo</button>;
}
