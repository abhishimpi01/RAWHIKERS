import { Was } from "@/components/offer";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Clock3, Gauge, MapPin, Mountain, RefreshCw, Search, Tag } from "lucide-react";
import { z } from "zod";
import { Subscribe } from "@/components/community";
import { PageBanner } from "@/components/page-banner";
import { altitudeBands, fetchDepartures, fetchLookups, fetchTreks, monthRange } from "@/lib/live-treks";
import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";
import { formatDuration } from "@/lib/trek-rules";

const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const feet = (label: string) => Number(label.replace(/\D/g, "")) || 0;
const text = z.string().optional();

export const Route = createFileRoute("/treks")({
  loader: async () => {
    const [treks, lookups] = await Promise.all([fetchTreks(), fetchLookups()]);
    return { treks, lookups, upcoming: (await fetchDepartures(treks)).map((d) => d.slug) };
  },
  validateSearch: z.object({ q: text, month: text, season: text, region: text, duration: text, difficulty: text, category: text, altitude: text, state: text }),
  head: ({ matches }) => seo(matches, { meta: [{ title: "Explore Treks | RawHikers" }, { name: "description", content: "Search and compare trekking routes by region, difficulty, duration and altitude." }, { property: "og:title", content: "Explore Treks | RawHikers" }, { property: "og:description", content: "Search and compare trekking routes by region, difficulty, duration and altitude." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Explore,
});

function Explore() {
  const tx = useText();
  const { treks, lookups, upcoming } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [draft, setDraft] = useState(search);
  const [sort, setSort] = useState("popular");
  const [limit, setLimit] = useState(6);
  useEffect(() => { setDraft(search); setLimit(6); }, [search]);

  const filters = [
    ["region", "Region", Mountain, lookups.regions], ["duration", "Duration", CalendarDays, lookups.durations.map((d) => d.name)],
    ["difficulty", "Difficulty", Gauge, lookups.difficulties], ["category", "Category", Tag, lookups.categories],
    ["altitude", "Max Altitude", Mountain, altitudeBands.map((a) => a.name)], ["state", "State", MapPin, lookups.states],
  ] as const;

  const inBand = (bands: { name: string; min: number; max: number }[], name: string | undefined, value: number) => {
    const band = bands.find((b) => b.name === name);
    return !name || (!!band && value >= band.min && value <= band.max);
  };
  const q = search.q?.trim().toLowerCase();
  const results = treks.filter((t) =>
    (!q || `${t.name} ${t.location} ${t.region} ${t.state}`.toLowerCase().includes(q)) &&
    (!search.month || t.months.includes(search.month)) && (!search.season || t.season === search.season) &&
    (!search.region || t.region === search.region) && (!search.state || t.state === search.state) &&
    (!search.difficulty || t.difficulty === search.difficulty) && (!search.category || t.category === search.category) &&
    inBand(lookups.durations, search.duration, t.duration) && inBand(altitudeBands, search.altitude, feet(t.altitude)));
  // The loader already lists featured treks first, which is the popularity order.
  if (sort !== "popular") results.sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : sort === "days" ? a.duration - b.duration : feet(b.altitude) - feet(a.altitude));

  const apply = (next: typeof search) => void navigate({ search: Object.fromEntries(Object.entries(next).filter(([, v]) => v)), resetScroll: false });
  const active = [search.q, search.month, search.season].filter(Boolean);

  return (
    <div className="cx up">
      <PageBanner eyebrow={tx("EXPLORE THE HIMALAYAS")} title={tx("Explore")} accent={tx("Treks")} text={tx("Discover our handpicked treks across the Himalayas and choose your next adventure.")} imageKey="treks-hero-image" />
      <div className="ex">
        <aside>
          <form className="ex-filter" onSubmit={(e) => { e.preventDefault(); apply(draft); }}>
            <span className="cx-eyebrow">{tx("FILTER YOUR TREK")}</span><h2>{tx("Find Your Perfect Trek")}</h2><p>{tx("Use the filters to narrow down your search and find the ideal trek.")}</p>
            {filters.map(([key, label, Icon, options]) => (
              <label key={key}><Icon /><span>{tx(label)}
                <select value={draft[key] ?? ""} onChange={(e) => setDraft({ ...draft, [key]: e.target.value || undefined })}>
                  <option value="">{tx(`Select ${label}`)}</option>
                  {options.map((o) => <option key={o} value={o}>{tx(o)}</option>)}
                </select></span>
              </label>
            ))}
            <button type="submit" className="ex-apply"><Search />{tx("Apply Filters")} <ArrowRight /></button>
            <button type="button" className="ex-reset" onClick={() => { setDraft({}); apply({}); }}><RefreshCw />{tx("Reset Filters")}</button>
          </form>
          <div className="ex-help"><b>{tx("Still Confused?")}</b><p>{tx("Talk to our trek experts for personalised recommendations.")}</p><Link to="/contact">{tx("Contact Us")} <ArrowRight className="size-4" /></Link></div>
        </aside>

        <div>
          <div className="ex-bar">
            <p role="status"><b>{Object.values(search).some(Boolean) ? tx("Matching treks") : tx("Showing all treks")} (<em>{results.length}</em>)</b>{active.length > 0 && <span> · {active.join(" · ")}</span>}</p>
            <label>{tx("Sort by:")}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {[["popular", "Popularity"], ["low", "Price: low to high"], ["high", "Price: high to low"], ["days", "Duration"], ["height", "Altitude"]].map(([v, l]) => <option key={v} value={v}>{tx(l!)}</option>)}
              </select>
            </label>
          </div>
          {results.length ? (
            <div className="ex-grid">
              {results.slice(0, limit).map((t) => {
                const badge = upcoming.includes(t.slug) ? "Upcoming" : t.featured ? "Popular" : "";
                return (
                  <article key={t.slug} className="up-card">
                    {t.image && <img src={t.image} alt="" loading="lazy" />}
                    {badge && <span className="up-badge">{tx(badge)}</span>}
                    <div>
                      <h2>{t.name}</h2>
                      <p className="up-place"><MapPin />{t.location}</p>
                      <p className="up-facts">
                        {t.months.length > 0 && <span><CalendarDays />{monthRange(t.months)}</span>}
                        <span><Clock3 />{formatDuration(t.duration, t.nights)}</span>
                        {t.altitude && <span><Mountain />{t.altitude}</span>}
                      </p>
                      <div className="up-buy">
                        <span><small>{tx("Starting from")}</small><b><Was of={t} />₹{inr(t.price)} /-</b></span>
                        <Link to="/treks/$slug" params={{ slug: t.slug }} className="ex-go" aria-label={`View ${t.name}`}><ArrowRight /></Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : <p className="py-14 text-center">{tx("No treks match these filters. Try resetting them.")}</p>}
          {results.length > limit && <button type="button" className="gal-more" onClick={() => setLimit(limit + 6)}>{tx("Load More Treks")} <RefreshCw className="size-4" /></button>}
        </div>
      </div>
      <Subscribe />
    </div>
  );
}
