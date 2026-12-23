# Migration tasks
- [x] Port all eight RawHikers pages, navigation, search and detail interactions.
- [x] Preserve supplied images, branding, styles and catalog content.
- [x] Verify typecheck, tests, desktop/mobile pages, filters and demo forms.
- [x] Update migration ledger and hand off source sample content clearly.

## External Supabase verification
- [x] Verify the intended project, installed SDK, generated clients, and environment variable boundaries.
- [x] Add and run read-only connection checks using the configured client.
- [x] Verify browser communication while preserving existing pages and static data.

## Phase 1: database, security and seed data
- [x] Create the complete content schema with constraints, indexes, timestamps and row-level security.
- [x] Create the 5 MB image-only bucket and verify admin-only writes.
- [ ] Make rawhikers-media public after the workspace owner allows public buckets in Privacy & Security.
- [x] Seed all 12 treks, their detail content, 16 gallery items and fixed 2027 departures.
- [x] Seed testimonials, homepage sections, content pages and site settings.
- [x] Assign and verify the admin role for the owner-provided Supabase user UUID.
- [x] Verify transactional access rules, 29 tests, generated types, seed counts and all eight unchanged pages.

## Phase 2: lead persistence (no email)
- [x] Add contact messages and atomic three-per-email hourly protection with private read access.
- [x] Connect only enquiry/contact forms to validated server functions and published trek/month choices.
- [x] Test validation, references, limits, RLS and real browser submissions; remove test rows.
- [x] Verify secret boundaries and provide end-to-end review instructions.
