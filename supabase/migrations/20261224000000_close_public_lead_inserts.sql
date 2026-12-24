-- Leads are saved only by the server (service role), after validation and the captcha check.
revoke insert on public.enquiries, public.contact_messages from public, anon, authenticated;
