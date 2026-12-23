/* Вход через Telegram. Подтверждённому человеку выдаём custom token Firebase с ником и ролью. */
import { createClient } from "npm:@supabase/supabase-js@2";
import { CORS, json } from "../_shared/http.ts";
import { customToken, keyProblem, keyShape, parseServiceAccount } from "../_shared/firebase.ts";
import { cleanNick, newCode, verifyInitData, verifyWidget } from "../_shared/telegram.ts";

const TOKEN = Deno.env.get("BOT_TOKEN") ?? "";
const SA_RAW = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");
const SA = parseServiceAccount(SA_RAW);
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const NICK_RE = /^[a-z][a-z0-9_]{4,31}$/;
const CODE_TTL = 10 * 60_000;

// deno-lint-ignore no-explicit-any
async function tg(method: string, params: Record<string, unknown> = {}): Promise<any> {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return await r.json();
}
const say = (chat: unknown, text: string) => tg("sendMessage", { chat_id: chat, text }).catch(() => {});

async function kvGet(key: string): Promise<string | null> {
  const { data } = await sb.from("tg_kv").select("value").eq("key", key).maybeSingle();
  return data ? data.value : null;
}
async function kvSet(key: string, value: string) {
  await sb.from("tg_kv").upsert({ key, value }, { onConflict: "key" });
}
async function kvJson<T>(key: string, fallback: T): Promise<T> {
  const v = await kvGet(key);
  if (!v) return fallback;
  try { return JSON.parse(v) as T; } catch { return fallback; }
}

/* Роль берём из club_admins. При первом входе ник привязываем к Telegram ID:
   если админ сменит ник и его займёт другой человек, права ему не достанутся. */
async function roleOf(id: string, nick: string): Promise<string> {
  const { data: byId } = await sb.from("club_admins").select("role").eq("telegram_id", id).maybeSingle();
  if (byId) return byId.role;
  if (!nick) return "";
  const { data } = await sb.from("club_admins").update({ telegram_id: id }).eq("nick", nick).is("telegram_id", null).select("role");
  return data?.[0]?.role ?? "";
}
async function tokenFor(id: string, nick: string): Promise<string | null> {
  if (!SA || !/^\d+$/.test(id)) return null;
  try {
    return await customToken(SA, { id, nick, role: await roleOf(id, nick) });
  } catch (e) {
    /* с негодным ключом человек всё равно входит, но без прав в облаке: зависший вход хуже */
    console.error("custom token", e);
    return null;
  }
}
/* рабочий ключ перепроверяем раз в 10 минут, негодный — раз в 15 секунд */
let checked = { at: 0, why: "" };
async function firebaseProblem() {
  if (Date.now() - checked.at > (checked.why ? 15_000 : 600_000)) checked = { why: await keyProblem(SA_RAW), at: Date.now() };
  if (checked.why === "bad_private_key") await kvSet("key_shape", JSON.stringify(keyShape(SA_RAW))); /* видно только в базе */
  return checked.why;
}

/* «Заблокировать» под предупреждением о чужом входе: нажать может только владелец ника */
// deno-lint-ignore no-explicit-any
async function onButton(cb: any) {
  const [kind, rawNick, uid] = String(cb.data).split(":");
  if (kind !== "blk" || !rawNick || !uid) return;
  const nick = cleanNick(rawNick), cbId = String(cb.from?.id ?? "");
  const owner = await kvJson<{ id?: string } | null>(`owner:${nick}`, null) ?? await kvJson<{ id?: string } | null>(`u:${nick}`, null);
  const answer = (text: string) => tg("answerCallbackQuery", { callback_query_id: cb.id, text, show_alert: true }).catch(() => {});
  if (!((!!owner?.id && owner.id === cbId) || cleanNick(cb.from?.username) === nick)) {
    await answer("Это может только владелец аккаунта.");
    return;
  }
  const list = await kvJson<string[]>(`blk:${nick}`, []);
  if (!list.includes(uid)) await kvSet(`blk:${nick}`, JSON.stringify([...list, uid]));
  await answer("🚫 Нарушитель заблокирован — вход закрыт.");
  const cur = String(cb.message?.text || ""), mark = "🚫 Нарушитель заблокирован";
  if (cur && !cur.includes(mark)) {
    await tg("editMessageText", { chat_id: cb.message?.chat?.id, message_id: cb.message?.message_id, text: `${cur}\n\n${mark} — вход закрыт.` }).catch(() => {});
  }
}

/* true — сообщение было про код входа и ответ уже отправлен */
// deno-lint-ignore no-explicit-any
async function onCode(m: any, payload: string): Promise<boolean> {
  const { data } = await sb.from("tg_auth_codes").select("*").eq("code", payload).maybeSingle();
  if (!data) return false;
  if (data.used_at) return true; /* уже принят: второй раз не отвечаем */
  const from = cleanNick(m.from?.username), senderId = String(m.from?.id ?? ""), nick = String(data.nick || "");
  if (senderId && (await kvJson<string[]>(`blk:${nick}`, [])).includes(senderId)) {
    await say(m.chat.id, `🚫 Владелец @${nick} запретил тебе вход.`);
    return true;
  }
  if (from && from === nick) {
    await sb.from("tg_auth_codes").update({
      used_at: new Date().toISOString(),
      from_user: from,
      from_id: senderId,
      from_name: String(m.from?.first_name || ""),
    }).eq("code", payload);
    await kvSet(`owner:${nick}`, JSON.stringify({ id: senderId, chat: String(m.chat.id) }));
    await say(m.chat.id, "✅ Код принят! Возвращайся на сайт — вход откроется сам.");
    return true;
  }
  /* код прислал чужой: отказ и предупреждение владельцу, не чаще раза в 10 минут */
  const last = await kvGet(`notif:${nick}`);
  let notified = false;
  if (!last || Date.now() - new Date(last).getTime() > 10 * 60_000) {
    const owner = await kvJson<{ chat?: string } | null>(`owner:${nick}`, null) ?? await kvJson<{ chat?: string } | null>(`u:${nick}`, null);
    if (owner?.chat) {
      const who = m.from?.username ? "@" + m.from.username : String(m.from?.first_name || "кто-то");
      await tg("sendMessage", {
        chat_id: owner.chat,
        text: `⚠️ Кто-то пытается войти в твой аккаунт @${nick}!\n\nНарушитель: ${who}\nЕсли это не ты — жми кнопку ниже, ему закроют вход навсегда.`,
        reply_markup: { inline_keyboard: [[{ text: "🚫 Заблокировать", callback_data: `blk:${nick}:${senderId}` }]] },
      }).catch(() => {});
      await kvSet(`notif:${nick}`, new Date().toISOString());
      notified = true;
    }
  }
  await say(m.chat.id, `❌ Вход отклонён: код отправил не владелец @${nick}.${notified ? " Владелец уведомлён." : ""}`);
  return true;
}

async function scanUpdates() {
  const offset = parseInt(await kvGet("offset") || "0", 10) || 0;
  const r = await tg("getUpdates", { offset, timeout: 0, allowed_updates: ["message", "callback_query"] });
  if (!r.ok) return false;
  let max = offset;
  for (const u of r.result || []) {
    max = Math.max(max, u.update_id + 1);
    if (u.callback_query?.data) {
      await onButton(u.callback_query);
      continue;
    }
    const m = u.message;
    if (!m?.text) continue;
    /* запоминаем чат, чтобы было куда предупредить владельца ника */
    const name = cleanNick(m.from?.username);
    if (name && m.from?.id) await kvSet(`u:${name}`, JSON.stringify({ id: String(m.from.id), chat: String(m.chat.id) }));
    const t = String(m.text).trim();
    if (!/^\/start\b/.test(t)) continue;
    const payload = (t.split(/\s+/)[1] || "").toUpperCase();
    if (payload && await onCode(m, payload)) continue;
    if (Date.now() / 1000 - (m.date || 0) < 300) await say(m.chat.id, "Код берётся на сайте, в форме входа по нику. Пришли его оттуда — подтвердим аккаунт 😉");
  }
  if (max !== offset) await kvSet("offset", String(max));
  return true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (!TOKEN) return json({ error: "BOT_TOKEN not set" }, 500);
    const url = new URL(req.url);
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const arg = (k: string) => String(body[k] || url.searchParams.get(k) || "");
    const action = arg("action");

    /* firebase:true значит, что сервер готов выдавать токены. getUpdates здесь не трогаем: он теряет чужие входы. */
    if (action === "ping") {
      const why = await firebaseProblem();
      return json({ ok: true, firebase: !why, project: SA?.project_id, why: why || undefined });
    }

    if (action === "verify") {
      const user = body.user || {};
      if (!await verifyWidget(user, TOKEN)) return json({ ok: false });
      return json({ ok: true, user, token: await tokenFor(String(user.id), cleanNick(user.username)) });
    }

    if (action === "webapp") {
      const user = await verifyInitData(String(body.initData || ""), TOKEN);
      if (!user) return json({ ok: false });
      return json({ ok: true, user, token: await tokenFor(String(user.id), cleanNick(user.username)) });
    }

    if (action === "start") {
      const nick = cleanNick(arg("nick"));
      if (!NICK_RE.test(nick)) return json({ error: "bad nick" }, 400);
      await sb.from("tg_auth_codes").delete().lt("created_at", new Date(Date.now() - CODE_TTL).toISOString());
      /* чужие коды на этот ник не удаляем: иначе любой мог бы срывать человеку вход */
      const { count } = await sb.from("tg_auth_codes").select("code", { count: "exact", head: true }).eq("nick", nick);
      if ((count ?? 0) >= 10) return json({ error: "too many codes" }, 429);
      const code = newCode();
      const { error } = await sb.from("tg_auth_codes").insert({ code, nick });
      if (error) throw error;
      return json({ code });
    }

    if (action === "check") {
      const code = arg("code").toUpperCase(), nick = cleanNick(arg("nick"));
      if (!code || !nick) return json({ error: "bad params" }, 400);
      const read = async () => (await sb.from("tg_auth_codes").select("*").eq("code", code).maybeSingle()).data;
      let row = await read();
      if (!row || Date.now() - new Date(row.created_at).getTime() > CODE_TTL) return json({ status: "expired" });
      if (!row.used_at) {
        if (!await scanUpdates()) return json({ status: "pending", tg: "conflict" });
        row = await read();
        if (!row) return json({ status: "expired" });
      }
      if (!row.used_at) return json({ status: "pending" });
      if (row.nick !== nick) return json({ status: "mismatch", from: row.from_user || "" });
      /* код живёт до подтверждения (done) или 10 минут: телефон усыпляет вкладку, пока человек в Telegram,
         и первый ответ может не дойти. Тогда сайт спросит ещё раз. */
      return json({ status: "ok", from: row.from_user, name: row.from_name || nick, id: row.from_id, token: await tokenFor(String(row.from_id), nick) });
    }

    /* сайт получил токен — код больше не нужен */
    if (action === "done") {
      await sb.from("tg_auth_codes").delete().eq("code", arg("code").toUpperCase()).not("used_at", "is", null);
      return json({ ok: true });
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "server error" }, 500);
  }
});
