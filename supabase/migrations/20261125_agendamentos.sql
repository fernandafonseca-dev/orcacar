-- ============================================================
-- AGENDAMENTOS (horário marcado pelo site)
-- Rode no Supabase → SQL Editor
-- ============================================================
create type status_agendamento as enum ('pendente', 'confirmado', 'concluido', 'cancelado');

create table agendamentos (
  id            uuid primary key default uuid_generate_v4(),
  nome_cliente  text not null,
  telefone      text not null,
  veiculo       text not null,
  ano_veiculo   smallint,
  servicos      text[] not null default '{}',
  peca          text,
  data          date not null,
  horario       text not null,
  observacoes   text,
  status        status_agendamento not null default 'pendente',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint chk_ag_telefone check (char_length(telefone) >= 10)
);

create index idx_agendamentos_data   on agendamentos(data, horario);
create index idx_agendamentos_status on agendamentos(status, created_at desc);

create trigger trg_agendamentos_updated_at
  before update on agendamentos
  for each row execute function set_updated_at();

alter table agendamentos enable row level security;

-- Inserção só pelo servidor (service_role); leitura e edição só pelo painel
create policy "agendamentos_all_service" on agendamentos
  for all using (auth.role() = 'service_role');
