import { redirect } from "next/navigation"; import { eu } from "@/lib/sessao"; import { Casca } from "@/components/app/casca";
export const dynamic = "force-dynamic"; export const metadata = { title: "Rede", robots: { index: false } };
export default async function L({ children }: { children: React.ReactNode }) { const e = await eu(); if (!e) redirect("/entrar"); return <Casca inicial={e}>{children}</Casca>; }
