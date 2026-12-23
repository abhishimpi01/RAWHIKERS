import { describe, expect, it } from "vitest";
import { contactSchema, enquirySchema, generateReference, validationErrors } from "@/lib/lead-validation";
const valid = { name: "Test Trekker", phone: "9876543210", email: "trekker@example.com", trek: "kedarkantha", month: "Jan", participants: "2", message: "Trail question", website: "" };
describe("Lead validation", () => {
  it("trims names and normalizes phone and email", () => {
    const parsed = enquirySchema.parse({ ...valid, name: "  Test Trekker ", phone: "98765 43210", email: "TREKKER@example.com" });
    expect([parsed.name, parsed.phone, parsed.email]).toEqual(["Test Trekker", "9876543210", "trekker@example.com"]);
  });
  it("requires the six enquiry fields", () => {
    for (const key of ["name", "phone", "email", "trek", "month", "participants"]) expect(enquirySchema.safeParse({ ...valid, [key]: "" }).success).toBe(false);
  });
  it("accepts 1 and 50 participants", () => { for (const participants of [1,50]) expect(enquirySchema.safeParse({ ...valid, participants }).success).toBe(true); });
  it("rejects zero, negative, fractional and over-50 counts", () => { for (const participants of [0,-1,1.5,51]) expect(enquirySchema.safeParse({ ...valid, participants }).success).toBe(false); });
  it("rejects malformed Indian mobile numbers", () => { for (const phone of ["12345", "1234567890", "98765432100"]) expect(enquirySchema.safeParse({ ...valid, phone }).success).toBe(false); });
  it("rejects malformed email addresses for both forms", () => {
    expect(enquirySchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });
  it("enforces name length limits", () => { for (const name of [" ", "a", "x".repeat(201)]) expect(contactSchema.safeParse({ ...valid, name }).success).toBe(false); });
  it("accepts 2000 message characters and rejects 2001 for both forms", () => {
    for (const schema of [enquirySchema,contactSchema]) {
      expect(schema.safeParse({ ...valid, message: "x".repeat(2000) }).success).toBe(true);
      expect(schema.safeParse({ ...valid, message: "x".repeat(2001) }).success).toBe(false);
    }
  });
  it("requires a contact message but permits an empty enquiry message", () => {
    expect(contactSchema.safeParse({ ...valid, message: " " }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, message: "" }).success).toBe(true);
  });
  it("maps errors to individual fields", () => {
    const result = enquirySchema.safeParse({ ...valid, participants: 51 });
    if (result.success) throw new Error("Should fail");
    expect(validationErrors(result.error)["participants"]).toBe("Enter no more than 50 participants");
  });
  it("generates RH followed by exactly seven uppercase alphanumeric characters", () => {
    for (let i=0;i<30;i++) expect(generateReference()).toMatch(/^RH-[A-Z0-9]{7}$/);
  });
});
