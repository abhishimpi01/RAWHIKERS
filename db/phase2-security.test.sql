-- Run as database owner. All test rows and role changes roll back.
DO $tests$
DECLARE
  test_email text := 'phase2-' || gen_random_uuid()::text || '@example.invalid';
  contact_id uuid;
  limited boolean;
  n integer;
BEGIN
  IF NOT EXISTS(SELECT 1 FROM pg_tables WHERE schemaname='public' AND tablename='contact_messages' AND rowsecurity) THEN
    RAISE EXCEPTION 'Contact messages must enable RLS';
  END IF;
  BEGIN
    FOR n IN 1..3 LOOP
      INSERT INTO public.enquiries(full_name,phone,email) VALUES('Phase 2 test','9876543210',test_email);
      INSERT INTO public.contact_messages(name,email,message) VALUES('Phase 2 test',test_email,'Rollback-only test');
    END LOOP;
    limited := false;
    BEGIN
      INSERT INTO public.enquiries(full_name,phone,email) VALUES('Phase 2 test','9876543210',upper(test_email));
    EXCEPTION WHEN SQLSTATE 'P0001' THEN
      IF SQLERRM <> 'LEAD_RATE_LIMIT' THEN RAISE; END IF;
      limited := true;
    END;
    IF NOT limited THEN RAISE EXCEPTION 'Fourth enquiry was accepted'; END IF;
    limited := false;
    BEGIN
      INSERT INTO public.contact_messages(name,email,message,created_at) VALUES('Phase 2 test',upper(test_email),'Rollback-only test',now()-interval '2 hours');
    EXCEPTION WHEN SQLSTATE 'P0001' THEN
      IF SQLERRM <> 'LEAD_RATE_LIMIT' THEN RAISE; END IF;
      limited := true;
    END;
    IF NOT limited THEN RAISE EXCEPTION 'Fourth contact message was accepted'; END IF;
    -- A new rolling hour makes room without a counter-reset job.
    UPDATE public.enquiries SET created_at=now()-interval '2 hours' WHERE email=test_email;
    INSERT INTO public.enquiries(full_name,phone,email) VALUES('Phase 2 test','9876543210',test_email);
    IF (SELECT count(*) FROM public.enquiries WHERE email=test_email)<>4 THEN RAISE EXCEPTION 'Rolling window did not expire'; END IF;
    PERFORM set_config('request.jwt.claims','{"role":"anon"}',true);
    EXECUTE 'SET LOCAL ROLE anon';
    BEGIN
      PERFORM 1 FROM public.enquiries;
      RAISE EXCEPTION 'Anonymous enquiry read allowed';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      PERFORM 1 FROM public.contact_messages;
      RAISE EXCEPTION 'Anonymous contact read allowed';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      INSERT INTO public.contact_messages(name,email,message) VALUES('Anonymous test','anon-' || test_email,'Rollback-only test');
      RAISE EXCEPTION 'Public lead insert allowed';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      INSERT INTO public.contact_messages(name,email,message,status) VALUES('Anonymous test','anon-' || test_email,'Rollback-only test','read');
      RAISE EXCEPTION 'Anonymous status control allowed';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      UPDATE public.contact_messages SET status='read' WHERE email=test_email;
      RAISE EXCEPTION 'Anonymous contact update allowed';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims','{"sub":"a3161440-2359-40a6-98f7-f96646a28396","role":"authenticated"}',true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    SELECT id INTO contact_id FROM public.contact_messages WHERE email=test_email LIMIT 1;
    IF contact_id IS NULL THEN RAISE EXCEPTION 'Admin cannot read messages'; END IF;
    UPDATE public.contact_messages SET status='replied' WHERE id=contact_id;
    IF NOT EXISTS(SELECT 1 FROM public.contact_messages WHERE id=contact_id AND status='replied') THEN RAISE EXCEPTION 'Admin update failed'; END IF;
    DELETE FROM public.contact_messages WHERE id=contact_id;
    IF EXISTS(SELECT 1 FROM public.contact_messages WHERE id=contact_id) THEN RAISE EXCEPTION 'Admin delete failed'; END IF;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    IF EXISTS(SELECT 1 FROM public.contact_messages) THEN RAISE EXCEPTION 'Non-admin reads contacts'; END IF;
    IF EXISTS(SELECT 1 FROM public.enquiries) THEN RAISE EXCEPTION 'Non-admin reads enquiries'; END IF;
    EXECUTE 'RESET ROLE';
    RAISE SQLSTATE 'ZX002' USING MESSAGE='Phase 2 checks passed; rollback';
  EXCEPTION WHEN SQLSTATE 'ZX002' THEN NULL;
  END;
  IF EXISTS(SELECT 1 FROM public.enquiries WHERE email=test_email) OR EXISTS(SELECT 1 FROM public.contact_messages WHERE email IN (test_email,'anon-' || test_email)) THEN
    RAISE EXCEPTION 'Test rows survived rollback';
  END IF;
END;
$tests$;
