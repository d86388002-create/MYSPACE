/* Действия клуба, которые нельзя доверить браузеру: пуши, итог розыгрыша, адрес для загрузки файла.
   Каждый запрос приходит с ID token Firebase в заголовке Authorization. */
import { createClient } from "npm:@supabase/supabase-js@2";
import { CORS, json } from "../_shared/http.ts";
import { firestore, parseServiceAccount, verifyIdToken } from "../_shared/firebase.ts";
import { decideDraw } from "../_shared/giveaway.ts";

const SA = parseServiceAccount(Deno.env.get("FIREBASE_SERVICE_ACCOUNT"));
const PUSH_WORKER = Deno.env.get("PUSH_WORKER_URL") ?? "https://coruscating-platypus-4bef28.d86388002.workers.dev";
const SITE = Deno.env.get("SITE_URL") ?? "https://d86388002-create.github.io/MYSPACE/";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const ID_RE = /^[A-Za-z0-9_-]{1,120}$/;
const UPLOAD: Record<string, Record<string, string>> = {
  img: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" },
  voice: { "audio/webm": "webm", "audio/mp4": "m4a" },
};

/** true — действие с этим ключом выполняется впервые. */
async function once(key: string) {
  const { error } = await sb.from("tg_kv").insert({ key, value: String(Date.now()) });
  return !error;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  if (!SA) return json({ error: "FIREBASE_SERVICE_ACCOUNT not set" }, 503);
  try {
    const me = await verifyIdToken((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""), SA.project_id);
    if (!me || !me.uid.startsWith("tg_")) return json({ error: "sign in first" }, 401);
    const body = await req.json().catch(() => ({}));
    const id = String(body.id || "");
    const db = firestore(SA);

    if (body.action === "push") {
      if (!ID_RE.test(id)) return json({ error: "bad id" }, 400);
      const msg = await db.get("chat/" + id);
      /* текст берём из базы, а не из запроса: разослать произвольное уведомление нельзя */
      if (!msg || msg.data.uid !== me.uid || Date.now() - Number(msg.data.ts) > 120_000) return json({ error: "no such message" }, 404);
      if (!await once("push:" + id)) return json({ ok: true, sent: 0 });
      await sb.from("tg_kv").delete().like("key", "push:%").lt("value", String(Date.now() - 3600_000));
      const m = msg.data, who = String(m.ai ? "ИИ-помощник" : m.name || "Участник").slice(0, 40);
      const text = m.text ? String(m.text).slice(0, 140) : m.voice ? "🎤 Голосовое сообщение" : m.img ? "📷 Фото" : "Новое сообщение";
      const subs = (await db.list("pushSubs")).filter((s) => s.uid !== me.uid && s.endpoint && s.keys?.p256dh && s.keys?.auth);
      let failed = 0;
      for (let i = 0; i < subs.length; i += 40) {
        const r = await fetch(PUSH_WORKER, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subs: subs.slice(i, i + 40).map((s) => ({ endpoint: s.endpoint, keys: s.keys })),
            title: "MYSPACE",
            body: who + ": " + text,
            url: SITE + "#chat",
          }),
        });
        if (!r.ok) failed++;
      }
      return json({ ok: !failed, sent: subs.length });
    }

    if (body.action === "giveaway-draw") {
      if (!ID_RE.test(id)) return json({ error: "bad id" }, 400);
      for (let i = 0; i < 3; i++) {
        const g = await db.get("giveaways/" + id);
        if (!g) return json({ error: "not found" }, 404);
        if (g.data.status !== "active") return json({ ok: true, winner: g.data.winner ?? null });
        const res = decideDraw(g.data);
        if (!res) return json({ ok: false, error: "too early" }, 409);
        if (await db.patchIf("giveaways/" + id, res, g.updateTime)) return json({ ok: true, winner: res.winner });
      }
      return json({ error: "busy" }, 409);
    }

    if (body.action === "upload-url") {
      const kind = String(body.kind || ""), ext = Object.hasOwn(UPLOAD, kind) ? UPLOAD[kind][String(body.type || "")] : "";
      if (!ext) return json({ error: "bad type" }, 400);
      const path = `${kind}/${me.uid}_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const { data, error } = await sb.storage.from("media").createSignedUploadUrl(path);
      if (error || !data) return json({ error: "storage" }, 502);
      return json({ url: data.signedUrl, publicUrl: sb.storage.from("media").getPublicUrl(path).data.publicUrl });
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "server error" }, 500);
  }
});
