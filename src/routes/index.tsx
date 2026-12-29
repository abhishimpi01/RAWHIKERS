import { WhySection } from "@/components/why-section";
import { Carousel } from "@/components/carousel";
import { ReviewCard } from "@/components/review-card";
import { formatDuration } from "@/lib/trek-rules";
import { HeroSlider } from "@/components/hero-slider";
import { defaultBanners, fetchBanners } from "@/lib/banners";
import { seo } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";
import { useText } from "@/lib/site-text";
import { fetchDepartures, fetchGallery, fetchTreks } from "@/lib/live-treks";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Camera as Instagram } from "lucide-react";
import { Link } from "@tanstack/react-router";

import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);
import { TrailPhoto, SectionHead, TrekCard, SearchBar } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/")({
loader: async () => {
  const [treks, gallery] = await Promise.all([fetchTreks(), fetchGallery()]);
  const { data: testimonials } = await (supabase as any).from("testimonials").select("author_name, trek_name, quote, rating, avatar_url").eq("is_published", true).order("sort_order");
  return { banners: await fetchBanners(), treks, gallery, upcoming: await fetchDepartures(treks), testimonials: (testimonials ?? []) as { author_name: string; trek_name: string | null; quote: string; rating: number | null; avatar_url: string | null }[] };
},
head: ({ matches }) => seo(matches, { meta: [{ title: "Real Mountains. Real Stories. | RawHikers" }, { name: "description", content: "Explore guided Himalayan treks, small groups and unforgettable trails with RawHikers." }, { property: "og:title", content: "Real Mountains. Real Stories. | RawHikers" }, { property: "og:description", content: "Explore guided Himalayan treks, small groups and unforgettable trails with RawHikers." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: Home,
});

function Home() {
  const tx = useText();

  const t = useText();
  const { treks, gallery, upcoming, testimonials, banners } = Route.useLoaderData();
  const regions = [...new Set(treks.map(t => t.state))];
  const [routeView, setRouteView] = useState<"featured" | "region">("featured");
  const [region, setRegion] = useState(regions[0]);
  const shownTreks = routeView === "featured" ? (treks.some(t => t.featured) ? treks.filter(t => t.featured) : treks).slice(0, 6) : treks.filter(t => t.state === region);
  const [difficulty, setDifficulty] = useState("Moderate");
  return <div className="[&_.button]:min-h-11 [&_.button]:!text-sm [&_.pills_button]:min-h-11 [&_.pills_button]:!text-sm [&_.difficulty__chips_button]:min-h-11 [&_.difficulty__chips_button]:!text-sm">
    <HeroSlider banners={banners ?? defaultBanners(tx)}>
      <SearchBar />
    </HeroSlider>
    <div className="flex flex-wrap gap-x-6 gap-y-3 border-b px-5 py-4 text-sm sm:px-[7vw] sm:gap-x-9"><span><b>{t("Since 2018")}</b><br />{t("2,000+ trekkers")}</span><span><b>★ 4.9/5</b><br />{t("186 reviews")}</span><span><b>28K</b><br />{t("Instagram followers")}</span></div>

    <section className="section routes">
      <SectionHead eyebrow={t("CURATED FOR THE CURIOUS")} title={t("TOP TREKKING ROUTES")} copy={t("Tried, loved and remembered—our most storied trails across the Indian Himalayas.")} action={<div className="pills" role="group" aria-label="Route view">{(["featured", "region"] as const).map(view => <button key={view} aria-pressed={routeView === view} className={routeView === view ? "active" : ""} onClick={() => setRouteView(view)}>{view === "featured" ? tx("Featured") : tx("By region")}</button>)}</div>} />
      {routeView === "region" && <div className="pills mb-6" role="group" aria-label="Choose region">{regions.map(r => <button key={r} className={r === region ? "active" : ""} aria-pressed={r === region} onClick={() => setRegion(r)}>{r}</button>)}</div>}
      <Carousel key={routeView + region} label="treks">{shownTreks.map(t => <TrekCard key={t.slug} trek={t} />)}</Carousel>
    </section>

    <WhySection images={treks.map(t => t.image).filter(Boolean)} />

    <section className="section season-section">
      <SectionHead eyebrow={t("THE MOUNTAINS KEEP CHANGING")} title={t("EXPLORE BY SEASON")} />
      <div className="season-grid">{["Spring", "Summer", "Monsoon", "Autumn", "Winter"].map((s, i) => <Link className="!transition !duration-300 hover:shadow-xl hover:ring-4 hover:ring-[#1F3D2B]/40 hover:brightness-110 motion-safe:hover:!-translate-y-1" to="/treks" search={{ season: s }} key={s} style={{ backgroundImage: `url(${treks[[4, 1, 2, 11, 0][i]! % (treks.length || 1)]?.image}), url(${t(heroAsset.url)})` }}><span>{tx(s)}</span><small>{treks.filter(t => t.season === s).length}{" "}{tx("TREKS")}{" "}<ArrowUpRight /></small></Link>)}</div>
    </section>

    <section className="section difficulty">
      <SectionHead eyebrow={t("FIND YOUR EDGE")} title={t("EXPLORE BY DIFFICULTY")} />
      <div className="difficulty__chips">{["Easy", "Easy–Moderate", "Moderate", "Difficult", "Challenging"].map(d => <button className={difficulty === d ? "active" : ""} onClick={() => setDifficulty(d)} key={d}>{tx(d)}</button>)}</div>
      <div className="grid-3">{treks.filter(t => t.difficulty === difficulty).slice(0, 3).map(t => <TrekCard key={t.slug} trek={t} />)}</div>
    </section>

    <section className="section upcoming-home">
      <SectionHead eyebrow={t("PLAN YOUR SEASON")} title={t("UPCOMING TREKS")} action={<Link className="text-link min-h-11 !text-sm" to="/upcoming">{t("View all departures")}{" "}<ArrowRight /></Link>} />
      <div className="grid gap-3">{upcoming.slice(0, 4).map(d => <article className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto]" key={d.id}><div><h3 className="text-lg font-bold">{d.name}</h3><p className="text-sm text-stone-700">{d.location}</p></div><p className="col-start-1 text-sm font-medium lg:col-start-auto">{d.start} – {d.end}</p><p className="col-start-1 text-sm text-stone-700 lg:col-start-auto">{formatDuration(d.duration, d.nights)}{" · "}{" "}{d.difficulty}</p><b className="text-sm max-lg:row-start-2">₹{inr(d.price)}</b><Link className="grid size-11 place-items-center rounded-full bg-[#1F3D2B] text-white max-lg:row-start-1" aria-label={`View ${d.name} trek details`} to="/treks/$slug" params={{ slug: d.slug }}><ArrowUpRight className="size-5" /></Link></article>)}</div>
    </section>

    <section className="section testimonials">
      <SectionHead eyebrow={t("TRAIL NOTES")} title={t("STORIES FROM OUR PEOPLE")} />
      {testimonials.length ? <Carousel label="stories">{testimonials.map((story, i) => <ReviewCard key={i} story={story} />)}</Carousel> : <p>Stories are coming soon.</p>}
    </section>

    <section className="instagram-block"><div><Instagram /><span><b>{tx("@RAWHIKERS")}</b></span><a className="min-h-11 items-center !text-sm" href="https://instagram.com/rawhikers/" target="_blank" rel="noreferrer">{t("View profile")}{" "}<ArrowUpRight /></a></div><div>{gallery.slice(4, 10).map(g => <TrailPhoto key={g.id} src={g.image} />)}</div></section>
    <section className="cta"><span>{t("THE MOUNTAINS")}<br />{t("WON'T WAIT.")}</span><div><p>{t("Tell us where you want to go. We’ll help you find the right trail.")}</p><Link className="button button--orange" to="/enquiry">{t("Enquire now")}{" "}<ArrowRight /></Link></div></section>
  </div>;
}
