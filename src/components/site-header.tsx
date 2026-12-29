import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ChevronDown, Mountain, Search } from "lucide-react";
import { useSuggestions } from "@/components/search-suggest";
import { useText } from "@/lib/site-text";

const item = "flex min-h-11 items-center gap-1 text-sm font-semibold hover:text-[var(--orange)]";

export function HeaderNav() {
  const t = useText();
  const path = useLocation().pathname;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <nav className="head-nav" aria-label="Main">
      <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
        <button type="button" className={item} aria-expanded={open} onClick={() => setOpen(true)}>{t("Treks")} <ChevronDown className="size-4" /></button>
        {open && (
          <div className="absolute left-1/2 top-full z-50 w-52 -translate-x-1/2 rounded-md bg-white p-2 text-[#1F3D2B] shadow-xl">
            <Link to="/treks" className={`${item} gap-3 px-3`}><Mountain className="size-5" />{t("Explore Treks")}</Link>
            <Link to="/upcoming" className={`${item} gap-3 border-t px-3`}><CalendarDays className="size-5" />{t("Upcoming Treks")}</Link>
          </div>
        )}
      </div>
      <Link to="/about" className={item}>{t("About Us")}</Link>
      <Link to="/gallery" className={item}>{t("Gallery")}</Link>
      <Link to="/contact" className={item}>{t("Contact Us")}</Link>
    </nav>
  );
}

export function HeaderActions() {
  const t = useText();
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const navigate = useNavigate();
  const path = useLocation().pathname;
  const suggest = useSuggestions(term);
  useEffect(() => { setOpen(false); setTerm(""); }, [path]);
  return (
    <div className="head-actions">
      <button type="button" className="grid size-11 place-items-center" aria-label="Search treks" aria-expanded={open} onClick={() => setOpen(!open)}><Search /></button>
      <Link to="/enquiry" className="head-cta">{t("Enquiry Now")} <ArrowRight className="size-4" /></Link>
      {open && (
        <form className="head-search" onSubmit={(e) => { e.preventDefault(); setOpen(false); void navigate({ to: "/treks", search: term ? { q: term } : {} }); }}>
          <input {...suggest.inputProps} autoFocus aria-label="Search trek, state or region" placeholder={t("Search treks or regions")} value={term} onChange={(e) => { setTerm(e.target.value); suggest.reset(); }} />
          {suggest.list}
        </form>
      )}
    </div>
  );
}
