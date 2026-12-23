/* ---------- Праздники: тема, частицы, гирлянда, отсчёт, пожелания ---------- */
(function(){
  const occ=window.__hol;if(!occ)return;
  const h=occ.h,root=document.documentElement,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const Y=s=>String(s).replace(/\{y\}/g,occ.year);
  let on=!LS.g("holOff",false);
  // кнопка включения/выключения праздника
  const btn=document.createElement("button");btn.id="holBtn";btn.type="button";btn.textContent=h.e;btn.setAttribute("aria-label","Праздничное настроение: "+h.n);
  const hdr=document.querySelector("header");hdr.insertBefore(btn,$("theme"));
  // гирлянда
  const gar=document.createElement("div");gar.className="garland";gar.setAttribute("aria-hidden","true");hdr.appendChild(gar);
  function drawGarland(){
    gar.innerHTML="";const W=hdr.clientWidth||innerWidth,emo=h.dec&&h.dec.t==="emoji",seg=emo?72:64,n=Math.ceil(W/seg),sw=W/n,ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
    let path="M0,0";for(let i=0;i<n;i++){path+=" Q"+(i*sw+sw/2)+",26 "+(i+1)*sw+",0"}
    const p=document.createElementNS(ns,"path");p.setAttribute("d",path);svg.appendChild(p);gar.appendChild(svg);
    const g=(h.dec&&h.dec.g)||h.c;let k=0;
    for(let i=0;i<n;i++)(emo?[.5]:[.3,.7]).forEach(t=>{
      const x=i*sw+sw*t,y=2*(1-t)*t*26,el=document.createElement(emo?"b":"i");
      el.style.left=x+"px";el.style.top=(y+(emo?2:1))+"px";
      if(emo)el.textContent=g[k%g.length];else el.style.setProperty("--c",g[k%g.length]);
      el.style.animationDelay=(-(k*.37)%3)+"s";gar.appendChild(el);k++})
  }
  let rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(drawGarland,150)});drawGarland();
  // частицы
  const fx=h.fx||{t:"snow"};
  let cv=null,raf=0,P=[],B=[],W=0,H=0,light=false,tick=0;
  const dpr=Math.min(devicePixelRatio||1,2),PAL=h.c.concat(["#ffffff","#ffd166","#4dd4ff"]);
  const isLight=()=>{const a=root.getAttribute("data-theme");return a?a==="light":matchMedia("(prefers-color-scheme: light)").matches};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function mk(top){
    const up=!!fx.up;
    if(fx.t==="confetti")return{x:rnd(0,W),y:top?-14:rnd(0,H),w:rnd(5,10)*dpr,h:rnd(3,6)*dpr,r:rnd(0,6.28),vr:rnd(-.1,.1),vy:rnd(.9,2.2)*dpr,sw:rnd(.4,1),ph:rnd(0,6.28),col:PAL[Math.floor(Math.random()*PAL.length)]};
    if(fx.t==="emoji")return{x:rnd(0,W),y:top?(up?H+30:-30):rnd(0,H),s:rnd(14,26)*dpr,vy:(up?-1:1)*rnd(.35,1.1)*dpr,sw:rnd(.4,1),ph:rnd(0,6.28),g:fx.g[Math.floor(Math.random()*fx.g.length)]};
    return{x:rnd(0,W),y:top?-10:rnd(0,H),r:rnd(.8,3.2)*dpr,vy:rnd(.35,1.4)*dpr,ph:rnd(0,6.28),sw:rnd(.4,1.3)};
  }
  function sizeFx(){W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr}
  function burst(){
    const x=rnd(W*.15,W*.85),y=rnd(H*.12,H*.45),col=PAL[Math.floor(Math.random()*PAL.length)],n=34;
    for(let i=0;i<n;i++){const a=i/n*6.283+rnd(0,.2),sp=rnd(1.6,4.2)*dpr;B.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:0,col})}}
  function frame(){
    raf=requestAnimationFrame(frame);if(!cv)return;
    if(tick++%40===0)light=isLight();
    const c=cv.getContext("2d");c.clearRect(0,0,W,H);
    if(fx.t==="fire"){
      if(tick%75===1)burst();
      for(let i=B.length-1;i>=0;i--){const b=B[i];b.vy+=.035*dpr;b.x+=b.vx;b.y+=b.vy;b.l++;if(b.l>85){B.splice(i,1);continue}
        c.globalAlpha=1-b.l/85;c.fillStyle=b.col;c.beginPath();c.arc(b.x,b.y,2.1*dpr,0,6.283);c.fill()}
      c.globalAlpha=1;return}
    if(fx.t==="snow"){c.fillStyle=light?"rgba(110,150,225,.85)":"rgba(255,255,255,.9)"}
    if(fx.t==="emoji"){c.textAlign="center";c.textBaseline="middle";c.globalAlpha=.9}
    for(const f of P){
      f.ph+=.012*f.sw;f.y+=f.vy;f.x+=Math.sin(f.ph)*.55*dpr;
      if(fx.t==="confetti"){f.r+=f.vr;if(f.y>H+14)Object.assign(f,mk(true));c.save();c.translate(f.x,f.y);c.rotate(f.r);c.fillStyle=f.col;c.fillRect(-f.w/2,-f.h/2,f.w,f.h);c.restore()}
      else if(fx.t==="emoji"){if(f.y>H+40||f.y<-40)Object.assign(f,mk(true));c.font=f.s+"px system-ui,\"Apple Color Emoji\",\"Segoe UI Emoji\",sans-serif";c.fillText(f.g,f.x,f.y)}
      else{if(f.y>H+10)Object.assign(f,mk(true));c.beginPath();c.arc(f.x,f.y,f.r,0,6.283);c.fill()}
    }
    c.globalAlpha=1;
  }
  function startFx(){
    if(reduced||cv)return;
    cv=document.createElement("canvas");cv.id="fxc";cv.setAttribute("aria-hidden","true");document.body.appendChild(cv);sizeFx();
    const small=innerWidth<600,N=fx.t==="snow"?(small?45:85):fx.t==="confetti"?(small?40:70):fx.t==="emoji"?(small?20:34):0;
    P=Array.from({length:N},()=>mk(false));B=[];raf=requestAnimationFrame(frame)}
  function stopFx(){if(raf)cancelAnimationFrame(raf);raf=0;if(cv){cv.remove();cv=null}P=[];B=[]}
  addEventListener("resize",()=>{if(cv)sizeFx()});
  document.addEventListener("visibilitychange",()=>{if(!cv)return;if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(!raf)raf=requestAnimationFrame(frame)});
  // карточка: отсчёт, поздравление, пожелания + новогодний подарок
  const card=document.createElement("div");card.className="card hol-card";card.id="holCard";
  card.innerHTML='<small id="holKick"></small><h3 id="holTitle"></h3><div class="hol-time" id="holTime"><div><b id="holD">0</b><span id="holDl">дней</span></div><div><b id="holH">0</b><span>часов</span></div><div><b id="holM">0</b><span>минут</span></div><div><b id="holS">0</b><span>секунд</span></div></div><div class="compliment" id="holWish"></div><button class="btn alt" id="holWishBtn" type="button">Получить пожелание 🎁</button><div class="ny-gift" id="nyGiftBox"><div class="ny-label">🎁 Подарок от MYSPACE</div><div class="ny-title">Твоё фото + новогодняя рамка + 🎄 + титул</div><div class="ny-preview"><span class="ph" data-fr="ny" data-bd="🎄" id="nyGiftPh">✦</span></div><button class="btn" id="nyGiftBtn" type="button">Забрать подарок 🎄</button><div class="msg" id="nyGiftMsg"></div></div>';
  document.querySelector("#t-home .hero .motto").after(card);
  $("holWish").textContent="Нажми кнопку — получи пожелание";
  $("holWishBtn").onclick=()=>{$("holWish").textContent=Y(h.wishes[Math.floor(Math.random()*h.wishes.length)]);if(typeof confetti==="function"&&typeof mid==="function"){try{confetti(...mid())}catch(e){}}};
  const pl=(n,a,b,c)=>{n=Math.abs(n)%100;const k=n%10;return n>10&&n<20?c:k>1&&k<5?b:k===1?a:c};
  let timer=0,greeted=false;
  // Новогодний подарок. NY_GIFT_EARLY=true — ранний доступ для проверки.
  // Перед релизом поставь false → откроется только с 1 января.
  const nyGiftKey="nyGift_"+occ.year;
  const NY_GIFT_EARLY=true;
  const nyGiftReady=()=>h.id==="ny"&&(NY_GIFT_EARLY||Date.now()>=occ.start.getTime());
  const nyGiftTaken=()=>!!LS.g(nyGiftKey,false);
  try{if(new URLSearchParams(location.search).get("resetgift")==="1"){LS.s(nyGiftKey,false); const invR=LS.g("inv",[]).filter(k=>k!=="f_ny"&&k!=="b_🎄"&&k!=="t_ny2027"); LS.s("inv",invR); const eqR=LS.g("eq",{}); delete eqR.frame; delete eqR.badge; delete eqR.title; LS.s("eq",eqR);}}catch(e){}
  function refreshNyGift(){
    const box=$("nyGiftBox"),btn=$("nyGiftBtn"),msg=$("nyGiftMsg");
    if(!box)return;
    try{
      const ph=$("nyGiftPh");
      if(ph){
        const u=(typeof user!=="undefined"&&user&&user.photo&&typeof photoOk==="function"&&photoOk(user.photo))?user.photo:"";
        const letter=(typeof user!=="undefined"&&user&&user.name)?String(user.name).trim()[0].toUpperCase():"✦";
        ph.innerHTML=u?'<img src="'+u+'" alt="">':letter;
      }
    }catch(e){}
    if(h.id!=="ny"){box.style.display="none";return}
    box.style.display="";
    if(nyGiftTaken()){
      btn.disabled=true;btn.textContent="Подарок получен ✓";
      msg.textContent="Рамка «Новогодняя» и значок 🎄 уже у тебя. Надеть можно в магазине.";
      return;
    }
    if(nyGiftReady()){
      btn.disabled=false;btn.textContent="Забрать подарок 🎄";
      msg.textContent=NY_GIFT_EARLY?"Ранний доступ · можно забрать сейчас":"С Новым годом! Подарок ждёт тебя.";
    }else{
      btn.disabled=true;btn.textContent="Забрать с 1 января";
      const left=Math.max(0,Math.ceil((occ.start-Date.now())/864e5));
      msg.textContent=left>0?("Откроется через "+left+" "+pl(left,"день","дня","дней")):"Скоро откроется…";
    }
  }
  $("nyGiftBtn").onclick=()=>{
    if(!nyGiftReady()||nyGiftTaken())return;
    try{
      // Работает через localStorage — не зависит от порядка загрузки магазина
      const inv2=LS.g("inv",[]);
      ["f_ny","b_🎄","t_ny2027"].forEach(k=>{if(!inv2.includes(k))inv2.push(k)});
      LS.s("inv",inv2);
      const eq2=Object.assign({},LS.g("eq",{}),{frame:"ny",badge:"🎄",title:"ny2027"});
      if(eq2.photo&&eq2.photo!=="own")delete eq2.photo;
      LS.s("eq",eq2);
      LS.s(nyGiftKey,true);
      // синхронизируем живые переменные, если они уже есть
      try{if(typeof inv!=="undefined"){inv.length=0;inv2.forEach(x=>inv.push(x))}}catch(e){}
      try{if(typeof eq!=="undefined"){Object.keys(eq).forEach(k=>delete eq[k]);Object.assign(eq,eq2)}}catch(e){}
      try{if(typeof refreshAv==="function")refreshAv(); else if(typeof renderHead==="function")renderHead()}catch(e){}
      refreshNyGift();
      try{if(typeof confetti==="function"){confetti(innerWidth/2,innerHeight*0.4,["🎄","✨","🎁","💜","⭐"])}}catch(e){}
      try{if(typeof xp==="function")xp(25,true); else {const x=LS.g("xp",0)+25;LS.s("xp",x)}}catch(e){}
      try{toast("С Новым "+occ.year+" годом! Подарок у тебя 🎄")}catch(e){alert("Подарок получен 🎄")}
    }catch(e){
      try{toast("Ошибка: "+(e&&e.message||"неизвестно"))}catch(x){alert("Не удалось выдать подарок")}
    }
  };
  function greet(fire){
    greeted=true;clearInterval(timer);
    $("holKick").textContent="С ПРАЗДНИКОМ";$("holTitle").textContent=h.e+" "+Y(h.greet);$("holTime").style.display="none";$("holWish").textContent=Y(h.txt);
    if(fire&&typeof confetti==="function"&&typeof mid==="function"){[0,700,1400].forEach(t=>setTimeout(()=>{try{confetti(...mid())}catch(e){}},t))}
    refreshNyGift()}
  function upd(){
    const diff=occ.start-new Date();if(diff<=0){if(!greeted)greet(true);return}
    const s=Math.floor(diff/1000),dd=Math.floor(s/86400),hh=Math.floor(s%86400/3600),mm=Math.floor(s%3600/60),ss=s%60;
    $("holD").textContent=dd;$("holDl").textContent=pl(dd,"день","дня","дней");$("holH").textContent=hh;$("holM").textContent=mm;$("holS").textContent=ss;
    refreshNyGift()}
  if(occ.start-new Date()<=0){greet(false)}
  else{$("holKick").textContent="ДО "+h.till.toUpperCase();$("holTitle").textContent=h.e+" "+Y(h.soon||(h.n+" уже скоро"));upd();timer=setInterval(upd,1000)}
  refreshNyGift();
  // включение / выключение
  const TAG=h.e+" "+h.n;
  function apply(){
    root.classList.toggle("hol",on);btn.classList.toggle("off",!on);card.style.display=on?"":"none";gar.style.display=on?"":"none";
    if(on)startFx();else stopFx();
    try{const i=ph.indexOf(TAG);if(on&&i<0)ph.splice(1,0,TAG);if(!on&&i>=0)ph.splice(i,1)}catch(e){}
    const t=$("heroTag");if(t)t.textContent=on?TAG:C.tagline}
  btn.onclick=()=>{on=!on;LS.s("holOff",!on);apply();toast(on?"Праздничное настроение включено "+h.e:"Праздник выключен")};
  apply();
})();

/* ---------- Telegram Mini App: на весь экран, цвета как у сайта, автоподстановка профиля ---------- */
(function(){
  function initTg(){
    const tg=window.Telegram&&window.Telegram.WebApp;if(!tg)return;
    try{tg.ready();tg.expand();tg.setHeaderColor("#090714");tg.setBackgroundColor("#090714")}catch(e){}
    if(tg.initData&&!user)tgSignIn({action:"webapp",initData:tg.initData});
  }
  const inTG=/Telegram/i.test(navigator.userAgent)||!!window.TelegramWebviewProxy||!!window.Telegram;
  if(!inTG)return;
  const t=document.createElement("script");t.async=true;t.src="https://telegram.org/js/telegram-web-app.js";t.onload=initTg;document.head.appendChild(t);
})();
