// Applies "Website text" overrides to page titles and descriptions.
export function seo<T extends { meta: Record<string, string>[] }>(matches: readonly unknown[], head: T): T {
  const text = ((matches[0] as { loaderData?: unknown } | undefined)?.loaderData ?? {}) as Record<string, string>;
  const swap = (value: string) => text[value] || value;
  return { ...head, meta: head.meta.map((m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, k === "title" || k === "content" ? swap(v) : v]))) };
}
