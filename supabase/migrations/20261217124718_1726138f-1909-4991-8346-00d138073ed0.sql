DO $$ DECLARE r record; BEGIN FOR r IN SELECT tablename FROM pg_tables WHERE schemaname='public' LOOP
EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC,anon,authenticated',r.tablename);
EXECUTE format('GRANT ALL ON TABLE public.%I TO service_role',r.tablename);
IF r.tablename='user_roles' THEN
EXECUTE 'GRANT SELECT ON public.user_roles TO authenticated';
ELSE
EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON TABLE public.%I TO authenticated',r.tablename);
IF r.tablename NOT IN ('enquiries','enquiry_notes') THEN EXECUTE format('GRANT SELECT ON TABLE public.%I TO anon',r.tablename); END IF;
END IF;
END LOOP; END; $$;
GRANT INSERT(trek_id,trek_name,full_name,phone,email,preferred_month,participants,message) ON public.enquiries TO anon;