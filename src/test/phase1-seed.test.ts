import { describe, expect, it } from "vitest";
import { treks, gallery, itinerary } from "@/lib/trek-data";
import { supabase } from "@/integrations/supabase/client";

// Read-only opt-in integration tests: RUN_SUPABASE_CONNECTION_TEST=1 bun run test --maxWorkers=2
// Privileged RLS mutation checks are transactional in db/phase1-security.test.sql.
describe.runIf(process.env["RUN_SUPABASE_CONNECTION_TEST"] === "1")("Phase 1 seeded content through the public client", () => {
  it("preserves all twelve trek slugs, prices, facts and original cover URLs", async () => {
    const { data, error } = await supabase.from("treks").select("*,regions(name),states(name),difficulty_levels(name),trek_images(type,media_library(url)),trek_months(months(name)),trek_seasons(seasons(name))");
    expect(error).toBeNull();
    expect(data).toHaveLength(12);
    for (const source of treks) {
      const row = data?.find(t => t.slug === source.slug);
      expect(row).toBeDefined();
      expect(row?.name).toBe(source.name);
      expect(row?.location).toBe(source.location);
      expect(row?.starting_price).toBe(source.price);
      expect(row?.duration_days).toBe(source.duration);
      expect(row?.max_altitude_label).toBe(source.altitude);
      expect(row?.short_description).toBe(source.summary);
      expect(row?.regions?.name).toBe(source.region);
      expect(row?.states?.name).toBe(source.state);
      expect(row?.difficulty_levels?.name).toBe(source.difficulty.replace("–", "-"));
      expect(row?.trek_images.find(i => i.type === "cover")?.media_library?.url).toBe(source.image);
      expect(row?.trek_months.map(m => m.months?.name).sort()).toEqual([...source.months].sort());
      expect(row?.trek_seasons.map(s => s.seasons?.name)).toEqual([source.season]);
    }
  }, 15_000);

  it("preserves every itinerary route, description, time, distance and elevation", async () => {
    const { data, error } = await supabase.from("trek_itineraries").select("*,treks(slug)").order("day_number");
    expect(error).toBeNull();
    expect(data).toHaveLength(treks.reduce((n, t) => n + itinerary(t).length, 0));
    for (const trek of treks) {
      itinerary(trek).forEach((day, index) => {
        const row = data?.find(d => d.treks?.slug === trek.slug && d.day_number === index + 1);
        expect(row?.title).toBe(day.title);
        expect(row?.route).toBe(day.route);
        expect(row?.description).toBe(day.text);
        expect(row?.duration_label).toBe(day.time);
        expect(row?.distance_km).toBe(day.distance === "Road / rest" ? 0 : Number.parseFloat(day.distance));
        const elevations = day.altitude.split("→").map(v => Number.parseInt(v.replaceAll(",", "").trim(), 10));
        expect([row?.start_altitude_ft, row?.end_altitude_ft]).toEqual(elevations);
      });
    }
  }, 15_000);

  it("preserves all sixteen gallery captions, categories and image URLs", async () => {
    const { data, error } = await supabase.from("gallery_items").select("*,media_library(url),treks(name)").order("sort_order");
    expect(error).toBeNull();
    expect(data).toHaveLength(16);
    for (const source of gallery) {
      const row = data?.find(g => g.sort_order === source.id);
      expect(row?.caption).toBe(source.caption);
      expect(row?.category).toBe(source.category);
      expect(row?.media_library?.url).toBe(source.image);
      expect(row?.treks?.name).toBe(source.trek);
    }
  }, 15_000);

  it("keeps unconfirmed departures and legal drafts hidden", async () => {
    const departures = await supabase.from("trek_departures").select("*");
    expect(departures.error).toBeNull();
    expect(departures.data).toEqual([]);
    const pages = await supabase.from("content_pages").select("slug");
    expect(pages.error).toBeNull();
    expect(pages.data?.map(p => p.slug)).toEqual(["about"]);
  }, 15_000);

  it("denies anonymous reads of private enquiries and role assignments", async () => {
    const enquiries = await supabase.from("enquiries").select("id");
    expect(enquiries.error?.code).toBe("42501");
    const roles = await supabase.from("user_roles").select("id");
    expect(roles.error?.code).toBe("42501");
    const admin = await supabase.rpc("is_admin");
    expect(admin.error).not.toBeNull();
  }, 15_000);
});
