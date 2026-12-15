-- Planos da Consultoria Online + escolha do plano pelo aluno (14/12/2026)
-- Não apaga nada. Cadastra os 4 planos da arte (se ainda não existirem), guarda a escolha do aluno em
-- client_info e entrega os planos ao aluno em my_billing (funciona também com o acesso bloqueado pelo fim do teste).

-- 1) planos da arte: Mensal R$ 100 · Trimestral R$ 250 · Semestral R$ 500 · Anual R$ 800
--    (só cria quando não existe plano com o mesmo nome e período; não mexe nos que já existem)
insert into public.fin_plans (name, price, months, modality)
select v.name, v.price, v.months, 'online'
from (values ('Mensal', 100.00, 1), ('Trimestral', 250.00, 3), ('Semestral', 500.00, 6), ('Anual', 800.00, 12)) as v(name, price, months)
where not exists (select 1 from public.fin_plans p where p.months = v.months and lower(p.name) = lower(v.name));

-- 2) escolha do aluno (cópia do nome e do valor no momento da escolha)
alter table public.client_info add column if not exists plan_choice_id    uuid references public.fin_plans(id) on delete set null;
alter table public.client_info add column if not exists plan_choice_name  text;
alter table public.client_info add column if not exists plan_choice_price numeric(10,2);
alter table public.client_info add column if not exists plan_choice_at    timestamptz;

-- 3) o aluno escolhe (ou limpa, com null) o plano. Não cria assinatura nem fatura: quem confirma é o treinador.
create or replace function public.choose_plan(p_plan uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); pl public.fin_plans;
begin
  if uid is null then raise exception 'Sessão inválida'; end if;
  if not exists (select 1 from public.profiles where id = uid and role = 'user') then raise exception 'Só alunos escolhem plano'; end if;
  if p_plan is null then
    update public.client_info set plan_choice_id = null, plan_choice_name = null, plan_choice_price = null, plan_choice_at = null
    where user_id = uid;
    return;
  end if;
  select * into pl from public.fin_plans where id = p_plan and active;
  if not found then raise exception 'Plano indisponível'; end if;
  insert into public.client_info (user_id, plan_choice_id, plan_choice_name, plan_choice_price, plan_choice_at)
  values (uid, pl.id, pl.name, pl.price, now())
  on conflict (user_id) do update
    set plan_choice_id = excluded.plan_choice_id, plan_choice_name = excluded.plan_choice_name,
        plan_choice_price = excluded.plan_choice_price, plan_choice_at = excluded.plan_choice_at;
end $$;
revoke all on function public.choose_plan(uuid) from public, anon;
grant execute on function public.choose_plan(uuid) to authenticated;

-- 4) quando o treinador define o plano do aluno, a escolha some
create or replace function public.fin_sub_choice() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.active then
    begin
      update public.client_info set plan_choice_id = null, plan_choice_name = null, plan_choice_price = null, plan_choice_at = null
      where user_id = new.user_id and plan_choice_at is not null;
    exception when others then null; end;
  end if;
  return new;
end $$;
revoke all on function public.fin_sub_choice() from public, anon, authenticated;
drop trigger if exists fin_sub_choice on public.fin_subscriptions;
create trigger fin_sub_choice after insert on public.fin_subscriptions for each row execute function public.fin_sub_choice();

-- 5) my_billing: tudo o que já tinha (teste grátis incluso) + planos ativos + escolha atual
create or replace function public.my_billing() returns json
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); st public.fin_settings; r json; has_sub boolean; tend date; psub public.fin_subscriptions;
begin
  if uid is null then raise exception 'Sessão inválida'; end if;
  if exists (select 1 from public.profiles where id = uid and role = 'user') then perform public.fin_job(uid); end if;
  select * into st from public.fin_settings where id = 1;
  has_sub := exists (select 1 from public.fin_subscriptions fs where fs.user_id = uid and fs.active);
  select * into psub from public.fin_subscriptions fs where fs.user_id = uid and fs.active order by fs.start_date desc limit 1;
  if st.trial_days is not null and not has_sub then
    select coalesce(ci.trial_until, (p.created_at at time zone 'America/Recife')::date + st.trial_days - 1) into tend
    from public.profiles p left join public.client_info ci on ci.user_id = p.id where p.id = uid and p.role = 'user';
  end if;
  select json_build_object(
    'today', public.fin_today(),
    'pix_key', st.pix_key, 'pix_name', st.pix_name,
    'alert_days_before', st.alert_days_before, 'alert_on_due', st.alert_on_due, 'block_after_days', st.block_after_days,
    'status', coalesce((select status from public.client_info where user_id = uid), 'ativo'),
    'blocked', coalesce((select billing_blocked from public.client_info where user_id = uid), false),
    'trial_blocked', coalesce((select trial_blocked from public.client_info where user_id = uid), false),
    'trial_end', tend, 'has_sub', has_sub, 'coach_whatsapp', st.coach_whatsapp,
    'plan_name', psub.plan_name, 'plan_start', psub.start_date, 'plan_end', psub.end_date,
    'plans', coalesce((select json_agg(x) from (
        select id, name, price, months from public.fin_plans where active order by months, price) x), '[]'::json),
    'plan_choice', (select json_build_object('id', plan_choice_id, 'name', plan_choice_name, 'price', plan_choice_price, 'at', plan_choice_at)
        from public.client_info where user_id = uid and plan_choice_id is not null),
    'invoices', coalesce((select json_agg(x) from (
        select id, description, due_date, amount, status, paid_at, paid_amount, method
        from public.fin_invoices where user_id = uid and status <> 'cancelada'
        order by due_date desc limit 12) x), '[]'::json)
  ) into r;
  return r;
end $$;
revoke all on function public.my_billing() from public, anon;
grant execute on function public.my_billing() to authenticated;
