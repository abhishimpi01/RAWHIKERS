import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { textQuery } from "@/lib/site-text";
import { BannerManager } from "./admin-banners";
import { Upload } from "./admin-upload";
import { seasons } from "./season-cards";

type Item = { key: string; label: string; image?: boolean };
const text = (label: string, key: string): Item => ({ label, key });
const picture = (label: string, key: string): Item => ({ label, key, image: true });
const heading = (first: string, second: string) => [text("Heading", first), text("Heading, highlighted part", second)];
const numbered = <T,>(rows: T[], make: (row: T, n: number) => Item[]) => rows.flatMap((row, i) => make(row, i + 1));
const card = (kind: string, name: string) => (row: string[], n: number) => [picture(`${name} ${n} picture`, `${kind}-image-${n}`), ...row.map((k, i) => text(`${name} ${n} ${i ? "line" : "title"}`, k))];

export const homeSections: Record<string, { label: string; note?: string; items: Item[] }> = {
  hp_banners: { label: "Banners", items: [text("Year line", "Since 2018"), text("Trekkers line", "2,000+ trekkers"), text("Followers number", "28K"), text("Followers label", "Instagram followers"), text("Rating", "4.9/5"), text("Reviews line", "186 reviews")] },
  hp_journey: { label: "Our Journey", items: [text("Small heading", "OUR JOURNEY"), text("Heading", "Discover the RawHikers story."), text("Description", "A journey of mountains, people and a shared passion for exploring more — together."), text("Button", "Start Exploring"),
    ...numbered([["Our Story", "Where it all began"], ["Passion for Mountains", "More than just trekking"], ["Our Mission", "Why we do this"], ["Vision & Philosophy", "What we believe"], ["What We Stand For", "Our values"], ["Meet the Founders", "The people behind"]], card("journey", "Circle"))] },
  hp_why: { label: "Why RawHikers", items: [picture("Background picture", "why-image-side"), text("Small heading", "OUR WAY OF THE WILD"), text("Heading", "WHY RAWHIKERS?"), text("Description", "We design journeys that feel personal, grounded and genuinely wild."),
    ...numbered([["Real Adventures", "Authentic trails and nature without the gloss."], ["Real Connections", "Small groups, shared miles and lifelong friendships."], ["Beyond Comfort Zones", "Challenge yourself and meet your stronger side."], ["Nature First", "Respect for mountains, communities and every trail."], ["Stories That Stay", "Moments you will carry long after the descent."]], card("why", "Card"))] },
  hp_season: { label: "Explore by Season", note: "Trek numbers are counted from each trek’s seasons.", items: [text("Small heading", "THE MOUNTAINS KEEP CHANGING"), text("Heading", "EXPLORE BY SEASON"), ...seasons.map((s) => picture(`${s} picture`, `season-image-${s}`))] },
  hp_difficulty: { label: "Explore by Difficulty", items: [picture("Background picture", "difficulty-image-bg"), text("Small heading", "EXPLORE BY DIFFICULTY"), ...heading("Find Your", "Perfect Trek"), text("Description", "Whether you’re a beginner or an experienced trekker, we have the right trek for you."),
    ...numbered([["Easy Treks", "Perfect for beginners and nature lovers.", "Explore Easy Treks"], ["Moderate Treks", "A great balance of challenge and adventure.", "Explore Moderate Treks"], ["Difficult Treks", "For seasoned trekkers seeking more challenge.", "Explore Difficult Treks"]], card("difficulty", "Card"))] },
  hp_upcoming: { label: "Upcoming Treks", note: "The three cards come from your published departures.", items: [text("Small heading", "UPCOMING TREKS"), ...heading("Your Next", "Adventure Awaits"), text("Description", "Check out our latest departures and be a part of the RawHikers community."), text("Button", "View All Treks")] },
  hp_cta: { label: "The Mountains Won’t Wait", items: [text("Heading line 1", "THE MOUNTAINS"), text("Heading line 2", "WON'T WAIT."), text("Description", "Tell us where you want to go. We’ll help you find the right trail."), text("Button", "Enquire now")] },
};

export function HomeSection({ id }: { id: string }) {
  const section = homeSections[id]!;
  const { data } = useQuery(textQuery);
  const client = useQueryClient();
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  useEffect(() => { setEdits({}); setStatus(""); }, [id]);
  const set = (key: string, value: string) => { setEdits((v) => ({ ...v, [key]: value })); setStatus("You have unsaved changes"); };
  const save = async () => {
    const { error } = await (supabase as any).from("homepage_sections").upsert({ key: "site_text", content: { ...data, ...edits }, is_published: true }, { onConflict: "key" });
    setStatus(error ? error.message : "Saved. The homepage is updated.");
    if (!error) void client.invalidateQueries({ queryKey: ["site-text"] });
  };
  return (
    <div className="grid max-w-3xl gap-4 text-sm">
      {id === "hp_banners" && <><BannerManager /><h2 className="text-lg">Figures under the banner</h2></>}
      {id !== "hp_banners" && <h1 className="text-2xl">{section.label}</h1>}
      {section.note && <p>{section.note}</p>}
      {section.items.map((item) => {
        const value = edits[item.key] ?? data?.[item.key] ?? "";
        return item.image ? (
          <div key={item.key} className="grid gap-1 rounded-md border bg-white p-3">
            <b>{item.label}</b>
            {value && <img src={value} alt="" className="max-h-24 w-fit rounded" />}
            <Upload name={item.key} onError={setStatus} onDone={(url) => set(item.key, url)} />
            {value && <button type="button" className="w-fit text-xs underline" onClick={() => set(item.key, "")}>Use the default picture</button>}
          </div>
        ) : (
          <label key={item.key} className="grid gap-1 font-bold">{item.label}
            <input className="min-h-11 rounded-md border border-stone-300 bg-white px-3 font-normal" placeholder={item.key} value={value} onChange={(e) => set(item.key, e.target.value)} />
          </label>
        );
      })}
      <div className="sticky bottom-0 flex items-center gap-3 border-t bg-stone-50 py-3">
        <button type="button" className="min-h-11 rounded-md bg-[#1F3D2B] px-6 font-bold text-white disabled:opacity-50" disabled={!data} onClick={() => void save()}>Save {id === "hp_banners" ? "figures" : "changes"}</button>
        <p role="status">{status}</p>
      </div>
    </div>
  );
}
