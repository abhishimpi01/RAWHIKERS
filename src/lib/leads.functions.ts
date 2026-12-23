import { createServerFn } from "@tanstack/react-start";
import { contactSchema, enquirySchema, validationErrors, type LeadResult } from "./lead-validation";

export const getEnquiryOptions = createServerFn({ method: "GET" }).handler(async () => {
  const { loadEnquiryOptions } = await import("./leads.server");
  return loadEnquiryOptions();
});

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => enquirySchema.safeParse(input))
  .handler(async ({ data }): Promise<LeadResult> => {
    if (!data.success) return { ok: false, errors: validationErrors(data.error), message: "Please check the highlighted fields." };
    if (data.data.website) return { ok: true, reference: null, time: null };
    const { saveEnquiry } = await import("./leads.server");
    return saveEnquiry(data.data);
  });

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => contactSchema.safeParse(input))
  .handler(async ({ data }): Promise<LeadResult> => {
    if (!data.success) return { ok: false, errors: validationErrors(data.error), message: "Please check the highlighted fields." };
    if (data.data.website) return { ok: true, reference: null, time: null };
    const { saveContact } = await import("./leads.server");
    return saveContact(data.data);
  });
