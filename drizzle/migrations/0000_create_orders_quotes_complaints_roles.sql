create type public.app_role as enum ('admin');
create type public.lead_status as enum ('nuevo', 'contactado', 'cotizado', 'vendido', 'perdido');
create type public.complaint_status as enum ('pendiente', 'atendido');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  origin text not null default 'web_carrito',
  status public.lead_status not null default 'nuevo',
  customer_name text not null,
  district text not null,
  address text not null,
  items jsonb not null default '[]'::jsonb,
  total_jars integer not null default 0,
  total numeric(10,2) not null default 0,
  free_delivery boolean not null default false,
  privacy_accepted boolean not null default false
);
create index orders_status_created_idx on public.orders (status, created_at desc);
create index orders_created_idx on public.orders (created_at desc);
grant select, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Admins read orders" on public.orders
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update orders" on public.orders
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  origin text not null default 'web_negocios',
  status public.lead_status not null default 'nuevo',
  contact_name text not null,
  business_name text not null,
  business_type text not null,
  city text not null,
  whatsapp text not null,
  presentation text not null,
  approx_quantity text not null,
  message text not null default '',
  privacy_accepted boolean not null default false
);
create index quote_requests_status_created_idx on public.quote_requests (status, created_at desc);
create index quote_requests_created_idx on public.quote_requests (created_at desc);
grant select, update on public.quote_requests to authenticated;
grant all on public.quote_requests to service_role;
alter table public.quote_requests enable row level security;
create policy "Admins read quote requests" on public.quote_requests
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update quote requests" on public.quote_requests
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create sequence public.complaint_number_seq;
grant usage, select on sequence public.complaint_number_seq to service_role;

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  record_number text not null unique default (
    'LR-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.complaint_number_seq')::text, 6, '0')
  ),
  origin text not null default 'web_libro_reclamaciones',
  status public.complaint_status not null default 'pendiente',
  full_name text not null,
  document_number text not null,
  address text not null,
  phone text not null,
  email text not null,
  item_type text not null,
  item_description text not null,
  amount text not null default '',
  complaint_type text not null,
  detail text not null,
  customer_request text not null,
  privacy_accepted boolean not null default false
);
create index complaints_created_idx on public.complaints (created_at desc);
grant select, update on public.complaints to authenticated;
grant all on public.complaints to service_role;
alter table public.complaints enable row level security;
create policy "Admins read complaints" on public.complaints
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update complaints" on public.complaints
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

do $$
begin
  if exists (select 1 from pg_policies where roles && array['public', 'anon']::name[] and concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') then
    raise exception 'a policy that calls has_role still applies to anon: add to authenticated before this revoke';
  end if;
end $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- The first account ever created becomes the administrator.
create or replace function public.assign_first_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.assign_first_admin() from public, anon, authenticated;

create trigger on_auth_user_created_assign_first_admin
  after insert on auth.users
  for each row execute function public.assign_first_admin();