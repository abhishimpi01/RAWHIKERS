import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ saveEnquiry: vi.fn(), saveContact: vi.fn() }));
// Exercise the validator+handler without an HTTP transport.
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  let validate = (input: unknown) => input;
  const chain = {
    inputValidator: (fn: (input: unknown) => unknown) => { validate = fn; return chain; },
    handler: (fn: (args: { data: unknown }) => unknown) => (args?: { data: unknown }) => fn({ data: validate(args?.data) }),
  };
  return chain;
} }));
vi.mock("@/lib/leads.server", () => mocks);
import { submitContact, submitEnquiry } from "@/lib/leads.functions";
const input = { name:"Test Trekker",phone:"9876543210",email:"trekker@example.com",trek:"kedarkantha",month:"Jan",participants:2,message:"Test",website:"" };
beforeEach(() => vi.clearAllMocks());
describe("Public lead server functions", () => {
  it("silently discards honeypot-filled enquiries without saving", async () => {
    expect(await submitEnquiry({data:{...input,website:"spam"}})).toEqual({ok:true,reference:null,time:null});
    expect(mocks.saveEnquiry).not.toHaveBeenCalled();
  });
  it("silently discards honeypot-filled contacts without saving", async () => {
    expect(await submitContact({data:{...input,website:"spam"}})).toEqual({ok:true,reference:null,time:null});
    expect(mocks.saveContact).not.toHaveBeenCalled();
  });
  it("rejects invalid direct enquiries before privileged saving", async () => {
    expect(await submitEnquiry({data:{...input,participants:51}})).toEqual(expect.objectContaining({ok:false,errors:{participants:"Enter no more than 50 participants"}}));
    expect(mocks.saveEnquiry).not.toHaveBeenCalled();
  });
  it("rejects invalid direct contacts before privileged saving", async () => {
    expect(await submitContact({data:{...input,email:"bad"}})).toEqual(expect.objectContaining({ok:false,errors:{email:"Enter a valid email address"}}));
    expect(mocks.saveContact).not.toHaveBeenCalled();
  });
});
