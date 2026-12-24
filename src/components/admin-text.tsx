import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import heroAsset from "@/assets/rawhikers-hero.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import keys from "@/lib/site-text-keys.json";
import { textQuery } from "@/lib/site-text";
import { Upload } from "./admin-upload";

export function SiteText() {
  const { data } = useQuery(textQuery);
  const client = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => { if (data) setValues(data); }, [data]);
  const set = (key: string, value: string) => setValues((v) => ({ ...v, [key]: value }));
  const save = async () => {
    const { error } = await (supabase as any).from("homepage_sections").upsert({ key: "site_text", content: values, is_published: true }, { onConflict: "key" });
    setStatus(error ? error.message : "Saved");
    if (!error) void client.invalidateQueries({ queryKey: ["site-text"] });
  };
  return (
    <div className="grid max-w-2xl gap-3 text-sm">
      <h1 className="text-2xl">Website text</h1>
      <p>Leave a box empty to keep the current wording.</p>
      <label className="grid gap-1 font-bold">Hero image
        <Upload label="hero image" onError={setStatus} onDone={(url) => set(heroAsset.url, url)} />
        {values[heroAsset.url] && <img src={values[heroAsset.url]} alt="" className="max-h-32 w-fit" />}
      </label>
      <input type="search" aria-label="Search wording" placeholder="Search for the wording you want to change" className="min-h-11 rounded-md border border-stone-400 bg-white px-3" value={search} onChange={(e) => setSearch(e.target.value)} />
      {(keys as string[]).filter((key) => key.toLowerCase().includes(search.toLowerCase())).map((key) => (
        <label key={key} className="grid gap-1">{key}
          <input className="min-h-11 rounded-md border border-stone-300 bg-white px-3" value={values[key] ?? ""} onChange={(e) => set(key, e.target.value)} />
        </label>
      ))}
      <button className="min-h-11 rounded-md bg-[#1F3D2B] font-bold text-white" onClick={() => void save()} disabled={!data}>Save</button>
      <p role="status">{status}</p>
    </div>
  );
}
