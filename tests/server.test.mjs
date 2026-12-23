/* Серверная логика без сети: подписи Telegram, токены Firebase, итог розыгрыша */
import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { cleanNick, newCode, verifyInitData, verifyWidget } from "../supabase/functions/_shared/telegram.ts";
import { customToken, decode, encode, keyProblem, keyShape, parseServiceAccount, signJwt, verifyIdToken } from "../supabase/functions/_shared/firebase.ts";
import { decideDraw } from "../supabase/functions/_shared/giveaway.ts";

const BOT = "123:test-token", now = 1_800_000_000;
const line = o => Object.keys(o).sort().map(k => `${k}=${o[k]}`).join("\n");
const mac = (key, s) => crypto.createHmac("sha256", key).update(s);

test("виджет Telegram: верная подпись проходит, подделка и старая — нет", async () => {
  const u = { id: 42, first_name: "Аня", username: "ann_club", auth_date: now - 10 };
  const hash = mac(crypto.createHash("sha256").update(BOT).digest(), line(u)).digest("hex");
  assert.equal(await verifyWidget({ ...u, hash }, BOT, now), true);
  assert.equal(await verifyWidget({ ...u, username: "dilshod_228", hash }, BOT, now), false);
  assert.equal(await verifyWidget({ ...u, hash }, BOT, now + 3600), false);
  assert.equal(await verifyWidget({ ...u, hash }, "", now), false);
  assert.equal(await verifyWidget({}, BOT, now), false);
});
test("Mini App: проверяется initData, а не то, что прислал браузер", async () => {
  const o = { auth_date: String(now - 5), query_id: "q", user: JSON.stringify({ id: 42, username: "ann_club" }) };
  const hash = mac(mac("WebAppData", BOT).digest(), line(o)).digest("hex");
  assert.equal((await verifyInitData(new URLSearchParams({ ...o, hash }).toString(), BOT, now)).id, 42);
  assert.equal(await verifyInitData(new URLSearchParams({ ...o, user: '{"id":1}', hash }).toString(), BOT, now), null);
  assert.equal(await verifyInitData("", BOT, now), null);
});
test("код входа: длина, алфавит, без повторов", () => {
  const all = new Set(Array.from({ length: 500 }, () => newCode()));
  assert.equal(all.size, 500);
  for (const c of all) assert.match(c, /^[A-HJ-NP-Z2-9]{10}$/);
  assert.equal(cleanNick(" @Ann_Club "), "ann_club");
});

const pair = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const sa = { project_id: "club", client_email: "a@b.c", private_key: pair.privateKey.export({ type: "pkcs8", format: "pem" }) };
const jwk = { ...pair.publicKey.export({ format: "jwk" }), kid: "k1" };
const keys = async () => [jwk];
/* подписываем как Google: тот же алгоритм, но с kid в заголовке */
function idToken(payload, head = { alg: "RS256", kid: "k1" }) {
  const b = o => Buffer.from(JSON.stringify(o)).toString("base64url"), s = b(head) + "." + b(payload);
  return s + "." + crypto.sign("sha256", Buffer.from(s), pair.privateKey).toString("base64url");
}
test("custom token: подпись, uid и роль", async () => {
  const t = await customToken(sa, { id: "42", nick: "ann_club", role: "admin" }), [h, p, s] = t.split(".");
  assert.ok(crypto.verify("sha256", Buffer.from(h + "." + p), pair.publicKey, Buffer.from(s, "base64url")));
  const c = JSON.parse(Buffer.from(p, "base64url"));
  assert.equal(c.uid, "tg_42");
  assert.deepEqual(c.claims, { nick: "ann_club", tg: "42", role: "admin" });
  assert.equal(c.exp - c.iat, 3600);
});
test("ID token: чужой проект, срок, подмена и alg none отклоняются", async () => {
  const t = Math.floor(Date.now() / 1000);
  const c = { iss: "https://securetoken.google.com/club", aud: "club", sub: "tg_42", iat: t, exp: t + 3600, auth_time: t, nick: "ann_club", role: "" };
  assert.equal((await verifyIdToken(idToken(c), "club", keys)).uid, "tg_42");
  assert.equal(await verifyIdToken(idToken({ ...c, aud: "other" }), "club", keys), null);
  assert.equal(await verifyIdToken(idToken({ ...c, exp: t - 1 }), "club", keys), null);
  assert.equal(await verifyIdToken(idToken(c, { alg: "none", kid: "k1" }), "club", keys), null);
  assert.equal(await verifyIdToken(idToken(c, { alg: "RS256", kid: "zzz" }), "club", keys), null);
  const [h, , s] = idToken(c).split(".");
  assert.equal(await verifyIdToken(h + "." + Buffer.from(JSON.stringify({ ...c, sub: "tg_1" })).toString("base64url") + "." + s, "club", keys), null);
  assert.equal(await verifyIdToken("", "club", keys), null);
  assert.equal(await verifyIdToken(await signJwt(sa, c), "club", keys), null, "без kid");
});
test("ключ Firebase: битый JSON не роняет функцию", () => {
  assert.equal(parseServiceAccount(undefined), null);
  assert.equal(parseServiceAccount("{"), null);
  assert.equal(parseServiceAccount('{"project_id":"x"}'), null);
  assert.ok(parseServiceAccount(JSON.stringify(sa)));
});
test("значения Firestore переживают запись и чтение", () => {
  const v = { a: "x", n: 5, f: 1.5, b: true, z: null, l: ["tg_1"], m: { k: "v" }, e: [] };
  assert.deepEqual(decode(encode(v)), v);
  assert.deepEqual(decode({ arrayValue: {} }), []);
});
test("розыгрыш: итог только по лимиту или сроку, выбор случайный", () => {
  const g = { status: "active", participants: ["a", "b", "c"], limit: 3, endsAt: 1000 };
  assert.equal(decideDraw({ ...g, limit: 10 }, 500), null, "рано");
  assert.equal(decideDraw({ ...g, status: "ended" }, 5000), null, "уже подведён");
  assert.equal(decideDraw(g, 500, () => 2).winner, "c", "не первый по списку");
  assert.equal(decideDraw({ ...g, limit: 10 }, 1000, () => 1).winner, "b", "по сроку");
  assert.equal(decideDraw({ ...g, participants: [] }, 1000).winner, null);
  assert.equal(decideDraw({ ...g, participants: ["a", "a", "a"] }, 500), null, "повторы не считаются");
  const wins = {};
  for (let i = 0; i < 3000; i++) { const w = decideDraw(g, 500).winner; wins[w] = (wins[w] || 0) + 1 }
  for (const k of ["a", "b", "c"]) assert.ok(wins[k] > 800, k + ": " + wins[k]);
});

test("ключ Firebase, испорченный при копировании с телефона, всё равно подписывает", async () => {
  const pem = sa.private_key, good = await signJwt(sa, { a: 1 });
  for (const k of [pem.replace(/\n/g, "\\n"), pem.replace(/\n/g, "\\\\n"), pem.replace(/\n/g, " "), pem.replace(/-----/g, "—--"), pem.replace(/\n/g, "n"), pem.replace(/\n/g, "/n"), pem.slice(28), pem.replace("END PRIVATE KEY", "КОНЕЦ ЗАКРЫТОГО KEY"), pem.replace("BEGIN PRIVATE KEY", "НАЧАЛО PRIVATE КЛЮЧА").replace("END PRIVATE KEY", "КОНЕЦ PRIVATE КЛЮЧА"), pem.replace(/\n/g, "\r\n")]) {
    assert.equal(await signJwt({ ...sa, private_key: k }, { a: 1 }), good);
  }
});
test("проверка ключа называет причину и не показывает секрет", async t => {
  assert.equal(await keyProblem(undefined), "no_secret"); assert.equal(await keyProblem("{"), "bad_json");
  assert.equal(await keyProblem(JSON.stringify({ ...sa, private_key: sa.private_key.slice(0, 300) })), "bad_private_key");
  let reply = () => new Response('{"error":"invalid_grant"}', { status: 400 });
  t.mock.method(globalThis, "fetch", async () => reply());
  assert.equal(await keyProblem(JSON.stringify(sa)), "google: oauth 400 invalid_grant");
  reply = () => new Response('{"access_token":"x","expires_in":3600}'); assert.equal(await keyProblem(JSON.stringify(sa)), "");
});

test("описание испорченного ключа показывает нехватку, но не сам ключ", () => {
  const s = keyShape(JSON.stringify({ ...sa, private_key: sa.private_key.slice(0, 800) }));
  assert.ok(s.need > s.bytes && s.begin && !s.end && s.mii);
  assert.ok(Object.values(s).every(v => typeof v !== "string"));
  const ok = keyShape(JSON.stringify(sa)); assert.equal(ok.bytes, ok.need);
});
