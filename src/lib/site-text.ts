import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Admin overrides for fixed text and images, keyed by the built-in default.
export const textQuery = queryOptions({
  queryKey: ["site-text"],
  queryFn: async (): Promise<Record<string, string>> => {
    try {
      const { data } = await (supabase as any).from("homepage_sections").select("content").eq("key", "site_text").maybeSingle();
      return data?.content ?? {};
    } catch {
      return {};
    }
  },
});

export function useText() {
  const { data } = useQuery(textQuery);
  return (fallback: string) => data?.[fallback] || fallback;
}
