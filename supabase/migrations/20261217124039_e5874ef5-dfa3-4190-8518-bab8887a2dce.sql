COMMENT ON FUNCTION public.is_admin() IS 'Intentional SECURITY DEFINER role-check API required by RLS. No arguments; returns only whether auth.uid() has admin role. Fixed public search_path; execute revoked from PUBLIC and anon. Does not mutate data or disclose other users. The authenticated SECURITY DEFINER linter finding is accepted for this narrowly scoped helper.';
DO $$ DECLARE r record; p record; read_cond text; insert_cond text; BEGIN FOR r IN SELECT tablename FROM pg_policies WHERE schemaname='public' AND policyname='admin_manage' LOOP
read_cond := '(SELECT public.is_admin())'; insert_cond := '(SELECT public.is_admin())';
FOR p IN SELECT policyname,cmd,qual,with_check FROM pg_policies WHERE schemaname='public' AND tablename=r.tablename AND policyname<>'admin_manage' LOOP
IF p.cmd='SELECT' THEN read_cond := read_cond || ' OR (' || p.qual || ')'; END IF;
IF p.cmd='INSERT' THEN insert_cond := insert_cond || ' OR (' || p.with_check || ')'; END IF;
EXECUTE format('ALTER POLICY %I ON public.%I TO anon',p.policyname,r.tablename);
END LOOP;
EXECUTE format('DROP POLICY admin_manage ON public.%I',r.tablename);
EXECUTE format('CREATE POLICY authenticated_read ON public.%I FOR SELECT TO authenticated USING (%s)',r.tablename,read_cond);
EXECUTE format('CREATE POLICY admin_insert ON public.%I FOR INSERT TO authenticated WITH CHECK (%s)',r.tablename,insert_cond);
EXECUTE format('CREATE POLICY admin_update ON public.%I FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()))',r.tablename);
EXECUTE format('CREATE POLICY admin_delete ON public.%I FOR DELETE TO authenticated USING ((SELECT public.is_admin()))',r.tablename);
END LOOP; END; $$;