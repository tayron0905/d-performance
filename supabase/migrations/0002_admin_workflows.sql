-- Secure admin workflows and one-time owner access.
alter table public.build_guides add column if not exists guide_file_path text;
alter table public.access_codes add column if not exists guide_id uuid references public.build_guides(id) on delete cascade;

create index if not exists blacklist_user_idx on public.blacklist(user_id);
create index if not exists access_codes_claim_idx on public.access_codes(edition_claim_id);

create or replace function public.create_access_code(p_guide_id uuid, p_expires_at timestamptz default null)
returns text language plpgsql security definer set search_path = public, extensions
as $$
declare v_code text := upper(encode(gen_random_bytes(18), 'hex'));
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  if p_edition_claim_id is not null and not exists (select 1 from public.edition_claims where id=p_edition_claim_id) then
    raise exception 'Edition claim not found';
  end if;
  insert into public.access_codes(code_hash, edition_claim_id, expires_at)
  values (encode(digest(v_code, 'sha256'), 'hex'), p_edition_claim_id, p_expires_at);
  return v_code;
end;
$$;
revoke all on function public.create_access_code(uuid,timestamptz) from public;
grant execute on function public.create_access_code(uuid,timestamptz) to authenticated;

create or replace function public.redeem_access_code(p_code text)
returns boolean language plpgsql security definer set search_path = public
as $$
declare v_user uuid := auth.uid(); v_code public.access_codes;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if exists(select 1 from public.blacklist where user_id=v_user) then raise exception 'Account not eligible'; end if;
  select * into v_code from public.access_codes
    where code_hash=encode(digest(upper(trim(p_code)), 'sha256'),'hex')
      and redeemed_at is null and (expires_at is null or expires_at > now())
    for update;
  if not found then raise exception 'Code invalid, expired or already used'; end if;
  update public.access_codes set owner_id=v_user, redeemed_at=now() where id=v_code.id;
  return true;
end;
$$;
revoke all on function public.redeem_access_code(text) from public;
grant execute on function public.redeem_access_code(text) to authenticated;

drop policy if exists "Owners see guides" on public.build_guides;
create policy "Owners see guides" on public.build_guides for select using (
  public.is_admin()
  or (edition_claim_id is not null and exists (
    select 1 from public.edition_claims c where c.id=edition_claim_id and c.owner_id=auth.uid()
  ))
  or exists (
    select 1 from public.access_codes ac
    where ac.edition_claim_id=build_guides.edition_claim_id
      and ac.owner_id=auth.uid() and ac.redeemed_at is not null
  )
);

-- Owners may read only their own private guide objects. Object names must start with the guide UUID.
drop policy if exists "Admins manage private guide files" on storage.objects;
create policy "Admins manage private guide files" on storage.objects for all to authenticated
using (bucket_id='private-guides' and public.is_admin())
with check (bucket_id='private-guides' and public.is_admin());
create policy "Owners read private guide files" on storage.objects for select to authenticated
using (
  bucket_id='private-guides'
  and exists (
    select 1 from public.build_guides g
    where name like g.id::text || '/%'
      and (
        (g.edition_claim_id is not null and exists(select 1 from public.edition_claims c where c.id=g.edition_claim_id and c.owner_id=auth.uid()))
        or exists(select 1 from public.access_codes ac where ac.edition_claim_id=g.edition_claim_id and ac.owner_id=auth.uid() and ac.redeemed_at is not null)
      )
  )
);

-- Guide owners can download only the file attached to a guide they can read.
create policy "Owners read guide attachments" on storage.objects for select to authenticated
using (
  bucket_id='private-guides'
  and exists (
    select 1 from public.build_guides g
    where name = g.guide_file_path
      and (
        public.is_admin()
        or (g.edition_claim_id is not null and exists(select 1 from public.edition_claims c where c.id=g.edition_claim_id and c.owner_id=auth.uid()))
        or exists(select 1 from public.access_codes ac where ac.guide_id=g.id and ac.owner_id=auth.uid() and ac.redeemed_at is not null)
      )
  )
);
