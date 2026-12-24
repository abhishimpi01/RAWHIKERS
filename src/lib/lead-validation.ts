import { z } from "zod";

const name = z.string().trim().min(2, "Enter your full name").max(200, "Name must be 200 characters or fewer");
const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(255, "Email must be 255 characters or fewer");
const message = z.string().trim().max(2000, "Message must be 2000 characters or fewer").default("");
const honeypot = z.string().max(2000).default("");
const captcha = z.string().max(3000).default("");
export const enquirySchema = z.object({
  name,
  phone: z.string().transform(v => v.replace(/\s/g, "")).pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")),
  email,
  trek: z.string().trim().min(1, "This field is required").max(100).regex(/^[a-z0-9-]+$/, "Select a valid trek"),
  month: z.string().trim().min(1, "This field is required").max(30),
  participants: z.coerce.number().int("Enter a whole number of at least 1").min(1, "Enter a whole number of at least 1").max(50, "Enter no more than 50 participants"),
  message,
  website: honeypot,
  captcha,
});
export const contactSchema = z.object({ name, email, message: message.pipe(z.string().min(1, "This field is required")), website: honeypot, captcha });
export type EnquiryInput = z.input<typeof enquirySchema>;
export type ContactInput = z.input<typeof contactSchema>;
export type LeadResult = { ok: true; reference: string | null; time: string | null } | { ok: false; errors: Record<string, string>; message: string };
export function validationErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}
export function generateReference() {
  return `RH-${crypto.randomUUID().replaceAll("-", "").slice(0, 7).toUpperCase()}`;
}
