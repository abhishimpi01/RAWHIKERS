import { SeasonCards } from "@/components/season-cards";
import { DifficultyCards, NextDepartures } from "@/components/home-picks";
import { Subscribe } from "@/components/community";
import { Journey } from "@/components/journey";
import { WhySection } from "@/components/why-section";
import { Carousel } from "@/components/carousel";
import { ReviewCard } from "@/components/review-card";

import { HeroSlider } from "@/components/hero-slider";
import { defaultBanners, fetchBanners } from "@/lib/banners";
import { seo } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";
import { useText } from "@/lib/site-text";
import { fetchDepartures, fetchGallery, fetchTreks } from "@/lib/live-treks";

import { ArrowRight, Camera as Instagram, Mountain, Star, Users } from "lucide-react";
import { Link } from "@tanstack/react-router";

import trailAsset from "@/assets/rawhikers-trail.png.asset.json";
import logoDark from "@/assets/rawhikers-logo-dark.png.asset.json";
import logoLight from "@/assets/rawhikers-logo-light.png.asset.json";
const inr = (n: number) => new Intl.NumberFormat("en-IN").format(n);

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
loader: async () => {
  const [treks, gallery] = await Promise.all([fetchTreks(), fetchGallery()]);
  const { data: testimonials } = await (supabase as any).from("testimonials").select("author_name, trek_name, quote, rating, avatar_url").eq("is_published", true).order("sort_order");
  return { banners: await fetchBanners(), treks, gallery, upcoming: await fetchDepartures(treks), testimonials: (testimonials ?? []) as { author_name: string; trek_name: string | null; quote: string; rating: number | null; avatar_url: string | null }[] };
},
head: ({ matches }) => seo(matches, { meta: [{ title: "Real Mountains. Real Stories. | RawHikers" }, { name: "description", content: "Explore guided Himalayan treks, small groups and unforgettable trails with RawHikers." }, { property: "og:title", content: "Real Mountains. Real Stories. | RawHikers" }, { property: "og:description", content: "Explore guided Himalayan treks, small groups and unforgettable trails with RawHikers." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: Home,
});

function Home() {
  const tx = useText();

  const t = useText();
  const { treks, upcoming, testimonials, banners } = Route.useLoaderData();
  return <div className="[&_.button]:min-h-11 [&_.button]:!text-sm [&_.pills_button]:min-h-11 [&_.pills_button]:!text-sm [&_.difficulty__chips_button]:min-h-11 [&_.difficulty__chips_button]:!text-sm">
    <HeroSlider banners={banners ?? defaultBanners(tx)}>
      <ul className="hero-trust">
        {([[Mountain, tx("Since 2018"), tx("2,000+ trekkers")], [Users, tx("28K"), tx("Instagram followers")], [Star, tx("4.9/5"), tx("186 reviews")]] as const).map(([Icon, big, small]) => (
          <li key={small}><Icon /><span><b>{big}</b>{small}</span></li>
        ))}
      </ul>
    </HeroSlider>
    <Journey />

    

    <WhySection images={treks.map(t => t.image).filter(Boolean)} />

    <SeasonCards treks={treks} />

    <DifficultyCards treks={treks} />

    <NextDepartures departures={upcoming} />

    <section className="cta"><span>{t("THE MOUNTAINS")}<br />{t("WON'T WAIT.")}</span><div><p>{t("Tell us where you want to go. We’ll help you find the right trail.")}</p><Link className="button button--orange" to="/enquiry">{t("Enquire now")}{" "}<ArrowRight /></Link></div></section>
    <section className="stories-band" id="stories">
      <img src={tx("stories-image") === "stories-image" ? "/images/hero-sunrise.jpg" : tx("stories-image")} alt="" loading="lazy" />
      <div className="stories-head"><span>{t("OUR COMMUNITY")}</span><h2>{t("Stories from the Mountains")}</h2><p>{t("Hear from fellow RawHikers who found more than just treks.")}</p></div>
      {testimonials.length ? <Carousel label="stories">{testimonials.map((story, i) => <ReviewCard key={i} story={story} />)}</Carousel> : <p className="text-center">{t("Stories are coming soon.")}</p>}
    </section>
    <Subscribe />
  </div>;
}
