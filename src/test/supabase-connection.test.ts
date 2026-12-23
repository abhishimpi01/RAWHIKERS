import { describe, expect, it, vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";

describe("RawHikers Supabase configuration", () => {
  it("uses the intended external project and matching Vite configuration", () => {
    const { data } = supabase.storage.from("connection-probe").getPublicUrl("probe");
    const origin = new URL(data.publicUrl).origin;
    expect(origin).toBe("https://npssgwrvogdrizbrgsik.supabase.co");
    expect(import.meta.env["VITE_SUPABASE_URL"]).toBe(origin);
    expect(import.meta.env["VITE_SUPABASE_PROJECT_ID"]).toBe("npssgwrvogdrizbrgsik");
  });

  it("sends the matching publishable key, not a server secret", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("[]", { status: 200 }));
    try {
      await supabase.storage.listBuckets();
      expect(fetchSpy).toHaveBeenCalledOnce();
      const headers = new Headers(fetchSpy.mock.calls[0]?.[1]?.headers);
      const key = headers.get("apikey");
      expect(key).toBe(import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]);
      expect(key?.startsWith("sb_publishable_")).toBe(true);
      expect(key?.startsWith("sb_secret_")).toBe(false);
    } finally {
      fetchSpy.mockRestore();
    }
  });
});

// Opt in to network checks; ordinary tests remain independent of network uptime.
// These requests create no tables, buckets, accounts, or records.
describe.runIf(process.env["RUN_SUPABASE_CONNECTION_TEST"] === "1")("Live Supabase connection", () => {
  it("communicates through the configured SDK", async () => {
    const { data, error } = await supabase.storage.listBuckets();
    expect(error).toBeNull();
    expect(Array.isArray(data)).toBe(true);
    // An anonymous bucket listing is not an inventory of private buckets.
  }, 15_000);

  it("reaches the database gateway with the public key", async () => {
    // Deliberately absent relation: PGRST205 proves a database API response,
    // not successful access to a real table or its row-level policies.
    const response = await fetch(`${import.meta.env["VITE_SUPABASE_URL"]}/rest/v1/_rawhikers_connection_probe?select=*&limit=0`, {
      headers: { apikey: import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] },
    });
    const body = await response.json();
    expect(response.status).toBe(404);
    expect(body.code).toBe("PGRST205");
  }, 15_000);
});