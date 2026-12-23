DO $tests$
DECLARE admin_id uuid := 'a3161440-2359-40a6-98f7-f96646a28396';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=admin_id AND role='admin') THEN RAISE EXCEPTION 'Expected configured administrator'; END IF;
  BEGIN
    INSERT INTO storage.objects(bucket_id,name,owner_id) VALUES
      ('rawhikers-media','_storage-regression-own.png',admin_id::text),
      ('rawhikers-media','_storage-regression-other.png','00000000-0000-4000-8000-000000000001'),
      ('rawhikers-media','_storage-regression-unowned.png',NULL);
    PERFORM set_config('request.jwt.claims','{"role":"anon"}',true);
    EXECUTE 'SET LOCAL ROLE anon';
    IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media') THEN RAISE EXCEPTION 'Anonymous file access'; END IF;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims','{"sub":"a3161440-2359-40a6-98f7-f96646a28396","role":"authenticated"}',true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    IF NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media' AND name='_storage-regression-own.png') THEN RAISE EXCEPTION 'Administrator own upload unreadable'; END IF;
    IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media' AND name IN ('_storage-regression-other.png','_storage-regression-unowned.png')) THEN RAISE EXCEPTION 'Administrator can read other or unowned uploads'; END IF;
    EXECUTE 'RESET ROLE';
    UPDATE public.user_roles SET role='editor' WHERE user_id=admin_id;
    EXECUTE 'SET LOCAL ROLE authenticated';
    IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media') THEN RAISE EXCEPTION 'Editor file access'; END IF;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media') THEN RAISE EXCEPTION 'Non-administrator file access'; END IF;
    EXECUTE 'RESET ROLE';
    RAISE SQLSTATE 'ZX001' USING MESSAGE='Storage checks passed; rollback fixtures';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
  END;
  IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media' AND name LIKE '_storage-regression-%') THEN RAISE EXCEPTION 'Fixtures survived rollback'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=admin_id AND role='admin') THEN RAISE EXCEPTION 'Administrator role not restored'; END IF;
  RAISE NOTICE 'Storage security regression checks passed';
END;
$tests$;