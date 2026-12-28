import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Trek } from "./trek-data";

export type LiveTrek = Trek & {
  nights?: number | null;
  days: { title: string; route: string; text: string; distance: string; image: string; time: string; altitude: string }[];
  activity: string; start: string; end: string; meals: string; stay: string; preparation: [string, string][];
  metaTitle: string; metaDescription: string;
  featured: boolean; totalDistance: string; overview: string; photos: { image: string; caption: string }[];
  highlights: string[]; included: string[]; excluded: string[]; faqs: { question: string; answer: string }[];
};

type R = Record<string, any>;
const sorted = (rows: R[] | null, key = "sort_order") => [...(rows ?? [])].sort((a, b) => a[key] - b[key]);
const feet = (n: number | null) => (n == null ? "" : `${n.toLocaleString("en-IN")} ft`);

export async function fetchTreks(): Promise<LiveTrek[]> {
  // Filter explicitly: a signed-in admin can also read drafts.
  const { data, error } = await (supabase as unknown as SupabaseClient).from("treks")
    .select("*, regions(name), states(name), difficulty_levels(name), trek_months(months(name, month_number)), trek_seasons(seasons(name)), trek_images(type, sort_order, media_library(url, caption)), trek_itineraries(*), trek_highlights(*), trek_inclusions(*), trek_exclusions(*), trek_faqs(*)")
    .eq("status", "published").is("deleted_at", null).order("featured_order").order("created_at");
  if (error) throw error;
  return (data as R[]).map((t) => {
    const images = sorted(t["trek_images"]);
    return {
      slug: t["slug"], name: t["name"], location: t["location"], price: t["starting_price"], duration: t["duration_days"], nights: t["duration_nights"] as number | null,
      region: t["regions"]?.name ?? "", state: t["states"]?.name ?? "",
      difficulty: (t["difficulty_levels"]?.name ?? "Moderate").replace("-", "–"),
      altitude: t["max_altitude_label"] ?? feet(t["max_altitude_ft"]),
      months: sorted(t["trek_months"].map((m: R) => m["months"]), "month_number").map((m) => m["name"]),
      season: t["trek_seasons"][0]?.seasons.name ?? "",
      image: (images.find((i) => i["type"] === "cover") ?? images[0])?.["media_library"]?.url ?? "",
      summary: t["short_description"] ?? "",
      days: sorted(t["trek_itineraries"], "day_number").map((d) => ({
        image: (d["image_url"] ?? "") as string, title: d["title"], route: d["route"] ?? "", text: d["description"] ?? "",
        distance: d["distance_km"] ? `${d["distance_km"]} km` : "Road / rest", time: d["duration_label"] ?? "",
        altitude: [feet(d["start_altitude_ft"]), feet(d["end_altitude_ft"])].filter(Boolean).join(" → "),
      })),
      activity: t["activity"] ?? "", start: t["start_point"] ?? "", end: t["end_point"] ?? "", meals: t["meals"] ?? "", stay: t["accommodation"] ?? "",
      preparation: ([["Fitness", "fitness"], ["Things to carry", "things_to_carry"], ["Safety", "safety"], ["Important", "important"]] as const)
        .flatMap(([heading, key]): [string, string][] => (t["preparation"]?.[key] ? [[heading, String(t["preparation"][key])]] : [])),
      metaTitle: t["meta_title"] ?? "", metaDescription: t["meta_description"] ?? "",
      featured: !!t["is_featured"], totalDistance: t["distance_km"] ? `${t["distance_km"]} km` : "", overview: t["overview"] ?? "",
      photos: images.filter((i) => i["media_library"]?.url).map((i) => ({ image: i["media_library"].url, caption: i["media_library"].caption ?? "" })),
      highlights: sorted(t["trek_highlights"]).map((x) => x["text"]),
      included: sorted(t["trek_inclusions"]).map((x) => x["text"]),
      excluded: sorted(t["trek_exclusions"]).map((x) => x["text"]),
      faqs: sorted(t["trek_faqs"]).map((x) => ({ question: x["question"], answer: x["answer"] })),
    };
  });
}

const db = supabase as unknown as SupabaseClient;
const label = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export async function fetchDepartures(treks?: LiveTrek[]) {
  const list = treks ?? (await fetchTreks());
  const { data, error } = await db.from("trek_departures").select("*, treks(slug)")
    .eq("is_published", true).gt("start_date", new Date().toISOString().slice(0, 10)).order("start_date");
  if (error) throw error;
  return (data as R[]).flatMap((d, id) => {
    const trek = list.find((t) => t.slug === d["treks"]?.slug);
    if (!trek) return [];
    const startDate = new Date(`${d["start_date"]}T00:00:00`);
    return [{ ...trek, price: d["price"] ?? trek.price, id, startDate, month: startDate.getMonth(), start: label.format(startDate), end: label.format(new Date(`${d["end_date"]}T00:00:00`)) }];
  });
}

export async function fetchGallery() {
  const { data, error } = await db.from("gallery_items").select("*, media_library(url), treks(name)").eq("is_published", true).order("sort_order");
  if (error) throw error;
  return (data as R[]).map((g, id) => ({ id, image: g["media_library"]?.url as string, category: g["category"] as string, trek: (g["treks"]?.name ?? "") as string, caption: (g["caption"] ?? "") as string }));
}

export async function fetchAbout() {
  const { data, error } = await db.from("content_pages").select("content").eq("slug", "about").eq("is_published", true).maybeSingle();
  if (error) throw error;
  // "## Heading" followed by its text, as stored in the About page.
  return String(data?.content ?? "").split(/^## /m).slice(1).map((part) => {
    const [heading = "", ...body] = part.split("\n");
    return [heading.trim(), body.join("\n").trim()] as const;
  });
}
