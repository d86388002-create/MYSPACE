/* Firebase без Admin SDK: custom token, проверка ID token и Firestore REST на WebCrypto. */
export type ServiceAccount = { project_id: string; client_email: string; private_key: string };
export type Claims = { uid: string; nick: string; tg: string; role: string; authTime: number };

const enc = new TextEncoder();
const RS = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
const b64u = (b: Uint8Array) => {
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export function parseServiceAccount(raw: string | undefined): ServiceAccount | null {
  try {
    const j = JSON.parse(raw || "");
    return j.project_id && j.client_email && j.private_key ? j : null;
  } catch {
    return null;
  }
}

/* Ключ вставляют и с телефона, и строка портится: переносы становятся текстом \n, "/n" или просто "n", дефисы — тире.
   Возвращает варианты тела ключа; подходит тот, который примет importKey. */
export function keyBodies(pem: string): string[] {
  const only = (s: string) => s.replace(/[^A-Za-z0-9+/=]/g, "");
  const text = pem.split(/END\s+PRIVATE\s+KEY/)[0].replace(/BEGIN\s+PRIVATE\s+KEY/, "");
  const from = (s: string) => s.slice(Math.max(0, s.indexOf("MII")));
  const plain = from(only(text.replace(/\\+[nr]/g, "")));
  /* в PEM строки по 64 символа: лишний перенос стоит ровно после каждой */
  const lines = (sep: string) => {
    let b = from(only(text)), out = "";
    if (b.endsWith(sep)) b = b.slice(0, -sep.length);
    for (let i = 0; i < b.length;) {
      out += b.slice(i, i + 64);
      i += 64;
      if (b.startsWith(sep, i)) i += sep.length;
    }
    return out;
  };
  /* автоперевод превращает END PRIVATE KEY в русские слова; длину ключа берём из его же заголовка и хвост отрезаем */
  const cut = (b: string) => {
    const size = derSize(b);
    return size ? b.slice(0, Math.ceil(size / 3) * 4) : b;
  };
  return [...new Set([plain, lines("n"), lines("/n")].map(cut))];
}
/* полный размер ключа в байтах, записанный в первых байтах; 0 — начало не читается */
function derSize(b: string) {
  try {
    const d = unb64(b.slice(0, 8));
    return d[0] === 0x30 && d[1] === 0x82 ? 4 + d[2] * 256 + d[3] : 0;
  } catch {
    return 0;
  }
}
async function importKey(pem: string) {
  let err: unknown;
  for (const body of keyBodies(pem)) {
    try {
      return await crypto.subtle.importKey("pkcs8", unb64(body), RS, false, ["sign"]);
    } catch (e) {
      err = e;
    }
  }
  throw err;
}
/** Чем испорчен ключ: только размеры и счётчики, без самого ключа. */
export function keyShape(raw: string | undefined) {
  const pem = String(parseServiceAccount(raw)?.private_key ?? ""), body = keyBodies(pem)[0], n = (re: RegExp) => (pem.match(re) || []).length;
  return {
    length: pem.length, body: body.length, bytes: Math.floor(body.replace(/=+$/, "").length * 3 / 4), need: derSize(body),
    begin: /BEGIN\s+PRIVATE\s+KEY/.test(pem), end: /END\s+PRIVATE\s+KEY/.test(pem), mii: pem.includes("MII"),
    newlines: n(/\n/g), backslashes: n(/\\/g), spaces: n(/ /g), stars: n(/[*•…]/g), dots: n(/\./g), foreign: n(/[^\x00-\x7f]/g),
  };
}

export async function signJwt(sa: ServiceAccount, payload: Record<string, unknown>) {
  const key = await importKey(sa.private_key);
  const head = b64u(enc.encode(JSON.stringify({ alg: "RS256", typ: "JWT" }))) + "." + b64u(enc.encode(JSON.stringify(payload)));
  return head + "." + b64u(new Uint8Array(await crypto.subtle.sign(RS.name, key, enc.encode(head))));
}

/** Токен входа: uid всегда tg_<id>, ник и роль проверяет firestore.rules. */
export function customToken(sa: ServiceAccount, who: { id: string; nick: string; role: string }) {
  const iat = Math.floor(Date.now() / 1000);
  return signJwt(sa, {
    iss: sa.client_email,
    sub: sa.client_email,
    aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
    iat,
    exp: iat + 3600,
    uid: "tg_" + who.id,
    claims: { nick: who.nick, tg: who.id, role: who.role },
  });
}

const JWKS = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
let keys: { at: number; list: (JsonWebKey & { kid?: string })[] } = { at: 0, list: [] };
async function googleKeys(force = false) {
  if (force || Date.now() - keys.at > 3600_000) {
    const r = await fetch(JWKS);
    if (!r.ok) throw new Error("jwks " + r.status);
    keys = { at: Date.now(), list: (await r.json()).keys || [] };
  }
  return keys.list;
}

/** Проверяет ID token Firebase. null — токен чужой, просроченный или подделан. */
export async function verifyIdToken(token: string, projectId: string, getKeys = googleKeys): Promise<Claims | null> {
  try {
    const [h, p, s] = token.split(".");
    const head = JSON.parse(new TextDecoder().decode(unb64(h)));
    const c = JSON.parse(new TextDecoder().decode(unb64(p)));
    const now = Date.now() / 1000;
    if (head.alg !== "RS256" || c.aud !== projectId || c.iss !== "https://securetoken.google.com/" + projectId) return null;
    if (!c.sub || !(c.exp > now) || !(c.iat <= now + 60)) return null;
    const find = (l: (JsonWebKey & { kid?: string })[]) => l.find((k) => k.kid === head.kid);
    const jwk = find(await getKeys()) || find(await getKeys(true));
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, RS, false, ["verify"]);
    if (!await crypto.subtle.verify(RS.name, key, unb64(s), enc.encode(h + "." + p))) return null;
    return { uid: c.sub, nick: String(c.nick || ""), tg: String(c.tg || ""), role: String(c.role || ""), authTime: Number(c.auth_time) || 0 };
  } catch {
    return null;
  }
}

/* ---------- Firestore REST ---------- */
// deno-lint-ignore no-explicit-any
type Any = any;
export function decode(v: Any): Any {
  if (!v) return null;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("mapValue" in v) return decodeFields(v.mapValue.fields);
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(decode);
  if ("nullValue" in v) return null;
  return Object.values(v)[0];
}
export const decodeFields = (f: Any = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, decode(v)]));
export function encode(v: Any): Any {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "string") return { stringValue: v };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)])) } };
}

let access = { token: "", exp: 0 };
async function accessToken(sa: ServiceAccount) {
  const now = Math.floor(Date.now() / 1000);
  if (access.token && access.exp > now + 60) return access.token;
  const assertion = await signJwt(sa, {
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  });
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  if (!r.ok) throw new Error("oauth " + r.status + " " + String((await r.json().catch(() => ({}))).error || "").slice(0, 40));
  const j = await r.json();
  access = { token: j.access_token, exp: now + j.expires_in };
  return access.token;
}

/** Проверяет ключ делом: подписывает запрос и показывает его Google. "" — ключ рабочий, иначе короткая причина без секретов. */
export async function keyProblem(raw: string | undefined): Promise<string> {
  if (!raw) return "no_secret";
  const sa = parseServiceAccount(raw);
  if (!sa) return "bad_json";
  try {
    await signJwt(sa, {});
  } catch {
    return "bad_private_key";
  }
  try {
    await accessToken(sa);
    return "";
  } catch (e) {
    return "google: " + (e as Error).message;
  }
}

export function firestore(sa: ServiceAccount) {
  const base = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents`;
  const call = async (path: string, init: RequestInit = {}) =>
    await fetch(base + path, { ...init, headers: { "Content-Type": "application/json", Authorization: "Bearer " + await accessToken(sa) } });
  return {
    async get(path: string) {
      const r = await call("/" + path);
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("firestore get " + r.status);
      const d = await r.json();
      return { data: decodeFields(d.fields), updateTime: String(d.updateTime) };
    },
    async list(col: string, max = 2000) {
      const out: Record<string, Any>[] = [];
      let page = "";
      do {
        const r = await call(`/${col}?pageSize=300${page ? "&pageToken=" + encodeURIComponent(page) : ""}`);
        if (!r.ok) throw new Error("firestore list " + r.status);
        const j = await r.json();
        for (const d of j.documents || []) out.push(decodeFields(d.fields));
        page = j.nextPageToken || "";
      } while (page && out.length < max);
      return out;
    },
    /** Пишет только если документ не менялся с момента чтения. false — кто-то успел раньше. */
    async patchIf(path: string, data: Record<string, Any>, updateTime: string) {
      const q = Object.keys(data).map((k) => "updateMask.fieldPaths=" + k).concat("currentDocument.updateTime=" + encodeURIComponent(updateTime));
      const r = await call(`/${path}?${q.join("&")}`, {
        method: "PATCH",
        body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)])) }),
      });
      if (r.ok) return true;
      const t = await r.text();
      if (r.status === 409 || t.includes("FAILED_PRECONDITION")) return false;
      throw new Error("firestore patch " + r.status);
    },
  };
}
