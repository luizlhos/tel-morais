-- Avaliação: situação (rascunho → enviada → analisada), envio pelo aluno, fotos travadas depois de salvas,
-- pedido de alteração ao coach e exclusão só pelo coach (PR C, 08/12/2026).

-- 1) Novas colunas
alter table public.assessments
  add column if not exists status      text not null default 'rascunho',
  add column if not exists sent_at     timestamptz,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references public.profiles(id) on delete set null,
  add column if not exists photos_at   timestamptz,                    -- última vez que o aluno salvou fotos
  add column if not exists photos_new  boolean not null default false, -- fotos salvas depois do envio, ainda não vistas pelo coach
  add column if not exists photos_skip boolean not null default false, -- coach dispensou as fotos que faltam (some o lembrete do aluno)
  add column if not exists req_msg     text,
  add column if not exists req_at      timestamptz,
  add column if not exists req_done_at timestamptz;

alter table public.assessments drop constraint if exists assessments_status_check;
alter table public.assessments add constraint assessments_status_check check (status in ('rascunho','enviada','analisada'));
alter table public.assessments drop constraint if exists assessments_req_msg_check;
alter table public.assessments add constraint assessments_req_msg_check check (req_msg is null or char_length(req_msg) <= 500);
alter table public.assessments add column if not exists req_open boolean generated always as (req_at is not null and req_done_at is null) stored;

-- Avaliações que já existiam contam como analisadas, para não aparecerem todas de uma vez no Painel.
update public.assessments set status = 'analisada', sent_at = coalesce(sent_at, created_at) where status = 'rascunho';

create index if not exists assessments_fila_idx on public.assessments (status) where status = 'enviada' or photos_new or req_open;

-- 2) Exclusão de avaliação: só o coach (master). O aluno pede pelo app (LGPD).
drop policy if exists assess_del on public.assessments;
create policy assess_del on public.assessments for delete to authenticated using ( public.is_master() );
-- assess_upd continua só master; o aluno muda a situação pelas funções abaixo.

-- 3) Fotos: o aluno só cria foto nova na pasta da própria avaliação. Trocar (sobrescrever) e apagar: só o coach.
drop policy if exists photos_ins on storage.objects;
create policy photos_ins on storage.objects for insert to authenticated
  with check ( bucket_id = 'assessment-photos'
               and ( public.is_master()
                     or ( (storage.foldername(name))[1] = (select auth.uid())::text and public.is_active()
                          and exists (select 1 from public.assessments a
                                       where a.id::text = (storage.foldername(name))[2] and a.user_id = (select auth.uid())) ) ) );
drop policy if exists photos_upd on storage.objects;
create policy photos_upd on storage.objects for update to authenticated
  using ( bucket_id = 'assessment-photos' and public.is_master() )
  with check ( bucket_id = 'assessment-photos' and public.is_master() );
drop policy if exists photos_del on storage.objects;
create policy photos_del on storage.objects for delete to authenticated
  using ( bucket_id = 'assessment-photos' and public.is_master() );

-- 4) Funções do aluno (só na própria avaliação, conta ativa)
create or replace function public.assessment_send(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.assessments set status = 'enviada', sent_at = now()
   where id = p_id and user_id = (select auth.uid()) and status = 'rascunho' and public.is_active();
  if not found then raise exception 'not_allowed'; end if;
end $$;

create or replace function public.assessment_photos_saved(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.assessments set photos_at = now(), photos_new = (photos_new or status <> 'rascunho')
   where id = p_id and user_id = (select auth.uid()) and public.is_active();
  if not found then raise exception 'not_allowed'; end if;
end $$;

create or replace function public.assessment_request(p_id uuid, p_msg text) returns void
language plpgsql security definer set search_path = '' as $$
declare m text := left(btrim(coalesce(p_msg, '')), 500);
begin
  if m = '' then raise exception 'empty'; end if;
  update public.assessments set req_msg = m, req_at = now(), req_done_at = null
   where id = p_id and user_id = (select auth.uid()) and public.is_active();
  if not found then raise exception 'not_allowed'; end if;
end $$;

-- 5) Quantidade de fotos salvas da avaliação (coluna calculada: select=...,photos_n)
create or replace function public.photos_n(a public.assessments) returns integer
language sql stable security definer set search_path = '' as $$
  select case when public.is_master() or a.user_id = (select auth.uid()) then
    (select count(*)::int from storage.objects o
      where o.bucket_id = 'assessment-photos' and o.name like a.user_id::text || '/' || a.id::text || '/%')
  end
$$;

revoke all on function public.assessment_send(uuid), public.assessment_photos_saved(uuid),
  public.assessment_request(uuid, text), public.photos_n(public.assessments) from public, anon;
grant execute on function public.assessment_send(uuid), public.assessment_photos_saved(uuid),
  public.assessment_request(uuid, text), public.photos_n(public.assessments) to authenticated;
