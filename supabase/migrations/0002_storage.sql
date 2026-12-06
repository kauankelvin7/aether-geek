-- 0002_storage.sql
-- Éter Geek — bucket `covers` no Supabase Storage (CDN pública das capas).
--
-- Aplicar no Supabase SQL Editor ou via `supabase db push`, DEPOIS da 0001.
-- Não contém segredos: nenhuma chave ou URL real é usada aqui.
--
-- O que este arquivo faz (tudo via SQL):
--   1. cria o bucket `covers` como público (public = true);
--   2. libera leitura pública (SELECT) para anon e authenticated;
--   3. restringe escrita ao service_role.
--
-- Sobre o service_role: no Supabase, o service_role contorna o RLS por padrão
-- (bypassrls), então o upload com a service key funciona mesmo sem a política
-- de escrita abaixo. A política existe como defesa explícita e documentação
-- da intenção: só o service_role escreve; ninguém mais insere, atualiza ou
-- apaga objetos deste bucket via API pública.
--
-- Nada aqui exige passo manual no Dashboard: bucket e políticas são criados
-- por este SQL. O passo que NÃO é SQL é o upload das capas em si, feito por
-- scripts/upload-covers.mjs (Storage API, com a service key via env).
--
-- Idempotente: pode ser re-executado sem duplicar bucket ou políticas.

-- 1. Bucket público `covers` --------------------------------------------
insert into storage.buckets (id, name, public)
values ('covers', 'covers', true)
on conflict (id) do update set public = true;

-- 2. Leitura pública: qualquer visitante (anon) ou usuário logado pode
--    baixar as capas via URL pública do Storage (CDN).
drop policy if exists "Public read access to covers" on storage.objects;
create policy "Public read access to covers"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'covers');

-- 3. Escrita restrita ao service_role: upload, substituição e remoção
--    só com a service key (scripts/upload-covers.mjs). Anon e authenticated
--    não têm INSERT/UPDATE/DELETE neste bucket.
drop policy if exists "Service role write access to covers" on storage.objects;
create policy "Service role write access to covers"
  on storage.objects
  for all
  to service_role
  using (bucket_id = 'covers')
  with check (bucket_id = 'covers');

-- Verificação (rodar após aplicar; deve retornar 1 linha, public = true):
-- select id, name, public from storage.buckets where id = 'covers';
--
-- Conferência das políticas (deve retornar 2 linhas neste bucket):
-- select policyname, roles, cmd
--   from pg_policies
--  where schemaname = 'storage' and tablename = 'objects'
--    and policyname like '%covers%';
