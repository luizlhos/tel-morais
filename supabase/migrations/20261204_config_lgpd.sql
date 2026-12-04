-- Configurações gerais do app (linha única) · dados da LGPD configuráveis em Ajustes
-- Responsável pelos dados (controlador), encarregado e e-mail do encarregado.
-- Saem do código (avaliacao.js) para que qualquer coach possa usar o app sem mudar o código.
-- Leitura pública: o termo de consentimento do formulário público (sem login) mostra esses dados.
-- Só o master altera. Não apaga nada.

create table if not exists public.app_settings (
  id              int primary key default 1 check (id = 1),
  controller_name text check (controller_name is null or length(controller_name) <= 120),   -- responsável pelos dados
  dpo_name        text check (dpo_name is null or length(dpo_name) <= 120),                 -- encarregado
  dpo_email       text check (dpo_email is null or (length(dpo_email) <= 160 and dpo_email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  updated_by      uuid references public.profiles(id),
  updated_at      timestamptz not null default now()
);
-- valores iniciais = os que estavam no código; dá para trocar em Ajustes › Privacidade (LGPD)
insert into public.app_settings (id, controller_name, dpo_name, dpo_email)
values (1, 'Tel Morais', 'Tel Morais', 'tel.henrique@hotmail.com')
on conflict (id) do nothing;

alter table public.app_settings enable row level security;
create policy aps_sel on public.app_settings for select to anon, authenticated using (true);
create policy aps_upd on public.app_settings for update to authenticated using (public.is_master()) with check (public.is_master());
revoke insert, delete, truncate on public.app_settings from anon, authenticated;
grant select on public.app_settings to anon, authenticated;
grant update on public.app_settings to authenticated;
