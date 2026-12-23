CREATE TABLE public.contact_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL CHECK(length(trim(name)) BETWEEN 2 AND 200), email text NOT NULL CHECK(length(email)<=255 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'), message text NOT NULL CHECK(length(trim(message)) BETWEEN 1 AND 2000), status text NOT NULL DEFAULT 'unread' CHECK(status IN ('unread','read','replied')), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
REVOKE ALL ON public.contact_messages FROM PUBLIC,anon,authenticated;
GRANT INSERT(name,email,message) ON public.contact_messages TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_submit ON public.contact_messages FOR INSERT TO anon WITH CHECK(status='unread');
CREATE POLICY admin_manage ON public.contact_messages FOR ALL TO authenticated USING((SELECT public.is_admin())) WITH CHECK((SELECT public.is_admin()));
CREATE TRIGGER contact_messages_updated_at BEFORE UPDATE ON public.contact_messages FOR EACH ROW EXECUTE FUNCTION public.rawhikers_updated_at();
CREATE INDEX contact_messages_email_created_idx ON public.contact_messages(lower(email),created_at);
CREATE INDEX enquiries_email_created_idx ON public.enquiries(lower(email),created_at);
CREATE OR REPLACE FUNCTION public.rawhikers_limit_leads() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE recent_count integer;
BEGIN
NEW.email := lower(trim(NEW.email));
-- Always use database time: clients cannot bypass the window by backdating inserts.
NEW.created_at := clock_timestamp();
PERFORM pg_advisory_xact_lock(hashtextextended(TG_TABLE_NAME || ':' || NEW.email,0));
IF TG_TABLE_NAME='enquiries' THEN
 SELECT count(*) INTO recent_count FROM public.enquiries WHERE lower(email)=NEW.email AND created_at > clock_timestamp()-interval '1 hour';
ELSE
 SELECT count(*) INTO recent_count FROM public.contact_messages WHERE lower(email)=NEW.email AND created_at > clock_timestamp()-interval '1 hour';
END IF;
IF recent_count >= 3 THEN RAISE EXCEPTION USING ERRCODE='P0001',MESSAGE='LEAD_RATE_LIMIT'; END IF;
RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.rawhikers_limit_leads() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER enquiries_hourly_limit BEFORE INSERT ON public.enquiries FOR EACH ROW EXECUTE FUNCTION public.rawhikers_limit_leads();
CREATE TRIGGER contact_messages_hourly_limit BEFORE INSERT ON public.contact_messages FOR EACH ROW EXECUTE FUNCTION public.rawhikers_limit_leads();