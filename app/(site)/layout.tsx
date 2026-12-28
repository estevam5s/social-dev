import { Topo } from "@/components/topo"; import { Rodape } from "@/components/site"; import { AoTopo } from "@/components/acesso";
export default function L({ children }: { children: React.ReactNode }) { return <><Topo /><main id="c">{children}</main><Rodape /><AoTopo /></>; }
