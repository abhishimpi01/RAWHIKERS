import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { type Banner, defaultBanners, fetchBanners } from "@/lib/banners";
import { useText } from "@/lib/site-text";
import { Upload } from "./admin-upload";

const field = "min-h-11 w-full rounded-md border border-stone-300 bg-white px-3 py-2 font-normal";
const small = "min-h-11 rounded-md border bg-white px-3 disabled:opacity-40";
const fields = [["eyebrow", "Small line above heading"], ["heading", "Heading (Enter starts a new line)"], ["description", "Description"], ["ctaLabel", "Button text"], ["ctaLink", "Button link, for example /treks"]] as const;

export function BannerManager() {
  const tx = useText();
  const saved = useQuery({ queryKey: ["admin-banners"], queryFn: fetchBanners, refetchOnWindowFocus: false });
  const [list, setList] = useState<Banner[] | null>(null);
  const [status, setStatus] = useState("");
  useEffect(() => { if (saved.data !== undefined && !list) setList(saved.data ?? defaultBanners(tx)); }, [saved.data, list, tx]);
  if (!list) return <p>Loading…</p>;
  const change = (next: Banner[]) => { setList(next); setStatus("You have unsaved changes"); };
  const update = (id: string, patch: Partial<Banner>) => { setList((l) => l!.map((b) => (b.id === id ? { ...b, ...patch } : b))); setStatus("You have unsaved changes"); };
  const swap = (i: number, j: number) => { const next = [...list]; [next[i], next[j]] = [next[j]!, next[i]!]; change(next); };
  const save = async () => {
    const bad = list.findIndex((b) => !b.image || !b.heading.trim() || (b.ctaLink && !/^(\/(?!\/)|https:\/\/)/.test(b.ctaLink)));
    if (!list.length || bad >= 0) return setStatus(list.length ? `Banner ${bad + 1} needs an image and a heading, and its link must start with / or https://` : "Keep at least one banner.");
    const { error } = await (supabase as any).from("homepage_sections").upsert({ key: "hero_banners", content: { banners: list }, is_published: true }, { onConflict: "key" });
    setStatus(error ? error.message : "Saved. The homepage is updated.");
  };
  return (
    <div className="grid max-w-3xl gap-4 text-sm">
      <h1 className="text-2xl">Homepage banners</h1>
      {list.map((b, i) => (
        <fieldset key={b.id} className="grid gap-3 rounded-md border bg-white p-4">
          <legend className="px-1 font-bold">Banner {i + 1}</legend>
          {b.image && <img src={b.image} alt="" className="max-h-40 w-full rounded object-cover" />}
          <Upload name="hero" onError={setStatus} onDone={(image) => update(b.id, { image })} />
          {fields.map(([name, label]) => (
            <label key={name} className="grid gap-1 font-bold">{label}
              {name === "heading" || name === "description"
                ? <textarea rows={2} className={field} value={b[name]} onChange={(e) => update(b.id, { [name]: e.target.value })} />
                : <input className={field} value={b[name]} onChange={(e) => update(b.id, { [name]: e.target.value })} />}
            </label>
          ))}
          <div className="flex flex-wrap gap-2">
            <button className={small} disabled={i === 0} onClick={() => swap(i, i - 1)}>Move up</button>
            <button className={small} disabled={i === list.length - 1} onClick={() => swap(i, i + 1)}>Move down</button>
            <button className={`${small} ml-auto text-red-800`} disabled={list.length === 1} onClick={() => change(list.filter((x) => x.id !== b.id))}>Remove</button>
          </div>
        </fieldset>
      ))}
      <button className={small} onClick={() => change([...list, { id: crypto.randomUUID(), image: "", eyebrow: "", heading: "", description: "", ctaLabel: "", ctaLink: "/treks" }])}>+ Add banner</button>
      <div className="sticky bottom-0 flex items-center gap-3 border-t bg-stone-50 py-3">
        <button className="min-h-11 rounded-md bg-[#1F3D2B] px-6 font-bold text-white" onClick={() => void save()}>Save banners</button>
        <p role="status">{status}</p>
      </div>
    </div>
  );
}
