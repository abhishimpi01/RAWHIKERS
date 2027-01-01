import { Was } from "@/components/offer";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Clock3, MapPin, Mountain } from "lucide-react";
import type { fetchDepartures, LiveTrek } from "@/lib/live-treks";
import { useText } from "@/lib/site-text";
import { formatDuration } from "@/lib/trek-rules";

const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);

export function DifficultyCards({ treks }: { treks: LiveTrek[] }) {
  const t = useText();
  // Pictures can be replaced in /admin → Website text → Home.
  const picture = (key: string, fallback: string) => (t(key) === key ? fallback : t(key));
  const levels = [
    ["Easy", "Easy Treks", "Perfect for beginners and nature lovers.", "Explore Easy Treks"],
    ["Moderate", "Moderate Treks", "A great balance of challenge and adventure.", "Explore Moderate Treks"],
    ["Difficult", "Difficult Treks", "For seasoned trekkers seeking more challenge.", "Explore Difficult Treks"],
  ] as const;
  return (
    <section className="levels">
      <div className="levels-panel">
        <img src={picture("difficulty-image-bg", "/images/hero-sunrise.jpg")} alt="" loading="lazy" />
        <header>
          <span>{t("EXPLORE BY DIFFICULTY")}</span>
          <h2>{t("Find Your")} <em>{t("Perfect Trek")}</em></h2>
          <p>{t("Whether you’re a beginner or an experienced trekker, we have the right trek for you.")}</p>
        </header>
        <div className="levels-grid">
          {levels.map(([level, title, note, action], i) => {
            const image = picture(`difficulty-image-${i + 1}`, treks.find((x) => x.difficulty === level)?.image || "/images/hero-sunrise.jpg");
            return (
              <Link key={level} to="/treks" search={{ difficulty: level }} className="level-card">
                <img src={image} alt="" loading="lazy" />
                <span className="up-badge">{t(level)}</span>
                <span className="level-text"><Mountain /><b>{t(title)}</b><span>{t(note)}</span><i>{t(action)} <ArrowRight className="size-4" /></i></span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function NextDepartures({ departures }: { departures: Awaited<ReturnType<typeof fetchDepartures>> }) {
  const t = useText();
  return (
    <section className="next">
      <div className="next-intro">
        <span>{t("UPCOMING TREKS")}</span>
        <h2>{t("Your Next")} <em>{t("Adventure Awaits")}</em></h2>
        <p>{t("Check out our latest departures and be a part of the RawHikers community.")}</p>
        <Link to="/upcoming">{t("View All Treks")} <ArrowRight className="size-4" /></Link>
      </div>
      <div className="next-list">
        {departures.slice(0, 3).map((d) => (
          <article key={d.id} className="next-row">
            <div className="next-photo">{d.image && <img src={d.image} alt="" loading="lazy" />}<span className="up-badge">{t("Upcoming")}</span></div>
            <div className="next-info">
              <h3>{d.name}</h3>
              <p><MapPin />{d.location}</p>
              <p><span><CalendarDays />{d.start} – {d.end}</span><span><Clock3 />{formatDuration(d.duration, d.nights)}</span>{d.altitude && <span><Mountain />{d.altitude}</span>}</p>
            </div>
            <div className="next-price"><small>{t("Starting from")}</small><b><Was of={d} />₹{inr(d.price)} /-</b></div>
            <Link to="/treks/$slug" params={{ slug: d.slug }} aria-label={`View ${d.name}`} className="next-go"><ArrowRight /></Link>
          </article>
        ))}
        {!departures.length && <p role="status">{t("New departure dates are coming soon.")}</p>}
      </div>
    </section>
  );
}
