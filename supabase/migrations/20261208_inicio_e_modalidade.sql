-- Ficha do aluno: Início = dia do cadastro; Modalidade vem do plano financeiro (08/12/2026).

-- 1) modalidade no plano
alter table public.fin_plans add column if not exists modality text
  check (modality is null or modality in ('online','presencial','hibrido'));

-- 2) dia do cadastro no horário de Recife
create or replace function public.ci_start_of(p_uid uuid) returns date
language sql stable security definer set search_path = '' as $$
  select (created_at at time zone 'America/Recife')::date from public.profiles where id = p_uid and role <> 'master'
$$;
revoke all on function public.ci_start_of(uuid) from public, anon, authenticated;

-- novo aluno: a ficha já nasce com o Início (nunca impede o cadastro)
create or replace function public.profiles_ci() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin
    if new.role is distinct from 'master' then
      insert into public.client_info as c (user_id, start_date)
      values (new.id, (coalesce(new.created_at, now()) at time zone 'America/Recife')::date)
      on conflict (user_id) do update set start_date = coalesce(c.start_date, excluded.start_date);
    end if;
  exception when others then null; end;
  return new;
end $$;
revoke all on function public.profiles_ci() from public, anon, authenticated;
drop trigger if exists profiles_ci on public.profiles;
create trigger profiles_ci after insert on public.profiles for each row execute function public.profiles_ci();

-- 3) plano do aluno -> modalidade da ficha
create or replace function public.ci_mod_from_plan(p_uid uuid, p_plan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare m text;
begin
  select modality into m from public.fin_plans where id = p_plan;
  if m is null then return; end if;
  insert into public.client_info as c (user_id, modality, start_date) values (p_uid, m, public.ci_start_of(p_uid))
  on conflict (user_id) do update set modality = m, updated_at = now() where c.modality is distinct from m;
end $$;
revoke all on function public.ci_mod_from_plan(uuid, uuid) from public, anon, authenticated;

create or replace function public.fin_sub_ci() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.active and new.plan_id is not null then
    begin perform public.ci_mod_from_plan(new.user_id, new.plan_id); exception when others then null; end;
  end if;
  return new;
end $$;
revoke all on function public.fin_sub_ci() from public, anon, authenticated;
drop trigger if exists fin_sub_ci on public.fin_subscriptions;
create trigger fin_sub_ci after insert on public.fin_subscriptions for each row execute function public.fin_sub_ci();

-- mudou a modalidade de um plano: alunos com esse plano ativo acompanham
create or replace function public.fin_plan_ci() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.modality is not null and new.modality is distinct from old.modality then
    update public.client_info c set modality = new.modality, updated_at = now()
      from public.fin_subscriptions s where s.plan_id = new.id and s.active and c.user_id = s.user_id;
  end if;
  return new;
end $$;
revoke all on function public.fin_plan_ci() from public, anon, authenticated;
drop trigger if exists fin_plan_ci on public.fin_plans;
create trigger fin_plan_ci after update of modality on public.fin_plans for each row execute function public.fin_plan_ci();

-- 4) alunos atuais: Início vazio = dia do cadastro
insert into public.client_info as c (user_id, start_date)
  select p.id, public.ci_start_of(p.id) from public.profiles p where p.role <> 'master'
on conflict (user_id) do update set start_date = excluded.start_date where c.start_date is null;
