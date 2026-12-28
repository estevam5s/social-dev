import { Topo } from "@/components/topo"; import { Rodape } from "@/components/site";
export default function L({ children }: { children: React.ReactNode }) { return <><Topo /><main id="c">{children}</main><Rodape /></>; }
