alter table public.treks add column if not exists duration_nights integer check (duration_nights >= 0);
