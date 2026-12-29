import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const subscribe = createServerFn({ method: "POST" })
  .inputValidator(z.object({ email: z.string().max(254), website: z.string().max(200) }))
  .handler(async ({ data }) => {
    if (data.website) return { ok: true }; // honeypot: bots fill the hidden field
    const email = z.string().email().safeParse(data.email.trim().toLowerCase());
    if (!email.success) return { ok: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("newsletter_subscribers").insert({ email: email.data });
    // 23505: already subscribed, which is fine to report as success.
    if (error && error.code !== "23505") throw new Error("Subscription failed");
    return { ok: true };
  });
