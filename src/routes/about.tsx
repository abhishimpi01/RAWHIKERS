
import { MessageCircle, Mountain, ShieldCheck, Trees } from "lucide-react";

import { treks } from "@/lib/trek-data";

import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
import { SectionHead } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
head: () => ({ meta: [{ title: "Our Story | RawHikers" }, { name: "description", content: "Discover the RawHikers story, values and passion for authentic mountain adventures." }, { property: "og:title", content: "Our Story | RawHikers" }, { property: "og:description", content: "Discover the RawHikers story, values and passion for authentic mountain adventures." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: About,
});

function About() {
  const blocks = [
    ["Our Story", "RawHikers began in 2018 with borrowed tents, a hand-drawn route map and one stubborn belief: the best mountain experiences should feel human, not packaged. What started as weekend walks with friends grew into a trail family built on honest effort and shared wonder.", treks[11]!.image],
    ["Passion for Mountains", "We love summits, but we care just as much about the forest below, the chai at a village home and the silence after camp settles. The whole journey matters. That is why our routes make room for curiosity, not just distance.", treks[3]!.image],
    ["Mission", "To help more people meet the mountains with courage, humility and the preparation to enjoy them safely—while making every journey better for the places and people who host us.", treks[1]!.image],
    ["Vision", "We want trekking to sustain the villages that welcome walkers and leave the trails in good shape for the next group. That starts with hiring locally, travelling in small groups and carrying our waste back down.", treks[8]!.image],
    ["Philosophy", "A summit is never owed to us. We turn back when conditions ask us to, stop to share tea when there’s time and count a good descent as part of a good day.", treks[10]!.image],
  ] as const;
  return <><section className="about-hero"><img src={heroAsset.url} width={1536} height={1024} fetchPriority="high" alt="" /><div><span className="eyebrow eyebrow--light">THIS IS WHY WE WALK</span><h1>WE DON'T JUST<br />CHASE SUMMITS.<br /><em>WE COLLECT STORIES.</em></h1></div></section><section className="section about-blocks">{blocks.map(([title, text, image], i) => <article key={title}><img src={image} alt="" width={1400} height={933} loading="lazy" /><div><span className="eyebrow">0{i + 1} / OUR ROOTS</span><h2>{title}</h2><p>{text}</p></div></article>)}</section><section className="values section"><SectionHead eyebrow="OUR COMPASS" title="WHAT WE STAND FOR" /><div className="grid-4">{([["Honesty", ShieldCheck], ["Courage", Mountain], ["Community", MessageCircle], ["Stewardship", Trees]] as const).map(([x, Icon]) => <article key={x as string}><Icon /><h3>{x as string}</h3><p>Every choice on and off the trail starts here.</p></article>)}</div></section><section className="section team"><SectionHead eyebrow="THE PEOPLE ON THE MAP" title="MEET THE TEAM" /><div className="grid-3">{[["Aditi Rawat", "Founder & Expedition Lead"], ["Tashi Dorje", "Head Mountain Guide"], ["Kabir Mehta", "Trail Experience Lead"]].map(([n, r], i) => <article key={n}><img src={treks[[4, 7, 10][i]!]!.image} alt="" width={1400} height={933} loading="lazy" /><h3>{n}</h3><p>{r}</p></article>)}</div></section></>;
}
