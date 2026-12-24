import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";
import { fetchTreks } from "@/lib/live-treks";
import { useMemo, useRef } from "react";
import { Mountain, Search, SlidersHorizontal, X } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { type Trek } from "@/lib/trek-data";

import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);
import { TrekCard, PageHero } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { filterTreks } from "@/lib/trek-rules";

export const Route = createFileRoute("/treks")({
loader: () => fetchTreks(),
validateSearch: z.object({ q: z.string().optional(), month: z.string().optional(), difficulty: z.string().optional(), season: z.string().optional(), region: z.string().optional(), duration: z.string().optional(), price: z.string().optional(), sort: z.string().optional() }),
head: ({ matches }) => seo(matches, { meta: [{ title: "Explore Treks | RawHikers" }, { name: "description", content: "Search and compare 12 trekking routes by region, season, difficulty, duration and price." }, { property: "og:title", content: "Explore Treks | RawHikers" }, { property: "og:description", content: "Search and compare 12 trekking routes by region, season, difficulty, duration and price." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: Explore,
});

function Explore() {
  const tx = useText();

  const treks = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const params = useMemo(() => new URLSearchParams(Object.entries(search).filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[1] !== "")), [search]);
  const setParams = (value: URLSearchParams | Record<string, string>, options?: { replace: boolean }) => {
    void navigate({ to: "/treks", search: Object.fromEntries(value instanceof URLSearchParams ? value.entries() : Object.entries(value)), replace: options?.replace ?? false });
  };
  const filtersDialog = useRef<HTMLDialogElement>(null);
  const q = params.get("q") || "";
  const selected = (key: string) => params.get(key) || "";
  const set = (key: string, val: string) => { const n = new URLSearchParams(params); val ? n.set(key, val) : n.delete(key); setParams(n, { replace: key === "q" }); };
  const results = useMemo(() => filterTreks(params, treks), [params, treks]);
  const groups = [
    ["month", "MONTH", ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]],
    ["difficulty", "DIFFICULTY", ["Easy", "Easy–Moderate", "Moderate", "Difficult", "Challenging"]],
    ["season", "SEASON", ["Spring", "Summer", "Monsoon", "Autumn", "Winter"]],
    ["region", "REGION", ["Uttarakhand", "Himachal Pradesh", "Kashmir", "Sikkim", "Maharashtra"]],
    ["duration", "DURATION", ["4", "6", "9"]],
    ["price", "MAX PRICE", ["10000", "15000", "25000"]],
  ] as const;
  const displayValue = (key: string, value: string) => key === "duration" ? `Up to ${value} days` : key === "price" ? `Up to ₹${inr(Number(value))}` : value;
  const active = [...params].filter(([key]) => key === "q" || groups.some(([group]) => group === key));
  const filterControls = groups.map(([key, label, options]) => <label className="grid gap-2 text-sm font-bold" key={key}>
    {label}<select value={selected(key)} onChange={e => set(key, e.target.value)} className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium">
      <option value="">Any {key === "price" ? tx("budget") : key}</option>{options.map(o => <option key={o} value={o}>{tx(displayValue(key, o))}</option>)}
    </select>
  </label>);
  return <>
    <PageHero eyebrow={tx("HOME / EXPLORE TREKS")} title={tx("FIND YOUR TRAIL.")} copy={tx("From a weekend on the Sahyadri trails to a week crossing Himalayan passes. Find a route that suits your pace.")} image={trailAsset.url} />
    <section className="relative mx-auto -mt-6 flex w-[calc(100%-2.5rem)] max-w-6xl items-center gap-3 rounded-xl bg-white p-3 shadow-lg sm:px-5" aria-label="Search the trek catalog"><Search className="size-5 shrink-0 text-[#1F3D2B]" /><input aria-label="Search by trek, location or region" className="min-h-11 min-w-0 flex-1 text-sm sm:text-base" value={q} onChange={e => set("q", e.target.value)} placeholder={tx("Trek, location or region")} /><button className="flex min-h-11 items-center gap-2 rounded-lg bg-[#1F3D2B] px-3 text-sm font-bold text-white lg:hidden" aria-haspopup="dialog" onClick={() => filtersDialog.current?.showModal()}><SlidersHorizontal className="size-4" />{tx("Filters")}</button></section>
    <section className="mx-auto grid max-w-[1500px] items-start gap-8 px-5 py-12 sm:px-[6vw] lg:grid-cols-[230px_minmax(0,1fr)] lg:py-16">
      <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] gap-4 overflow-auto rounded-2xl border border-stone-200 bg-white p-5 lg:grid" aria-label="Trek filters"><h2 className="text-xl">{tx("Filter treks")}</h2>{filterControls}</aside>
      <dialog ref={filtersDialog} aria-labelledby="filter-sheet-title" className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none rounded-t-2xl bg-[#F7F4EE] p-5 backdrop:bg-black/55 lg:hidden">
        <div className="mb-4 flex items-center justify-between"><h2 id="filter-sheet-title" className="text-xl">{tx("Filter treks")}</h2><button aria-label="Close filters" className="grid size-11 place-items-center" onClick={() => filtersDialog.current?.close()}><X /></button></div>
        <div className="grid gap-4">{filterControls}</div><button className="button button--dark mt-5 min-h-11 w-full !text-sm" onClick={() => filtersDialog.current?.close()}>{tx("Show")}{" "}{results.length} {results.length === 1 ? tx("trek") : tx("treks")}</button>
      </dialog>
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold tracking-wide" role="status">{results.length} {results.length === 1 ? tx("TREK") : tx("TREKS")}{" "}{tx("FOUND")}</p>
          <select aria-label="Sort treks" className="min-h-11 rounded-full border border-stone-300 bg-white px-3 text-sm" value={selected("sort")} onChange={e => set("sort", e.target.value)}><option value="">{tx("Recommended")}</option><option value="low">{tx("Price: low to high")}</option><option value="high">{tx("Price: high to low")}</option><option value="short">{tx("Shortest duration")}</option></select>
        </div>
        {active.length > 0 && <div className="mb-5 flex flex-wrap gap-2">{active.map(([key, val]) => <button className="flex min-h-11 max-w-full items-center gap-2 rounded-full bg-[#CFE8F1] px-3 text-sm font-bold text-[#1F3D2B]" aria-label={`Remove ${key}: ${displayValue(key, val)}`} onClick={() => set(key, "")} key={key}><span className="truncate">{displayValue(key, val)}</span><X className="size-4 shrink-0" /></button>)}<button className="min-h-11 px-2 text-sm underline" onClick={() => setParams(selected("sort") ? { sort: selected("sort") } : {})}>{tx("Clear all")}</button></div>}
        {results.length ? <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">{results.map(t => <TrekCard key={t.slug} trek={t} />)}</div> : <div className="rounded-2xl bg-white px-5 py-12 text-center sm:p-14"><Mountain className="mx-auto mb-4 size-11 text-[#1F3D2B]" /><h2 className="mb-3 text-2xl">{tx("No treks match")}</h2><p className="mb-5 text-sm">{tx("Try removing a filter or searching a different region.")}</p><button className="button button--dark !text-sm" onClick={() => setParams({})}>{tx("Reset search and filters")}</button></div>}
      </div>
    </section>
  </>;
}
