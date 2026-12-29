import { useEffect, useRef, useState } from "react";

type Story = { author_name: string; trek_name: string | null; quote: string; rating: number | null; avatar_url: string | null };

export function ReviewCard({ story: s }: { story: Story }) {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const text = useRef<HTMLParagraphElement>(null);
  const stars = Math.min(5, Math.max(1, Math.round(s.rating ?? 5)));

  // Offer "Show more" only when the review really is cut off at this screen width.
  useEffect(() => {
    const el = text.current;
    if (!el || open) return;
    const watch = new ResizeObserver(() => setLong(el.scrollHeight > el.clientHeight + 1));
    watch.observe(el);
    return () => watch.disconnect();
  }, [open, s.quote]);

  // Once open, a click anywhere (or Escape) returns the card to its normal size.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const timer = setTimeout(() => document.addEventListener("click", close));
    document.addEventListener("keydown", key);
    return () => { clearTimeout(timer); document.removeEventListener("click", close); document.removeEventListener("keydown", key); };
  }, [open]);

  return (
    <article className={`review-card flex flex-col ${open ? "shadow-lg" : "h-52"}`}>
      <span className="review-quote" aria-hidden="true">“</span>
      <p ref={text} className={`review-text break-words ${open ? "max-h-80 overflow-y-auto" : "line-clamp-3"}`}>{s.quote}</p>
      {(long || open) && <button type="button" aria-expanded={open} className="self-start text-xs font-bold text-[#1F3D2B] underline" onClick={() => setOpen(!open)}>{open ? "Show less" : "Show more"}</button>}
      <footer className="mt-auto flex items-center gap-3 pt-2">
        {s.avatar_url ? <img src={s.avatar_url} alt="" className="size-10 shrink-0 rounded-full object-cover" />
          : <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#CFE8F1] text-sm font-bold text-[#1F3D2B]">{s.author_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}</span>}
        <div className="min-w-0 flex-1"><b className="block truncate text-sm">{s.author_name}</b><span className="block truncate text-xs text-stone-600">{s.trek_name}</span></div>
        <span className="shrink-0 text-[#ff7a1a]" aria-label={`${stars} out of 5 stars`}>{"★".repeat(stars)}</span>
      </footer>
    </article>
  );
}
