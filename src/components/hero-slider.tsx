import { type ReactNode, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Banner } from "@/lib/banners";

export function HeroSlider({ banners, tagline, children }: { banners: Banner[]; tagline: string; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [touch, setTouch] = useState(0);
  const count = banners.length;
  const current = Math.min(index, count - 1);
  const move = (step: number) => setIndex((current + step + count) % count);
  return (
    <section className="hero !block !h-auto !min-h-0 !p-0 !overflow-visible relative z-30" aria-roledescription="carousel" aria-label="Featured banners">
      <div className="overflow-hidden" onTouchStart={(e) => setTouch(e.touches[0]!.clientX)} onTouchEnd={(e) => { const d = e.changedTouches[0]!.clientX - touch; if (count > 1 && Math.abs(d) > 50) move(d < 0 ? 1 : -1); }}>
        <div className="flex transition-transform duration-700 ease-in-out motion-reduce:transition-none" style={{ transform: `translateX(-${current * 100}%)` }}>
          {banners.map((b, i) => (
            <div key={b.id} inert={i !== current} className="hero-slide relative min-w-0 shrink-0 basis-full">
              <img className="!absolute inset-0 size-full object-cover" src={b.image} alt="" fetchPriority={i === 0 ? "high" : "low"} />
              <div className="hero-shade" />
              <div className="hero__content !relative !inset-auto z-10 max-w-4xl">
                {b.eyebrow && <span className="eyebrow eyebrow--light !text-sm !tracking-[.12em]">{b.eyebrow}</span>}
                <h1 className="hero-title">{b.heading.split("\n").map((line, n) => <span key={n}>{n === 1 && line.includes(" ") ? <>{line.slice(0, line.indexOf(" "))} <em>{line.slice(line.indexOf(" ") + 1)}</em></> : line}</span>)}</h1>
                {b.description && <p className="!text-base !text-white sm:!text-lg">{b.description}</p>}
                {b.ctaLabel && b.ctaLink && <div className="hero__buttons"><a className="hero-cta" href={b.ctaLink}>{b.ctaLabel} <ArrowRight /></a></div>}
              </div>
            </div>
          ))}
        </div>
      </div>
      {count > 1 && [-1, 1].map((step) => (
        <button key={step} aria-label={step < 0 ? "Previous banner" : "Next banner"} onClick={() => move(step)} className={`absolute bottom-24 z-20 grid size-11 place-items-center rounded-full bg-white/90 text-[#1F3D2B] shadow sm:bottom-28 ${step < 0 ? "right-20" : "right-5"}`}>{step < 0 ? <ArrowLeft /> : <ArrowRight />}</button>
      ))}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" precedence="default" />
      <p className="hero-script" aria-hidden="true">{tagline}</p>
      {children}
      <svg className="hero-edge" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 60 18 110 14 190 30 260 27 340 42 420 38 500 50 590 44 690 54 780 46 860 52 950 40 1030 44 1100 30 1160 32 1200 22V60H0Z" /></svg>
    </section>
  );
}
