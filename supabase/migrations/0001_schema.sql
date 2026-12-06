-- Éter Geek — migração 0001: schema inicial (Supabase / Postgres 15+)
--
-- Tabelas:
--   posts        conteúdo editorial (espelho do PostSchema em src/lib/content.ts)
--   home_layout  linha única com a configuração da home (buildHomeEdition)
--   post_views   contador de visualizações por slug (contrato com métricas)
--   events       eventos de analytics, sem PII (contrato com métricas)
--
-- Aplicar no Supabase: SQL Editor ou `supabase db push`.
-- Nenhum dado sensível aqui; as credenciais vivem só em variáveis de ambiente.

-- gen_random_uuid() é nativo do Postgres 13+ (pg_catalog); nenhuma extensão
-- extra é necessária no Supabase.

/* ------------------------------------------------------------------ */
/* posts                                                               */
/* ------------------------------------------------------------------ */

create table if not exists public.posts (
  id text primary key,
  slug text not null unique,
  kicker text,
  title text not null,
  subtitle text not null,
  category text not null
    check (category in ('Games', 'Cinema', 'Séries', 'Tecnologia', 'Reviews')),
  editorias text[] not null default '{}',
  tags text[] not null default '{}',
  author text not null,
  published_at timestamptz not null,
  updated_at timestamptz not null,
  date_rule text not null default 'published'
    check (date_rule in ('published', 'updated', 'revisited')),
  read_time_minutes integer not null check (read_time_minutes > 0),
  cover jsonb not null,
  is_hero boolean not null default false,
  is_trending boolean not null default false,
  is_featured_review boolean not null default false,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  sources jsonb not null default '[]'::jsonb,
  corrections jsonb not null default '[]'::jsonb,
  ficha jsonb,
  review jsonb,
  affiliate_links jsonb,
  blocks jsonb,
  content_html text not null
);

-- Índices de leitura: slug já é unique; status e data de publicação
-- cobrem as consultas da home, das editorias e do sitemap.
create index if not exists posts_status_idx on public.posts (status);
create index if not exists posts_published_at_idx on public.posts (published_at desc);
create index if not exists posts_editorias_idx on public.posts using gin (editorias);

/* ------------------------------------------------------------------ */
/* home_layout — exatamente 1 linha (id = 1)                           */
/* ------------------------------------------------------------------ */

create table if not exists public.home_layout (
  id integer primary key default 1 check (id = 1),
  edition_number integer not null,
  lead_slug text,
  column_slugs text[] not null default '{}',
  highlights_slugs text[] not null default '{}',
  featured_review_slug text,
  ticker_slugs text[] not null default '{}',
  updated_at timestamptz not null default now()
);

/* ------------------------------------------------------------------ */
/* post_views — contrato fixo com o agente de métricas                 */
/* ------------------------------------------------------------------ */

create table if not exists public.post_views (
  slug text primary key references public.posts (slug) on delete cascade,
  views bigint not null default 0,
  updated_at timestamptz not null default now()
);

/* ------------------------------------------------------------------ */
/* events — analytics sem PII (sem IP, cookie ou identificador)        */
/* ------------------------------------------------------------------ */

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  slug text,
  target text,
  created_at timestamptz not null default now()
);

create index if not exists events_type_created_at_idx on public.events (type, created_at desc);
create index if not exists events_slug_idx on public.events (slug);

/* ------------------------------------------------------------------ */
/* updated_at automático                                               */
/* ------------------------------------------------------------------ */

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

drop trigger if exists home_layout_set_updated_at on public.home_layout;
create trigger home_layout_set_updated_at
  before update on public.home_layout
  for each row execute function public.set_updated_at();
