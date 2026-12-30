import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { type Chapter, fetchChapters } from "@/lib/chapters";
import { Upload } from "./admin-upload";

const field = "min-h-11 w-full rounded-md border border-stone-300 bg-white px-3 py-2 font-normal";
const fields = [["title", "Roadmap title"], ["note", "Roadmap small line"], ["heading", "Chapter heading"], ["text", "Chapter text"], ["more", "Extra text for Read More (optional)"], ["video", "YouTube video link (optional)"]] as const;

export function ChapterManager() {
  const saved = useQuery({ queryKey: ["admin-chapters"], queryFn: fetchChapters, refetchOnWindowFocus: false });
  const [list, setList] = useState<Chapter[] | null>(null);
  const [status, setStatus] = useState("");
  useEffect(() => { if (saved.data && !list) setList(saved.data); }, [saved.data, list]);
  if (!list) return <p>Loading…</p>;
  const update = (i: number, change: (c: Chapter) => Partial<Chapter>) => { setList((l) => l!.map((c, n) => (n === i ? { ...c, ...change(c) } : c))); setStatus("You have unsaved changes"); };
  const save = async () => {
    if (list.some((c) => !c.title.trim() || !c.heading.trim())) return setStatus("Every chapter needs a roadmap title and a heading.");
    const { error } = await (supabase as any).from("homepage_sections").upsert({ key: "about_chapters", content: { chapters: list }, is_published: true }, { onConflict: "key" });
    setStatus(error ? error.message : "Saved. The About page is updated.");
  };
  return (
    <div className="grid max-w-3xl gap-3 text-sm">
      <h1 className="text-2xl">About chapters</h1>
      {list.map((c, i) => (
        <details key={i} className="rounded-md border bg-white p-3">
          <summary className="min-h-8 cursor-pointer font-bold">{i + 1}. {c.title}</summary>
          <div className="mt-3 grid gap-3">
            {fields.map(([name, label]) => (
              <label key={name} className="grid gap-1 font-bold">{label}
                {name === "text" || name === "more" ? <textarea rows={4} className={field} value={c[name]} onChange={(e) => update(i, () => ({ [name]: e.target.value }))} />
                  : <input className={field} value={c[name]} onChange={(e) => update(i, () => ({ [name]: e.target.value }))} />}
              </label>
            ))}
            <p className="font-bold">Pictures (up to 3, the first is the large one)</p>
            <div className="flex flex-wrap gap-2">
              {c.images.map((src, n) => <button key={src} type="button" className="text-xs underline" onClick={() => update(i, (x) => ({ images: x.images.filter((_, k) => k !== n) }))}><img src={src} alt="" className="h-20 rounded" />Remove</button>)}
            </div>
            {c.images.length < 3 && <Upload name="photo" onError={setStatus} onDone={(url) => update(i, (x) => ({ images: [...x.images, url] }))} />}
          </div>
        </details>
      ))}
      <div className="sticky bottom-0 flex items-center gap-3 border-t bg-stone-50 py-3">
        <button className="min-h-11 rounded-md bg-[#1F3D2B] px-6 font-bold text-white" onClick={() => void save()}>Save chapters</button>
        <p role="status">{status}</p>
      </div>
    </div>
  );
}
