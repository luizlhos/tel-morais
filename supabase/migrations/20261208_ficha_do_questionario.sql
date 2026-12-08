-- Ficha do aluno (client_info) preenchida a partir do questionário de avaliação (08/12/2026).
-- Só preenche campos VAZIOS (WhatsApp, nascimento, gênero e grupo/objetivo); nunca sobrescreve o que o coach digitou.

create or replace function public.ci_fill(p_uid uuid, a jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare d text := regexp_replace(coalesce(a->>'whatsapp', ''), '\D', '', 'g'); ph text; bd date; g text; grp text;
begin
  if exists (select 1 from public.profiles where id = p_uid and role = 'master') then return; end if;
  if length(d) in (10, 11) then ph := '55' || d; elsif d ~ '^55[0-9]{10,11}$' then ph := d; end if;
  begin bd := (a->>'birth')::date; if bd < date '1900-01-01' or bd > current_date then bd := null; end if;
  exception when others then bd := null; end;
  g := case a->>'sex' when 'M' then 'M' when 'F' then 'F' end;
  grp := case a->>'goal' when 'emagrecimento' then 'Emagrecimento' when 'hipertrofia' then 'Hipertrofia' when 'recomposicao' then 'Recomposição'
                         when 'condicionamento' then 'Condicionamento' when 'saude' then 'Saúde' end;
  if ph is null and bd is null and g is null and grp is null then return; end if;
  insert into public.client_info as c (user_id, phone, birth_date, gender, goal_group)
  values (p_uid, ph, bd, g, grp)
  on conflict (user_id) do update set
    phone = coalesce(c.phone, excluded.phone), birth_date = coalesce(c.birth_date, excluded.birth_date),
    gender = coalesce(c.gender, excluded.gender), goal_group = coalesce(c.goal_group, excluded.goal_group), updated_at = now()
  where c.phone is null or c.birth_date is null or c.gender is null or c.goal_group is null;
end $$;
revoke all on function public.ci_fill(uuid, jsonb) from public, anon, authenticated;

-- a cada questionário novo (aluno, formulário público ou coach). Um erro aqui nunca impede salvar a avaliação.
create or replace function public.assessments_ci() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin perform public.ci_fill(new.user_id, new.answers); exception when others then null; end;
  return new;
end $$;
revoke all on function public.assessments_ci() from public, anon, authenticated;
drop trigger if exists assessments_ci on public.assessments;
create trigger assessments_ci after insert on public.assessments for each row execute function public.assessments_ci();

-- alunos atuais: usa o questionário mais recente de cada um (só campos vazios)
select public.ci_fill(x.user_id, x.answers)
  from (select distinct on (user_id) user_id, answers from public.assessments order by user_id, created_at desc) x;
