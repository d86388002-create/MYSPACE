<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="Правила нашего чата — пространство для уважительного общения.">
<title>MYSPACE — Правила сообщества</title>
<style>
:root{--bg:#0b0916;--card:rgba(255,255,255,.05);--card2:rgba(155,123,255,.12);--tx:#f4f1ff;--mu:#b0aad2;--ac:#9b7bff;--ac2:#ff6fb5;--ac3:#4de1ff;--ln:rgba(255,255,255,.1);--nav:rgba(11,9,22,.7);color-scheme:dark;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
:root[data-theme="light"]{--bg:#f7f4ff;--card:rgba(255,255,255,.8);--card2:rgba(122,85,240,.1);--tx:#1d1738;--mu:#625b8a;--ac:#7a55f0;--ac2:#e0489c;--ac3:#0aa5cf;--ln:rgba(60,40,140,.14);--nav:rgba(247,244,255,.75);color-scheme:light}
@media (prefers-color-scheme:light){:root:not([data-theme="dark"]){--bg:#f7f4ff;--card:rgba(255,255,255,.8);--card2:rgba(122,85,240,.1);--tx:#1d1738;--mu:#625b8a;--ac:#7a55f0;--ac2:#e0489c;--ac3:#0aa5cf;--ln:rgba(60,40,140,.14);--nav:rgba(247,244,255,.75);color-scheme:light}}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:70px}
body{margin:0;background:var(--bg);color:var(--tx);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:hidden}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);background:var(--bg);z-index:30}
.blobs{position:fixed;inset:0;z-index:-1;overflow:hidden}
.blobs i{position:absolute;width:46vmax;height:46vmax;border-radius:50%;filter:blur(90px);opacity:.35;animation:fl 18s ease-in-out infinite alternate}
.blobs i:nth-child(1){background:var(--ac);top:-15vmax;left:-10vmax}
.blobs i:nth-child(2){background:var(--ac2);bottom:-15vmax;right:-10vmax;animation-delay:-6s}
.blobs i:nth-child(3){background:var(--ac3);top:35%;left:40%;width:30vmax;height:30vmax;opacity:.2;animation-delay:-11s}
@keyframes fl{to{transform:translate(8vmax,6vmax) scale(1.15)}}
nav{position:sticky;top:env(safe-area-inset-top,0px);z-index:20;display:flex;align-items:center;gap:12px;padding:10px 16px;background:var(--nav);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid var(--ln)}
nav b{font-size:17px;letter-spacing:.08em;white-space:nowrap}
.links{display:flex;gap:16px;overflow-x:auto;margin-right:auto;scrollbar-width:none}
nav a{color:var(--mu);text-decoration:none;font-size:14px;white-space:nowrap;transition:.2s}nav a:hover{color:var(--tx)}
button{font:inherit;cursor:pointer;color:inherit}
#theme{background:none;border:1px solid var(--ln);border-radius:10px;padding:4px 9px}
section{max-width:1040px;margin:0 auto;padding:54px 18px}
.hero{text-align:center;padding-top:76px}
.tag{color:var(--ac);font-size:12px;letter-spacing:.22em;text-transform:uppercase;font-weight:600}
h1{font-size:clamp(36px,9vw,74px);line-height:1.05;margin:12px 0;font-weight:800;letter-spacing:-.02em}
h1 em,.grad{font-style:normal;background:linear-gradient(90deg,var(--ac),var(--ac2),var(--ac3));background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sh 6s linear infinite}
@keyframes sh{to{background-position:200% center}}
h2{font-size:clamp(26px,5vw,40px);margin:6px 0 8px;font-weight:800;letter-spacing:-.01em}
.sub{color:var(--mu);max-width:580px;margin:0 auto 22px}
.btn{display:inline-block;padding:13px 24px;border-radius:16px;background:linear-gradient(90deg,var(--ac),var(--ac2));color:#fff;text-decoration:none;border:0;font-weight:700;margin:4px;box-shadow:0 8px 26px -8px var(--ac);transition:.2s}
.btn:hover{transform:translateY(-2px) scale(1.03)}
.btn.alt{background:var(--card);color:var(--tx);border:1px solid var(--ln);box-shadow:none;backdrop-filter:blur(10px)}
.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:18px}
.chip{background:var(--card);border:1px solid var(--ln);border-radius:99px;padding:5px 14px;font-size:14px;color:var(--mu);text-decoration:none}
.float{position:absolute;font-size:30px;animation:fy 6s ease-in-out infinite;opacity:.8}
@keyframes fy{50%{transform:translateY(-16px) rotate(8deg)}}
.marq{overflow:hidden;border-block:1px solid var(--ln);background:var(--card);margin:20px 0 0}
.marq div{display:flex;gap:44px;width:max-content;padding:12px 0;animation:mq 28s linear infinite;font-weight:800;font-size:20px;white-space:nowrap}
@keyframes mq{to{transform:translateX(-50%)}}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-top:24px}
.card{background:var(--card);border:1px solid var(--ln);border-radius:22px;padding:22px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:transform .25s,border-color .25s,box-shadow .25s;position:relative}
.card:hover{transform:translateY(-5px);border-color:var(--ac);box-shadow:0 16px 40px -18px var(--ac)}
.num{width:36px;height:36px;border-radius:12px;background:var(--card2);display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--ac);margin-bottom:12px}
.card h3{margin:0 0 8px;font-size:18px}
.card p{margin:0;color:var(--mu);font-size:15px}
.reveal{opacity:0;transform:translateY(24px);transition:opacity .6s,transform .6s}
.reveal.in{opacity:1;transform:none}
.mem-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px;margin-top:20px}
.mem{background:var(--card);border:1px solid var(--ln);border-radius:18px;overflow:hidden;position:relative}
.mem img{width:100%;aspect-ratio:1;object-fit:cover;display:block}
.mem .info{padding:10px 12px;font-size:13px}
.mem .info b{display:block;margin-bottom:2px}
.mem .info span{color:var(--mu);font-size:12px}
#mModal{position:fixed;inset:0;background:rgba(0,0,0,.6);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;z-index:50;padding:20px}
#mModal.on{display:flex}
.modal{background:var(--bg);border:1px solid var(--ln);border-radius:24px;padding:24px;max-width:420px;width:100%;max-height:90vh;overflow:auto}
.modal h3{margin:0 0 16px}
.modal input,.modal textarea{width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:var(--tx);font:inherit;margin-bottom:12px;resize:vertical}
.modal textarea{min-height:80px}
.modal .row{display:flex;gap:10px;margin-top:8px}
.modal .row button{flex:1;padding:12px;border-radius:12px;border:0;font-weight:700}
#mSave{background:linear-gradient(90deg,var(--ac),var(--ac2));color:#fff}
#mCancel{background:var(--card);color:var(--tx);border:1px solid var(--ln)!important}
#prev{max-width:100%;border-radius:12px;margin-bottom:12px;display:none}
#mErr{color:#ff6b8a;font-size:14px;margin-bottom:8px;min-height:20px}
.foot{text-align:center;padding:40px 18px 60px;color:var(--mu);font-size:14px}
@media(max-width:600px){.links{gap:12px}nav{padding:10px 12px}}
</style>
</head>
<body>
<div class="blobs"><i></i><i></i><i></i></div>

<nav>
  <b>✦ MYSPACE</b>
  <div class="links">
    <a href="#rules">Правила</a>
    <a href="#friends">Друзья</a>
    <a href="#mem">Воспоминания</a>
    <a href="#ach">Достижения</a>
    <a href="#rev">Отзывы</a>
    <a href="#admin">Для админов</a>
  </div>
  <button id="theme" title="Сменить тему">◐</button>
</nav>

<section class="hero">
  <div class="tag">COMMUNITY GUIDELINES</div>
  <h1>Общаемся. <em>Уважаем.</em><br>Создаём уют.</h1>
  <p class="sub">Это место для общения, новых знакомств и хорошего настроения.<br>Давайте вместе сделаем чат комфортным для каждого.</p>
  <div>
    <a class="btn" href="https://t.me/" target="_blank" rel="noopener">Войти через Telegram</a>
    <a class="btn alt" href="#rules">Читать правила</a>
  </div>
  <div class="chips">
    <span class="chip">Правила сообщества ↓</span>
    <span class="chip">Наша атмосфера</span>
    <span class="chip">✨ Будь собой</span>
    <span class="chip">💬 Доброта — это круто</span>
  </div>
</section>

<div class="marq">
  <div>
    <span>Дилшод</span>✦<span>Лена</span>✦<span>Катя</span>✦<span>Алексей</span>✦<span>Лена ♥ · Админ</span>✦<span>Егор</span>✦
    <span>Дилшод</span>✦<span>Лена</span>✦<span>Катя</span>✦<span>Алексей</span>✦<span>Лена ♥ · Админ</span>✦<span>Егор</span>✦
  </div>
</div>

<section id="rules">
  <div class="tag">CHAT · COMMUNITY</div>
  <h2>Добро пожаловать! 👋</h2>
  <p class="sub" style="margin-left:0">Здесь ценят уважение, дружелюбие и спокойное общение.</p>

  <div class="grid">
    <div class="card reveal">
      <div class="num">1</div>
      <h3>Уважай других</h3>
      <p>Оскорбления, травля и токсичность запрещены. Спорьте аргументами, а не личностями.</p>
    </div>
    <div class="card reveal">
      <div class="num">2</div>
      <h3>Без спама</h3>
      <p>Не флуди, не кидай ссылки без необходимости и не рекламируй без разрешения админов.</p>
    </div>
    <div class="card reveal">
      <div class="num">3</div>
      <h3>Контент 18+</h3>
      <p>Порнография, жестокость и шок-контент — под запретом. Держим атмосферу комфортной.</p>
    </div>
    <div class="card reveal">
      <div class="num">4</div>
      <h3>Личные данные</h3>
      <p>Не разглашай чужие личные данные. Свой номер и адрес тоже лучше не светить.</p>
    </div>
    <div class="card reveal">
      <div class="num">5</div>
      <h3>Споры решаем мирно</h3>
      <p>Если возник конфликт — пиши админам. Не раздувай ссору в общем чате.</p>
    </div>
    <div class="card reveal">
      <div class="num">6</div>
      <h3>Будь собой</h3>
      <p>Мы ценим искренность. Можно быть тихим, громким, странным — главное с уважением.</p>
    </div>
    <div class="card reveal">
      <div class="num">7</div>
      <h3>Слушай админов</h3>
      <p>Решения модерации окончательные. Если не согласен — можно обсудить в личке.</p>
    </div>
  </div>
</section>

<section id="friends">
  <div class="tag">НАША АТМОСФЕРА</div>
  <h2>Что у нас ценят</h2>
  <div class="grid">
    <div class="card reveal">
      <h3>✨ Доброта</h3>
      <p>Поддержка и тёплые слова всегда в почёте. Здесь можно выговориться.</p>
    </div>
    <div class="card reveal">
      <h3>🎯 Честность</h3>
      <p>Говори прямо, но без грубости. Фейки и вранье быстро раскрываются.</p>
    </div>
    <div class="card reveal">
      <h3>💬 Живое общение</h3>
      <p>Мемы, истории, обсуждения — всё это делает чат живым и интересным.</p>
    </div>
  </div>
</section>

<section id="mem">
  <div class="tag">ВОСПОМИНАНИЯ</div>
  <h2>Наши моменты</h2>
  <p class="sub" style="margin-left:0">Добавляй свои фото и воспоминания из чата</p>
  <button class="btn" id="addMem" style="margin-bottom:16px">+ Добавить воспоминание</button>
  <div class="mem-grid" id="memories"></div>
</section>

<section id="ach">
  <div class="tag">ДОСТИЖЕНИЯ</div>
  <h2>За что можно получить респект</h2>
  <div class="grid">
    <div class="card reveal"><h3>🌟 Активный участник</h3><p>Регулярно общаешься и поддерживаешь атмосферу.</p></div>
    <div class="card reveal"><h3>🛡 Помощник</h3><p>Помогаешь новичкам и следишь за правилами.</p></div>
    <div class="card reveal"><h3>🎨 Креативщик</h3><p>Делаешь мемы, стикеры или красивые сообщения.</p></div>
  </div>
</section>

<section id="rev">
  <div class="tag">ОТЗЫВЫ</div>
  <h2>Что говорят участники</h2>
  <div class="grid">
    <div class="card reveal"><p>«Самый тёплый чат, в котором я был. Здесь реально уважают.»</p><b style="color:var(--ac)">— Алекс</b></div>
    <div class="card reveal"><p>«Пришла просто посмотреть, осталась надолго. Очень уютно.»</p><b style="color:var(--ac)">— Катя</b></div>
    <div class="card reveal"><p>«Админы адекватные, народ весёлый. Рекомендую.»</p><b style="color:var(--ac)">— Дилшод</b></div>
  </div>
</section>

<section id="admin">
  <div class="tag">ДЛЯ АДМИНОВ</div>
  <h2>Краткие напоминания</h2>
  <div class="grid">
    <div class="card reveal"><h3>Модерация</h3><p>Сначала предупреждение, потом мут/бан. Стараемся объяснять решения.</p></div>
    <div class="card reveal"><h3>Новички</h3><p>Приветствуем новых участников. Помогаем освоиться в первые дни.</p></div>
    <div class="card reveal"><h3>Обратная связь</h3><p>Слушаем предложения. Можно улучшать правила вместе.</p></div>
  </div>
</section>

<section style="text-align:center">
  <p class="sub">7 простых правил · обновлено 03.12.2026</p>
  <button class="btn" id="agree">Я ознакомился с правилами</button>
  <p id="ok" style="margin-top:16px;color:var(--ac);font-weight:600"></p>
</section>

<div class="foot">
  MYSPACE · Сделано с уважением к каждому участнику
</div>

<div id="mModal">
  <div class="modal">
    <h3>Новое воспоминание</h3>
    <div id="mErr"></div>
    <input type="file" id="mFile" accept="image/*">
    <img id="prev" alt="">
    <input type="text" id="mAuthor" placeholder="Твоё имя (необязательно)" maxlength="40">
    <textarea id="mDesc" placeholder="Подпись к фото..." maxlength="400"></textarea>
    <div class="row">
      <button id="mCancel">Отмена</button>
      <button id="mSave">Сохранить</button>
    </div>
  </div>
</div>

<script>
const $=id=>document.getElementById(id);
let local=[],shared=[],sharedOn=false,db=null,sb=null;

const saveLocal=()=>{try{localStorage.setItem("memories",JSON.stringify(local))}catch(e){}};
const loadLocal=()=>{try{local=JSON.parse(localStorage.getItem("memories")||"[]")}catch(e){local=[]}};
loadLocal();

const renderMem=()=>{
  const box=$("memories");
  const all=[...shared,...local].sort((a,b)=>b.ts-a.ts);
  box.innerHTML=all.map(m=>`<div class="mem reveal">
    <img src="${m.img}" alt="" loading="lazy">
    <div class="info"><b>\( {m.name||"Аноним"}</b><span> \){m.text||""}</span></div>
  </div>`).join("")||`<p style="color:var(--mu)">Пока нет воспоминаний. Будь первым!</p>`;
  document.querySelectorAll(".mem.reveal").forEach(el=>io.observe(el));
};

const mode=()=>{};
(async()=>{try{
  // Firebase / Supabase можно подключить позже
}catch(e){}})();

let imgData="";
const sizeDown=file=>new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{let w=im.width,h=im.height,k=Math.min(1,760/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
    const cv=document.createElement("canvas");cv.width=w;cv.height=h;cv.getContext("2d").drawImage(im,0,0,w,h);URL.revokeObjectURL(u);ok(cv.toDataURL("image/jpeg",.68))};
  im.onerror=()=>no();im.src=u});

const mm=\( ("mModal"),openM=()=>{imgData=""; \)("prev").style.display="none";\( ("mFile").value=""; \)("mDesc").value="";$("mErr").textContent="";mm.classList.add("on")};
\( ("addMem").onclick=openM; \)("mCancel").onclick=()=>mm.classList.remove("on");mm.onclick=e=>{if(e.target===mm)mm.classList.remove("on")};
\( ("mFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{imgData=await sizeDown(f); \)("prev").src=imgData;\( ("prev").style.display="block"; \)("mErr").textContent=""}catch(x){$("mErr").textContent="Не удалось открыть фото."}};
$("mSave").onclick=async()=>{
  if(!imgData){$("mErr").textContent="Выбери фото.";return}
  const rec={img:imgData,text:\( ("mDesc").value.trim().slice(0,400),name: \)("mAuthor").value.trim().slice(0,40),ts:Date.now()};
  local.unshift(Object.assign({id:"l"+rec.ts,local:true},rec));saveLocal();renderMem();mm.classList.remove("on");
};

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll(".reveal").forEach(el=>io.observe(el));

$("theme").onclick=()=>{const r=document.documentElement;const d=r.dataset.theme==="light"||(!r.dataset.theme&&matchMedia("(prefers-color-scheme:light)").matches);r.dataset.theme=d?"dark":"light";try{localStorage.setItem("theme",r.dataset.theme)}catch(e){}};
try{const t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}
\( ("agree").onclick=()=>{ \)("ok").textContent="Спасибо! Хорошего общения 💚";try{localStorage.setItem("agreed","1")}catch(e){}};
try{if(localStorage.getItem("agreed"))$("ok").textContent="Ты уже ознакомился ✓"}catch(e){}
renderMem();
</script>
</body>
</html>
