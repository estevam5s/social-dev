"use client";
import { useEffect, useRef, type ReactNode } from "react";
export function Ap({ children, className = "", style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => { const e = r.current!; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { e.classList.add("vis"); o.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" }); o.observe(e); return () => o.disconnect(); }, []);
  return <div ref={r} className={`ap ${className}`} style={style}>{children}</div>;
}
