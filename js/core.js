const C=CONFIG,$=id=>document.getElementById(id),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const MB=[];function mb(fn){MB.push(fn);try{fn()}catch(e){}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS={g(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const tgl=h=>"https://t.me/"+String(h).replace(/^@/,"");
const today=()=>new Date().toLocaleDateString("sv");
const nickOf=v=>String(v||"").trim().replace(/^@/,"").toLowerCase();
const rid=(n=20)=>{const a="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";return [...crypto.getRandomValues(new Uint8Array(n))].map(b=>a[b%62]).join("")};

/* ---------- эффекты ---------- */
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.classList.add("in"),20);setTimeout(()=>{d.classList.remove("in");setTimeout(()=>d.remove(),400)},2300)}
function confetti(x,y,list){const em=list||["💜","✨","🔥","⭐","🥨","💖"];for(let i=0;i<16;i++){const s=document.createElement("span");s.className="cf";s.textContent=em[i%em.length];s.style.left=x+"px";s.style.top=y+"px";const a=Math.random()*6.283,r=60+Math.random()*110;s.style.setProperty("--dx",Math.cos(a)*r+"px");s.style.setProperty("--dy",Math.sin(a)*r-60+"px");document.body.appendChild(s);setTimeout(()=>s.remove(),1100)}}
const mid=()=>[innerWidth/2,innerHeight/2];

/* ---------- профиль, XP, бейджи ---------- */
const BADGES={first:["👋","Первый визит"],rules:["📜","Знаток правил"],tg:["✈️","Свой человек"],wall:["💌","Автор пожелания"],vote:["🗳️","Избиратель"],game:["🥨","Ловец сухариков"],photo:["📸","Фотограф"],react:["❤️","Реакция"],secret:["🕵️","Нашёл секрет"],wheel:["🎡","Испытал удачу"],quiz:["🧠","Знаток чата"],streak:["🔥","Серия 3 дня"],streak100:["🏆","Легенда MYSPACE · 100 дней"],gift:["🎁","Щедрый даритель"],tree:["🎄","Ёлка собрана"]};
const RANKS=["Новичок","Свой","Друг чата","Звезда","Легенда"];
let xpv=LS.g("xp",0),have=LS.g("badges",[]),user=LS.g("user",null);
/* ---------- подарки ---------- */
const GIFTS=[
  {e:"💜",n:"Сердце",c:10},
  {e:"🔥",n:"Огонь",c:20},
  {e:"🍬",n:"Конфета",c:5},
  {e:"🎁",n:"Сюрприз",c:50},
  {e:"💎",n:"Алмаз",c:100},
  {e:"🥨",n:"Сухарик",c:15},
  {e:"⭐",n:"Звезда",c:30},
  {e:"🌹",n:"Роза",c:25}
];
let giftSel=null,giftTo=null,giftRows=[],giftBusy=false;
/* подарок адресован мне, если совпал id активности или Telegram-ник (раньше писали "tg_<ник>") */
function myGifts(){
  if(!user)return [];
  const nick=nickOf(user.username),ids=[activityId()];
  if(nick)ids.push(nick,"tg_"+nick);
  return giftRows.filter(g=>g&&(ids.includes(g.to)||(nick&&g.toUser===nick)));
}
function giftCost(){return giftSel===null?0:GIFTS[giftSel].c}
function drawGiftGrid(){
  const g=$("giftGrid");if(!g)return;
  g.innerHTML=GIFTS.map((it,i)=>'<div class="gift-card'+(giftSel===i?" sel":"")+'" data-gift="'+i+'"><div class="e">'+it.e+'</div><div class="n">'+esc(it.n)+'</div><div class="c">'+it.c+' XP</div></div>').join("");
}
$("giftGrid").addEventListener("click",e=>{const c=e.target.closest("[data-gift]");if(!c)return;giftSel=Number(c.dataset.gift);drawGiftGrid()});
function giftOpen(to){
  giftTo=to;giftSel=null;$("giftToName").textContent=to.name;$("giftMsg").value="";$("giftMsgErr").textContent="";
  const s=$("giftSearch");if(s)s.value="";const m=$("giftSearchMsg");if(m){m.textContent="";m.style.color=""}
  drawGiftGrid();$("giftM").classList.add("on")}
function giftClose(){$("giftM").classList.remove("on");giftTo=null;giftSel=null}
async function giftSend(){
  const err=$("giftMsgErr");
  if(giftBusy)return;
  if(!user){err.textContent="Сначала войди в аккаунт.";return}
  if(!giftTo){giftClose();return}
  if(giftTo.uid===activityId()||(giftTo.nick&&giftTo.nick===nickOf(user.username))){err.textContent="Себе подарок отправить нельзя 🙂";return}
  if(giftSel===null){err.textContent="Выбери подарок.";return}
  const cost=giftCost();if(bal()<cost){err.textContent="Недостаточно XP. Нужно "+cost+", доступно "+bal()+".";return}
  const it=GIFTS[giftSel],msg=$("giftMsg").value.trim().slice(0,100);
  const row={from:activityId(),fromName:String(user.name||user.username||"Участник").slice(0,48),to:giftTo.uid,toUser:giftTo.nick||"",toName:String(giftTo.name||"").slice(0,48),emoji:it.e,name:it.n,cost,msg,ts:Date.now()};
  giftBusy=true;
  try{
    if(await add("gifts",row)){spendXp(cost,"Подарок «"+it.n+"»");giftClose();toast("Подарок отправлен 🎁");unlock("gift");renderHead();renderProfile()}
    else err.textContent=lastErr||"Не удалось отправить подарок.";
  }finally{giftBusy=false}
}
$("giftCancel").onclick=giftClose;$("giftSend").onclick=giftSend;
function giftLookup(q){
  const s=nickOf(q);
  if(!s)return null;
  const all=people();
  const p=all.find(x=>x.nick===s)||all.find(x=>x.name.toLowerCase().includes(s));
  return p?{uid:p.uid,nick:p.nick,name:p.name}:null;
}
function giftSearchGo(){
  const q=$("giftSearch").value,msg=$("giftSearchMsg"),found=giftLookup(q),nick=nickOf(q);
  if(found){giftTo=found;$("giftToName").textContent=found.name;msg.style.color="var(--ac3)";msg.textContent="Найден: "+found.name+(found.nick?" (@"+found.nick+")":"")+".";return}
  if(/^[a-z][a-z0-9_]{4,31}$/.test(nick)){giftTo={uid:nick,nick,name:nick};$("giftToName").textContent=nick;msg.style.color="var(--mu)";msg.textContent="Участник не найден, но подарок отправится на @"+nick+".";return}
  msg.style.color="var(--err)";msg.textContent="Введи ник или имя.";
}
$("giftSearchBtn").onclick=giftSearchGo;
$("giftSearch").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();giftSearchGo()}});
function drawGiftsInProfile(){
  const box=$("profileGifts");if(!box)return;
  const mine=myGifts();
  if(!mine.length){box.innerHTML='<p class="muted" style="text-align:center">Пока нет подарков. Кто-то может подарить тебе что-то приятное 💜</p>';return}
  box.innerHTML='<small style="color:var(--ac);font-weight:700">ПОДАРКИ ТЕБЕ</small>'+mine.map(g=>'<div class="gift-row"><span class="e">'+esc(g.emoji)+'</span><div class="i"><div class="t">'+esc(g.fromName||"Кто-то")+' подарил «'+esc(g.name)+'»</div><div class="f">'+new Date(g.ts).toLocaleDateString("ru-RU")+(g.msg?' · «'+esc(g.msg)+'»':'')+'</div></div></div>').join("");
}

/* ===== СИСТЕМА ДРУЗЕЙ ===== */
const FRIENDS_KEY = "myspace_friends";
/* пустые ключи остались от старых профилей без uid: из-за них «другом» становились все сразу */
function friendsLoad(){const a=LS.g(FRIENDS_KEY,[]);return Array.isArray(a)?a.filter(Boolean):[]}
function friendsIsFriend(uid){return !!uid&&friendsLoad().includes(uid)}
function friendsToggle(uid){
  if(!uid)return;
  const list=friendsLoad(),idx=list.indexOf(uid);
  if(idx>=0)list.splice(idx,1);else list.push(uid);
  LS.s(FRIENDS_KEY,list);drawDirectory();
}
/* админы + публичные профили без повторов; ключ человека — uid профиля, у старых записей — ник */
function people(){
  const known=[...C.admins.map(a=>({displayName:a[2],username:nickOf(a[3]),about:a[4]})),...publicProfiles],by=new Map();
  known.forEach(p=>{
    const nick=nickOf(p.username),name=String(p.displayName||p.name||p.username||"Участник").slice(0,40),key=nick||name.toLowerCase();
    const old=by.get(key);
    if(old){old.uid=p.uid||old.uid;old.photo=old.photo||p.photo;old.deco=old.deco||p.deco;return}
    by.set(key,{uid:p.uid||nick,nick,username:nick,name,about:p.about||"",photo:p.photo||"",deco:p.deco||null});
  });
  return [...by.values()];
}
function friendsRender(){
  const box=$("myFriends");if(!box)return;
  const list=friendsLoad(),mine=people().filter(p=>(p.nick&&list.includes(p.nick))||(p.uid&&list.includes(p.uid)));
  $("myFriendsCount").textContent=mine.length;box.innerHTML="";
  if(!mine.length){box.textContent="Пока никого. Нажми «Друг» рядом с участником ниже.";return}
  mine.forEach(p=>box.appendChild(profileMarkup(p)));
}

/* ---------- кто онлайн ---------- */
let onlineList=[],myTypingAt=0,lastTypingPing=0;
const ONLINE_KEY="myspace_online";
const ONLINE_TTL=2*60*1000;
function onlineGet(){return LS.g(ONLINE_KEY,[])}
function onlineSet(arr){LS.s(ONLINE_KEY,arr);onlineList=arr;drawOnlineBadge();drawDirectory();drawTyping()}
function presenceId(){return "p_"+activityId()}
function presenceEntry(){return {uid:activityId(),name:String(user.name||user.username||"Участник").slice(0,48),username:String(user.username||"").slice(0,40),photo:(/^https:\/\//.test(user.photo||"")?user.photo:""),ts:Date.now(),typing:(myTypingAt&&Date.now()-myTypingAt<4000)?myTypingAt:0}}
function presenceWrite(entry){if(!(fb&&fb.setDoc))return;try{fb.setDoc(fb.doc(fb.db,"online",presenceId()),entry).catch(()=>{})}catch(e){}}
function setOnline(){
  if(!user)return;
  const id=activityId(),entry=presenceEntry();
  const arr=onlineList.slice();
  const idx=arr.findIndex(x=>x.uid===id);
  if(idx>=0)arr[idx]=entry;else arr.push(entry);
  const now=Date.now();
  onlineSet(arr.filter(x=>now-x.ts<ONLINE_TTL));
  presenceWrite(entry);
}
function heartbeat(){if(window.__hbT)return;window.__hbT=setInterval(()=>{if(user&&!document.hidden)setOnline()},30000)}
function isOnline(uid,nick){const now=Date.now();return onlineList.some(x=>now-x.ts<ONLINE_TTL&&((uid&&x.uid===uid)||(nick&&nickOf(x.username)===nick)))}
function onlineCount(){const now=Date.now();return onlineList.filter(x=>now-x.ts<ONLINE_TTL).length}
function drawOnlineBadge(){
  const b=$("onlineBadge");if(!b)return;
  const c=onlineCount();
  const spans=b.querySelectorAll("span");const span=spans[1];
  if(span)span.textContent=c;
  b.style.display=c?"":"none";b.classList.toggle("hide",!c)
}
function drawTyping(){
  try{
    const now=Date.now(),me=activityId();
    const names=onlineList.filter(x=>x.uid!==me&&x.typing&&now-x.typing<4000&&now-x.ts<ONLINE_TTL).map(x=>String(x.name||"Кто-то").split(" ")[0]);
    const box=$("chtTyping");
    if(box){if(names.length){box.classList.remove("hide");box.innerHTML='<i></i><i></i><i></i> '+esc(names.slice(0,3).join(", ")+(names.length>1?" печатают":" печатает"))+"…"}else{box.classList.add("hide");box.innerHTML=""}}
    const on=$("chtOn");
    if(on){const c=onlineCount();on.textContent=c?"🟢 "+c+" онлайн":"";on.classList.toggle("hide",!c)}
  }catch(e){}
}
function pingTyping(){if(!user)return;const now=Date.now();if(now-lastTypingPing<2500)return;lastTypingPing=now;myTypingAt=now;setOnline()}
function typingOff(){if(!myTypingAt)return;myTypingAt=0;if(user)setOnline()}
function presenceOffline(){const id=activityId(),entry={uid:id,name:String((user&&user.name)||"").slice(0,48),username:String((user&&user.username)||"").slice(0,40),photo:"",ts:0,typing:0};presenceWrite(entry);const arr=onlineList.filter(x=>x.uid!==id);onlineSet(arr)}
window.addEventListener("pagehide",()=>{if(user){flushActivity();presenceOffline()}});
document.addEventListener("visibilitychange",()=>{if(!user)return;if(document.hidden){myTypingAt=0;flushActivity();if(profTimer)flushCloudProfile();presenceOffline()}else{setOnline()}});
setInterval(drawTyping,1000);

/* ---------- эффекты ---------- */
/* резервная копия прогресса: один документ на человека, не чаще раза в 20 секунд */
let profTimer=0;
function saveCloudProfile(){if(!user||!user.verified)return;clearTimeout(profTimer);profTimer=setTimeout(flushCloudProfile,20000)}
async function flushCloudProfile(){
  clearTimeout(profTimer);profTimer=0;
  if(!fb||!user||!user.verified)return false;
  try{await fb.setDoc(fb.doc(fb.db,"userProfiles",activityId()),{uid:activityId(),telegramId:String(user.telegramId||""),name:String(user.name||"").slice(0,80),username:String(user.username||"").slice(0,40),photo:(/^https:\/\//.test(user.photo||"")?user.photo:""),xp:Number(xpv)||0,badges:Array.isArray(have)?have.slice(0,40):[],updatedAt:Date.now()});return true}
  catch(e){return false}
}
const lvl=()=>Math.floor(xpv/60)+1, rank=()=>RANKS[Math.min(lvl()-1,RANKS.length-1)];
function xp(n,quiet){const o=lvl();xpv+=n;LS.s("xp",xpv);if(user){recordActivity("action",n);saveCloudProfile()}if(!quiet)toast("+"+n+" XP ✨");if(lvl()>o){confetti(...mid());setTimeout(()=>toast("Новый уровень: "+lvl()+" 🎉"),900)}renderHead();renderProfile();
  /* магазин и кошелёк лежат в shop.js: до его загрузки начисление не должно падать */
  try{if(Number(n)>0)LS.s("mcF_xp",today());drawShop();if(n)WAL.add(n,n>0?"Начисление XP":"Покупка / списание");
    const b=$("walletBal");if(b){b.textContent=bal();const w=$("walletBtn");if(w){w.classList.remove("pop");void w.offsetWidth;w.classList.add("pop")}}}catch(e){}
}
function unlock(id){if(have.includes(id)||!BADGES[id])return;have.push(id);LS.s("badges",have);saveCloudProfile();toast(BADGES[id][0]+" Бейдж: "+BADGES[id][1]);xp(15,true)}
const curName=()=>user?(user.username||user.name||""):"";
const photoOk=u=>{try{if(/^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\//.test(u))return true;const x=new URL(u);return (x.protocol==="https:"&&(/(^|\.)(t\.me|telegram\.org|telesco\.pe|cdn-telegram\.org|telegram-cdn\.org|cdn4\.telegram-cdn\.org)$/.test(x.hostname)||x.hostname===location.hostname))||u.startsWith("data:image/")}catch(e){return false}};
function avatar(cls){let d={attr:"",photo:""};try{d=decoNow()}catch(e){}
  const p=d.photo||(user&&user.photo&&photoOk(user.photo)?'<img src="'+esc(user.photo)+'" alt="">':esc((user?user.name:"?").trim()[0]||"?").toUpperCase());
  return '<span class="ph'+(cls?" "+cls:"")+'"'+d.attr+'>'+p+'</span>'}
function renderHead(){
  try{syncAdminUI()}catch(e){}
  $("me").innerHTML=user?avatar()+"<span>"+esc((user.name||"").split(" ")[0])+(typeof statusOf==="function"?statusOf():"")+" · ⭐"+lvl()+"</span>":"<span class='ph'>👤</span><span>Войти</span>";
  $("hi").classList.toggle("hide",!user);
  if(user){const h=new Date().getHours();$("hi").textContent="👋 "+(h<5?"Доброй ночи":h<12?"Доброе утро":h<18?"Добрый день":"Добрый вечер")+", "+(user.name||"друг")+"!"}
  $("heroLogin").classList.toggle("hide",!!user);
  try{drawHomeProf()}catch(e){}
  if($("wName")&&!$("wName").value)$("wName").value=curName().replace("@","");
  if($("mAuthor")&&!$("mAuthor").value)$("mAuthor").value=curName().replace("@","");
try{applyFx()}catch(e){}
}
function renderProfile(){
  $("loginPane").classList.toggle("hide",!!user);$("profPane").classList.toggle("hide",!user);
  if(!user)return;
  const into=60-(xpv%60);
  $("profPane").innerHTML='<div class="center">'+avatar().replace("ph","ph\" style=\"width:84px;height:84px;font-size:34px;margin:0 auto").replace('class="ph" style','class="ph" style')+'<h2 style="margin-top:10px">'+esc(user.name)+'</h2>'+(user.username?'<a class="hd" href="'+tgl(user.username)+'" target="_blank" rel="noopener">@'+esc(user.username)+'</a>':"")+'<div class="role">'+(user.verified?"✓ ПОДТВЕРЖДЁН TELEGRAM":user.manual?"ВХОД ПО НИКУ":"TELEGRAM (БЕЗ ПРОВЕРКИ)")+'</div></div>'
   +'<div class="card" style="margin-top:14px"><small>УРОВЕНЬ '+lvl()+' · '+esc(rank()).toUpperCase()+'</small><h3>'+xpv+' XP</h3><div class="bar"><i style="width:'+((xpv%60)/60*100)+'%"></i></div><p>До следующего уровня: '+into+' XP</p></div>'
   +'<h3 style="margin:16px 0 0">Бейджи '+have.length+'/'+Object.keys(BADGES).length+'</h3><div class="badges">'+Object.keys(BADGES).map(k=>'<div class="badge'+(have.includes(k)?" on":"")+'"><b>'+BADGES[k][0]+'</b>'+BADGES[k][1]+'</div>').join("")+'</div>'
   +'<div class="card" style="margin-top:14px"><div id="profileGifts"></div></div>'
   +'<button class="btn alt" id="logout" style="margin-top:14px">Выйти</button>';
  drawGiftsInProfile();
  try{const t=decoNow().title;if(t)$("profPane").querySelector("h2").insertAdjacentHTML("afterend",'<div class="role">'+esc(t)+"</div>")}catch(e){}
  $("logout").onclick=()=>{flushActivity();presenceOffline();authLogout();user=null;LS.s("user",null);renderHead();renderProfile();toast("Ты вышел из аккаунта");updateChatClearBtn()};
}
let splashEnter=null; /* заставка подставляет сюда свой вход, чтобы закрыться после авторизации */
function setUser(u){user=u;LS.s("user",u);unlock("tg");saveCloudProfile();renderHead();renderProfile();drawDaily();setOnline();heartbeat();loginDone(u.name);confetti(...mid());updateChatClearBtn();if(splashEnter){$("sheetM").classList.remove("on");splashEnter()}}
const TG_AUTH="https://rvqoklhoujvhwgafhzyi.supabase.co/functions/v1/tg-auth";
const CLUB_FN="https://rvqoklhoujvhwgafhzyi.supabase.co/functions/v1/club";
/* Код входа переживает уход в Telegram и перезагрузку страницы: телефон усыпляет или выгружает вкладку,
   поэтому код лежит в localStorage и повторное нажатие не выдаёт новый. */
const NICK_TTL=9.5*60*1000;
let nickRun=0;
function nickPending(){const p=LS.g("tg_code",null);return p&&p.code&&p.nick&&Date.now()-p.at<NICK_TTL?p:null}
async function tgNickAuth(nick,render){
  let p=nickPending();
  if(!p||p.nick.toLowerCase()!==nick.toLowerCase()){
    if(Date.now()-LS.g("sg_nick",0)<10000){render({msg:"Подожди немного перед новым кодом 🙂",err:true});return false}
    render({msg:"Запрашиваю код…"});
    LS.s("sg_nick",Date.now());
    try{
      const r=await within(fetch(TG_AUTH,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"start",nick:nick})}),15000);
      if(r.status===429){render({msg:"Слишком много кодов для этого ника — подожди 10 минут.",err:true});return false}
      const j=await r.json();
      if(!j||!j.code)throw new Error((j&&j.error)||"no code");
      p={code:j.code,nick,at:Date.now()};LS.s("tg_code",p);
    }catch(e){LS.s("sg_nick",0);render({msg:"Сервер входа не отвечает. Попробуй ещё раз.",err:true});return false}
  }
  return nickWatch(p,render);
}
const within=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("timeout")),ms))]);
/* пауза между проверками; возврат на вкладку и отмена прерывают её сразу */
let nickWake=()=>{};
function nickPause(ms){return new Promise(r=>{const end=()=>{clearTimeout(t);document.removeEventListener("visibilitychange",see);r()},see=()=>{if(!document.hidden)end()},t=setTimeout(end,ms);nickWake=end;document.addEventListener("visibilitychange",see)})}
async function nickWatch(p,render){
  const run=++nickRun,link="https://t.me/"+C.tgBot+"?start="+p.code,wait=msg=>render({msg,link,nick:p.nick,at:p.at});
  const stop=msg=>{LS.s("tg_code",null);render({msg,err:true});return false};
  let lost=0;
  wait("Жду подтверждения…");
  while(Date.now()-p.at<NICK_TTL){
    let j=null;
    try{const s=await within(fetch(TG_AUTH+"?action=check&code="+p.code+"&nick="+encodeURIComponent(p.nick)),12000);j=await s.json()}catch(e){}
    if(run!==nickRun)return false; /* начата более новая проверка или вход отменён */
    lost=j&&j.status?0:lost+1;
    if(j&&j.status==="ok"){
      wait("Подтверждено, входим…");
      /* облако может ответить позже: вход из-за него не держим, authLogin закончит сам */
      try{await within(authLogin(j.token),12000)}catch(e){}
      if(run!==nickRun)return false;
      LS.s("tg_code",null); /* только теперь: если страница закроется раньше, код ещё сработает */
      setUser({telegramId:String(j.id||""),name:j.name||p.nick,username:p.nick,photo:"",verified:true,manual:false,tgProof:true});
      render({msg:""});
      if(!j.token)toast("Вход выполнен, но сервер не выдал права. Позже войди ещё раз.");
      fetch(TG_AUTH,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"done",code:p.code})}).catch(()=>{});
      return true;
    }
    if(j&&j.status==="mismatch")return stop("Код отправил @"+(j.from||"?")+", а нужен @"+p.nick+". Переключи аккаунт в Telegram.");
    if(j&&j.status==="expired")return stop("Код устарел. Нажми «Войти» ещё раз.");
    wait(lost>1?"Сервер не отвечает, пробую ещё раз…":"Жду подтверждения…");
    await nickPause(3000);
    if(run!==nickRun)return false;
  }
  return stop("Время вышло. Нажми «Войти» ещё раз.");
}
function nickCancel(){nickRun++;LS.s("tg_code",null);LS.s("sg_nick",0);nickSayForm({msg:""});nickSaySplash({msg:""});nickWake()}
const PLANE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 3.2 2.7 10.6c-.9.4-.9 1.6 0 1.9l4.7 1.5 1.8 5.5c.3.8 1.3 1 1.8.4l2.6-2.7 4.7 3.5c.7.5 1.6.1 1.8-.7L22.9 4.4c.2-.9-.5-1.6-1.3-1.2ZM9.6 14.2l8.1-7.4-6.5 8.5-.4 2.9Z"/></svg>';
/* одна форма входа, два места: профиль и заставка. С o.link показывает ожидание бота, иначе — обычную форму с сообщением. */
function nickSay(id){return o=>{const e=$(id);if(!e)return;const box=e.closest(".lg");
  box.classList.toggle("wait",!!o.link);
  if(!o.link){e.dataset.link="";e.className="msg"+(o.err?" err shake":"");e.textContent=o.msg;return}
  if(e.dataset.link!==o.link){ /* кнопку без нужды не пересоздаём: иначе нажатие может пропасть */
    e.dataset.link=o.link;e.className="lg-wait";
    e.innerHTML='<div class="lg-orb"><i></i><i></i>'+PLANE+'</div><h3>Подтверди вход</h3><ol class="lg-steps"><li>Открой бота в Telegram</li><li>Нажми <b>Start</b> с аккаунта <b>@'+esc(o.nick)+'</b></li><li>Вернись сюда, вход откроется сам</li></ol><a class="lg-btn" href="'+esc(o.link)+'" target="_blank" rel="noopener">Открыть бота</a><div class="lg-bar"><i style="animation-duration:'+NICK_TTL+'ms;animation-delay:'+Math.min(0,o.at-Date.now())+'ms"></i></div><p class="lg-s"></p><button class="lg-back" type="button">Ввести другой ник</button>';
    e.querySelector(".lg-back").onclick=nickCancel}
  const st=e.querySelector(".lg-s");if(st.textContent!==o.msg)st.textContent=o.msg}}
const nickSayForm=nickSay("nickErr"),nickSaySplash=nickSay("spNickErr");
async function nickSubmit(input,btn,render){
  const v=input.value.trim().replace(/^https?:\/\/t\.me\//i,"").replace(/^@/,"");
  if(!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(v)){render({msg:"Ник: от 5 до 32 символов, латиница, цифры и _",err:true});return}
  btn.disabled=true;render({msg:""});
  try{await tgNickAuth(v,render)}finally{btn.disabled=false}
}
function nickForm(input,btn,render){btn.onclick=()=>nickSubmit(input,btn,render);input.onkeydown=e=>{if(e.key==="Enter"&&!btn.disabled){e.preventDefault();btn.click()}}}
/* галочка после любого входа; сама исчезает и не мешает нажимать */
function loginDone(name){
  const d=document.createElement("div");d.className="lg-done";d.setAttribute("role","status");
  d.innerHTML='<div><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="m15 27 8 8 15-17"/></svg><b>Добро пожаловать,<br>'+esc(name)+'!</b></div>';
  document.body.appendChild(d);setTimeout(()=>d.remove(),1900);
}
/* страница перезагрузилась, пока человек был в Telegram: продолжаем ждать тот же код.
   Ждём все скрипты: ответ может прийти раньше admin.js, и вход оборвётся на середине */
document.addEventListener("DOMContentLoaded",()=>{const p=nickPending();if(!p||user)return;
  $("nickIn").value=p.nick;if($("spNickIn"))$("spNickIn").value=p.nick;
  nickWatch(p,o=>{nickSayForm(o);nickSaySplash(o)});
});
/* вход только с подтверждением сервера: иначе можно было бы назваться кем угодно */
async function tgSignIn(payload){
  let d=null;
  try{const r=await fetch(TG_AUTH,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});d=await r.json()}
  catch(e){toast("Сервер проверки недоступен — попробуй через минуту.");return false}
  if(!d||!d.ok||!d.user){toast("Telegram не подтвердил вход. Попробуй ещё раз или войди по нику.");return false}
  const u=d.user;await authLogin(d.token);
  setUser({telegramId:String(u.id||""),name:[u.first_name,u.last_name].filter(Boolean).join(" ")||u.username||"Друг",username:u.username||"",photo:u.photo_url||"",verified:true});
  return true;
}
/* виджет Telegram возвращает на страницу с подписанными данными в адресе: читаем их один раз и убираем */
(function(){
  const q=new URLSearchParams(location.search);if(!q.get("hash")||!q.get("auth_date")||!q.get("id"))return;
  const u={};["id","first_name","last_name","username","photo_url","auth_date","hash"].forEach(k=>{if(q.has(k))u[k]=q.get(k)});
  try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}
  setTimeout(()=>tgSignIn({action:"verify",user:u}),0);
})();
function mountTg(){if(!C.tgBot||$("tgBox").dataset.tgM)return;try{$("tgBox").dataset.tgM="1"}catch(e){}const t=document.createElement("script");t.async=true;t.src="https://telegram.org/js/telegram-widget.js?22";t.dataset.telegramLogin=C.tgBot;t.dataset.size="large";t.dataset.radius="14";t.dataset.authUrl=location.origin+location.pathname;t.dataset.requestAccess="write";t.onload=()=>$("loginPane").classList.add("tg");$("tgBox").appendChild(t)}
const openSheet=()=>{try{ensureCol("gifts")}catch(e){}renderProfile();drawAdminDesk();if(user){$("loginPane").classList.add("hide");$("profEdit").classList.remove("hide");syncProfileFields();}else{$("loginPane").classList.remove("hide");$("profEdit").classList.add("hide");};$("sheetM").classList.add("on")};
$("me").onclick=openSheet;$("heroLogin").onclick=openSheet;$("sheetClose").onclick=()=>$("sheetM").classList.remove("on");
nickForm($("nickIn"),$("nickBtn"),o=>{nickSayForm(o);if(user){$("loginPane").classList.add("hide");$("profEdit").classList.remove("hide")}});

/* ---------- навигация ---------- */
const TABS=["home","rules","people","photos","feed","chat","play","activity","admin","ai","goodnews","help","ads"];
$("admTab").addEventListener("click",()=>go("admin"));
function canAdmin(){try{return isCommunityAdmin()&&adminPanelOpen()}catch(e){return false}}
function seg(g,p){$$('.seg[data-g="'+g+'"] button').forEach(b=>b.classList.toggle("on",b.dataset.p===p));$$('.pane[data-g="'+g+'"]').forEach(e=>e.classList.toggle("on",e.dataset.p===p))}
/* короткие и старые адреса разделов */
const ALIAS={"community":["people","members"],"community/directory":["people","members"],"community/profile":["people","me"],"community/letter":["people","letter"],"community/moderation":["people","report"],"help/faq":["people","faq"],"help/letter":["people","letter"],"help/report":["people","report"],"community/notifications":["feed","news"],"about":["rules","story"],"people/admins":["people","team"],"people/friends":["people","team"]};
/* модули подписываются на переход между вкладками: onGo((вкладка, раздел, исходный адрес)=>…) */
const goHooks=[];
function onGo(fn){goHooks.push(fn)}
function go(t,sub){
  const asked=sub?t+"/"+sub:t,al=ALIAS[asked];if(al){t=al[0];sub=al[1]}
  if(!TABS.includes(t))t="home";
  openTab(t,sub);
  goHooks.forEach(f=>{try{f(t,sub,asked)}catch(e){console.error("go",e)}});
}
function openTab(t,sub){
  try{const tp=$("tpl-t-"+t);if(tp){const ph=$("t-"+t);if(ph){ph.dataset.m="1";ph.append(tp.content.cloneNode(true));}tp.remove();fillContent();fillWho();try{MB.forEach(f=>f())}catch(e){}try{const u=$("upd");if(u)u.textContent=C.updated}catch(e){}if(t==="people"){try{drawDirectory()}catch(e){}if(window.__letterInit)window.__letterInit()}if(t==="rules"&&window.__fcInit)window.__fcInit();if(t==="play"){if(window.__mmInit)window.__mmInit();if(window.__quizInit)window.__quizInit()}if(t==="admin")try{syncAdminUI();drawAdminDesk()}catch(e){}if(t==="ai"&&window.__aiInit)window.__aiInit()}}catch(e){}$$ (".tab").forEach(e=>e.classList.toggle("on",e.id==="t-"+t));$$("#tabbar button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));
  try{showToys(t)}catch(e){}
  try{(LAZY_T[t]||[]).forEach(ensureCol)}catch(e){}
  try{(COL_REFIRE[t]||[]).forEach(c=>regs.filter(r=>r.col===c).forEach(r=>{try{r.cb(mergeLoc(r,r.cloud||view(r)))}catch(e){}}))}catch(e){}
  if(t==="rules")try{maybeDrawRules()}catch(e){}
  if(t==="help"){helpFundsRender();helpFundsListRender();}
  if(sub&&sub!=="ach")seg(t,sub);try{history.replaceState(null,"","#"+t+(sub?"/"+sub:""))}catch(e){}
  if(sub==="ach")setTimeout(()=>$("ach").scrollIntoView({behavior:"smooth"}),60);else scrollTo({top:0,behavior:"instant"})}
document.addEventListener("click",e=>{
  const tb=e.target.closest("#tabbar button");if(tb){go(tb.dataset.t);return}
  const sg=e.target.closest(".seg button");if(sg){seg(sg.parentNode.dataset.g,sg.dataset.p);return}
  const g=e.target.closest("[data-go]");if(g){const[a,b]=g.dataset.go.split("/");go(a,b)}
});

/* ---------- данные: Firebase с запасным режимом ---------- */
let FSTORE=null;
async function fsMod(){return FSTORE||(FSTORE=await import("https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js"))}
let fb=null,live=false,lastErr="",cloudErr="";const regs=[];
const errText=e=>{const c=(e&&e.code)||"",m=String((e&&e.message)||"");
  if(c==="permission-denied"){
    if(/insufficient permissions/i.test(m))return user?"Нет прав на запись: выйди и войди через Telegram ещё раз.":"Чтобы это сделать, войди через Telegram.";
    if(/api.?key|refer+er|blocked|denied.*key/i.test(m))return "Блокирует ключ API (ограничение по доменам): Project settings → API keys → сними ограничение.";
    return "Firebase отклонил запись: "+m.slice(0,170);
  }
  if(c==="operation-not-allowed"||c==="admin-restricted-operation")return "Firebase Auth отклоняет анонимный вход: включи его в консоли — Authentication → Sign-in method → Anonymous → Save.";
  if(c==="invalid-api-key")return "Firebase: неверный ключ API — проверь конфиг проекта.";
  if(c==="too-many-requests")return "Firebase: слишком много попыток входа. Подожди минуту.";
  return c==="unavailable"?"Нет связи с Firebase. Проверь интернет.":c==="timeout"?"Долго нет ответа от облака. Проверь интернет.":(c==="failed-precondition"||c==="unimplemented")?"База Firestore ещё не создана: открой Firebase → Firestore → Create database.":"Не удалось сохранить"+(c?" ("+c+")":"")+". Проверь Firebase."};
const LOC=c=>LS.g("loc_"+c,[]);
const view=r=>{const a=LOC(r.col).slice();if(r.o.by)a.sort((x,y)=>(y[r.o.by]||0)-(x[r.o.by]||0));return a.slice(0,r.o.n||50)};
/* локальные (ещё не отправленные) сообщения всегда видны поверх облака — ничего не теряется */
/* запись из очереди и её копия в облаке имеют один и тот же id, поэтому дублей на экране нет */
const mergeLoc=(r,cloud)=>{try{const loc=LOC(r.col);if(!loc.length)return cloud;const seen=new Set(cloud.map(x=>x._id||x._cid));const extra=loc.filter(x=>!x._cid||!seen.has(x._cid));if(!extra.length)return cloud;const m=cloud.concat(extra);if(r.o.by)m.sort((a,b)=>(b[r.o.by]||0)-(a[r.o.by]||0));return m}catch(e){return cloud}};
/* после стольких отказов по правам запись остаётся на устройстве, но больше не отправляется сама */
const MAX_TRIES=5;
const locKeys=()=>{const a=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("loc_"))a.push(k)}}catch(e){}return a};
const locPending=()=>locKeys().reduce((n,k)=>{const a=LS.g(k,[]);return n+(Array.isArray(a)?a.filter(x=>!(x&&x._try>=MAX_TRIES)).length:0)},0);
function modeText(){$$(".mode").forEach(e=>{const p=locPending();e.textContent=live?(p?"Общие данные ✓ · отправляю "+p+"…":"Общие данные: видят все ✓"):(fb&&cloudErr?("Синхронизация не идёт: "+cloudErr):(fb?"Подключаемся к облаку…":"Локальный режим (только это устройство)"))})}
const T1=["wall","online","profiles","notifications","stories","giveaways","chat"];
const LAZY_T={activity:["activity"],play:["votes","scores"],photos:["memories"],admin:["activity"]};
const COL_REFIRE={feed:["wall"],photos:["memories"],people:["profiles"],activity:["activity"],play:["votes","scores"],chat:["chat","stories"],admin:["activity"]};
function sub(r){if(r.subbed)return;r.subbed=true;try{const cs=[];if(r.o.by)cs.push(fb.orderBy(r.o.by,"desc"));cs.push(fb.limit(r.o.n||50));
  fb.onSnapshot(fb.query(fb.collection(fb.db,r.col),...cs),sn=>{live=true;cloudErr="";const rows=sn.docs.map(d=>Object.assign(d.data(),{_id:d.id}));r.cloud=rows;r.cb(mergeLoc(r,rows));modeText()},e=>{r.subbed=false;cloudErr=errText(e);if(!e||e.code!=="permission-denied")live=false;r.cb(mergeLoc(r,r.cloud||view(r)));modeText()})}catch(e){r.subbed=false;live=false;cloudErr=errText(e);r.cb(mergeLoc(r,r.cloud||view(r)));modeText()}}
function watch(col,o,cb){const r={col,o,cb};regs.push(r);cb(view(r));if(fb&&T1.includes(col))sub(r)}
function ensureCol(col){if(!fb)return;regs.forEach(r=>{if(r.col===col&&!r.subbed)sub(r)})}
var fbUid=null,authReady=Promise.resolve();
/* ---------- вход, подтверждённый сервером ----------
   tg-auth проверяет Telegram и выдаёт custom token Firebase. В токене лежат ник и роль,
   их же проверяет firestore.rules. Права берём только отсюда, а не из localStorage. */
let authApi=null,pendingToken=null,claims=null;
const needAuth=()=>{if(user)return false;toast("Чтобы это сделать, войди через Telegram.");$("me").click();return true};
const ADMIN_SESSION=30*86400; /* как в firestore.rules: через 30 дней админ входит заново */
async function readClaims(){
  const u=authApi&&authApi.au.currentUser;fbUid=(u&&u.uid)||null;claims=null;
  if(u){try{const t=(await authApi.AU.getIdTokenResult(u)).claims;if(t.nick||t.tg)claims={nick:nickOf(t.nick),tg:String(t.tg||""),role:String(t.role||""),at:Number(t.auth_time)||0}}catch(e){}}
  /* id человека во всех записях должен совпадать с id в токене */
  if(claims&&claims.tg&&user&&nickOf(user.username)===claims.nick&&String(user.telegramId||"")!==claims.tg){user.telegramId=claims.tg;user.verified=true;LS.s("user",user)}
  return fbUid;
}
const hasRole=()=>!!(claims&&(claims.role==="admin"||claims.role==="owner")&&Date.now()/1000-claims.at<ADMIN_SESSION);
async function authLogin(token){
  if(!token)return false;
  pendingToken=token;
  if(!authApi)return false; /* облако ещё загружается: startCloud войдёт сам */
  try{await authApi.AU.signInWithCustomToken(authApi.au,token);pendingToken=null;await readClaims();queueRetry();authChanged();return true}
  catch(e){toast("Облако не подтвердило вход: "+((e&&e.code)||"ошибка")+". Попробуй войти ещё раз.");return false}
}
async function authLogout(){pendingToken=null;claims=null;fbUid=null;try{if(authApi)await authApi.AU.signOut(authApi.au)}catch(e){}authChanged()}
function authChanged(){try{syncAdminUI();updateChatClearBtn()}catch(e){}try{const el=$("admUid");if(el)el.textContent=fbUid||"—"}catch(e){}try{if(maintUntil)maintShow(maintUntil)}catch(e){}try{window.__dmReconnect&&window.__dmReconnect()}catch(e){}}
async function authIdToken(){const u=authApi&&authApi.au.currentUser;return u?u.getIdToken():""}
/* запрос к функции club: сервер сам проверяет, кто спрашивает. null — не вошли или сервер недоступен */
async function clubCall(body){
  try{
    try{await authReady}catch(e){}
    const t=claims&&await authIdToken();if(!t)return null;
    const r=await fetch(CLUB_FN,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+t},body:JSON.stringify(body)});
    return r.ok?await r.json():null;
  }catch(e){return null}
}
/* аккаунты, вошедшие до серверных ролей: просим подтвердить ник один раз, когда сервер уже умеет выдавать токен */
async function checkOldLogin(){
  if(!user||claims||pendingToken)return;
  try{
    const j=await (await fetch(TG_AUTH+"?action=ping")).json();
    if(!j||!j.firebase||claims||pendingToken||!user)return;
    user=null;LS.s("user",null);renderHead();renderProfile();
    toast("Мы усилили защиту входа. Подтверди аккаунт в Telegram ещё раз — XP и вещи на месте 💜");
  }catch(e){}
}
/* ---------- защитник сайта от спама и ботов ---------- */
const SG_BORN=Date.now();
const SG_GAP={chat:2000,dm:4000,wall:25000,letters:55000,reports:45000,gifts:6000,memories:20000,stories:20000,profiles:30000,giveaways:60000};
const SG_UGC={chat:1,wall:1,dm:1,letters:1,reports:1,gifts:1,memories:1,stories:1,profiles:1}; /* голосов здесь нет: повтор не пропускает id документа */
function spamGuard(col,text){
  try{
    if(!SG_UGC[col])return "";
    text=String(text==null?"":text);
    const now=Date.now(),t=text.trim().toLowerCase().replace(/\s+/g," ");
    let hpv="";document.querySelectorAll(".hp-field").forEach(i=>{if(i.value)hpv=i.value});
    const lhp=$("letterHp");
    if(hpv||(lhp&&lhp.value))return "bot";
    if(t.length&&now-SG_BORN<1500)return "bot";
    if(t.length>=3){
      const hist=LS.g("sg_dup_"+col,[]);
      if(hist.some(x=>x.h===t&&now-x.t<300000))return "dup";
      hist.push({h:t,t:now});LS.s("sg_dup_"+col,hist.slice(-40));
    }
    if(t.length){
      if((text.match(/https?:\/\//gi)||[]).length>2)return "links";
      if(/t\.me\/(?:join|\+)|joinchat|tg\.me\/join|telegram\.me\/join/i.test(text))return "invite";
      if(/(.)\1{7,}/.test(text))return "gibberish";
      if(t.length>=40&&new Set(t).size<5)return "gibberish";
    }
    const last=LS.g("sg_ts_"+col,0),gap=SG_GAP[col]||5000;
    if(last&&now-last<gap)return "rate";
    LS.s("sg_ts_"+col,now);
    return "";
  }catch(e){return ""}
}
function sgHoneypots(){
  try{document.querySelectorAll("form").forEach(f=>{if(!f.querySelector(".hp-field")){const i=document.createElement("input");i.type="text";i.className="hp-field";i.name="website";i.tabIndex=-1;i.autocomplete="off";i.setAttribute("aria-hidden","true");i.style.cssText="position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;border:0;padding:0";f.appendChild(i)}})}catch(e){}
  try{["wText","letterText","chtIn","dmIn","stTxt","mDesc"].forEach(id=>{
    const el=document.getElementById(id);if(!el||!el.parentNode)return;
    if(el.parentNode.querySelector(".hp-field"))return;
    const i=document.createElement("input");i.type="text";i.className="hp-field";i.name="website";i.tabIndex=-1;i.autocomplete="off";i.setAttribute("aria-hidden","true");i.style.cssText="position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;border:0;padding:0";
    el.parentNode.insertBefore(i,el.nextSibling);
  })}catch(e){}
}
sgHoneypots();
/* Запись в облако под заранее выбранным id. Повтор после обрыва связи попадает в тот же документ и не создаёт дубль. */
const rowOut=row=>{const d={};for(const k in row)if(k!=="_id"&&k!=="_cid"&&k!=="_try"&&row[k]!==undefined)d[k]=row[k];return d};
function cloudPut(col,row){
  writeAs(row);let t;
  const late=new Promise((_,no)=>{t=setTimeout(()=>no(Object.assign(new Error("timeout"),{code:"timeout"})),12000)});
  return Promise.race([fb.setDoc(fb.doc(fb.db,col,row._cid),rowOut(row)),late]).finally(()=>clearTimeout(t));
}
function keepLocal(col,data){
  const a=LOC(col).filter(x=>x._cid!==data._cid);a.unshift(data);
  if(!LS.s("loc_"+col,a.slice(0,col==="memories"?8:200)))return false;
  regs.filter(r=>r.col===col).forEach(r=>r.cb(mergeLoc(r,r.cloud||view(r))));
  return true;
}
/* writeAs: у каждой записи есть автор. Анонимные письма уходят без него. */
function writeAs(row){
  if(row.anon){row.authUid=null;return}
  row.authUid=fbUid||null;
  if(fbUid&&claims&&(!row.uid||nickOf(row.uid)===claims.nick)){if(row.from&&row.from===row.uid)row.from=fbUid;row.uid=fbUid}
}
/* opt.quiet — без сообщений и без очереди: голос, рекорд, лог покупки */
async function add(col,data,id,opt){
  const quiet=!!(opt&&opt.quiet);
  if(!user){lastErr="Чтобы это сделать, войди через Telegram.";if(!quiet)toast(lastErr);return false}
  try{await authReady}catch(e){}
  if(!data.anon&&data.uid===undefined)data.uid=activityId();
  const body=data.text!=null?data.text:data.details!=null?data.details:data.msg!=null?data.msg:data.subject!=null?data.subject:"";
  const sg=data.ai?"":spamGuard(col,body);
  if(sg){
    const M={rate:"Не так быстро 🙂 — сделай паузу",dup:"Похоже, такое уже отправляли",links:"Слишком много ссылок в сообщении",invite:"Ссылки-приглашения Telegram запрещены",gibberish:"Похоже на спам",bot:""};
    lastErr=M[sg]||"Сообщение не отправлено";
    if(M[sg])toast(M[sg]);
    return false;
  }
  data._cid=id||rid();
  if(fb){
    try{await cloudPut(col,data);return true}
    catch(e){
      lastErr=errText(e);
      if(quiet)return false;
      if(!keepLocal(col,data)){toast(lastErr+" Не удалось сохранить даже локально.");return false}
      toast("Не отправилось в облако: "+lastErr+" Сохранено на этом устройстве — отправлю, когда получится.");
      modeText();
      return true;
    }
  }
  if(!keepLocal(col,data)){toast("В браузере нет места");return false}
  return true;
}
/* ---------- общий рейтинг активности ---------- */
const activityId=()=>String(user&&(user.verified&&user.telegramId?"tg_"+user.telegramId:(user.username||user.name))||"guest").trim().toLowerCase().replace(/^@/,"").replace(/[^a-z0-9а-яё_.-]/gi,"_").slice(0,64);
/* Активность копится на устройстве и уходит одним документом «человек + день + устройство».
   В документе лежит итог за день, поэтому повторная отправка ничего не удваивает. */
const ACT_KEY="act_days";
let actTimer=0;
const devId=()=>{let d=LS.g("dev_id","");if(!d){d=rid(8);LS.s("dev_id",d)}return d};
const actDays=()=>{const o=LS.g(ACT_KEY,{});return o&&typeof o==="object"?o:{}};
function recordActivity(kind,points=0,streak=0){
  if(!user)return;
  const uid=activityId(),day=today(),id=uid+"_"+day+"_"+devId(),all=actDays();
  const r=all[id]||{uid,kind:"day",day,visit:0,actions:0,points:0,streak:0};
  r.name=String(user.name||user.username||"Участник").slice(0,48);r.username=String(user.username||"").slice(0,40);r.ts=Date.now();r.dirty=1;
  if(kind==="visit"){r.visit=1;r.streak=Math.max(r.streak,Number(streak)||0)}
  else{r.actions++;r.points+=Number(points)||0}
  all[id]=r;LS.s(ACT_KEY,all);
  if(!actTimer)actTimer=setTimeout(flushActivity,15000);
}
async function flushActivity(){
  clearTimeout(actTimer);actTimer=0;
  if(!fb)return;
  try{await authReady}catch(e){}
  for(const [id,r] of Object.entries(actDays())){
    if(!r.dirty){if(r.day!==today()){const a=actDays();delete a[id];LS.s(ACT_KEY,a)}continue}
    const sent=JSON.stringify(r),row=Object.assign({},r,{_cid:id});delete row.dirty;
    try{await cloudPut("activity",row)}catch(e){continue}
    const a=actDays();
    if(a[id]&&JSON.stringify(a[id])===sent){delete a[id].dirty;LS.s(ACT_KEY,a)}
  }
}
/* облако + ещё не отправленные итоги этого устройства */
function withMyActivity(list){const mine=actDays();return list.filter(r=>!mine[r._id]).concat(Object.values(mine))}
/* строка рейтинга: новые записи — итог за день, старые — отдельные visit/action */
function addActivity(a,r){
  if(r.kind==="visit"||(r.kind==="day"&&r.visit))a.days.add(r.day||new Date(r.ts||0).toLocaleDateString("sv"));
  if(r.kind==="action"){a.actions++;a.xp+=Number(r.points)||0}
  if(r.kind==="day"){a.actions+=Number(r.actions)||0;a.xp+=Number(r.points)||0}
  a.streak=Math.max(a.streak,Number(r.streak)||0);
  if(r.username)a.username=r.username;
  a.last=Math.max(a.last,Number(r.ts)||0);
}
function activityTotals(){
  const m=new Map();
  withMyActivity(activityRows).forEach(r=>{
    if(!r||!r.uid)return;
    let a=m.get(r.uid);if(!a){a={uid:r.uid,name:r.name||"Участник",username:r.username||"",days:new Set(),actions:0,xp:0,streak:0,last:0};m.set(r.uid,a)}
    addActivity(a,r);
  });
  return [...m.values()];
}
let activityRows=[];
function drawActivity(){
  const all=activityTotals().sort((a,b)=>(b.days.size+b.actions)-(a.days.size+a.actions)||b.xp-a.xp||b.last-a.last);
  const mine=all.find(a=>a.uid===activityId());
  $("activityStats").innerHTML='<div class="card"><small>ТВОИ ВИЗИТЫ</small><h2>'+(mine?mine.days.size:0)+'</h2><p class="muted">дней на сайте</p></div><div class="card"><small>ТВОИ ДЕЙСТВИЯ</small><h2>'+(mine?mine.actions:0)+'</h2><p class="muted">полезных активностей</p></div><div class="card"><small>ТВОЙ XP</small><h2>'+(mine?mine.xp:0)+'</h2><p class="muted">заработано за действия</p></div>';
  $("activityBoard").innerHTML=all.length?all.slice(0,50).map((a,i)=>'<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--ln)"><b style="width:28px;color:var(--ac);font-size:18px">'+(i===0?'🥇':i===1?'🥈':i===2?'🥉':(i+1)+'.')+'</b><span class="mini">'+esc((a.name||"?").trim()[0].toUpperCase())+'</span><div style="flex:1;min-width:0"><b>'+esc(a.name)+'</b>'+(a.username?'<div class="muted" style="font-size:12px">@'+esc(a.username)+'</div>':'')+'<div class="muted" style="font-size:12px">📅 '+a.days.size+' виз. · ⚡ '+a.actions+' действий · 🔥 серия '+a.streak+'</div></div><b>'+a.xp+' XP</b></div>').join(""):'<p class="muted">Пока нет активности. Войди на сайт и начни участвовать 💜</p>';
}
watch("activity",{by:"ts",n:1500},list=>{activityRows=list;if($("t-activity").classList.contains("on"))drawActivity();try{if($("t-admin").classList.contains("on"))drawAdminVisits()}catch(e){}});
/* ===== Общий доступ: подключаемся к Firebase с повторами и догоняем локальные сообщения ===== */
let cloudSyncing=false;
/* у записей, накопленных старой версией сайта, id нет: считаем его из содержимого, чтобы две вкладки не отправили запись дважды */
async function legacyId(row){try{return (await sha256(JSON.stringify(row))).slice(0,20)}catch(e){return rid()}}
/* после нового входа права другие — пробуем отправить отложенное ещё раз */
function queueRetry(){locKeys().forEach(k=>{const a=LS.g(k,[]);if(Array.isArray(a)&&a.some(x=>x&&x._try)){a.forEach(x=>{delete x._try});LS.s(k,a)}});syncLocalToCloud()}
async function syncLocalToCloud(){
  try{await authReady}catch(e){}
  if(!fb||cloudSyncing)return;cloudSyncing=true;
  try{
    for(const k of locKeys()){
      const col=k.slice(4),rows=LS.g(k,[]);
      if(!Array.isArray(rows)||!rows.length)continue;
      if(rows.some(r=>!r._cid)){for(const r of rows)if(!r._cid)r._cid=await legacyId(r);if(!LS.s(k,rows))continue}
      const done=new Set(),denied=new Set();let offline=false;
      for(const row of rows){
        if(row._try>=MAX_TRIES)continue;
        try{await cloudPut(col,row);done.add(row._cid)}
        catch(e){if(e&&(e.code==="permission-denied"||e.code==="invalid-argument"))denied.add(row._cid);else{offline=true;break}}
      }
      if(done.size||denied.size){
        const cur=LS.g(k,[]),rest=(Array.isArray(cur)?cur:[]).filter(r=>!done.has(r._cid));
        rest.forEach(r=>{if(denied.has(r._cid))r._try=(r._try||0)+1});
        if(rest.length)LS.s(k,rest);else try{localStorage.removeItem(k)}catch(e){}
      }
      if(offline)break;
    }
  }catch(e){}
  cloudSyncing=false;modeText();flushActivity();
}
(function(){const startCloud=async()=>{
  for(let n=0;n<90&&!fb;n++){
    try{
      const A=await import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),
            F=await fsMod();
      const app=(A.getApps&&A.getApps().length)?A.getApp():A.initializeApp({apiKey:"AIzaSyArXgj1boXt-4_qmowmK6Pkl0bXyoCe2WA",authDomain:"myspase-3305d.firebaseapp.com",projectId:"myspase-3305d",storageBucket:"myspase-3305d.firebasestorage.app",messagingSenderId:"1016695934795",appId:"1:1016695934795:web:fff8277583e371b4eb22ce",measurementId:"G-KPKQK17KLF"});
      fb={db:F.getFirestore(app),collection:F.collection,addDoc:F.addDoc,setDoc:F.setDoc,doc:F.doc,query:F.query,orderBy:F.orderBy,limit:F.limit,onSnapshot:F.onSnapshot,app:app};
      try{
        const AU=await import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js");
        const au=AU.getAuth(app);authApi={AU,au};
        authReady=(async()=>{
          try{await au.authStateReady()}catch(e){}
          if(pendingToken){try{await AU.signInWithCustomToken(au,pendingToken);pendingToken=null}catch(e){toast("Облако не подтвердило вход. Попробуй войти ещё раз.")}}
          await readClaims();authChanged();return fbUid;
        })();
      }catch(e){authReady=Promise.resolve(null)}
      try{authReady.then(()=>T1.forEach((c,i)=>setTimeout(()=>ensureCol(c),i*220)))}catch(e){regs.forEach(sub)}
      saveCloudProfile();authReady.then(checkOldLogin);try{if(typeof maintListen==="function")maintListen()}catch(e){}
      syncLocalToCloud();
      try{clearInterval(window.__cloudSyncT);window.__cloudSyncT=setInterval(syncLocalToCloud,45000)}catch(e){}
      break;
    }catch(e){fb=null;await new Promise(r=>setTimeout(r,n<4?4000:20000))}
  }
  modeText();
};const _sc=()=>{try{("requestIdleCallback" in window)?requestIdleCallback(startCloud,{timeout:5000}):setTimeout(startCloud,1500)}catch(e){startCloud()}};
if(document.readyState==="complete")_sc();else window.addEventListener("load",_sc,{once:true});})();
watch("gifts",{by:"ts",n:200},list=>{giftRows=list;try{if($("sheetM").classList.contains("on"))drawGiftsInProfile()}catch(e){}});

/* ---------- реакции и опросы (общие голоса) ---------- */
const E=["❤️","🔥","😂"];let VC={};
const mine=k=>LS.g("rx_"+k,0);
const rxHTML=k=>'<div class="rx" data-k="'+k+'">'+E.map(e=>'<button><span>'+e+'</span><i>0</i></button>').join("")+'</div>';
function drawRx(){$$(".rx").forEach(el=>{const k="r"+el.dataset.k;$$("button",el).forEach((b,i)=>{b.lastChild.textContent=(VC[k]||[])[i]||0;b.classList.toggle("on",!!mine(el.dataset.k+i))})})}
/* id документа = вопрос + человек, поэтому второй раз проголосовать нельзя. У реакций (r…) свой голос на каждый значок. */
async function vote(poll,opt){return add("votes",{poll,opt,ts:Date.now()},poll+(poll[0]==="r"?"_"+opt:"")+"_"+activityId(),{quiet:true})}
document.addEventListener("click",async e=>{
  const b=e.target.closest(".rx button");if(!b||needAuth())return;
  const d=b.parentNode,k=d.dataset.k,i=[...d.children].indexOf(b),r=b.getBoundingClientRect();
  confetti(r.left+r.width/2,r.top,[E[i]]);if(mine(k+i))return;
  LS.s("rx_"+k+i,1);((VC["r"+k]=VC["r"+k]||[])[i]=((VC["r"+k]||[])[i]||0)+1);drawRx();xp(2);unlock("react");vote("r"+k,i)});
const votedP=id=>LS.g("vote_"+id,null);
function drawPolls(){
  const g=$("pGrid");g.innerHTML="";
  POLLS.forEach(p=>{const c=document.createElement("div");c.className="card";c.innerHTML="<h3>"+esc(p.q)+"</h3>";
    const cn=VC[p.id]||[],total=p.o.reduce((a,_,i)=>a+(cn[i]||0),0),v=votedP(p.id);
    p.o.forEach((o,i)=>{const b=document.createElement("button");b.className="opt"+(v===i?" mine":"");const pc=total?Math.round((cn[i]||0)/total*100):0;
      b.innerHTML='<i style="width:'+(v!==null?pc:0)+'%"></i><span>'+esc(o)+(v!==null?" · "+pc+"%":"")+'</span>';
      b.onclick=async()=>{if(votedP(p.id)!==null||needAuth())return;LS.s("vote_"+p.id,i);(VC[p.id]=VC[p.id]||[])[i]=((VC[p.id]||[])[i]||0)+1;drawPolls();xp(5);unlock("vote");vote(p.id,i)};
      c.appendChild(b)});
    const s=document.createElement("small");s.textContent="Голосов: "+total;c.appendChild(s);g.appendChild(c)})}
const MOODS=[["😍","Любовь"],["🔥","Огонь"],["😎","Кайф"],["😴","Сон"],["😢","Грусть"]];
function drawMood(){const cn=VC.mood||[],v=votedP("mood"),total=MOODS.reduce((a,_,i)=>a+(cn[i]||0),0);
  $("moodBox").innerHTML=MOODS.map((m,i)=>'<button data-i="'+i+'" class="'+(v===i?"mine":"")+'">'+m[0]+'<small>'+(v!==null&&total?Math.round((cn[i]||0)/total*100)+"%":m[1])+'</small></button>').join("")}
mb(()=>{const _b=$("moodBox");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=e=>{const b=e.target.closest("button");if(!b||votedP("mood")!==null||needAuth())return;const i=+b.dataset.i;LS.s("vote_mood",i);(VC.mood=VC.mood||[])[i]=((VC.mood||[])[i]||0)+1;drawMood();confetti(e.clientX,e.clientY,[MOODS[i][0]]);xp(5);unlock("vote");vote("mood",i)};});
watch("votes",{n:3000},list=>{VC={};list.forEach(x=>{if(typeof x.poll!=="string")return;(VC[x.poll]=VC[x.poll]||[])[x.opt]=((VC[x.poll]||[])[x.opt]||0)+1});if($("t-play").classList.contains("on")){drawPolls();drawMood();drawRx()}});

/* ---------- отрисовка контента ---------- */
const simple=(r,l)=>'<span class="ic">'+r[0]+'</span>'+(l?'<small>'+l+'</small>':"")+'<h3>'+esc(r[1])+'</h3><p>'+esc(r[2])+'</p>';
const fill=(id,arr,fn)=>{const e=$(id);if(e)e.innerHTML=arr.map((r,i)=>'<div class="card">'+fn(r,i)+'</div>').join("")};
const PEOPLE={};
const personCard=(k,e,n,role,h,txt,top)=>{PEOPLE[k]={e,n,role,h,txt};return '<div class="card person'+(top?" top":"")+'"><div class="av" data-open="'+k+'">'+esc(n.trim()[0].toUpperCase())+'<span>'+e+'</span></div><div class="nm">'+esc(n)+'</div><div class="role">'+esc(role)+'</div>'+(h?'<a class="btn alt" style="margin:6px 0;padding:7px 12px" href="'+tgl(h)+'" target="_blank" rel="noopener">✉️ Написать '+esc(h)+'</a>':'<span class="muted">Личный контакт пока не указан</span>')+'<p>'+esc(txt)+'</p>'+rxHTML(k)+'</div>'};
function fillContent(){try{
const ag=$("admGrid");if(ag)ag.innerHTML=C.admins.map((r,i)=>personCard("m"+i,r[0],r[2],r[1].split(" · ")[1]||r[1],r[3],r[4],i<2)).join("");
const fg=$("friGrid");if(fg)fg.innerHTML=C.friends.map((r,i)=>{const h=(r[2].match(/@\w+/)||[""])[0];return personCard("f"+i,r[0],r[1],r[2].split(" · ")[0],h,r[3])}).join("");
const hg=$("achGrid");if(hg)hg.innerHTML=C.achievements.map((r,i)=>'<div class="card">'+simple(r,"ACHIEVEMENT "+String(i+1).padStart(2,"0"))+rxHTML("a"+i)+'</div>').join("");
fill("revGrid",C.reviews,r=>'<span class="ic">'+r[0]+'</span><small>'+esc(r[1]).toUpperCase()+'</small><h3>'+esc(r[2])+'</h3><p>'+esc(r[3])+'</p>');
fill("newGrid",C.newbies,r=>simple(r));fill("safeGrid",C.safety,r=>simple(r));fill("codeGrid",C.adminCode,r=>simple(r));fill("stepGrid",C.steps,r=>simple(r));fill("perkGrid",C.perks,r=>simple(r));
}catch(e){}}
fillContent();
document.addEventListener("click",e=>{const a=e.target.closest("[data-open]");if(!a)return;confetti(e.clientX,e.clientY);const p=PEOPLE[a.dataset.open];
  $("detBox").innerHTML='<div class="av" style="cursor:default">'+esc(p.n.trim()[0].toUpperCase())+'<span>'+p.e+'</span></div><div class="nm">'+esc(p.n)+'</div><div class="role">'+esc(p.role)+'</div><p style="margin:10px 0 14px;color:var(--mu)">'+esc(p.txt)+'</p>'+(p.h?'<a class="btn" href="'+tgl(p.h)+'" target="_blank" rel="noopener">Написать в Telegram ↗</a>':"")+'<button class="btn alt" id="detX">Закрыть</button>';
  $("detM").classList.add("on");$("detX").onclick=()=>$("detM").classList.remove("on")});
$("detM").onclick=e=>{if(e.target===$("detM"))$("detM").classList.remove("on")};


/* ---------- компактные таблицы: кто есть кто и где что ---------- */
function fillWho(){try{const rows=C.admins.map((r,i)=>["m"+i,r[2],r[1].split(" · ")[1]||r[1],r[3]]).concat(C.friends.map((r,i)=>["f"+i,r[1],r[2].split(" · ")[0],(r[2].match(/@\w+/)||[""])[0]]).filter(f=>!(f[3]&&C.admins.some(a=>String(a[3]).toLowerCase()===f[3].toLowerCase()))));
  const html='<tr><th>Кто</th><th>Роль</th><th>Где</th></tr>'+rows.map(x=>'<tr><td><span class="nmc" data-open="'+x[0]+'"><span class="mini">'+esc(x[1].trim()[0].toUpperCase())+'</span>'+esc(x[1])+'</span></td><td><span class="pill">'+esc(x[2])+'</span></td><td>'+(x[3]?'<a href="'+tgl(x[3])+'" target="_blank" rel="noopener">'+esc(x[3])+'</a>':'<span class="dim">—</span>')+'</td></tr>').join("");
  $$(".who").forEach(t=>t.innerHTML=html);
  const WH=[["📜","Правила",C.rules.length+" правил, чек-лист","rules"],["👑","Команда и друзья",C.admins.length+" админов · "+C.friends.length+" друзей","people/team"],["🏆","Достижения",C.achievements.length+" историй","home/ach"],["📸","Воспоминания","фото чата","photos"],["🔎","Участники","профили и поиск","people/members"],["💌","Стена","пожелания","feed/wall"],["⭐","Отзывы","мнения","feed/rev"],["🗳️","Опросы","голосования","play/polls"],["🥨","Игра","рейтинг","play/game"],["🧠","Викторина","про чат","play/quiz"],["🎡","Колесо","раз в 3 часа","play/wheel"],["🏅","Активность","кто чаще заходит и участвует","activity"]];
  const wt=$("whereTbl");if(wt)wt.innerHTML='<tr><th>Раздел</th><th>Что там</th><th></th></tr>'+WH.map(w=>'<tr><td>'+w[0]+' <b>'+w[1]+'</b></td><td class="dim">'+esc(w[2])+'</td><td><span class="lnk" style="cursor:pointer" data-go="'+w[3]+'">Открыть →</span></td></tr>').join("")}catch(e){}}
fillWho();

/* ---------- шапка, главная ---------- */
document.title=C.brand+" — наш чат";$("brand").innerHTML="✦ "+esc(C.brand)+' <i class="htag">'+esc(C.tagline)+"</i>";$("heroTag").textContent=C.tagline;$("heroTitle").innerHTML=C.title;$("heroText").textContent=C.text;if($("upd"))$("upd").textContent=C.updated;
if(C.telegram){$("chatBtn").href=C.telegram;$("chatBtn").classList.remove("hide")}
const TILES=[["📜","Правила","rules"],["👑","Команда","people/team"],["🏆","Достижения","home/ach"],["📸","Воспоминания","photos"],["🔎","Участники","people/members"],["💌","Стена","feed/wall"],["🗳️","Опросы","play/polls"],["🥨","Игра","play/game"],["🛍","Магазин","play/shop"],["✉️","Письмо","community/letter"],["🔔","Уведомления","community/notifications"],["🏅","Активность","activity"],["✦","Наша история","about"]];
if($("tiles"))$("tiles").innerHTML=TILES.map(t=>'<button data-go="'+t[2]+'"><b>'+t[0]+'</b>'+t[1]+(t[2]==="community/notifications"?'<span class="notice-badge hide" data-notice-badge></span>':"")+'</button>').join("");
const ST=[[C.rules.length,"правил"],[C.admins.length,"админов"],[C.friends.length,"друзей"],[C.achievements.length,"достижений"]];
$("stats").innerHTML=ST.map(s=>'<div><b data-n="'+s[0]+'">0</b><span>'+s[1]+'</span></div>').join("");
$$("#stats b").forEach(b=>{const n=+b.dataset.n;let i=0;const t=setInterval(()=>{i++;b.textContent=i;if(i>=n)clearInterval(t)},120)});
const ph=[C.tagline,"Добро пожаловать 💜","Здесь все свои ✨","Будь собой 🔥"];let pi=0;
setInterval(()=>{const t=$("heroTag");t.style.opacity=0;setTimeout(()=>{pi=(pi+1)%ph.length;t.textContent=ph[pi];t.style.opacity=1},400)},3300);
/* серия ежедневных визитов: считается автоматически при входе в аккаунт */
const dailyKey=()=>"daily_"+String(user&&(user.username||user.name)||"guest").toLowerCase().replace(/[^a-z0-9_@.-]/g,"_");
function drawDaily(){
  const key=dailyKey(),d=LS.g(key,{last:"",streak:0,gift:false});
  if(user&&d.last!==today()){
    const y=new Date(Date.now()-864e5).toLocaleDateString("sv");
    d.streak=d.last===y?d.streak+1:1;d.last=today();LS.s(key,d);
    recordActivity("visit",0,d.streak);
    xp(10+Math.min(d.streak,7)*2,true);
    if(d.streak>=3)unlock("streak");
    if(d.streak>=100&&!d.gift){d.gift=true;LS.s(key,d);unlock("streak100");xp(1000,true);setTimeout(()=>{confetti(...mid(),["🏆","🎁","💎","✨"]);toast("100 ДНЕЙ С MYSPACE! Твой подарок: +1000 XP и легендарный бейдж! 🏆")},500)}
  }
  const done=!!user&&d.last===today(),progress=Math.min(100,d.streak||0);
  $("dText").textContent=!user?"Войди через Telegram, чтобы твои ежедневные визиты засчитывались и прогресс сохранялся для этого аккаунта.":d.gift?"Ты прошёл 100 дней подряд и забрал легендарный подарок! Спасибо, что ты с MYSPACE 💜":done?"Сегодняшний визит засчитан! Возвращайся завтра, чтобы продолжить серию.":"Заходи каждый день подряд. На 100-й день тебя ждёт большой подарок!";
  $("dProgress").innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;font-weight:800;font-size:13px"><span>🏅 '+(d.streak||0)+' / 100 дней</span><span>'+progress+'%</span></div><div class="bar"><i style="width:'+progress+'%"></i></div><div style="font-size:12px;color:var(--mu)">'+(d.gift?"🎁 Награда получена":"🎁 Награда на 100-й день: +1000 XP и эксклюзивный бейдж 🏆")+'</div>';
  $("dBtn").disabled=!user;$("dBtn").textContent=!user?"Войди, чтобы начать":"🔥 Серия: "+(d.streak||0)+" дней";
}
$("dBtn").onclick=()=>{if(!user){openSheet();return}drawDaily();toast("Твой прогресс сохранён 💜")};
/* достижение дня */
let di=Math.floor(Date.now()/864e5)%C.achievements.length;
function drawDay(){const a=C.achievements[di];$("dayBox").innerHTML='<span class="ic" style="font-size:32px">'+a[0]+'</span><h3>'+esc(a[1])+'</h3><p>'+esc(a[2])+'</p><button class="btn alt" id="dayN" style="margin-top:12px">Другое ↻</button>';$("dayN").onclick=()=>{di=(di+1)%C.achievements.length;drawDay()}}
/* таймеры и дни рождения */
const evCards=EVENTS.map(ev=>{const c=document.createElement("div");c.className="card ctr";c.innerHTML="<small>"+esc(ev.t)+'</small><div class="big"></div>';$("eGrid").appendChild(c);return{ev,b:c.lastChild}});
function tick(){evCards.forEach(({ev,b})=>{const s=Math.floor((new Date(ev.d)-Date.now())/1000);b.textContent=s<=0?"🎉 Уже наступило!":Math.floor(s/86400)+" д "+Math.floor(s%86400/3600)+" ч "+Math.floor(s%3600/60)+" мин "+(s%60)+" с"})}
tick();setInterval(tick,1000);
BDAYS.forEach(p=>{const n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate());let dt=new Date(n.getFullYear(),p.m-1,p.d);if(dt<t0)dt=new Date(n.getFullYear()+1,p.m-1,p.d);const dd=Math.round((dt-t0)/864e5);
  const c=document.createElement("div");c.className="card ctr";c.innerHTML="<small>День рождения 🎂</small><div class='big'>"+esc(p.n)+(dd===0?": 🎉 сегодня!":": через "+dd+" дн.")+"</div>";$("eGrid").appendChild(c)});
if(!EVENTS.length&&!BDAYS.length)$("eventsWrap").classList.add("hide");

/* ---------- правила: чек-лист ---------- */
let rok=LS.g("rok",[]);
let _rulesDrawn=false;function maybeDrawRules(){if(_rulesDrawn)return;_rulesDrawn=true;drawRules()}
function drawRules(){$("rulesGrid").innerHTML=C.rules.map((r,i)=>'<button class="card rule'+(rok.includes(i)?" done":"")+'" data-i="'+i+'"><span class="ic">'+r[0]+'</span><small>ПРАВИЛО '+(i+1)+'</small><h3>'+esc(r[1])+'</h3><p>'+esc(r[2])+'</p><span class="chk">'+(rok.includes(i)?"✓ Понял":"Нажми, если понял")+'</span></button>').join("");
  $("rBar").style.width=rok.length/C.rules.length*100+"%";$("rCnt").textContent="Прочитано: "+rok.length+" из "+C.rules.length}
mb(()=>{const _rg=$("rulesGrid");if(!_rg||_rg.dataset.b)return;_rg.dataset.b="1";_rg.onclick=e=>{const b=e.target.closest(".rule");if(!b)return;const i=+b.dataset.i;
  if(rok.includes(i))rok=rok.filter(x=>x!==i);else{rok.push(i);confetti(e.clientX,e.clientY,["✅","✨"])}
  LS.s("rok",rok);drawRules();if(rok.length===C.rules.length){confetti(...mid());xp(20);unlock("rules")}}});

/* ---------- стена ---------- */
watch("wall",{by:"ts",n:30},list=>{try{renderWallPrev(list)}catch(e){}const g=$("wGrid");if(!g||!$("t-feed").classList.contains("on"))return;
  if(!list.length){g.innerHTML='<div class="empty">Пока пусто. Оставь первое пожелание 💜</div>';return}
  g.innerHTML="";list.forEach((x,i)=>{const d=document.createElement("div");d.className="sticky";d.style.setProperty("--r",(((i*37)%7)-3)+"deg");
    const p=document.createElement("p");p.textContent=x.text;const s=document.createElement("small");s.textContent=(x.name||"Аноним")+" · "+new Date(x.ts).toLocaleDateString("ru-RU");d.append(p,s);g.appendChild(d)})});
$("wSend").onclick=async()=>{const text=$("wText").value.trim(),name=$("wName").value.trim().slice(0,40)||"Аноним";
  if(!text){$("wMsg").textContent="Напиши пару слов.";return}
  if(Date.now()-LS.g("wallLast",0)<30000){$("wMsg").textContent="Подожди немного перед следующим.";return}
  const scan=aiScan(text);
  if(scan.level>=2){$("wMsg").textContent="⚠️ Сообщение содержит нецензурную лексику и не может быть отправлено.";return}
  $("wMsg").textContent="";
  $("wSend").disabled=true;
  if(await add("wall",{text:text.slice(0,200),name,ts:Date.now()})){$("wText").value="";$("wMsg").textContent="Отправлено 💜";LS.s("wallLast",Date.now());confetti(innerWidth/2,innerHeight/2,["💌","💜"]);xp(10);unlock("wall");aiReport(text,"wall",name)}
  $("wSend").disabled=false};
$("wText").addEventListener("input",()=>{$("wCnt").textContent=$("wText").value.length+" / 200"});
$("wText").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("wSend").click()}});
$("toWall").onclick=()=>go("feed","wall");

/* ---------- чат ---------- */
const chatSelf=()=>user?(user.name||user.username||"Участник"):"Гость";
let aiAutoOn=LS.g("aiAutoReply",false);
let giveaways=[];
watch("giveaways",{by:"ts",n:50},list=>{giveaways=list;renderGiveaway()});
$("chatClear").onclick=clearChat;
const aiBtn=$("chatAi");
function aiBtnSync(){if(!aiBtn)return;aiBtn.classList.toggle("on",aiAutoOn);aiBtn.textContent=aiAutoOn?"🤖✓":"🤖";aiBtn.title=aiAutoOn?"ИИ отвечает за тебя — нажми, чтобы выключить":"ИИ отвечает в чате вместо тебя — нажми, чтобы включить"}
aiBtnSync();
aiBtn.addEventListener("click",()=>{aiAutoOn=!aiAutoOn;LS.s("aiAutoReply",aiAutoOn);aiBtnSync();toast(aiAutoOn?"🤖 ИИ теперь отвечает в чате за тебя":"ИИ больше не отвечает за тебя")});

/* ---------- приветствие в чате ---------- */
function renderWelcome(){
  const box=$("chatWelcome");if(!box)return;
  box.innerHTML='<b>💬 Добро пожаловать в чат!</b> Здесь ты можешь общаться с участниками сообщества, но <span style="color:#ff4444;font-weight:700">нельзя писать маты и оскорблять других</span>. За каждое сообщение даётся +2 XP. Будь вежлив — так тут уютнее 💜';
}

/* ---------- розыгрыши ---------- */
const GIVEAWAY_PRIZE=1000;const GIVEAWAY_LIMIT=10;

function givLeft(g){
  if(!g||!g.endsAt)return"";
  const ms=g.endsAt-Date.now();
  if(ms<=0)return"⏰ Время вышло — выбираем победителя…";
  const t=Math.floor(ms/1000),d=Math.floor(t/86400),h=Math.floor(t%86400/3600),m=Math.floor(t%3600/60),ss=t%60;
  const z=n=>String(n).padStart(2,"0");
  return"⏳ Осталось: "+d+"д "+z(h)+":"+z(m)+":"+z(ss);
}
function renderGiveaway(){
  const active=giveaways.find(g=>g.status==="active");
  ["chatGiveaway","homeGiveaway"].forEach(function(id){
    const box=$(id);if(!box)return;
    if(!active){box.style.display="none";return}
    const participants=active.participants||[];
    const joined=participants.length;
    const meJoined=participants.includes(activityId());
    const canJoin=joined<GIVEAWAY_LIMIT&&!meJoined&&user;
    box.style.display="block";
    box.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px"><div><b>🎁 Розыгрыш: +'+GIVEAWAY_PRIZE+' XP</b><div class="muted" style="font-size:12px">Участников: '+joined+'/'+GIVEAWAY_LIMIT+' · Победителя случайно выберет сервер</div><div class="muted givCd" style="font-size:12px;font-weight:700"></div></div></div>'+(meJoined?'<div class="msg" style="background:var(--ac2);color:#fff">Ты участвуешь в розыгрыше. Жди результата! 🍀</div>':canJoin?'<button class="btn givJoin" type="button">✅ Участвовать в розыгрыше</button>':joined>=GIVEAWAY_LIMIT?'<div class="msg">Лимит участников исчерпан. Розыгрыш скоро завершится.</div>':'<div class="msg">Войди, чтобы участвовать.</div>');
    box.querySelectorAll(".givJoin").forEach(function(b){b.onclick=joinGiveaway});
    const cd=box.querySelector(".givCd");if(cd)cd.textContent=givLeft(active);
  });
}
/* итог подводит функция club: у всех один и тот же победитель, участник только просит проверить */
const drawAsked={};
async function giveawayDraw(g){
  if(!g._id||!claims||Date.now()-(drawAsked[g._id]||0)<60000)return;
  drawAsked[g._id]=Date.now();await clubCall({action:"giveaway-draw",id:g._id});
}
/* приз получает победитель, один раз; старые розыгрыши (без draw) уже были начислены прежней версией */
function giveawayClaim(){
  if(!user)return;
  const got=LS.g("givClaimed",[]),me=activityId();
  giveaways.forEach(g=>{
    if(g.status!=="ended"||g.draw!=="server"||g.winner!==me||got.includes(g._id))return;
    got.push(g._id);LS.s("givClaimed",got.slice(-50));
    xp(Number(g.prize)||GIVEAWAY_PRIZE,true);mcAdd("gold",500);
    toast("🎉 Ты победил в розыгрыше! +"+(Number(g.prize)||GIVEAWAY_PRIZE)+" XP и 🥇 +500 MC Золота");
    confetti(...mid(),["🎁","💎","✨"]);
  });
}
const givFull=g=>(g.participants||[]).length>=(Number(g.limit)||GIVEAWAY_LIMIT);
function giveawayTick(){
  try{
    const now=Date.now();
    giveaways.forEach(g=>{if(g.status==="active"&&(givFull(g)||(g.endsAt&&now>=g.endsAt)))giveawayDraw(g)});
    const active=giveaways.find(g=>g.status==="active");
    if(active)document.querySelectorAll(".givCd").forEach(el=>{el.textContent=givLeft(active)});
    giveawayClaim();
  }catch(e){}
}
setInterval(giveawayTick,1000);
/* ---------- режим обновления (maintenance) ---------- */
const MAINT_TIPS=["XP заходит за каждый день входа 🏅","Серия входов — двойной бонус 🔥","ИИ отвечает без ключа 🤖","Розыгрыш +1000 XP каждую неделю 🎁","Фото и истории видят все участники 📸"];
let maintUntil=0,maintAllowed=[],maintTipI=0,maintTipOn=false;
function maintBypass(){
  try{
    /* ник берём из токена: имя в localStorage можно подставить любое */
    const un=String((claims&&claims.nick)||"").toLowerCase();
    if(un&&maintAllowed.indexOf(un)>=0)return true;
    return isCommunityAdmin();
  }catch(e){return false}
}
function maintShow(until){
  maintUntil=Number(until)||0;
  const el=$("maintM");if(!el)return;
  if(maintBypass()){el.style.display="none";return}
  el.style.display="flex";maintTick();
  if(!maintTipOn){maintTipOn=true;
    const tip=$("maintTip");if(tip)tip.textContent=MAINT_TIPS[0];
    setInterval(()=>{maintTipI=(maintTipI+1)%MAINT_TIPS.length;const t=$("maintTip");if(t&&el.style.display!=="none")t.textContent=MAINT_TIPS[maintTipI]},4000)}
}
function maintHide(){const el=$("maintM");if(el)el.style.display="none";maintUntil=0}
function maintTick(){
  const el=$("maintM");if(!el||el.style.display==="none"||!maintUntil)return;
  const ms=maintUntil-Date.now();
  if(ms<=0){maintHide();try{location.reload()}catch(e){}return}
  const t=Math.floor(ms/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),ss=t%60;
  const z=n=>String(n).padStart(2,"0");
  const cd=$("maintCd");if(cd)cd.textContent=(h?h+":":"")+z(m)+":"+z(ss);
}
setInterval(maintTick,1000);
function maintApply(d){
  try{
    if(d&&d.active){
      maintAllowed=(Array.isArray(d.allowed)?d.allowed:[]).map(x=>String(x).replace(/^@/,"").trim().toLowerCase()).filter(Boolean);
      maintShow(d.until||0);
    }else maintHide();
  }catch(e){}
}
function maintListen(){
  if(!fb)return;
  try{fb.onSnapshot(fb.doc(fb.db,"status","site"),sn=>{const d=sn.exists&&sn.exists()?sn.data():null;maintApply(d||null)},()=>{})}catch(e){}
}
async function maintSet(mins){
  const msg=$("admMaintMsg");
  if(!adminPanelOpen()){toast("Только админ может менять режим обновления");return}
  if(!fb){if(msg)msg.textContent="Нет связи с Firebase";return}
  const allowed=String(($("admMaintAllowed")&&$("admMaintAllowed").value)||"").split(",").map(x=>String(x).replace(/^@/,"").trim().toLowerCase()).filter(Boolean);
  try{
    await fb.setDoc(fb.doc(fb.db,"status","site"),{active:mins>0,until:mins>0?Date.now()+mins*60000:0,allowed,by:activityId(),ts:Date.now()},{merge:true});
    if(msg)msg.textContent=mins>0?("Обновление включено на "+mins+" мин 🚧"):"Обновление завершено ✅";
    toast(mins>0?"🚧 Режим обновления включён":"✅ Обновление завершено");
  }catch(e){if(msg)msg.textContent=errText(e)}
}

async function startGiveaway(){
  if(!adminPanelOpen()){toast("Только админ может начать розыгрыш");return}
  if(!fb){toast("Нет связи с Firebase");return}
  if(giveaways.some(g=>g.status==="active")){toast("Розыгрыш уже идёт — дождись итога");return}
  const row={prize:GIVEAWAY_PRIZE,limit:GIVEAWAY_LIMIT,participants:[],winner:null,status:"active",ts:Date.now(),endsAt:Date.now()+7*24*60*60*1000,createdBy:activityId()};
  const ok=await add("giveaways",row);
  if(ok){toast("Розыгрыш начался! +"+GIVEAWAY_PRIZE+" XP, лимит "+GIVEAWAY_LIMIT+" человек. ⏰ Победителя выберет сервер: когда наберётся лимит или через 7 дней");admLog("Начат розыгрыш","+1000 XP, лимит 10, срок 7 дней")}
}

async function joinGiveaway(){
  if(needAuth())return;
  const g=giveaways.find(x=>x.status==="active"),me=activityId();
  if(!g){toast("Активного розыгрыша нет");return}
  if((g.participants||[]).includes(me)){toast("Ты уже участвуешь");return}
  if(givFull(g)){toast("Лимит участников исчерпан");return}
  if(!fb||!g._id){toast("Нет связи с облаком");return}
  /* arrayUnion добавляет одного человека и не затирает тех, кто нажал в ту же секунду; лимит проверяют правила */
  try{const F=await fsMod();await F.updateDoc(F.doc(fb.db,"giveaways",g._id),{participants:F.arrayUnion(me)});toast("Ты участвуешь в розыгрыше! 🍀")}
  catch(e){toast("Не удалось присоединиться: "+errText(e))}
}

/* ---------- очистка чата ---------- */
async function clearChat(){
  if(!adminPanelOpen()){toast("Только админ может очищать чат");return}
  if(!confirm("Удалить все сообщения из чата? Это необратимо."))return;
  if(!fb){LOC("chat").length=0;LS.s("loc_chat",[]);toast("Чат очищен (локально)");return}
  try{
    const F=await fsMod();
    const sn=await F.getDocs(F.query(F.collection(fb.db,"chat")));
    for(const d of sn.docs){await F.deleteDoc(F.doc(fb.db,"chat",d.id))}
    toast("Чат очищен. Удалено сообщений: "+sn.size);
    admLog("Очистка чата","удалено: "+sn.size);
  }catch(e){toast("Не удалось очистить чат: "+errText(e))}
}

/* ---------- ИИ: модерация и автоответ ---------- */
const AI_NSFW=[
  "бля","бляд","блядь","блять","блят","бляха","хуй","хуя","хуе","хуи","хуёв","хуево","хуеплет","хуесос","хуеплет","хуево","пизд","пизда","пиздюк","пиздят","пиздюля","пиздюк","пиздюлина","ебал","ебан","ебать","ебат","ебет","ебу","ебуч","ебучий","ёбн","ебн","заеб","наеб","отъеб","уеб","уебок","уёбок","сука","сучка","сучк","сучка","мудак","мудила","мудил","пидор","пидар","педик","пидорок","гандон","гондон","гондон","долбоеб","долбаеб","долбоёб","ахуе","охуе","нахуй","похуй","говно","срать","срань","срач","жоп","жопа","жопой","залуп","залупа","манда","мандавошка","шлюх","шлюха","проститут","ублюд","выбляд","выблядок","хер","херн","хрен","курв","курва","тварь","мразь","дебил","идиот","кретин","дурак","дура","тупой","тупая","тупиц","тупица","лох","лохма","чмо","быдло","козел","козёл","сволоч","сволочь","падл","падло","скотин","урод","психопат","ненавиж","убей","убью","сдохни","сдохн","сгинь","чтоб ты сдох","заткнись","заткни","пошел ты","пошёл ты","иди на","иди на хуй","идиотк","идиот","блядская","блядский","блядство","хуёвый","хуёво","хуёво","пиздюк","пиздюлина","пиздят","ебануть","ебнутый","ебанулся","заебать","наебать","отъебать","уебать","въебать","выебать","проебать","заебался","наебался","отъебался","уебался","въебался","выебался","проебался","ебать","ебался","ебаться","заебать","наебать","отъебать","уебать","въебать","выебать","проебать","бля","блядь","блять","блят","бляха","хуй","хуя","хуе","хуи","хуёв","хуево","хуеплет","хуесос","хуеплет","хуево","пизд","пизда","пиздюк","пиздят","пиздюля","пиздюк","пиздюлина","ебал","ебан","ебать","ебат","ебет","ебу","ебуч","ебучий","ёбн","ебн","заеб","наеб","отъеб","уеб","уебок","уёбок","сука","сучка","сучк","сучка","мудак","мудила","мудил","пидор","пидар","педик","пидорок","гандон","гондон","гондон","долбоеб","долбаеб","долбоёб","ахуе","охуе","нахуй","похуй","говно","срать","срань","срач","жоп","жопа","жопой","залуп","залупа","манда","мандавошка","шлюх","шлюха","проститут","ублюд","выбляд","выблядок","хер","херн","хрен","курв","курва","тварь","мразь","дебил","идиот","кретин","дурак","дура","тупой","тупая","тупиц","тупица","лох","лохма","чмо","быдло","козел","козёл","сволоч","сволочь","падл","падло","скотин","урод","психопат","ненавиж","убей","убью","сдохни","сдохн","сгинь","чтоб ты сдох","заткнись","заткни","пошел ты","пошёл ты","иди на","иди на хуй","идиотк","идиот"
];
function aiClean(s){
  return String(s||"").toLowerCase()
    .replace(/[@4а]/g,"а").replace(/0о/g,"о").replace(/[1!l|]/g,"и").replace(/3е/g,"е")
    .replace(/[5s]/g,"с").replace(/[7t]/g,"т").replace(/[8b]/g,"б").replace(/[9g]/g,"г")
    .replace(/[6b]/g,"б").replace(/[2z]/g,"з").replace(/ё/g,"е").replace(/[^a-zа-я0-9 ]/g," ")
    .replace(/\s+/g," ").trim();
}
function aiScan(text){
  const t=aiClean(text),hits=[];
  if(!t)return{level:0,hits:hits};
  const words=t.split(" ");
  AI_NSFW.forEach(w=>{
    const ww=w.replace(/ё/g,"е");
    if(words.some(x=>x===ww||(ww.length>=3&&x.indexOf(ww)===0)||(x.length>=4&&ww.indexOf(x)===0&&ww.length>=3)))if(hits.indexOf(w)<0)hits.push(w);
  });
  const caps=String(text||"").replace(/[^A-ZА-ЯЁ]/g,"").length,letters=String(text||"").replace(/[^A-Za-zА-Яа-яЁё]/g,"").length;
  const spam=/(.)\1{6,}/.test(text)||/(https?:\/\/|t\.me\/)\S+/i.test(text)&&letters>0&&letters<60;
  const shout=letters>12&&caps/letters>0.75;
  let level=0;
  if(hits.length)level=hits.length>=3?3:2;
  if(spam||shout)level=Math.max(level,1);
  return{level:level,hits:hits,spam:spam,shout:shout};
}
const WORD_CATS={
  mat:{label:"Мат",color:"#ff4444",words:["бля","бляд","блядь","блять","блят","бляха","сука","сучка","сучк","пизд","пизда","пиздюк","пиздят","пиздюля","пиздюлина","хуй","хуя","хуе","хуи","хуёв","хуево","хуеплет","хуесос","ебал","ебан","ебать","ебат","ебет","ебу","ебуч","ебучий","ёбн","ебн","заеб","наеб","отъеб","уеб","уебок","уёбок","мудак","мудила","мудил","пидор","пидар","педик","пидорок","гандон","гондон","долбоеб","долбаеб","долбоёб","ахуе","охуе","нахуй","похуй","говно","срать","срань","срач","жоп","жопа","жопой","залуп","залупа","манда","мандавошка","шлюх","шлюха","проститут","ублюд","выбляд","выблядок","хер","херн","хрен","курв","курва"]},
  insult:{label:"Оскорбления",color:"#ff8844",words:["тварь","мразь","дебил","идиот","кретин","дурак","дура","тупой","тупая","тупиц","тупица","лох","лохма","чмо","быдло","козел","козёл","сволоч","сволочь","падл","падло","скотин","урод","психопат","идиотк"]},
  threat:{label:"Угрозы",color:"#ff0000",words:["ненавиж","убей","убью","сдохни","сдохн","сгинь","чтоб ты сдох","заткнись","заткни","пошел ты","пошёл ты","иди на","иди на хуй"]},
  spam:{label:"Спам и реклама",color:"#4444ff",words:["t.me","telegram.org","http://","https://","реклама","купи","продам","скидка","бонус","заработок","зарабатыв"]}
};
let adminWordCats=LS.g("admin_word_cats",{mat:true,insult:true,threat:true,spam:false});
function adminWordCatMatch(text,cat){
  const t=aiClean(text);
  const words=WORD_CATS[cat].words;
  return words.some(w=>{
    const ww=w.replace(/ё/g,"е");
    return t.split(" ").some(x=>x===ww||(ww.length>=3&&x.indexOf(ww)===0)||(x.length>=4&&ww.indexOf(x)===0&&ww.length>=3));
  });
}
function renderAdminWordCats(){
  const box=$("adminWordCats");if(!box)return;
  box.innerHTML="";
  Object.entries(WORD_CATS).forEach(([key,cat])=>{
    const on=!!adminWordCats[key];
    const d=document.createElement("label");
    d.className="chk-row";
    d.style.display="flex";d.style.alignItems="center";d.style.gap="8px";d.style.padding="6px 0";
    const cb=document.createElement("input");cb.type="checkbox";cb.checked=on;
    cb.addEventListener("change",()=>{adminWordCats[key]=cb.checked;LS.s("admin_word_cats",adminWordCats);});
    const b=document.createElement("b");b.textContent=cat.label;b.style.color=cat.color;
    const p=document.createElement("p");p.textContent=cat.words.length+" слов";p.style.margin="0";p.style.fontSize="12px";p.style.color="var(--mu)";
    d.append(cb,b,p);box.append(d);
  });
}
async function adminDelByCats(){
  if(!adminPanelOpen())return;
  if(!fb){toast("Нет связи с Firebase");return}
  const cats=Object.entries(adminWordCats).filter(([k,v])=>v).map(([k])=>k);
  if(!cats.length){$("adminDelMsg").textContent="Выбери хотя бы одну категорию.";return}
  const chats=admData.chat||[];
  let del=0;
  for(const x of chats){
    if(!x._id)continue;
    const hit=cats.some(c=>adminWordCatMatch(x.text||"",c));
    if(hit){
      try{const F=await fsMod();await F.deleteDoc(F.doc(fb.db,"chat",x._id));del++;}catch(e){}
    }
  }
  $("adminDelMsg").textContent=del?"Удалено сообщений: "+del:"Ничего не найдено по выбранным категориям.";
  admLog("Массовое удаление чата по категориям",cats.join(", ")+" · удалено: "+del);
  setTimeout(()=>{$("adminDelMsg").textContent=""},4000);
}
const AI_REPLIES=[
  "Я тут 👋 Если что-то непонятно про сайт — спрашивай, подскажу.",
  "Кстати, за активность в чате дают XP ⭐ Играл уже в «Ловца»?",
  "Хорошая мысль 💜 А новичкам у нас всегда рады — напиши им первым.",
  "Если нужна помощь с правилами или разделами — я рядом 🤖",
  "Держите чат добрым: без мата и обид — так тут уютнее 💜",
  "Есть вопрос по сайту? Спроси меня — отвечу без занудства."
];
function aiChatReply(text){
  const t=aiClean(text);
  if(!t||t.length<3)return null;
  if(Math.random()>0.55)return null;
  return AI_REPLIES[Math.floor(Math.random()*AI_REPLIES.length)];
}
let aiLiveAt=0;
async function aiChatAnswer(text){
  const local=()=>{const r=aiChatReply(text);if(r)setTimeout(()=>{aiSay(r)},900+Math.random()*900)};
  try{
    if(typeof window.aiLive!=="function"||Date.now()-aiLiveAt<9000){local();return}
    aiLiveAt=Date.now();
    const r=await window.aiLive(String(text||"").slice(0,400));
    if(r)setTimeout(()=>{aiSay(r)},600+Math.random()*700);else local();
  }catch(e){local()}
}
function aiSay(text){
  if(!user)return Promise.resolve(false);
  return add("chat",{text:String(text).slice(0,300),name:"ИИ-помощник",username:String(user.username||"").slice(0,33),photo:"",ai:true,ts:Date.now()});
}
function aiReport(text,where,author){
  const r=aiScan(text);
  if(r.level<2)return r;
  const row={text:String(text).slice(0,300),where:where,author:String(author||"Участник").slice(0,48),level:r.level,hits:r.hits.join(", "),ts:Date.now(),status:"open"};
  add("aiFlags",row,undefined,{quiet:true});
  return r;
}

/* ---------- воспоминания ---------- */
/* вшитые фото приложения: видны всем на каждом устройстве; ts — дата релиза */
var MEM_SEED=["assets/seed-1.jpg","assets/seed-2.jpg","assets/seed-3.jpg"];var SEED_TS=1797638400000;
/* номера всех копий фото; через REST, потому что SDK скачал бы и сами картинки (до 700 КБ каждая) */
async function memCopies(it){
  if(it.ts==null)return[];
  const r=await fetch("https://firestore.googleapis.com/v1/projects/"+fb.db.app.options.projectId+"/databases/(default)/documents:runQuery",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({structuredQuery:{select:{fields:[{fieldPath:"name"}]},from:[{collectionId:"memories"}],where:{fieldFilter:{field:{fieldPath:"ts"},op:"EQUAL",value:{integerValue:String(it.ts)}}}}})});
  if(!r.ok)throw new Error("Не удалось найти копии фото ("+r.status+"). Попробуй ещё раз.");
  return (await r.json()).map(x=>x.document).filter(d=>d&&((d.fields&&d.fields.name&&d.fields.name.stringValue)||"")===(it.name||"")).map(d=>d.name.split("/").pop());
}
async function memDelete(it){
  if(it&&it.uid==="seed"){
    try{var h=LS.g("memSeedHid",[]);if(h.indexOf(it.url)<0){h.push(it.url);LS.s("memSeedHid",h)}}catch(e){}
    regs.filter(r=>r.col==="memories").forEach(r=>r.cb(mergeLoc(r,r.cloud||view(r))));
    return"";
  }
  if(fb){
    try{
      const F=await fsMod();
      /* старый сайт отправлял одно фото сотни раз: убираем все копии, иначе оно появится снова */
      const del=id=>F.deleteDoc(F.doc(fb.db,"memories",id));
      if(it._id)await del(it._id);
      const ids=(await memCopies(it)).filter(id=>id!==it._id);
      for(let i=0;i<ids.length;i+=20)await Promise.all(ids.slice(i,i+20).map(del));
    }catch(e){return errText(e)}
  }
  LS.s("loc_memories",LOC("memories").filter(y=>Number(y.ts)!==Number(it.ts)));
  regs.filter(r=>r.col==="memories").forEach(r=>r.cb(mergeLoc(r,r.cloud||view(r))));
  return"";
}
watch("memories",{by:"ts",n:40},list=>{
  try{
    const seen={};
    list=list.filter(x=>{if(!x.url)return true;if(seen[x.url])return false;seen[x.url]=1;return true});
    const hid=LS.g("memSeedHid",[]);
    const seeded=MEM_SEED.filter(u=>hid.indexOf(u)<0&&!seen[u]).map((u,i)=>({url:u,type:"image",text:"",name:"MYSPACE",ts:SEED_TS-i,uid:"seed"}));
    list=list.concat(seeded).sort((a,b)=>(b.ts||0)-(a.ts||0));
  }catch(e){}
  if(!$("t-photos").classList.contains("on"))return;
  const g=$("memGrid");$("memCnt").textContent=list.length?"Фото в архиве: "+list.length+(live?" · общие":" · только на этом устройстве"):"";
  if(!list.length){g.innerHTML='<div class="empty">Пока пусто. Добавь первое воспоминание ✨</div>';return}
  g.innerHTML="";list.forEach(it=>{const c=document.createElement("div");c.className="card mem";const im=document.createElement("img");im.alt=it.text||"Фото";im.loading="lazy";
    const src=it.url||"";
    if(src.startsWith("data:image")||src.startsWith("https://")||src.startsWith("assets/"))im.src=src;
    im.onclick=()=>{const l=$("lbBox");l.innerHTML="";const i2=document.createElement("img");i2.src=im.src;const p=document.createElement("p");p.style.cssText="text-align:center;margin-top:10px";p.textContent=it.text||"";l.append(i2,p);$("lbM").classList.add("on")};
    const bd=document.createElement("div");bd.className="bd";const p=document.createElement("p");p.textContent=it.text||"";const s=document.createElement("small");s.textContent=(it.name?it.name+" · ":"")+new Date(it.ts).toLocaleDateString("ru-RU");bd.append(p,s);
    const own=it.uid==="seed"||(it.authUid!=null?it.authUid===fbUid:(it.uid!=null?it.uid===activityId():false));
    if(canAdmin()||own){
      const del=document.createElement("button");del.type="button";del.className="mem-del";del.textContent="🗑";del.title="Удалить фото";del.setAttribute("aria-label","Удалить фото");
      del.onclick=async e=>{e.stopPropagation();if(!confirm("Удалить это фото?"))return;del.disabled=true;
        const err=await memDelete(it);
        if(err){del.disabled=false;toast("Не удалось удалить: "+err)}else toast("Фото удалено 🗑")};
      c.appendChild(del);
    }
    c.append(im,bd);g.appendChild(c)})});
$("lbM").onclick=e=>{if(e.target===$("lbM"))$("lbM").classList.remove("on")};
let pfile=null;
var SB={url:"https://rvqoklhoujvhwgafhzyi.supabase.co",key:"sb_publishable_E0uEQvZ2kfCEc1yIzP0msA_hHIxTpUz",bucket:"media"};
async function ensureStorage(){if(!fb||fb.storage)return;try{const S=await import("https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js");fb.storage=S.getStorage(fb.app);fb.ref=S.ref;fb.uploadBytes=S.uploadBytes;fb.getDownloadURL=S.getDownloadURL}catch(e){}}
async function sbUpload(blob,kind){
  try{
    const uid=(typeof fbUid==="string"&&fbUid)?String(fbUid).replace(/[^a-zA-Z0-9_-]/g,""):"anon";
    const t=(blob&&blob.type)||"";
    const ext=t.includes("png")?"png":t.includes("webp")?"webp":t.includes("gif")?"gif":(t.includes("mp4")||t.includes("m4a"))?"m4a":t.includes("webm")?"webm":"jpg";
    /* вошедшему сервер выдаёт одноразовую ссылку; прямая загрузка ниже нужна, пока функция club не выложена */
    const s=await clubCall({action:"upload-url",kind,type:t.split(";")[0]});
    if(s&&s.url){const r=await fetch(s.url,{method:"PUT",headers:{"Content-Type":t.split(";")[0]},body:blob});if(r.ok)return s.publicUrl;throw new Error("sb "+r.status)}
    const path=kind+"/"+uid+"_"+Date.now()+"_"+Math.random().toString(36).slice(2,8)+"."+ext;
    const r=await fetch(SB.url+"/storage/v1/object/"+SB.bucket+"/"+path,{method:"POST",headers:{"apikey":SB.key,"Authorization":"Bearer "+SB.key,"Content-Type":t||"application/octet-stream"},body:blob});
    if(!r.ok)throw new Error("sb "+r.status);
    return SB.url+"/storage/v1/object/public/"+SB.bucket+"/"+path;
  }catch(e){return ""}
}
const packBase64=f=>new Promise((ok,no)=>{
  const u=URL.createObjectURL(f),im=new Image();
  im.onload=()=>{
    const k=Math.min(1,1200/Math.max(im.width,im.height)),
      cv=document.createElement("canvas");
    cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
    cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);
    URL.revokeObjectURL(u);
    let q=.78,d=cv.toDataURL("image/jpeg",q);
    while(d.length>650000&&q>.25){q-=.06;d=cv.toDataURL("image/jpeg",q)}
    d.length>700000?no(new Error("Фото слишком большое после сжатия")):ok(d)
  };
  im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("Не удалось прочитать фото"))};
  im.src=u
});
async function uploadPhoto(file){
  // Фото — файлом в Supabase Storage (media bucket). Если хранилище недоступно —
  // старый путь: сжимаем до ~650КБ и кладём data:image прямо в Firestore.
  const _t=(file&&file.type)||"";
  if(!/^image\//.test(_t)){toast("Защитник: можно только изображения 📷");throw new Error("not an image")}
  if(file&&file.size>8*1024*1024){toast("Защитник: файл больше 8 МБ");throw new Error("too big")}
  const u=await sbUpload(file,"img");
  if(u)return {url:u,localOnly:false};
  return {url:await packBase64(file),localOnly:false};
}
const pm=$("photoM");
mb(()=>{const _b=$("addMem");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>{pfile=null;$("prev").classList.add("hide");$("mFile").value="";$("mDesc").value="";$("mErr").textContent="";$("mSave").disabled=false;renderHead();pm.classList.add("on")};});
$("mCancel").onclick=()=>pm.classList.remove("on");pm.onclick=e=>{if(e.target===pm)pm.classList.remove("on")};
mb(()=>{const _mf=$("mFile");if(!_mf||_mf.dataset.b)return;_mf.dataset.b="1";_mf.onchange=e=>{const f=e.target.files[0];$("mErr").textContent="";if(!f)return;if(!["image/jpeg","image/png","image/webp"].includes(f.type)){$("mErr").textContent="Поддерживаются JPG, PNG и WebP.";return}if(f.size>8*1024*1024){$("mErr").textContent="Слишком большой файл (максимум 8 МБ).";return}pfile=f;$("prev").src=URL.createObjectURL(f);$("prev").classList.remove("hide")};});
$("mSave").onclick=async()=>{if(!pfile){$("mErr").textContent="Выбери фото.";return};$("mSave").disabled=true;$("mErr").textContent="Загружаю…";
  try{
    const uploaded=await uploadPhoto(pfile);
    const record={url:uploaded.url,type:"image",text:$("mDesc").value.trim().slice(0,400),name:$("mAuthor").value.trim().slice(0,40),ts:Date.now()};
    const ok=await add("memories",record);
    if(ok){pm.classList.remove("on");confetti(innerWidth/2,innerHeight/2,["📸","✨","💜"]);xp(20);unlock("photo");toast("Воспоминание добавлено 📸")}
    else $("mErr").textContent=lastErr||"Не удалось сохранить"
  }catch(e){$("mErr").textContent="Не удалось обработать фото. Попробуй другое или меньшее."}
  $("mSave").disabled=false};

/* ---------- игра ---------- */
{const play=$("gPlay"),EM=["🥨","🥨","🥨","💜","🔥"];let run=false,score=0,left=20,fin=0,sp,tk;
  const spawn=()=>{const e=document.createElement("button");e.className="drop";e.textContent=EM[Math.floor(Math.random()*EM.length)];e.style.left=Math.random()*82+"%";play.appendChild(e);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.top="300px"}));e.onpointerdown=ev=>{ev.preventDefault();if(!run)return;score++;$("gScore").textContent=score;e.remove()};setTimeout(()=>e.remove(),2800)};
  const end=()=>{run=false;fin=score;clearInterval(sp);clearInterval(tk);$$(".drop",play).forEach(x=>x.remove());$("gMsg").style.display="flex";$("gMsg").textContent="Итог: "+score+" 🎉";$("gStart").disabled=false;$("gStart").textContent="Ещё раз";
    if(score>=10)unlock("game");if(score>0){$("gSave").classList.remove("hide");$("gName").value=curName().replace("@","")}xp(Math.min(score,15),true)};
  mb(()=>{const _b=$("gStart");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>{if(run)return;run=true;score=0;left=20;$("gScore").textContent=0;$("gTime").textContent=20;$("gMsg").style.display="none";$("gSave").classList.add("hide");$("gErr").textContent="";$("gStart").disabled=true;
    sp=setInterval(spawn,600);tk=setInterval(()=>{left--;$("gTime").textContent=left;if(left<=0)end()},1000)};});
  mb(()=>{const _b=$("gSend");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=async()=>{$("gSend").disabled=true;if(await add("scores",{name:$("gName").value.trim().slice(0,30)||"Аноним",score:Math.max(0,Math.min(Math.round(fin),100)),ts:Date.now()},undefined,{quiet:true})){$("gSave").classList.add("hide");$("gErr").textContent="Рекорд сохранён ✓"}else $("gErr").textContent=lastErr;$("gSend").disabled=false};});
  watch("scores",{by:"score",n:10},list=>{if(!$("t-play").classList.contains("on"))return;const o=$("gTop");o.innerHTML=list.length?"":"<li>Пока нет рекордов</li>";list.forEach(x=>{const li=document.createElement("li");li.textContent=x.name+" — "+x.score;o.appendChild(li)})})}

/* ---------- викторина ---------- */
{window.__quizInit=function(){const box=$("qBox");if(!box||box.dataset.i)return;box.dataset.i="1";let qi=0,sc=0,lock=false;
  const draw=()=>{box.innerHTML="";
    if(qi>=QUIZ.length){const h=document.createElement("h3");h.textContent="Результат: "+sc+" из "+QUIZ.length+(sc===QUIZ.length?" 🔥":" 💜");const b=document.createElement("button");b.className="btn";b.textContent="Ещё раз";b.onclick=()=>{qi=0;sc=0;draw()};box.append(h,b);
      xp(sc*5,true);if(sc===QUIZ.length){unlock("quiz");confetti(...mid())}return}
    const q=QUIZ[qi],h=document.createElement("h3");h.textContent=(qi+1)+"/"+QUIZ.length+" · "+q.q;box.appendChild(h);
    q.o.forEach((o,i)=>{const b=document.createElement("button");b.className="opt";b.innerHTML="<span>"+esc(o)+"</span>";
      b.onclick=()=>{if(lock)return;lock=true;b.classList.add(i===q.a?"good":"bad");if(i!==q.a)box.children[1+q.a].classList.add("good");else sc++;setTimeout(()=>{lock=false;qi++;draw()},900)};box.appendChild(b)})};
  draw()};window.__quizInit()}

/* ---------- колесо судьбы ---------- */
mb(()=>{const _b=$("wBtn");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=()=>{const last=LS.g("wheelAt",0),wait=3*3600e3-(Date.now()-last);
  if(wait>0){$("wCd").textContent="Следующая попытка через "+Math.ceil(wait/60000)+" мин";return}
  $("wBtn").disabled=true;$("wCd").textContent="";let n=0;const t=setInterval(()=>{$("wRes").textContent=WHEEL[Math.floor(Math.random()*WHEEL.length)];if(++n>14){clearInterval(t);
    const r=WHEEL[Math.floor(Math.random()*WHEEL.length)];$("wRes").textContent=r;LS.s("wheelAt",Date.now());$("wBtn").disabled=false;confetti(...mid());
    const m=r.match(/^\+(\d+) XP/);xp(m?+m[1]:10);unlock("wheel")}},90)};});

/* ---------- украшения + жизнь ---------- */

addEventListener("scroll",()=>{const h=document.documentElement;$("pbar").style.transform="scaleX("+(h.scrollTop/((h.scrollHeight-h.clientHeight)||1))+")"},{passive:true});
{const mo=new Date().getMonth();if(mo===11||mo===0){const sn=document.createElement("div");sn.id="snowG";sn.setAttribute("aria-hidden","true");for(let i=0;i<26;i++){const f=document.createElement("span");f.textContent=["❄","✦","·"][i%3];f.style.left=(Math.random()*100)+"%";f.style.animationDuration=(8+Math.random()*11)+"s";f.style.animationDelay=(-Math.random()*16)+"s";f.style.fontSize=(8+Math.random()*10)+"px";sn.appendChild(f)}document.body.appendChild(sn)}}

/* DESKTOP RAILS: живые данные + навигация */
function railDraw(){
  try{const el=$("railOnline");if(el){const c=onlineCount();el.textContent=c?c+" чел.":"—"}}
  catch(e){}
  try{
    const box=$("railTop");
    if(box&&typeof activityRows!=="undefined"){
      const top=activityTotals().sort((a,b)=>b.xp-a.xp||b.days.size-a.days.size).slice(0,3);
      box.innerHTML=top.length?top.map((a,i)=>'<div class="dr-rank"><b>'+(i===0?"🥇":i===1?"🥈":"🥉")+'</b><span>'+esc(String(a.name).slice(0,14))+'</span><b class="dr-xp">'+a.xp+' XP</b></div>').join(""):'<p class="dr-mut">Топ появится, когда все начнут активничать ✨</p>';
    }
  }catch(e){}
  try{
    const rb=$("railEvents");
    if(rb&&typeof EVENTS!=="undefined"){
      rb.innerHTML=EVENTS.slice(0,3).map(ev=>'<div class="dr-rank"><span>📅</span><span>'+esc(ev.t)+'</span></div>').join("")||'<p class="dr-mut">Скоро расскажем ✨</p>';
    }
  }catch(e){}
}
try{
  document.querySelectorAll("#deskNav .dn-item,#deskNav .dn-giftbtn,#deskRail [data-t],#deskRail [data-act]").forEach(b=>{
    b.addEventListener("click",()=>{
      try{document.body.classList.remove("mn")}catch(e){}
      try{
        if(b.dataset.act==="profile"){openSheet();return}
        if(b.dataset.act==="wallet"){try{WAL.open()}catch(e){}return}
        go(b.dataset.t,b.dataset.s||"");
      }catch(e){}
    });
  });
  try{$("menuBtn").onclick=()=>document.body.classList.toggle("mn");
      $("mnBd").onclick=()=>document.body.classList.remove("mn");
      document.addEventListener("keydown",e=>{if(e.key==="Escape")document.body.classList.remove("mn")});
  }catch(e){}
  railDraw();
  setInterval(railDraw,20000);
  /* синк активного пункта левого меню */
  {const mark=t=>document.querySelectorAll("#deskNav .dn-item").forEach(b=>b.classList.toggle("on",b.dataset.t===t));
   onGo(mark);mark(((document.querySelector(".tab.on")||{}).id||"home").replace(/^t-/,""));
  }
}catch(e){}

/* ГЛАВНАЯ: карточка профиля + композер + поиск/колокол */
function drawHomeProf(){
  const box=$("homeProf");if(!box)return;
  if(user){
    box.innerHTML='<div class="hp-row"><span class="hp-av">'+avatar()+'</span><div class="hp-id"><b>'+esc(user.name||"Друг")+(user.verified?" 👑":"")+'</b><div class="hp-on">● Online</div><div class="hp-motto">Мечтай. Общайся. Играй. ♡</div></div><div class="hp-stats"><div class="hp-stat"><b>'+bal()+'</b><span>⚡ XP</span></div><div class="hp-stat"><b>'+lvl()+'</b><span>⭐ уровень</span></div></div><button class="btn" id="hpBtn" type="button" style="margin:0;white-space:nowrap">Профиль →</button></div>';
  }else{
    box.innerHTML='<div class="hp-row"><span class="hp-av"><span class="ph">👤</span></span><div class="hp-id"><b>Гость</b><div class="hp-motto">Войди через Telegram или по нику — и заведи профиль</div></div><button class="btn" id="hpBtn" type="button" style="margin:0;white-space:nowrap">Войти</button></div>';
  }
  try{$("hpBtn").onclick=openSheet}catch(e){}
  try{const a=$("cmpAv");if(a)a.innerHTML=user?avatar():'<span class="ph">✍️</span>'}catch(e){}
}
function renderWallPrev(list){
  const p=$("wallPrev");if(!p)return;
  p.innerHTML=(list&&list.length)?list.slice(0,2).map(x=>'<div class="wall-q"><p>'+esc(String(x.text||"").slice(0,110))+(String(x.text||"").length>110?"…":"")+'</p><small>'+(x.name?esc(x.name):"Аноним")+'</small></div>').join(""):'<p class="muted" style="margin:0">Пока пусто — оставь первое пожелание 💜</p>';
}
try{
  const _openFeed=()=>{go("feed");setTimeout(()=>{try{$("wText").focus()}catch(e){}},350)};
  $("cmpIn").onclick=_openFeed;$("cmpSend").onclick=_openFeed;
  $("cmpGift").onclick=()=>{try{WAL.open()}catch(e){}};
  $("bellBtn").onclick=()=>go("feed","news");
  $("hSearch").addEventListener("keydown",e=>{
    if(e.key!=="Enter")return;
    const v=e.target.value.trim();if(!v)return;
    go("people","members");
    setTimeout(()=>{try{const c=$("communitySearch");c.value=v;c.dispatchEvent(new Event("input"))}catch(e2){}},250);
  });
}catch(e){}
{let n=0;$("brand").onclick=e=>{n++;if(n===5){n=0;confetti(e.clientX,e.clientY);toast("🎉 Секрет найден!");xp(25);unlock("secret")}}}
$("theme").onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==="light"?"dark":"light";LS.s("theme",r.dataset.theme)};
{const t=LS.g("theme",null);if(t)document.documentElement.dataset.theme=t}
let showSplash=true;try{showSplash=!sessionStorage.getItem("splash")}catch(e){}
if(showSplash){
  const rm=matchMedia("(prefers-reduced-motion: reduce)").matches,s=document.createElement("div");
  s.id="splash";s.setAttribute("role","dialog");s.setAttribute("aria-label","Вход в MYSPACE");
  s.innerHTML='<canvas id="spC" aria-hidden="true"></canvas><div class="sp-aurora" aria-hidden="true"><i></i><i></i><i></i></div><div class="sp-online">Онлайн: <b id="spOn">—</b></div><div class="sp-box"><div class="sp-crown" aria-hidden="true">♛</div><div class="sp-logo">'+esc(C.brand)+'</div><div class="sp-tag">Больше, чем просто чат ♡</div><div class="sp-log" id="spLog" aria-live="polite"></div><div class="sp-card" id="spCard">'+(user?'<button class="lg-btn" id="spIn" type="button">Войти как '+esc(String(user.name||"друг").split(" ")[0])+'</button>'
    :'<div class="lg"><div class="lg-form"><h3>Вход</h3><p class="lg-p">Введи ник из Telegram, пароль не нужен</p><label class="lg-in"><span>@</span><input type="text" id="spNickIn" maxlength="33" placeholder="твой_ник" aria-label="Ник в Telegram" autocapitalize="none" autocomplete="username" autocorrect="off" spellcheck="false" enterkeyhint="go"></label><button class="lg-btn" id="spNickGo" type="button">Войти</button></div><div class="msg err" id="spNickErr" role="status"></div></div>')+'<p class="sp-join">Присоединяйся к нашей большой семье MYSPACE! <span>♥</span></p></div><div class="sp-tiles"><button class="sp-tile" data-st="chat" type="button"><b>💬</b>Чаты</button><button class="sp-tile" data-st="play" type="button"><b>🎮</b>Игры</button><button class="sp-tile" data-st="people" type="button"><b>👥</b>Друзья</button><button class="sp-tile" data-st="play" data-sub="shop" type="button"><b>🎁</b>Подарки</button></div><div class="sp-foot">♛ MYSPACE 2027<br>Создавай. Общайся. Играй. 💜</div></div><div class="sp-snow" aria-hidden="true"></div>';
  document.body.appendChild(s);document.documentElement.style.overflow="hidden";
  try{$("sheetM").style.zIndex="120"}catch(e){}
  try{$("tabbar").style.display="none"}catch(e){}
  try{setInterval(()=>{const el=$("spOn");if(el){const c=onlineCount();el.textContent=c||"—"}},4000)}catch(e){}
  {const sn=s.querySelector(".sp-snow");for(let i=0;i<14;i++){const f=document.createElement("span");f.textContent=["❄","✦","·"][i%3];f.style.left=(Math.random()*100)+"%";f.style.animationDuration=(7+Math.random()*11)+"s";f.style.animationDelay=(-Math.random()*18)+"s";f.style.fontSize=(8+Math.random()*12)+"px";sn.appendChild(f)}}
  let done=false,gone=false,speed=.35,last=performance.now();
  const cv=$("spC"),cx=cv.getContext("2d"),stars=[],dpr=Math.min(devicePixelRatio||1,1.5);
  const mk=z=>({x:(Math.random()-.5)*2,y:(Math.random()-.5)*2,z:z==null?Math.random():z});
  for(let i=0;i<80;i++)stars.push(mk());
  const size=()=>{cv.width=innerWidth*dpr;cv.height=innerHeight*dpr};size();addEventListener("resize",size);
  function enter(){if(done)return;done=true;try{navigator.vibrate&&navigator.vibrate([20,40,30])}catch(e){}
    try{window.__stopIntroMusic&&window.__stopIntroMusic()}catch(e){}
    try{sessionStorage.setItem("splash","1")}catch(e){}
    s.classList.add("go");document.body.classList.add("arrive");document.documentElement.style.overflow="";setTimeout(()=>{gone=true;removeEventListener("resize",size);s.remove();try{$("tabbar").style.display=""}catch(e){}try{$("sheetM").style.zIndex=""}catch(e){}},1250);setTimeout(()=>document.body.classList.remove("arrive"),2300);
    const pd=window.__pendTab;window.__pendTab=null;if(pd)setTimeout(()=>{try{go(pd[0],pd[1])}catch(e){}},1450)}
  function frame(now){if(gone)return;const dt=Math.min(50,now-last);last=now;
    speed+=((done?9:.35)-speed)*.06;
    const W=cv.width,H=cv.height,k=W*.22,dz=speed*.004;cx.clearRect(0,0,W,H);
    for(const st of stars){st.z-=dz;if(st.z<=.03){Object.assign(st,mk(1));continue}
      const x=W/2+st.x/st.z*k,y=H/2+st.y/st.z*k,px=W/2+st.x/(st.z+dz*2.5)*k,py=H/2+st.y/(st.z+dz*2.5)*k;
      cx.strokeStyle="rgba(232,224,210,"+Math.min(1,(1-st.z)*1.2)+")";cx.lineWidth=(1-st.z)*2.2*dpr;cx.beginPath();cx.moveTo(px,py);cx.lineTo(x,y);cx.stroke()}
    requestAnimationFrame(frame)}
  const log=$("spLog");
  if(!rm)requestAnimationFrame(frame);else cv.style.display="none";
  if(user)$("spIn").onclick=enter;else nickForm($("spNickIn"),$("spNickGo"),nickSaySplash);
  s.querySelectorAll(".sp-tile").forEach(b=>b.onclick=()=>{
    if(!user){toast("Сначала пройди вход ✦");try{const c=$("spCard");c.classList.add("nudge");setTimeout(()=>c.classList.remove("nudge"),650)}catch(e){}return}
    window.__pendTab=[b.dataset.st,b.dataset.sub||undefined];enter()});
  splashEnter=enter;
  const first=user?String(user.name||"").split(" ")[0]:"";
  const lines=["> устанавливаем связь…","> люди на месте: "+(C.admins.length+C.friends.length),(window.__hol?"> загружаем праздник: "+window.__hol.h.n+" "+window.__hol.h.e+"… 100%":"> загружаем уют… 100%"),first?"> узнали тебя, "+first:"> новый гость — добро пожаловать"];
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  (async()=>{for(const t of lines){if(done)return;const d=document.createElement("div");d.className="cur";log.appendChild(d);
      if(rm){d.textContent=t}else{for(const ch of t){if(done)return;d.textContent+=ch;await sleep(24)}await sleep(260)}d.classList.remove("cur")}
    if(done)return;s.classList.add("ready")})()
}


/* ---------- профили, поиск, уведомления и обращения ---------- */
/* публичный профиль: один документ на человека, uid нужен для друзей, подарков и статуса «онлайн» */
function saveProfileDoc(){
  return add("profiles",{uid:activityId(),displayName:user.displayName||user.name||"Участник",about:user.about||"",interests:user.interests||"",username:String(user.username||"").slice(0,33),photo:safePhoto(user.photo),deco:pubDeco(),ts:Date.now()},activityId());
}
let publicProfiles=[],communityWall=[],communityMemories=[],communityNotices=[];
const ADMIN_HANDLES=(C.adminNicks||[]).map(x=>String(x).replace(/^@/,"").toLowerCase());
const isCommunityAdmin=()=>hasRole();
const safePhoto=u=>photoOk(u)?u:"";
const profileMarkup=p=>{
  const nm=String(p.displayName||p.name||p.username||"Участник").slice(0,40),un=String(p.username||"").replace(/^@/,"");
  const uid=p.uid||"",fkey=nickOf(un)||uid;const isF=friendsIsFriend(fkey)||friendsIsFriend(uid);const onl=isOnline(uid,nickOf(un));
  const ph=safePhoto(p.photo),dc=decoOf(p.deco);const avatarHtml='<span class="ph"'+dc.attr+'>'+(dc.photo||(ph?'<img src="'+esc(ph)+'" alt="">':esc(nm.trim()[0]||"?").toUpperCase()))+'</span>'+(onl?'<span class="online-dot" title="Онлайн"></span>':"");const ttl=dc.title?' <span class="pill">'+esc(dc.title)+'</span>':"";
  const a=document.createElement("div");a.className="person-row";a.innerHTML=avatarHtml+'<div style="min-width:0;flex:1"><b>'+esc(nm)+'</b>'+ttl+'<div class="muted">'+(un?'@'+esc(un):'Участник MYSPACE')+'</div><div class="muted">'+esc(p.about||"Пока ничего не рассказал о себе")+'</div></div>'+(un?'<a class="btn alt" style="margin:0;padding:8px 10px" href="https://t.me/'+encodeURIComponent(un)+'" target="_blank" rel="noopener">Telegram</a>':'')+'<button type="button" class="btn alt pr-b" data-friend>'+(isF?"✓ Друг":"Друг")+'</button>'+(user&&uid&&uid!==activityId()&&fkey!==nickOf(user.username)?'<button type="button" class="btn alt pr-b" data-giftto>🎁 Подарить</button>':'');
  const fb1=a.querySelector("[data-friend]"),gb=a.querySelector("[data-giftto]");
  if(fb1){fb1.title=isF?"Убрать из друзей":"Добавить в друзья";if(fkey&&!(user&&(uid===activityId()||fkey===nickOf(user.username))))fb1.onclick=()=>friendsToggle(friendsIsFriend(uid)?uid:fkey);else fb1.remove()}
  if(gb)gb.onclick=()=>giftOpen({uid,nick:nickOf(un),name:nm});
  return a;
};
watch("profiles",{by:"ts",n:60},list=>{publicProfiles=list;if($("t-people").classList.contains("on"))drawDirectory();});
watch("online",{by:"ts",n:60},list=>{onlineList=list;drawOnlineBadge();if($("t-people").classList.contains("on"))drawDirectory();drawTyping();});
watch("notifications",{by:"ts",n:30},list=>{communityNotices=list;drawNotifications();updateNoticeBadges()});
watch("wall",{by:"ts",n:30},list=>{communityWall=list;drawSearch()});
watch("memories",{by:"ts",n:40},list=>{communityMemories=list;drawSearch()});
function drawDirectory(){const box=$("directoryList");if(!box)return;box.innerHTML="";
  friendsRender();const all=people();
  if(!all.length){box.textContent="Пока нет публичных профилей.";return}all.slice(0,100).forEach(p=>box.appendChild(profileMarkup(p)));
}
function drawSearch(){const q=($("communitySearch")?.value||"").trim().toLowerCase(),box=$("searchResults");if(!box)return;if(!q){box.textContent="Начни вводить имя или слово.";return}
  const hits=[];publicProfiles.forEach(p=>{const text=[p.displayName,p.username,p.about,p.interests].join(" ").toLowerCase();if(text.includes(q))hits.push("Участник: "+(p.displayName||p.username||"без имени"))});
  C.admins.forEach(p=>{if(p.join(" ").toLowerCase().includes(q))hits.push("Участник: "+p[2])});
  C.friends.forEach(p=>{if(p.join(" ").toLowerCase().includes(q))hits.push("Участник: "+p[1])});
  communityWall.forEach(p=>{if(String(p.text||"").toLowerCase().includes(q))hits.push("Стена: "+String(p.text).slice(0,100))});
  communityMemories.forEach(p=>{if(String(p.text||"").toLowerCase().includes(q))hits.push("Воспоминание: "+String(p.text).slice(0,100))});
  box.innerHTML="";if(!hits.length){box.textContent="Ничего не найдено.";return}hits.slice(0,25).forEach(t=>{const d=document.createElement("div");d.className="notice";d.textContent=t;box.appendChild(d)})
}
mb(()=>{const _cs=$("communitySearch");if(!_cs||_cs.dataset.b)return;_cs.dataset.b="1";_cs.addEventListener("input",drawSearch)});
function unreadNoticeCount(){const seen=LS.g("noticeReadAt",0);return communityNotices.filter(n=>(Number(n.ts)||0)>seen).length}
function updateNoticeBadges(){const count=unreadNoticeCount();document.querySelectorAll("[data-notice-badge]").forEach(el=>{el.textContent=count?String(count):"";el.classList.toggle("hide",!count)});const heading=$("noticeUnread");if(heading)heading.textContent=count?count+" новых":"Всё прочитано"}
function drawNotifications(){const box=$("notificationList");if(!box)return;box.innerHTML="";updateNoticeBadges();if(!communityNotices.length){box.textContent="Пока уведомлений нет. Здесь будут новости и объявления сообщества.";return}communityNotices.forEach(n=>{const d=document.createElement("div");d.className="notice";const b=document.createElement("b");b.textContent=String(n.title||"Новость сообщества");const p=document.createElement("div");p.textContent=String(n.text||"");const sm=document.createElement("small");sm.textContent=n.ts?new Date(n.ts).toLocaleString("ru-RU"):"";d.append(b,p,sm);box.appendChild(d)})}
function drawAdminDesk(){const box=$("adminDeskContent");if(!box)return;if(!adminPanelOpen()){box.textContent="Этот раздел доступен администраторам после входа через Telegram.";return}
  box.innerHTML="";const list=admData.reports;if(!list.length){box.textContent="Новых обращений пока нет.";return}list.forEach(r=>{const d=document.createElement("div");d.className="notice";const b=document.createElement("b");b.textContent=String(r.subject||"Обращение");const p=document.createElement("p");p.textContent=String(r.details||"");const sm=document.createElement("small");sm.textContent=(r.author||"Участник")+" · "+(r.ts?new Date(r.ts).toLocaleString("ru-RU"):"");d.append(b,p,sm);box.appendChild(d)})
}
mb(()=>{const _b=$("savePublicProfile");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=async()=>{if(!user){$("profileMsg").textContent="Сначала войди в аккаунт.";return}
  const displayName=$("profileDisplayName").value.trim().slice(0,40)||user.name||"Участник",about=$("profileAbout").value.trim().slice(0,180),interests=$("profileInterests").value.trim().slice(0,100);
  user.displayName=displayName;user.about=about;user.interests=interests;LS.s("user",user);renderHead();
  const ok=await saveProfileDoc();$("profileMsg").textContent=ok?"Профиль сохранён. Если Firebase недоступен, он может быть виден только на этом устройстве.":(lastErr||"Не удалось сохранить профиль.");
};});
mb(()=>{const _b=$("profilePhoto");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onchange=async(e)=>{const f=e.target.files[0];if(!f)return;if(!["image/jpeg","image/png","image/webp"].includes(f.type)){$("profilePhotoMsg").textContent="Поддерживаются JPG, PNG и WebP.";return}if(f.size>8*1024*1024){$("profilePhotoMsg").textContent="Слишком большой файл (максимум 8 МБ).";return};$("profilePhotoMsg").textContent="Загружаю аватарку…";try{const uploaded=await uploadPhoto(f);user.photo=uploaded.url;LS.s("user",user);renderHead();drawDirectory();const ok=await saveProfileDoc();$("profilePhotoMsg").textContent=ok?"Аватарка обновлена 📸":"Аватарка сохранена локально, профиль не удалось отправить на сервер.";if(!ok)$("profilePhotoMsg").textContent+=" ("+(lastErr||"")+")";}catch(err){$("profilePhotoMsg").textContent="Не удалось загрузить фото. Попробуй другое.";}e.target.value=""};});
mb(()=>{const _b=$("sendReport");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=async()=>{const subject=$("reportSubject").value.trim(),details=$("reportDetails").value.trim();if(!subject||!details){$("reportMsg").textContent="Заполни тему и описание.";return}
  lastErr="";const [ok,tg]=await Promise.all([add("reports",{subject:subject.slice(0,80),details:details.slice(0,400),author:curName()||"Аноним",ts:Date.now()}),toOwner("complaint","Тема: "+subject+"\n\n"+details)]);$("reportMsg").textContent=tg?"Жалоба отправлена Дилшоду в Telegram и сохранена. Спасибо.":ok?(lastErr?"Жалоба сохранена только на этом устройстве: общая отправка пока недоступна.":"Жалоба отправлена в общую очередь администрации. Спасибо."):(lastErr||"Не удалось отправить.");if(ok||tg){$("reportSubject").value="";$("reportDetails").value=""}
};});
function syncProfileFields(){if(!user)return;$("profileDisplayName").value=user.displayName||user.name||"";$("profileAbout").value=user.about||"";$("profileInterests").value=user.interests||""}
/* Если пользователь уже авторизован при загрузке, показываем его данные в редакторе */
syncProfileFields();drawDirectory();drawNotifications();setTimeout(drawAdminDesk,0);
if(user){setOnline();heartbeat();}

/* ---------- музыка входа: генерируется прямо в браузере (файл не нужен) ---------- */
(function(){
const dock=$("musicDock");if(dock)dock.style.display="none";
try{if(sessionStorage.getItem("splash"))return}catch(e){}
const BPM=84,SPB=60/BPM,VOL=.6;
const CH=[[57,60,64],[53,57,60],[50,53,57],[52,56,59]]; // Am · F · Dm · E
const mtof=m=>440*Math.pow(2,(m-69)/12);
let ctx=null,master=null,bus=null,timer=null,wanted=true,started=false,nt=0,step=0;
function impulse(c,sec,decay){const len=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,len,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay)}return b}
function build(){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  ctx=new AC();master=ctx.createGain();master.gain.value=0;
  const comp=ctx.createDynamicsCompressor();master.connect(comp);comp.connect(ctx.destination);
  const dry=ctx.createGain();dry.gain.value=.85;dry.connect(master);
  const rev=ctx.createConvolver();rev.buffer=impulse(ctx,3,2.6);const rg=ctx.createGain();rg.gain.value=.55;rev.connect(rg);rg.connect(master);
  const dl=ctx.createDelay(1);dl.delayTime.value=SPB*.75;const fb=ctx.createGain();fb.gain.value=.4;dl.connect(fb);fb.connect(dl);
  const dg=ctx.createGain();dg.gain.value=.5;dl.connect(dg);dg.connect(rev);dg.connect(dry);
  bus={dry,rev,dl};return true}
function pad(t,notes,dur){
  const f=ctx.createBiquadFilter();f.type="lowpass";f.Q.value=2;
  f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1800,t+dur*.6);f.frequency.linearRampToValueAtTime(700,t+dur);
  const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.5);g.gain.setValueAtTime(.05,t+dur-1.2);g.gain.linearRampToValueAtTime(0,t+dur+.3);
  f.connect(g);g.connect(bus.dry);g.connect(bus.rev);
  notes.forEach(n=>[-8,8].forEach(d=>{const o=ctx.createOscillator();o.type="sawtooth";o.frequency.value=mtof(n);o.detune.value=d;o.connect(f);o.start(t);o.stop(t+dur+.4)}))}
function bass(t,n,len,acc){
  const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  o.type="sawtooth";o.frequency.value=mtof(n-24);f.type="lowpass";f.frequency.value=acc?420:260;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(acc?.24:.17,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+len);
  o.connect(f);f.connect(g);g.connect(bus.dry);o.start(t);o.stop(t+len+.05)}
function arp(t,n,len){
  const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  o.type="square";o.frequency.value=mtof(n);f.type="lowpass";f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(500,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(f);f.connect(g);g.connect(bus.dry);g.connect(bus.dl);o.start(t);o.stop(t+len+.05)}
const ARP=[0,1,2,1,2,1,0,1];
function sched(i,t){
  const bar=Math.floor(i/16),ch=CH[Math.floor(bar/2)%4],s16=SPB/4;
  if(i%32===0)pad(t,ch.concat([ch[0]+12]),SPB*8);
  if(i%2===0)bass(t,ch[0],SPB*.45,i%8===0);
  const k=ARP[i%8],oct=((i>>3)%2)?24:12;arp(t,ch[k%3]+oct+(k>2?12:0),s16*1.8)}
function tick(){if(!ctx)return;while(nt<ctx.currentTime+.3){sched(step,nt);nt+=SPB/4;step++}}
function start(){
  if(started||!wanted)return;started=true;
  try{if(!build()){started=false;return}
    ctx.resume&&ctx.resume();
    nt=ctx.currentTime+.05;step=0;
    master.gain.setTargetAtTime(VOL,ctx.currentTime,.12);
    tick();timer=setInterval(tick,60)}catch(e){started=false}}
const evs=["pointerup","touchend","mousedown","click","keydown"];
function unlock(){if(!wanted){evs.forEach(n=>removeEventListener(n,unlock,true));return}
  start();if(started)evs.forEach(n=>removeEventListener(n,unlock,true))}
evs.forEach(n=>addEventListener(n,unlock,true));
// после входа музыка ещё чуть звучит и плавно уходит
window.__stopIntroMusic=function(){
  wanted=false;evs.forEach(n=>removeEventListener(n,unlock,true));
  if(!started||!ctx)return;
  setTimeout(()=>{try{master.gain.setTargetAtTime(0,ctx.currentTime,.4)}catch(e){}
    setTimeout(()=>{clearInterval(timer);try{ctx.close()}catch(e){}ctx=null},2600)},1100)};
document.addEventListener("visibilitychange",()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{})});
})();
