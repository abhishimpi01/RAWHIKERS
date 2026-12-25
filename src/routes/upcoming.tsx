import { formatDuration } from "@/lib/trek-rules";
import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";
import { fetchDepartures } from "@/lib/live-treks";

import { ArrowUpRight, CalendarDays, Clock3 } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";

import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const difficulties = ["Easy", "Easy–Moderate", "Moderate", "Difficult", "Challenging"];
import { TrailPhoto, PageHero } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/upcoming")({
loader: () => fetchDepartures(),
validateSearch: z.object({ month: z.string().optional(), difficulty: z.string().optional(), trek: z.string().optional() }),
head: ({ matches }) => seo(matches, { meta: [{ title: "Upcoming Treks | RawHikers" }, { name: "description", content: "Compare upcoming trekking departure dates and find your next mountain adventure." }, { property: "og:title", content: "Upcoming Treks | RawHikers" }, { property: "og:description", content: "Compare upcoming trekking departure dates and find your next mountain adventure." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: Upcoming,
});

function Upcoming() {
  const tx = useText();

  const upcoming = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { month = "All", difficulty = "All", trek = "All" } = search;
  const setMonth = (value: string) => void navigate({ search: { ...search, month: value } });
  const setDifficulty = (value: string) => void navigate({ search: { ...search, difficulty: value } });
  const setTrek = (value: string) => void navigate({ search: { ...search, trek: value } });
  const filtered = upcoming.filter(d => (month === "All" || months[d.month] === month) && (difficulty === "All" || d.difficulty === difficulty) && (trek === "All" || d.slug === trek));
  const clear = () => { void navigate({ search: {} }); };
  return <><PageHero eyebrow={tx("HOME / UPCOMING TREKS")} title={tx("YOUR NEXT DEPARTURE.")} copy={tx("Compare sample trail dates by month and difficulty. Found a trek that fits? Ask us about it.")} image={heroAsset.url} /><section className="mx-auto max-w-[1500px] px-5 py-12 sm:px-[6vw] sm:py-16">
    <div className="mb-6"><h2 className="mb-2 text-3xl">{tx("Departure calendar")}</h2><p className="text-sm text-stone-700">{tx("Illustrative dates only. These are not live availability listings.")}</p></div>
    <div className="departure-filters flex-wrap !justify-start rounded-xl border border-stone-200 bg-white p-4">
      <select aria-label="Departure month" className="min-h-11 !text-sm" value={month} onChange={e => setMonth(e.target.value)}><option value="All">{tx("All months")}</option>{months.map(m => <option key={m} value={m}>{tx(m)}</option>)}</select>
      <select aria-label="Departure difficulty" className="min-h-11 !text-sm" value={difficulty} onChange={e => setDifficulty(e.target.value)}><option value="All">{tx("All difficulties")}</option>{difficulties.map(d => <option key={d} value={d}>{tx(d)}</option>)}</select>
      <select aria-label="Departure trek" className="min-h-11 !text-sm" value={trek} onChange={e => setTrek(e.target.value)}><option value="All">{tx("All treks")}</option>{upcoming.map(d => <option value={d.slug} key={d.slug}>{d.name}</option>)}</select>
      {(month !== "All" || difficulty !== "All" || trek !== "All") && <button className="min-h-11 px-3 text-sm underline" onClick={clear}>{tx("Clear filters")}</button>}
    </div>
    <p className="mb-4 text-sm font-bold" role="status">{filtered.length} {filtered.length === 1 ? tx("departure") : tx("departures")}</p>
    {filtered.length ? <div className="grid gap-5 xl:grid-cols-2">{filtered.map(d => <article className="grid overflow-hidden rounded-2xl border border-stone-200 bg-white sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" key={d.id}>
      <TrailPhoto className="h-48 w-full object-cover sm:h-full sm:min-h-60" src={d.image} />
      <div className="p-5 sm:p-6"><p className="mb-3 text-sm font-bold text-[#1F3D2B]">{d.location}</p><h3 className="mb-4 text-2xl font-extrabold">{d.name}</h3>
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><CalendarDays className="size-4 shrink-0" /> {d.start} – {d.end}</p><p className="mb-5 flex items-center gap-2 text-sm text-stone-700"><Clock3 className="size-4 shrink-0" /> {formatDuration(d.duration, d.nights)}{" "}<span aria-hidden="true">·</span> {d.difficulty}</p>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4"><b className="text-lg">₹{inr(d.price)}</b><Link className="button button--dark !text-sm" to="/treks/$slug" params={{ slug: d.slug }}>{tx("View details")}{" "}<ArrowUpRight /></Link></div>
      </div></article>)}</div> : <div className="rounded-xl bg-white p-8"><h2 className="mb-3 text-2xl">{tx("No matching departures")}</h2><p>{tx("Try another month, difficulty or trek.")}</p></div>}
  </section></>;
}
