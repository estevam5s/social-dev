-- SocialDev. O servidor entra com o papel social_app, que só alcança as tabelas sd_*.
-- Pode rodar de novo sem perder dados.
begin;
do $$ begin if not exists (select 1 from pg_roles where rolname='social_app') then create role social_app nologin noinherit; end if; end $$;
grant social_app to authenticator;
grant usage on schema public to social_app;

create table if not exists sd_usuarios(
  id uuid primary key default gen_random_uuid(), usuario text not null unique check (usuario ~ '^[a-z0-9_]{3,20}$'),
  nome text not null check (char_length(nome) between 2 and 60), email text not null unique, senha text not null,
  foto text, cor smallint not null default 0, cargo text, empresa text, cidade text, bio text, github text, linkedin text, site text,
  habilidades text[] not null default '{}', admin boolean not null default false, bloqueado boolean not null default false,
  aceite_em timestamptz not null default now(), aceite_versao text not null, criado_em timestamptz not null default now(), visto_em timestamptz not null default now());
create table if not exists sd_sessoes(hash text primary key, usuario_id uuid not null references sd_usuarios on delete cascade, aparelho text, criado_em timestamptz not null default now(), expira_em timestamptz not null);
create table if not exists sd_trajetoria(id uuid primary key default gen_random_uuid(), usuario_id uuid not null references sd_usuarios on delete cascade, tipo text not null check (tipo in ('trabalho','formacao','projeto')), titulo text not null, lugar text, inicio text, fim text, texto text, link text, criado_em timestamptz not null default now());
create table if not exists sd_posts(id uuid primary key default gen_random_uuid(), autor_id uuid not null references sd_usuarios on delete cascade, texto text not null check (char_length(texto) between 1 and 2000), codigo text check (char_length(codigo) <= 6000), linguagem text, tags text[] not null default '{}', criado_em timestamptz not null default now(), editado_em timestamptz);
create table if not exists sd_comentarios(id uuid primary key default gen_random_uuid(), post_id uuid not null references sd_posts on delete cascade, autor_id uuid not null references sd_usuarios on delete cascade, texto text not null check (char_length(texto) between 1 and 1000), criado_em timestamptz not null default now());
create table if not exists sd_curtidas(post_id uuid references sd_posts on delete cascade, usuario_id uuid references sd_usuarios on delete cascade, criado_em timestamptz not null default now(), primary key(post_id,usuario_id));
create table if not exists sd_salvos(post_id uuid references sd_posts on delete cascade, usuario_id uuid references sd_usuarios on delete cascade, criado_em timestamptz not null default now(), primary key(post_id,usuario_id));
create table if not exists sd_seguidores(quem uuid references sd_usuarios on delete cascade, segue uuid references sd_usuarios on delete cascade, criado_em timestamptz not null default now(), primary key(quem,segue), check (quem<>segue));
create table if not exists sd_salas(id text primary key check (id ~ '^[a-z0-9-]{3,30}$'), nome text not null, descricao text not null, criado_por uuid references sd_usuarios on delete set null, criado_em timestamptz not null default now());
create table if not exists sd_sala_mensagens(id bigint generated always as identity primary key, sala_id text not null references sd_salas on delete cascade, autor_id uuid not null references sd_usuarios on delete cascade, texto text not null check (char_length(texto) between 1 and 2000), codigo boolean not null default false, criado_em timestamptz not null default now());
create table if not exists sd_conversas(id uuid primary key default gen_random_uuid(), a uuid not null references sd_usuarios on delete cascade, b uuid not null references sd_usuarios on delete cascade, atualizado_em timestamptz not null default now(), unique(a,b), check (a<b));
create table if not exists sd_mensagens(id bigint generated always as identity primary key, conversa_id uuid not null references sd_conversas on delete cascade, autor_id uuid not null references sd_usuarios on delete cascade, texto text not null check (char_length(texto) between 1 and 2000), criado_em timestamptz not null default now(), lida_em timestamptz);
create table if not exists sd_avisos(id bigint generated always as identity primary key, usuario_id uuid not null references sd_usuarios on delete cascade, quem_id uuid references sd_usuarios on delete cascade, tipo text not null check (tipo in ('curtida','comentario','seguidor','mensagem')), post_id uuid references sd_posts on delete cascade, lido boolean not null default false, criado_em timestamptz not null default now());
create table if not exists sd_vagas(id uuid primary key default gen_random_uuid(), autor_id uuid not null references sd_usuarios on delete cascade, titulo text not null, empresa text not null, cidade text, modelo text not null check (modelo in ('remoto','hibrido','presencial')), contrato text not null check (contrato in ('clt','pj','estagio','freela')), nivel text not null check (nivel in ('estagio','junior','pleno','senior')), faixa text, tags text[] not null default '{}', link text not null check (link ~ '^https://'), texto text not null check (char_length(texto) between 40 and 3000), criado_em timestamptz not null default now(), expira_em timestamptz not null default now()+interval '30 days');
create table if not exists sd_denuncias(id bigint generated always as identity primary key, quem uuid references sd_usuarios on delete set null, tipo text not null check (tipo in ('post','comentario','usuario','vaga','sala')), alvo text not null, motivo text not null, resolvida boolean not null default false, criado_em timestamptz not null default now());
create table if not exists sd_limites(chave text primary key, ate timestamptz not null, n int not null);
create index if not exists sd_i1 on sd_posts(criado_em desc); create index if not exists sd_i2 on sd_posts(autor_id,criado_em desc); create index if not exists sd_i3 on sd_posts using gin(tags);
create index if not exists sd_i4 on sd_comentarios(post_id,criado_em); create index if not exists sd_i5 on sd_sala_mensagens(sala_id,id desc); create index if not exists sd_i6 on sd_mensagens(conversa_id,id desc);
create index if not exists sd_i7 on sd_avisos(usuario_id,id desc); create index if not exists sd_i8 on sd_seguidores(segue); create index if not exists sd_i9 on sd_vagas(expira_em desc); create index if not exists sd_i10 on sd_conversas(b); create index if not exists sd_i11 on sd_curtidas(usuario_id);

create or replace function sd_limite(p_chave text, p_max int, p_seg int) returns boolean language plpgsql as $$
  declare r boolean; begin
  delete from sd_limites where ate<now(); delete from sd_sessoes where expira_em<now();
  insert into sd_limites as l values(p_chave, now()+make_interval(secs=>p_seg), 1) on conflict(chave) do update set n=l.n+1 returning l.n<=p_max into r;
  return r; end $$;
create or replace function sd_cartao(u sd_usuarios) returns json language sql stable as $$
  select json_build_object('id',u.id,'usuario',u.usuario,'nome',u.nome,'foto',u.foto,'cor',u.cor,'cargo',u.cargo,'empresa',u.empresa) $$;
create or replace function sd_sessao(p_hash text) returns json language sql stable as $$
  select (to_jsonb(u)-'senha'||jsonb_build_object('avisos',(select count(*) from sd_avisos where usuario_id=u.id and not lido and tipo<>'mensagem'),
    'mensagens',(select count(*) from sd_mensagens m join sd_conversas c on c.id=m.conversa_id where u.id in (c.a,c.b) and m.autor_id<>u.id and m.lida_em is null)))::json
  from sd_sessoes s join sd_usuarios u on u.id=s.usuario_id where s.hash=p_hash and s.expira_em>now() and not u.bloqueado $$;
create or replace function sd_post_json(p sd_posts, eu uuid) returns json language sql stable as $$
  select json_build_object('id',p.id,'texto',p.texto,'codigo',p.codigo,'linguagem',p.linguagem,'tags',p.tags,'criado_em',p.criado_em,'editado_em',p.editado_em,
   'autor',(select sd_cartao(u) from sd_usuarios u where u.id=p.autor_id),'curtidas',(select count(*) from sd_curtidas where post_id=p.id),
   'comentarios',(select count(*) from sd_comentarios where post_id=p.id),'curti',exists(select 1 from sd_curtidas where post_id=p.id and usuario_id=eu),
   'salvei',exists(select 1 from sd_salvos where post_id=p.id and usuario_id=eu),'meu',p.autor_id=eu) $$;
create or replace function sd_feed(eu uuid, p_modo text default 'todos', p_tag text default null, p_autor uuid default null, p_busca text default null, p_antes timestamptz default null) returns json language sql stable as $$
  select coalesce(json_agg(sd_post_json(x::sd_posts,eu) order by x.criado_em desc),'[]') from (
   select p.* from sd_posts p join sd_usuarios u on u.id=p.autor_id and not u.bloqueado
   where (p_antes is null or p.criado_em<p_antes) and (p_tag is null or p_tag=any(p.tags)) and (p_autor is null or p.autor_id=p_autor)
     and (p_busca is null or p.texto ilike '%'||replace(replace(p_busca,'%','\%'),'_','\_')||'%')
     and (p_modo<>'seguindo' or p.autor_id=eu or exists(select 1 from sd_seguidores where quem=eu and segue=p.autor_id))
     and (p_modo<>'salvos' or exists(select 1 from sd_salvos where usuario_id=eu and post_id=p.id))
   order by p.criado_em desc limit 20) x $$;
create or replace function sd_post(eu uuid, p_id uuid) returns json language sql stable as $$
  select json_build_object('post',sd_post_json(p,eu),'comentarios',coalesce((select json_agg(json_build_object('id',c.id,'texto',c.texto,'criado_em',c.criado_em,'autor',sd_cartao(u),'meu',c.autor_id=eu) order by c.criado_em) from sd_comentarios c join sd_usuarios u on u.id=c.autor_id where c.post_id=p.id),'[]')) from sd_posts p where p.id=p_id $$;
create or replace function sd_perfil(eu uuid, p_usuario text) returns json language sql stable as $$
  select (to_jsonb(u)-array['senha','email','admin','bloqueado','aceite_em','aceite_versao','visto_em']||jsonb_build_object('eu',u.id=eu,'sigo',exists(select 1 from sd_seguidores where quem=eu and segue=u.id),
   'me_segue',exists(select 1 from sd_seguidores where quem=u.id and segue=eu),'seguidores',(select count(*) from sd_seguidores where segue=u.id),'seguindo',(select count(*) from sd_seguidores where quem=u.id),
   'posts',(select count(*) from sd_posts where autor_id=u.id),'trajetoria',coalesce((select jsonb_agg(to_jsonb(t)-'usuario_id' order by t.inicio desc nulls last) from sd_trajetoria t where t.usuario_id=u.id),'[]')))::json
  from sd_usuarios u where u.usuario=p_usuario and not u.bloqueado $$;
create or replace function sd_pessoas(eu uuid, p_busca text default null, p_modo text default 'todos') returns json language sql stable as $$
  select coalesce(json_agg(sd_cartao(x::sd_usuarios)::jsonb||jsonb_build_object('cidade',x.cidade,'habilidades',x.habilidades,'sigo',exists(select 1 from sd_seguidores where quem=eu and segue=x.id),'seguidores',(select count(*) from sd_seguidores where segue=x.id))),'[]')
  from (select u.* from sd_usuarios u where u.id<>eu and not u.bloqueado
   and (p_busca is null or u.nome ilike '%'||p_busca||'%' or u.usuario ilike '%'||p_busca||'%' or u.cargo ilike '%'||p_busca||'%' or exists(select 1 from unnest(u.habilidades) h where h ilike '%'||p_busca||'%'))
   and (p_modo<>'seguindo' or exists(select 1 from sd_seguidores where quem=eu and segue=u.id)) and (p_modo<>'seguidores' or exists(select 1 from sd_seguidores where quem=u.id and segue=eu))
   and (p_modo<>'sugestoes' or not exists(select 1 from sd_seguidores where quem=eu and segue=u.id))
   order by (select count(*) from unnest(u.habilidades) h where h=any(coalesce((select habilidades from sd_usuarios where id=eu),'{}'))) desc, u.visto_em desc limit 40) x $$;
create or replace function sd_avisos_de(eu uuid) returns json language sql stable as $$
  select coalesce(json_agg(json_build_object('id',a.id,'tipo',a.tipo,'post_id',a.post_id,'lido',a.lido,'criado_em',a.criado_em,'quem',(select sd_cartao(u) from sd_usuarios u where u.id=a.quem_id),'trecho',(select left(texto,90) from sd_posts where id=a.post_id)) order by a.id desc),'[]')
  from (select * from sd_avisos where usuario_id=eu and tipo<>'mensagem' order by id desc limit 60) a $$;
create or replace function sd_conversas_de(eu uuid) returns json language sql stable as $$
  select coalesce(json_agg(json_build_object('id',c.id,'com',(select sd_cartao(u) from sd_usuarios u where u.id=case when c.a=eu then c.b else c.a end),'ultima',(select left(texto,80) from sd_mensagens where conversa_id=c.id order by id desc limit 1),'atualizado_em',c.atualizado_em,'novas',(select count(*) from sd_mensagens where conversa_id=c.id and autor_id<>eu and lida_em is null)) order by c.atualizado_em desc),'[]') from sd_conversas c where eu in (c.a,c.b) $$;
create or replace function sd_abrir_conversa(eu uuid, outro uuid) returns uuid language sql as $$
  insert into sd_conversas(a,b) values(least(eu,outro),greatest(eu,outro)) on conflict(a,b) do update set a=excluded.a returning id $$;
create or replace function sd_ler_conversa(eu uuid, p_id uuid) returns json language plpgsql as $$
  begin if not exists(select 1 from sd_conversas where id=p_id and eu in (a,b)) then return null; end if;
  update sd_mensagens set lida_em=now() where conversa_id=p_id and autor_id<>eu and lida_em is null;
  return (select coalesce(json_agg(json_build_object('id',m.id,'texto',m.texto,'meu',m.autor_id=eu,'criado_em',m.criado_em,'lida',m.lida_em is not null) order by m.id),'[]') from (select * from sd_mensagens where conversa_id=p_id order by id desc limit 100) m); end $$;
create or replace function sd_enviar(eu uuid, p_id uuid, p_texto text) returns boolean language plpgsql as $$
  begin if not exists(select 1 from sd_conversas where id=p_id and eu in (a,b)) then return false; end if;
  insert into sd_mensagens(conversa_id,autor_id,texto) values(p_id,eu,p_texto); update sd_conversas set atualizado_em=now() where id=p_id; return true; end $$;
create or replace function sd_salas_lista() returns json language sql stable as $$
  select coalesce(json_agg(json_build_object('id',s.id,'nome',s.nome,'descricao',s.descricao,'mensagens',(select count(*) from sd_sala_mensagens where sala_id=s.id),'ultima',(select max(criado_em) from sd_sala_mensagens where sala_id=s.id)) order by s.criado_em),'[]') from sd_salas s $$;
create or replace function sd_sala(eu uuid, p_id text) returns json language sql stable as $$
  select coalesce(json_agg(json_build_object('id',m.id,'texto',m.texto,'codigo',m.codigo,'criado_em',m.criado_em,'meu',m.autor_id=eu,'autor',sd_cartao(u)) order by m.id),'[]') from (select * from sd_sala_mensagens where sala_id=p_id order by id desc limit 80) m join sd_usuarios u on u.id=m.autor_id $$;
create or replace function sd_vagas_lista(eu uuid default null) returns json language sql stable as $$
  select coalesce(json_agg((to_jsonb(v)-'autor_id'||jsonb_build_object('meu',coalesce(v.autor_id=eu,false),'autor',sd_cartao(u))) order by v.criado_em desc),'[]') from sd_vagas v join sd_usuarios u on u.id=v.autor_id and not u.bloqueado where v.expira_em>now() $$;
create or replace function sd_assuntos() returns json language sql stable as $$
  select coalesce(json_agg(json_build_object('tag',t,'n',n)),'[]') from (select t,count(*) n from sd_posts,unnest(tags) t where criado_em>now()-interval '60 days' group by t order by n desc,t limit 10) x $$;
create or replace function sd_numeros(eu uuid) returns json language sql stable as $$
  with p as (select * from sd_posts where autor_id=eu), d as (select generate_series(current_date-29,current_date,interval '1 day')::date dia)
  select json_build_object('posts',(select count(*) from p),'curtidas',(select count(*) from sd_curtidas c join p on p.id=c.post_id),'comentarios',(select count(*) from sd_comentarios c join p on p.id=c.post_id where c.autor_id<>eu),'salvos',(select count(*) from sd_salvos c join p on p.id=c.post_id),'seguidores',(select count(*) from sd_seguidores where segue=eu),
   'dias',(select json_agg(json_build_object('dia',d.dia,'posts',(select count(*) from p where criado_em::date=d.dia),'reacoes',(select count(*) from sd_curtidas c join p on p.id=c.post_id where c.criado_em::date=d.dia)+(select count(*) from sd_comentarios c join p on p.id=c.post_id where c.criado_em::date=d.dia and c.autor_id<>eu)) order by d.dia) from d),
   'melhores',coalesce((select json_agg(sd_post_json(x::sd_posts,eu)) from (select p.* from p order by (select count(*) from sd_curtidas where post_id=p.id) desc, criado_em desc limit 3) x),'[]')) $$;
create or replace function sd_meus_dados(eu uuid) returns json language sql stable as $$
  select json_build_object('conta',(select to_jsonb(u)-'senha' from sd_usuarios u where id=eu),'trajetoria',(select json_agg(t) from sd_trajetoria t where usuario_id=eu),'posts',(select json_agg(t) from sd_posts t where autor_id=eu),'comentarios',(select json_agg(t) from sd_comentarios t where autor_id=eu),'curtidas',(select json_agg(t) from sd_curtidas t where usuario_id=eu),'salvos',(select json_agg(t) from sd_salvos t where usuario_id=eu),'seguindo',(select json_agg(u.usuario) from sd_seguidores s join sd_usuarios u on u.id=s.segue where s.quem=eu),'salas',(select json_agg(t) from sd_sala_mensagens t where autor_id=eu),'mensagens_enviadas',(select json_agg(t) from sd_mensagens t where autor_id=eu),'vagas',(select json_agg(t) from sd_vagas t where autor_id=eu)) $$;
create or replace function sd_denuncias_abertas() returns json language sql stable as $$
  select coalesce(json_agg((to_jsonb(d)||jsonb_build_object('por',(select usuario from sd_usuarios where id=d.quem),'trecho',case d.tipo when 'post' then (select left(texto,200) from sd_posts where id::text=d.alvo) when 'comentario' then (select left(texto,200) from sd_comentarios where id::text=d.alvo) when 'vaga' then (select titulo||', '||empresa from sd_vagas where id::text=d.alvo) when 'usuario' then (select nome from sd_usuarios where usuario=d.alvo) else (select left(texto,200) from sd_sala_mensagens where id::text=d.alvo) end)) order by d.id desc),'[]') from sd_denuncias d where not resolvida $$;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname='public' and tablename like 'sd\_%' loop
    execute format('alter table public.%I enable row level security',t); execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant select,insert,update,delete on public.%I to social_app',t); execute format('drop policy if exists do_social on public.%I',t);
    execute format('create policy do_social on public.%I for all to social_app using (true) with check (true)',t); end loop;
  for t in select sequencename from pg_sequences where schemaname='public' and sequencename like 'sd\_%' loop execute format('grant usage on sequence public.%I to social_app',t); execute format('revoke all on sequence public.%I from anon, authenticated',t); end loop;
  for t in select oid::regprocedure::text from pg_proc where pronamespace='public'::regnamespace and proname like 'sd\_%' loop execute format('revoke all on function %s from public, anon, authenticated',t); execute format('grant execute on function %s to social_app',t); end loop;
end $$;

insert into sd_salas(id,nome,descricao) values
 ('geral','Geral','Apresente-se e converse sobre qualquer assunto de tecnologia.'),
 ('primeiros-passos','Primeiros passos','Dúvida de quem está começando. Aqui não existe pergunta boba.'),
 ('front-end','Front-end','HTML, CSS, JavaScript, acessibilidade e interfaces.'),
 ('back-end','Back-end','APIs, bancos de dados, filas e arquitetura.'),
 ('dados-e-ia','Dados e IA','Análise, estatística, modelos e engenharia de dados.'),
 ('infra','Infra e DevOps','Linux, redes, contêineres, nuvem e automação.'),
 ('design','Design','Pesquisa, protótipo, tipografia e sistema de design.'),
 ('carreira','Carreira','Currículo, entrevista, primeiro emprego e mudança de área.') on conflict do nothing;
insert into sd_usuarios(usuario,nome,email,senha,cargo,bio,cor,aceite_versao) values('socialdev','Equipe SocialDev','equipe@socialdev.invalid','!','Conta do projeto','Avisos e dicas de uso. Esta conta não responde mensagens.',4,'sistema') on conflict do nothing;
insert into sd_posts(autor_id,texto,tags) select id,x.t,x.g from sd_usuarios,(values
 ('Boas-vindas ao SocialDev. Comece pelo perfil: conte o que você estuda ou faz e marque suas habilidades. As sugestões de pessoas usam essa lista.', array['boasvindas']),
 ('Dá para publicar um trecho de código junto com o texto. Clique em Código, escolha a linguagem e cole. Quem lê pode copiar com um clique.', array['dicas','codigo'])) x(t,g)
 where usuario='socialdev' and not exists(select 1 from sd_posts p where p.autor_id=sd_usuarios.id);
commit;
notify pgrst, 'reload schema';
