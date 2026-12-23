import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, CircleCheck, Clock3, Copy, MapPin, Mountain, Sunrise, TentTree, X, Zap } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { gallery, itinerary, treks, type Trek } from "@/lib/trek-data";

import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
import { TrailPhoto, SectionHead, TrekCard, Lightbox, NotFound } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/treks_/$slug")({
head: ({ params }) => {
    const trek = treks.find(t => t.slug === params.slug);
    const title = `${trek?.name ?? "Trek not found"} | RawHikers`;
    const description = trek?.summary ?? "Find your next mountain trail with RawHikers.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, ...(trek ? [{ property: "og:image", content: trek.image }, { name: "twitter:image", content: trek.image }] : [])] };
  },
component: TrekDetail,
});

function TrekDetail() {
  const { slug } = Route.useParams();
  const trek = treks.find(t => t.slug === slug);
  return trek ? <TrekContent key={trek.slug} trek={trek} /> : <NotFound />;
}

function TrekContent({ trek }: { trek: Trek }) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [faq, setFaq] = useState<number | null>(0);
  const [cover, setCover] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  useEffect(() => { setShareUrl(encodeURIComponent(`${window.location.origin}${window.location.pathname}`)); }, [trek.slug]);
  const photos = [trek, ...treks.filter(t => t.slug !== trek.slug).slice(0, 4)].map((t, i) => ({ image: t.image, caption: `${trek.name} trail — photo ${i + 1}` }));
  const days = itinerary(trek);
  const facts = [
    [Mountain, "Activity", "Guided trekking"], [Clock3, "Duration", `${trek.duration} days`], [Zap, "Difficulty", trek.difficulty],
    [MapPin, "Start point", trek.location.split(",")[0]], [MapPin, "End point", days[days.length - 1]!.title], [Sunrise, "Max altitude", trek.altitude],
    [TentTree, "Meals", "All trail meals"], [TentTree, "Accommodation", "Camps & guesthouses"], [CalendarDays, "Best season", trek.months.join(", ")],
  ] as const;
  return <>
    <section className="detail section [&_.content-block]:!scroll-mt-36 [&_.content-block]:!py-10 sm:[&_.content-block]:!py-14 [&_.content-block_h2]:!mb-5 [&_.content-block_h2]:!text-[clamp(1.65rem,3vw,2.25rem)] [&_.content-block_h2]:!leading-tight [&_.content-block_p]:!text-base [&_.content-block_p]:!leading-relaxed [&_.eyebrow]:!mb-3 [&_.eyebrow]:!text-xs [&_.eyebrow]:!tracking-[.14em] [&_.highlight-list_svg]:shrink-0 [&_.timeline_summary]:!grid-cols-[auto_minmax(0,1fr)_auto] [&_.timeline_summary]:!gap-3 [&_.timeline_summary>span]:!text-xs [&_.timeline_h3]:text-base [&_.timeline_small]:!text-sm [&_.timeline_small]:!text-stone-700 [&_.timeline__body>div]:flex-wrap [&_.timeline__body_span]:!text-xs [&_.timeline__body_span]:!text-stone-700 [&_.timeline__body_b]:!text-sm [&_.include-grid_h3]:!mb-3 [&_.include-grid_h3]:!text-sm [&_.faq_button]:gap-4 [&_.faq_button]:text-left">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-x-3 text-sm text-stone-700"><Link className="inline-flex min-h-11 items-center hover:underline" to="/">Home</Link><span aria-hidden="true">/</span><Link className="inline-flex min-h-11 items-center hover:underline" to="/treks" search={{ region: trek.state }}>{trek.region}</Link><span aria-hidden="true">/</span><Link className="inline-flex min-h-11 items-center hover:underline" to="/treks">Treks</Link><span aria-hidden="true">/</span><b aria-current="page">{trek.name}</b></nav>
      <div className="detail-gallery">
        <div className="detail-gallery__main relative min-h-0 overflow-hidden rounded-lg">
          <button className="h-full w-full" aria-label="Open trek photo viewer" onClick={() => setLightbox(cover)}><TrailPhoto src={photos[cover]!.image} /></button>
          {[-1, 1].map(dir => <button key={dir} aria-label={dir < 0 ? "Previous gallery image" : "Next gallery image"} className={`gallery-arrow !absolute !size-11 !rounded-full ${dir < 0 ? "left" : "right"}`} onClick={() => setCover((cover + dir + photos.length) % photos.length)}>{dir < 0 ? <ArrowLeft /> : <ArrowRight />}</button>)}
        </div>
        {photos.slice(1).map((p, i) => <button key={i} aria-label={`View ${p.caption}`} onClick={() => setLightbox(i + 1)}><TrailPhoto src={p.image} />{(i === 1 || i === 3) && <span className={`${i === 1 ? "grid! min-[701px]:hidden!" : ""} !absolute !inset-0 !place-items-center !bg-black/65 !px-2 !text-sm !font-bold !text-white`}>All {photos.length} photos</span>}</button>)}
      </div>
      <div className="detail-layout !items-start"><div className="detail-main min-w-0 [&_.detail-title]:gap-4 [&_.detail-title]:!flex-wrap [&_.detail-title_h1]:!text-[clamp(2.25rem,4vw,3.65rem)] [&_.detail-title_h1]:!leading-tight [&_.detail-title_p]:!text-sm [&_.share>span]:!text-sm [&_.stars]:!text-[#97501e]">
        <div className="detail-title"><div><span className="eyebrow">{trek.state.toUpperCase()} · {trek.region.toUpperCase()}</span><h1>{trek.name.endsWith("Trek") ? trek.name : `${trek.name} Trek`}</h1><p><span className="stars">★★★★★</span> <b>4.9</b> · 38 trail stories</p></div><div className="share flex-wrap"><span>SHARE</span>{[["Facebook", "f", `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`], ["X", "𝕏", `https://x.com/intent/tweet?url=${shareUrl}`], ["LinkedIn", "in", `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`]].map(([name, mark, url]) => <a className="grid size-11 place-items-center rounded-full border border-stone-300 font-bold" key={name} href={url} target="_blank" rel="noreferrer" aria-label={`Share on ${name}`}>{mark}</a>)}<button className="!size-11" aria-label="Copy trek link" onClick={async () => { try { await navigator.clipboard.writeText((window.location.href.split("#")[0] ?? window.location.href)); setCopyStatus("Link copied"); } catch { setCopyStatus("Copy the link from your address bar"); } }}><Copy /></button><span role="status">{copyStatus}</span></div></div>
        <dl className="my-7 grid grid-cols-2 gap-x-4 gap-y-5 rounded-2xl border border-[#dce9e5] bg-[#edf5f1] p-4 sm:grid-cols-3 sm:gap-6 sm:p-6">{facts.map(([Icon, label, value]) => <div key={label} className="flex min-w-0 items-start gap-2 sm:gap-3"><Icon className="size-5 shrink-0 text-[#1F3D2B]" /><div className="min-w-0"><dt className="mb-1 text-sm text-stone-700">{label}</dt><dd className="break-words text-sm leading-relaxed font-bold sm:text-base">{value}</dd></div></div>)}</dl>
        <nav aria-label="On this trek page" className="anchors !top-[68px] !py-1 min-[701px]:!top-[82px]">{["Overview", "Highlights", "Itinerary", "Gallery", "Inclusions", "Preparation", "FAQs"].map(a => <a className="inline-flex min-h-11 items-center !text-sm hover:underline" href={`#${a.toLowerCase()}`} key={a}>{a}</a>)}</nav>
        <section id="overview" className="content-block"><span className="eyebrow">THE TRAIL AT A GLANCE</span><h2>Trek overview</h2><p className="max-w-[68ch]">{trek.summary} You’ll walk with a small group and local guides, with time to adjust your pace to the terrain and conditions.</p></section>
        <section id="highlights" className="content-block"><span className="eyebrow">WHY THIS TRAIL STAYS WITH YOU</span><h2>HIGHLIGHTS</h2><div className="highlight-list">{["Stand beneath the defining ridgelines of " + trek.region, "Camp under clear Himalayan skies away from crowded routes", "Walk with experienced local mountain leaders", "Cross forests, meadows and stark high-altitude terrain", "Share simple meals and memorable stories at camp"].map(x => <p key={x}><CircleCheck />{x}</p>)}</div></section>
        <section id="itinerary" className="content-block"><span className="eyebrow">DAY BY DAY</span><h2>THE ITINERARY</h2><p>Illustrative route and timings. Weather, permits and trail conditions may change the plan.</p><div className="timeline">{days.map((d, i) => <details key={i} open={i === 0}><summary><span>DAY {String(i + 1).padStart(2, "0")}</span><div><h3>{d.title}</h3><small>{d.route}</small></div><ChevronDown /></summary><div className="timeline__body"><p>{d.text}</p><div><span><b>{d.distance}</b>DISTANCE</span><span><b>{d.time}</b>TRAIL TIME</span><span><b>{d.altitude}</b>ALTITUDE</span></div><TrailPhoto src={photos[i % photos.length]!.image} className="mt-4 h-40 w-full rounded-lg object-cover" /></div></details>)}</div></section>
        <section id="gallery" className="content-block"><span className="eyebrow">SCENES FROM THE TRAIL</span><h2>GALLERY</h2><div className="inline-gallery">{photos.map((p, i) => <button aria-label={`Open ${p.caption}`} onClick={() => setLightbox(i)} key={i}><TrailPhoto src={p.image} /></button>)}</div></section>
        <section id="inclusions" className="content-block"><span className="eyebrow">THE HONEST LIST</span><h2>WHAT'S INCLUDED</h2><div className="include-grid"><div><h3>INCLUDED</h3>{["All trail meals from dinner on day one", "Qualified trek leader and local guides", "Camping gear, sleeping bags and safety equipment", "Forest permits and local transport", "Basic medical kit and oxygen cylinder"].map(x => <p key={x}><Check />{x}</p>)}</div><div><h3>NOT INCLUDED</h3>{["Travel to and from the base city", "Personal gear and porter service", "Insurance and emergency evacuation", "Meals during road journeys", "Anything not listed under inclusions"].map(x => <p key={x}><X />{x}</p>)}</div></div></section>
        <section id="preparation" className="content-block"><span className="eyebrow">ARRIVE READY</span><h2>PREPARATION GUIDE</h2><div className="prep-grid">{[["Fitness", "Build up to 5 km in 35 minutes and climb stairs with a 6 kg daypack."], ["Things to carry", "Layering system, trekking shoes, rain shell, two bottles and personal medication."], ["Safety", "Acclimatisation, weather calls and turnaround decisions stay with the trek leader."], ["Important information", "Carry original ID, keep buffer days and respect local culture and trail rules."]].map(([a, b], i) => <article key={a}><b>0{i + 1}</b><h3>{a}</h3><p>{b}</p></article>)}</div></section>
        <section id="faqs" className="content-block"><span className="eyebrow">GOOD QUESTIONS</span><h2>FAQs</h2>{["Is this trek suitable for beginners?", "How cold does it get?", "What if the weather changes our route?", "Can I join as a solo trekker?"].map((q, i) => <div className="faq" key={q}><button aria-expanded={faq === i} aria-controls={`faq-answer-${i}`} onClick={() => setFaq(faq === i ? null : i)}><b>{q}</b><span aria-hidden="true">{faq === i ? "−" : "+"}</span></button><p id={`faq-answer-${i}`} hidden={faq !== i}>{[
          trek.difficulty === "Easy" || trek.difficulty === "Easy–Moderate" ? "Yes, with regular preparation. Build up to consecutive days of walking with a light pack." : "Prior trekking experience is recommended. Practise sustained climbs before attempting this route.",
          `Conditions vary by month and camp elevation. Ask for a kit list for your intended departure; ${trek.season === "Winter" ? "expect freezing nights on the trail." : "even warmer seasons can bring cold, windy nights."}`,
          "The trek leader may shorten the day, change camps or turn the group back if the original route is unsafe.",
          "Yes. Mention that you’re travelling solo in your enquiry so you can discuss group arrangements.",
        ][i]}</p></div>)}</section>
      </div>
      <aside className="enquiry-card !top-27 !border-stone-200 !bg-[#F7F4EE] !shadow-none"><span className="!text-sm">Starting from</span><h2 className="!my-2 !text-[2rem]">₹{inr(trek.price)}<small className="!text-sm"> / person</small></h2><p className="!mb-4 !text-sm !text-stone-700">Sample price. See inclusions for what’s covered.</p><Link className="button min-h-11 !bg-[#a84300] !text-sm !tracking-normal text-white" to="/enquiry" search={{ trek: trek.slug }}>Enquire about this trek <ArrowRight className="shrink-0" /></Link><div><b className="!text-sm">Why RawHikers?</b>{["Small groups", "Experienced local guides", "Safety-first trail decisions", "Respect for trails and communities"].map(x => <span className="!items-start !text-sm" key={x}><Check className="shrink-0 text-[#1F3D2B]" />{x}</span>)}</div></aside></div>
    </section>
    <section className="section related"><SectionHead eyebrow="KEEP EXPLORING" title="RELATED TREKS" /><div className="grid-3">{treks.filter(t => t.slug !== trek.slug).sort((a, b) => Number(b.state === trek.state) - Number(a.state === trek.state)).slice(0, 3).map(t => <TrekCard trek={t} key={t.slug} />)}</div></section>
    <div className="mobile-enquire !pb-[max(10px,env(safe-area-inset-bottom))]"><div><small className="!text-sm">From, per person</small><b className="text-lg">₹{inr(trek.price)}</b></div><Link className="min-h-11 items-center !bg-[#a84300] !text-sm" to="/enquiry" search={{ trek: trek.slug }}>Enquire <ArrowRight /></Link></div>
    {lightbox !== null && <Lightbox items={photos} index={lightbox} onClose={() => setLightbox(null)} />}
  </>;
}
