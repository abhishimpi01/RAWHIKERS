import { treks } from "./trek-data";

export function filterTreks(params: URLSearchParams, list = treks) {
  const selected = (key: string) => params.get(key) || "";
  const q = selected("q");
  return list.filter(t => {
    const hay = `${t.name} ${t.location} ${t.region} ${t.state}`.toLowerCase();
    return hay.includes(q.trim().toLowerCase()) && (!selected("month") || t.months.includes(selected("month"))) && (!selected("difficulty") || t.difficulty === selected("difficulty")) && (!selected("season") || t.season === selected("season")) && (!selected("region") || t.state === selected("region")) && (!selected("duration") || t.duration <= Number(selected("duration"))) && (!selected("price") || t.price <= Number(selected("price")));
  }).sort((a, b) => selected("sort") === "low" ? a.price - b.price : selected("sort") === "high" ? b.price - a.price : selected("sort") === "short" ? a.duration - b.duration : 0);
}

export function validateEnquiry(fd: FormData) {
  const next: Record<string, string> = {};
  ["name", "phone", "email", "trek", "month", "participants"].forEach(k => { if (!String(fd.get(k) ?? "").trim()) next[k] = "This field is required"; });
  if (fd.get("phone") && !/^[6-9]\d{9}$/.test(String(fd.get("phone")).replace(/\s/g, ""))) next["phone"] = "Enter a valid 10-digit mobile number";
  if (fd.get("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(fd.get("email")).trim())) next["email"] = "Enter a valid email address";
  const count = Number(fd.get("participants"));
  if (fd.get("participants") && (!Number.isInteger(count) || count < 1)) next["participants"] = "Enter a whole number of at least 1";
  return next;
}

// 5 days is shown as 5D/4N.
export const formatDuration = (days: number, nights?: number | null) => `${days}D/${nights ?? Math.max(days - 1, 0)}N`;
