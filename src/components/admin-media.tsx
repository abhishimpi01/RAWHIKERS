import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Upload } from "./admin-upload";

const db = supabase as any;
type Media = { id: string; url: string; alt_text: string | null; caption: string | null; folder: string | null };
const input = "min-h-11 w-full rounded-md border border-stone-300 bg-white px-3 font-normal";
const clean = (path: string) => path.split("/").map((s) => s.trim()).filter(Boolean).join("/");

export function MediaFolders() {
  const media = useQuery({ queryKey: ["admin-media"], queryFn: async (): Promise<Media[]> => { const { data, error } = await db.from("media_library").select("id, url, alt_text, caption, folder").order("created_at", { ascending: false }); if (error) throw error; return data; } });
  const [path, setPath] = useState("");
  const [selected, setSelected] = useState<Media | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [newName, setNewName] = useState("");
  const [status, setStatus] = useState("");
  if (media.error) return <p role="alert">Couldn’t load media: {media.error.message}</p>;
  if (!media.data) return <p>Loading…</p>;
  const folderOf = (m: Media) => m.folder || "Unfiled";
  const all = [...new Set(media.data.map(folderOf))];
  const children = [...new Set(all.filter((f) => !path || f.startsWith(`${path}/`)).map((f) => f.slice(path ? path.length + 1 : 0).split("/")[0]!).filter((n, _, a) => a.length && n))].sort();
  const files = media.data.filter((m) => folderOf(m) === path);
  const open = (next: string) => { setPath(next); setSelected(null); setStatus(""); };
  const run = async (request: PromiseLike<{ error: { message: string } | null }>, done: string) => {
    const { error } = await request;
    setStatus(error ? error.message : done);
    if (!error) { setSelected(null); void media.refetch(); }
  };
  const parts = path ? path.split("/") : [];
  return (
    <div className="grid max-w-4xl gap-3 text-sm">
      <h1 className="text-2xl">Media</h1>
      <nav aria-label="Folder path" className="flex flex-wrap gap-2"><button className="underline" onClick={() => open("")}>All folders</button>{parts.map((p, i) => <button key={i} className="underline" onClick={() => open(parts.slice(0, i + 1).join("/"))}>/ {p}</button>)}</nav>
      <div className="grid gap-2 sm:grid-cols-3">
        {children.map((name) => { const full = path ? `${path}/${name}` : name; return <button key={name} className="min-h-12 rounded-md border bg-white px-4 text-left hover:bg-[#CFE8F1]" onClick={() => open(full)}>📁 {name} ({media.data.filter((m) => folderOf(m) === full || folderOf(m).startsWith(`${full}/`)).length})</button>; })}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const name = clean(newName); if (name) { open(path ? `${path}/${name}` : name); setNewName(""); } }}>
        <input className={input} aria-label="New folder name" placeholder="New folder name" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button className="min-h-11 shrink-0 rounded-md border bg-white px-4">Open new folder</button>
      </form>
      {path && (
        <>
          <p>Upload into <b>{path}</b>. A new folder is kept once it has an image.</p>
          <Upload key={path} name="photo" onError={setStatus} onDone={(url) => void run(db.from("media_library").insert({ url, folder: path }), "Image added.")} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {files.map((m) => <button key={m.id} className="overflow-hidden rounded-md border bg-white text-left" onClick={() => { setSelected(m); setConfirming(false); }}><img src={m.url} alt={m.alt_text ?? ""} loading="lazy" className="aspect-square w-full object-cover" /><span className="block truncate p-2">{m.caption || m.alt_text || "Untitled image"}</span></button>)}
          </div>
        </>
      )}
      {selected && (
        <form className="grid gap-2 rounded-md border bg-white p-3" onSubmit={(e) => { e.preventDefault(); void run(db.from("media_library").update({ alt_text: selected.alt_text, caption: selected.caption, folder: clean(selected.folder ?? "") || null }).eq("id", selected.id), "Changes saved."); }}>
          {(["caption", "alt_text", "folder"] as const).map((f) => <label key={f} className="grid gap-1 font-bold">{f === "alt_text" ? "Image description" : f === "folder" ? "Folder (change to move)" : "Caption"}<input className={input} list={f === "folder" ? "folders" : undefined} value={selected[f] ?? ""} onChange={(e) => setSelected({ ...selected, [f]: e.target.value })} /></label>)}
          <datalist id="folders">{all.map((f) => <option key={f} value={f} />)}</datalist>
          <div className="flex gap-3"><button className="min-h-11 rounded-md bg-[#1F3D2B] px-4 font-bold text-white">Save</button><button type="button" className="ml-auto text-red-800 underline" onClick={() => confirming ? void run(db.from("media_library").delete().eq("id", selected.id), "Image deleted.") : setConfirming(true)}>{confirming ? "Confirm: also removes it from treks and gallery" : "Delete"}</button></div>
        </form>
      )}
      <p role="status">{status}</p>
    </div>
  );
}
