import { createFileRoute } from "@tanstack/react-router";
import { AboutStory } from "@/components/about-story";
import { fetchChapters } from "@/lib/chapters";
import { fetchTreks } from "@/lib/live-treks";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
loader: async () => { const [treks, chapters] = await Promise.all([fetchTreks(), fetchChapters()]); return { treks, chapters }; },
head: ({ matches }) => seo(matches, { meta: [{ title: "Our Story | RawHikers" }, { name: "description", content: "Discover the RawHikers story, values and passion for authentic mountain adventures." }, { property: "og:title", content: "Our Story | RawHikers" }, { property: "og:description", content: "Discover the RawHikers story, values and passion for authentic mountain adventures." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: About,
});

function About() {
  const { treks, chapters } = Route.useLoaderData();
  return <AboutStory chapters={chapters} fallback={treks.map((t) => t.image).filter(Boolean)} />;
}
