import { VerPerfil } from "@/components/app/resto"; export default async function P({ params }: { params: Promise<{ usuario: string }> }) { return <VerPerfil usuario={(await params).usuario} />; }
