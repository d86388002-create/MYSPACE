/* Поведение страницы в jsdom с поддельным облаком: дубли, подарки, розыгрыш, друзья, права, экранирование */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { boot, ROOT } = createRequire(import.meta.url)("../.arena-tests/boot.cjs");
const wait = ms => new Promise(r => setTimeout(r, ms));
const open = [];
after(() => open.forEach(b => b.close()));

async function page(opt) { const b = await boot({ wait: 1600, ...opt }); open.push(b); return b }
/* поддельный Firestore: документы лежат в store["коллекция/id"], fail решает, что ответит сеть */
function cloud(w, opt = {}) {
  const store = {}, calls = [];
  let fail = opt.fail || (() => null);
  const set = async (ref, data) => {
    calls.push(ref); const e = fail(ref, data);
    if (!e || e.saved) store[ref] = JSON.parse(JSON.stringify(data));
    if (e) throw Object.assign(new Error(e.code), { code: e.code });
  };
  const m = {
    db: {}, doc: (_, c, id) => c + "/" + id, collection: (_, c) => c, query: c => c, orderBy() {}, limit() {}, where() {},
    onSnapshot: () => () => {}, setDoc: set, arrayUnion: x => ({ union: x }),
    updateDoc: async (ref, p) => { calls.push(ref); const d = store[ref] ||= {}; for (const k in p) d[k] = p[k]?.union ? [...(d[k] || []), p[k].union] : p[k] },
  };
  w.__fake = m; w.eval("fb=window.__fake;FSTORE=window.__fake;authReady=Promise.resolve()");
  return { store, calls, setFail: f => { fail = f }, rows: c => Object.entries(store).filter(([k]) => k.startsWith(c + "/")).map(([, v]) => v) };
}
const login = (w, id, nick, role = "") => w.eval(`user={name:${JSON.stringify(nick)},username:${JSON.stringify(nick)},telegramId:"${id}",verified:true};fbUid="tg_${id}";claims={nick:${JSON.stringify(nick)},tg:"${id}",role:"${role}",at:Date.now()/1000};LS.s("user",user);renderHead();renderProfile()`);

test("каждая вкладка и каждый старый адрес открываются без ошибок", async () => {
  const { w, d, errors } = await page();
  for (const t of w.eval("TABS")) {
    w.go(t);
    assert.ok(d.getElementById("t-" + t).classList.contains("on"), t);
    assert.ok(d.getElementById("t-" + t).textContent.trim().length > 50, t + " пустая");
  }
  for (const a of Object.keys(w.eval("ALIAS"))) w.go(...a.split("/"));
  assert.deepEqual(errors, []);
});
test("«Помощь» показывает фонды, «Новости» сохраняют запись", async () => {
  const { w, d } = await page({ hash: "#help" });
  assert.ok(d.getElementById("t-help").classList.contains("on"));
  assert.ok(d.querySelectorAll("#fundGrid .card").length > 0);
  assert.doesNotMatch(d.getElementById("fundGrid").innerHTML, /greenpeace|wwf/i);
  w.go("goodnews");
  d.getElementById("gnTitle").value = "<img src=x onerror=1>"; d.getElementById("gnText").value = "текст";
  d.getElementById("goodNewsForm").dispatchEvent(new w.Event("submit", { cancelable: true }));
  assert.match(d.getElementById("goodNewsGrid").textContent, /onerror/);
  assert.equal(d.querySelector("#goodNewsGrid img"), null);
});
test("все 20 игрушек лежат на вкладках, которые можно открыть", async () => {
  const { w, d } = await page(); const seen = new Set();
  for (const t of w.eval("TABS")) { w.go(t); d.querySelectorAll("#toyLayer .toy:not(.hide)").forEach(x => seen.add(x.dataset.id)) }
  assert.equal(seen.size, 20);
});
test("обрыв связи не создаёт дублей: повтор уходит в тот же документ", async () => {
  const { w } = await page(); login(w, 1, "ann_club");
  /* худший случай: сервер сохранил запись, но ответ не дошёл */
  const c = cloud(w, { fail: r => r.startsWith("wall/") ? { code: "unavailable", saved: true } : null });
  assert.equal(await w.eval('add("wall",{text:"привет",name:"Аня",ts:Date.now()})'), true);
  assert.equal(w.eval('LOC("wall").length'), 1);
  for (let i = 0; i < 3; i++) await w.eval("syncLocalToCloud()");
  c.setFail(() => null); await w.eval("syncLocalToCloud()"); await w.eval("syncLocalToCloud()");
  assert.equal(c.rows("wall").length, 1); assert.equal(w.eval('LOC("wall").length'), 0);
  assert.equal(c.rows("wall")[0].uid, "tg_1"); assert.equal(c.rows("wall")[0]._cid, undefined);
});
test("очередь старой версии сайта: один документ и настоящий автор", async () => {
  const { w } = await page({ storage: { loc_wall: [{ text: "из прошлого", name: "Аня", uid: "ann_club", ts: 5 }] } });
  login(w, 1, "ann_club"); const c = cloud(w, { fail: r => r.startsWith("wall/") ? { code: "unavailable", saved: true } : null });
  await w.eval("syncLocalToCloud()"); c.setFail(() => null); await w.eval("syncLocalToCloud()");
  assert.equal(c.rows("wall").length, 1); assert.equal(c.rows("wall")[0].uid, "tg_1");
});
test("запрещённая запись не шлётся бесконечно", async () => {
  const { w } = await page({ storage: { loc_wall: [{ text: "нельзя", name: "x", ts: 5 }] } });
  login(w, 1, "ann_club"); const c = cloud(w, { fail: r => r.startsWith("wall/") ? { code: "permission-denied" } : null });
  for (let i = 0; i < 12; i++) await w.eval("syncLocalToCloud()");
  assert.equal(c.calls.filter(x => x.startsWith("wall/")).length, 5);
});
test("активность: один документ в день, XP не теряется и не удваивается", async () => {
  const { w } = await page(); login(w, 1, "ann_club"); const c = cloud(w);
  w.eval('LS.s("act_days",{});for(let i=0;i<30;i++)recordActivity("action",10);recordActivity("visit",0,3)');
  await w.eval("flushActivity()"); await w.eval("flushActivity()");
  assert.equal(c.rows("activity").length, 1);
  assert.equal(c.rows("activity")[0].points, 300); assert.equal(c.rows("activity")[0].actions, 30);
  w.eval('activityRows=[{_id:"old",uid:"tg_1",kind:"action",points:7,ts:1,name:"Аня"}]');
  assert.equal(w.eval('activityTotals().find(a=>a.uid==="tg_1").xp'), 307);
});
test("подарок: списывает баланс, а не уровень, и виден получателю", async () => {
  const { w, d } = await page(); login(w, 1, "ann_club"); const c = cloud(w);
  w.eval('xpv=100;spent=95;giftOpen({uid:"bob_club",nick:"bob_club",name:"O\'Neil"})');
  d.querySelector('[data-gift="0"]').click(); await w.eval("giftSend()");
  assert.equal(c.rows("gifts").length, 0); assert.match(d.getElementById("giftMsgErr").textContent, /Недостаточно/);
  w.eval("spent=0"); await w.eval("giftSend()");
  assert.equal(c.rows("gifts").length, 1); assert.equal(w.eval("xpv>=100"), true);
  assert.equal(w.eval("spent"), w.eval("GIFTS[0].c")); assert.ok(w.eval("GIFTS[0].c") > 0);
  w.__g = c.rows("gifts"); login(w, 2, "bob_club"); w.eval("giftRows=window.__g");
  assert.equal(w.eval("myGifts().length"), 1);
  login(w, 3, "someone"); assert.equal(w.eval("myGifts().length"), 0);
});
test("розыгрыш: участник добавляет только себя, приз выдаёт только итог сервера и один раз", async () => {
  const { w } = await page(); login(w, 1, "ann_club"); const c = cloud(w);
  c.store["giveaways/g1"] = { participants: ["tg_7"] };
  w.eval('giveaways=[{_id:"g1",status:"active",limit:10,participants:["tg_7"],endsAt:Date.now()+1e6}]');
  await w.eval("joinGiveaway()");
  assert.deepEqual(c.store["giveaways/g1"].participants, ["tg_7", "tg_1"]);
  const x0 = w.eval("xpv");
  w.eval('giveaways=[{_id:"old",status:"ended",winner:"tg_1",prize:1000}];giveawayClaim()');
  assert.equal(w.eval("xpv"), x0, "старый розыгрыш");
  w.eval('giveaways=[{_id:"g1",status:"ended",winner:"tg_1",prize:1000,draw:"server"}];giveawayClaim();giveawayClaim()');
  assert.equal(w.eval("xpv"), x0 + 1000);
});
test("друзья: старые профили без uid не становятся друзьями все сразу", async () => {
  const { w, d } = await page({ storage: { myspace_friends: [""] } }); login(w, 1, "ann_club");
  w.go("people", "members"); w.eval('publicProfiles=[{displayName:"Боб",username:"bob_club"},{displayName:"O\'Neil",username:"neil_club",uid:"tg_5"}];drawDirectory()');
  assert.equal(w.eval('friendsLoad().length'), 0);
  const row = n => [...d.querySelectorAll("#directoryList .person-row")].find(r => r.textContent.includes(n));
  assert.match(row("O'Neil").textContent, /@neil_club/);
  row("O'Neil").querySelector("[data-friend]").click();
  assert.match(row("O'Neil").querySelector("[data-friend]").textContent, /✓/); assert.doesNotMatch(row("Боб").querySelector("[data-friend]").textContent, /✓/);
  assert.equal(d.querySelectorAll("#myFriends .person-row").length, 1);
  row("O'Neil").querySelector("[data-giftto]").click();
  assert.equal(d.getElementById("giftToName").textContent, "O'Neil");
});
test("чужие имена не выполняются как код", async () => {
  const { w, d } = await page(); login(w, 1, "ann_club");
  w.__p = [{ displayName: "<img src=x onerror=window.hack=1>", username: "x\"'><b>", uid: "');window.hack=1;('", about: "<script>window.hack=1</script>", photo: "javascript:1" }];
  w.go("people", "members"); w.eval("publicProfiles=window.__p;drawDirectory()");
  assert.match(d.getElementById("directoryList").textContent, /onerror=window\.hack/, "профиль должен быть в списке");
  d.querySelectorAll("#directoryList button").forEach(b => b.click());
  assert.equal(w.hack, undefined); assert.equal(d.querySelector("#directoryList script, #directoryList [onclick], #directoryList img[onerror]"), null);
  assert.equal(w.eval("esc(\"'\\\"<>&\")"), "&#39;&quot;&lt;&gt;&amp;");
});
test("админка: ник без роли от сервера ничего не открывает", async () => {
  const { w, d } = await page(); w.go("admin");
  w.setUser({ name: "Хитрец", username: "dilshod_228", verified: true });
  assert.equal(w.eval("adminPanelOpen()"), false); assert.ok(d.getElementById("admBody").classList.contains("hide"));
  login(w, 9, "renatamurtazina", "admin"); w.eval("syncAdminUI()");
  assert.equal(w.eval("adminPanelOpen()"), true); assert.equal(w.eval("admName()"), "Рената");
  assert.match(d.getElementById("admTeamList").textContent, /Рената/);
  w.eval("claims.at-=31*86400;syncAdminUI()"); assert.equal(w.eval("adminPanelOpen()"), false);
});
test("гость не голосует и не пишет, анонимное письмо уходит без автора", async () => {
  const { w } = await page(); const c = cloud(w);
  assert.equal(await w.eval('add("wall",{text:"гость",name:"x",ts:1})'), false); assert.equal(c.calls.length, 0);
  login(w, 1, "ann_club");
  assert.equal(await w.eval('add("letters",{text:"тайное письмо",anon:true,name:"",username:"",ts:Date.now()})'), true);
  const l = c.rows("letters")[0]; assert.equal(l.uid, undefined); assert.equal(l.authUid, null);
  await w.eval('vote("dq1",1)'); assert.ok(c.store["votes/dq1_tg_1"]);
});
test("страница: ни одного встроенного скрипта и обработчика, CSP на месте", () => {
  const html = readFileSync(ROOT + "/index.html", "utf8");
  assert.equal(/<script(?![^>]*\bsrc=)/i.test(html), false); assert.equal(/\son(click|load|error)=/i.test(html), false);
  const csp = html.match(/Content-Security-Policy" content="([^"]+)/)[1];
  assert.doesNotMatch(csp.match(/script-src[^;]*/)[0], /unsafe/);
});
/* сервер входа: код принимается ботом, ответы могут теряться, как на уснувшей вкладке */
function authServer(opt = {}) {
  const s = { starts: 0, checks: 0, done: [], accepted: false, lose: opt.lose || 0 };
  s.fetch = async (url, o) => {
    const reply = x => ({ ok: true, status: 200, json: async () => x }), b = o?.body ? JSON.parse(o.body) : {};
    if (!String(url).includes("tg-auth")) throw new Error("offline");
    if (b.action === "start") return reply({ code: "CODE" + ++s.starts });
    if (b.action === "done") { s.done.push(b.code); return reply({ ok: true }) }
    if (!String(url).includes("action=check")) return reply({ ok: true, firebase: true });
    s.checks++;
    if (!s.accepted) return reply({ status: "pending" });
    if (s.lose-- > 0) throw new Error("вкладка уснула");
    return reply({ status: "ok", id: "228", name: "Дилшод", token: "t" });
  };
  return s;
}
test("вход по коду: повторное нажатие не меняет код, потерянный ответ не срывает вход", async () => {
  const s = authServer({ lose: 1 }), { w, d } = await page({ fetch: s.fetch });
  d.getElementById("nickIn").value = "Dilshod_228"; d.getElementById("nickBtn").click(); await wait(200);
  assert.match(d.querySelector("#nickErr a").href, /start=CODE1$/);
  w.eval('tgNickAuth("dilshod_228",nickSayForm)'); await wait(200);
  assert.equal(s.starts, 1, "код тот же"); assert.match(d.querySelector("#nickErr a").href, /start=CODE1$/);
  s.accepted = true;
  for (let i = 0; i < 2; i++) { d.dispatchEvent(new w.Event("visibilitychange")); await wait(200) } /* возврат на вкладку */
  assert.equal(w.eval("user&&user.telegramId"), "228"); assert.deepEqual(s.done, ["CODE1"]);
  assert.equal(w.eval('LS.g("tg_code",null)'), null);
});
test("вход по коду: страница перезагрузилась, пока человек был в Telegram", async () => {
  const s = authServer(); s.accepted = true;
  const { w } = await page({ fetch: s.fetch, storage: { tg_code: { code: "CODE9", nick: "dilshod_228", at: Date.now() - 60000 } } });
  assert.equal(w.eval("user&&user.telegramId"), "228"); assert.equal(s.starts, 0); assert.deepEqual(s.done, ["CODE9"]);
  const late = authServer(); late.accepted = true;
  const c = await page({ fetch: late.fetch, slow: "js/admin.js", storage: { tg_code: { code: "CODE9", nick: "dilshod_228", at: Date.now() - 60000 } } });
  assert.equal(c.w.eval("user&&user.telegramId"), "228"); assert.deepEqual(late.done, ["CODE9"], "вход завершён, хотя скрипты грузились медленно");
  const old = authServer(); old.accepted = true;
  const b = await page({ fetch: old.fetch, storage: { tg_code: { code: "OLD", nick: "dilshod_228", at: Date.now() - 700000 } } });
  assert.equal(b.w.eval("user"), null); assert.equal(old.checks, 0);
});

test("удаление фото убирает все его копии, но не чужие снимки", async () => {
  const { w } = await page({});
  w.eval(`fb={db:{app:{options:{projectId:"p1"}}}};window.__rows=[["a",5,"Аня"],["b",5,"Аня"],["c",5,"Боб"],["d",6,"Аня"]];window.__del=[];window.__asked=0;
    FSTORE={doc:(d,c,id)=>id,deleteDoc:async id=>{if(window.__deny)throw Object.assign(new Error("Missing or insufficient permissions."),{code:"permission-denied"});__del.push(id)}};
    window.fetch=async(u,o)=>{__asked++;const q=JSON.parse(o.body).structuredQuery,ts=Number(q.where.fieldFilter.value.integerValue);
      return{ok:true,json:async()=>[{readTime:"x"},...__rows.filter(r=>r[1]===ts).map(r=>({document:{name:"projects/p1/databases/(default)/documents/memories/"+r[0],fields:{name:{stringValue:r[2]}}}}))]}}`);
  assert.equal(await w.eval('memDelete({_id:"a",ts:5,name:"Аня",url:"u1"})'), "");
  assert.deepEqual([...w.eval("__del")], ["a", "b"]);
  assert.match(await w.eval('window.__deny=1,window.__asked=0,memDelete({_id:"a",ts:5,name:"Аня",url:"u1"})'), /Нет прав|войди/);
  assert.equal(w.eval("__asked"), 0, "при отказе копии не ищем");
});

test("вход на заставке: шаги, отмена, сбой сервера и галочка", async () => {
  const s = authServer(), { w, d, errors } = await page({ fetch: s.fetch, splash: true });
  const nick = d.getElementById("spNickIn"), go = d.getElementById("spNickGo"), msg = () => d.getElementById("spNickErr"), box = msg().closest(".lg");
  nick.value = "abc"; go.click(); await wait(20);
  assert.match(msg().textContent, /от 5 до 32/); assert.equal(s.starts, 0);
  nick.value = "@Dilshod_228"; nick.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter" })); await wait(100);
  assert.ok(box.classList.contains("wait")); assert.match(msg().querySelector("a.lg-btn").href, /start=CODE1$/); assert.match(msg().textContent, /@Dilshod_228/);
  msg().querySelector(".lg-back").click(); await wait(50);
  assert.equal(box.classList.contains("wait"), false); assert.equal(go.disabled, false, "после отмены можно сразу ввести другой ник"); assert.equal(w.eval('LS.g("tg_code",null)'), null);
  go.click(); await wait(100);
  const link = msg().querySelector("a.lg-btn"), ok = w.fetch;
  w.fetch = async () => { throw new Error("offline") };
  for (let i = 0; i < 2; i++) { d.dispatchEvent(new w.Event("visibilitychange")); await wait(50) }
  assert.match(msg().querySelector(".lg-s").textContent, /не отвечает/); assert.equal(msg().querySelector("a.lg-btn"), link, "кнопка бота не пересоздаётся");
  w.fetch = ok; s.accepted = true; d.dispatchEvent(new w.Event("visibilitychange")); await wait(100);
  assert.equal(w.eval("user&&user.telegramId"), "228"); assert.match(d.querySelector(".lg-done").textContent, /Дилшод/);
  await wait(2100); assert.equal(d.querySelector(".lg-done"), null); assert.equal(d.getElementById("splash"), null); assert.deepEqual(errors, []);
});
test("вход: облако зависло — код не теряется, пока вход не закончен; знакомого пускаем без формы", async () => {
  const s = authServer(); s.accepted = true;
  const { w, d } = await page({ fetch: s.fetch });
  w.eval('authLogin=()=>new Promise(r=>{window.__go=r})');
  d.getElementById("nickIn").value = "dilshod_228"; d.getElementById("nickBtn").click(); await wait(100);
  assert.equal(w.eval("user"), null); assert.equal(w.eval('LS.g("tg_code",null).code'), "CODE1");
  w.eval("__go(true)"); await wait(50);
  assert.equal(w.eval("user.telegramId"), "228"); assert.equal(w.eval('LS.g("tg_code",null)'), null);
  const k = await page({ splash: true, storage: { user: { name: "Дилшод Б", username: "dilshod_228", telegramId: "228", verified: true } } });
  assert.equal(k.d.getElementById("spNickIn"), null); assert.match(k.d.getElementById("spIn").textContent, /Дилшод$/);
  k.d.getElementById("spIn").click(); await wait(1400); assert.equal(k.d.getElementById("splash"), null); assert.deepEqual(k.errors, []);
});

test("вкладка воспоминаний после очистки: старые фото не видны и не уходят из очереди, новые на месте", async () => {
  const old = { url: "https://x.supabase.co/old.jpg", name: "Аня", ts: 1797667208846, _cid: "o1" }, fresh = { url: "https://x.supabase.co/new.jpg", name: "Аня", ts: Date.now() + 1e9, _cid: "n1" };
  const { w, d, errors } = await page({ storage: { loc_memories: [old] } });
  assert.deepEqual([...w.eval('LOC("memories")')], []);
  w.go("photos");
  const draw = rows => { w.__rows = rows; w.eval('regs.filter(r=>r.col==="memories").forEach(r=>r.cb(__rows))') };
  draw([old]); assert.equal(d.querySelectorAll("#memGrid img").length, 0); assert.match(d.getElementById("memGrid").textContent, /Пока пусто/);
  draw([fresh, old]); assert.equal(d.querySelectorAll("#memGrid img").length, 1); assert.deepEqual(errors, []);
});
