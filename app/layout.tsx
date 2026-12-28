import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE ?? "https://social-dev-seven-kappa.vercel.app"),
  title: { default: "SocialDev, a rede de quem faz tecnologia", template: "%s | SocialDev" },
  description: "Rede social em português para quem desenvolve, desenha e aprende tecnologia: publicações com código, salas, vagas, trilhas de carreira e mensagens.",
  openGraph: { type: "website", locale: "pt_BR", siteName: "SocialDev", images: ["/og.png"] }, twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#161417" };
export default function L({ children }: { children: React.ReactNode }) { return <html lang="pt-BR"><body><a className="pula" href="#c">Ir para o conteúdo</a>{children}</body></html>; }
