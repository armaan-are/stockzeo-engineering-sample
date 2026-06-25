-- Public schema excerpt.
-- This is not a production migration dump.

create table portfolios (
  id bigserial primary key,
  user_id uuid not null,
  cash_balance numeric(14, 2) not null default 1000,
  realized_gain_loss numeric(14, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table holdings (
  id bigserial primary key,
  user_id uuid not null,
  symbol text not null,
  company_name text not null,
  quantity numeric(18, 6) not null default 0,
  average_cost numeric(14, 4) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, symbol)
);

create table trades (
  id bigserial primary key,
  user_id uuid not null,
  symbol text not null,
  side text not null check (side in ('buy', 'sell')),
  quantity numeric(18, 6) not null,
  price numeric(14, 4) not null,
  total_amount numeric(14, 2) not null,
  created_at timestamptz not null default now()
);

alter table portfolios enable row level security;
alter table holdings enable row level security;
alter table trades enable row level security;

-- In production these policies are scoped to Supabase Auth IDs.
-- Example:
-- create policy "Users manage own portfolios"
--   on portfolios for all
--   using (user_id = auth.uid())
--   with check (user_id = auth.uid());
