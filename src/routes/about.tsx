import { RichText } from "@/components/rich-text";
import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";

import { MessageCircle, Mountain, ShieldCheck, Trees } from "lucide-react";

import { fetchAbout, fetchTreks } from "@/lib/live-treks";

import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
import { SectionHead } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
loader: async () => { const [treks, sections] = await Promise.all([fetchTreks(), fetchAbout()]); return { treks, sections }; },
head: ({ matches }) => seo(matches, { meta: [{ title: "Our Story | RawHikers" }, { name: "description", content: "Discover the RawHikers story, values and passion for authentic mountain adventures." }, { property: "og:title", content: "Our Story | RawHikers" }, { property: "og:description", content: "Discover the RawHikers story, values and passion for authentic mountain adventures." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: About,
});

function About() {
  const tx = useText();

  const t = useText();
  const { treks, sections } = Route.useLoaderData();
  const blocks = sections.map(([heading, body], i) => [heading, body, treks[i % (treks.length || 1)]?.image ?? ""] as const);
  return <><section className="about-hero"><img src={t(heroAsset.url)} width={1536} height={1024} fetchPriority="high" alt="" /><div><span className="eyebrow eyebrow--light">{t("THIS IS WHY WE WALK")}</span><h1>{tx("WE DON'T JUST")}<br />{t("CHASE SUMMITS.")}<br /><em>{t("WE COLLECT STORIES.")}</em></h1></div></section><section className="section about-blocks">{blocks.map(([title, text, image], i) => <article key={title}><img src={image} alt="" width={1400} height={933} loading="lazy" /><div><span className="eyebrow">0{i + 1}{" "}{tx("/ OUR ROOTS")}</span><h2>{title}</h2><RichText text={text} /></div></article>)}</section><section className="values section"><SectionHead eyebrow={t("OUR COMPASS")} title={t("WHAT WE STAND FOR")} /><div className="grid-4">{([["Honesty", ShieldCheck], ["Courage", Mountain], ["Community", MessageCircle], ["Stewardship", Trees]] as const).map(([x, Icon]) => <article key={x as string}><Icon /><h3>{x as string}</h3><p>{t("Every choice on and off the trail starts here.")}</p></article>)}</div></section><section className="section team"><SectionHead eyebrow={t("THE PEOPLE ON THE MAP")} title={t("MEET THE TEAM")} /><div className="grid-3">{[[t("Aditi Rawat"), t("Founder & Expedition Lead")], [t("Tashi Dorje"), t("Head Mountain Guide")], [t("Kabir Mehta"), t("Trail Experience Lead")]].map(([n, r], i) => <article key={n}><img src={treks[[4, 7, 10][i]! % (treks.length || 1)]?.image} alt="" width={1400} height={933} loading="lazy" /><h3>{n}</h3><p>{r}</p></article>)}</div></section></>;
}
