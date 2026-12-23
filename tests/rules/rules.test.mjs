/* Правила Firestore против эмулятора: npm run test:rules */
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { initializeApp } from "firebase/app";
import {
  arrayUnion, collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore,
  query, setDoc, setLogLevel, updateDoc, where,
} from "firebase/firestore";

setLogLevel("silent");
const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8088").split(":");
const now = () => Math.floor(Date.now() / 1000);
let n = 0;
function as(token) {
  const db = getFirestore(initializeApp({ projectId: "myspase-3305d", apiKey: "x" }, "a" + n++));
  connectFirestoreEmulator(db, host, Number(port), token ? { mockUserToken: token } : {});
  return db;
}
const who = (id, nick, role = "", at = now()) => as({ sub: "tg_" + id, user_id: "tg_" + id, nick, tg: String(id), role, auth_time: at });
const guest = as(null), ann = who(1, "ann_club"), bob = who(2, "bob_club"), adm = who(9, "dilshod_228", "owner");
const oldAdm = who(9, "dilshod_228", "owner", now() - 31 * 86400), trick = who(5, "tg_12345");
const root = as("owner"); /* обходит правила */

const yes = (p, m) => assert.doesNotReject(p, m);
const no = (p, m) => assert.rejects(p, e => e.code === "permission-denied" || assert.fail(m + ": " + e.message), m);
const put = (db, path, data) => setDoc(doc(db, path), data);
const chat = (id, nick, x = {}) => ({ uid: "tg_" + id, authUid: "tg_" + id, name: "Имя", username: nick, photo: "", verified: true, text: "привет", ts: Date.now(), streak: 1, ...x });

before(async () => {
  await put(root, "chat/legacyAnn", { uid: "ann_club", name: "Аня", text: "старое", ts: 1 });
  await put(root, "chat/victim", { uid: "tg_12345", name: "Чужой", text: "моё", ts: 1 });
  await put(root, "giveaways/open", { status: "active", participants: ["tg_7"], limit: 3, winner: null, endsAt: Date.now() + 1e6 });
  await put(root, "giveaways/late", { status: "active", participants: [], limit: 3, winner: null, endsAt: Date.now() - 1000 });
  await put(root, "pushSubs/s1", { uid: "tg_1", endpoint: "https://push.example/1", keys: { auth: "a", p256dh: "b" }, ts: 1 });
});

test("чат: читают все, пишет только вошедший и только от себя", async () => {
  await yes(getDoc(doc(guest, "chat/victim")));
  await no(put(guest, "chat/g", chat(1, "ann_club")), "гость пишет");
  await yes(put(ann, "chat/a1", chat(1, "ann_club")));
  await yes(put(ann, "chat/a2", chat(1, "Ann_Club")), "регистр ника не важен");
  await no(put(ann, "chat/a3", chat(2, "ann_club")), "чужой uid");
  await no(put(ann, "chat/a4", chat(1, "dilshod_228")), "чужой ник");
  await no(put(ann, "chat/a5", chat(1, "ann_club", { text: "x".repeat(501) })), "длинный текст");
  await no(put(ann, "chat/a6", chat(1, "ann_club", { role: "owner" })), "лишнее поле");
});
test("чат: повтор той же записи не создаёт ошибку, чужое не изменить", async () => {
  const row = chat(1, "ann_club");
  await yes(put(ann, "chat/r1", row));
  await yes(put(ann, "chat/r1", row));
  await yes(updateDoc(doc(ann, "chat/r1"), { text: "правка", edited: 1 }));
  await no(updateDoc(doc(ann, "chat/r1"), { username: "dilshod_228" }), "смена ника в записи");
  await no(updateDoc(doc(bob, "chat/r1"), { text: "взлом", edited: 1 }), "чужая правка");
  await no(deleteDoc(doc(bob, "chat/r1")), "чужое удаление");
  await yes(deleteDoc(doc(adm, "chat/r1")));
});
test("старые записи принадлежат нику, но не нику вида tg_123", async () => {
  await no(deleteDoc(doc(bob, "chat/legacyAnn")), "чужая старая запись");
  await yes(deleteDoc(doc(ann, "chat/legacyAnn")));
  await no(deleteDoc(doc(trick, "chat/victim")), "ник совпал с чужим uid");
});
test("личные сообщения видят только двое", async () => {
  const m = { uid: "tg_1", authUid: "tg_1", pair: ["ann_club", "bob_club"], from: "ann_club", to: "bob_club", fromName: "Аня", toName: "Боб", text: "секрет", ts: Date.now() };
  await yes(put(ann, "dm/1", m));
  await yes(getDocs(query(collection(bob, "dm"), where("pair", "array-contains", "bob_club"))));
  await no(getDoc(doc(adm, "dm/1")), "админ читает личное");
  await no(getDoc(doc(guest, "dm/1")), "гость читает личное");
  await no(getDocs(query(collection(trick, "dm"), where("pair", "array-contains", "bob_club"))), "чужой список");
  await no(put(ann, "dm/2", { ...m, from: "bob_club", pair: ["bob_club", "ann_club"], to: "ann_club" }), "от чужого имени");
  await no(put(ann, "dm/3", { ...m, admin: true }), "метка админа");
  await no(deleteDoc(doc(bob, "dm/1")), "получатель удаляет");
});
test("обращения видит только админ со свежим входом", async () => {
  await yes(put(ann, "letters/1", { type: "idea", text: "мысль", anon: false, uid: "tg_1", authUid: "tg_1", username: "ann_club", name: "Аня", author: "ann", ts: Date.now() }));
  await yes(put(ann, "letters/2", { type: "idea", text: "тайна", anon: true, authUid: null, username: "", name: "", author: "Аноним", ts: Date.now() }));
  await no(put(ann, "letters/3", { type: "idea", text: "чужое", anon: true, authUid: null, uid: "tg_2", username: "", ts: Date.now() }), "анонимно под чужим uid");
  await no(getDocs(collection(ann, "letters")), "участник читает письма");
  await no(getDocs(collection(oldAdm, "letters")), "просроченная роль");
  await yes(getDocs(collection(adm, "letters")));
  await no(getDocs(collection(ann, "reports")), "участник читает жалобы");
});
test("один человек — один голос", async () => {
  const v = (poll, opt) => ({ uid: "tg_1", authUid: "tg_1", poll, opt, ts: Date.now() });
  await yes(put(ann, "votes/dq1_tg_1", v("dq1", 0)));
  await no(put(ann, "votes/dq1_tg_1", v("dq1", 1)), "переголосовать");
  await no(put(ann, "votes/zzz", v("dq1", 1)), "второй голос под другим id");
  await yes(put(ann, "votes/rabc_0_tg_1", v("rabc", 0)));
  await yes(put(ann, "votes/rabc_1_tg_1", v("rabc", 1)));
});
test("розыгрыш: участник добавляет только себя, итог ему не доступен", async () => {
  const g = db => doc(db, "giveaways/open");
  await no(updateDoc(g(ann), { participants: arrayUnion("tg_2") }), "добавить другого");
  await no(updateDoc(g(ann), { participants: ["tg_1"] }), "стереть остальных");
  await no(updateDoc(g(ann), { winner: "tg_1", status: "ended" }), "назначить себя победителем");
  await yes(updateDoc(g(ann), { participants: arrayUnion("tg_1") }));
  await no(updateDoc(g(ann), { participants: arrayUnion("tg_1", "tg_8") }), "второй раз");
  await yes(updateDoc(g(bob), { participants: arrayUnion("tg_2") }));
  await no(updateDoc(g(trick), { participants: arrayUnion("tg_5") }), "сверх лимита");
  await no(updateDoc(doc(ann, "giveaways/late"), { participants: arrayUnion("tg_1") }), "после срока");
  assert.deepEqual((await getDoc(g(ann))).data().participants, ["tg_7", "tg_1", "tg_2"]);
  await no(put(ann, "giveaways/mine", { uid: "tg_1", status: "active", participants: [], winner: null }), "участник начинает розыгрыш");
  await yes(put(adm, "giveaways/new", { uid: "tg_9", authUid: "tg_9", status: "active", participants: [], winner: null, prize: 1000, limit: 10, ts: Date.now(), endsAt: Date.now() + 1e6 }));
});
test("подписки на пуши не читает никто, даже владелец и админ", async () => {
  await no(getDocs(collection(ann, "pushSubs")), "список подписок");
  await no(getDocs(collection(adm, "pushSubs")), "список подписок админом");
  await no(put(bob, "pushSubs/s1", { uid: "tg_2", authUid: "tg_2", endpoint: "https://evil.example", keys: { auth: "a", p256dh: "b" }, ts: 2 }), "подмена адреса");
  await yes(put(bob, "pushSubs/s1", { uid: "tg_2", authUid: "tg_2", endpoint: "https://push.example/1", keys: { auth: "a", p256dh: "b" }, ts: 2 }), "тот же браузер, другой аккаунт");
});
test("профиль, активность, подарки, статус", async () => {
  const p = { uid: "tg_1", authUid: "tg_1", displayName: "Аня", about: "", interests: "", username: "ann_club", photo: "", deco: {}, ts: Date.now() };
  await yes(put(ann, "profiles/tg_1", p));
  await yes(put(ann, "profiles/tg_1", { ...p, about: "новое" }));
  await no(put(ann, "profiles/tg_2", p), "чужой профиль");
  await yes(put(ann, "online/p_tg_1", { uid: "tg_1", name: "Аня", username: "ann_club", photo: "", ts: Date.now(), typing: 0 }));
  await yes(put(ann, "online/p_tg_1", { uid: "tg_1", name: "Аня", username: "ann_club", photo: "", ts: 0, typing: 0 }), "выход");
  const day = { uid: "tg_1", authUid: "tg_1", kind: "day", day: "2026-12-23", visit: 1, actions: 2, points: 20, streak: 1, name: "Аня", username: "ann_club", ts: Date.now() };
  await yes(put(ann, "activity/tg_1_2026-12-23_abCD1234", day));
  await yes(put(ann, "activity/tg_1_2026-12-23_abCD1234", { ...day, points: 30 }));
  await no(put(ann, "activity/tg_2_2026-12-23_abCD1234", day), "чужой день");
  await no(put(ann, "activity/tg_1_2026-12-23_abCD1235", { ...day, points: 1e9 }), "нереальный XP");
  const gift = { uid: "tg_1", authUid: "tg_1", from: "tg_1", fromName: "Аня", to: "bob_club", toUser: "bob_club", toName: "Боб", emoji: "🎁", name: "Коробка", cost: 10, msg: "", ts: Date.now() };
  await yes(put(ann, "gifts/1", gift));
  await no(put(ann, "gifts/2", { ...gift, from: "tg_2" }), "подарок от чужого имени");
  await no(put(ann, "gifts/3", { ...gift, to: "tg_1" }), "подарок себе");
  await yes(put(ann, "userProfiles/tg_1", { uid: "tg_1", xp: 5 }));
  await no(getDoc(doc(bob, "userProfiles/tg_1")), "чужая копия прогресса");
  await no(put(ann, "notifications/1", { title: "x", text: "y", ts: 1 }), "объявление от участника");
  await yes(put(adm, "notifications/1", { title: "x", text: "y", ts: 1 }));
  await no(put(ann, "status/site", { active: true }), "режим обновления");
  await no(getDoc(doc(adm, "config/admins")), "закрытая коллекция");
  await no(put(ann, "unknown/1", { uid: "tg_1" }), "неизвестная коллекция");
});
test("анонимный вход Firebase не даёт прав", async () => {
  await no(put(as({ sub: "anon1", user_id: "anon1" }), "wall/1", { uid: "anon1", authUid: "anon1", text: "x", name: "y", ts: Date.now() }), "аноним");
});

test("старое фото без автора удаляет только админ", async () => {
  for (const id of ["old1", "old2"]) await put(root, "memories/" + id, { url: "https://x/1.jpg", name: "dilshod_228", authUid: null, ts: 1 });
  await no(deleteDoc(doc(guest, "memories/old1")), "гость");
  await no(deleteDoc(doc(ann, "memories/old1")), "участник");
  await yes(deleteDoc(doc(adm, "memories/old1")), "владелец");
  await yes(deleteDoc(doc(adm, "memories/old2")), "владелец, копия");
});
