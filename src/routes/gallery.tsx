import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, Camera, Heart, Mountain, Smile, Users } from "lucide-react";
import { z } from "zod";
import { Subscribe } from "@/components/community";
import { Lightbox } from "@/components/rawhikers";
import { fetchGallery, fetchTreks } from "@/lib/live-treks";
import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";

export const Route = createFileRoute("/gallery")({
loader: async () => { const [treks, gallery] = await Promise.all([fetchTreks(), fetchGallery()]); return { treks, gallery }; },
validateSearch: z.object({ category: z.string().optional(), trek: z.string().optional() }),
head: ({ matches }) => seo(matches, { meta: [{ title: "Trail Gallery | RawHikers" }, { name: "description", content: "Explore RawHikers trail photos, mountain views and moments from the Himalayas." }, { property: "og:title", content: "Trail Gallery | RawHikers" }, { property: "og:description", content: "Explore RawHikers trail photos, mountain views and moments from the Himalayas." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: GalleryPage,
});

const filters = [["All", null], ["Treks", Mountain], ["Groups", Users], ["Moments", Smile], ["Activities", Camera], ["Client Stories", Heart]] as const;
// Categories saved before these filters existed.
const older: Record<string, string> = { Trails: "Treks", "Snow Peaks": "Treks", "Trekking Groups": "Groups", Landscapes: "Moments", "Sunrise & Sunset": "Moments", "Rivers & Lakes": "Moments", Campsites: "Activities" };

function GalleryPage() {
  const tx = useText();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { gallery } = Route.useLoaderData();
  const { category = "All", trek = "All" } = search;
  const [open, setOpen] = useState<number | null>(null);
  const [limit, setLimit] = useState(8);
  const items = gallery.filter((g) => (category === "All" || (older[g.category] ?? g.category) === category) && (trek === "All" || g.trek === trek));
  const photo = tx("gallery-hero-image");

  return (
    <div className="gal">
      <section className="gal-hero">
        <img src={photo === "gallery-hero-image" ? "/images/hero-sunrise.jpg" : photo} alt="" />
        <div>
          <span>{tx("OUR GALLERY")}</span>
          <h1>{tx("Moments That")} <em>{tx("Matter")}</em></h1>
          <p>{tx("Trek memories, happy faces and unforgettable journeys with RawHikers.")}</p>
        </div>
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8C180 34 320 18 480 40S800 30 940 46 1120 44 1200 30V60H0Z" /></svg>
      </section>

      <div className="gal-filters" role="group" aria-label="Photo category">
        {filters.map(([name, Icon]) => (
          <button key={name} type="button" aria-pressed={category === name} onClick={() => { setLimit(8); void navigate({ search: { ...search, category: name }, resetScroll: false }); }}>
            {Icon && <Icon />}{tx(name)}
          </button>
        ))}
      </div>
      {trek !== "All" && <p className="text-center text-sm">{trek} · <Link to="/gallery" className="underline">{tx("Show all treks")}</Link></p>}

      {items.length ? (
        <div className="gal-grid">
          {items.slice(0, limit).map((g, i) => (
            <button key={g.id} type="button" aria-label={`Open photo: ${g.caption}`} onClick={() => setOpen(i)}>
              <img src={g.image} alt={g.caption} loading="lazy" />
              {g.caption && <span>{g.caption}</span>}
            </button>
          ))}
        </div>
      ) : <p role="status" className="py-12 text-center">{tx("No photos in this category yet.")}</p>}
      {items.length > limit && <button type="button" className="gal-more" onClick={() => setLimit(limit + 8)}>{tx("Load More Photos")} <ArrowDown className="size-4" /></button>}
      <Subscribe />
      {open !== null && <Lightbox items={items} index={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
