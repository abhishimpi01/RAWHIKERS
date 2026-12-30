import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import pages from "@/lib/site-text-keys.json";
import { textQuery } from "@/lib/site-text";
import { Upload } from "./admin-upload";

const field = "min-h-11 w-full rounded-md border border-stone-300 bg-white px-3 py-2";

export function SiteText() {
  const { data } = useQuery(textQuery);
  const client = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({});
  const [open, setOpen] = useState("Home");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => { if (data) setValues(data); }, [data]);
  const set = (key: string, value: string) => { setValues((v) => ({ ...v, [key]: value })); setStatus("You have unsaved changes"); };
  const save = async () => {
    const { error } = await (supabase as any).from("homepage_sections").upsert({ key: "site_text", content: values, is_published: true }, { onConflict: "key" });
    setStatus(error ? error.message : "Saved");
    if (!error) void client.invalidateQueries({ queryKey: ["site-text"] });
  };
  const term = search.trim().toLowerCase();
  const matches = (key: string) => key.toLowerCase().includes(term) || (values[key] ?? "").toLowerCase().includes(term);
  // A search looks through every page; otherwise only the open folder shows.
  const shown = pages
    .filter((p) => term || p.page === open)
    .map((p) => ({ ...p, sections: p.sections.map((s) => ({ ...s, keys: term ? s.keys.filter(matches) : s.keys })).filter((s) => s.keys.length) }))
    .filter((p) => p.sections.length);

  return (
    <div className="grid max-w-3xl gap-4 text-sm">
      <h1 className="text-2xl">Website text</h1>
      <p>Choose a page, open a section and type the new wording. An empty box keeps the current wording.</p>
      <input type="search" aria-label="Search all pages" placeholder="Search all pages" className={field} value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button key={p.page} aria-pressed={!term && p.page === open} className="min-h-11 rounded-md border border-[#1F3D2B] bg-white px-3 text-[#1F3D2B] aria-pressed:bg-[#1F3D2B] aria-pressed:text-white" onClick={() => { setOpen(p.page); setSearch(""); }}>📁 {p.page}</button>
        ))}
      </div>
      {shown.length === 0 && <p>No wording matches that search.</p>}
      {shown.map((p) => (
        <section key={p.page} className="grid gap-2">
          <h2 className="flex justify-between text-lg">{p.page}<a className="text-sm underline" href={p.path} target="_blank" rel="noreferrer">View page</a></h2>
          {p.page === "About" && !term && (
            <label className="grid gap-1 rounded-md border bg-white p-3 font-bold">Page hero image
              <Upload name="hero" onError={setStatus} onDone={(url) => set(heroAsset.url, url)} />
              {values[heroAsset.url] && <img src={values[heroAsset.url]} alt="" className="max-h-32 w-fit" />}
            </label>
          )}
          {p.page === "Home" && !term && (
            <details className="rounded-md border bg-white p-3">
              <summary className="min-h-8 cursor-pointer font-bold">Why RawHikers and Our Journey pictures</summary>
              <div className="mt-3 grid gap-4">
                {["difficulty-image-bg", "difficulty-image-1", "difficulty-image-2", "difficulty-image-3", "treks-hero-image", "upcoming-hero-image", "contact-hero-image", "enquiry-hero-image", "gallery-hero-image", "about-hero-image", "stories-image", "why-image-side", ...[1, 2, 3, 4, 5].map((n) => `why-image-${n}`), ...[1, 2, 3, 4, 5, 6].map((n) => `journey-image-${n}`)].map((n) => (
                  <div key={n} className="grid gap-1">
                    <b>{n.replace("difficulty-image-bg", "Difficulty background").replace("difficulty-image-", "Difficulty card ").replace("treks-hero-image", "Explore page photo").replace("upcoming-hero-image", "Upcoming page photo").replace("contact-hero-image", "Contact page photo").replace("enquiry-hero-image", "Enquiry page photo").replace("gallery-hero-image", "Gallery page photo").replace("about-hero-image", "About page photo").replace("stories-image", "Testimonials background").replace("why-image-", "Why card ").replace("journey-image-", "Journey step ")}</b>
                    {values[n] && <img src={values[n]} alt="" className="max-h-24 w-fit rounded" />}
                    <Upload name="avatar" onError={setStatus} onDone={(url) => set(n, url)} />
                  </div>
                ))}
              </div>
            </details>
          )}
          {p.sections.map((s) => (
            <details key={`${s.name}-${!!term}`} open={!!term} className="rounded-md border bg-white p-3">
              <summary className="min-h-8 cursor-pointer font-bold">{s.name} ({s.keys.length})</summary>
              <div className="mt-3 grid gap-3">
                {s.keys.map((key) => (
                  <label key={key} className="grid gap-1">
                    <span className="text-stone-600">Current: {key}</span>
                    {key.length > 70
                      ? <textarea rows={3} className={field} value={values[key] ?? ""} onChange={(e) => set(key, e.target.value)} />
                      : <input className={field} value={values[key] ?? ""} onChange={(e) => set(key, e.target.value)} />}
                  </label>
                ))}
              </div>
            </details>
          ))}
        </section>
      ))}
      <div className="sticky bottom-0 flex items-center gap-3 border-t bg-stone-50 py-3">
        <button className="min-h-11 rounded-md bg-[#1F3D2B] px-6 font-bold text-white disabled:opacity-50" onClick={() => void save()} disabled={!data}>Save</button>
        <p role="status">{status}</p>
      </div>
    </div>
  );
}
