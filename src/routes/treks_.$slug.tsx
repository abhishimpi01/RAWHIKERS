import { useText } from "@/lib/site-text";
import type { LiveTrek } from "@/lib/live-treks";
import { fetchTreks } from "@/lib/live-treks";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, CircleCheck, Clock3, Copy, MapPin, Mountain, Sunrise, TentTree, X, Zap } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { gallery, type Trek } from "@/lib/trek-data";

import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
import { TrailPhoto, SectionHead, TrekCard, Lightbox, NotFound } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/treks_/$slug")({
loader: () => fetchTreks(),
head: ({ params, loaderData }) => {
    const trek = loaderData?.find(t => t.slug === params.slug);
    const title = trek?.metaTitle || `${trek?.name ?? "Trek not found"} | RawHikers`;
    const description = trek?.metaDescription || trek?.summary || "Find your next mountain trail with RawHikers.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, ...(trek ? [{ property: "og:image", content: trek.image }, { name: "twitter:image", content: trek.image }] : [])] };
  },
component: TrekDetail,
});

function TrekDetail() {
  const { slug } = Route.useParams();
  const trek = Route.useLoaderData().find(t => t.slug === slug);
  return trek ? <TrekContent key={trek.slug} trek={trek} /> : <NotFound />;
}

function TrekContent({ trek }: { trek: LiveTrek }) {
  const tx = useText();

  const treks = Route.useLoaderData();
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [faq, setFaq] = useState<number | null>(0);
  const [cover, setCover] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  useEffect(() => { setShareUrl(encodeURIComponent(`${window.location.origin}${window.location.pathname}`)); }, [trek.slug]);
  // This trek's own photos; the cover image stands in until some are added.
  const photos = (trek.photos.length ? trek.photos : [{ image: trek.image, caption: "" }])
    .map((p, i) => ({ image: p.image, caption: p.caption || `${trek.name} trail — photo ${i + 1}` }));
  const days = trek.days;
  const facts = [
    [Mountain, "Activity", trek.activity || "Guided trekking"], [Clock3, "Duration", `${trek.duration} days`], [Zap, "Difficulty", trek.difficulty],
    [MapPin, "Start point", trek.start || trek.location.split(",")[0]], [MapPin, "End point", trek.end || days[days.length - 1]?.title || trek.location], [Sunrise, "Max altitude", trek.altitude],
    [TentTree, "Meals", trek.meals || "Ask us"], [TentTree, "Accommodation", trek.stay || "Ask us"], ...(trek.totalDistance ? [[Mountain, "Distance", trek.totalDistance] as const] : []), [CalendarDays, "Best season", trek.months.join(", ")],
  ] as const;
  return <>
    <section className="detail section [&_.content-block]:!scroll-mt-36 [&_.content-block]:!py-10 sm:[&_.content-block]:!py-14 [&_.content-block_h2]:!mb-5 [&_.content-block_h2]:!text-[clamp(1.65rem,3vw,2.25rem)] [&_.content-block_h2]:!leading-tight [&_.content-block_p]:!text-base [&_.content-block_p]:!leading-relaxed [&_.eyebrow]:!mb-3 [&_.eyebrow]:!text-xs [&_.eyebrow]:!tracking-[.14em] [&_.highlight-list_svg]:shrink-0 [&_.timeline_summary]:!grid-cols-[auto_minmax(0,1fr)_auto] [&_.timeline_summary]:!gap-3 [&_.timeline_summary>span]:!text-xs [&_.timeline_h3]:text-base [&_.timeline_small]:!text-sm [&_.timeline_small]:!text-stone-700 [&_.timeline__body>div]:flex-wrap [&_.timeline__body_span]:!text-xs [&_.timeline__body_span]:!text-stone-700 [&_.timeline__body_b]:!text-sm [&_.include-grid_h3]:!mb-3 [&_.include-grid_h3]:!text-sm [&_.faq_button]:gap-4 [&_.faq_button]:text-left">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-x-3 text-sm text-stone-700"><Link className="inline-flex min-h-11 items-center hover:underline" to="/">{tx("Home")}</Link><span aria-hidden="true">/</span><Link className="inline-flex min-h-11 items-center hover:underline" to="/treks" search={{ region: trek.state }}>{trek.region}</Link><span aria-hidden="true">/</span><Link className="inline-flex min-h-11 items-center hover:underline" to="/treks">{tx("Treks")}</Link><span aria-hidden="true">/</span><b aria-current="page">{trek.name}</b></nav>
      <div className="detail-gallery">
        <div className="detail-gallery__main relative min-h-0 overflow-hidden rounded-lg">
          <button className="h-full w-full" aria-label="Open trek photo viewer" onClick={() => setLightbox(cover)}><TrailPhoto src={photos[cover]!.image} /></button>
          {[-1, 1].map(dir => <button key={dir} aria-label={dir < 0 ? "Previous gallery image" : "Next gallery image"} className={`gallery-arrow !absolute !size-11 !rounded-full ${dir < 0 ? "left" : "right"}`} onClick={() => setCover((cover + dir + photos.length) % photos.length)}>{dir < 0 ? <ArrowLeft /> : <ArrowRight />}</button>)}
        </div>
        {photos.slice(1).map((p, i) => <button key={i} aria-label={`View ${p.caption}`} onClick={() => setLightbox(i + 1)}><TrailPhoto src={p.image} />{(i === 1 || i === 3) && <span className={`${i === 1 ? "grid! min-[701px]:hidden!" : ""} !absolute !inset-0 !place-items-center !bg-black/65 !px-2 !text-sm !font-bold !text-white`}>{tx("All")}{" "}{photos.length}{" "}{tx("photos")}</span>}</button>)}
      </div>
      <div className="detail-layout !items-start"><div className="detail-main min-w-0 [&_.detail-title]:gap-4 [&_.detail-title]:!flex-wrap [&_.detail-title_h1]:!text-[clamp(2.25rem,4vw,3.65rem)] [&_.detail-title_h1]:!leading-tight [&_.detail-title_p]:!text-sm [&_.share>span]:!text-sm [&_.stars]:!text-[#97501e]">
        <div className="detail-title"><div><span className="eyebrow">{trek.state.toUpperCase()} · {trek.region.toUpperCase()}</span><h1>{trek.name.endsWith("Trek") ? trek.name : `${trek.name} Trek`}</h1></div><div className="share flex-wrap"><span>{tx("SHARE")}</span>{[["Facebook", "f", `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`], ["X", "𝕏", `https://x.com/intent/tweet?url=${shareUrl}`], ["LinkedIn", "in", `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`]].map(([name, mark, url]) => <a className="grid size-11 place-items-center rounded-full border border-stone-300 font-bold" key={name} href={url} target="_blank" rel="noreferrer" aria-label={`Share on ${name}`}>{mark}</a>)}<button className="!size-11" aria-label="Copy trek link" onClick={async () => { try { await navigator.clipboard.writeText((window.location.href.split("#")[0] ?? window.location.href)); setCopyStatus("Link copied"); } catch { setCopyStatus("Copy the link from your address bar"); } }}><Copy /></button><span role="status">{copyStatus}</span></div></div>
        <dl className="my-7 grid grid-cols-2 gap-x-4 gap-y-5 rounded-2xl border border-[#dce9e5] bg-[#edf5f1] p-4 sm:grid-cols-3 sm:gap-6 sm:p-6">{facts.map(([Icon, label, value]) => <div key={label} className="flex min-w-0 items-start gap-2 sm:gap-3"><Icon className="size-5 shrink-0 text-[#1F3D2B]" /><div className="min-w-0"><dt className="mb-1 text-sm text-stone-700">{label}</dt><dd className="break-words text-sm leading-relaxed font-bold sm:text-base">{value}</dd></div></div>)}</dl>
        <nav aria-label="On this trek page" className="anchors !top-[68px] !py-1 min-[701px]:!top-[82px]">{["Overview", "Highlights", "Itinerary", "Gallery", "Inclusions", "Preparation", "FAQs"].map(a => <a className="inline-flex min-h-11 items-center !text-sm hover:underline" href={`#${a.toLowerCase()}`} key={a}>{a}</a>)}</nav>
        <section id="overview" className="content-block"><span className="eyebrow">{tx("THE TRAIL AT A GLANCE")}</span><h2>{tx("Trek overview")}</h2><p className="whitespace-pre-line max-w-[68ch]">{trek.overview || <>{trek.summary}{" "}{tx("You’ll walk with a small group and local guides, with time to adjust your pace to the terrain and conditions.")}</>}</p></section>
        <section id="highlights" className="content-block"><span className="eyebrow">{tx("WHY THIS TRAIL STAYS WITH YOU")}</span><h2>{tx("HIGHLIGHTS")}</h2><div className="highlight-list">{trek.highlights.map(x => <p key={x}><CircleCheck />{x}</p>)}</div></section>
        <section id="itinerary" className="content-block"><span className="eyebrow">{tx("DAY BY DAY")}</span><h2>{tx("THE ITINERARY")}</h2><p>{tx("Illustrative route and timings. Weather, permits and trail conditions may change the plan.")}</p><div className="timeline">{days.map((d, i) => <details key={i} open={i === 0}><summary><span>{tx("DAY")}{" "}{String(i + 1).padStart(2, "0")}</span><div><h3>{d.title}</h3><small>{d.route}</small></div><ChevronDown /></summary><div className="timeline__body"><p>{d.text}</p><div><span><b>{d.distance}</b>{tx("DISTANCE")}</span><span><b>{d.time}</b>{tx("TRAIL TIME")}</span><span><b>{d.altitude}</b>{tx("ALTITUDE")}</span></div><TrailPhoto src={d.image || photos[i % photos.length]!.image} className="mt-4 h-40 w-full rounded-lg object-cover" /></div></details>)}</div></section>
        <section id="gallery" className="content-block"><span className="eyebrow">{tx("SCENES FROM THE TRAIL")}</span><h2>{tx("GALLERY")}</h2><div className="inline-gallery">{photos.map((p, i) => <button aria-label={`Open ${p.caption}`} onClick={() => setLightbox(i)} key={i}><TrailPhoto src={p.image} /></button>)}</div></section>
        <section id="inclusions" className="content-block"><span className="eyebrow">{tx("THE HONEST LIST")}</span><h2>{tx("WHAT'S INCLUDED")}</h2><div className="include-grid"><div><h3>{tx("INCLUDED")}</h3>{trek.included.map(x => <p key={x}><Check />{x}</p>)}</div><div><h3>{tx("NOT INCLUDED")}</h3>{trek.excluded.map(x => <p key={x}><X />{x}</p>)}</div></div></section>
        <section id="preparation" className="content-block"><span className="eyebrow">{tx("ARRIVE READY")}</span><h2>{tx("PREPARATION GUIDE")}</h2><div className="prep-grid">{trek.preparation.map(([a, b], i) => <article key={a}><b>0{i + 1}</b><h3>{a}</h3><p>{b}</p></article>)}</div></section>
        <section id="faqs" className="content-block"><span className="eyebrow">{tx("GOOD QUESTIONS")}</span><h2>{tx("FAQs")}</h2>{trek.faqs.map(({ question: q, answer }, i) => <div className="faq" key={q}><button aria-expanded={faq === i} aria-controls={`faq-answer-${i}`} onClick={() => setFaq(faq === i ? null : i)}><b>{q}</b><span aria-hidden="true">{faq === i ? "−" : "+"}</span></button><p id={`faq-answer-${i}`} hidden={faq !== i}>{answer}</p></div>)}</section>
      </div>
      <aside className="enquiry-card !top-27 !border-stone-200 !bg-[#F7F4EE] !shadow-none"><span className="!text-sm">{tx("Starting from")}</span><h2 className="!my-2 !text-[2rem]">₹{inr(trek.price)}<small className="!text-sm">{" "}{tx("/ person")}</small></h2><p className="!mb-4 !text-sm !text-stone-700">{tx("Sample price. See inclusions for what’s covered.")}</p><Link className="button min-h-11 !bg-[#a84300] !text-sm !tracking-normal text-white" to="/enquiry" search={{ trek: trek.slug }}>{tx("Enquire about this trek")}{" "}<ArrowRight className="shrink-0" /></Link><div><b className="!text-sm">{tx("Why RawHikers?")}</b>{["Small groups", "Experienced local guides", "Safety-first trail decisions", "Respect for trails and communities"].map(x => <span className="!items-start !text-sm" key={x}><Check className="shrink-0 text-[#1F3D2B]" />{x}</span>)}</div></aside></div>
    </section>
    <section className="section related"><SectionHead eyebrow={tx("KEEP EXPLORING")} title={tx("RELATED TREKS")} /><div className="grid-3">{treks.filter(t => t.slug !== trek.slug).sort((a, b) => Number(b.state === trek.state) - Number(a.state === trek.state)).slice(0, 3).map(t => <TrekCard trek={t} key={t.slug} />)}</div></section>
    <div className="mobile-enquire !pb-[max(10px,env(safe-area-inset-bottom))]"><div><small className="!text-sm">{tx("From, per person")}</small><b className="text-lg">₹{inr(trek.price)}</b></div><Link className="min-h-11 items-center !bg-[#a84300] !text-sm" to="/enquiry" search={{ trek: trek.slug }}>{tx("Enquire")}{" "}<ArrowRight /></Link></div>
    {lightbox !== null && <Lightbox items={photos} index={lightbox} onClose={() => setLightbox(null)} />}
  </>;
}
