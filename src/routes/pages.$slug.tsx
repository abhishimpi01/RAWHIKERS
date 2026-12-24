import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/pages/$slug")({
  loader: async ({ params }) => (await (supabase as any).from("content_pages").select("title, content").eq("slug", params.slug).eq("is_published", true).maybeSingle()).data as { title: string; content: string | null } | null,
  component: ContentPage,
});

function ContentPage() {
  const page = Route.useLoaderData();
  return <main className="mx-auto max-w-3xl px-5 py-24"><h1>{page?.title ?? "Not published yet"}</h1><p className="whitespace-pre-line">{page?.content}</p></main>;
}
