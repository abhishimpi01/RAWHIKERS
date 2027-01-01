alter table public.treks
  add column if not exists offer_label text,
  add column if not exists offer_price integer check (offer_price >= 0),
  add column if not exists offer_starts date,
  add column if not exists offer_ends date,
  add constraint treks_offer_dates check (offer_ends >= offer_starts);
