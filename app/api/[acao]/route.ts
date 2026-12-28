import { NextResponse, type NextRequest } from "next/server";
import { ErroBanco, ler, muda, por, rpc, tira } from "@/lib/db";
import { abre, confereSenha, eu as quem, fecha, guardaSenha, hashAtual, ip, limite } from "@/lib/sessao";
import { LINGUAGENS, TERMOS, type Eu } from "@/lib/tipos";
export const dynamic = "force-dynamic";
type D = Record<string, any>;
class Aviso extends Error { constructor(m: string, public st = 400) { super(m); } }
const R = (x: unknown, status = 200) => NextResponse.json(x ?? {}, { status, headers: { "cache-control": "no-store" } });
const UU = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const id = (v: unknown) => { if (typeof v !== "string" || !UU.test(v)) throw new Aviso("Item não encontrado.", 404); return v; };
const txt = (v: unknown, nome: string, max: number, min = 1) => { const s = typeof v === "string" ? v.replace(/\r\n/g, "\n").trim() : ""; if (s.length < min) throw new Aviso(min > 1 ? `${nome}: escreva pelo menos ${min} caracteres.` : `Preencha: ${nome.toLowerCase()}.`); if (s.length > max) throw new Aviso(`${nome}: o limite é ${max} caracteres.`); return s; };
const opc = (v: unknown, nome: string, max: number) => (typeof v === "string" && v.trim() ? txt(v, nome, max) : null);
const de = (v: unknown, l: readonly string[], nome: string) => { if (!l.includes(v as string)) throw new Aviso(`Escolha: ${nome}.`); return v as string; };
const lista = (v: unknown, max: number) => [...new Set((Array.isArray(v) ? v : String(v ?? "").split(/[,\s]+/)).map((x) => String(x).replace(/^#/, "").toLowerCase().trim().slice(0, 30)).filter(Boolean))].slice(0, max);
const endereco = (v: unknown, nome: string) => { const s = opc(v, nome, 300); if (!s) return null; try { const u = new URL(/^https?:/i.test(s) ? s : "https://" + s); if (u.protocol !== "https:" || !u.hostname.includes(".")) throw 0; return u.toString(); } catch { throw new Aviso(`${nome}: use um endereço que comece com https.`); } };
const pode = async (chave: string, max: number, seg: number, m = "Muitas tentativas. Espere um pouco e tente de novo.") => { if (!(await limite(chave, max, seg))) throw new Aviso(m, 429); };
const email = (v: unknown) => { const s = String(v ?? "").trim().toLowerCase(); if (!/^[^\s@]{1,64}@[^\s@]+\.[a-z]{2,}$/.test(s) || s.length > 160) throw new Aviso("Confira o e-mail."); return s; };
const senhaNova = (v: unknown) => { const s = String(v ?? ""); if (s.length < 10) throw new Aviso("A senha precisa de pelo menos 10 caracteres."); if (s.length > 200) throw new Aviso("Senha longa demais."); if (/^(.)\1+$/.test(s) || /^(1234567890|senha12345|password)/i.test(s)) throw new Aviso("Essa senha é fácil de adivinhar. Escolha outra."); return s; };
const avisa = (u: string, q: string, tipo: string, post_id: string | null = null) => (u === q ? null : por("avisos", { usuario_id: u, quem_id: q, tipo, post_id }));
const donoPost = async (p: string) => { const [x] = await ler("posts", { id: p }, "autor_id"); if (!x) throw new Aviso("Esta publicação não existe mais.", 404); return x.autor_id as string; };
const corpoPost = (d: D) => { const codigo = opc(d.codigo, "Código", 6000); const texto = txt(d.texto, "Texto", 2000); const t = [...texto.matchAll(/#([\p{L}\d_-]{2,30})/gu)].map((m) => m[1]); return { texto, codigo, linguagem: codigo ? de(d.linguagem || "texto", LINGUAGENS, "a linguagem") : null, tags: lista([...lista(d.tags, 5), ...t], 5) }; };

const abertas: Record<string, (d: D) => Promise<unknown>> = {
  async cadastro(d) {
    if (d.empresa_site) return { ok: true };
    await pode("cad:" + (await ip()), 5, 3600);
    const nome = txt(d.nome, "Nome", 60, 2); const usuario = String(d.usuario ?? "").trim().toLowerCase().replace(/^@/, "");
    if (!/^[a-z0-9_]{3,20}$/.test(usuario)) throw new Aviso("Usuário: de 3 a 20 letras minúsculas, números ou _.");
    if (["admin", "socialdev", "suporte", "equipe", "moderacao", "root"].includes(usuario)) throw new Aviso("Esse usuário é reservado.");
    const e = email(d.email); const s = senhaNova(d.senha); if (d.aceite !== true) throw new Aviso("É preciso aceitar os termos e o código de conduta."); if (d.idade !== true) throw new Aviso("O SocialDev é para pessoas com 16 anos ou mais.");
    try { const [u] = await por("usuarios", { nome, usuario, email: e, senha: await guardaSenha(s), cor: Math.floor(Math.random() * 6), aceite_versao: TERMOS }); await abre(u.id); return { ok: true }; }
    catch (x) { if (x instanceof ErroBanco && x.codigo === "23505") throw new Aviso(x.message.includes("usuario") ? "Esse usuário já existe. Tente outro." : "Não foi possível criar a conta com esses dados. Se você já tem uma, entre.", 409); throw x; }
  },
  async entrar(d) {
    const e = String(d.email ?? "").trim().toLowerCase().slice(0, 160); const i = await ip(); await pode("ent:" + i, 20, 900); await pode("ent:" + e, 8, 900);
    const [u] = await ler("usuarios", e.includes("@") ? { email: e } : { usuario: e.replace(/^@/, "") }, "id,senha,bloqueado");
    if (!(await confereSenha(String(d.senha ?? "").slice(0, 200), u?.senha ?? "")) || !u) throw new Aviso("E-mail ou senha não conferem.", 401);
    if (u.bloqueado) throw new Aviso("Esta conta está suspensa por descumprir o código de conduta.", 403);
    await abre(u.id); return { ok: true };
  },
  async sair() { await fecha(); return { ok: true }; },
};
const fechadas: Record<string, (d: D, e: Eu) => Promise<unknown>> = {
  eu: async (_, e) => e,
  feed: (d, e) => rpc("feed", { eu: e.id, p_modo: d.modo ?? "todos", p_tag: d.tag || null, p_autor: d.autor ? id(d.autor) : null, p_busca: d.busca ? String(d.busca).slice(0, 80) : null, p_antes: d.antes || null }),
  assuntos: () => rpc("assuntos"),
  async post(d, e) { const x = await rpc("post", { eu: e.id, p_id: id(d.id) }); if (!x) throw new Aviso("Esta publicação não existe mais.", 404); return x; },
  async publicar(d, e) { await pode("post:" + e.id, 15, 3600, "Você publicou bastante. Espere um pouco."); const [p] = await por("posts", { ...corpoPost(d), autor_id: e.id }); return { id: p.id }; },
  async editar(d, e) { const r = await muda("posts", { id: id(d.id), autor_id: e.id }, { ...corpoPost(d), editado_em: new Date().toISOString() }); if (!r.length) throw new Aviso("Só quem escreveu pode editar.", 403); return { ok: true }; },
  async apagar(d, e) { const r = await tira("posts", e.admin ? { id: id(d.id) } : { id: id(d.id), autor_id: e.id }); if (!r.length) throw new Aviso("Só quem escreveu pode apagar.", 403); return { ok: true }; },
  async curtir(d, e) { const p = id(d.id); if (d.on) { const a = await donoPost(p); const n = await por("curtidas", { post_id: p, usuario_id: e.id }, true); if (n.length) await avisa(a, e.id, "curtida", p); } else await tira("curtidas", { post_id: p, usuario_id: e.id }); return { ok: true }; },
  async salvar(d, e) { const p = id(d.id); if (d.on) { await donoPost(p); await por("salvos", { post_id: p, usuario_id: e.id }, true); } else await tira("salvos", { post_id: p, usuario_id: e.id }); return { ok: true }; },
  async comentar(d, e) { await pode("com:" + e.id, 60, 3600); const p = id(d.id); const a = await donoPost(p); await por("comentarios", { post_id: p, autor_id: e.id, texto: txt(d.texto, "Comentário", 1000) }); await avisa(a, e.id, "comentario", p); return { ok: true }; },
  async apagar_comentario(d, e) { const r = await tira("comentarios", e.admin ? { id: id(d.id) } : { id: id(d.id), autor_id: e.id }); if (!r.length) throw new Aviso("Só quem escreveu pode apagar.", 403); return { ok: true }; },
  pessoas: (d, e) => rpc("pessoas", { eu: e.id, p_busca: d.busca ? String(d.busca).replace(/[%_\\]/g, "").slice(0, 60) : null, p_modo: d.modo ?? "todos" }),
  async perfil(d, e) { const x = await rpc("perfil", { eu: e.id, p_usuario: String(d.usuario ?? "") }); if (!x) throw new Aviso("Perfil não encontrado.", 404); return x; },
  async seguir(d, e) { const s = id(d.id); if (s === e.id) throw new Aviso("Você não pode seguir a si."); if (d.on) { await pode("seg:" + e.id, 100, 3600); const n = await por("seguidores", { quem: e.id, segue: s }, true); if (n.length) await avisa(s, e.id, "seguidor"); } else await tira("seguidores", { quem: e.id, segue: s }); return { ok: true }; },
  avisos: (_, e) => rpc("avisos_de", { eu: e.id }),
  async ler_avisos(_, e) { await muda("avisos", { usuario_id: e.id, lido: false }, { lido: true }); return { ok: true }; },
  async limpar_avisos(_, e) { await tira("avisos", { usuario_id: e.id }); return { ok: true }; },
  conversas: (_, e) => rpc("conversas_de", { eu: e.id }),
  async abrir_conversa(d, e) { const o = id(d.id); if (o === e.id) throw new Aviso("Escolha outra pessoa."); const [u] = await ler("usuarios", { id: o }, "senha"); if (!u || u.senha === "!") throw new Aviso("Esta conta não recebe mensagens."); await pode("conv:" + e.id, 30, 3600); return { id: await rpc("abrir_conversa", { eu: e.id, outro: o }) }; },
  async conversa(d, e) { const x = await rpc("ler_conversa", { eu: e.id, p_id: id(d.id) }); if (!x) throw new Aviso("Conversa não encontrada.", 404); return x; },
  async enviar(d, e) { await pode("msg:" + e.id, 120, 600); if (!(await rpc("enviar", { eu: e.id, p_id: id(d.id), p_texto: txt(d.texto, "Mensagem", 2000) }))) throw new Aviso("Conversa não encontrada.", 404); return { ok: true }; },
  salas: () => rpc("salas_lista"),
  sala: (d, e) => rpc("sala", { eu: e.id, p_id: String(d.id ?? "") }),
  async falar(d, e) { await pode("sala:" + e.id, 40, 300, "Devagar. Espere alguns segundos."); const [s] = await ler("salas", { id: String(d.id ?? "") }, "id"); if (!s) throw new Aviso("Sala não encontrada.", 404); await por("sala_mensagens", { sala_id: s.id, autor_id: e.id, texto: txt(d.texto, "Mensagem", 2000), codigo: d.codigo === true }); return { ok: true }; },
  async apagar_fala(d, e) { const n = Number(d.id); if (!Number.isSafeInteger(n)) throw new Aviso("Mensagem não encontrada.", 404); const r = await tira("sala_mensagens", e.admin ? { id: n } : { id: n, autor_id: e.id }); if (!r.length) throw new Aviso("Só quem escreveu pode apagar.", 403); return { ok: true }; },
  async criar_sala(d, e) { await pode("nsala:" + e.id, 3, 86400, "Você já criou três salas hoje."); const nome = txt(d.nome, "Nome da sala", 30, 3); const sid = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); if (sid.length < 3) throw new Aviso("Use letras ou números no nome."); try { await por("salas", { id: sid, nome, descricao: txt(d.descricao, "Descrição", 140, 10), criado_por: e.id }); } catch (x) { if (x instanceof ErroBanco && x.codigo === "23505") throw new Aviso("Já existe uma sala com esse nome.", 409); throw x; } return { id: sid }; },
  vagas: (_, e) => rpc("vagas_lista", { eu: e.id }),
  async criar_vaga(d, e) { await pode("vaga:" + e.id, 5, 86400, "O limite é de cinco vagas por dia."); const link = endereco(d.link, "Link da vaga"); if (!link) throw new Aviso("Informe o link para se candidatar."); await por("vagas", { autor_id: e.id, titulo: txt(d.titulo, "Título", 90, 4), empresa: txt(d.empresa, "Empresa", 60, 2), cidade: opc(d.cidade, "Cidade", 60), modelo: de(d.modelo, ["remoto", "hibrido", "presencial"], "o modelo"), contrato: de(d.contrato, ["clt", "pj", "estagio", "freela"], "o contrato"), nivel: de(d.nivel, ["estagio", "junior", "pleno", "senior"], "o nível"), faixa: opc(d.faixa, "Faixa", 60), tags: lista(d.tags, 6), link, texto: txt(d.texto, "Descrição", 3000, 40) }); return { ok: true }; },
  async apagar_vaga(d, e) { const r = await tira("vagas", e.admin ? { id: id(d.id) } : { id: id(d.id), autor_id: e.id }); if (!r.length) throw new Aviso("Só quem publicou pode apagar.", 403); return { ok: true }; },
  numeros: (_, e) => rpc("numeros", { eu: e.id }),
  async salvar_perfil(d, e) {
    let foto: string | null | undefined = d.foto === undefined ? undefined : null; if (typeof d.foto === "string") { if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(d.foto) || d.foto.length > 60000) throw new Aviso("Não consegui usar essa foto."); foto = d.foto; }
    await muda("usuarios", { id: e.id }, { nome: txt(d.nome, "Nome", 60, 2), cargo: opc(d.cargo, "Ocupação", 60), empresa: opc(d.empresa, "Empresa ou escola", 60), cidade: opc(d.cidade, "Cidade", 60), bio: opc(d.bio, "Sobre você", 400), github: endereco(d.github, "GitHub"), linkedin: endereco(d.linkedin, "LinkedIn"), site: endereco(d.site, "Site"), habilidades: lista(typeof d.habilidades === "string" ? d.habilidades.split(",") : d.habilidades, 20), cor: Math.min(5, Math.max(0, Number(d.cor) || 0)), ...(foto === undefined ? {} : { foto }) }); return { ok: true };
  },
  async trajeto(d, e) { const x = { usuario_id: e.id, tipo: de(d.tipo, ["trabalho", "formacao", "projeto"], "o tipo"), titulo: txt(d.titulo, "Título", 90, 2), lugar: opc(d.lugar, "Lugar", 90), inicio: opc(d.inicio, "Início", 7), fim: opc(d.fim, "Fim", 7), texto: opc(d.texto, "Descrição", 600), link: endereco(d.link, "Link") }; if (d.id) await muda("trajetoria", { id: id(d.id), usuario_id: e.id }, x); else { if ((await ler("trajetoria", { usuario_id: e.id }, "id")).length >= 40) throw new Aviso("O limite é de 40 itens."); await por("trajetoria", x); } return { ok: true }; },
  async apagar_trajeto(d, e) { await tira("trajetoria", { id: id(d.id), usuario_id: e.id }); return { ok: true }; },
  async sessoes(_, e) { const h = await hashAtual(); return (await ler("sessoes", { usuario_id: e.id })).map((s) => ({ id: s.hash.slice(0, 16), aparelho: s.aparelho, criado_em: s.criado_em, atual: s.hash === h })).sort((a, b) => Number(b.atual) - Number(a.atual)); },
  async encerrar_outras(_, e) { const h = await hashAtual(); for (const s of await ler("sessoes", { usuario_id: e.id }, "hash")) if (s.hash !== h) await tira("sessoes", { hash: s.hash }); return { ok: true }; },
  async trocar_senha(d, e) { await pode("sen:" + e.id, 6, 900); const [u] = await ler("usuarios", { id: e.id }, "senha"); if (!(await confereSenha(String(d.atual ?? ""), u.senha))) throw new Aviso("A senha atual não confere.", 403); await muda("usuarios", { id: e.id }, { senha: await guardaSenha(senhaNova(d.nova)) }); return fechadas.encerrar_outras(d, e); },
  meus_dados: (_, e) => rpc("meus_dados", { eu: e.id }),
  async apagar_conta(d, e) { await pode("del:" + e.id, 6, 900); const [u] = await ler("usuarios", { id: e.id }, "senha"); if (!(await confereSenha(String(d.senha ?? ""), u.senha))) throw new Aviso("A senha não confere.", 403); await fecha(); await tira("usuarios", { id: e.id }); return { ok: true }; },
  async denunciar(d, e) { await pode("den:" + e.id, 15, 3600); await por("denuncias", { quem: e.id, tipo: de(d.tipo, ["post", "comentario", "usuario", "vaga", "sala"], "o que denunciar"), alvo: txt(d.alvo, "Alvo", 60), motivo: txt(d.motivo, "Motivo", 400, 3) }); return { ok: true }; },
};
const deAdmin: typeof fechadas = {
  denuncias: () => rpc("denuncias_abertas"),
  async resolver(d) { await muda("denuncias", { id: Number(d.id) || 0 }, { resolvida: true }); return { ok: true }; },
  async suspender(d, e) { const u = String(d.usuario ?? ""); if (u === e.usuario) throw new Aviso("Você não pode suspender a própria conta."); const r = await muda("usuarios", { usuario: u }, { bloqueado: d.on !== false }); if (r[0]) await tira("sessoes", { usuario_id: r[0].id }); return { ok: true }; },
};
export async function POST(req: NextRequest, { params }: { params: Promise<{ acao: string }> }) {
  const { acao } = await params;
  try {
    const o = req.headers.get("origin"); if (!o || new URL(o).host !== req.headers.get("host")) return R({ erro: "Origem não permitida." }, 403);
    if (Number(req.headers.get("content-length") ?? 0) > 90000) return R({ erro: "Conteúdo grande demais." }, 413);
    const d = (await req.json().catch(() => ({}))) as D;
    if (Object.hasOwn(abertas, acao)) return R(await abertas[acao](d));
    const e = await quem(); if (!e) return R({ erro: "Entre para continuar." }, 401);
    if (Object.hasOwn(fechadas, acao)) return R(await fechadas[acao](d, e));
    if (Object.hasOwn(deAdmin, acao)) return e.admin ? R(await deAdmin[acao](d, e)) : R({ erro: "Só a moderação acessa." }, 403);
    return R({ erro: "Ação desconhecida." }, 404);
  } catch (x) {
    if (x instanceof Aviso) return R({ erro: x.message }, x.st);
    console.error(acao, x instanceof Error ? x.message : x);
    return R({ erro: "O serviço falhou agora. Tente de novo em instantes." }, 503);
  }
}
