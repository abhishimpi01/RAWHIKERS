import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useText } from "@/lib/site-text";

export function Journey() {
  const t = useText();
  const steps = [
    [t("Our Story"), t("Where it all began")], [t("Passion for Mountains"), t("More than just trekking")], [t("Our Mission"), t("Why we do this")],
    [t("Vision & Philosophy"), t("What we believe")], [t("What We Stand For"), t("Our values")], [t("Meet the Founders"), t("The people behind")],
  ];
  // Pictures can be replaced in /admin → Website text → Home.
  const picture = (n: number) => (t(`journey-image-${n}`) === `journey-image-${n}` ? `/images/journey-${n}.jpg` : t(`journey-image-${n}`));
  return (
    <section className="journey">
      <div className="journey-intro">
        <span>{t("OUR JOURNEY")}</span>
        <h2>{t("Discover the RawHikers story.")}</h2>
        <p>{t("A journey of mountains, people and a shared passion for exploring more — together.")}</p>
        <Link to="/about">{t("Start Exploring")} <ArrowRight className="size-4" /></Link>
      </div>
      <ol className="journey-steps">
        {steps.map(([title, note], i) => (
          <li key={title}><Link to="/about"><img src={picture(i + 1)} alt="" /><b>0{i + 1}</b><strong>{title}</strong><small>{note}</small></Link></li>
        ))}
      </ol>
    </section>
  );
}
