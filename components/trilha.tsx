"use client";
import { useEffect, useState } from "react";
export function Trilha({ id, base, depois, cor }: { id: string; base: string[]; depois: string[]; cor: string }) {
  const k = "sd-trilha-" + id; const [f, setF] = useState<string[]>([]); useEffect(() => { try { setF(JSON.parse(localStorage.getItem(k) ?? "[]")); } catch {} }, [k]);
  const m = (x: string) => setF((v) => { const n = v.includes(x) ? v.filter((y) => y !== x) : [...v, x]; try { localStorage.setItem(k, JSON.stringify(n)); } catch {} return n; });
  const tot = base.length + depois.length, p = Math.round((f.length / tot) * 100);
  return <div className="bd mt" style={{ borderColor: "#111" }}><div className="cbh"><h2 style={{ fontSize: 38 }}>O que estudar, em ordem</h2><b>{f.length} de {tot}</b></div><div role="progressbar" aria-label="Progresso na trilha" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} style={{ height: 12, borderRadius: 9, background: "#eee", overflow: "hidden" }}><div style={{ width: `${p}%`, height: "100%", background: cor, borderRight: p ? "2px solid #111" : 0, transition: "width .4s" }} /></div><div className="g2 mts">{([["Comece por aqui", base], ["Depois", depois]] as const).map(([t, l]) => <div key={t}><h3 style={{ marginBottom: 14 }}>{t}</h3>{l.map((x) => <label key={x} className="ckk" style={{ fontSize: 18, marginBottom: 12, cursor: "pointer" }}><input type="checkbox" checked={f.includes(x)} onChange={() => m(x)} />{x}</label>)}</div>)}</div><p style={{ color: "var(--cz)", fontSize: 15, marginTop: 12 }}>As marcações ficam só neste navegador.</p></div>;
}
