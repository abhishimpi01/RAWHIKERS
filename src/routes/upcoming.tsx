import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Clock3, MapPin, Mountain, RefreshCw } from "lucide-react";
import { z } from "zod";
import { Subscribe } from "@/components/community";
import { PageBanner } from "@/components/page-banner";
import { fetchDepartures } from "@/lib/live-treks";
import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";
import { formatDuration } from "@/lib/trek-rules";

const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const levels = ["Easy", "Easy–Moderate", "Moderate", "Difficult", "Challenging"];
const optional = z.string().optional();

export const Route = createFileRoute("/upcoming")({
  loader: () => fetchDepartures(),
  validateSearch: z.object({ region: optional, month: optional, difficulty: optional, duration: optional, trek: optional }),
  head: ({ matches }) => seo(matches, { meta: [{ title: "Upcoming Treks | RawHikers" }, { name: "description", content: "Compare upcoming trekking departure dates and find your next mountain adventure." }, { property: "og:title", content: "Upcoming Treks | RawHikers" }, { property: "og:description", content: "Compare upcoming trekking departure dates and find your next mountain adventure." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Upcoming,
});

function Upcoming() {
  const tx = useText();
  const departures = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [limit, setLimit] = useState(4);
  const length = (d: (typeof departures)[number]) => formatDuration(d.duration, d.nights);
  const set = (key: string, value: string) => { setLimit(4); void navigate({ search: { ...search, [key]: value || undefined }, resetScroll: false }); };

  // Each filter only offers values that some departure actually has.
  const filters = [
    { key: "region", label: "All regions", options: [...new Set(departures.map((d) => d.state))].filter(Boolean).sort() },
    { key: "month", label: "All months", options: months.filter((_, i) => departures.some((d) => d.month === i)) },
    { key: "difficulty", label: "All difficulties", options: levels.filter((l) => departures.some((d) => d.difficulty === l)) },
    { key: "duration", label: "All durations", options: [...new Set([...departures].sort((a, b) => a.duration - b.duration).map(length))] },
  ] as const;

  const shown = departures.filter((d) =>
    (!search.region || d.state === search.region) && (!search.month || months[d.month] === search.month) &&
    (!search.difficulty || d.difficulty === search.difficulty) && (!search.duration || length(d) === search.duration) &&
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
                  <span><small>{tx("Starting from")}</small><b>₹{inr(d.price)} /-</b></span>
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
