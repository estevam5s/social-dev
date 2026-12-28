import { UmPost } from "@/components/app/posts"; export default async function P({ params }: { params: Promise<{ id: string }> }) { return <UmPost id={(await params).id} />; }
