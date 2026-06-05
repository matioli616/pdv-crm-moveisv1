-- ============================================================
-- MARCENARIA PRO — CRM + PDV para Móveis Planejados
-- Schema para Neon (PostgreSQL serverless)
-- Cole TUDO no Neon > SQL Editor > Run
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- ENUMS ----------
do $$ begin
  create type etapa_funil as enum (
    'lead_novo','medicao','projeto_3d','orcamento','negociacao',
    'contrato','producao','entrega','concluido','perdido'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type origem_lead as enum ('instagram','indicacao','loja_fisica','anuncio','site','outro');
exception when duplicate_object then null; end $$;

do $$ begin
  create type status_producao as enum ('fila','cortando','montando','pronto');
exception when duplicate_object then null; end $$;

do $$ begin
  create type forma_pagamento as enum ('pix','cartao','boleto','financiamento','dinheiro');
exception when duplicate_object then null; end $$;

-- ---------- USERS (auth própria via NextAuth) ----------
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  nome text not null,
  senha_hash text not null,
  criado_em timestamptz default now()
);

-- ---------- VENDEDORES ----------
create table if not exists vendedores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  nome text not null,
  email text,
  comissao_percentual numeric(5,2) default 4.0,
  ativo boolean default true,
  criado_em timestamptz default now()
);

-- ---------- CLIENTES ----------
create table if not exists clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text,
  email text,
  endereco text,
  origem origem_lead default 'outro',
  criado_em timestamptz default now()
);

-- ---------- NEGOCIOS ----------
create table if not exists negocios (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references clientes(id) on delete cascade,
  vendedor_id uuid references vendedores(id) on delete set null,
  titulo text,
  etapa etapa_funil default 'lead_novo',
  valor_estimado numeric(12,2) default 0,
  valor_fechado numeric(12,2),
  motivo_perda text,
  etapa_atualizada_em timestamptz default now(),
  criado_em timestamptz default now()
);

-- ---------- AMBIENTES ----------
create table if not exists ambientes (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid references negocios(id) on delete cascade,
  tipo text,
  descricao text,
  metragem numeric(8,2),
  foto_url text,
  projeto_3d_url text
);

-- ---------- ATIVIDADES ----------
create table if not exists atividades (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid references negocios(id) on delete cascade,
  tipo text,
  nota text,
  data timestamptz default now(),
  concluida boolean default false
);

-- ---------- ORCAMENTOS ----------
create table if not exists orcamentos (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid references negocios(id) on delete cascade,
  numero serial,
  valor_total numeric(12,2) default 0,
  desconto_percentual numeric(5,2) default 0,
  validade date,
  status text default 'rascunho',
  pdf_url text,
  criado_em timestamptz default now()
);

-- ---------- ITENS DO ORCAMENTO ----------
create table if not exists itens_orcamento (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid references orcamentos(id) on delete cascade,
  descricao text not null,
  ambiente text,
  quantidade numeric(8,2) default 1,
  valor_unitario numeric(12,2) default 0,
  valor_total numeric(12,2) generated always as (quantidade * valor_unitario) stored
);

-- ---------- CONTRATOS ----------
create table if not exists contratos (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid references negocios(id) on delete cascade,
  orcamento_id uuid references orcamentos(id) on delete set null,
  valor_total numeric(12,2) not null,
  entrada numeric(12,2) default 0,
  num_parcelas int default 6,
  data_assinatura date default current_date,
  prazo_producao_dias int default 30,
  criado_em timestamptz default now()
);

-- ---------- PAGAMENTOS ----------
create table if not exists pagamentos (
  id uuid primary key default gen_random_uuid(),
  contrato_id uuid references contratos(id) on delete cascade,
  tipo text default 'parcela',
  numero int,
  valor numeric(12,2) not null,
  vencimento date,
  pago boolean default false,
  data_pagamento date,
  forma forma_pagamento
);

-- ---------- PRODUCAO ----------
create table if not exists producao (
  id uuid primary key default gen_random_uuid(),
  contrato_id uuid references contratos(id) on delete cascade,
  status status_producao default 'fila',
  previsao_entrega date,
  montador text,
  atualizado_em timestamptz default now()
);

-- ---------- TRIGGER: atualiza etapa_atualizada_em ----------
create or replace function fn_etapa_touch() returns trigger as $$
begin
  if new.etapa is distinct from old.etapa then
    new.etapa_atualizada_em = now();
  end if;
  return new;
end; $$ language plpgsql;

drop trigger if exists trg_etapa_touch on negocios;
create trigger trg_etapa_touch before update on negocios
  for each row execute function fn_etapa_touch();

-- ---------- VIEW de apoio ----------
create or replace view v_negocios as
select
  n.*,
  c.nome  as cliente_nome,
  c.telefone as cliente_telefone,
  c.origem as cliente_origem,
  v.nome  as vendedor_nome,
  v.comissao_percentual,
  extract(day from now() - n.etapa_atualizada_em)::int as dias_parado
from negocios n
left join clientes c on c.id = n.cliente_id
left join vendedores v on v.id = n.vendedor_id;
