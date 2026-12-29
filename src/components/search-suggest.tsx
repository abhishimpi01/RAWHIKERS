import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { MapPin, Mountain } from "lucide-react";
import { fetchTreks } from "@/lib/live-treks";

export function useSuggestions(term: string) {
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const q = term.trim().toLowerCase();
  const treks = useQuery({ queryKey: ["live-treks"], queryFn: fetchTreks, enabled: !!q });
  const places = [...new Set((treks.data ?? []).flatMap((t) => [t.state, t.region]))].filter((p) => p.toLowerCase().includes(q));
  const items = !q ? [] : [
    ...(treks.data ?? []).filter((t) => `${t.name} ${t.location}`.toLowerCase().includes(q)).slice(0, 6).map((t) => ({ label: t.name, note: t.location, trek: t.slug })),
    ...places.slice(0, 3).map((p) => ({ label: p, note: "Region", trek: "" })),
  ];
  const go = (i: number) => {
    const item = items[i]!;
    setOpen(false);
    void navigate(item.trek ? { to: "/treks/$slug", params: { slug: item.trek } } : { to: "/treks", search: { q: item.label } });
  };
  const inputProps = {
    role: "combobox", "aria-expanded": open && !!q, "aria-controls": "search-suggestions", autoComplete: "off",
    onFocus: () => setOpen(true),
    onBlur: () => setOpen(false),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); setActive((a) => (items.length ? (a + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length : -1)); }
      else if (e.key === "Enter" && open && items[active]) { e.preventDefault(); go(active); }
    },
  };
  const reset = () => { setActive(-1); setOpen(true); };
  const list = open && q ? (
    <ul id="search-suggestions" role="listbox" className="absolute inset-x-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-md border bg-white py-1 text-left text-stone-900 shadow-xl">
      {items.map((item, i) => (
        <li key={item.label + item.note} role="option" aria-selected={i === active}>
          {/* mousedown fires before the input loses focus */}
          <div className={`cursor-pointer !flex !flex-row !justify-start !items-center min-h-11 w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-[#CFE8F1] ${i === active ? "bg-[#CFE8F1]" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={() => go(i)}>
            {item.trek ? <Mountain className="size-4 shrink-0" /> : <MapPin className="size-4 shrink-0" />}<span><b className="block">{item.label}</b><span className="text-xs text-stone-600">{item.note}</span></span>
          </div>
        </li>
      ))}
      {!items.length && <li className="px-4 py-3 text-sm">{treks.isPending ? "Searching…" : treks.isError ? "Suggestions are unavailable. Press Enter to search." : "No matching treks or regions."}</li>}
    </ul>
  ) : null;
  return { inputProps, list, reset };
}
