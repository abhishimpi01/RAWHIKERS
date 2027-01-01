import { HomeSection, homeSections } from "@/components/admin-home";
import { ChapterManager } from "@/components/admin-chapters";
import { MediaFolders } from "@/components/admin-media";
import { type Folder, TrekFolders } from "@/components/admin-treks";
import { SiteText } from "@/components/admin-text";
import { Upload } from "@/components/admin-upload";
import { type FormEvent, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { groups, parseFields } from "@/lib/admin-schema";

export const Route = createFileRoute("/admin")({
  ssr: false, // the session lives in the browser
  head: () => ({ meta: [{ title: "Admin | RawHikers" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

// Table names are dynamic here; access is enforced by row-level security, not by this page.
const db = supabase as unknown as SupabaseClient;
type Row = Record<string, unknown> & { id?: string };
const tables = Object.assign({}, ...Object.values(groups)) as (typeof groups)[string];
const input = "min-h-11 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 disabled:bg-stone-100";
const button = "min-h-11 rounded-md bg-[#1F3D2B] px-4 text-sm font-bold text-white disabled:opacity-50";
const title = (s: string) => s.replace(/_id$/, "").replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
// Enquiries are picked by person, with enough detail to tell similar names apart.
const labelOf = (r: Row) => r["full_name"] ? [r["full_name"], r["phone"], r["reference_no"], String(r["created_at"]).slice(0, 10)].filter(Boolean).join(" · ") : String(r["name"] ?? r["title"] ?? r["reference_no"] ?? r["full_name"] ?? r["author_name"] ?? r["question"] ?? r["text"] ?? r["caption"] ?? r["alt_text"] ?? r["key"] ?? r["email"] ?? r["start_date"] ?? r["note"] ?? r["url"] ?? r.id);

async function load(table: string): Promise<Row[]> {
  const soft = tables[table]?.soft;
  let q = db.from(table).select("*").order("created_at", { ascending: false });
  if (soft) q = q.is("deleted_at", null);
  const { data, error } = await q;
  if (error) throw error;
  return data as Row[];
}

function Admin() {
  const [state, setState] = useState<"loading" | "out" | "denied" | "admin">("loading");
  const [message, setMessage] = useState("");
  useEffect(() => {
    const check = async (signedIn: boolean) => {
      if (!signedIn) return setState("out");
      const { data } = await db.rpc("is_admin");
      setState(data === true ? "admin" : "denied");
    };
    void supabase.auth.getSession().then(({ data }) => check(!!data.session));
    // Deferred: calling Supabase inside this callback can deadlock the auth client.
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setTimeout(() => void check(!!session), 0));
    return () => data.subscription.unsubscribe();
  }, []);

  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
    setMessage(error?.message ?? "");
  };

  if (state === "admin") return <Manager />;
  return (
    <main className="mx-auto grid max-w-sm gap-4 px-5 py-20">
      <h1 className="text-2xl">RawHikers admin</h1>
      {state === "loading" && <p>Checking your sign-in…</p>}
      {state === "denied" && <><p>This account doesn’t have admin access.</p><button className={button} onClick={() => supabase.auth.signOut()}>Sign out</button></>}
      {state === "out" && (
        <form className="grid gap-3" onSubmit={signIn}>
          <input className={input} name="email" type="email" aria-label="Email" placeholder="Email" autoComplete="username" required />
          <input className={input} name="password" type="password" aria-label="Password" placeholder="Password" autoComplete="current-password" required />
          <button className={button}>Sign in</button>
          {message && <p role="alert" className="text-sm text-red-800">{message}</p>}
        </form>
      )}
    </main>
  );
}

function Manager() {
  const [folder, setFolder] = useState<Folder>({ state: "", trek: "" });
  const [table, setTable] = useState("enquiries");
  const [editing, setEditing] = useState<Row | null>(null);
  const [search, setSearch] = useState("");
  const config = tables[table] ?? tables["enquiries"]!;
  const fields = parseFields(config.fields);
  const rows = useQuery({ queryKey: ["admin", table], queryFn: () => load(table) });
  const refs = useQuery({
    queryKey: ["admin-refs", table],
    queryFn: async () => Object.fromEntries(await Promise.all(fields.filter((f) => f.type.startsWith("@")).map(async (f) => [f.name, await load(f.type === "@trekname" ? "treks" : f.type.slice(1))] as const))),
  });
  const refName = (field: string, id: unknown) => { const r = refs.data?.[field]?.find((x) => x.id === id); return r ? labelOf(r) : ""; };
  const describe = (r: Row) => [...fields.filter((f) => f.type.startsWith("@")).map((f) => refName(f.name, r[f.name])), labelOf(r) === r.id ? "" : labelOf(r), r["day_number"] ? `day ${r["day_number"]}` : "", r["status"]].filter(Boolean).join(", ");
  const shown = (rows.data ?? []).filter((r) => [describe(r), ...Object.values(r)].join(" ").toLowerCase().includes(search.toLowerCase()));
  const [notice, setNotice] = useState("");
  const refresh = () => { setNotice("Changes saved."); setEditing(null); void rows.refetch(); };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="flex items-center justify-between border-b bg-white px-5 py-3">
        <strong>RawHikers Admin</strong>
        <div className="flex gap-4 text-sm"><a className="underline" href="/" target="_blank" rel="noreferrer">View website</a><button className="underline" onClick={() => supabase.auth.signOut()}>Sign out</button></div>
      </header>
      <div className="grid md:grid-cols-[15rem_1fr]">
      <nav className="bg-[#1F3D2B] p-4 text-white" aria-label="Content">
        <button aria-current={table === "site_text"} className="mb-3 block min-h-11 w-full rounded px-2 text-left text-sm font-bold aria-[current=true]:bg-white aria-[current=true]:text-[#1F3D2B]" onClick={() => setTable("site_text")}>Website text</button>
        <button aria-current={table === "chapters"} className="mb-3 block min-h-11 w-full rounded px-2 text-left text-sm font-bold aria-[current=true]:bg-white aria-[current=true]:text-[#1F3D2B]" onClick={() => setTable("chapters")}>About chapters</button>
        <details open className="mb-3">
          <summary className="min-h-9 cursor-pointer text-sm font-bold text-[#CFE8F1]">Homepage</summary>
          {[...Object.entries(homeSections).map(([key, s]) => [key, s.label] as const), ["testimonials", "Testimonials"] as const].map(([key, label]) => (
            <button key={key} aria-current={key === table} className="block min-h-9 w-full rounded px-2 text-left text-sm aria-[current=true]:bg-white aria-[current=true]:text-[#1F3D2B]" onClick={() => { setTable(key); setEditing(null); setSearch(""); }}>{label}</button>
          ))}
        </details>
        {Object.entries(groups).map(([group, items]) => (
          <details key={group} open={group === "Inbox" || table in items} className="mb-3">
            <summary className="min-h-9 cursor-pointer text-sm font-bold text-[#CFE8F1]">{group}</summary>
            {Object.entries(items).filter(([key]) => key !== "testimonials").map(([key, t]) => (
              <button key={key} aria-current={key === table} className="block min-h-9 w-full rounded px-2 text-left text-sm aria-[current=true]:bg-white aria-[current=true]:text-[#1F3D2B]" onClick={() => { setTable(key); setEditing(null); setSearch(""); setFolder({ state: "", trek: "" }); }}>{t.label}</button>
            ))}
          </details>
        ))}
      </nav>
      <main className="grid content-start gap-4 p-5">
        {table in homeSections ? <HomeSection key={table} id={table} /> : table === "chapters" ? <ChapterManager /> : table === "media_library" ? <MediaFolders /> : table === "site_text" ? <SiteText /> : table in groups["Treks"]! ? <><h1 className="text-2xl">{config.label}</h1><TrekFolders key={table} table={table} folder={folder} setFolder={setFolder} Editor={Editor} /></> : <>
        <h1 className="text-2xl">{config.label}</h1>
        {notice && !editing && <p role="status" className="rounded-md bg-green-100 px-3 py-2 text-sm text-green-900">{notice}</p>}
        {editing ? (
          <Editor key={`${table}-${editing.id}`} table={table} row={editing} refs={refs.data ?? {}} onDone={refresh} onCancel={() => setEditing(null)} />
        ) : (
          <>
            <div className="flex gap-2">
              <input className={input} type="search" aria-label="Search" placeholder="Search, for example by trek name" value={search} onChange={(e) => setSearch(e.target.value)} />
              {!config.noAdd && <button className={button} disabled={!refs.data} onClick={() => setEditing({})}>Add</button>}
            </div>
            {(rows.error || refs.error) && <p role="alert" className="text-red-800">Couldn’t load: {(rows.error ?? refs.error)?.message}</p>}
            {rows.isPending ? <p>Loading…</p> : shown.length === 0 ? <p>Nothing here yet.</p> : (
              <ul className="divide-y rounded-md border bg-white">
                {shown.map((r) => <li key={r.id}><button className="min-h-11 w-full px-3 py-2 text-left text-sm hover:bg-[#CFE8F1]" onClick={() => setEditing(r)}>{describe(r)}{r["is_published"] === false && " (unpublished)"}</button></li>)}
              </ul>
            )}
          </>
        )}
        </>}
      </main>
      </div>
    </div>
  );
}

function Editor({ table, row, refs, hide = [], onDone, onCancel }: { hide?: string[]; table: string; row: Row; refs: Record<string, Row[]>; onDone: () => void; onCancel: () => void }) {
  const config = tables[table]!;
  const fields = parseFields(config.fields);
  const initial = (name: string, type: string) => {
    const v = row[name];
    if (v == null) return "";
    return type === "json" ? JSON.stringify(v, null, 2) : String(v);
  };
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, initial(f.name, f.type)])));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [find, setFind] = useState("");
  const [added, setAdded] = useState<Row[]>([]);
  // Creates the media entry and selects it, so there is no separate trip to Media.
  const addMedia = async (url: string) => {
    const { data, error: failed } = await db.from("media_library").insert({ url }).select().single();
    if (failed) return setError(failed.message);
    setAdded((a) => [...a, data as Row]);
    setValues((v) => ({ ...v, media_id: (data as Row).id! }));
  };

  // Both writes ask for the row back: RLS can otherwise change nothing without raising an error.
  const run = async (write: () => PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>) => {
    setBusy(true); setError("");
    const result = await write();
    setBusy(false);
    if (result.error) setError(result.error.message);
    else if (!result.data?.length) setError("Nothing changed. Sign in again and retry.");
    else onDone();
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    // A new row starts with the values its folder supplies.
    const payload: Row = row.id ? {} : { ...row };
    try {
      for (const f of fields) {
        const v = values[f.name] ?? "";
        // Send only what changed, so untouched columns keep their values and defaults.
        if (f.readOnly || v === initial(f.name, f.type)) continue;
        payload[f.name] = v === "" ? null : f.type === "num" ? Number(v) : f.type === "bool" ? v === "true" : f.type === "json" ? JSON.parse(v) : v;
      }
    } catch { return setError("One of the JSON fields isn’t valid JSON."); }
    if (row.id && !Object.keys(payload).length) return onCancel();
    if (values["start_date"] && values["end_date"] && values["end_date"] < values["start_date"]) return setError("End date can’t be before the start date.");
    if (values["rating"] && !(Number(values["rating"]) >= 1 && Number(values["rating"]) <= 5)) return setError("Rating must be between 1 and 5 stars.");
    if (values["offer_price"]) {
      if (Number(values["offer_price"]) >= Number(values["starting_price"])) return setError("The offer price must be lower than the starting price.");
      if (!values["offer_starts"] || !values["offer_ends"]) return setError("Give the offer a start date and an end date.");
    }
    if (values["offer_starts"] && values["offer_ends"] && values["offer_ends"] < values["offer_starts"]) return setError("The offer can’t end before it starts.");
    void run(() => row.id ? db.from(table).update(payload).eq("id", row.id).select("id") : db.from(table).insert(payload).select("id"));
  };

  const remove = () => run(() => config.soft
    ? db.from(table).update({ deleted_at: new Date().toISOString() }).eq("id", row.id!).select("id")
    : db.from(table).delete().eq("id", row.id!).select("id"));

  return (
    <form className="grid max-w-2xl gap-3" onSubmit={save}>
      {fields.filter((f) => !hide.includes(f.name)).map((f) => {
        const props = { className: input, value: values[f.name] ?? "", required: f.required, disabled: f.readOnly, onChange: (e: { target: { value: string } }) => setValues({ ...values, [f.name]: e.target.value }) };
        const options = f.type.startsWith("@") ? [...(refs[f.name] ?? []), ...(f.name === "media_id" ? added : [])].map((r) => [f.type === "@trekname" ? labelOf(r) : r.id!, labelOf(r)])
          : f.type === "bool" ? [["true", "Yes"], ["false", "No"]]
          : f.type.includes("|") ? f.type.split("|").map((o) => [o, title(o)]) : null;
        return (
          <label key={f.name} className="grid gap-1 text-sm font-bold">
            {f.name === "duration_nights" ? "Duration nights (blank means days minus one)" : title(f.name)}{f.required && " *"}
            {f.type === "image" && (
              <>
                {values[f.name] && <img src={values[f.name]!.replace(/^branding/, "/media/branding")} alt="" className="max-h-24 w-fit bg-stone-300 p-1" />}
                <Upload name={f.name} onError={setError} onDone={(url) => setValues((v) => ({ ...v, [f.name]: url }))} />
              </>
            )}
            {f.type === "@media_library" && (
              <>
                {values[f.name] && <img src={String([...(refs[f.name] ?? []), ...added].find((r) => r.id === values[f.name])?.["url"] ?? "")} alt="" className="max-h-24 w-fit rounded" />}
                <Upload name="photo" onError={setError} onDone={(url) => void addMedia(url)} />
              </>
            )}
            {f.type === "@enquiries" && <input className={input} type="search" aria-label="Find enquiry" placeholder="Type a name, phone or reference" value={find} onChange={(e) => setFind(e.target.value)} />}
            {options ? <select {...props}><option value="">{f.required ? "Choose one" : "Not set"}</option>{[...options, ...(f.type === "@trekname" && values[f.name] && !options.some(([v]) => v === values[f.name]) ? [[values[f.name]!, values[f.name]!]] : [])].filter(([v, l]) => f.type !== "@enquiries" || v === values[f.name] || String(l).toLowerCase().includes(find.toLowerCase())).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              : f.type === "long" || f.type === "json" ? <textarea {...props} rows={f.type === "json" ? 8 : 4} />
              : <input {...props} type={f.type === "num" ? "number" : f.type === "date" ? "date" : "text"} step="any" min={f.name === "rating" ? 1 : ["latitude", "longitude"].includes(f.name) ? undefined : 0} max={f.name === "rating" ? 5 : undefined} pattern={f.name === "slug" ? "[a-z0-9]+(-[a-z0-9]+)*" : undefined} title={f.name === "slug" ? "Lowercase letters, numbers and hyphens" : undefined} />
              }
              {f.name === "slug" && <span className="text-xs font-normal text-stone-600">Lowercase letters, numbers and hyphens, for example kedarkantha-trek.</span>}
          </label>
        );
      })}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button className={button} disabled={busy}>Save</button>
        <button type="button" className="min-h-11 px-3 text-sm underline" onClick={onCancel}>Cancel</button>
        {row.id && !config.fixed && <button type="button" disabled={busy} className="ml-auto min-h-11 px-3 text-sm text-red-800 underline" onClick={() => confirming ? void remove() : setConfirming(true)}>{confirming ? "Confirm delete" : "Delete"}</button>}
      </div>
    </form>
  );
}
