/* ---------- Чат и истории ---------- */
try{(function(){
  const DAY=864e5;
  const SAFE=u=>typeof u==="string"&&(/^https:\/\/(firebasestorage\.googleapis\.com|storage\.googleapis\.com|[a-z0-9.-]+\.firebasestorage\.app)\//.test(u)||/^https:\/\/(media\.giphy\.com|media\.tenor\.com|c\.tenor\.com|i\.imgur\.com)\//.test(u)||/^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\//.test(u)||/^data:image\/(jpeg|png|webp);base64,/.test(u)||/^data:audio\/[a-z0-9.+-]+(?:;[^,]*)?;base64,/.test(u));
  const me=()=>activityId();
  const isMine=x=>!!user&&(x.uid===me()||(!!user.verified&&!!nickOf(user.username)&&x.uid===nickOf(user.username)&&!/^tg_\d+$/.test(x.uid)));
  const mayDel=x=>isMine(x)||canAdmin();
  const isAdm=x=>!!x.verified&&!x.ai&&ADMIN_HANDLES.includes(String(x.username||"").replace(/^@/,"").toLowerCase());
  const fmtT=ts=>new Date(ts).toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"});
  const k8=d=>d.toLocaleDateString("sv");
  function dayLbl(ts){const d=new Date(ts);return k8(d)===k8(new Date())?"Сегодня":k8(d)===k8(new Date(Date.now()-DAY))?"Вчера":d.toLocaleDateString("ru-RU",{day:"numeric",month:"long"})}
  function ago(ts){const m=Math.floor((Date.now()-ts)/60000);return m<1?"только что":m<60?m+" мин назад":Math.floor(m/60)+" ч назад"}
  function needLogin(){if(user)return false;toast("Сначала войди, чтобы писать 🔑");$("me").click();return true}
  function av(x,cls){const s=document.createElement("span");s.className=cls||"cht-av";
    if(photoOk(x.photo)){const i=document.createElement("img");i.src=x.photo;i.alt="";i.referrerPolicy="no-referrer";s.appendChild(i)}
    else s.textContent=(String(x.name||"?").trim()[0]||"?").toUpperCase();return s}
  async function delDoc(col,x){
    /* облачное сообщение может не иметь _id — ищем документ по автору+времени (запасной вариант — по времени) */
    if(fb){
      const F=await fsMod();
      let ids=x._id?[x._id]:[];
      if(!ids.length&&x.ts!=null){
        if(x.uid!=null){
          const snap=await F.getDocs(F.query(F.collection(fb.db,col),F.where("uid","==",String(x.uid)),F.where("ts","==",Number(x.ts))));
          ids=snap.docs.map(d=>d.id);
        }
        if(!ids.length){
          const snap=await F.getDocs(F.query(F.collection(fb.db,col),F.where("ts","==",Number(x.ts))));
          ids=snap.docs.map(d=>d.id);
        }
      }
      for(const id of ids)await F.deleteDoc(F.doc(fb.db,col,id));
    }
    LS.s("loc_"+col,LOC(col).filter(y=>!(y.ts===x.ts&&y.uid===x.uid)));
    regs.filter(r=>r.col===col).forEach(r=>r.cb(mergeLoc(r,r.cloud||view(r))));
  }
  async function updDoc(col,x,patch){
    /* правка записи: облако (по _id или автор+время) + локальный фолбэк */
    if(fb){
      const F=await fsMod();
      let ids=x._id?[x._id]:[];
      if(!ids.length&&x.ts!=null){
        if(x.uid!=null){const snap=await F.getDocs(F.query(F.collection(fb.db,col),F.where("uid","==",String(x.uid)),F.where("ts","==",Number(x.ts))));ids=snap.docs.map(d=>d.id)}
        if(!ids.length){const snap=await F.getDocs(F.query(F.collection(fb.db,col),F.where("ts","==",Number(x.ts))));ids=snap.docs.map(d=>d.id)}
      }
      if(!ids.length)throw new Error("Запись не найдена");
      for(const id of ids)await F.updateDoc(F.doc(fb.db,col,id),patch);
    }
    const a=LOC(col),i=a.findIndex(y=>y.ts===x.ts&&y.uid===x.uid);
    if(i>=0){a[i]=Object.assign({},a[i],patch);if(!LS.s("loc_"+col,a))throw new Error(lastErr||"Нет места")}
    Object.assign(x,patch);
    regs.filter(r=>r.col===col).forEach(r=>{try{r.cb(mergeLoc(r,r.cloud||view(r)))}catch(e){}});
  }
  function startEditMsg(x,b){
    try{
      const p=b.querySelector("p:not(.stk)");if(!p||b.querySelector(".edt-in"))return;
      const ta=document.createElement("textarea");ta.className="edt-in";ta.value=String(x.text||"");ta.maxLength=500;ta.rows=2;
      const bar=document.createElement("div");bar.className="edt-bar";
      const okB=document.createElement("button");okB.type="button";okB.textContent="Сохранить";
      const noB=document.createElement("button");noB.type="button";noB.textContent="Отмена";
      bar.append(okB,noB);
      p.classList.add("hide");p.after(ta);ta.after(bar);ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);
      const cancel=()=>{ta.remove();bar.remove();p.classList.remove("hide")};
      noB.onclick=cancel;
      okB.onclick=async()=>{
        const v=ta.value.trim();
        if(!v||v===String(x.text||"")){cancel();return}
        const g=spamGuard("chat",v.slice(0,500));
        if(g&&g!=="rate"&&g!=="bot"){toast("Защитник отклонил правку ("+g+")");return}
        okB.disabled=true;
        try{await updDoc("chat",x,{text:v.slice(0,500),edited:1});toast("Сохранено ✓")}
        catch(e){okB.disabled=false;toast(errText(e))}
      };
    }catch(e){}
  }
  function who(extra){return Object.assign({uid:me(),name:String(user.name||user.username||"Участник").slice(0,40),username:String(user.username||"").slice(0,33),photo:(/^https:\/\//.test(user.photo||"")?user.photo:""),verified:!!user.verified},extra)}
  function lightbox(url){const d=document.createElement("div");d.style.cssText="position:fixed;inset:0;z-index:450;background:rgba(0,0,0,.92);display:grid;place-items:center;cursor:zoom-out";
    const i=document.createElement("img");i.src=url;i.style.cssText="max-width:96%;max-height:92%;object-fit:contain";d.appendChild(i);d.onclick=()=>d.remove();document.body.appendChild(d)}

  /* ===== ЧАТ ===== */
  const list=$("chtList");let CH=[],replyTo=null,lastSend=0,first=true,prevKeys=[],prevMe="",lastDay="";
  if(!LS.g("chatSeen",0))LS.s("chatSeen",Date.now());
  let seenMentions=new Set(),mFirstMention=true;
  watch("chat",{by:"ts",n:60},rows=>{
    CH=rows.slice().sort((a,b)=>a.ts-b.ts);
    try{
      const my=user&&String(user.username||"").replace(/^@/,"").toLowerCase();
      if(my){
        const re=new RegExp("@"+my.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![A-Za-z0-9_])","i");
        for(const x of CH){
          if(isMine(x))continue;
          const t=String(x.text||"");if(!t)continue;
          const k=ckey(x);
          if(mFirstMention){seenMentions.add(k);continue}
          if(seenMentions.has(k))continue;
          if(re.test(t)){
            seenMentions.add(k);
            if(seenMentions.size>400)seenMentions=new Set([k]);
            toast("💬 "+String(x.name||"Кто-то")+" упомянул тебя");
          }
        }
      }
      mFirstMention=false;
    }catch(e){}
    if($("t-chat").classList.contains("on"))drawChat();badge()});
  function pl(n,a,b,c){n=Math.abs(n)%100;const k=n%10;return n>10&&n<20?c:k>1&&k<5?b:k===1?a:c}
  function myDays(){const set=new Set(LS.g("chtDays",[]));CH.forEach(x=>{if(isMine(x))set.add(k8(new Date(x.ts)))});return set}
  function streakNow(withToday){
    const set=myDays();if(withToday)set.add(today());
    const d=new Date();if(!set.has(k8(d))){d.setDate(d.getDate()-1);if(!set.has(k8(d)))return 0}
    let n=0;while(set.has(k8(d))){n++;d.setDate(d.getDate()-1)}return n}
  function drawStreak(){
    const el=$("chtStreak");if(!el)return;
    if(!user){el.className="cht-streak";el.textContent="🔥 серия дней";return}
    const n=streakNow(false),wroteToday=myDays().has(today());
    el.className="cht-streak"+(n>0?" on":"");
    el.textContent=n>0?"🔥 "+n+" "+pl(n,"день","дня","дней")+(wroteToday?" подряд":" · напиши сегодня"):"🔥 0 · напиши и начни серию"}
function mentionNicks(){const s=new Set();try{(C.adminNicks||[]).forEach(n=>s.add(String(n).replace(/^@/,"").toLowerCase()))}catch(e){}try{(C.admins||[]).forEach(a=>{const n=String((a&&a[3])||"").replace(/^@/,"");if(n)s.add(n.toLowerCase())})}catch(e){}try{publicProfiles.forEach(p=>{const n=String(p.username||"").toLowerCase();if(n)s.add(n)})}catch(e){}try{if(user&&user.username)s.add(String(user.username).replace(/^@/,"").toLowerCase())}catch(e){}return s}
  function isMyNick(n){try{return !!user&&!!user.username&&String(n).toLowerCase()===String(user.username).replace(/^@/,"").toLowerCase()}catch(e){return false}}
  function msgTextEl(x){
    const p=document.createElement("p");
    const txt=String(x.text||"");
    try{
      const known=mentionNicks();let last=0,m;const re=/@([A-Za-z0-9_]{3,32})/g;
      while((m=re.exec(txt))){
        if(!known.has(m[1].toLowerCase()))continue;
        if(m.index>last)p.appendChild(document.createTextNode(txt.slice(last,m.index)));
        const b=document.createElement("b");b.className="men"+(isMyNick(m[1])?" me":"");
        b.textContent="@"+m[1];p.appendChild(b);last=m.index+m[0].length;
      }
      if(last<txt.length)p.appendChild(document.createTextNode(txt.slice(last)));
    }catch(e){p.textContent=txt}
    if(!p.childNodes.length)p.textContent=txt;
    return p;
  }
  function ckey(x){return x._id||(x.uid+"_"+x.ts)}
  function chatRow(x){
    const mine=isMine(x)&&!x.ai,row=document.createElement("div");row.className="cht-row"+(mine?" me":"");
      const b=document.createElement("div");b.className="cht-b";
      if(!mine){const n=document.createElement("b");n.className="cht-n";n.textContent=x.ai?"🤖 ИИ-помощник · ответ за @"+(x.username||"участника"):(x.name||"Участник")+(x.verified?" ✈️":"")+(isAdm(x)?" 👑":"")+(Number(x.streak)>=2?" 🔥"+Math.min(999,Number(x.streak)):"");b.appendChild(n)}
      if(x.reply&&x.reply.text){const q=document.createElement("div");q.className="cht-q";const qn=document.createElement("b");qn.textContent=String(x.reply.name||"");q.append(qn,document.createTextNode(String(x.reply.text).slice(0,80)));b.appendChild(q)}
      if(x.img&&SAFE(x.img)){const i=document.createElement("img");i.className="cht-img";i.loading="lazy";i.decoding="async";i.alt="Фото";i.src=x.img;i.onclick=()=>lightbox(x.img);b.appendChild(i)}
      if(x.voice&&SAFE(x.voice.url)){const w=document.createElement("div");w.className="vmsg";
        const a=document.createElement("audio");a.controls=true;a.preload="metadata";a.src=x.voice.url;a.setAttribute("playsinline","");
        const cap=document.createElement("span");cap.className="vtime";cap.textContent="🎤 "+mmss(Number(x.voice.dur)||0);
        w.append(a,cap);b.appendChild(w)}
      if(x.sticker){const sp=document.createElement("p");sp.className="stk";sp.textContent=String(x.text||"🎄").slice(0,4);b.appendChild(sp)}
      else if(x.text){const p=msgTextEl(x);b.appendChild(p);if(x.edited){const ed=document.createElement("i");ed.className="edti";ed.textContent="изменено";b.appendChild(ed)}}
      {const rc=document.createElement("div");rc.className="reacts";
        const st=(LS.g("myspace_reactions",{})[ckey(x)])||{},whoR=user?(user.username||user.name||"Гость"):"Гость";
        ["❤️","🔥","😂"].forEach(em=>{const btn=document.createElement("button");btn.type="button";btn.className="react-btn";
          const cnt=Object.values(st).filter(v=>v===em).length;btn.textContent=em+(cnt?" "+cnt:"");if(st[whoR]===em)btn.classList.add("on");
          btn.onclick=()=>{const store=LS.g("myspace_reactions",{});const m=store[ckey(x)]||(store[ckey(x)]={});
            if(m[whoR]===em)delete m[whoR];else m[whoR]=em;LS.s("myspace_reactions",store);
            btn.classList.toggle("on",m[whoR]===em);
            const c=Object.values(m).filter(v=>v===em).length;btn.textContent=em+(c?" "+c:"")};
          rc.appendChild(btn)});b.appendChild(rc)}
      const f=document.createElement("div");f.className="cht-f";
      const t=document.createElement("span");t.textContent=fmtT(x.ts);f.appendChild(t);
      const rb=document.createElement("button");rb.type="button";rb.textContent="↩";rb.title="Ответить";rb.onclick=()=>setReply({name:x.name||"Участник",text:x.text||(x.voice?"🎤 Голосовое":"📷 Фото")});f.appendChild(rb);
      if(mine){const eb=document.createElement("button");eb.type="button";eb.textContent="✏️";eb.title="Редактировать";eb.onclick=()=>startEditMsg(x,b);f.appendChild(eb)}
      if(mayDel(x)){const db=document.createElement("button");db.type="button";db.textContent="🗑";db.title="Удалить";
        db.onclick=async()=>{if(!confirm("Удалить сообщение?"))return;try{await delDoc("chat",x);if(canAdmin()&&!isMine(x))admLog("Удалено сообщение чата",x.name+": "+String(x.text||"").slice(0,60))}catch(e){toast(errText(e))}};f.appendChild(db)}
      b.appendChild(f);
      if(!mine)row.appendChild(av(x));row.appendChild(b);
    return row}
  function drawChat(){
    drawStreak();
    const keys=CH.map(x=>ckey(x)+"|"+String(x.text||"").slice(0,64)+"|"+(x.edited?1:0)+(x.sticker?"|s":"")),meNow=user?me():"";
    const same=prevMe===meNow&&prevKeys.length>0&&keys.length>=prevKeys.length&&prevKeys.every((k,i)=>k===keys[i]);
    if(same&&keys.length===prevKeys.length)return;
    const near=list.scrollHeight-list.scrollTop-list.clientHeight<140;
    if(!same){list.textContent="";lastDay=""}
    const from=same?prevKeys.length:0;
    prevKeys=keys;prevMe=meNow;
    if(!CH.length){const e=document.createElement("div");e.className="empty";e.textContent="Здесь пока тихо. Напиши первое сообщение 💜";list.appendChild(e);return}
    const frag=document.createDocumentFragment();
    for(let i=from;i<CH.length;i++){const x=CH[i],dl=dayLbl(x.ts);
      if(dl!==lastDay){lastDay=dl;const sp=document.createElement("div");sp.className="cht-day";sp.textContent=dl;frag.appendChild(sp)}
      frag.appendChild(chatRow(x))}
    list.appendChild(frag);
    if(near||first||(CH.length&&isMine(CH[CH.length-1]))){list.scrollTop=list.scrollHeight;first=false}}
  function setReply(r){replyTo=r;$("chtReply").classList.toggle("hide",!r);$("chtReplyTx").textContent=r?"↩ "+r.name+": "+String(r.text).slice(0,60):"";if(r)$("chtIn").focus()}
  $("chtReplyX").onclick=()=>setReply(null);
  const inp=$("chtIn");
  let gq=0;function grow(){if(gq)return;gq=requestAnimationFrame(()=>{gq=0;inp.style.height="auto";inp.style.height=Math.min(inp.scrollHeight,120)+"px"})}
  inp.addEventListener("input",()=>{grow();if(inp.value.trim())pingTyping();else typingOff()});
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
  $("chtSend").onclick=()=>send();
  async function send(img){
    if(needLogin())return;
    const text=inp.value.trim();if(!text&&!img)return;
    const scan=aiScan(text);
    if(scan.level>=2){$("chtMsg").textContent="⚠️ Сообщение содержит нецензурную лексику и не может быть отправлено.";if(scan.level>=3)aiReport(text,"chat",user.name||user.username);return}
    if(Date.now()-lastSend<1200){toast("Не так быстро 🙂");return}
    lastSend=Date.now();
    const before=streakNow(false),row=who({text:text.slice(0,500),ts:Date.now()});row.streak=streakNow(true);if(img)row.img=img;if(replyTo)row.reply=replyTo;
    inp.value="";grow();setReply(null);typingOff();$("chtMsg").textContent="";
    const ok=await add("chat",row);
    if(ok){notifyPush(row);xp(2);try{LS.s("mcF_chat",today())}catch(e){};list.scrollTop=list.scrollHeight;
      const dl=LS.g("chtDays",[]);if(!dl.includes(today())){dl.push(today());LS.s("chtDays",dl.slice(-400))}
      drawStreak();const n=row.streak;if(n>before&&[2,3,7,14,30,50,100,365].includes(n)){confetti(innerWidth/2,innerHeight/2,["🔥","✨","💜"]);toast("🔥 Серия: "+n+" "+pl(n,"день","дня","дней")+" подряд!")}
      if(aiAutoOn)aiChatAnswer(text);}
    else{$("chtMsg").textContent=lastErr||"Не удалось отправить";inp.value=text}}
  $("chtFile").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f||needLogin())return;
    $("chtMsg").textContent="Загружаю фото…";
    try{const u=await uploadPhoto(f);$("chtMsg").textContent="";await send(u.url)}
    catch(err){$("chtMsg").textContent="Не удалось отправить фото"}};
  /* ---------- голосовые сообщения ---------- */
  function mmss(s){s=Math.max(0,Math.round(Number(s)||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
  let vRec=null,vStream=null,vChunks=[],vStart=0,vTimer=0;
  function voiceUI(on){$("chtVoice").classList.toggle("rec",!!on);if(!on&&!vRec)$("chtMsg").textContent=""}
  async function voiceTap(){
    if(vRec&&vRec.state==="recording"){vRec.stop();return}
    if(needLogin())return;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==="undefined"){$("chtMsg").textContent="Микрофон не поддерживается в этом браузере";return}
    try{
      vStream=await navigator.mediaDevices.getUserMedia({audio:true});
      const mime=MediaRecorder.isTypeSupported("audio/webm;codecs=opus")?"audio/webm;codecs=opus":(MediaRecorder.isTypeSupported("audio/mp4")?"audio/mp4":"");
      vRec=mime?new MediaRecorder(vStream,{mimeType:mime}):new MediaRecorder(vStream);
      vChunks=[];vRec.ondataavailable=e=>{if(e.data&&e.data.size)vChunks.push(e.data)};
      vRec.onstop=voiceSent;
      vStart=Date.now();vRec.start();voiceUI(true);
      $("chtMsg").textContent="● Запись 0:00 — нажми 🎤 ещё раз, чтобы отправить";
      vTimer=setInterval(()=>{const s=Math.floor((Date.now()-vStart)/1000);$("chtMsg").textContent="● Запись "+mmss(s)+" — нажми 🎤 ещё раз, чтобы отправить";if(s>=60&&vRec&&vRec.state==="recording")vRec.stop()},500);
    }catch(e){try{if(vStream)vStream.getTracks().forEach(t=>t.stop())}catch(_){}vStream=null;vRec=null;voiceUI(false);$("chtMsg").textContent="Нет доступа к микрофону — разреши его в настройках браузера"}
  }
  async function voiceSent(){
    clearInterval(vTimer);voiceUI(false);
    const dur=Math.max(1,Math.round((Date.now()-vStart)/1000));
    try{if(vStream)vStream.getTracks().forEach(t=>t.stop())}catch(e){}
    const type=(((vRec&&vRec.mimeType)||"audio/webm").split(";")[0])||"audio/webm";vRec=null;vStream=null;
    const blob=new Blob(vChunks,{type});vChunks=[];
    if(!blob.size){$("chtMsg").textContent="Запись пустая — попробуй ещё";return}
    $("chtMsg").textContent="Отправляю голосовое…";
    try{
      /* Supabase Storage → Firebase Storage → голос прямо в сообщении */
      let url="";
      url=await sbUpload(blob,"voice");
      try{if(fb&&!fb.storage)await ensureStorage()}catch(e){}
      if(!url&&fb&&fb.storage){
        try{
          const name="voice/"+Date.now()+"_"+Math.random().toString(36).slice(2,8)+(type.includes("mp4")?".m4a":".webm");
          const r=fb.ref(fb.storage,name);
          await fb.uploadBytes(r,blob,{contentType:type});
          url=await fb.getDownloadURL(r);
        }catch(e){url=""}
      }
      if(!url){
        if(blob.size>700*1024){$("chtMsg").textContent="Запись слишком большая — сократи до ~60 секунд";return}
        url=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(blob)});
      }
      const before=streakNow(false);
      const row=who({text:"",ts:Date.now(),voice:{url,dur}});
      row.streak=streakNow(true);
      const ok=await add("chat",row);
      if(ok){notifyPush(row);$("chtMsg").textContent="";xp(2);list.scrollTop=list.scrollHeight;
        const dl=LS.g("chtDays",[]);if(!dl.includes(today())){dl.push(today());LS.s("chtDays",dl.slice(-400))}
        drawStreak();const n=row.streak;if(n>before&&[2,3,7,14,30,50,100,365].includes(n)){confetti(innerWidth/2,innerHeight/2,["🔥","✨","💜"]);toast("🔥 Серия: "+n+" "+pl(n,"день","дня","дней")+" подряд!")}}
      else $("chtMsg").textContent=lastErr||"Не удалось отправить";
    }catch(e){$("chtMsg").textContent="Не отправилось голосовое: "+(errText(e)||"")}
  }
  $("chtVoice").onclick=voiceTap;
  /* ---------- push-уведомления ---------- */
  const PUSH_K=(CONFIG.push&&CONFIG.push.vapid)||"";
  function pushSupported(){return typeof Notification!=="undefined"&&"serviceWorker" in navigator&&"PushManager" in window}
  function b64urlToU8(s){const b=atob(String(s).replace(/-/g,"+").replace(/_/g,"/"));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
  async function pushSubsId(endpoint){const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(endpoint));return [...new Uint8Array(buf)].slice(0,8).map(x=>x.toString(16).padStart(2,"0")).join("")}
  function drawBell(){
    const b=$("chtBell");if(!b)return;
    const on=!!LS.g("pushOn",false)&&typeof Notification!=="undefined"&&Notification.permission==="granted";
    b.textContent=on?"🔔":"🔕";
    b.title=on?"Уведомления включены — нажми, чтобы выключить":"Включить уведомления о новых сообщениях";
  }
  async function pushEnable(){
    if(!pushSupported()){toast("Этот браузер не поддерживает уведомления");return}
    if(needAuth())return;
    if(!PUSH_K){toast("Уведомления ещё не настроены");return}
    let perm="default";
    try{perm=await Notification.requestPermission()}catch(e){}
    if(perm!=="granted"){toast("Уведомления запрещены — разреши их в настройках браузера");return}
    try{
      try{await authReady}catch(e){}
      const reg=await navigator.serviceWorker.register("sw.js");
      const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64urlToU8(PUSH_K)});
      const j=sub.toJSON();
      if(!fb||!fb.setDoc){toast("Нет связи с облаком — включим, когда подключится");return}
      const id=await pushSubsId(j.endpoint);
      await fb.setDoc(fb.doc(fb.db,"pushSubs",id),{uid:activityId(),authUid:fbUid||null,endpoint:j.endpoint,keys:j.keys,ts:Date.now()});
      LS.s("pushOn",true);drawBell();toast("Уведомления включены 🔔");
    }catch(e){toast("Не удалось включить уведомления: "+(errText(e)||e.message||"")+(e&&e.code?" ["+e.code+"]":""))}
  }
  async function pushDisable(){
    try{
      try{await authReady}catch(e){}
      const reg=await navigator.serviceWorker.getRegistration();
      const sub=reg&&await reg.pushManager.getSubscription();
      if(sub){const id=await pushSubsId(sub.endpoint);try{await sub.unsubscribe()}catch(e){}
        if(fb){const F=await fsMod();try{await F.deleteDoc(F.doc(fb.db,"pushSubs",id))}catch(e){}}}
    }catch(e){}
    LS.s("pushOn",false);drawBell();toast("Уведомления выключены");
  }
  $("chtBell").onclick=()=>{try{LS.g("pushOn",false)?pushDisable():pushEnable()}catch(e){}};
  drawBell();
  function syncPushBtn(){const b=document.querySelector("button[data-push]");if(!b)return;const on=!!LS.g("pushOn",false)&&typeof Notification!=="undefined"&&Notification.permission==="granted";b.classList.toggle("on",on);b.textContent=on?"🔔":"🔕";b.title=on?"Уведомления включены — нажми, чтобы выключить":"Включить уведомления о сообщениях"}
  window.PUSH={enable:async()=>{await pushEnable();syncPushBtn()},disable:async()=>{await pushDisable();syncPushBtn()},sync:syncPushBtn};
  syncPushBtn();
  /* рассылает сервер: он берёт текст из уже сохранённого сообщения, а адреса подписчиков браузеру не видны */
  function notifyPush(row){if(row._cid)clubCall({action:"push",id:row._cid})}
  const EMO="😀😂🥹😍😎🤔😭🥳👍🙏❤️🔥✨🎉💜😅🤝😴🤯🙌💪👀🫶🌹☕🍕🎮📸🎄🌙⭐".match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu)||[];
  const emo=$("chtEmo");
  function buildEmo(){if(!emo||emo.dataset.b)return;emo.dataset.b="1";EMO.forEach(g=>{const b=document.createElement("button");b.type="button";b.textContent=g;b.onclick=()=>{inp.value+=g;grow();inp.focus()};emo.appendChild(b)})}
  const stk=$("chtStk");
  const STK_PACKS={
    "🎄 Новый год":["🎄","⛄","🎁","❄️","🎅","🦌","🔔","🍪","⭐","🧣","🕯️","🎉"],
    "❤️ Реакции":["😂","🥰","😎","🤔","😭","🔥","👍","❤️","🙏","✨","💀","😱"],
    "🐱 Коты":["🐱","😹","😻","🙀","😼","🐾","🐈","😸","😾"]
  };
  function buildStk(){
    if(!stk||stk.dataset.b)return;stk.dataset.b="1";
    const gifRow=document.createElement("div");gifRow.className="stk-gif";
    const gi=document.createElement("input");gi.type="url";gi.placeholder="Вставь ссылку на .gif…";gi.setAttribute("aria-label","Ссылка на GIF");
    const gb=document.createElement("button");gb.type="button";gb.textContent="Вставить GIF";
    gb.onclick=()=>{
      const u=gi.value.trim();
      if(!/^https?:\/\/.+/i.test(u)){toast("Нужна ссылка на .gif");return}
      if(!/\.gif(\?|#|$)/i.test(u)){toast("Ссылка должна вести на .gif файл");return}
      if(!SAFE(u)){toast("Этот домен не разрешён для картинок");return}
      gi.value="";if(stk)stk.classList.add("hide");sendGif(u);
    };
    gifRow.append(gi,gb);stk.appendChild(gifRow);
    Object.keys(STK_PACKS).forEach(pk=>{
      const h=document.createElement("div");h.className="stk-h";h.textContent=pk;stk.appendChild(h);
      STK_PACKS[pk].forEach(em=>{
        const b=document.createElement("button");b.type="button";b.textContent=em;
        b.onclick=()=>{if(stk)stk.classList.add("hide");sendSticker(em)};
        stk.appendChild(b);
      });
    });
  }
  async function sendSticker(em){
    if(needLogin())return;
    if(Date.now()-lastSend<1200){toast("Не так быстро 🙂");return}
    lastSend=Date.now();
    const row=who({text:String(em).slice(0,8),sticker:1,ts:Date.now()});
    const ok=await add("chat",row);
    if(ok){notifyPush(row);try{xp(1,true)}catch(e){}list.scrollTop=list.scrollHeight;drawChat()}
  }
  function sendGif(u){send(u)}
  $("chtStkBtn").onclick=()=>{buildStk();if(stk){stk.classList.toggle("hide");if(emo)emo.classList.add("hide")}};
  $("chtEmoBtn").onclick=()=>{buildEmo();if(emo)emo.classList.toggle("hide");if(stk)stk.classList.add("hide")};
  function badge(){const b=$("chatBadge");if(!b)return;const on=$("t-chat").classList.contains("on");
    const d=window.__dmUnread?window.__dmUnread():0,db=$("dmBadge");if(db){db.textContent=d>99?"99+":d;db.classList.toggle("hide",!d)}
    let n=0;if(on)LS.s("chatSeen",Date.now());else{const seen=LS.g("chatSeen",0);n=CH.filter(x=>x.ts>seen&&!isMine(x)).length}
    n+=d;b.textContent=n>99?"99+":n;b.classList.toggle("hide",!n);const dn=$("dnChatBadge");if(dn){dn.textContent=b.textContent;dn.classList.toggle("hide",!n)}}
  onGo(t=>{if(t==="chat")setTimeout(()=>{list.scrollTop=list.scrollHeight;badge()},60)});
  if($("t-chat").classList.contains("on"))setTimeout(()=>{list.scrollTop=list.scrollHeight},300);

  /* ===== ИСТОРИИ ===== */
  const BG=["linear-gradient(135deg,#7b5cff,#ff5c8a)","linear-gradient(135deg,#00c6a7,#1e4d92)","linear-gradient(135deg,#ff9a3c,#ff3d6b)","linear-gradient(135deg,#1f1c2c,#928dab)","linear-gradient(135deg,#43cea2,#185a9d)","linear-gradient(135deg,#f953c6,#b91d73)"];
  let ST=[];
  const sid=x=>x._id||(x.uid+"_"+x.ts);
  watch("stories",{by:"ts",n:50},rows=>{ST=rows.filter(x=>x.ts>Date.now()-DAY&&(x.kind==="text"||SAFE(x.url)));if($("t-chat").classList.contains("on"))drawStories();});
  function groups(){const m=new Map(),seen=LS.g("stSeen",{});
    ST.slice().sort((a,b)=>a.ts-b.ts).forEach(x=>{if(!m.has(x.uid))m.set(x.uid,[]);m.get(x.uid).push(x)});
    return [...m.values()].map(g=>({g,u:g[g.length-1],unseen:g.some(s=>!seen[sid(s)])})).sort((a,b)=>(b.unseen-a.unseen)||(b.u.ts-a.u.ts))}
  function drawStories(){
    const row=$("stRow");row.textContent="";
    const plus=document.createElement("button");plus.type="button";plus.className="st-it";plus.innerHTML='<span class="st-ring add"><span class="st-plus">＋</span></span><small>Твоя история</small>';plus.onclick=openNew;row.appendChild(plus);
    groups().forEach(G=>{const b=document.createElement("button");b.type="button";b.className="st-it";
      const ring=document.createElement("span");ring.className="st-ring"+(G.unseen?"":" seen");ring.appendChild(av(G.u,"st-av"));
      const sm=document.createElement("small");sm.textContent=isMine(G.u)?"Ты":(G.u.name||"Участник");
      b.append(ring,sm);b.onclick=()=>openViewer(G.u.uid);row.appendChild(b)});
    $("stEmpty").style.display=ST.length?"none":""}
  // просмотр
  const V=$("stV");let VG=[],vgi=0,vi=0,vp=0,vlast=0,vraf=0,vhold=false,vload=false,downT=0,downY=0;
  function openViewer(uid){VG=groups();vgi=Math.max(0,VG.findIndex(x=>x.u.uid===uid));const seen=LS.g("stSeen",{});vi=Math.max(0,VG[vgi].g.findIndex(s=>!seen[sid(s)]));V.classList.add("on");document.body.style.overflow="hidden";show()}
  function closeV(){V.classList.remove("on");document.body.style.overflow="";cancelAnimationFrame(vraf);vraf=0;$("stBody").textContent="";drawStories()}
  function show(){
    const G=VG[vgi];if(!G){closeV();return}const s=G.g[vi];if(!s){closeV();return}
    const bars=$("stBars");bars.textContent="";G.g.forEach((_,i)=>{const e=document.createElement("i"),f=document.createElement("b");f.style.width=i<vi?"100%":"0";e.appendChild(f);bars.appendChild(e)});
    $("stAv").textContent="";$("stAv").appendChild(av(s,"st-av"));$("stName").textContent=(s.name||"Участник")+(s.verified?" ✈️":"");$("stAgo").textContent=ago(s.ts);
    $("stDel").classList.toggle("hide",!mayDel(s));
    const body=$("stBody");body.textContent="";vload=false;
    if(s.kind==="text"){const t=document.createElement("div");t.className="st-txt";t.style.background=BG[(s.bg|0)%BG.length];t.textContent=s.text||"";body.appendChild(t)}
    else{vload=true;const i=document.createElement("img");i.alt="История";i.draggable=false;i.onload=()=>{vload=false};i.onerror=()=>{vload=false};i.src=s.url;body.appendChild(i);
      if(s.text){const c=document.createElement("div");c.className="st-cap";c.textContent=s.text;body.appendChild(c)}}
    const seen=LS.g("stSeen",{});seen[sid(s)]=1;const live=new Set(ST.map(sid));Object.keys(seen).forEach(k=>{if(!live.has(k))delete seen[k]});LS.s("stSeen",seen);
    vp=0;vlast=performance.now();if(!vraf)vraf=requestAnimationFrame(vloop)}
  function vloop(t){vraf=requestAnimationFrame(vloop);const dt=t-vlast;vlast=t;if(!vhold&&!vload)vp+=dt/5500;
    const f=$("stBars").children[vi];if(f&&f.firstChild)f.firstChild.style.width=Math.min(100,vp*100)+"%";if(vp>=1)nextS()}
  function nextS(){const G=VG[vgi];if(vi<G.g.length-1){vi++;show()}else if(vgi<VG.length-1){vgi++;vi=0;show()}else closeV()}
  function prevS(){if(vi>0){vi--;show()}else if(vgi>0){vgi--;vi=0;show()}else{vp=0}}
  const body=$("stBody");
  body.addEventListener("pointerdown",e=>{vhold=true;downT=Date.now();downY=e.clientY});
  const rel=e=>{if(!vhold)return;vhold=false;const dy=e.clientY-downY;if(dy>110){closeV();return}
    if(Date.now()-downT<260&&Math.abs(dy)<20){const r=body.getBoundingClientRect();(e.clientX-r.left<r.width*.33)?prevS():nextS()}};
  body.addEventListener("pointerup",rel);body.addEventListener("pointercancel",()=>{vhold=false});
  $("stX").onclick=closeV;
  $("stDel").onclick=async()=>{const G=VG[vgi],s=G&&G.g[vi];if(!s||!confirm("Удалить эту историю?"))return;
    try{await delDoc("stories",s);if(canAdmin()&&!isMine(s))admLog("Удалена история",s.name);ST=ST.filter(x=>sid(x)!==sid(s));G.g.splice(vi,1);if(!G.g.length){VG.splice(vgi,1);vi=0;if(vgi>=VG.length)vgi=VG.length-1}else if(vi>=G.g.length)vi=G.g.length-1;
      if(!VG.length)closeV();else show();toast("Удалено ✓")}catch(e){toast(errText(e))}};
  document.addEventListener("keydown",e=>{if(!V.classList.contains("on"))return;if(e.key==="Escape")closeV();if(e.key==="ArrowRight")nextS();if(e.key==="ArrowLeft")prevS()});
  // новая история
  const N=$("stNew");let kind="photo",sFile=null,bgI=0;
  function openNew(){if(needLogin())return;sFile=null;$("stFile").value="";$("stPrev").classList.add("hide");$("stCap").value="";$("stTxt").value="";$("stMsg").textContent="";$("stPub").disabled=false;setKind("photo");N.classList.add("on")}
  function setKind(k){kind=k;$$(".st-kind button").forEach(b=>b.classList.toggle("on",b.dataset.k===k));$("stPhotoBox").classList.toggle("hide",k!=="photo");$("stTextBox").classList.toggle("hide",k!=="text")}
  $$(".st-kind button").forEach(b=>b.onclick=()=>setKind(b.dataset.k));
  const sw=$("stSw");BG.forEach((g,i)=>{const b=document.createElement("button");b.type="button";b.style.background=g;b.setAttribute("aria-label","Фон "+(i+1));b.onclick=()=>{bgI=i;paintBg()};sw.appendChild(b)});
  function paintBg(){$("stTxtPrev").style.background=BG[bgI];[...sw.children].forEach((b,i)=>b.classList.toggle("on",i===bgI))}paintBg();
  $("stFile").onchange=e=>{const f=e.target.files[0];if(!f)return;sFile=f;const p=$("stPrev");p.src=URL.createObjectURL(f);p.classList.remove("hide")};
  $("stCancel").onclick=()=>N.classList.remove("on");N.onclick=e=>{if(e.target===N)N.classList.remove("on")};
  $("stPub").onclick=async()=>{
    if(needLogin())return;const msg=$("stMsg");
    if(ST.filter(isMine).length>=10){msg.textContent="Максимум 10 историй за сутки.";return}
    const rec=who({ts:Date.now()});rec.exp=rec.ts+DAY;
    $("stPub").disabled=true;msg.textContent="Публикую…";
    try{
      if(kind==="photo"){
        if(!sFile){msg.textContent="Выбери фото.";$("stPub").disabled=false;return}
        const u=await uploadPhoto(sFile);
        rec.kind="photo";rec.url=u.url;rec.text=$("stCap").value.trim().slice(0,200)}
      else{const t=$("stTxt").value.trim();if(!t){msg.textContent="Напиши пару слов.";$("stPub").disabled=false;return}rec.kind="text";rec.text=t.slice(0,180);rec.bg=bgI}
      const ok=await add("stories",rec);
      if(ok){N.classList.remove("on");toast("История опубликована ✨");confetti(innerWidth/2,innerHeight/2,["📸","✨","💜"]);const k="stxp_"+today();if(!LS.g(k,0)){LS.s(k,1);xp(10)}}
      else{msg.textContent=lastErr||"Не удалось опубликовать";$("stPub").disabled=false}
    }catch(e){msg.textContent="Не получилось: "+(e&&e.message||"ошибка");$("stPub").disabled=false}};
  setInterval(()=>{const n=ST.length;ST=ST.filter(x=>x.ts>Date.now()-DAY);if(ST.length!==n)drawStories()},60000);

  /* ===== ЛИЧНЫЕ СООБЩЕНИЯ ===== */
  const normU=u=>String(u||"").trim().replace(/^@/,"").toLowerCase().replace(/[^a-z0-9_]/g,"").slice(0,33);
  const myU=()=>user?normU(user.username):"";
  let dmRows=[],dmUnsub=null,dmMe="",curO="",lastDm=0;
  const allDM=()=>dmRows.concat(LOC("dm").filter(x=>x&&!dmRows.some(r=>r._id===x._cid)&&Array.isArray(x.pair)&&x.pair.includes(dmMe))).sort((a,b)=>a.ts-b.ts);
  const seenDM=()=>LS.g("dmSeen",{});
  function dmUnread(){if(!dmMe)return 0;const s=seenDM();return allDM().filter(x=>x.to===dmMe&&x.ts>(s[x.from]||0)).length}
  window.__dmUnread=dmUnread;
  function contacts(){
    const out=new Map();
    const put=(un,name,photo)=>{un=normU(un);if(!un||un===dmMe||out.has(un))return;out.set(un,{u:un,name:String(name||un).slice(0,40),photo:photoOk(photo)?photo:"",admin:ADMIN_HANDLES.includes(un)})};
    C.admins.forEach(a=>put(a[3],a[2],""));ADMIN_HANDLES.forEach(h=>put(h,h,""));
    C.friends.forEach(f=>{const h=(String(f[2]).match(/@\w+/)||[""])[0];put(h,f[1],"")});
    publicProfiles.forEach(p=>put(p.username,p.displayName||p.name,p.photo));
    return [...out.values()].sort((a,b)=>(b.admin-a.admin)||a.name.localeCompare(b.name,"ru"))}
  function who2(u,fallback){const c=contacts().find(x=>x.u===u);return {u,name:(c&&c.name)||fallback||u,photo:c?c.photo:"",admin:ADMIN_HANDLES.includes(u)}}
  async function dmConnect(){
    const me=myU();
    if(!me){if(dmMe){dmMe="";dmRows=[];if(dmUnsub){try{dmUnsub()}catch(e){}dmUnsub=null}drawDM()}return}
    if(me===dmMe&&dmUnsub)return;
    if(me!==dmMe){dmMe=me;dmRows=[];if(dmUnsub){try{dmUnsub()}catch(e){}dmUnsub=null}drawDM()}
    if(!fb)return;
    try{const F=await fsMod();
      if(dmUnsub)return;
      const base=[F.collection(fb.db,"dm"),F.where("pair","array-contains",me)];
      const listen=(q,fail)=>{dmUnsub=F.onSnapshot(q,sn=>{dmRows=sn.docs.map(d=>Object.assign(d.data(),{_id:d.id}));drawDM()},fail)};
      /* последние 200 по времени; пока индекс из firestore.indexes.json не создан, читаем без сортировки */
      listen(F.query(...base,F.orderBy("ts","desc"),F.limit(200)),e=>{
        if(e&&e.code==="failed-precondition")listen(F.query(...base,F.limit(1000)),()=>{drawDM()});else drawDM()})
    }catch(e){}}
  window.__dmReconnect=()=>{if(dmUnsub){try{dmUnsub()}catch(e){}dmUnsub=null}dmConnect()};
  setInterval(dmConnect,2500);dmConnect();
  function drawDM(){drawConvs();if(curO)drawThread();badge()}
  function drawConvs(){
    const box=$("dmConvs");if(!box)return;box.textContent="";
    if(!user){const e=document.createElement("div");e.className="empty";e.textContent="Войди, чтобы писать в личные 🔑";box.appendChild(e);return}
    if(!dmMe){const e=document.createElement("div");e.className="empty";e.textContent="Для личных нужен username (@ник): войди по нику или укажи username в Telegram.";box.appendChild(e);return}
    const m=new Map();allDM().forEach(x=>{m.set(x.from===dmMe?x.to:x.from,x)});
    const arr=[...m.entries()].sort((a,b)=>b[1].ts-a[1].ts),seen=seenDM();
    if(!arr.length){const e=document.createElement("div");e.className="empty";e.textContent="Пока нет переписок. Нажми «Новое сообщение» ✉️";box.appendChild(e);return}
    arr.forEach(([o,last])=>{
      const c=who2(o,last.from===dmMe?last.toName:last.fromName),b=document.createElement("button");b.type="button";b.className="dm-conv";
      b.appendChild(av({name:c.name,photo:c.photo}));
      const mm=document.createElement("div");mm.className="m";const n=document.createElement("b");n.textContent=c.name+(c.admin?" 👑":"");const p=document.createElement("span");p.textContent=(last.from===dmMe?"Ты: ":"")+String(last.text||"").slice(0,70);mm.append(n,p);b.appendChild(mm);
      const t=document.createElement("time");t.textContent=dayLbl(last.ts)==="Сегодня"?fmtT(last.ts):dayLbl(last.ts);b.appendChild(t);
      const un=allDM().filter(x=>x.from===o&&x.to===dmMe&&x.ts>(seen[o]||0)).length;
      if(un){const u=document.createElement("span");u.className="dm-un";u.textContent=un>99?"99+":un;b.appendChild(u)}
      b.onclick=()=>openThread(o);box.appendChild(b)})}
  function markSeen(){if(!curO)return;const s=seenDM();s[curO]=Date.now();LS.s("dmSeen",s)}
  function openThread(u){
    curO=u;$("dmList").classList.add("hide");$("dmThread").classList.remove("hide");markSeen();
    const c=who2(u),isA=c.admin;
    $("dmWho").textContent=c.name+(isA?" 👑":"");$("dmSub").textContent="@"+u;
    const tg=$("dmTg");tg.href=tgl(u);tg.classList.toggle("hide",!isA);
    const restrict=isA&&!isCommunityAdmin();
    $("dmQRow").classList.toggle("hide",!restrict);$("dmQ").checked=false;
    const nt=$("dmNotice");nt.classList.toggle("hide",!restrict);
    nt.textContent=restrict?(u==="dilshod_228"?"👑 Дилшод просит писать ему только когда есть вопрос: здесь или в Telegram. Просто пообщаться можно в общем чате 💬":"👑 Админам пишем только по вопросам. Просто пообщаться можно в общем чате 💬"):"";
    $("dmMsg").textContent="";drawThread();setTimeout(()=>{$("dmMsgs").scrollTop=$("dmMsgs").scrollHeight},40);badge()}
  function backList(){curO="";$("dmThread").classList.add("hide");$("dmList").classList.remove("hide");drawConvs();badge()}
  $("dmBack").onclick=backList;
  function drawThread(){
    const box=$("dmMsgs"),near=box.scrollHeight-box.scrollTop-box.clientHeight<140;box.textContent="";
    const rows=allDM().filter(x=>x.from===curO||x.to===curO);
    if(!rows.length){const e=document.createElement("div");e.className="empty";e.textContent="Напиши первое сообщение ✉️";box.appendChild(e);return}
    let day="";
    rows.forEach(x=>{
      const dl=dayLbl(x.ts);if(dl!==day){day=dl;const s=document.createElement("div");s.className="cht-day";s.textContent=dl;box.appendChild(s)}
      const mine=x.from===dmMe,row=document.createElement("div");row.className="cht-row"+(mine?" me":"");
      const b=document.createElement("div");b.className="cht-b";
      if(x.q){const q=document.createElement("span");q.className="cht-tag";q.textContent="❓ Вопрос";b.appendChild(q)}
      if(x.admin&&!mine){const q=document.createElement("span");q.className="cht-tag";q.textContent="👑 Админ";b.appendChild(q)}
      const p=document.createElement("p");p.textContent=x.text||"";b.appendChild(p);
      const f=document.createElement("div");f.className="cht-f";const t=document.createElement("span");t.textContent=fmtT(x.ts);f.appendChild(t);
      if(mine){const db=document.createElement("button");db.type="button";db.textContent="🗑";db.title="Удалить";
        db.onclick=async()=>{if(!confirm("Удалить сообщение?"))return;try{
          if(x._id&&fb)await delDoc("dm",x);else{LS.s("loc_dm",LOC("dm").filter(y=>!(y.ts===x.ts&&y.from===x.from)));drawDM()}}catch(e){toast(errText(e))}};f.appendChild(db)}
      b.appendChild(f);row.appendChild(b);box.appendChild(row)});
    if(near)box.scrollTop=box.scrollHeight;markSeen()}
  const dmIn=$("dmIn");
  let dq=0;function dgrow(){if(dq)return;dq=requestAnimationFrame(()=>{dq=0;dmIn.style.height="auto";dmIn.style.height=Math.min(dmIn.scrollHeight,120)+"px"})}
  dmIn.addEventListener("input",dgrow);
  dmIn.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();dmSend()}});
  $("dmSend").onclick=()=>dmSend();
  async function dmSend(){
    if(needLogin())return;const me=myU(),msg=$("dmMsg");
    if(!me){msg.textContent="Для личных нужен username (@ник). Войди по нику или укажи username в Telegram.";return}
    const to=curO;if(!to||to===me)return;const text=dmIn.value.trim();if(!text)return;
    const admin=isCommunityAdmin(),toAdm=ADMIN_HANDLES.includes(to),restrict=toAdm&&!admin;
    if(restrict){
      if(!$("dmQ").checked){msg.textContent="Отметь «У меня вопрос». Админам пишем только по делу.";return}
      if(text.length<10){msg.textContent="Опиши вопрос чуть подробнее (от 10 символов).";return}
      const log=LS.g("dmQLog",[]).filter(t=>t>Date.now()-36e5);if(log.length>=5){msg.textContent="Слишком много вопросов за час. Подожди немного ⏳";return}
      log.push(Date.now());LS.s("dmQLog",log)}
    if(Date.now()-lastDm<1000){toast("Не так быстро 🙂");return}lastDm=Date.now();msg.textContent="";
    const c=who2(to),row={uid:activityId(),pair:[me,to],from:me,to,fromName:String(user.name||user.username||me).slice(0,40),toName:c.name,text:text.slice(0,1000),ts:Date.now()};
    if(restrict)row.q=true;if(admin)row.admin=true;
    dmIn.value="";dgrow();$("dmQ").checked=false;
    const ok=await add("dm",row);
    if(ok){drawDM();setTimeout(()=>{$("dmMsgs").scrollTop=$("dmMsgs").scrollHeight},30)}else{msg.textContent=lastErr||"Не удалось отправить";dmIn.value=text}}
  // выбор адресата
  const pick=$("dmPick");
  $("dmNew").onclick=()=>{if(needLogin())return;if(!myU()){toast("Для личных нужен username (@ник)");return};$("dmFind").value="";drawPick();pick.classList.add("on")};
  $("dmPickX").onclick=()=>pick.classList.remove("on");pick.onclick=e=>{if(e.target===pick)pick.classList.remove("on")};
  $("dmFind").addEventListener("input",drawPick);
  function drawPick(){
    const box=$("dmPickList");box.textContent="";const raw=$("dmFind").value.trim().toLowerCase().replace(/^@/,"");
    const list=contacts().filter(c=>!raw||c.u.includes(raw)||c.name.toLowerCase().includes(raw));
    const add1=c=>{const b=document.createElement("button");b.type="button";b.className="dm-pi";b.appendChild(av({name:c.name,photo:c.photo}));
      const m=document.createElement("div");m.className="m";const n=document.createElement("b");n.textContent=c.name+(c.admin?" 👑":"");const s=document.createElement("span");s.textContent="@"+c.u+(c.admin?" · только по вопросам":"");m.append(n,s);b.appendChild(m);
      b.onclick=()=>{pick.classList.remove("on");openThread(c.u)};box.appendChild(b)};
    list.slice(0,60).forEach(add1);
    const u=normU(raw);if(u&&u===raw&&u!==dmMe&&!list.some(c=>c.u===u))add1({u,name:"@"+u,photo:"",admin:ADMIN_HANDLES.includes(u)});
    if(!box.children.length){const e=document.createElement("div");e.className="empty";e.textContent="Никого не нашли. Введи точный @username.";box.appendChild(e)}}
  window.openDM=u=>{u=normU(u);if(!u)return;go("chat","dm");if(needLogin())return;openThread(u)};
  document.addEventListener("focusin",e=>{if(e.target&&e.target.matches&&e.target.matches("input,textarea"))document.body.classList.add("typing")});
  document.addEventListener("focusout",e=>{if(!e.relatedTarget||!e.relatedTarget.matches||!e.relatedTarget.matches("input,textarea"))document.body.classList.remove("typing")});
  (function(){const o=window.__hol;if(!o)return;const d=o.h.dec||{},isEmo=d.t==="emoji"&&Array.isArray(d.g),g=isEmo?d.g:[];
    document.querySelectorAll(".cht-bar").forEach(bar=>{[["l",o.h.e],["r",(isEmo&&g[1])||"✨"]].forEach(([c,e])=>{const sp=document.createElement("span");sp.className="cht-deco "+c;sp.textContent=e;sp.setAttribute("aria-hidden","true");bar.appendChild(sp)})})})();
})()}catch(e){console.error("chat",e)}
