/* Проверка подписей Telegram. Без внешних зависимостей: те же функции гоняют тесты в Node. */
const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

async function hmac(key: BufferSource, msg: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return await crypto.subtle.sign("HMAC", k, enc.encode(msg));
}
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const fresh = (authDate: unknown, maxAge: number, now: number) => {
  const t = Number(authDate);
  return Number.isFinite(t) && t > 0 && now - t <= maxAge && t - now <= 60;
};
const checkString = (o: Record<string, unknown>) => Object.keys(o).sort().map((k) => `${k}=${o[k]}`).join("\n");

/** Login Widget: ключ = SHA256(токен бота), https://core.telegram.org/widgets/login */
export async function verifyWidget(user: Record<string, unknown>, botToken: string, now = Date.now() / 1000, maxAge = 600) {
  const { hash, ...rest } = user || {};
  if (typeof hash !== "string" || !botToken || !rest.id || !fresh(rest.auth_date, maxAge, now)) return false;
  const secret = await crypto.subtle.digest("SHA-256", enc.encode(botToken));
  return same(hex(await hmac(secret, checkString(rest))), hash.toLowerCase());
}

/** Mini App: ключ = HMAC("WebAppData", токен бота). Возвращает пользователя или null. */
export async function verifyInitData(initData: string, botToken: string, now = Date.now() / 1000, maxAge = 3600) {
  const p = new URLSearchParams(String(initData || ""));
  const hash = p.get("hash") || "";
  p.delete("hash");
  const rest = Object.fromEntries(p.entries());
  if (!hash || !botToken || !fresh(rest.auth_date, maxAge, now)) return null;
  const secret = await hmac(enc.encode("WebAppData"), botToken);
  if (!same(hex(await hmac(secret, checkString(rest))), hash.toLowerCase())) return null;
  try {
    const u = JSON.parse(rest.user || "null");
    return u && u.id ? u as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** Одноразовый код. Байты вне кратного диапазона отбрасываем, чтобы все символы были равновероятны. */
export function newCode(len = 10) {
  const limit = 256 - (256 % ALPHABET.length);
  let s = "";
  while (s.length < len) {
    for (const b of crypto.getRandomValues(new Uint8Array(16))) {
      if (b < limit && s.length < len) s += ALPHABET[b % ALPHABET.length];
    }
  }
  return s;
}
export const cleanNick = (v: unknown) => String(v ?? "").trim().replace(/^@/, "").toLowerCase();
