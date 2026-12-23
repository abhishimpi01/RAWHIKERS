import { describe, expect, it } from "vitest";
import { filterTreks, validateEnquiry } from "@/lib/trek-rules";
import { getUpcoming, itinerary, treks } from "@/lib/trek-data";

describe("Preserved RawHikers catalog", () => {
  it("keeps all 12 source treks and sample prices", () => {
    expect(treks).toHaveLength(12);
    expect(treks.find(t => t.slug === "kedarkantha")?.price).toBe(8999);
    expect(treks.find(t => t.slug === "chadar")?.price).toBe(24999);
  });
  it("searches names, locations and regions case-insensitively", () => {
    expect(filterTreks(new URLSearchParams({ q: "  KEDARKANTHA " })).map(t => t.slug)).toEqual(["kedarkantha"]);
    expect(filterTreks(new URLSearchParams({ q: "Manali" })).map(t => t.slug)).toEqual(["hampta-pass"]);
  });
  it("combines difficulty, month, duration and inclusive price limits", () => {
    expect(filterTreks(new URLSearchParams({ difficulty: "Easy", month: "Jun", duration: "2", price: "2999" })).map(t => t.slug)).toEqual(["rajmachi"]);
    expect(filterTreks(new URLSearchParams({ price: "2998" }))).toHaveLength(0);
  });
  it("filters a region and sorts sample prices", () => {
    expect(filterTreks(new URLSearchParams({ region: "Himachal Pradesh", sort: "low" })).map(t => t.slug)).toEqual(["triund", "hampta-pass"]);
  });
  it("preserves an itinerary day for every source trek day", () => {
    for (const trek of treks) expect(itinerary(trek)).toHaveLength(trek.duration);
  });
  it("moves past sample departures into the following year and sorts them", () => {
    const departures = getUpcoming(new Date(2026, 11, 17));
    expect(departures).toHaveLength(8);
    expect(departures[0]?.slug).toBe("kedarkantha");
    expect(departures[0]?.startDate.getFullYear()).toBe(2027);
    for (const departure of departures) expect(departure.startDate >= new Date(2026, 11, 17)).toBe(true);
  });
});

function enquiry(overrides: Record<string, string> = {}) {
  const fd = new FormData();
  for (const [key, value] of Object.entries({ name: "Test Trekker", phone: "9876543210", email: "trekker@example.com", trek: "Kedarkantha", month: "January", participants: "2", ...overrides })) fd.set(key, value);
  return fd;
}

describe("Source demo enquiry validation", () => {
  it("accepts a complete valid preview", () => expect(validateEnquiry(enquiry())).toEqual({}));
  it("requires the six source fields", () => expect(Object.keys(validateEnquiry(new FormData()))).toEqual(["name", "phone", "email", "trek", "month", "participants"]));
  it("rejects invalid Indian mobile numbers", () => expect(validateEnquiry(enquiry({ phone: "12345" }))["phone"]).toBe("Enter a valid 10-digit mobile number"));
  it("rejects malformed email addresses", () => expect(validateEnquiry(enquiry({ email: "not-an-email" }))["email"]).toBe("Enter a valid email address"));
  it("requires a positive whole participant count", () => {
    for (const participants of ["0", "-1", "1.5"]) expect(validateEnquiry(enquiry({ participants }))["participants"]).toBe("Enter a whole number of at least 1");
  });
});
