import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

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
    <article className={`review-card flex flex-col ${open ? "shadow-lg" : "h-60"}`}>
      <header className="flex items-center gap-3">
        {s.avatar_url ? <img src={s.avatar_url} alt="" className="size-10 shrink-0 rounded-full object-cover" />
          : <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#CFE8F1] text-sm font-bold text-[#1F3D2B]">{s.author_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}</span>}
        <div className="min-w-0"><b className="block truncate text-sm">{s.author_name}</b><span className="block truncate text-xs text-stone-500">{s.trek_name}</span></div>
      </header>
      <p ref={text} className={`!my-3 !min-h-0 !text-sm !leading-6 break-words ${open ? "max-h-80 overflow-y-auto" : "line-clamp-4"}`}>{s.quote}</p>
      <div className="mt-auto flex items-center justify-between gap-2">
        <span className="tracking-wide text-[#97501e]" aria-label={`${stars} out of 5 stars`}>{"★".repeat(stars)}</span>
        {(long || open) && <button type="button" aria-expanded={open} className="flex min-h-9 items-center gap-1 text-xs font-bold text-[#1F3D2B]" onClick={() => setOpen(!open)}>{open ? <>Show less <ChevronUp className="size-4" /></> : <>Show more <ChevronDown className="size-4" /></>}</button>}
      </div>
    </article>
  );
}
