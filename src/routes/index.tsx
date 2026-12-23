import { fetchDepartures, fetchGallery, fetchTreks } from "@/lib/live-treks";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera as Instagram, MessageCircle, Mountain, Sunrise, Trees, Zap } from "lucide-react";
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
  return { treks, gallery, upcoming: await fetchDepartures(treks) };
},
head: () => ({ meta: [{ title: "Real Mountains. Real Stories. | RawHikers" }, { name: "description", content: "Explore guided Himalayan treks, small groups and unforgettable trails with RawHikers." }, { property: "og:title", content: "Real Mountains. Real Stories. | RawHikers" }, { property: "og:description", content: "Explore guided Himalayan treks, small groups and unforgettable trails with RawHikers." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: Home,
});

function Home() {
  const { treks, gallery, upcoming } = Route.useLoaderData();
  const regions = [...new Set(treks.map(t => t.state))];
  const row = useRef<HTMLDivElement>(null);
  const [routeView, setRouteView] = useState<"featured" | "region">("featured");
  const [region, setRegion] = useState(regions[0]);
  const shownTreks = routeView === "featured" ? treks.slice(0, 6) : treks.filter(t => t.state === region);
  useEffect(() => { row.current?.scrollTo({ left: 0, behavior: "instant" }); }, [routeView, region]);
  const [difficulty, setDifficulty] = useState("Moderate");
  const why = [
    ["Real Adventures", "Authentic trails and nature without the gloss.", Mountain],
    ["Real Connections", "Small groups, shared miles and lifelong friendships.", MessageCircle],
    ["Beyond Comfort Zones", "Challenge yourself and meet your stronger side.", Zap],
    ["Nature First", "Respect for mountains, communities and every trail.", Trees],
    ["Stories That Stay", "Moments you will carry long after the descent.", Sunrise],
  ] as const;
  return <div className="[&_.button]:min-h-11 [&_.button]:!text-sm [&_.pills_button]:min-h-11 [&_.pills_button]:!text-sm [&_.difficulty__chips_button]:min-h-11 [&_.difficulty__chips_button]:!text-sm">
    <section className="hero !h-auto !min-h-0 px-5 pb-29 pt-14 sm:px-[7vw] sm:pb-36 sm:pt-20 lg:pt-24">
      <img className="inset-0" src={heroAsset.url} width={1536} height={1024} fetchPriority="high" alt="Trekker overlooking the Himalayas at sunrise" />
      <div className="hero__shade" />
      <div className="hero__content !relative !inset-auto z-10 max-w-4xl">
        <span className="eyebrow eyebrow--light !text-sm !tracking-[.12em]">SMALL GROUPS · BIG MOUNTAINS</span>
        <h1 className="!text-[clamp(2.5rem,6.6vw,6rem)] !font-extrabold !leading-[1.04]">REAL MOUNTAINS.<br /><span className="text-[#CFE8F1]">REAL STORIES.</span></h1>
        <p className="!text-base !text-white sm:!text-lg">Leave the ordinary behind. Find your trail, challenge your limits and create stories worth telling.</p>
        <div className="hero__buttons"><Link className="button button--dark" to="/treks">Explore treks <ArrowRight /></Link><Link className="button button--outline" to="/about">Discover our story</Link></div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-white/35 pt-4 text-sm sm:gap-x-9"><span><b>Since 2018</b><br />2,000+ trekkers</span><span><b>★ 4.9/5</b><br />186 reviews</span><span><b>28K</b><br />Instagram followers</span></div>
      </div>
      <SearchBar />
    </section>

    <section className="section routes">
      <SectionHead eyebrow="CURATED FOR THE CURIOUS" title="TOP TREKKING ROUTES" copy="Tried, loved and remembered—our most storied trails across the Indian Himalayas." action={<div className="pills" role="group" aria-label="Route view">{(["featured", "region"] as const).map(view => <button key={view} aria-pressed={routeView === view} className={routeView === view ? "active" : ""} onClick={() => setRouteView(view)}>{view === "featured" ? "Featured" : "By region"}</button>)}</div>} />
      {routeView === "region" && <div className="pills mb-6" role="group" aria-label="Choose region">{regions.map(r => <button key={r} className={r === region ? "active" : ""} aria-pressed={r === region} onClick={() => setRegion(r)}>{r}</button>)}</div>}
      <div className="card-scroll" ref={row}>{shownTreks.map(t => <TrekCard key={t.slug} trek={t} />)}</div>
      {shownTreks.length > 1 && <div className="scroll-controls"><button aria-label="Previous treks" onClick={() => row.current?.scrollBy({ left: -390 })}><ArrowLeft /></button><button aria-label="Next treks" onClick={() => row.current?.scrollBy({ left: 390 })}><ArrowRight /></button></div>}
    </section>

    <section className="section why">
      <SectionHead eyebrow="OUR WAY OF THE WILD" title="WHY RAWHIKERS?" copy="We design journeys that feel personal, grounded and genuinely wild." />
      <div className="grid gap-px overflow-hidden rounded-2xl border border-white/25 bg-white/25 sm:grid-cols-2 lg:grid-cols-5">{why.map(([title, copy, Icon]) => <article key={title as string} className="bg-[#1F3D2B] p-5 sm:p-6"><Icon className="mb-6 size-7 text-[#CFE8F1]" /><h3 className="mb-2 text-lg font-bold">{title as string}</h3><p className="text-sm leading-relaxed text-[#E7F2ED]">{copy as string}</p></article>)}</div>
    </section>

    <section className="section season-section">
      <SectionHead eyebrow="THE MOUNTAINS KEEP CHANGING" title="EXPLORE BY SEASON" />
      <div className="season-grid">{["Spring", "Summer", "Monsoon", "Autumn", "Winter"].map((s, i) => <Link to="/treks" search={{ season: s }} key={s} style={{ backgroundImage: `url(${treks[[4, 1, 2, 11, 0][i]! % (treks.length || 1)]?.image}), url(${heroAsset.url})` }}><span>{s}</span><small>{treks.filter(t => t.season === s).length} TREKS <ArrowUpRight /></small></Link>)}</div>
    </section>

    <section className="section difficulty">
      <SectionHead eyebrow="FIND YOUR EDGE" title="EXPLORE BY DIFFICULTY" />
      <div className="difficulty__chips">{["Easy", "Easy–Moderate", "Moderate", "Difficult", "Challenging"].map(d => <button className={difficulty === d ? "active" : ""} onClick={() => setDifficulty(d)} key={d}>{d}</button>)}</div>
      <div className="grid-3">{treks.filter(t => t.difficulty === difficulty).slice(0, 3).map(t => <TrekCard key={t.slug} trek={t} />)}</div>
    </section>

    <section className="section upcoming-home">
      <SectionHead eyebrow="PLAN YOUR SEASON" title="UPCOMING TREKS" action={<Link className="text-link min-h-11 !text-sm" to="/upcoming">View all departures <ArrowRight /></Link>} />
      <div className="grid gap-3">{upcoming.slice(0, 4).map(d => <article className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto]" key={d.id}><div><h3 className="text-lg font-bold">{d.name}</h3><p className="text-sm text-stone-700">{d.location}</p></div><p className="col-start-1 text-sm font-medium lg:col-start-auto">{d.start} – {d.end}</p><p className="col-start-1 text-sm text-stone-700 lg:col-start-auto">{d.duration} days · {d.difficulty}</p><b className="text-sm max-lg:row-start-2">₹{inr(d.price)}</b><Link className="grid size-11 place-items-center rounded-full bg-[#1F3D2B] text-white max-lg:row-start-1" aria-label={`View ${d.name} trek details`} to="/treks/$slug" params={{ slug: d.slug }}><ArrowUpRight className="size-5" /></Link></article>)}</div>
    </section>

    <section className="section testimonials">
      <SectionHead eyebrow="TRAIL NOTES" title="STORIES FROM OUR PEOPLE" />
      <div className="grid-4">{([
        ["Aarav Menon", "Kedarkantha", "RawHikers made my first snow trek feel safe without ever making it feel easy. The summit morning stays with me."],
        ["Naina Shah", "Kashmir Great Lakes", "Thoughtful leaders, the right pace and a group that became family by day three. This was Kashmir at its rawest."],
        ["Rohit Rao", "Hampta Pass", "Every camp felt earned. The team cared deeply about the valley and the villages we crossed."],
        ["Meera Iyer", "Sandakphu", "Clear prep, honest guidance and the finest sunrise of my life. I came home braver."],
      ] as const).map(([name, trek, text]) => <article className="quote flex flex-col border border-stone-200 !p-5" key={name}><div className="stars !text-[#97501e]" aria-label="5 out of 5 stars">★★★★★</div><p className="!my-3 !min-h-0 flex-1 !text-base">“{text}”</p><div><span>{name.split(" ").map(n => n[0]).join("")}</span><b className="!text-sm">{name}<small className="!text-sm !text-stone-700">{trek}</small></b></div></article>)}</div>
    </section>

    <section className="instagram-block"><div><Instagram /><span><b>@RAWHIKERS</b></span><a className="min-h-11 items-center !text-sm" href="https://instagram.com/rawhikers/" target="_blank" rel="noreferrer">View profile <ArrowUpRight /></a></div><div>{gallery.slice(4, 10).map(g => <TrailPhoto key={g.id} src={g.image} />)}</div></section>
    <section className="cta"><span>THE MOUNTAINS<br />WON'T WAIT.</span><div><p>Tell us where you want to go. We’ll help you find the right trail.</p><Link className="button button--orange" to="/enquiry">Enquire now <ArrowRight /></Link></div></section>
  </div>;
}
