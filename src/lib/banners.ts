import { supabase } from "@/integrations/supabase/client";
import heroAsset from "@/assets/rawhikers-hero.png.asset.json";

export type Banner = { id: string; image: string; eyebrow: string; heading: string; description: string; ctaLabel: string; ctaLink: string };

// Used until the first banner set is saved; keeps any wording already changed in Website text.
export const defaultBanners = (tx: (s: string) => string): Banner[] => [{
  id: "default", image: tx(heroAsset.url) === heroAsset.url ? "/images/hero-sunrise.jpg" : tx(heroAsset.url), eyebrow: tx("SMALL GROUPS · BIG MOUNTAINS"),
  heading: `${tx("REAL MOUNTAINS.")}\n${tx("REAL STORIES.")}`,
  description: tx("Leave the ordinary behind. Find your trail, challenge your limits and create stories worth telling."),
  ctaLabel: tx("Explore treks"), ctaLink: "/treks",
}];

export async function fetchBanners(): Promise<Banner[] | null> {
  const { data } = await (supabase as any).from("homepage_sections").select("content").eq("key", "hero_banners").maybeSingle();
  return data?.content?.banners ?? null;
}
