/* Cloudflare Worker: пересылает письма с сайта владельцу в Telegram (POST /letter).
 * Сейчас не подключён: пока CONFIG.authUrl в js/config.js пуст, письма и жалобы ждут в админ-панели.
 * Развёртывание — в worker/README.md. */

const TYPES = {
  complaint: "🚩 ЖАЛОБА",
  thanks: "💜 БЛАГОДАРНОСТЬ",
  idea: "💡 ИДЕЯ",
  wish: "🌠 ЖЕЛАНИЕ",
};

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

export async function handleLetter(request, env) {
  const cors = {
    "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  const reply = (obj, status = 200) =>
    new Response(JSON.stringify(obj), {
      status,
      headers: { ...cors, "Content-Type": "application/json" },
    });

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return reply({ ok: false }, 405);

  let b;
  try {
    b = await request.json();
  } catch {
    return reply({ ok: false }, 400);
  }

  const label = TYPES[b.type];
  const text = String(b.text || "").trim().slice(0, 800);
  if (!label || text.length < 5) return reply({ ok: false }, 400);

  if (env.LETTERS_KV) {
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const key = "letter:" + ip;
    if (await env.LETTERS_KV.get(key)) return reply({ ok: false, error: "rate" }, 429);
    await env.LETTERS_KV.put(key, "1", { expirationTtl: 60 });
  }

  const from = b.anon
    ? "Аноним"
    : esc(String(b.name || "Без имени").slice(0, 40)) +
      (b.username ? " (@" + esc(String(b.username).slice(0, 33)) + ")" : "");

  const message = `<b>${label}</b>\nОт: ${from}\n\n${esc(text)}`;

  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: env.OWNER_CHAT_ID,
      text: message,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  return reply({ ok: r.ok }, r.ok ? 200 : 502);
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/letter") return handleLetter(request, env);
    return new Response("Not found", { status: 404 });
  },
};
