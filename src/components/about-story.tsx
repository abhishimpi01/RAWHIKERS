import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Eye, Heart, Home, Leaf, Mountain, Play, Target, Users } from "lucide-react";
import type { Chapter } from "@/lib/chapters";
import { useText } from "@/lib/site-text";

const icons = [Mountain, Heart, Target, Eye, Leaf, Users];
const youtube = (url: string) => /(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/.exec(url)?.[1];

export function AboutStory({ chapters, fallback }: { chapters: Chapter[]; fallback: string[] }) {
  const t = useText();
  const [active, setActive] = useState(0);
  const [more, setMore] = useState(false);
  const [playing, setPlaying] = useState(false);
  const chapter = chapters[active] ?? chapters[0]!;
  const count = chapters.length;
  const go = (i: number) => { setActive((i + count) % count); setMore(false); setPlaying(false); };
  // Until a chapter has its own pictures, trek photos stand in.
  const images = chapter.images.length ? chapter.images : [0, 1, 2].map((n) => fallback[(active + n) % (fallback.length || 1)]).filter((x): x is string => !!x);
  const video = youtube(chapter.video);
  const pad = (n: number) => String(n).padStart(2, "0");
  const image = t("about-hero-image");

  return (
    <div className="story">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" precedence="default" />
      <section className="story-hero">
        <img src={image === "about-hero-image" ? "/images/hero-sunrise.jpg" : image} alt="" />
        <p className="story-script" aria-hidden="true">{t("Explore. Connect. Belong.")}</p>
        <div className="story-intro">
          <nav aria-label="Breadcrumb"><Link to="/" aria-label="Home"><Home className="size-4" /></Link> / {t("About Us")}</nav>
          <span>{t("Our Story")}</span>
          <h1>{t("Every journey has a beginning.")}</h1>
          <h2>{t("Ours began in the mountains.")}</h2>
          <p>{t("RawHikers is more than just a trekking group — it’s a community of dreamers, explorers and nature lovers, bound by a shared passion for the mountains.")}</p>
          <a href="#journey" className="story-button">{t("Explore Our Journey")} <ArrowRight className="size-4" /></a>
        </div>
      </section>

      <div className="story-road" id="journey" role="tablist" aria-label="Our journey">
        {chapters.map((c, i) => {
          const Icon = icons[i % icons.length]!;
          return <button key={i} type="button" role="tab" aria-selected={i === active} onClick={() => go(i)}><span><Icon /></span><b>{c.title}</b><small>{c.note}</small></button>;
        })}
      </div>

      <section className="story-chapter" role="tabpanel" aria-live="polite">
        <div key={`text-${active}`} className="story-text">
          <span>{t("CHAPTER")} {pad(active + 1)}</span>
          <h2>{chapter.heading}</h2>
          <p>{chapter.text}</p>
          {more && <p>{chapter.more}</p>}
          {chapter.more && <button type="button" className="story-outline" aria-expanded={more} onClick={() => setMore(!more)}>{more ? t("Show less") : t("Read More")} <ArrowRight className="size-4" /></button>}
        </div>
        <div key={`pics-${active}`} className="story-pictures">
          {playing && video ? <iframe className="story-main" src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1`} title={chapter.heading} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            : images.map((src, i) => <img key={i} className={i === 0 ? "story-main" : `story-side story-side--${i}`} src={src} alt={`${chapter.title}, picture ${i + 1}`} />).slice(0, 3)}
          {video && !playing && <button type="button" className="story-play" aria-label="Play video" onClick={() => setPlaying(true)}><Play /></button>}
        </div>
        <div className="story-count">
          <p><b>{pad(active + 1)}</b> / {pad(count)}</p>
          <button type="button" aria-label="Previous chapter" onClick={() => go(active - 1)}><ChevronLeft /></button>
          <button type="button" aria-label="Next chapter" onClick={() => go(active + 1)}><ChevronRight /></button>
        </div>
      </section>
    </div>
  );
}
