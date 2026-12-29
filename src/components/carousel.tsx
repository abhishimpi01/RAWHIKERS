import { type ReactNode, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Side arrows overlap the row, so they take no extra space and appear only when there is more to see.
export function Carousel({ children, label }: { children: ReactNode; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [can, setCan] = useState({ back: false, next: false });
  const check = () => { const el = track.current; if (el) setCan({ back: el.scrollLeft > 4, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 }); };
  useEffect(() => {
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [children]);
  const move = (step: number) => { const el = track.current; const card = el?.firstElementChild as HTMLElement | null; if (el && card) el.scrollBy({ left: step * (card.offsetWidth + 16), behavior: "smooth" }); };
  const arrow = "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-stone-200 bg-white text-[#1F3D2B] shadow-md hover:bg-[#CFE8F1]";
  return (
    <div className="relative" role="group" aria-label={label}>
      <div ref={track} onScroll={check} className="carousel-track">{children}</div>
      {can.back && <button type="button" aria-label={`Previous ${label}`} className={`${arrow} -left-3 lg:-left-5`} onClick={() => move(-1)}><ChevronLeft /></button>}
      {can.next && <button type="button" aria-label={`Next ${label}`} className={`${arrow} -right-3 lg:-right-5`} onClick={() => move(1)}><ChevronRight /></button>}
    </div>
  );
}
