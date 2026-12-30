import { useText } from "@/lib/site-text";

export function PageBanner({ eyebrow, title, accent, text, imageKey }: { eyebrow: string; title: string; accent?: string; text: string; imageKey: string }) {
  const t = useText();
  const photo = t(imageKey);
  return (
    <section className="gal-hero">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" precedence="default" />
      <img src={photo === imageKey ? "/images/hero-sunrise.jpg" : photo} alt="" />
      <div>
        <span>{eyebrow}</span>
        <h1>{title} {accent && <em className="inline-accent">{accent}</em>}</h1>
        <p>{text}</p>
      </div>
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8C180 34 320 18 480 40S800 30 940 46 1120 44 1200 30V60H0Z" /></svg>
    </section>
  );
}
