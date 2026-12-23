-- Logo addresses editable from /admin.
alter table public.site_settings add column if not exists logo_url text, add column if not exists logo_on_dark_url text;
