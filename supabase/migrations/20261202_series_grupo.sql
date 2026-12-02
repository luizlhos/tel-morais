-- Meta de séries por semana por grupo muscular, definida pelo treinador para cada aluno (02/12/2026)
-- Não apaga nada. Coluna nova em client_info: objeto {"Peito":10,"Costas":12,...} ou null.
alter table public.client_info add column if not exists series_meta jsonb
  check (series_meta is null or jsonb_typeof(series_meta) = 'object');
