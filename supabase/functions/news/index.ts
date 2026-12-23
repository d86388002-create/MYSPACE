/* Новости из RSS для раздела «Новости». Ответ кэшируется на 30 минут в tg_kv. */
import { XMLParser } from "npm:fast-xml-parser@4";
import { createClient } from "npm:@supabase/supabase-js@2";
import { CORS, json } from "../_shared/http.ts";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const parser = new XMLParser({ ignoreAttributes: true, trimValues: true });
const FEEDS = [
  { s: "Интерфакс", u: "https://interfax.ru/rss.asp" },
  { s: "Ведомости", u: "https://www.vedomosti.ru/rss/news" },
  { s: "Хабр", u: "https://habr.com/ru/rss/all/?fl=ru" },
];
const TTL = 30 * 60_000;
const LIMIT = 12;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
type Item = { t: string; l: string; d: number; s: string; x: string };

// deno-lint-ignore no-explicit-any
const asArray = (v: unknown): any[] => v == null ? [] : Array.isArray(v) ? v : [v];

async function feedItems(f: { s: string; u: string }): Promise<Item[]> {
  try {
    const r = await fetch(f.u, {
      signal: AbortSignal.timeout(10_000),
      headers: { "User-Agent": UA, Accept: "application/rss+xml,application/xml,text/xml,*/*" },
    });
    if (!r.ok) throw new Error("http " + r.status);
    const doc = parser.parse(await r.text());
    const channel = doc?.rss?.channel ?? doc?.feed;
    return asArray(channel?.item ?? channel?.entry).slice(0, 8).map((it): Item => ({
      t: String(it?.title ?? "").trim(),
      l: String(it?.link ?? "").trim(),
      d: Date.parse(it?.pubDate ?? it?.updated ?? it?.published ?? "") || Date.now(),
      s: f.s,
      x: String(it?.description ?? it?.summary ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220),
    })).filter((i) => i.t && /^https?:\/\//i.test(i.l));
  } catch (e) {
    console.error(f.s, e);
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    let cached: { ts: number; items: Item[] } | null = null;
    try {
      const { data } = await sb.from("tg_kv").select("value").eq("key", "news_cache").maybeSingle();
      if (data?.value) cached = JSON.parse(data.value);
    } catch { /* нет кэша — грузим */ }
    if (cached?.items?.length && Date.now() - cached.ts < TTL) return json({ items: cached.items, ts: cached.ts });

    const seen = new Set<string>();
    const items = (await Promise.all(FEEDS.map(feedItems))).flat()
      .sort((a, b) => b.d - a.d)
      .filter((i) => !seen.has(i.l) && !!seen.add(i.l))
      .slice(0, LIMIT);
    if (!items.length) return json({ items: cached?.items ?? [], ts: cached?.ts ?? Date.now(), stale: true });
    const ts = Date.now();
    await sb.from("tg_kv").upsert({ key: "news_cache", value: JSON.stringify({ ts, items }) }, { onConflict: "key" });
    return json({ items, ts });
  } catch (e) {
    console.error(e);
    return json({ error: "server error" }, 500);
  }
});
