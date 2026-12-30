import { supabase } from "@/integrations/supabase/client";

export type Chapter = { title: string; note: string; heading: string; text: string; more: string; video: string; images: string[] };

const make = (title: string, note: string, heading: string, text: string): Chapter => ({ title, note, heading, text, more: "", video: "", images: [] });

// Used until chapters are saved in /admin.
export const defaultChapters: Chapter[] = [
  make("Our Story", "Where it all began", "Where it all began", "It started with a few friends, a love for the mountains, and a dream to explore more, together. What began as weekend treks soon turned into RawHikers — a community that lives for the trails, the stories and the people we meet along the way."),
  make("Passion for Mountains", "More than just trekking", "More than just trekking", "The mountains teach patience, humility and joy. We walk them to slow down, look closer and come home changed."),
  make("Our Mission", "Why we do this", "Why we do this", "To take people into the mountains safely and responsibly, in small groups, with time to enjoy every trail."),
  make("Vision & Philosophy", "What we believe", "What we believe", "Good treks are personal, grounded and respectful of the places and communities that welcome us."),
  make("What We Stand For", "Our values", "Our values", "Honesty, safety, care for nature and friendships that last long after the descent."),
  make("Meet the Founders", "The people behind", "The people behind", "The people who plan the routes, walk the trails and look after every group."),
];

export async function fetchChapters(): Promise<Chapter[]> {
  const { data } = await (supabase as any).from("homepage_sections").select("content").eq("key", "about_chapters").maybeSingle();
  return data?.content?.chapters ?? defaultChapters;
}
