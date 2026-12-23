/* ---------- настоящие новости из интернета (RSS через Supabase edge-функцию news, общий кэш 30 мин) ---------- */
const NEWS_FN="https://rvqoklhoujvhwgafhzyi.supabase.co/functions/v1/news";
const NEWS_KEY="myspace_news_cache";
const NEWS_TTL=30*60*1000;
function newsDate(ms){try{const d=new Date(ms);if(isNaN(d))return"";const now=new Date();const hm=("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2);if(d.toDateString()===now.toDateString())return"Сегодня "+hm;const y=new Date(now.getTime()-864e5);if(d.toDateString()===y.toDateString())return"Вчера "+hm;return d.toLocaleDateString("ru-RU",{day:"numeric",month:"short"})}catch(e){return""}}
let newsItems=[];
const webUrl=u=>/^https?:\/\//i.test(String(u||""))?String(u):"";
function newsCard(n){const l=webUrl(n.l);return `<div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;align-items:start;gap:8px"><div style="font-size:12px;color:var(--ac);font-weight:700;text-transform:uppercase;letter-spacing:.1em">${esc(n.s||"Новости")}</div><div style="font-size:11px;color:var(--mu)">${newsDate(n.d)}</div></div><h3 style="margin:8px 0 6px;font-size:16px">${l?`<a href="${esc(l)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none">${esc(n.t)}</a>`:esc(n.t)}</h3>${n.x?`<p style="margin:0;color:var(--mu);font-size:14px;line-height:1.4">${esc(n.x)}</p>`:""}</div>`}
/* свои новости (только на этом устройстве) показываем над лентой из интернета */
function newsRender(items){
  const grid=$("goodNewsGrid");if(!grid)return;
  if(items)newsItems=items;
  const all=ownNews().map(n=>({s:"Моя новость",d:n.at,t:n.title,x:n.text})).concat(newsItems);
  grid.innerHTML=all.length?all.map(newsCard).join(""):"<p class=\"muted\">Пока нет новостей 🌿</p>";
}
async function newsShow(){
  const grid=$("goodNewsGrid");if(!grid)return;
  let cached=null;try{cached=LS.g(NEWS_KEY,null)}catch(e){}
  const has=c=>!!(c&&c.items&&c.items.length);
  if(has(cached)&&Date.now()-cached.ts<NEWS_TTL){newsRender(cached.items);return}
  const loading=!has(cached);
  if(loading)grid.innerHTML="<p class=\"muted\">Загружаю новости…</p>";
  else newsRender(cached.items);
  let done=false;
  try{
    if(typeof fetch!=="function")throw new Error("no fetch");
    const r=await fetch(NEWS_FN,{cache:"no-store"});
    const j=await r.json();
    if(j&&j.items&&j.items.length){
      LS.s(NEWS_KEY,{ts:Date.now(),items:j.items});
      newsRender(j.items);done=true;
    }
  }catch(e){}
  if(!done&&loading){newsRender();const g=$("goodNewsGrid");if(g)g.insertAdjacentHTML("beforeend","<p class=\"muted\">Не удалось загрузить новости — попробуй позже 🌿</p>")}
}
onGo(t=>{if(t==="goodnews")newsShow()});
/* своя аватарка: если в assets/avatar-<username>.jpg лежит файл — ставим его */
function syncOwnAvatar(){try{
  if(!user||!user.username)return;
  const un=String(user.username).replace(/^@/,"").toLowerCase().replace(/[^a-z0-9_]/g,"");
  if(!un)return;
  const url=new URL("assets/avatar-"+un+".jpg",location.href).href;
  if(user.photo===url)return;
  fetch(url,{method:"HEAD",cache:"no-store"}).then(r=>{
    if(!r||!r.ok||!user||!photoOk(url))return;
    user.photo=url;LS.s("user",user);renderHead();drawDirectory();
    try{const p=saveProfileDoc();if(p&&p.catch)p.catch(()=>{})}catch(e){}
  }).catch(()=>{});
}catch(e){}}
setTimeout(syncOwnAvatar,2500);
