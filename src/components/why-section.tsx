import { Link } from "@tanstack/react-router";
import { ArrowRight, Camera, MapPin, Mountain, ShieldCheck, Trees, Users } from "lucide-react";
import { useText } from "@/lib/site-text";

// Each picture can be replaced in /admin → Website text → Home.
export function WhySection({ images }: { images: string[] }) {
  const t = useText();
  const cards = [
    [t("Real Adventures"), t("Authentic trails and nature without the gloss."), Mountain],
    [t("Real Connections"), t("Small groups, shared miles and lifelong friendships."), Users],
    [t("Beyond Comfort Zones"), t("Challenge yourself and meet your stronger side."), ShieldCheck],
    [t("Nature First"), t("Respect for mountains, communities and every trail."), Trees],
    [t("Stories That Stay"), t("Moments you will carry long after the descent."), Camera],
  ] as const;
  const picture = (i: number) => t(`why-image-${i + 1}`) !== `why-image-${i + 1}` ? t(`why-image-${i + 1}`) : images[i % (images.length || 1)];
  const side = t("why-image-side");
  return (
    <section className="section why why2">
      <img className="why2-side" src={side === "why-image-side" ? images[0] : side} alt="" loading="lazy" />
      <div className="why2-head">
        <span>{t("OUR WAY OF THE WILD")}</span>
        <h2>{t("WHY RAWHIKERS?")}</h2>
        <p>{t("We design journeys that feel personal, grounded and genuinely wild.")}</p>
      </div>
      <div className="why2-grid">
        {cards.map(([title, copy, Icon], i) => (
          <Link key={title} to="/about" className="why2-card">
            <img src={picture(i)} alt="" loading="lazy" />
            <span className="why2-body">
              <span className="why2-icon"><Icon /></span>
              <b>{title}</b>
              <span>{copy}</span>
              <i aria-hidden="true"><ArrowRight /></i>
            </span>
          </Link>
        ))}
      </div>
      <div className="why2-trail" aria-hidden="true"><MapPin /></div>
    </section>
  );
}
