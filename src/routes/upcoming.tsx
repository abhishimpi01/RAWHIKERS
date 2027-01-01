import { Was } from "@/components/offer";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Clock3, MapPin, Mountain, RefreshCw } from "lucide-react";
import { z } from "zod";
import { Subscribe } from "@/components/community";
import { PageBanner } from "@/components/page-banner";
import { fetchDepartures, fetchLookups } from "@/lib/live-treks";
import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";
import { formatDuration } from "@/lib/trek-rules";

const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const levels = ["Easy", "Easy–Moderate", "Moderate", "Difficult", "Challenging"];
const optional = z.string().optional();

export const Route = createFileRoute("/upcoming")({
  loader: async () => {
    const [departures, lookups] = await Promise.all([fetchDepartures(), fetchLookups()]);
    return { departures, lookups };
  },
  validateSearch: z.object({ region: optional, month: optional, difficulty: optional, duration: optional, trek: optional }),
  head: ({ matches }) => seo(matches, { meta: [{ title: "Upcoming Treks | RawHikers" }, { name: "description", content: "Compare upcoming trekking departure dates and find your next mountain adventure." }, { property: "og:title", content: "Upcoming Treks | RawHikers" }, { property: "og:description", content: "Compare upcoming trekking departure dates and find your next mountain adventure." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Upcoming,
});

function Upcoming() {
  const tx = useText();
  const { departures, lookups } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [limit, setLimit] = useState(4);
  const length = (d: (typeof departures)[number]) => formatDuration(d.duration, d.nights);
  const set = (key: string, value: string) => { setLimit(4); void navigate({ search: { ...search, [key]: value || undefined }, resetScroll: false }); };

  const filters = [
    { key: "region", label: "All regions", options: lookups.states },
    { key: "month", label: "All months", options: months },
    { key: "difficulty", label: "All difficulties", options: lookups.difficulties },
    { key: "duration", label: "All durations", options: lookups.durations.map((d) => d.name) },
  ] as const;
  const range = lookups.durations.find((d) => d.name === search.duration);

  const shown = departures.filter((d) =>
    (!search.region || d.state === search.region) && (!search.month || months[d.month] === search.month) &&
    (!search.difficulty || d.difficulty === search.difficulty) && (!search.duration || (!!range && d.duration >= range.min && d.duration <= range.max)) &&
    (!search.trek || d.slug === search.trek));
  const filtering = Object.values(search).some(Boolean);

  return (
    <div className="cx up">
      <PageBanner eyebrow={tx("PLAN AHEAD")} title={tx("Upcoming")} accent={tx("Treks")} text={tx("Get ready for your next adventure with our upcoming treks. Enquire early and be a part of it!")} imageKey="upcoming-hero-image" />
      <div className="up-filters" role="group" aria-label="Filter departures">
        <button type="button" aria-pressed={!filtering} onClick={() => { setLimit(4); void navigate({ search: {}, resetScroll: false }); }}>{tx("All")}</button>
        {filters.map((f) => (
          <select key={f.key} aria-label={f.label} data-active={Boolean(search[f.key])} value={search[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}>
            <option value="">{tx(f.label)}</option>
            {f.options.map((o) => <option key={o} value={o}>{tx(o)}</option>)}
          </select>
        ))}
      </div>

      {shown.length ? (
        <div className="up-grid">
          {shown.slice(0, limit).map((d) => (
            <article key={d.id} className="up-card">
              {d.image && <img src={d.image} alt="" loading="lazy" />}
              <span className="up-badge">{tx("Upcoming")}</span>
              <div>
                <h2>{d.name}</h2>
                <p className="up-place"><MapPin />{d.location}</p>
                <p className="up-facts">
                  <span><CalendarDays />{d.start} – {d.end}</span>
                  <span><Clock3 />{length(d)}</span>
                  {d.altitude && <span><Mountain />{d.altitude}</span>}
                </p>
                <div className="up-buy">
                  <span><small>{tx("Starting from")}</small><b><Was of={d} />₹{inr(d.price)} /-</b></span>
                  <Link to="/treks/$slug" params={{ slug: d.slug }}>{tx("View Details")} <ArrowRight className="size-4" /></Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : <p role="status" className="py-14 text-center">{departures.length ? tx("No matching departures. Try another filter.") : tx("New departure dates are coming soon.")}</p>}
      {shown.length > limit && <button type="button" className="gal-more" onClick={() => setLimit(limit + 4)}>{tx("Load More Treks")} <RefreshCw className="size-4" /></button>}
      <div className="h-9" />
      <Subscribe />
    </div>
  );
}
