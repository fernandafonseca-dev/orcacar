-- ============================================================
-- EXTENSÕES
-- ============================================================
create extension if not exists "uuid-ossp";
create extension if not exists "unaccent";
create extension if not exists "pg_trgm";

-- ============================================================
-- ENUM
-- ============================================================
create type status_pedido as enum (
  'aguardando',
  'confirmado',
  'pago',
  'enviado',
  'cancelado'
);

-- ============================================================
-- TABELA: categorias
-- ============================================================
create table categorias (
  id         uuid primary key default uuid_generate_v4(),
  nome       text not null,
  slug       text not null unique,
  descricao  text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- TABELA: produtos
-- ============================================================
create table produtos (
  id               uuid primary key default uuid_generate_v4(),
  nome             text not null,
  slug             text not null unique,
  descricao        text,
  marca            text not null,
  modelo           text not null,
  ano_inicial      smallint not null,
  ano_final        smallint,
  motor            text,
  codigo_peca      text,
  preco_referencia numeric(10, 2),
  categoria_id     uuid references categorias(id) on delete set null,
  imagem_url       text,
  ativo            boolean not null default true,
  destaque         boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),

  constraint chk_ano check (
    ano_inicial >= 1950
    and (ano_final is null or ano_final >= ano_inicial)
  )
);

-- ============================================================
-- TABELA: pedidos
-- ============================================================
create table pedidos (
  id              uuid primary key default uuid_generate_v4(),
  produto_id      uuid not null references produtos(id) on delete restrict,
  nome_cliente    text not null,
  telefone        text not null,
  email           text,
  marca_veiculo   text not null,
  modelo_veiculo  text not null,
  ano_veiculo     smallint not null,
  motor_veiculo   text,
  observacoes     text,
  status          status_pedido not null default 'aguardando',
  valor_final     numeric(10, 2),
  mp_payment_id   text unique,
  mp_payment_link text,
  mp_status       text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint chk_telefone     check (char_length(telefone) >= 10),
  constraint chk_ano_veiculo  check (ano_veiculo >= 1950 and ano_veiculo <= 2030)
);

-- ============================================================
-- TABELA: blog_posts
-- ============================================================
create table blog_posts (
  id         uuid primary key default uuid_generate_v4(),
  titulo     text not null,
  slug       text not null unique,
  conteudo   text not null,
  resumo     text,
  imagem_url text,
  publicado  boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- ÍNDICES
-- ============================================================
create index idx_produtos_slug         on produtos(slug);
create index idx_produtos_marca        on produtos(lower(marca));
create index idx_produtos_marca_modelo on produtos(lower(marca), lower(modelo));
create index idx_produtos_categoria    on produtos(categoria_id);
create index idx_produtos_ativo_dest   on produtos(ativo, destaque);
create index idx_produtos_fts          on produtos
  using gin(to_tsvector('portuguese',
    coalesce(nome,'') || ' ' || coalesce(descricao,'') || ' ' || coalesce(codigo_peca,'')
  ));
create index idx_produtos_trgm_nome    on produtos using gin(nome gin_trgm_ops);

create index idx_pedidos_status        on pedidos(status, created_at desc);
create index idx_pedidos_produto       on pedidos(produto_id);
create index idx_pedidos_mp_id         on pedidos(mp_payment_id)
  where mp_payment_id is not null;

create index idx_blog_slug             on blog_posts(slug);
create index idx_blog_publicado        on blog_posts(publicado, created_at desc);

-- ============================================================
-- TRIGGER: updated_at automático
-- ============================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_produtos_updated_at
  before update on produtos
  for each row execute function set_updated_at();

create trigger trg_pedidos_updated_at
  before update on pedidos
  for each row execute function set_updated_at();

create trigger trg_blog_updated_at
  before update on blog_posts
  for each row execute function set_updated_at();

-- ============================================================
-- RLS — Row Level Security
-- ============================================================
alter table produtos   enable row level security;
alter table pedidos    enable row level security;
alter table blog_posts enable row level security;
alter table categorias enable row level security;

-- Produtos: leitura pública (ativo=true), escrita só service_role
create policy "produtos_select_public" on produtos
  for select using (ativo = true);
create policy "produtos_all_service"   on produtos
  for all using (auth.role() = 'service_role');

-- Pedidos: insert público, select/update só service_role
create policy "pedidos_insert_public"  on pedidos
  for insert with check (true);
create policy "pedidos_select_service" on pedidos
  for select using (auth.role() = 'service_role');
create policy "pedidos_update_service" on pedidos
  for update using (auth.role() = 'service_role');

-- Blog: leitura pública só publicados
create policy "blog_select_public" on blog_posts
  for select using (publicado = true);
create policy "blog_all_service"   on blog_posts
  for all using (auth.role() = 'service_role');

-- Categorias: leitura pública
create policy "categorias_select_public" on categorias
  for select using (true);
create policy "categorias_all_service"   on categorias
  for all using (auth.role() = 'service_role');

-- Agendamentos: veja supabase/migrations/20261125_agendamentos.sql
