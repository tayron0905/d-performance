create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'member' check (role in ('member','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  vehicle text not null,
  description text not null default '',
  status text not null default 'concept' check (status in ('concept','planned','active','complete')),
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.editions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  total_copies integer not null check (total_copies > 0),
  allocated_copies integer not null default 0 check (allocated_copies >= 0 and allocated_copies <= total_copies),
  is_open boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.edition_claims (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.editions(id) on delete restrict,
  owner_id uuid not null references auth.users(id) on delete cascade,
  serial_number integer not null,
  created_at timestamptz not null default now(),
  unique (edition_id, serial_number),
  unique (edition_id, owner_id)
);

create table if not exists public.access_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  edition_claim_id uuid references public.edition_claims(id) on delete cascade,
  owner_id uuid references auth.users(id) on delete cascade,
  expires_at timestamptz,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.build_guides (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  edition_claim_id uuid references public.edition_claims(id) on delete cascade,
  title text not null,
  content text not null default '',
  is_private boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.blacklist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  email_hash text,
  reason text not null default '',
  created_at timestamptz not null default now(),
  check (user_id is not null or email_hash is not null)
);

create index if not exists edition_claims_owner_idx on public.edition_claims(owner_id);
create index if not exists access_codes_owner_idx on public.access_codes(owner_id);
create index if not exists build_guides_project_idx on public.build_guides(project_id);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.editions enable row level security;
alter table public.edition_claims enable row level security;
alter table public.access_codes enable row level security;
alter table public.build_guides enable row level security;
alter table public.site_settings enable row level security;
alter table public.blacklist enable row level security;

create policy "Profiles readable by self or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "Admins manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());
create policy "Published projects are public" on public.projects for select using (is_published or public.is_admin());
create policy "Admins manage projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "Open editions are public" on public.editions for select using (is_open or public.is_admin());
create policy "Admins manage editions" on public.editions for all using (public.is_admin()) with check (public.is_admin());
create policy "Owners see their claims" on public.edition_claims for select using (owner_id = auth.uid() or public.is_admin());
create policy "Owners see their access codes" on public.access_codes for select using (owner_id = auth.uid() or public.is_admin());
create policy "Owners see guides" on public.build_guides for select using (
  public.is_admin() or exists (select 1 from public.edition_claims c where c.id = edition_claim_id and c.owner_id = auth.uid())
);
create policy "Admins manage guides" on public.build_guides for all using (public.is_admin()) with check (public.is_admin());
create policy "Public settings readable" on public.site_settings for select using (key like 'public.%' or public.is_admin());
create policy "Admins manage settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage blacklist" on public.blacklist for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.claim_edition(p_edition_id uuid)
returns public.edition_claims
language plpgsql security definer set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_edition public.editions;
  v_claim public.edition_claims;
  v_next integer;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if exists (select 1 from public.blacklist where user_id = v_user) then raise exception 'Account not eligible'; end if;
  select * into v_edition from public.editions where id = p_edition_id for update;
  if not found or not v_edition.is_open then raise exception 'Edition unavailable'; end if;
  if exists (select 1 from public.edition_claims where edition_id = p_edition_id and owner_id = v_user) then raise exception 'Already claimed'; end if;
  if v_edition.allocated_copies >= v_edition.total_copies then raise exception 'Sold out'; end if;
  v_next := v_edition.allocated_copies + 1;
  update public.editions set allocated_copies = v_next where id = p_edition_id;
  insert into public.edition_claims(edition_id, owner_id, serial_number)
    values (p_edition_id, v_user, v_next) returning * into v_claim;
  return v_claim;
end;
$$;
revoke all on function public.claim_edition(uuid) from public;
grant execute on function public.claim_edition(uuid) to authenticated;

insert into storage.buckets (id, name, public) values ('project-media','project-media',true), ('private-guides','private-guides',false) on conflict (id) do nothing;
create policy "Public can read project media" on storage.objects for select using (bucket_id = 'project-media');
create policy "Admins upload project media" on storage.objects for insert to authenticated with check (bucket_id = 'project-media' and public.is_admin());
create policy "Admins manage private guide files" on storage.objects for all to authenticated using (bucket_id = 'private-guides' and public.is_admin()) with check (bucket_id = 'private-guides' and public.is_admin());


-- Create a least-privilege member profile for each newly registered account.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name',''), 'member')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Promote an administrator manually only after reviewing the account:
-- update public.profiles set role = 'admin' where id = '<trusted-auth-user-uuid>';
