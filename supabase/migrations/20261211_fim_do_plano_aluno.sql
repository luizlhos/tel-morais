-- Aviso de fim do plano para o aluno (2.35.0)
-- my_billing passa a devolver também o plano ativo do aluno: plan_name, plan_start e plan_end (fim do plano; null = sem data de fim).
-- Base: versão em produção (20261128_teste_gratis). Só foram acrescentados psub e os 3 campos; o resto é igual.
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
    'invoices', coalesce((select json_agg(x) from (
        select id, description, due_date, amount, status, paid_at, paid_amount, method
        from public.fin_invoices where user_id = uid and status <> 'cancelada'
        order by due_date desc limit 12) x), '[]'::json)
  ) into r;
  return r;
end $$;
revoke all on function public.my_billing() from public, anon;
grant execute on function public.my_billing() to authenticated;
