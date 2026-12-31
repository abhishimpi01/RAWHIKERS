import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { LiveTrek } from "@/lib/live-treks";
import { useText } from "@/lib/site-text";

export const seasons = ["Spring", "Summer", "Monsoon", "Autumn", "Winter"];

export function SeasonCards({ treks }: { treks: LiveTrek[] }) {
  const t = useText();
  return (
    <section className="seasons">
      <header><span>{t("THE MOUNTAINS KEEP CHANGING")}</span><h2>{t("EXPLORE BY SEASON")}</h2></header>
      <div>
        {seasons.map((s, i) => {
          const key = `season-image-${s}`;
          const image = t(key) === key ? treks.find((x) => x.seasons.includes(s))?.image || treks[i % (treks.length || 1)]?.image : t(key);
          return (
            <Link key={s} to="/treks" search={{ season: s }}>
              {image && <img src={image} alt="" loading="lazy" />}
              <b>{t(s)}</b>
              {/* The count comes from each trek's seasons. */}
              <small>{treks.filter((x) => x.seasons.includes(s)).length} {t("TREKS")} <ArrowUpRight className="size-4" /></small>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
