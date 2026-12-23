/* ---------- больше жизни: задания, вопрос дня, реакции, мемори, темы ---------- */
const ld=ts=>new Date(ts).toLocaleDateString("sv");
{const cf=confetti;confetti=function(...a){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}return cf(...a)};
  const rx=drawRx;drawRx=function(){rx();try{drawDQ()}catch(e){}}}
const QUESTS=[["🎁","Забрать ежедневный бонус","home",()=>!!user&&LS.g(dailyKey(),{}).last===today()],["🎡","Крутнуть колесо судьбы","play/wheel",()=>ld(LS.g("wheelAt",0))===today()],["💌","Написать на стену","feed/wall",()=>ld(LS.g("wallLast",0))===today()]];
let qSig="";
function drawQuests(){
  if(!$("t-home").classList.contains("on"))return;
  const st=QUESTS.map(q=>!!q[3]()),n=st.filter(Boolean).length,claimed=LS.g("questDone","")===today(),b=$("qClaim"),sig=st.join()+claimed;
  if(sig===qSig)return;qSig=sig;
  $("qList").innerHTML=QUESTS.map((q,i)=>'<button class="opt'+(st[i]?" good":"")+'" data-go="'+q[2]+'"><span>'+q[0]+" "+esc(q[1])+(st[i]?" ✓":"")+"</span></button>").join("");
  $("qBar").style.width=n/QUESTS.length*100+"%";
  b.disabled=claimed||n<QUESTS.length;b.textContent=claimed?"Сундук открыт ✓":n<QUESTS.length?"Выполнено "+n+" из "+QUESTS.length:"Открыть сундук 🎁"}
$("qClaim").onclick=e=>{if(LS.g("questDone","")===today())return;LS.s("questDone",today());confetti(e.clientX,e.clientY,["🎁","✨","⭐"]);xp(30);drawQuests()};
setInterval(drawQuests,2000);
const DQ=[["Что лучше в чате?",["Мемы 😂","Голосовые 🎤","Стикеры 🎭"]],["Утро или ночь?",["Утро ☀️","Ночь 🌙"]],["Чай или кофе?",["Чай 🍵","Кофе ☕"]],["Лето или зима?",["Лето 🌴","Зима ❄️"]],["Какие сухарики?",["Холодец 🥨","Бекон 🥓","Сыр 🧀"]],["Что важнее в друзьях?",["Юмор 😄","Поддержка 💜","Честность 🔥"]],["Как лучше встречаться?",["Онлайн 💻","Вживую 🤝"]]];
function drawDQ(){
  const q=DQ[Math.floor(new Date(today()).getTime()/864e5)%DQ.length],id="dq"+today().replace(/-/g,""),cn=VC[id]||[],total=q[1].reduce((a,_,i)=>a+(cn[i]||0),0),v=votedP(id),b=$("dqBox");
  b.innerHTML="<h3>"+esc(q[0])+"</h3>";
  q[1].forEach((o,i)=>{const x=document.createElement("button"),pc=total?Math.round((cn[i]||0)/total*100):0;x.className="opt"+(v===i?" mine":"");
    x.innerHTML='<i style="width:'+(v!==null?pc:0)+'%"></i><span>'+esc(o)+(v!==null?" · "+pc+"%":"")+"</span>";
    x.onclick=()=>{if(votedP(id)!==null||needAuth())return;LS.s("vote_"+id,i);(VC[id]=VC[id]||[])[i]=(VC[id][i]||0)+1;drawDQ();xp(5);unlock("vote");vote(id,i)};b.appendChild(x)});
  const s=document.createElement("small");s.textContent=v===null?"Ответь, чтобы увидеть, что думают другие":"Голосов: "+total;b.appendChild(s)}
{const g=$("wGrid"),hs=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h).toString(36)};
  const addRx=()=>{let n=0;$$(".sticky",g).forEach(d=>{const p=d.querySelector("p");if(!p||d.querySelector(".rx"))return;d.insertAdjacentHTML("beforeend",rxHTML("w"+hs(p.textContent)));n++});if(n)drawRx()};
  new MutationObserver(addRx).observe(g,{childList:true});addRx()}
{const E8=["🥨","💜","🔥","⭐","🎧","🌷","⚡","🎄"];let first=null,lock=false,moves=0,pairs=0;
  const best=()=>LS.g("mmBest",0),showBest=()=>{$("mmBest").textContent=best()||"–"};
  function newGame(){const a=[...E8,...E8].sort(()=>Math.random()-.5);first=null;lock=false;moves=0;pairs=0;$("mmMoves").textContent=0;$("mmMsg").textContent="";
    $("mmGrid").innerHTML=a.map((e,i)=>'<button class="mm" data-e="'+e+'" aria-label="Карточка '+(i+1)+'"><span>'+e+"</span></button>").join("");showBest()}
  mb(()=>{const _b=$("mmGrid");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=ev=>{const c=ev.target.closest(".mm");if(!c||lock||c===first||c.classList.contains("ok"))return;c.classList.add("up");
    if(!first){first=c;return}
    moves++;$("mmMoves").textContent=moves;
    if(first.dataset.e===c.dataset.e){first.classList.add("ok");c.classList.add("ok");first=null;pairs++;
      if(pairs===E8.length){const b=best();if(!b||moves<b){LS.s("mmBest",moves);showBest()};$("mmMsg").textContent="Победа за "+moves+" ходов 🎉";confetti(...mid());xp(Math.max(5,25-moves))}}
    else{lock=true;const f=first;first=null;setTimeout(()=>{f.classList.remove("up");c.classList.remove("up");lock=false},700)}};});
  window.__mmInit=function(){try{const b=$("mmNew");if(!b||b.dataset.i)return;b.dataset.i="1";b.onclick=newGame;newGame()}catch(e){}};if($("mmNew"))window.__mmInit()}
{const T=["Какой был твой самый смешной момент в чате?","Если бы чат был страной, как бы она называлась?","Какую песню включить на всех?","Что вкусное ты ел(а) сегодня?","Кому в чате хочешь сказать «спасибо»?","Какой фильм этого года тебе понравился больше всех?","Какую суперспособность выбрал(а) бы?","Что бы ты сделал(а) с выходным в 48 часов?","Какая у тебя самая странная привычка?","Куда бы поехал(а) прямо сейчас?"];let ti=-1;
  const next=()=>{let n;do{n=Math.floor(Math.random()*T.length)}while(n===ti);ti=n;$("topicBox").textContent=T[n]};
  $("topicBtn").onclick=()=>{next();xp(1,true)};
  $("topicCopy").onclick=async()=>{if(ti<0)next();try{await navigator.clipboard.writeText(T[ti]);toast("Скопировано: вставь в чат 💬")}catch(x){toast("Не удалось скопировать")}}}
onGo((t,sub,asked)=>{
  if(t==="feed"&&sub==="news"){LS.s("noticeReadAt",Date.now());updateNoticeBadges()}
  if(asked==="people/friends")setTimeout(()=>{const e=$("friHead");if(e)e.scrollIntoView({behavior:"smooth",block:"start"})},120);
  drawQuests()});
document.addEventListener("click",e=>{if(e.target.closest('.seg button[data-p="news"]')){LS.s("noticeReadAt",Date.now());updateNoticeBadges()}});
drawQuests();drawDQ();

/* ---------- MC-монеты (2027): балансы, посев для админов ---------- */
const MC_IDS=["bronze","silver","gold","diamond"];
const MC_META={bronze:{icon:"🥉",name:"Бронза"},silver:{icon:"🥈",name:"Серебро"},gold:{icon:"🥇",name:"Золото"},diamond:{icon:"💎",name:"Алмаз"}};
const mcFmt=n=>String(Math.max(0,n|0)).replace(/\B(?=(\d{3})+(?!\d))/g," ");
function mcIsAdmin(){return isCommunityAdmin()}
function mcBal(){
  let b=null;try{b=JSON.parse(localStorage.getItem("mcBal")||"null")}catch(e){b=null}
  if(!b||typeof b!=="object")b={bronze:0,silver:0,gold:0,diamond:0,seeded:0};
  if(!b.seeded&&mcIsAdmin()){MC_IDS.forEach(id=>b[id]=5000);b.seeded=1}
  try{localStorage.setItem("mcBal",JSON.stringify(b))}catch(e){}
  return b
}
function mcPay(id,n){const b=mcBal();if((b[id]||0)<n)return false;b[id]=(b[id]||0)-n;try{localStorage.setItem("mcBal",JSON.stringify(b))}catch(e){}drawMcBar();return true}
function mcGrid(){const b=mcBal();return MC_IDS.map(id=>{const m=MC_META[id];return '<div><i>'+m.icon+'</i><b>'+mcFmt(b[id]||0)+'</b><span>'+m.name+'</span></div>'}).join("")}
function drawMcBar(){try{const el=document.getElementById("mcBar");if(!el)return;const b=mcBal();el.innerHTML=MC_IDS.map(id=>{const m=MC_META[id];return '<button class="mcw" type="button" title="Открыть кошелёк"><i>'+m.icon+'</i><b>'+mcFmt(b[id]||0)+'</b></button>'}).join("")}catch(e){}}
drawMcBar();
function mcAdd(id,n){const b=mcBal();b[id]=Math.max(0,(b[id]||0)+n);try{localStorage.setItem("mcBal",JSON.stringify(b))}catch(e){}drawMcBar()}
/* задания за монеты: вход дня, чат, XP — ежедневно; розыгрыш — авто */
const MC_TASKS=[
 {id:"daily",coin:"bronze",n:100,title:"Вход дня",desc:"Просто зайди на сайт сегодня"},
 {id:"chat",coin:"bronze",n:50,title:"Сообщение в чат",desc:"Напиши что-нибудь в общий чат сегодня"},
 {id:"xp",coin:"silver",n:150,title:"Заработай XP",desc:"Получи любые XP сегодня"}
];
const mcTKey=id=>"mcT_"+id;
function mcTaskState(t){
  const done=LS.g(mcTKey(t.id),"")===today();
  let ready=false;
  if(t.id==="daily")ready=!done;
  if(t.id==="chat")ready=LS.g("mcF_chat","")===today();
  if(t.id==="xp")ready=LS.g("mcF_xp","")===today();
  return{done,ready:ready&&!done}
}
function drawMcTasks(){
  const el=document.getElementById("mcTasks");if(!el)return;
  let won=0;try{won=giveaways.filter(g=>g.status==="ended"&&user&&g.winner===activityId()).length}catch(e){won=0}
  el.innerHTML=MC_TASKS.map(t=>{const st=mcTaskState(t),m=MC_META[t.coin];
    return '<div class="mct"><i>'+m.icon+'</i><div><b>'+t.title+' · +'+t.n+' '+m.icon+'</b><small>'+t.desc+'</small></div><button class="btn'+(st.done?" alt":"")+'" data-mct="'+t.id+'">'+(st.done?"✓ Получено":st.ready?"Забрать":"Не готово")+'</button></div>'
  }).join("")
  +'<div class="mct"><i>🥇</i><div><b>Победа в розыгрыше · +500 🥇</b><small>Начисляется победителю автоматически</small></div><span class="pill" style="flex:none">'+(won?"✓ Есть":"Ждёт удачи")+'</span></div>';
}
function mcTaskClaim(id){
  const t=MC_TASKS.find(x=>x.id===id);if(!t)return;
  const st=mcTaskState(t),m=MC_META[t.coin];
  if(st.done){toast("Уже получено сегодня ✓");return}
  if(!st.ready){
    toast(t.id==="chat"?"Сначала напиши сообщение в общий чат":t.id==="xp"?"Сначала заработай любые XP — и возвращайся":"Пока не готово");
    return}
  LS.s(mcTKey(t.id),today());
  mcAdd(t.coin,t.n);
  toast("+"+t.n+" "+m.icon+" "+m.name+" ✓");
  confetti(innerWidth/2,innerHeight*.4,[m.icon,"✨"]);
  drawMcTasks()
}
/* ---------- жалобы лично владельцу + магазин XP для аватара ---------- */
async function toOwner(type,text){
  if(!C.authUrl||Date.now()-LS.g("repLast",0)<30000)return false;
  try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),12000);
    const r=await fetch(String(C.authUrl).replace(/\/+$/,"")+"/letter",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type,text:String(text).slice(0,800),anon:false,name:(curName()||"Аноним").replace("@","").slice(0,40),username:String(user&&user.username||"").slice(0,33)}),signal:ctl.signal});
    clearTimeout(tm);const d=await r.json();if(d.ok)LS.s("repLast",Date.now());return !!d.ok}catch(e){return false}}
const FR=[["gold","Золото",40],["rose","Роза",50],["ice","Лёд",60],["neon","Неон",70],["flame","Огонь",90],["royal","Королевская",150],["emerald","Изумруд",55],["lava","Лава",80],["crystal","Кристалл",95],["shadow","Тень",65],["rainbow","Радуга",130],["sun","Солнце",110],["ny","Новогодняя",0]];
const BD=[["💜",30],["🌷",30],["⭐",35],["⚡",40],["🎧",40],["🔥",50],["🦋",60],["👑",120],["🎮",45],["🍀",45],["🌙",50],["☀️",50],["🚀",70],["🐉",90],["💎",100],["🌈",110],["🎄",0]];
const BG=[["mint","Мята"],["lav","Лаванда"],["peach","Персик"],["night","Ночь"],["lime","Лайм"],["fire","Закат"]],BG_COST=25;
const FX=[["pulse","Пульс",70],["shine","Блеск",80],["aura","Аура",100]];
const PH=[["sunset","Закат","🌅","#ff9966","#ff5e62"],["space","Космос","🌌","#0f2027","#6a3df0"],["ocean","Океан","🌊","#2193b0","#6dd5ed"],["forest","Лес","🌲","#134e5e","#71b280"],["sakura","Сакура","🌸","#ee9ca7","#ffdde1"],["neon","Неон-город","🌃","#41295a","#e0439c"],["desert","Пустыня","🏜️","#f6d365","#fda085"],["mount","Горы","🏔️","#4b6cb7","#182848"],["rain","Дождь","🌧️","#4e5d78","#232c3d"],["coffee","Кофе","☕","#8e5b3a","#3b2314"],["planet","Планета","🪐","#1d2671","#c33764"],["garden","Сад","🌻","#a8e063","#56ab2f"]],PH_COST=45,OWN_COST=30,CHEST=40;
const TT=[["tea","Чайный мастер",50],["owl","Ночная сова",60],["warm","Тёплый человек",70],["soul","Душа компании",80],["meme","Мемный король",90],["laugh","Главный по смеху",100],["legend","Легенда чата",150],["vip","VIP MYSPACE",200],["ny2027","С Новым 2027",0]];
const ITEMS=[];
FR.forEach(f=>ITEMS.push({cat:"frame",id:f[0],key:"f_"+f[0],name:f[1],price:f[2]}));
BD.forEach(b=>ITEMS.push({cat:"badge",id:b[0],key:"b_"+b[0],name:b[0],price:b[1]}));
BG.forEach(g=>ITEMS.push({cat:"bg",id:g[0],key:"g_"+g[0],name:g[1],price:BG_COST}));
FX.forEach(f=>ITEMS.push({cat:"fx",id:f[0],key:"x_"+f[0],name:f[1],price:f[2]}));
PH.forEach(p=>ITEMS.push({cat:"photo",id:p[0],key:"p_"+p[0],name:p[1],price:PH_COST}));
ITEMS.push({cat:"photo",id:"own",key:"own",name:"Своё фото",price:OWN_COST});
TT.forEach(t=>ITEMS.push({cat:"title",id:t[0],key:"t_"+t[0],name:t[1],price:t[2]}));
const THM=[["neon","Неон","#ff3df2","#3dffe8"],["ocean","Океан","#3d8bff","#3dffd9"],["sunset","Закат","#ff7a3d","#ff3d8b"],["forest","Лес","#3dff8b","#d9ff3d"],["gold","Золото","#ffc93d","#ff8a3d"],["ice","Лёд","#8ad9ff","#d9c9ff"]];
const NK=[["rose","Розовый","#ff6fb5"],["sky","Голубой","#4de1ff"],["lime","Лайм","#9dff4d"],["gold","Золотой","#ffd24d"],["fire","Огненный","#ff6a3d"],["lilac","Сиреневый","#c49bff"]];
const SHOPST=[["fire","🔥"],["star","⭐"],["crown","👑"],["heart","💜"],["cool","😎"],["rocket","🚀"],["moon","🌙"],["clover","🍀"],["ghost","👻"],["diamond","💎"]];
THM.forEach(t=>ITEMS.push({cat:"theme",id:t[0],key:"th_"+t[0],name:"Тема "+t[1],price:300}));
NK.forEach(n=>ITEMS.push({cat:"nick",id:n[0],key:"nk_"+n[0],name:"Ник: "+n[1],price:150}));
SHOPST.forEach(x=>ITEMS.push({cat:"status",id:x[0],key:"st_"+x[0],name:"Статус "+x[1],price:80}));
const CATS=[["theme","Темы сайта","ТЕМЫ САЙТА · МЕНЯЮТ ЦВЕТА ВСЕГО САЙТА"],["nick","Цвет ника","ЦВЕТ ТВОЕГО НИКА"],["status","Статусы","ЭМОДЗИ-СТАТУС РЯДОМ С ИМЕНЕМ"],["frame","Рамки","РАМКИ"],["badge","Значки","ЗНАЧКИ НА АВАТАР"],["bg","Фоны","ФОН АВАТАРА"],["fx","Эффекты","ЭФФЕКТЫ"],["photo","Фото","ФОТО НА АВАТАР"],["title","Титулы","ТИТУЛЫ"]];
/* MC-товары: покупаются за монеты MC (каждый — за свою монету), не за XP */
TT.push(["mct","MC Золото",0]);
NK.push(["mcs","Серебро MC","#c9d4e8"]);
SHOPST.push(["mcb","🥉"]);
THM.push(["mcd","Алмаз","#7dd3ff","#b388ff"]);
CATS.unshift(["mcc","MC-товары","ПОКУПАЮТСЯ ЗА МОНЕТЫ MC · СПИСЫВАЮТСЯ НЕ С XP"]);
ITEMS.push(
 {cat:"status",id:"mcb",key:"st_mcb",name:"Статус MC Бронза",price:0,mc:{coin:"bronze",price:500}},
 {cat:"nick",id:"mcs",key:"nk_mcs",name:"Ник: Серебро MC",price:0,mc:{coin:"silver",price:750}},
 {cat:"title",id:"mct",key:"t_mct",name:"Титул MC Золото",price:0,mc:{coin:"gold",price:1000}},
 {cat:"theme",id:"mcd",key:"th_mcd",name:"Тема Алмаз",price:0,mc:{coin:"diamond",price:1500}}
);
const sceneUrl=p=>"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+p[3]+'"/><stop offset="1" stop-color="'+p[4]+'"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><text x="50" y="68" font-size="52" text-anchor="middle">'+p[2]+'</text></svg>');
let spent=LS.g("spent",0),inv=LS.g("inv",[]),eq=LS.g("eq",{}),shopCat="all";
function applyFx(){try{const r=document.documentElement,t=THM.find(x=>x[0]===eq.theme);
  if(t){r.style.setProperty("--ac",t[2]);r.style.setProperty("--ac2",t[3])}else{r.style.removeProperty("--ac");r.style.removeProperty("--ac2")}
  const n=NK.find(x=>x[0]===eq.nick);if(n)r.style.setProperty("--nick",n[2]);else r.style.removeProperty("--nick");
  document.querySelectorAll("#me>span:last-child,#hi").forEach(e=>e.classList.toggle("nickc",!!n))}catch(e){}}
const statusOf=()=>{const x=SHOPST.find(v=>v[0]===eq.status);return x?" "+x[1]:""};
const bal=()=>Math.max(0,xpv-spent);
const dealKey=()=>{const paid=ITEMS.filter(i=>i.price>0);let h=0;for(const c of today())h=(h*31+c.charCodeAt(0))|0;return (paid[Math.abs(h)%paid.length]||ITEMS[0]).key};
const priceOf=it=>it.key===dealKey()&&!inv.includes(it.key)?Math.round(it.price*.7):it.price;
function decoOf(o){try{o=o||{};let attr="",photo="",title="";
  const fr=FR.find(f=>f[0]===o.frame),bd=BD.find(b=>b[0]===o.badge),bg=BG.find(b=>b[0]===o.bg),fx=FX.find(f=>f[0]===o.fx),ph=PH.find(p=>p[0]===o.photo),tt=TT.find(t=>t[0]===o.title);
  if(fr)attr+=' data-fr="'+fr[0]+'"';if(bd)attr+=' data-bd="'+bd[0]+'"';if(bg)attr+=' data-bg="'+bg[0]+'"';if(fx)attr+=' data-fx="'+fx[0]+'"';
  if(tt)title=tt[1];
  if(ph)photo='<img src="'+sceneUrl(ph)+'" alt="">';
  else if(o.photo==="own"&&o.mine){const u=LS.g("ownPhoto","");if(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u))photo='<img src="'+u+'" alt="">'}
  return{attr,photo,title}}catch(e){return{attr:"",photo:"",title:""}}}
const decoNow=()=>decoOf(Object.assign({},eq,{mine:1}));
const pubDeco=()=>({frame:eq.frame||"",badge:eq.badge||"",bg:eq.bg||"",fx:eq.fx||"",title:eq.title||"",photo:eq.photo&&eq.photo!=="own"?eq.photo:""});
const refreshAv=()=>{renderHead();applyFx();renderProfile();drawShop()};
applyFx();
function equip(cat,id){eq=Object.assign({},eq);if(eq[cat]===id)delete eq[cat];else eq[cat]=id;LS.s("eq",eq);refreshAv()}
function recordPurchase(n,key,chest){try{const it=ITEMS.find(i=>i.key===key),c=it&&CATS.find(x=>x[0]===it.cat);
  add("purchases",{uid:activityId(),name:String(user&&(user.name||user.username)||"Гость").slice(0,48),username:String(user&&user.username||"").slice(0,40),item:it?it.name:String(key),cat:c?c[1]:"",price:Number(n)||0,chest:!!chest,ts:Date.now()},undefined,{quiet:true})}catch(e){}}
/* траты уменьшают баланс, но не уровень: xpv не трогаем */
function spendXp(n,why){spent+=n;LS.s("spent",spent);try{WAL.add(-n,why);const b=$("walletBal");if(b)b.textContent=bal()}catch(e){}}
function pay(n,key,chest){recordPurchase(n,key,chest);const it=ITEMS.find(i=>i.key===key);spendXp(n,chest?"Сундук-сюрприз":"Покупка"+(it?": "+it.name:""));inv.push(key);LS.s("inv",inv)}
function buy(cat,id,price,key,name){
  if(inv.includes(key)){equip(cat,id);return}
  if(price<=0){toast("Это новогодний подарок — забери его на главной 🎄");return}
  if(bal()<price){toast("Не хватает "+(price-bal())+" XP");return}
  pay(price,key);toast("Куплено: "+name+" ✓");confetti(innerWidth/2,innerHeight*.4,["✨","🛍️"]);
  if(key==="own"){drawShop();$("ownFile").click();return}
  equip(cat,id)}
function mcBuy(it){
  if(inv.includes(it.key)){equip(it.cat,it.id);return}
  const coin=it.mc.coin,price=it.mc.price;
  if(!mcPay(coin,price)){const b=mcBal();toast("Не хватает "+mcFmt(price-(b[coin]||0))+" "+MC_META[coin].icon);return}
  recordPurchase(price,it.key,false);
  inv.push(it.key);LS.s("inv",inv);
  toast("Куплено за "+mcFmt(price)+" "+MC_META[coin].icon+": "+it.name+" ✓");
  confetti(innerWidth/2,innerHeight*.4,["✨","🪙"]);
  equip(it.cat,it.id)
}
function openChest(){
  if(bal()<CHEST){toast("Не хватает "+(CHEST-bal())+" XP");return}
  const pool=ITEMS.filter(i=>!inv.includes(i.key)&&i.key!=="own"&&i.price>0);
  if(!pool.length){toast("У тебя уже есть всё! 👑");return}
  const it=pool[Math.floor(Math.random()*pool.length)],ru={frame:"Рамка",badge:"Значок",bg:"Фон",fx:"Эффект",photo:"Фото",title:"Титул",theme:"Тема",nick:"Цвет ника",status:"Статус"}[it.cat];
  pay(CHEST,it.key,true);confetti(innerWidth/2,innerHeight*.4,["🎁","✨","⭐"]);toast("🎁 Выпало: "+ru+" «"+it.name+"»");equip(it.cat,it.id)}
function drawShop(){
  const root=$("shopRoot");if(!root||!root.offsetParent)return;
  const L=esc((user?user.name:"?").trim()[0]||"?").toUpperCase(),own=LS.g("ownPhoto",""),dk=dealKey(),dealIt=ITEMS.find(i=>i.key===dk),n=C.news||{};
  const prev=i=>{const a=i.cat==="frame"?' data-fr="'+i.id+'"':i.cat==="badge"?' data-bd="'+i.id+'"':i.cat==="bg"?' data-bg="'+i.id+'"':i.cat==="fx"?' data-fx="'+i.id+'"':"";
    if(i.cat==="photo"){if(i.id==="own")return/^data:image\/jpeg;base64,/.test(own)&&inv.includes("own")?'<span class="ph"><img src="'+own+'" alt=""></span>':'<span class="ph">📷</span>';return '<span class="ph"><img src="'+sceneUrl(PH.find(p=>p[0]===i.id))+'" alt=""></span>'}
    if(i.cat==="theme"){const t=THM.find(x=>x[0]===i.id);return '<span class="ph" style="background:linear-gradient(135deg,'+t[2]+','+t[3]+');font-size:22px">🎨</span>'}
    if(i.cat==="nick"){const n=NK.find(x=>x[0]===i.id);return '<span class="ph" style="background:var(--card);border:1px solid var(--ln);color:'+n[2]+'">Aa</span>'}
    if(i.cat==="status"){const x=SHOPST.find(v=>v[0]===i.id);return '<span class="ph" style="background:var(--card);border:1px solid var(--ln);font-size:24px">'+x[1]+'</span>'}
    if(i.cat==="title")return '<span class="ph" style="font-size:22px">🏷️</span>';return '<span class="ph"'+a+">"+L+"</span>"};
  const it=i=>{const has=inv.includes(i.key),on=eq[i.cat]===i.id,p=priceOf(i);
    const pr=i.mc?(has?"есть · надеть":mcFmt(i.mc.price)+" "+MC_META[i.mc.coin].icon):(on?"надето ✓":has?"есть · надеть":(i.price<=0?"🎁 подарок":p+" XP"));
    return '<button class="shopi'+(on?" eq":"")+(has?" own":"")+'" data-sh="'+i.cat+"|"+i.id+"|"+p+"|"+i.key+"|"+i.name+'">'+(p<i.price&&i.price>0?'<i class="deal">−30%</i>':"")+prev(i)+"<b>"+i.name+'</b><span class="pr">'+pr+"</span></button>"};
  const ttl=decoNow().title;
  root.innerHTML='<div class="card"><small>МОНЕТЫ MC · 2027</small><div class="mc-grid">'+mcGrid()+'</div><p class="muted" style="font-size:12px;margin:6px 0 0">Как получать: 🥉 ежедневные входы и задания · 🥈 викторины и серии дней · 🥇 розыгрыши и события · 💎 особые вклады в сообщество. Админы стартуют с 5 000 каждой. Трать монеты в разделе «MC-товары» — они списываются с баланса MC, XP не трогают.</p></div>'
 +'<div class="card" style="margin-top:12px"><small>ЗАДАНИЯ ЗА МОНЕТЫ · ОБНОВЛЯЕТСЯ КАЖДЫЙ ДЕНЬ</small><div id="mcTasks"></div></div>'
 +'<div class="card"><small>ПРЕДСТАВЛЯЕМ</small>'+(C.motto&&C.motto.start?'<div class="motto">«'+esc(C.motto.start)+"»</div>":"")+'<p style="margin:8px 0">'+esc(C.shopText||"")+"</p>"+(C.motto&&C.motto.end?'<div class="motto">«'+esc(C.motto.end)+"»</div>":"")+(n.credit?'<div class="pill" style="display:inline-block">'+esc(n.credit)+"</div>":"")+"</div>"
   +'<div class="card center" style="margin-top:12px"><small>МОЙ ОБРАЗ</small><div style="margin:12px 0">'+avatar().replace("ph",'ph" style="width:84px;height:84px;font-size:34px;margin:0 auto')+"</div>"+(ttl?'<div class="pill" style="display:inline-block;margin-bottom:8px">'+esc(ttl)+"</div>":"")+'<h3>Доступно: '+bal()+' XP</h3><p class="muted">Уровень не падает: тратятся только накопленные очки.</p><button class="btn" id="shopPub" type="button">🌐 Показать мой образ всем</button><button class="btn alt" id="shopReset" type="button">Снять всё</button></div>'
   +'<div class="card" style="margin-top:12px"><small>СУНДУК-СЮРПРИЗ · '+CHEST+' XP</small><p class="muted" style="margin:6px 0">Случайная вещь из магазина: рамка, значок, фон, эффект, фото, титул, тема сайта, цвет ника или статус.</p><button class="btn" id="shopChest" type="button">🎁 Открыть сундук</button>'+(dealIt&&!inv.includes(dk)?'<p class="muted" style="margin-top:10px">🔥 Скидка дня −30%: <b>'+esc(dealIt.name)+"</b> ("+esc(CATS.find(c=>c[0]===dealIt.cat)[1])+")</p>":"")+"</div>"
   +'<div class="shopf"><button data-cat="all" class="'+(shopCat==="all"?"on":"")+'">Все</button>'+CATS.map(c=>'<button data-cat="'+c[0]+'" class="'+(shopCat===c[0]?"on":"")+'">'+c[1]+"</button>").join("")+"</div>"
   +CATS.filter(c=>shopCat==="all"||shopCat===c[0]).map(c=>'<div class="card" style="margin-top:12px"><small>'+c[2]+'</small><div class="shopg">'+ITEMS.filter(i=>c[0]==="mcc"?!!i.mc:(i.cat===c[0]&&!i.mc)).map(it).join("")+"</div>"+(c[0]==="photo"&&inv.includes("own")?'<button class="btn alt" id="shopPick" type="button" style="margin-top:10px">Выбрать другое своё фото</button><p class="muted">Своё фото видно только на твоём устройстве.</p>':"")+"</div>").join("")
  try{drawMcTasks()}catch(e){}
}
$("shopRoot").onclick=e=>{
  const c=e.target.closest("[data-cat]");if(c){shopCat=c.dataset.cat;drawShop();return}
  const mt=e.target.closest("[data-mct]");if(mt){mcTaskClaim(mt.dataset.mct);return}
  const b=e.target.closest("[data-sh]");
  if(b){const[cat,id,price,key,name]=b.dataset.sh.split("|");
    const mi=ITEMS.find(x=>x.key===key);
    if(mi&&mi.mc){mcBuy(mi);return}
    if(key==="own"&&inv.includes("own")&&!LS.g("ownPhoto","")){$("ownFile").click();return}
    buy(cat,id,+price,key,name);return}
  if(e.target.closest("#shopChest")){openChest();return}
  if(e.target.closest("#shopPick")){$("ownFile").click();return}
  if(e.target.closest("#shopReset")){eq={};LS.s("eq",eq);refreshAv();return}
  if(e.target.closest("#shopPub")){if(!user){toast("Сначала войди через Telegram");return};$("savePublicProfile").click();toast("Образ отправлен в твой публичный профиль ✨")}};
$("ownFile").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f||!/^image\//.test(f.type))return;
  const img=new Image(),url=URL.createObjectURL(f);
  img.onload=()=>{const s=Math.min(img.width,img.height),c=document.createElement("canvas");c.width=c.height=160;c.getContext("2d").drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,160,160);URL.revokeObjectURL(url);
    if(LS.s("ownPhoto",c.toDataURL("image/jpeg",.82))){eq=Object.assign({},eq,{photo:"own"});LS.s("eq",eq);refreshAv();toast("Фото поставлено на аватар 📷")}else toast("Не удалось сохранить фото")};
  img.onerror=()=>{URL.revokeObjectURL(url);toast("Не получилось открыть фото")};img.src=url};
onGo((t,sub)=>{if(sub==="shop")drawShop()});
document.addEventListener("click",e=>{if(e.target.closest('.seg button[data-p="shop"]'))drawShop()});
{const n=C.news||{};if(n.title){$("newsTag").textContent="ЧТО НОВОГО · "+(n.date||"");$("newsTitle").textContent=n.title;$("newsText").textContent=n.text||"";{const m=C.motto||{};$("newsMottoS").textContent=m.start?"«"+m.start+"»":"";$("newsMottoE").textContent=m.end?"«"+m.end+"»":""};$("newsCredit").textContent=n.credit||""}else $("newsCard").classList.add("hide")}
drawDirectory();

/* ---------- внизу сайта: жалоба, благодарность и вопрос админам → Telegram с готовым текстом ---------- */
{const NICK=/^[A-Za-z][A-Za-z0-9_]{4,31}$/;
  const me=()=>curName()?"\n\nМой ник: "+(curName().startsWith("@")?curName():"@"+curName()):"";
  const T={complaint:()=>"Здравствуйте, Дилшод! Хочу подать жалобу.\n\nЧто случилось: \nГде и когда: \nНа кого (ник): "+me(),
    thanks:()=>"Привет, Дилшод! Хочу сказать спасибо 💜\n\nЗа что: "+me()};
  function open(nick,text){
    nick=String(nick||"").replace(/^@/,"").trim();
    if(!NICK.test(nick)){toast("Не удалось определить Telegram-аккаунт.");return}
    const url="https://t.me/"+encodeURIComponent(nick)+"?text="+encodeURIComponent(text);
    // window.open() часто блокируется Android-браузером при открытии локального HTML.
    // Переходим по ссылке в текущей вкладке прямо из пользовательского нажатия.
    try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).catch(()=>{})}catch(e){}
    window.location.assign(url);
  }
  $("foot").addEventListener("click",e=>{
    const b=e.target.closest("[data-tg]");if(b){open(String(C.owner||"dilshod_228"),T[b.dataset.tg]());return}
    const a=e.target.closest("[data-nick]");if(a)open(a.dataset.nick,"Привет, "+a.dataset.name+"! У меня вопрос по MYSPACE:\n\n"+me().trim())});
  const box=$("footAdm");
  C.admins.forEach(r=>{const m=String(r[3]||"").match(/^@([A-Za-z][A-Za-z0-9_]{4,31})$/);if(!m)return;
    const b=document.createElement("button");b.type="button";b.className="fchip";b.dataset.nick=m[1];b.dataset.name=r[2];
    const n=document.createElement("b");n.textContent=r[2];const s=document.createElement("span");s.textContent=r[3];b.append(n,s);box.appendChild(b)})}

/* ---------- MYSPACE WALLET (2027) ---------- */
const WAL={key:"myspace_wallet_hist",
  log(){return LS.g(this.key,[])},
  add(n,why){const l=this.log();l.unshift({t:Date.now(),n:n,why:why||""});if(l.length>60)l.length=60;LS.s(this.key,l)},
  wins(){try{return giveaways.filter(g=>g.status==="ended"&&user&&g.winner===activityId()).length}catch(e){return 0}},
  open(){this.draw();$("walletM").classList.add("on");try{drawShop()}catch(e){}},
  draw(){
    try{$("mcGrid").innerHTML=mcGrid()}catch(e){}
    $("walBal").textContent=bal();
    $("walWins").textContent=this.wins();
    $("walRew").textContent=have.length;
    const l=this.log();
    $("walHist").innerHTML=l.length?l.map(r=>'<div class="wallet-row"><div>'+(r.why?esc(r.why):"Операция")+'<small>'+new Date(r.t).toLocaleString("ru-RU")+'</small></div><span class="amt'+(r.n<0?" neg":"")+'">'+(r.n>0?"+":"")+r.n+' XP</span></div>').join(""):'<p class="muted" style="font-size:13px;margin:6px 0">Пока пусто. Заработай XP — и история начнётся ✨</p>';
    $("walCoins").innerHTML=(C.mcCoins||[]).map(c=>'<div class="coin-chip"><i>'+c.icon+'</i><div><b>'+esc(c.name)+'</b><small>'+esc(c.earn)+'</small></div><span class="rar" style="color:'+c.color+'">'+esc(c.rarity)+'</span></div>').join("")||'<p class="muted" style="font-size:13px;margin:6px 0">Монеты MC появятся после согласования экономики.</p>';
  }};
$("walletBtn").onclick=()=>WAL.open();
if($("mcBar"))$("mcBar").addEventListener("click",e=>{if(e.target.closest(".mcw"))WAL.open()});
$("walClose").onclick=()=>$("walletM").classList.remove("on");
$("walletM").onclick=e=>{if(e.target===$("walletM"))$("walletM").classList.remove("on")};

/* ---------- запуск ---------- */
const _idle=f=>{try{("requestIdleCallback" in window)?requestIdleCallback(f,{timeout:1200}):setTimeout(f,60)}catch(e){setTimeout(f,60)}};
document.addEventListener("visibilitychange",()=>{document.documentElement.classList.toggle("vhidden",!!document.hidden)});
_idle(()=>{drawDaily();drawDay()});
_idle(()=>{renderHead();renderProfile();modeText()});
_idle(()=>{renderWelcome();unlock("first");try{$("walletBal").textContent=bal()}catch(e){};try{drawMcBar()}catch(e){}});
_idle(()=>{try{mountTg()}catch(e){}});
