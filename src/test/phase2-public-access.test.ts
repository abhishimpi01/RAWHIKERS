import { describe, expect, it } from "vitest";
import { supabase } from "@/integrations/supabase/client";
describe.runIf(process.env["RUN_SUPABASE_CONNECTION_TEST"] === "1")("Phase 2 anonymous access", () => {
  for (const table of ["enquiries", "contact_messages"] as const) {
    it(`denies public reads of ${table}`, async () => {
      const { error, data } = await supabase.from(table).select("id");
      expect(error?.code).toBe("42501");
      expect(data).toBeNull();
    });
  }
});
