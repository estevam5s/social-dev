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
