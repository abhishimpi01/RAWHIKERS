import { useSuggestions } from "@/components/search-suggest";
import { formatDuration } from "@/lib/trek-rules";
import { useText } from "@/lib/site-text";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Camera as Instagram, Clock3, MapPin, Menu, MessageCircle, Mountain, Search, Play as Youtube, X } from "lucide-react";
import { Link, useLocation, useNavigate, useHydrated } from "@tanstack/react-router";
import { gallery, treks, type Trek } from "@/lib/trek-data";

import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);
const regions = [...new Set(treks.map(t => t.state))];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function TrailPhoto({ src, alt = "", className }: { src: string; alt?: string; className?: string }) {
  return <img src={src} alt={alt} className={className} width={1400} height={933} loading="lazy" onError={e => {
    if (e.currentTarget.dataset["fallback"] !== "true") { e.currentTarget.dataset["fallback"] = "true"; e.currentTarget.src = heroAsset.url; }
  }} />;
}
const nav = [
  ["Home", "/"], ["Explore Treks", "/treks"], ["Upcoming Treks", "/upcoming"],
  ["Gallery", "/gallery"], ["About Us", "/about"], ["Contact Us", "/contact"],
 ] as const;

export function Logo({ light = false }: { light?: boolean }) {
  // Falls back to the bundled logo until one is uploaded in /admin.
  const { data } = useQuery({ queryKey: ["logos"], queryFn: async () => {
    const { data: row } = await (supabase as any).from("site_settings").select("logo_url, logo_on_dark_url").maybeSingle();
    const url = (v?: string | null) => (v?.startsWith("branding/") ? `/media/${v}` : v);
    return { light: url(row?.logo_url), dark: url(row?.logo_on_dark_url) };
  } });
  return (
    <Link to="/" className="inline-flex min-h-11 shrink-0 items-center" aria-label="RawHikers home — Real mountains. Real stories.">
      <img className="w-[182px] sm:w-[220px]" src={(light ? data?.dark : data?.light) || (light ? logoDark.url : logoLight.url)} width={220} height={80} alt="" />
    </Link>
  );
}

export function Header() {
  const tx = useText();

  const t = useText();
  const social = useSite();
  const wa = useWhatsApp();
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);
  return (
    <>
      <div className="topbar">
        <span className="!text-xs !tracking-[.09em]">{t("GUIDED HIMALAYAN TREKS")}</span>
        <div><a href={social.instagram} target="_blank" aria-label="Instagram"><Instagram /></a><a href={social.youtube} target="_blank" aria-label="YouTube"><Youtube /></a><a href={wa} target="_blank" aria-label="WhatsApp"><MessageCircle /></a></div>
      </div>
      <header className="header" data-testid={hydrated ? "site-ready" : undefined}>
        <Logo />
        <nav className="!gap-4 !text-sm min-[1250px]:!gap-6">{nav.map(([label, href]) => <Link className="flex min-h-11 items-center after:!bottom-0" key={href} to={href} activeProps={{ className: "active" }} activeOptions={{ exact: true }}>{t(label)}</Link>)}</nav>
        <div className="header__actions !gap-4"><a className="min-h-11 !text-sm max-[1220px]:!hidden" href={wa} target="_blank"><MessageCircle />{" "}{tx("Chat with us")}</a><Link className="button button--dark min-h-11 !text-sm" to="/enquiry">{t("Enquire now")}{" "}<ArrowUpRight /></Link></div>
        <button className="menu min-h-11 min-w-11" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><Menu className="mx-auto" /></button>
      </header>
      <div className={`drawer ${open ? "drawer--open" : ""}`} aria-hidden={!open} inert={!open}>
        <div className="drawer__top"><Logo light /><button onClick={() => setOpen(false)} aria-label="Close menu"><X /></button></div>
        <nav>{nav.map(([label, href]) => <Link key={href} to={href} activeProps={{ className: "active" }} activeOptions={{ exact: true }}>{t(label)}<ArrowUpRight /></Link>)}</nav>
        <Link className="button button--orange" to="/enquiry">{t("Enquire now")}{" "}<ArrowRight /></Link>
        <div className="drawer__social"><Instagram /><Youtube /><MessageCircle /></div>
      </div>
    </>
  );
}

export function Footer() {
  const tx = useText();

  const t = useText();
  const social = useSite();
  const wa = useWhatsApp();
  return <footer className="footer [&>div>a:not(:first-child)]:!text-sm [&>div>a]:min-h-11 [&>div>a]:content-center [&>div>b]:!text-xs [&>span]:!text-xs [&_.footer__brand_p]:!text-sm">
    <div className="footer__brand"><Logo light /><p>{t("Honest trails, small groups and stories that last longer than the summit.")}</p></div>
    <div><b>{t("EXPLORE")}</b><Link to="/treks">{t("All treks")}</Link><Link to="/upcoming">{t("Upcoming departures")}</Link><Link to="/gallery">{t("Trail gallery")}</Link></div>
    <div><b>{t("RAWHIKERS")}</b><Link to="/about">{t("Our story")}</Link><Link to="/contact">{t("Contact")}</Link><Link to="/enquiry">{t("Enquire")}</Link></div>
    <div><b>{t("FIND US")}</b><a href={social.instagram} target="_blank">{t("Instagram")}</a><a href={social.youtube} target="_blank">{t("YouTube")}</a><a href={wa} target="_blank">{t("WhatsApp")}</a></div>
    {["terms", "privacy"].map((slug) => <a key={slug} href={`/pages/${slug}`} className="capitalize">{slug}</a>)}<span>© {new Date().getFullYear()}{" "}{tx("RAWHIKERS. Built for the wild.")}</span>
  </footer>;
}

export function SectionHead({ eyebrow, title, copy, action }: { eyebrow: string; title: string; copy?: string; action?: ReactNode }) {
  return <div className="section-head gap-6"><div><span className="eyebrow !mb-3 !text-xs !tracking-[.14em]">{eyebrow}</span><h2 className="!leading-[1.08]">{title}</h2>{copy && <p className="!text-base !leading-relaxed">{copy}</p>}</div>{action}</div>;
}

export function TrekCard({ trek }: { trek: Trek }) {
  const tx = useText();

  const t = useText();
  return <article className="trek-card">
    <Link to="/treks/$slug" params={{ slug: trek.slug }} aria-label={`Explore ${trek.name}`} className="trek-card__image"><TrailPhoto src={trek.image} /><span className="tag !bg-[#1F3D2B] !text-xs">{trek.difficulty}</span></Link>
    <div className="trek-card__body [&>span]:!items-center [&>span]:!text-sm [&>span]:!normal-case [&>span]:!text-stone-700"><span><MapPin /> {trek.location}</span><h3 className="!leading-tight">{trek.name}</h3><p className="!mb-4 !text-sm !leading-relaxed !text-stone-700">{trek.summary}</p>
      <div className="trek-card__facts !grid !gap-2 [&_span]:!items-start [&_span]:!text-sm [&_svg]:shrink-0"><span><Clock3 /> {formatDuration(trek.duration, trek.nights)}{" · "}{" "}{trek.season}</span><span><CalendarDays /> {trek.months.join(", ")}</span></div>
      <div className="trek-card__foot !items-center gap-2"><div><small className="!text-xs !text-stone-700">{t("STARTING FROM")}</small><b>₹{inr(trek.price)}</b></div><Link className="min-h-11 !text-sm" to="/treks/$slug" params={{ slug: trek.slug }}>{t("View details")}{" "}<ArrowUpRight /></Link></div>
    </div>
  </article>;
}

export function SearchBar() {
  const tx = useText();

  const t = useText();
  const [term, setTerm] = useState("");
  const navigate = useNavigate();
  const suggest = useSuggestions(term);
  return <form className="hero-search" onSubmit={(e) => { e.preventDefault(); navigate({ to: "/treks", search: term ? { q: term } : {} }); }}>
    <Search className="shrink-0" /><div className="relative min-w-0"><small className="!text-xs !text-stone-700">{t("FIND YOUR NEXT TREK")}</small><input {...suggest.inputProps} className="min-h-11 !text-base" aria-label="Search trek, state or region" value={term} onChange={(e) => { setTerm(e.target.value); suggest.reset(); }} placeholder={tx("Search treks or regions")} />{suggest.list}</div><button className="min-h-11 shrink-0 sm:text-sm" aria-label="Search treks">{t("Search treks")}{" "}<ArrowRight /></button>
  </form>;
}

export function PageHero({ eyebrow, title, copy, image, children }: { eyebrow: string; title: string; copy?: string; image?: string; children?: ReactNode }) {
  const t = useText();
  const page = eyebrow.split(" / ").pop();
  return <section className={`relative isolate overflow-hidden bg-[#1F3D2B] px-5 pb-15 pt-8 text-white sm:px-[6vw] ${image ? "sm:pb-24 sm:pt-12" : "sm:pb-14 sm:pt-10"}`}>
    {image && <><img src={image} alt="" width={1536} height={1024} fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover object-center" /><div className="absolute inset-0 -z-10 bg-linear-to-r from-[#10271b] via-[#10271bdc] to-[#10271b20] max-sm:to-[#10271ba8]" /></>}
    <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-3 text-sm font-semibold sm:mb-11"><Link className="inline-flex min-h-11 items-center text-[#CFE8F1] underline-offset-4 hover:underline" to="/">{t("Home")}</Link><span aria-hidden="true">/</span><span aria-current="page">{page}</span></nav>
    <div className="max-w-4xl"><h1 className="mb-4 text-[clamp(2.5rem,6vw,5.5rem)] font-extrabold">{title}</h1>{copy && <p className="mb-0 max-w-xl text-base leading-relaxed text-[#E7F2ED] sm:text-lg">{copy}</p>}{children}</div>
  </section>;
}

export function Lightbox({ items, index, onClose }: { items: { image: string; caption?: string }[]; index: number; onClose: () => void }) {
  const [current, setCurrent] = useState(index);
  const startX = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const trigger = document.activeElement;
    dialog.current?.showModal();
    return () => { if (trigger instanceof HTMLElement) trigger.focus(); };
  }, []);
  const move = (n: number) => setCurrent(c => (c + n + items.length) % items.length);
  return <dialog ref={dialog} className="lightbox !h-dvh !w-screen !max-h-none !max-w-none" aria-label="Trail photo viewer" onCancel={e => { e.preventDefault(); onClose(); }} onKeyDown={e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); move(e.key === "ArrowRight" ? 1 : -1); }
  }} onTouchStart={e => startX.current = e.touches[0]!.clientX} onTouchEnd={e => { const d = e.changedTouches[0]!.clientX - startX.current; if (Math.abs(d) > 45) move(d < 0 ? 1 : -1); }}>
    <button className="lightbox__close" aria-label="Close photo viewer" onClick={onClose}><X /></button><button aria-label="Previous photo" onClick={() => move(-1)}><ArrowLeft /></button><figure><TrailPhoto src={items[current]!.image} />{items[current]!.caption && <figcaption>{items[current]!.caption}</figcaption>}</figure><button aria-label="Next photo" onClick={() => move(1)}><ArrowRight /></button><span aria-live="polite">{current + 1} / {items.length}</span>
  </dialog>;
}

export function NotFound() {
  const tx = useText();

  const t = useText();
  return <section className="success"><Mountain /><span className="eyebrow">{t("404 / OFF TRAIL")}</span><h1>{tx("THIS PATH ENDS HERE.")}</h1><p>{t("Head back to known ground and pick another route.")}</p><Link className="button button--orange" to="/">{t("Back home")}{" "}<ArrowRight /></Link></section>;
}

export function useSite() {
  const { data } = useQuery({ queryKey: ["site"], queryFn: async () => (await (supabase as any).from("site_settings").select("email, phone, whatsapp, instagram, youtube, office_address").maybeSingle()).data as Record<string, string | null> | null });
  return {
    email: data?.["email"] || "hello@rawhikers.in", phone: data?.["phone"] || "+91 99999 99999",
    address: data?.["office_address"] || "Dehradun, Uttarakhand",
    instagram: data?.["instagram"] || "https://instagram.com", youtube: data?.["youtube"] || "https://youtube.com",
    whatsapp: `https://wa.me/${(data?.["whatsapp"] || "919999999999").replace(/\D/g, "")}`,
  };
}

function useWhatsApp() {
  return useSite().whatsapp;
}
