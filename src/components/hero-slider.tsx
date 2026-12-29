import { type ReactNode, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Banner } from "@/lib/banners";

export function HeroSlider({ banners, children }: { banners: Banner[]; children: ReactNode }) {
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
            <div key={b.id} inert={i !== current} className="relative flex min-w-0 shrink-0 basis-full items-center px-5 pb-32 pt-14 sm:px-[7vw] sm:pb-40 sm:pt-24">
              <img className="!absolute inset-0 size-full object-cover" src={b.image} alt="" fetchPriority={i === 0 ? "high" : "low"} />
              <div className="hero__shade" />
              <div className="hero__content !relative !inset-auto z-10 max-w-4xl">
                {b.eyebrow && <span className="eyebrow eyebrow--light !text-sm !tracking-[.12em]">{b.eyebrow}</span>}
                <h1 className="whitespace-pre-line !text-[clamp(2.5rem,6.6vw,6rem)] !font-extrabold !leading-[1.04]">{b.heading}</h1>
                {b.description && <p className="!text-base !text-white sm:!text-lg">{b.description}</p>}
                {b.ctaLabel && b.ctaLink && <div className="hero__buttons"><a className="button button--dark" href={b.ctaLink}>{b.ctaLabel} <ArrowRight /></a></div>}
              </div>
            </div>
          ))}
        </div>
      </div>
      {count > 1 && [-1, 1].map((step) => (
        <button key={step} aria-label={step < 0 ? "Previous banner" : "Next banner"} onClick={() => move(step)} className={`absolute bottom-28 z-20 grid size-11 place-items-center rounded-full bg-white/90 text-[#1F3D2B] shadow sm:bottom-32 ${step < 0 ? "right-20" : "right-5"}`}>{step < 0 ? <ArrowLeft /> : <ArrowRight />}</button>
      ))}
      {children}
    </section>
  );
}
