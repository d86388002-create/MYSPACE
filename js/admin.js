/* ---------- админ-панель ----------
   Роль приходит из токена Firebase, который tg-auth выдаёт после проверки Telegram.
   Подмена переменных в консоли покажет пустую панель: данные и действия закрывает firestore.rules. */
const sha256=async t=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,"0")).join("");
const adminUnlocked=()=>hasRole();
const adminPanelOpen=()=>hasRole();
const admRole=()=>hasRole()?claims.role:"";
const admCard=nick=>C.admins.find(a=>nickOf(a[3])===nick);
const admName=()=>{if(!hasRole())return"";const a=admCard(claims.nick);return a?a[2]:"@"+claims.nick};
try{sessionStorage.removeItem("myspace_admin_unlocked");sessionStorage.removeItem("myspace_admin_role");sessionStorage.removeItem("myspace_admin_name")}catch(e){}
const admData={purchases:[],wall:[],memories:[],reports:[],letters:[],notifications:[],profiles:[]};let admSubs=null;let admNickSnippet="";
function admLog(action,detail){const a=LS.g("myspace_admin_journal",[]);a.unshift({at:Date.now(),by:admName()||"Администратор",action,detail:String(detail||"")});LS.s("myspace_admin_journal",a.slice(0,100));drawAdminJournal()}
function admTeamMarkup(){return C.admins.filter(a=>nickOf(a[3])).map(a=>`<div class="adm-team-row"><span class="adm-avatar">${esc(a[0])}</span><div><b>${esc(a[2])}</b><small>@${esc(nickOf(a[3]))} · ${esc(a[1])}</small></div></div>`).join("")}
function drawAdminJournal(){const box=$("admJournal");if(!box)return;const a=LS.g("myspace_admin_journal",[]);box.innerHTML="";if(!a.length){box.textContent="Пока действий нет. Решения модерации и публикации появятся здесь.";return}a.slice(0,60).forEach(x=>{const d=document.createElement("div");d.className="adm-item";const b=document.createElement("b"),p=document.createElement("p"),sm=document.createElement("small");b.textContent=x.action;p.textContent=x.detail;sm.textContent=(x.by||"Админ")+" · "+new Date(x.at).toLocaleString("ru-RU");d.append(b,p,sm);box.append(d)})}
function admSwitchView(name){$$("#admNav button").forEach(b=>b.classList.toggle("on",b.dataset.aview===name));$$("#admBody .adm-view").forEach(v=>v.classList.toggle("on",v.dataset.adminView===name));if(name==="journal")drawAdminJournal();if(name==="analytics")drawAdminAnalytics();if(name==="purchases")drawAdminPurchases();if(name==="moderation")renderAdminWordCats()}
const ADM_COLS=["wall","memories","reports","letters","notifications","profiles","purchases","aiFlags","chat","giveaways"];
function admSub(){
  if(admSubs||!adminPanelOpen()||!fb)return;
  admSubs=ADM_COLS.map(col=>fb.onSnapshot(fb.query(fb.collection(fb.db,col),fb.orderBy("ts","desc"),fb.limit(100)),sn=>{admData[col]=sn.docs.map(d=>({...d.data(),_id:d.id}));drawAdmin();if(col==="reports")drawAdminDesk()},()=>{}));
}
/* после выхода закрытые данные не остаются ни в подписках, ни в памяти */
function admUnsub(){if(!admSubs)return;admSubs.forEach(f=>{try{f()}catch(e){}});admSubs=null;Object.keys(admData).forEach(k=>{admData[k]=[]})}
async function adminDel(col,id){
  if(!adminPanelOpen())return;
  if(!fb){toast("Нет связи с Firebase");return}
  if(!confirm("Удалить запись? Это нельзя отменить."))return;
  try{const F=await fsMod();await F.deleteDoc(F.doc(fb.db,col,id));admLog("Удалена запись",col+" · "+id);toast("Удалено ✓")}catch(e){toast(errText(e))}
}
async function adminResolveReport(id){if(!adminPanelOpen()||!fb)return;if(!confirm("Отметить жалобу как решённую?"))return;try{const F=await fsMod();await F.updateDoc(F.doc(fb.db,"reports",id),{status:"resolved",resolvedAt:Date.now(),resolvedBy:admName()||"admin"});admLog("Жалоба решена",id);toast("Жалоба отмечена решённой ✓")}catch(e){toast(errText(e))}}

function drawAdminVisits(){const st=$("admVisitStats"),ls=$("admVisitList");if(!st||!ls)return;
  const m=new Map();(typeof activityRows!=="undefined"?activityRows:[]).forEach(r=>{if(!r||!r.uid)return;let a=m.get(r.uid);if(!a){a={tg:String(r.uid).indexOf("tg_")===0,name:r.name||"Участник",username:r.username||"",days:new Set(),actions:0,xp:0,streak:0,last:0};m.set(r.uid,a)}
    addActivity(a,r)});
  const all=[...m.values()].sort((a,b)=>b.last-a.last),tg=all.filter(a=>a.tg).length,today=new Date().toLocaleDateString("sv"),td=all.filter(a=>a.days.has(today)).length;
  const vis=all.reduce((n,a)=>n+a.days.size,0),act=all.reduce((n,a)=>n+a.actions,0);
  st.innerHTML=[[all.length,"человек зашло"],[tg,"через Telegram"],[td,"сегодня"],[vis,"визитов"],[act,"действий"]].map(x=>"<div><b>"+x[0]+"</b><span>"+x[1]+"</span></div>").join("");
  ls.innerHTML=all.length?all.slice(0,100).map(a=>'<div style="padding:9px 0;border-bottom:1px solid var(--ln)"><b>'+esc(a.name)+'</b> '+(a.tg?'<span class="muted">✈️ '+(a.username?'@'+esc(a.username):'')+' · вход через Telegram</span>':'<span class="muted">без Telegram</span>')+'<div class="muted" style="font-size:12px">📅 '+a.days.size+' виз. · ⚡ '+a.actions+' действий · ⭐ '+a.xp+' XP · последний раз: '+(a.last?new Date(a.last).toLocaleString("ru-RU"):"—")+'</div></div>').join(""):'<p class="muted">Пока никто не заходил.</p>'}
function drawAdminAnalytics(){drawAdminVisits();const box=$("admAnalytics");if(!box)return;const vals=[ ["Пожелания участников",admData.wall.length],["Личные письма",admData.letters.length],["Фото и воспоминания",admData.memories.length],["Жалобы всего",admData.reports.length],["Нерешённые жалобы",admData.reports.filter(x=>x.status!=="resolved").length],["Объявления",admData.notifications.length],["Публичные профили",admData.profiles.length] ];const max=Math.max(1,...vals.map(x=>x[1]));box.innerHTML=vals.map(x=>`<div class="adm-metric"><b>${x[1]}</b><span>${x[0]}</span><div class="adm-bar"><i style="width:${Math.max(3,x[1]/max*100)}%"></i></div></div>`).join("");$("admDataState").textContent=fb?(live?"Подключение Firebase активно · данные обновляются автоматически":"Firebase подключён или ожидает синхронизации"):("Локальный режим · Firebase не подключён") }
function drawAdminPurchases(){const st=$("admBuyStats"),ls=$("admBuyList");if(!st||!ls||!adminPanelOpen())return;
  const a=admData.purchases||[],sum=a.reduce((n,x)=>n+(Number(x.price)||0),0),who=new Set(a.map(x=>x.uid)).size,ch=a.filter(x=>x.chest).length;
  st.innerHTML=[[a.length,"покупок"],[sum,"XP потрачено"],[who,"покупателей"],[ch,"сундуков"]].map(x=>"<div><b>"+x[0]+"</b><span>"+x[1]+"</span></div>").join("");
  $("admBuySplit").textContent="Делим на троих (Дилшод, Лена, Таня): по "+Math.round(sum/3)+" XP на каждого. Все покупки видят все трое.";
  ls.innerHTML=a.length?a.slice().sort((x,y)=>(y.ts||0)-(x.ts||0)).slice(0,100).map(x=>'<div style="padding:9px 0;border-bottom:1px solid var(--ln)"><b>'+esc(x.item||"?")+'</b> <span class="muted">'+(x.chest?"🎁 из сундука · ":"")+esc(x.cat||"")+' · '+(Number(x.price)||0)+' XP</span><div class="muted" style="font-size:12px">'+esc(x.name||"Гость")+(x.username?" · @"+esc(x.username):"")+" · "+(x.ts?new Date(x.ts).toLocaleString("ru-RU"):"")+"</div></div>").join(""):'<p class="muted">Покупок пока нет.</p>'}
function drawAdmin(){try{drawAdminPurchases()}catch(e){}
  const root=$("admStats");if(!root)return;
  if(!adminPanelOpen()){root.innerHTML="";return}
  const pending=admData.reports.filter(x=>x.status!=="resolved").length;
  root.innerHTML=[[pending,"жалоб ждут"],[(admData.aiFlags||[]).length,"флагов ИИ"],[admData.letters.length,"личных писем"],[admData.wall.length,"пожеланий"],[admData.memories.length,"фото"],[admData.profiles.length,"профилей"]].map(x=>"<div><b>"+x[0]+"</b><span>"+x[1]+"</span></div>").join("");
  $("admPendingCount").textContent=pending+" ожидают";
  const list=(id,col,arr,title,sub,kind)=>{const b=$(id);if(!b)return;b.innerHTML="";if(!arr.length){b.textContent="Здесь пока пусто.";return}
    arr.slice(0,50).forEach(x=>{const d=document.createElement("div");d.className="adm-item";const h=document.createElement("b"),p=document.createElement("p"),sm=document.createElement("small");h.textContent=title(x);p.textContent=sub(x);sm.textContent=x.ts?new Date(x.ts).toLocaleString("ru-RU"):"Дата не указана";d.append(h,p,sm);if(kind==="report"){const st=document.createElement("span");st.className="adm-status"+(x.status==="resolved"?" done":"");st.textContent=x.status==="resolved"?"РЕШЕНО":"ТРЕБУЕТ ВНИМАНИЯ";d.append(st)}
      const actions=document.createElement("div");actions.className="adm-item-actions";if(kind==="report"&&x._id&&x.status!=="resolved"){const ok=document.createElement("button");ok.textContent="✓ Решено";ok.onclick=()=>adminResolveReport(x._id);actions.append(ok)}if(x._id){const bt=document.createElement("button");bt.className="danger";bt.textContent="Удалить";bt.onclick=()=>adminDel(col,x._id);actions.append(bt)}if(actions.children.length)d.append(actions);b.append(d)})};
  list("admReports","reports",admData.reports,r=>String(r.subject||"Обращение"),r=>String(r.details||"")+" · "+(r.author||"Участник"),"report");
  list("admLetters","letters",admData.letters,r=>({complaint:"🚩 Жалоба",thanks:"💜 Благодарность",idea:"💡 Идея",wish:"🌠 Желание"}[r.type]||"✉️ Личное письмо")+" · "+(r.name||"Аноним"),r=>String(r.text||""),"letter");
  list("admWishes","wall",admData.wall,x=>String(x.name||"Участник"),x=>String(x.text||""),"wall");
  list("admAiFlags","aiFlags",admData.aiFlags||[],x=>String(x.author||"Участник")+" · уровень "+String(x.level||"?"),x=>String(x.text||"")+(x.hits?" · [маты: "+x.hits+"]":"")+(x.where?" · ("+x.where+")":""),"flag");
  list("admMem","memories",admData.memories,x=>String(x.name||"Участник"),x=>String(x.text||"(без описания)"),"memory");
  list("admNotices","notifications",admData.notifications,x=>String(x.title||"Объявление"),x=>String(x.text||""),"notice");
  $("admTeamList").innerHTML=admTeamMarkup();if($("admOwnerTeam"))$("admOwnerTeam").innerHTML=admTeamMarkup();
  drawAdminAnalytics();
}
function syncAdminUI(){
  const open=adminUnlocked(),own=admRole()==="owner";
  if(!$ ("admTab"))return;
  $("admTab").classList.remove("hide");
  $("admTab").classList.toggle("admin-visible",open);
  if(!open)$ ("admTab").innerHTML="<b>🔐</b>Админка";
  $("admGate").classList.toggle("hide",open);
  $("admBody").classList.toggle("hide",!open);
  $("admGateInfo").textContent=claims&&claims.role?"Сессия администратора старше 30 дней. Выйди и войди через Telegram ещё раз.":user?"Ты вошёл как @"+(nickOf(user.username)||user.name)+". У этого аккаунта нет прав администратора.":"Войди через Telegram. Панель откроется сама, если у тебя есть права.";
  $("admUnlock").classList.toggle("hide",!!user);
  if(open){
    const owner=admRole()==="owner";
    $("admWelcomeName").textContent="Добро пожаловать, "+(admName()|| (owner?"Дилшод":"администратор"))+"!";
    $("admWelcomeRole").textContent=owner?"👑 ВЛАДЕЛЕЦ · ПОЛНЫЙ ДОСТУП":"🛡 АДМИНИСТРАТОР · МОДЕРАЦИЯ";
    {const a=admCard(claims.nick);$("admRoleIcon").textContent=owner?"👑":(a&&a[0])||"🛡"}
    $("admTab").innerHTML="<b>🛡</b>"+(owner?"Владелец":admName()||"Моя панель");
    try{const ue=$("admUid");if(ue)ue.textContent=fbUid||"—"}catch(e){}
  }
  $("admOwnerNav").classList.toggle("hide",!own);
  if(!own&&$("admNav").querySelector("[data-aview=owner]").classList.contains("on"))admSwitchView("overview");
  if(open){admSub();drawAdminTasks();$("admTeamList").innerHTML=admTeamMarkup();drawAdminJournal();}
  if(!open)admUnsub();
  drawAdmin();
}
mb(()=>{const _b=$("admLockNow");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=async()=>{await authLogout();user=null;LS.s("user",null);renderHead();renderProfile();go("home");toast("Ты вышел из аккаунта 🔒")}});
mb(()=>{const _b=$("admUnlock");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>$("me").click()});

mb(()=>{const _b=$("admCheck");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>{
  const out=$("admCheckOut");if(!adminPanelOpen()||admRole()!=="owner")return;
  const v=$("admNick").value.trim().replace(/^https?:\/\/t\.me\//i,"").replace(/^@/,"").toLowerCase();
  out.classList.remove("err");$("admCopyNick").classList.add("hide");
  if(!/^[a-z][a-z0-9_]{4,31}$/.test(v)){out.classList.add("err");out.textContent="Ник: 5–32 символа, латиница, цифры и _";return}
    admNickSnippet="insert into public.club_admins (nick, role, name) values ('"+v+"', 'admin', '"+v+"') on conflict (nick) do nothing;";out.textContent="Скопируй команду и выполни в Supabase → SQL Editor. Права появятся при следующем входе @"+v+": "+admNickSnippet;$("admCopyNick").classList.remove("hide");admLog("Подготовлена команда для нового администратора","@"+v);
};});
mb(()=>{const _b=$("admCopyNick");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=async()=>{try{await navigator.clipboard.writeText(admNickSnippet);toast("Команда скопирована ✓")}catch(e){toast("Скопируй команду из сообщения вручную")}};});
mb(()=>{const _b=$("admNav");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.addEventListener("click",e=>{const b=e.target.closest("[data-aview]");if(b&&!b.classList.contains("hide"))admSwitchView(b.dataset.aview)});});
mb(()=>{const _b=$("adminDelByCats");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=adminDelByCats;});mb(()=>{const _b=$("adminStartGiveaway");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=startGiveaway;});
mb(()=>{const _b=$("admMaint5");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>maintSet(5);});mb(()=>{const _b=$("admMaint15");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>maintSet(15);});mb(()=>{const _b=$("admMaint60");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>maintSet(60);});mb(()=>{const _b=$("admMaintOff");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>maintSet(0);});
function updateChatClearBtn(){const b=$("chatClear");if(b)b.style.display=adminPanelOpen()?"inline-block":"none"}
document.addEventListener("click",e=>{const b=e.target.closest("[data-admin-view-jump]");if(b)admSwitchView(b.dataset.adminViewJump)});
mb(()=>{const _b=$("admLogClear");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>{if(!confirm("Очистить локальный журнал действий?"))return;LS.s("myspace_admin_journal",[]);drawAdminJournal();toast("Журнал очищен")};});
mb(()=>{const _an=$("annSend");if(!_an||_an.dataset.b)return;_an.dataset.b="1";_an.onclick=async()=>{
  if(!adminPanelOpen())return;
  const title=$("annTitle").value.trim().slice(0,80),text=$("annText").value.trim().slice(0,300);
  if(!title||!text){$("annMsg").textContent="Заполни заголовок и текст.";return}
  $("annSend").disabled=true;
  const ok=await add("notifications",{title,text,ts:Date.now()});
  $("annMsg").textContent=ok?"Опубликовано ✓":(lastErr||"Не удалось опубликовать.");
  if(ok){admLog("Опубликовано объявление",title);$("annTitle").value="";$("annText").value=""}
  $("annSend").disabled=false};;});


const ADMIN_TASKS=["Проверить новые жалобы и ответить спокойно","Проверить стену на спам и оскорбления","Посмотреть новые фото и подписи","Ответить участникам, которым нужна помощь","Опубликовать важное объявление, если есть новости","Проверить активность и поблагодарить активных участников"];
function drawAdminTasks(){const box=$("admTasks");if(!box)return;const key="admTasks_"+today(),done=LS.g(key,[]);box.innerHTML="";ADMIN_TASKS.forEach((label,i)=>{const row=document.createElement("label");row.className="chk-row";const cb=document.createElement("input");cb.type="checkbox";cb.checked=done.includes(i);cb.addEventListener("change",()=>{const a=LS.g(key,[]);const n=cb.checked?[...new Set(a.concat(i))]:a.filter(x=>x!==i);LS.s(key,n);admLog(cb.checked?"Задача выполнена":"Задача возвращена",label);});const tx=document.createElement("span");tx.textContent=label;row.append(cb,tx);box.append(row)})}
mb(()=>{const _b=$("admTasksReset");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>{LS.s("admTasks_"+today(),[]);drawAdminTasks();toast("Список задач обновлён")};});
document.addEventListener("click",e=>{const b=e.target.closest("[data-admin-jump]");if(!b)return;if(!adminPanelOpen()){toast("Сначала открой панель: войди через Telegram");return}const target=b.dataset.adminJump;if(target==="announce"){$("annTitle").scrollIntoView({behavior:"smooth",block:"center"});$("annTitle").focus()}else{$("adm"+(target==="mem"?"Mem":target[0].toUpperCase()+target.slice(1))).scrollIntoView({behavior:"smooth",block:"center"})}});
