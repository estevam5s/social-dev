import { Topo } from "@/components/topo"; import { Rodape } from "@/components/site"; import { AoTopo } from "@/components/acesso";
import Abertura from "@/components/abertura";
export default function L({ children }: { children: React.ReactNode }) { return <><Abertura /><Topo /><main id="c">{children}</main><Rodape /><AoTopo /></>; }
