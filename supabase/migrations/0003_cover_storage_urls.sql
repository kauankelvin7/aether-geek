-- 0003_cover_storage_urls.sql
-- Atualiza cover.src dos posts migrados para as URLs públicas do bucket `covers`
-- no Supabase Storage (criado em 0002_storage.sql).
--
-- DEPENDE DE 0001: tabela public.posts com colunas slug text (único) e cover jsonb,
-- conforme supabase/migrations/0001_schema.sql neste repositório.
-- Efeito colateral conhecido: o trigger posts_set_updated_at da 0001 atualiza
-- updated_at de cada post tocado por este arquivo (comportamento esperado do schema).
--
-- PLACEHOLDER: o host está como <SUPABASE_URL> literal em todas as URLs.
-- O script de migração real DEVE substituir <SUPABASE_URL> pelo valor de
-- SUPABASE_URL (ex.: https://<project-ref>.supabase.co) ANTES de executar
-- este arquivo. Sem a substituição, as URLs ficarão inválidas.
--
-- Idempotente: cada UPDATE só toca a linha cujo cover.src ainda é local
-- ('/images/posts/%'). Re-executar não altera nada.
--
-- Ordem de aplicação: 0001 (tabela + dados) -> 0002 (bucket + upload das capas)
-- -> 0003 (este arquivo). O upload (scripts/upload-covers.mjs) deve ser
-- concluído e verificado ANTES de aplicar este SQL.

begin;

-- andor-star-wars-para-adultos
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/andor-star-wars-para-adultos.webp'::text))
 where slug = 'andor-star-wars-para-adultos'
   and cover ->> 'src' like '/images/posts/%';

-- apple-vision-pro-computacao-espacial
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/apple-vision-pro-computacao-espacial.webp'::text))
 where slug = 'apple-vision-pro-computacao-espacial'
   and cover ->> 'src' like '/images/posts/%';

-- duna-parte-dois-epico-ficcao-cientifica
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/duna-parte-dois-epico-ficcao-cientifica.webp'::text))
 where slug = 'duna-parte-dois-epico-ficcao-cientifica'
   and cover ->> 'src' like '/images/posts/%';

-- duna-parte-tres-estreia-dezembro-2026
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/duna-parte-tres-estreia-dezembro-2026.webp'::text))
 where slug = 'duna-parte-tres-estreia-dezembro-2026'
   and cover ->> 'src' like '/images/posts/%';

-- free-fire-daybreak-estreia-mundial-ccxp26
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/free-fire-daybreak-estreia-mundial-ccxp26.webp'::text))
 where slug = 'free-fire-daybreak-estreia-mundial-ccxp26'
   and cover ->> 'src' like '/images/posts/%';

-- gta-vi-vice-city-nova-era
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/gta-vi-vice-city-nova-era.webp'::text))
 where slug = 'gta-vi-vice-city-nova-era'
   and cover ->> 'src' like '/images/posts/%';

-- harry-potter-hbo-serie-estreia-natal-2026
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/harry-potter-hbo-serie-estreia-natal-2026.webp'::text))
 where slug = 'harry-potter-hbo-serie-estreia-natal-2026'
   and cover ->> 'src' like '/images/posts/%';

-- headset-gamer-blackshark-v3-pro-2026
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/headset-gamer-blackshark-v3-pro-2026.webp'::text))
 where slug = 'headset-gamer-blackshark-v3-pro-2026'
   and cover ->> 'src' like '/images/posts/%';

-- intel-arc-pro-b65-super-gpu-workstation
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/intel-arc-pro-b65-super-gpu-workstation.webp'::text))
 where slug = 'intel-arc-pro-b65-super-gpu-workstation'
   and cover ->> 'src' like '/images/posts/%';

-- minecraft-deep-freeze-update-26-4
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/minecraft-deep-freeze-update-26-4.webp'::text))
 where slug = 'minecraft-deep-freeze-update-26-4'
   and cover ->> 'src' like '/images/posts/%';

-- monitor-gamer-oled-240hz-guia
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/monitor-gamer-oled-240hz-guia.webp'::text))
 where slug = 'monitor-gamer-oled-240hz-guia'
   and cover ->> 'src' like '/images/posts/%';

-- mouse-gamer-pro-x-superlight-2-guia
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/mouse-gamer-pro-x-superlight-2-guia.webp'::text))
 where slug = 'mouse-gamer-pro-x-superlight-2-guia'
   and cover ->> 'src' like '/images/posts/%';

-- nintendo-switch-2-analise-hardware
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/nintendo-switch-2-analise-hardware.webp'::text))
 where slug = 'nintendo-switch-2-analise-hardware'
   and cover ->> 'src' like '/images/posts/%';

-- notebook-gamer-rtx-50-brasil-guia
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/notebook-gamer-rtx-50-brasil-guia.webp'::text))
 where slug = 'notebook-gamer-rtx-50-brasil-guia'
   and cover ->> 'src' like '/images/posts/%';

-- path-of-exile-2-versao-1-0-lancamento
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/path-of-exile-2-versao-1-0-lancamento.webp'::text))
 where slug = 'path-of-exile-2-versao-1-0-lancamento'
   and cover ->> 'src' like '/images/posts/%';

-- pc-gamer-dezembro-2026-builds-1080p-1440p-4k
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/pc-gamer-dezembro-2026-builds-1080p-1440p-4k.webp'::text))
 where slug = 'pc-gamer-dezembro-2026-builds-1080p-1440p-4k'
   and cover ->> 'src' like '/images/posts/%';

-- ps5-qual-comprar-dezembro-2026-slim-digital-pro
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/ps5-qual-comprar-dezembro-2026-slim-digital-pro.webp'::text))
 where slug = 'ps5-qual-comprar-dezembro-2026-slim-digital-pro'
   and cover ->> 'src' like '/images/posts/%';

-- review-elden-ring-shadow-of-the-erdtree
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/review-elden-ring-shadow-of-the-erdtree.webp'::text))
 where slug = 'review-elden-ring-shadow-of-the-erdtree'
   and cover ->> 'src' like '/images/posts/%';

-- review-resident-evil-requiem
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/review-resident-evil-requiem.webp'::text))
 where slug = 'review-resident-evil-requiem'
   and cover ->> 'src' like '/images/posts/%';

-- review-zelda-ocarina-of-time-switch-2
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/review-zelda-ocarina-of-time-switch-2.webp'::text))
 where slug = 'review-zelda-ocarina-of-time-switch-2'
   and cover ->> 'src' like '/images/posts/%';

-- rtx-50-qual-comprar-dezembro-2026
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/rtx-50-qual-comprar-dezembro-2026.webp'::text))
 where slug = 'rtx-50-qual-comprar-dezembro-2026'
   and cover ->> 'src' like '/images/posts/%';

-- ryzen-9800x3d-melhor-cpu-jogos
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/ryzen-9800x3d-melhor-cpu-jogos.webp'::text))
 where slug = 'ryzen-9800x3d-melhor-cpu-jogos'
   and cover ->> 'src' like '/images/posts/%';

-- ssd-nvme-pcie-5-0-vale-a-pena-9100-pro
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/ssd-nvme-pcie-5-0-vale-a-pena-9100-pro.webp'::text))
 where slug = 'ssd-nvme-pcie-5-0-vale-a-pena-9100-pro'
   and cover ->> 'src' like '/images/posts/%';

-- steam-deck-oled-2026-vale-a-pena
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/steam-deck-oled-2026-vale-a-pena.webp'::text))
 where slug = 'steam-deck-oled-2026-vale-a-pena'
   and cover ->> 'src' like '/images/posts/%';

-- the-game-awards-2026-indicados-como-assistir
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/the-game-awards-2026-indicados-como-assistir.webp'::text))
 where slug = 'the-game-awards-2026-indicados-como-assistir'
   and cover ->> 'src' like '/images/posts/%';

-- tv-4k-120hz-ps5-xbox-lg-c5-oled
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/tv-4k-120hz-ps5-xbox-lg-c5-oled.webp'::text))
 where slug = 'tv-4k-120hz-ps5-xbox-lg-c5-oled'
   and cover ->> 'src' like '/images/posts/%';

-- vingadores-doutor-destino-estreia-brasil
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/vingadores-doutor-destino-estreia-brasil.webp'::text))
 where slug = 'vingadores-doutor-destino-estreia-brasil'
   and cover ->> 'src' like '/images/posts/%';

-- wi-fi-7-roteador-gamer-archer-ge800
update public.posts
   set cover = jsonb_set(cover, '{src}', to_jsonb('https://<SUPABASE_URL>/storage/v1/object/public/covers/wi-fi-7-roteador-gamer-archer-ge800.webp'::text))
 where slug = 'wi-fi-7-roteador-gamer-archer-ge800'
   and cover ->> 'src' like '/images/posts/%';

-- cover-fallback.webp não aparece acima: nenhum post o usa como cover.src
-- (é um fallback sem referência em content/ neste commit). A URL dele está
-- no mapa supabase/covers-url-map.json para quem for ligar o fallback no código.

commit;

-- Verificação (rodar após o commit; deve retornar 0 linhas):
-- select slug, cover ->> 'src' as src
--   from public.posts
--  where cover ->> 'src' like '/images/posts/%';

-- Conferência (deve retornar 28):
-- select count(*) from public.posts
--  where cover ->> 'src' like 'https://%/storage/v1/object/public/covers/%.webp';
