-- Transactional security regression checks. Run as the database owner.
-- All fixtures and role/session changes roll back inside the subtransaction.
DO $tests$
DECLARE
  draft_id uuid;
  published_id uuid;
  inquiry_id uuid;
  media_id uuid;
  n integer;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname='public' AND NOT rowsecurity) THEN
    RAISE EXCEPTION 'Every public table must enable RLS';
  END IF;
  IF (SELECT count(*) FROM public.treks) <> 12 THEN RAISE EXCEPTION 'Expected twelve seeded treks'; END IF;
  IF (SELECT count(*) FROM public.gallery_items) <> 16 THEN RAISE EXCEPTION 'Expected sixteen gallery items'; END IF;
  IF EXISTS (SELECT 1 FROM public.trek_departures WHERE is_published OR extract(year FROM start_date)<>2027) THEN
    RAISE EXCEPTION 'Seed departures must be fixed unpublished 2027 drafts';
  END IF;
  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='trek_departures' AND column_name IN ('seats','booking','sold_out','status')) THEN
    RAISE EXCEPTION 'Departures must remain enquiry-only';
  END IF;
  IF NOT EXISTS(SELECT 1 FROM storage.buckets WHERE id='rawhikers-media' AND file_size_limit=5242880 AND allowed_mime_types=ARRAY['image/*']) THEN
    RAISE EXCEPTION 'Media bucket must allow only images up to 5 MB';
  END IF;
  BEGIN
    INSERT INTO public.treks(slug,name,location,duration_days,starting_price,status)
      VALUES ('_security-draft','Security draft','Test',1,0,'draft') RETURNING id INTO draft_id;
    INSERT INTO public.treks(slug,name,location,duration_days,starting_price,status)
      VALUES ('_security-published','Security published','Test',1,0,'published') RETURNING id INTO published_id;
    INSERT INTO public.trek_highlights(trek_id,text) VALUES(draft_id,'Private highlight');
    INSERT INTO public.media_library(url) VALUES('https://example.invalid/security-only.png') RETURNING id INTO media_id;
    INSERT INTO public.trek_images(trek_id,media_id,type) VALUES(draft_id,media_id,'cover');
    INSERT INTO public.trek_departures(trek_id,start_date,end_date,is_published) VALUES
      (published_id,CURRENT_DATE-2,CURRENT_DATE-1,true),
      (published_id,CURRENT_DATE+2,CURRENT_DATE+3,true),
      (published_id,CURRENT_DATE+4,CURRENT_DATE+5,false);
    INSERT INTO storage.objects(bucket_id,name,owner_id) VALUES
      ('rawhikers-media','_security-own.png','a3161440-2359-40a6-98f7-f96646a28396'),
      ('rawhikers-media','_security-other.png','00000000-0000-4000-8000-000000000001'),
      ('rawhikers-media','_security-unowned.png',NULL);
    BEGIN
      INSERT INTO public.trek_departures(trek_id,start_date,end_date) VALUES(published_id,CURRENT_DATE+10,CURRENT_DATE+9);
      RAISE EXCEPTION 'Inverted departure dates were accepted';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    PERFORM set_config('request.jwt.claims','{"role":"anon"}',true);
    INSERT INTO public.enquiries(full_name,phone,email,message) VALUES('Security test','0000000000','security@example.invalid','Rollback-only fixture');
    EXECUTE 'SET LOCAL ROLE anon';
    IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media') THEN
      RAISE EXCEPTION 'Anonymous users can read private storage';
    END IF;
    IF EXISTS(SELECT 1 FROM public.treks WHERE id=draft_id) THEN RAISE EXCEPTION 'Anonymous draft visibility'; END IF;
    IF EXISTS(SELECT 1 FROM public.trek_highlights WHERE trek_id=draft_id) THEN RAISE EXCEPTION 'Anonymous child visibility'; END IF;
    IF EXISTS(SELECT 1 FROM public.media_library WHERE id=media_id) THEN RAISE EXCEPTION 'Anonymous private media visibility'; END IF;
    SELECT count(*) INTO n FROM public.trek_departures WHERE trek_id=published_id;
    IF n<>1 THEN RAISE EXCEPTION 'Anonymous future published departure filter failed'; END IF;
    BEGIN
      PERFORM 1 FROM public.enquiries;
      RAISE EXCEPTION 'Anonymous users can read enquiries';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      INSERT INTO public.enquiries(full_name,phone,email,message) VALUES('Security test','0000000000','security@example.invalid','Rollback-only fixture');
      RAISE EXCEPTION 'Public lead insert allowed';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      INSERT INTO public.enquiries(full_name,phone,email,status) VALUES('Security test','0000000000','security@example.invalid','closed');
      RAISE EXCEPTION 'Anonymous users can set private enquiry status';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
      INSERT INTO public.treks(slug,name,location,duration_days,starting_price) VALUES('_forbidden','Forbidden','Test',1,0);
      RAISE EXCEPTION 'Anonymous users can create treks';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims','{"sub":"a3161440-2359-40a6-98f7-f96646a28396","role":"authenticated"}',true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    IF NOT public.is_admin() THEN RAISE EXCEPTION 'Verified initial admin was not recognized'; END IF;
    IF NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media' AND name='_security-own.png') THEN
      RAISE EXCEPTION 'Admin cannot read own storage';
    END IF;
    IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media' AND name IN ('_security-other.png','_security-unowned.png')) THEN
      RAISE EXCEPTION 'Admin can read other or unowned storage';
    END IF;
    IF NOT EXISTS(SELECT 1 FROM public.treks WHERE id=draft_id) THEN RAISE EXCEPTION 'Admin cannot read drafts'; END IF;
    SELECT id INTO inquiry_id FROM public.enquiries WHERE email='security@example.invalid';
    IF inquiry_id IS NULL THEN RAISE EXCEPTION 'Admin cannot read enquiries'; END IF;
    UPDATE public.enquiries SET status='contacted' WHERE id=inquiry_id;
    INSERT INTO public.enquiry_notes(enquiry_id,note) VALUES(inquiry_id,'Admin-only note');
    UPDATE public.treks SET status='archived' WHERE id=draft_id;
    IF NOT EXISTS(SELECT 1 FROM public.treks WHERE id=draft_id AND status='archived') THEN RAISE EXCEPTION 'Admin cannot edit hidden content'; END IF;
    BEGIN
      INSERT INTO public.user_roles(user_id,role) VALUES('a3161440-2359-40a6-98f7-f96646a28396','editor');
      RAISE EXCEPTION 'Client can assign roles';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    INSERT INTO storage.objects(bucket_id,name) VALUES('rawhikers-media','_security-check.png');
    EXECUTE 'RESET ROLE';
    -- Temporarily make the same real user an editor, without changing auth.users.
    UPDATE public.user_roles SET role='editor' WHERE user_id='a3161440-2359-40a6-98f7-f96646a28396';
    EXECUTE 'SET LOCAL ROLE authenticated';
    IF public.is_admin() THEN RAISE EXCEPTION 'Editor elevated to admin'; END IF;
    IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media') THEN
      RAISE EXCEPTION 'Editor can read storage, including own uploads';
    END IF;
    IF EXISTS(SELECT 1 FROM public.enquiries) THEN RAISE EXCEPTION 'Editor can read enquiries'; END IF;
    IF EXISTS(SELECT 1 FROM public.enquiry_notes) THEN RAISE EXCEPTION 'Editor can read notes'; END IF;
    IF EXISTS(SELECT 1 FROM public.treks WHERE id=draft_id) THEN RAISE EXCEPTION 'Editor can read hidden content'; END IF;
    IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=auth.uid() AND role='editor') THEN RAISE EXCEPTION 'Own role is unreadable'; END IF;
    UPDATE public.treks SET name='Forbidden edit' WHERE id=published_id;
    IF EXISTS(SELECT 1 FROM public.treks WHERE id=published_id AND name='Forbidden edit') THEN RAISE EXCEPTION 'Editor can edit content'; END IF;
    BEGIN
      INSERT INTO storage.objects(bucket_id,name) VALUES('rawhikers-media','_editor-forbidden.png');
      RAISE EXCEPTION 'Editor can upload media';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    IF EXISTS(SELECT 1 FROM public.user_roles) THEN RAISE EXCEPTION 'User can read someone else''s role'; END IF;
    IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media') THEN
      RAISE EXCEPTION 'Non-admin can read storage, including own uploads';
    END IF;
    EXECUTE 'RESET ROLE';
    RAISE SQLSTATE 'ZX001' USING MESSAGE='Security regression checks passed; rollback fixtures';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
  END;
  IF EXISTS(SELECT 1 FROM public.treks WHERE slug LIKE '_security-%') THEN RAISE EXCEPTION 'Test fixtures survived rollback'; END IF;
  IF EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='rawhikers-media' AND name IN ('_security-own.png','_security-other.png','_security-unowned.png','_security-check.png')) THEN
    RAISE EXCEPTION 'Storage fixtures survived rollback';
  END IF;
  IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id='a3161440-2359-40a6-98f7-f96646a28396' AND role='admin') THEN RAISE EXCEPTION 'Admin role was not restored'; END IF;
END;
$tests$;
