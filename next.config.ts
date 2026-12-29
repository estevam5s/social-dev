import type { NextConfig } from "next";
const csp = ["default-src 'self'", "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""), "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self' data:", "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"].join("; ");
const config: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [["/auth", "/entrar"], ["/cadastro", "/entrar"], ["/contacts", "/app/pessoas"], ["/notifications", "/app/avisos"], ["/messages", "/app/mensagens"], ["/dev-chat", "/app/salas"], ["/jobs", "/vagas"], ["/configurations", "/app/ajustes"], ["/help", "/perguntas"], ["/analytics", "/app/numeros"], ["/career-guide", "/carreiras"], ["/profile/:id", "/app/pessoas"]].map(([source, destination]) => ({ source, destination, permanent: source !== "/cadastro" }));
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
};
export default config;
