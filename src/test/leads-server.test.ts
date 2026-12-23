import { beforeEach, describe, expect, it, vi } from "vitest";
import { enquirySchema, contactSchema } from "@/lib/lead-validation";
const mocks = vi.hoisted(() => ({ publicFrom: vi.fn(), insert: vi.fn(), single: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ from: mocks.publicFrom }) }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => ({ insert: mocks.insert }) } }));
import { saveEnquiry, saveContact } from "@/lib/leads.server";
const input = { name:"Test Trekker",phone:"9876543210",email:"trekker@example.com",trek:"kedarkantha",month:"Jan",participants:2,message:"Test",website:"" };
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SUPABASE_URL", "https://example.supabase.co"); vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  mocks.publicFrom.mockImplementation((table: string) => {
    const chain = { select: vi.fn(), eq: vi.fn(), is: vi.fn(), maybeSingle: vi.fn() };
    chain.select.mockReturnValue(chain); chain.eq.mockReturnValue(chain); chain.is.mockReturnValue(chain);
    chain.maybeSingle.mockResolvedValue({ data: table === "treks" ? { id:"trek-id",name:"Kedarkantha" } : { name:"Jan" }, error:null });
    return chain;
  });
  mocks.insert.mockReturnValue({ select: () => ({ single: mocks.single }) });
  mocks.single.mockResolvedValue({ data:{created_at:"2026-12-18T06:00:00Z"}, error:null });
});
describe("Lead saving", () => {
  it("uses the published trek lookup for id/name and forces new status", async () => {
    const result = await saveEnquiry(enquirySchema.parse(input));
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({trek_id:"trek-id",trek_name:"Kedarkantha",status:"new",preferred_month:"Jan"}));
    expect(result).toEqual({ok:true,reference:expect.stringMatching(/^RH-[A-Z0-9]{7}$/),time:"2026-12-18T06:00:00Z"});
  });
  it("rejects an unknown month before inserting", async () => {
    const original = mocks.publicFrom.getMockImplementation()!;
    mocks.publicFrom.mockImplementation((table: string) => { const chain = original(table); if(table==="months") chain.maybeSingle.mockResolvedValue({ data:null,error:null }); return chain; });
    const result = await saveEnquiry(enquirySchema.parse({...input,month:"Invalid"}));
    expect(result).toEqual(expect.objectContaining({ok:false,errors:{month:"Select a valid preferred month"}})); expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("rejects an unpublished or missing trek before inserting", async () => {
    const original = mocks.publicFrom.getMockImplementation()!;
    mocks.publicFrom.mockImplementation((table: string) => { const chain = original(table); if(table==="treks") chain.maybeSingle.mockResolvedValue({ data:null,error:null }); return chain; });
    expect(await saveEnquiry(enquirySchema.parse(input))).toEqual(expect.objectContaining({ok:false,errors:{trek:"Select a published trek"}})); expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("retries reference collisions with a different reference", async () => {
    mocks.single.mockResolvedValueOnce({ data:null,error:{code:"23505",message:"duplicate reference"} });
    expect((await saveEnquiry(enquirySchema.parse(input))).ok).toBe(true);
    expect(mocks.insert).toHaveBeenCalledTimes(2);
    expect(mocks.insert.mock.calls[0]?.[0].reference_no).not.toBe(mocks.insert.mock.calls[1]?.[0].reference_no);
  });
  it("stops after five collisions", async () => {
    mocks.single.mockResolvedValue({ data:null,error:{code:"23505",message:"duplicate"} });
    expect((await saveEnquiry(enquirySchema.parse(input))).ok).toBe(false); expect(mocks.insert).toHaveBeenCalledTimes(5);
  });
  it("returns a friendly hourly-limit error for both forms", async () => {
    mocks.single.mockResolvedValue({ data:null,error:{code:"P0001",message:"LEAD_RATE_LIMIT"} });
    for (const result of [await saveEnquiry(enquirySchema.parse(input)),await saveContact(contactSchema.parse(input))]) {
      expect(result).toEqual(expect.objectContaining({ok:false,message:expect.stringContaining("3 submissions per hour")}));
    }
  });
  it("saves contact messages as unread", async () => {
    expect((await saveContact(contactSchema.parse(input))).ok).toBe(true);
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({name:input.name,status:"unread"}));
  });
});
