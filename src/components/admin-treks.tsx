import { type ReactNode, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { groups } from "@/lib/admin-schema";

const db = supabase as any;
type Row = Record<string, any>;
export type Folder = { state: string; trek: string };
type Editor = (props: { table: string; row: Row; refs: Record<string, Row[]>; hide: string[]; onDone: () => void; onCancel: () => void }) => ReactNode;

const card = "rounded-md border bg-white p-3";
const tile = "min-h-12 rounded-md border bg-white px-4 text-left text-sm hover:bg-[#CFE8F1]";
const links: Record<string, { ref: string; column: string }> = { trek_months: { ref: "months", column: "month_id" }, trek_seasons: { ref: "seasons", column: "season_id" } };

async function all(table: string, order = "created_at", filter?: (q: any) => any): Promise<Row[]> {
  const query = db.from(table).select("*").order(order);
  const { data, error } = await (filter ? filter(query) : query);
  if (error) throw error;
  return data;
}

// State folder, then trek folder, then everything for that trek on one page.
export function TrekFolders({ table, folder, setFolder, Editor }: { table: string; folder: Folder; setFolder: (f: Folder) => void; Editor: Editor }) {
  const config = groups["Treks"]![table]!;
  const [round, setRound] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const base = useQuery({
    queryKey: ["folders"],
    queryFn: async () => {
      const [states, regions, difficulty, categories, treks, media] = await Promise.all([all("states", "sort_order"), all("regions"), all("difficulty_levels", "sort_order"), all("trek_categories"), all("treks", "name", (q) => q.is("deleted_at", null)), all("media_library")]);
      return { states, treks, refs: { state_id: states, region_id: regions, difficulty_id: difficulty, category_id: categories, media_id: media } as Record<string, Row[]> };
    },
  });
  const isTreks = table === "treks";
  const link = links[table];
  const trek = base.data?.treks.find((t) => t["id"] === folder.trek);
  const state = base.data?.states.find((s) => s["id"] === folder.state);
  const order = table === "trek_itineraries" ? "day_number" : table === "trek_departures" ? "start_date" : "created_at";
  const rows = useQuery({ queryKey: ["trek-rows", table, folder.trek], enabled: !isTreks && !!folder.trek, queryFn: () => all(table, order, (q) => q.eq("trek_id", folder.trek)) });
  const options = useQuery({ queryKey: ["options", link?.ref], enabled: !!link, queryFn: () => all(link!.ref, link!.ref === "months" ? "month_number" : "sort_order") });

  const refresh = () => { setNotice("Changes saved."); setRound((n) => n + 1); void base.refetch(); if (folder.trek) void rows.refetch(); };
  const toggle = async (id: string, existing?: Row) => {
    const result = existing ? await db.from(table).delete().eq("id", existing["id"]) : await db.from(table).insert({ trek_id: folder.trek, [link!.column]: id });
    setError(result.error?.message ?? "");
    void rows.refetch();
  };
  const form = (row: Row, key: string) => (
    <Editor key={`${key}-${row["updated_at"] ?? ""}-${round}`} table={table} row={row} refs={base.data!.refs} hide={isTreks ? ["state_id"] : ["trek_id"]} onDone={refresh} onCancel={() => setRound((n) => n + 1)} />
  );
  const panel = (key: string, heading: string, row: Row, open = false) => (
    <details key={key} className={card} open={open}>
      <summary className="min-h-8 cursor-pointer text-sm font-bold">{heading}</summary>
      <div className="mt-3">{form(row, key)}</div>
    </details>
  );
  const heading = (r: Row, i: number) =>
    table === "trek_itineraries" ? `Day ${r["day_number"]}: ${r["title"]}`
      : table === "trek_departures" ? `${r["start_date"]} to ${r["end_date"]}${r["is_published"] ? "" : " (unpublished)"}`
      : r["question"] ?? r["text"] ?? `Image ${i + 1}`;

  if (base.error) return <p role="alert">Couldn’t load: {base.error.message}</p>;
  if (!base.data) return <p>Loading…</p>;
  const inState = base.data.treks.filter((t) => t["state_id"] === folder.state);
  const nextDay = Math.max(0, ...(rows.data ?? []).map((r) => r["day_number"] ?? 0)) + 1;

  return (
    <div className="grid max-w-3xl gap-3">
      {notice && <p role="status" className="rounded-md bg-green-100 px-3 py-2 text-sm text-green-900">{notice}</p>}
      <nav className="flex flex-wrap gap-2 text-sm" aria-label="Folder path">
        <button className="underline" onClick={() => setFolder({ state: "", trek: "" })}>All states</button>
        {state && <button className="underline" onClick={() => setFolder({ state: folder.state, trek: "" })}>/ {state["name"]}</button>}
        {trek && !isTreks && <strong>/ {trek["name"]}</strong>}
      </nav>
      {!state && (
        <div className="grid gap-2 sm:grid-cols-2">
          {base.data.states.map((s) => <button key={s["id"]} className={tile} onClick={() => setFolder({ state: s["id"], trek: "" })}>{s["name"]} ({base.data.treks.filter((t) => t["state_id"] === s["id"]).length})</button>)}
        </div>
      )}
      {state && isTreks && (
        <>
          {inState.map((t) => panel(t["id"], `${t["name"]} (${t["status"]})`, t))}
          {panel("new", `+ Add a trek in ${state["name"]}`, { state_id: folder.state })}
        </>
      )}
      {state && !isTreks && !trek && (
        <div className="grid gap-2 sm:grid-cols-2">
          {inState.map((t) => <button key={t["id"]} className={tile} onClick={() => setFolder({ ...folder, trek: t["id"] })}>{t["name"]}</button>)}
          {inState.length === 0 && <p>No treks in this state yet. Add one under Treks first.</p>}
        </div>
      )}
      {state && !isTreks && trek && (
        <>
          <h2 className="text-lg">{config.label} for {trek["name"]}</h2>
          {rows.error && <p role="alert">Couldn’t load: {rows.error.message}</p>}
          {!rows.data ? <p>Loading…</p> : link ? (
            <div className={`${card} flex flex-wrap gap-4`}>
              {options.data?.map((o) => {
                const existing = rows.data.find((r) => r[link.column] === o["id"]);
                return <label key={o["id"]} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={!!existing} onChange={() => void toggle(o["id"], existing)} />{o["name"]}</label>;
              })}
            </div>
          ) : (
            <>
              {rows.data.map((r, i) => panel(r["id"], heading(r, i), r, table === "trek_itineraries"))}
              {panel(`new-${rows.data.length}`, table === "trek_itineraries" ? `+ Add day ${nextDay}` : "+ Add new", { trek_id: folder.trek, ...(table === "trek_itineraries" && { day_number: nextDay }) }, rows.data.length === 0)}
            </>
          )}
          {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        </>
      )}
    </div>
  );
}
