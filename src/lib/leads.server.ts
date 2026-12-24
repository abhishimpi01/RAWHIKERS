import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { sendLeadAlert } from "./notify.server";
import { generateReference, type enquirySchema, type contactSchema, type LeadResult } from "./lead-validation";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Missing public Supabase configuration");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}
export async function loadEnquiryOptions() {
  const client = publicClient();
  const [treks, months] = await Promise.all([
    client.from("treks").select("slug,name").eq("status", "published").is("deleted_at", null).order("featured_order").order("created_at"),
    client.from("months").select("name,month_number").order("month_number"),
  ]);
  if (treks.error || months.error) throw new Error("We couldn't load trek choices. Please try again.");
  return { treks: treks.data ?? [], months: months.data ?? [] };
}

function failure(error: { code?: string; message: string }): LeadResult {
  if (error.message.includes("LEAD_RATE_LIMIT")) return { ok: false, errors: {}, message: "You can send up to 3 submissions per hour with this email address. Please try again later." };
  console.error("Lead submission failed", { code: error.code });
  return { ok: false, errors: {}, message: "We couldn't save your message. Please try again." };
}

// Runs after a lead is saved; a failed alert never fails the submission.
async function afterLeadSaved(kind: "enquiry" | "contact", details: Record<string, unknown>) {
  await sendLeadAlert(kind, details);
}

export async function saveEnquiry(input: z.output<typeof enquirySchema>): Promise<LeadResult> {
  try {
    const client = publicClient();
    const [trek, month] = await Promise.all([
      client.from("treks").select("id,name").eq("slug", input.trek).eq("status", "published").is("deleted_at", null).maybeSingle(),
      client.from("months").select("name").eq("name", input.month).maybeSingle(),
    ]);
    if (trek.error || month.error) throw new Error("Choices unavailable");
    const errors: Record<string, string> = {};
    if (!trek.data) errors["trek"] = "Select a published trek";
    if (!month.data) errors["month"] = "Select a valid preferred month";
    if (Object.keys(errors).length || !trek.data || !month.data) return { ok: false, errors, message: "Please check the highlighted fields." };
    // Privileged client is reachable only after server-side input validation and published-choice checks.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (let attempt = 0; attempt < 5; attempt++) {
      const reference = generateReference();
      const id = crypto.randomUUID();
      const { data, error } = await supabaseAdmin.from("enquiries").insert({
        id, reference_no: reference, full_name: input.name, phone: input.phone, email: input.email,
        trek_id: trek.data.id, trek_name: trek.data.name, preferred_month: month.data.name,
        participants: input.participants, message: input.message, status: "new",
      }).select("created_at").single();
      if (error?.code === "23505") continue;
      if (error || !data) return failure(error ?? { message: "No insert result" });
      await afterLeadSaved("enquiry", { ...input, reference, trek: trek.data.name }).catch(() => console.error("Post-save notification failed"));
      return { ok: true, reference, time: data.created_at };
    }
    return failure({ message: "Reference retries exhausted" });
  } catch { return failure({ message: "Save unavailable" }); }
}
export async function saveContact(input: z.output<typeof contactSchema>): Promise<LeadResult> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const { data, error } = await supabaseAdmin.from("contact_messages").insert({ id, name: input.name, email: input.email, message: input.message, status: "unread" }).select("created_at").single();
    if (error || !data) return failure(error ?? { message: "No insert result" });
    await afterLeadSaved("contact", input).catch(() => console.error("Post-save notification failed"));
    return { ok: true, reference: null, time: data.created_at };
  } catch { return failure({ message: "Save unavailable" }); }
}
