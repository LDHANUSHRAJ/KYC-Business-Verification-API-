-- KYC Verify API — Supabase Schema
-- Run this in the Supabase SQL editor

-- ============================================================
-- API KEYS
-- ============================================================
create table if not exists public.api_keys (
  id          uuid primary key default gen_random_uuid(),
  key         text unique not null,
  client_name text not null,
  is_active   boolean not null default true,
  calls_used  integer not null default 0,
  calls_limit integer default 10000,
  notes       text default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- RLS: only service_role can read/write api_keys
alter table public.api_keys enable row level security;
create policy "service_role_only" on public.api_keys
  using (auth.role() = 'service_role');


-- ============================================================
-- VERIFICATION LOGS  (audit trail)
-- ============================================================
create table if not exists public.verification_logs (
  id               uuid primary key default gen_random_uuid(),
  api_key_id       uuid references public.api_keys(id) on delete set null,
  type             text not null check (type in ('PAN', 'GST', 'BUSINESS')),
  document_number  text not null,
  verdict          text check (verdict in ('VALID','INVALID','PROBABLE','VERIFIED','PARTIAL','UNVERIFIED')),
  confidence_score numeric(5,4),
  response_payload jsonb,
  ip_address       text,
  created_at       timestamptz not null default now()
);

create index if not exists idx_logs_api_key_id  on public.verification_logs(api_key_id);
create index if not exists idx_logs_type        on public.verification_logs(type);
create index if not exists idx_logs_verdict     on public.verification_logs(verdict);
create index if not exists idx_logs_created_at  on public.verification_logs(created_at desc);

alter table public.verification_logs enable row level security;
create policy "service_role_only" on public.verification_logs
  using (auth.role() = 'service_role');


-- ============================================================
-- HELPER: increment calls_used atomically
-- ============================================================
create or replace function public.increment_calls_used(key_id uuid)
returns void language plpgsql security definer as $$
begin
  update public.api_keys
  set calls_used = calls_used + 1,
      updated_at = now()
  where id = key_id;
end;
$$;


-- ============================================================
-- STATS RPCs  (used by /logs/stats endpoint)
-- ============================================================
create or replace function public.stats_by_type()
returns table(type text, count bigint) language sql security definer as $$
  select type, count(*) from public.verification_logs group by type;
$$;

create or replace function public.stats_by_verdict()
returns table(verdict text, count bigint) language sql security definer as $$
  select verdict, count(*) from public.verification_logs group by verdict;
$$;

create or replace function public.stats_today()
returns table(total bigint, pan bigint, gst bigint, business bigint) language sql security definer as $$
  select
    count(*)                                        as total,
    count(*) filter (where type = 'PAN')            as pan,
    count(*) filter (where type = 'GST')            as gst,
    count(*) filter (where type = 'BUSINESS')       as business
  from public.verification_logs
  where created_at >= current_date;
$$;


-- ============================================================
-- UPDATED_AT trigger for api_keys
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at
  before update on public.api_keys
  for each row execute function public.handle_updated_at();
