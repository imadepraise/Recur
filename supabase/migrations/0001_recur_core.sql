







create extension if not exists pgcrypto;

create type public.app_role as enum ('user','admin');
create type public.subscription_status as enum ('active','paused','cancelled');
create type public.billing_interval as enum ('weekly','monthly','quarterly','yearly','custom');
create type public.discovery_source as enum ('manual','csv_import','email_receipt','financial_provider','recurring_transaction_analysis');
create type public.candidate_status as enum ('pending','accepted','dismissed');
create type public.link_review_status as enum ('proposed','verified','rejected','retired');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_recur_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id, display_name)
  values(new.id, coalesce(new.raw_user_meta_data ->> 'display_name',''));
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.guard_profile_role()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.role is distinct from old.role and not public.is_recur_admin() then
    raise exception 'Only a Recur administrator can change account roles';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_guard_role before update on public.profiles
for each row execute procedure public.guard_profile_role();

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null default 'Other',
  website_url text,
  logo_url text,
  official_domains text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  service_name text not null,
  category text not null default 'Other',
  amount numeric(14,2) not null check(amount > 0),
  currency char(3) not null,
  interval public.billing_interval not null,
  custom_interval_days integer check(custom_interval_days is null or custom_interval_days > 0),
  next_billing_date date,
  status public.subscription_status not null default 'active',
  payment_method text,
  source public.discovery_source not null default 'manual',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index subscriptions_user_status_idx on public.subscriptions(user_id,status);
create index subscriptions_next_billing_idx on public.subscriptions(user_id,next_billing_date);

create table public.billing_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  amount numeric(14,2) not null check(amount >= 0),
  currency char(3) not null,
  event_type text not null check(event_type in ('renewal','price_change','failed','refund','manual_record')),
  occurred_at timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now()
);
create index billing_events_user_date_idx on public.billing_events(user_id,occurred_at desc);

create table public.subscription_candidates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source public.discovery_source not null,
  service_name text not null,
  amount numeric(14,2) check(amount is null or amount > 0),
  currency char(3),
  interval public.billing_interval,
  next_billing_date date,
  confidence numeric(4,3) check(confidence is null or (confidence >= 0 and confidence <= 1)),
  evidence_date date,
  status public.candidate_status not null default 'pending',
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index candidates_user_status_idx on public.subscription_candidates(user_id,status,created_at desc);

create table public.discovery_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null check(source in ('email','financial_provider')),
  provider text not null,
  consent_scope text[] not null default '{}',
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.cancellation_links (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  url text not null,
  link_type text not null check(link_type in ('cancel','manage','support','instructions')),
  review_status public.link_review_status not null default 'proposed',
  proposed_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  last_checked_at timestamptz,
  check_note text,
  created_at timestamptz not null default now()
);
create index cancellation_links_service_status_idx on public.cancellation_links(service_id,review_status);

create table public.link_check_events (
  id uuid primary key default gen_random_uuid(),
  cancellation_link_id uuid references public.cancellation_links(id) on delete set null,
  service_id uuid references public.services(id) on delete cascade,
  checked_url text not null,
  final_url text,
  http_status integer,
  outcome text not null,
  content_fingerprint text,
  details text,
  checked_at timestamptz not null default now()
);
create index link_check_events_service_date_idx on public.link_check_events(service_id,checked_at desc);

create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_table text not null,
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_events enable row level security;
alter table public.subscription_candidates enable row level security;
alter table public.discovery_consents enable row level security;
alter table public.cancellation_links enable row level security;
alter table public.link_check_events enable row level security;
alter table public.admin_audit_log enable row level security;

create policy "profiles_select_own_admin" on public.profiles for select to authenticated
using(id=(select auth.uid()) or (select public.is_recur_admin()));
create policy "profiles_update_own_admin" on public.profiles for update to authenticated
using(id=(select auth.uid()) or (select public.is_recur_admin()))
with check(id=(select auth.uid()) or (select public.is_recur_admin()));
create policy "profiles_admin_insert" on public.profiles for insert to authenticated
with check((select public.is_recur_admin()));

create policy "services_read_active" on public.services for select to anon,authenticated
using(is_active or (select public.is_recur_admin()));
create policy "services_admin_manage" on public.services for all to authenticated
using((select public.is_recur_admin())) with check((select public.is_recur_admin()));

create policy "subscriptions_select_own" on public.subscriptions for select to authenticated
using(user_id=(select auth.uid()) or (select public.is_recur_admin()));
create policy "subscriptions_insert_own" on public.subscriptions for insert to authenticated
with check(user_id=(select auth.uid()) or (select public.is_recur_admin()));
create policy "subscriptions_update_own" on public.subscriptions for update to authenticated
using(user_id=(select auth.uid()) or (select public.is_recur_admin()))
with check(user_id=(select auth.uid()) or (select public.is_recur_admin()));
create policy "subscriptions_delete_own" on public.subscriptions for delete to authenticated
using(user_id=(select auth.uid()) or (select public.is_recur_admin()));

create policy "billing_events_select_own" on public.billing_events for select to authenticated
using(user_id=(select auth.uid()) or (select public.is_recur_admin()));
create policy "billing_events_insert_own" on public.billing_events for insert to authenticated
with check((user_id=(select auth.uid()) and exists(
  select 1 from public.subscriptions s where s.id=subscription_id and s.user_id=(select auth.uid())
)) or (select public.is_recur_admin()));
create policy "billing_events_admin_manage" on public.billing_events for all to authenticated
using((select public.is_recur_admin())) with check((select public.is_recur_admin()));

create policy "candidates_own_all" on public.subscription_candidates for all to authenticated
using(user_id=(select auth.uid()) or (select public.is_recur_admin()))
with check(user_id=(select auth.uid()) or (select public.is_recur_admin()));

create policy "consents_select_own" on public.discovery_consents for select to authenticated
using(user_id=(select auth.uid()) or (select public.is_recur_admin()));
create policy "consents_insert_own" on public.discovery_consents for insert to authenticated
with check(user_id=(select auth.uid()));
create policy "consents_revoke_own" on public.discovery_consents for update to authenticated
using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

create policy "links_read_verified" on public.cancellation_links for select to anon,authenticated
using(review_status='verified' or (select public.is_recur_admin()));
create policy "links_admin_manage" on public.cancellation_links for all to authenticated
using((select public.is_recur_admin())) with check((select public.is_recur_admin()));

create policy "link_checks_admin_only" on public.link_check_events for all to authenticated
using((select public.is_recur_admin())) with check((select public.is_recur_admin()));
create policy "audit_admin_read" on public.admin_audit_log for select to authenticated
using((select public.is_recur_admin()));
create policy "audit_admin_insert" on public.admin_audit_log for insert to authenticated
with check((select public.is_recur_admin()));

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at=now(); return new; end; $$;

create trigger profiles_updated_at before update on public.profiles
for each row execute procedure public.set_updated_at();
create trigger services_updated_at before update on public.services
for each row execute procedure public.set_updated_at();
create trigger subscriptions_updated_at before update on public.subscriptions
for each row execute procedure public.set_updated_at();
