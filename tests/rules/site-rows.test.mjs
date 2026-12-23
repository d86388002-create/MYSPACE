/* Настоящая страница пишет в эмулятор: правила не должны отклонять то, что отправляет сайт */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { initializeApp } from "firebase/app";
import * as FS from "firebase/firestore";
const { boot } = createRequire(import.meta.url)("../../.arena-tests/boot.cjs");
FS.setLogLevel("silent");
const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8088").split(":");
const wait = ms => new Promise(r => setTimeout(r, ms));
const pages = [];
after(() => pages.forEach(p => p.close()));

async function member(id, nick, role = "") {
  const db = FS.getFirestore(initializeApp({ projectId: "myspase-3305d", apiKey: "x" }, "site" + id)), at = Math.floor(Date.now() / 1000);
  FS.connectFirestoreEmulator(db, host, Number(port), { mockUserToken: { sub: "tg_" + id, user_id: "tg_" + id, nick, tg: String(id), role, auth_time: at } });
  const b = await boot({ wait: 1600 }), { w } = b; pages.push(b);
  const sent = {}, denied = [];
  /* объекты jsdom — из другого окна, SDK принимает только свои */
  const own = x => JSON.parse(JSON.stringify(x));
  const run = async (col, f) => { try { await f(); sent[col] = (sent[col] || 0) + 1 } catch (e) { denied.push(col + ": " + e.code + " " + e.message.slice(0, 200)); throw e } };
  const col = r => r.path.split("/")[0];
  w.__fs = {
    ...FS, db, onSnapshot: () => () => {},
    setDoc: (r, d, o) => run(col(r), () => o ? FS.setDoc(r, own(d), own(o)) : FS.setDoc(r, own(d))),
    updateDoc: (r, d) => run(col(r), () => FS.updateDoc(r, Object.fromEntries(Object.entries(d)))),
    deleteDoc: r => run(col(r) + "-del", () => FS.deleteDoc(r)),
  };
  /* ник с большими буквами: в Telegram его пишут как угодно, в токене он строчными */
  w.eval(`fb=window.__fs;FSTORE=window.__fs;authReady=Promise.resolve();user={name:"Участник ${id}",username:"${nick[0].toUpperCase() + nick.slice(1)}",telegramId:"${id}",photo:"https://t.me/i/userpic/1.jpg",verified:true};fbUid="tg_${id}";claims={nick:"${nick}",tg:"${id}",role:"${role}",at:${at}};renderHead();renderProfile()`);
  for (const t of w.eval("TABS")) w.go(t);
  return { ...b, sent, denied, db };
}
const click = async (p, id, ms = 250) => { p.d.getElementById(id).click(); await wait(ms) };
const type = (p, id, v) => { const e = p.d.getElementById(id); assert.ok(e, "нет поля " + id); e.value = v };

test("всё, что пишет обычный участник, проходит через правила", async () => {
  const p = await member(1, "ann_club"), { w, d, sent, denied } = p;
  type(p, "chtIn", "привет всем в чате"); await click(p, "chtSend");
  await w.eval('aiSay("ответ помощника")');
  type(p, "wText", "тёплое пожелание клубу"); type(p, "wName", "Аня"); await click(p, "wSend");
  type(p, "profileAbout", "люблю чай"); await click(p, "savePublicProfile");
  w.eval('xpv=500;giftOpen({uid:"bob_club",nick:"bob_club",name:"Боб"})'); d.querySelector('[data-gift="0"]').click(); await w.eval("giftSend()");
  await w.eval('vote("dq2",1)'); await w.eval('vote("rx9",3)');
  type(p, "letterText", "анонимное письмо админам"); d.getElementById("letterAnon").checked = true; d.querySelector('#letterTypes [data-t="complaint"]').click(); await click(p, "letterSend");
  assert.deepEqual([sent.letters, sent.reports], [1, 1], "анонимная жалоба");
  w.localStorage.removeItem("letterLast"); for (const k of ["letters", "reports"]) w.eval(`Object.keys(localStorage).filter(k=>k.includes("${k}")).forEach(k=>localStorage.removeItem(k))`);
  type(p, "letterText", "подписанное письмо админам"); d.getElementById("letterAnon").checked = false; d.querySelector('#letterTypes [data-t="idea"]').click(); await click(p, "letterSend");
  type(p, "reportSubject", "спам"); type(p, "reportDetails", "кто-то рассылает рекламу"); await click(p, "sendReport");
  d.querySelector('.st-kind [data-k="text"]').click(); type(p, "stTxt", "моя история"); await click(p, "stPub");
  await w.eval('add("memories",{url:"data:image/png;base64,AAAA",type:"image",text:"",name:"Аня",ts:Date.now()})');
  await w.eval('add("scores",{name:"Аня",score:42,ts:Date.now()},undefined,{quiet:true})');
  w.eval('fin=17'); type(p, "gName", "Аня"); await click(p, "gSend");
  w.eval('aiReport("сука блять нахуй","wall","Аня");recordPurchase(50,ITEMS[0].key,false);setOnline();recordActivity("visit",5,3)');
  await w.eval("flushActivity()"); await w.eval("flushCloudProfile()"); await wait(400);
  w.openDM("bob_club"); type(p, "dmIn", "привет, Боб"); await click(p, "dmSend");
  await wait(4200); w.openDM("dilshod_228"); d.getElementById("dmQ").checked = true; type(p, "dmIn", "вопрос про правила клуба"); await click(p, "dmSend");
  assert.deepEqual(denied, []); assert.equal(sent.dm, 2);
  for (const c of ["chat", "wall", "profiles", "gifts", "votes", "letters", "reports", "stories", "memories", "scores", "purchases", "online", "activity", "userProfiles"]) assert.ok(sent[c], "ничего не записано в " + c);
  assert.equal(sent.chat, 2); assert.equal(sent.votes, 2); assert.equal(sent.letters, 2); assert.ok(sent.aiFlags, "флаг ИИ");
});
test("всё, что делает админ-панель, проходит через правила", async () => {
  const p = await member(9, "dilshod_228", "owner"), { w, d, sent, denied, db } = p;
  w.eval("syncAdminUI()"); assert.equal(w.eval("adminPanelOpen()"), true);
  await w.eval("startGiveaway()"); await w.eval("maintSet(5)"); await w.eval("maintSet(0)");
  type(p, "annTitle", "Встреча"); type(p, "annText", "Сегодня в восемь"); await click(p, "annSend");
  const rep = (await FS.getDocs(FS.collection(db, "reports"))).docs; assert.ok(rep.length, "админ видит жалобы");
  await FS.updateDoc(rep[0].ref, { status: "resolved", resolvedAt: Date.now(), resolvedBy: "Дилшод" });
  assert.deepEqual(denied, []);
  assert.deepEqual([sent.giveaways, sent.status, sent.notifications], [1, 2, 1]);
  assert.equal(d.getElementById("annMsg").textContent, "Опубликовано ✓");
  /* участник вступает в этот розыгрыш с настоящей страницы */
  const m = await member(2, "bob_club"), g = (await FS.getDocs(FS.collection(db, "giveaways"))).docs.find(x => x.data().prize === 1000);
  m.w.__g = [{ ...g.data(), _id: g.id }]; m.w.eval("giveaways=JSON.parse(JSON.stringify(window.__g))"); await m.w.eval("joinGiveaway()");
  assert.deepEqual(m.denied, []); assert.deepEqual((await FS.getDoc(g.ref)).data().participants, ["tg_2"]);
});
