<p align="center"><img src="app/icon.svg" width="84" alt=""></p>
<h1 align="center">SocialDev</h1>
<p align="center">Rede social em português para quem desenvolve, desenha e aprende tecnologia.<br><a href="https://social-dev-seven-kappa.vercel.app">social-dev-seven-kappa.vercel.app</a></p>

## O que tem

- **Site**: recursos, 12 trilhas de carreira com progresso e teste de afinidade, 6 guias, vagas públicas, código de conduta, perguntas, privacidade e termos.
- **Rede**: publicações com código, assuntos, comentários, curtidas, salvos, perfis com trajetória, seguir, mensagens, salas, vagas, avisos, números, ajustes e moderação.
- **Dados da pessoa**: baixar tudo, encerrar sessões e apagar a conta na hora.

## Como funciona

Next.js 16 e React 19, CSS puro. O navegador só fala com `/api/<ação>`; o servidor confere a sessão e consulta o PostgreSQL pelo PostgREST com o papel `social_app`, que só alcança as tabelas `sd_*`. Senhas com scrypt, sessão em cookie `HttpOnly` guardada no banco só como resumo, limite de uso por conta e por rede.

| Pasta | Conteúdo |
|---|---|
| `app/(site)` | páginas públicas |
| `app/app` | telas de quem entrou |
| `app/api/[acao]` | todas as ações do servidor, com as validações |
| `components/app` | telas da rede |
| `lib` | banco, sessão, trilhas e guias |
| `banco/social.sql` | tabelas, funções e permissões (pode rodar de novo) |
| `testes/fluxo.mjs` | 36 verificações com duas contas, segurança inclusive |

## Rodar

1. Rode `banco/social.sql` num PostgreSQL com PostgREST.
2. Copie `.env.example` para `.env.local` e preencha.
3. `npm install && npm run dev`.

Para tornar alguém moderador: `update sd_usuarios set admin=true where usuario='...'`.

## O que ainda não tem

Imagem em publicação, chamada de vídeo e recuperação de senha por e-mail.

## Autoria

Estevam Souza, Laboratório de Transformação Digital da Estácio Florianópolis. Ver [AUTORES.md](AUTORES.md).
