import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";
import { useState } from "react";
import { Sunrise } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { fetchGallery, fetchTreks } from "@/lib/live-treks";

import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
import { TrailPhoto, PageHero, Lightbox } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/gallery")({
loader: async () => { const [treks, gallery] = await Promise.all([fetchTreks(), fetchGallery()]); return { treks, gallery }; },
validateSearch: z.object({ category: z.string().optional(), trek: z.string().optional() }),
head: ({ matches }) => seo(matches, { meta: [{ title: "Trail Gallery | RawHikers" }, { name: "description", content: "Explore RawHikers trail photos, mountain views and moments from the Himalayas." }, { property: "og:title", content: "Trail Gallery | RawHikers" }, { property: "og:description", content: "Explore RawHikers trail photos, mountain views and moments from the Himalayas." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: GalleryPage,
});

function GalleryPage() {
  const tx = useText();

  const categories = ["All", "Landscapes", "Snow Peaks", "Trails", "Campsites", "Rivers & Lakes", "Trekking Groups", "Sunrise & Sunset"];
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { treks, gallery } = Route.useLoaderData();
  const { category: cat = "All", trek = "All" } = search;
  const setCat = (value: string) => void navigate({ search: { ...search, category: value } });
  const setTrek = (value: string) => void navigate({ search: { ...search, trek: value } });
  const [open, setOpen] = useState<number | null>(null);
  const items = gallery.filter(g => (cat === "All" || g.category === cat) && (trek === "All" || g.trek === trek));
  return <><PageHero eyebrow={tx("HOME / GALLERY")} title={tx("PROOF WE WERE THERE.")} copy={tx("Cold mornings, long climbs and the moments between the obvious ones.")} image={trailAsset.url} /><section className="mx-auto max-w-[1500px] px-5 py-12 sm:px-[6vw] sm:py-16">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><h2 className="mb-2 text-3xl">{tx("The trail archive")}</h2><p role="status" className="text-sm">{items.length} {items.length === 1 ? tx("photo") : tx("photos")}{" "}{tx("in this view")}</p></div>
      <label className="grid gap-1 text-sm font-bold">{tx("Filter by trek")}<select className="min-h-11 rounded-lg border border-stone-300 bg-white px-3 font-medium" value={trek} onChange={e => setTrek(e.target.value)}><option value="All">{tx("All treks")}</option>{treks.map(t => <option key={t.slug}>{t.name}</option>)}</select></label></div>
    <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Photo category">{categories.map(c => <button className={`min-h-11 rounded-full border px-3 text-sm font-bold ${cat === c ? "border-[#1F3D2B] bg-[#1F3D2B] text-white" : "border-stone-300 bg-white"}`} aria-pressed={cat === c} onClick={() => setCat(c)} key={c}>{c}</button>)}</div>
    {items.length > 0 ? <div className="gallery-masonry">{items.map((g, i) => <button aria-label={`Open photo: ${g.caption}`} onClick={() => setOpen(i)} key={g.id}><TrailPhoto src={g.image} /><span className="!bg-linear-to-t !from-black !via-black/75 !to-transparent"><small className="!text-xs">{g.category}</small><b className="!text-sm">{g.caption}</b></span></button>)}</div> : <div className="rounded-2xl bg-white p-8"><h3 className="mb-2 text-xl font-bold">{tx("No photos match these filters")}</h3><p className="mb-4">{tx("Try a different category or trek.")}</p><button className="button button--dark !text-sm" onClick={() => { void navigate({ search: {} }); }}>{tx("Reset filters")}</button></div>}
  </section>{open !== null && <Lightbox items={items} index={open} onClose={() => setOpen(null)} />}</>;
}
