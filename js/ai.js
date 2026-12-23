(function(){
function aiInit(){if(!document.getElementById("aiChat"))return;
var chat=document.getElementById("aiChat"),qs=document.getElementById("aiQs"),form=document.getElementById("aiForm"),inp=document.getElementById("aiIn");
function who(){try{return String((typeof user!=="undefined"&&user&&(user.name||user.username))||"гость").split(" ")[0]}catch(e){return"гость"}}
function add(c,t){var d=document.createElement("div");d.className="aiB "+c;d.textContent=t;chat.appendChild(d);chat.scrollTop=chat.scrollHeight;return d}
function typing(on){var t=document.getElementById("aiTyping");if(!t){if(!on)return;t=document.createElement("div");t.id="aiTyping";t.className="aiB ai";t.textContent="печатает…";chat.appendChild(t)}else{t.style.display=on?"":"none"}chat.scrollTop=chat.scrollHeight}
/* ——— живой MYSPACE AI: переписка хранится ТОЛЬКО на этом устройстве (localStorage, в облако не уходит) ——— */
var HIST=[];try{HIST=JSON.parse(localStorage.getItem("aiHist")||"[]")||[]}catch(e){HIST=[]}
function saveHist(){try{localStorage.setItem("aiHist",JSON.stringify(HIST.slice(-40)))}catch(e){}}
function drawHist(){
  chat.innerHTML="";
  if(!HIST.length){add("ai","Привет, "+who()+"! Я — MYSPACE AI 👋 Спроси что угодно: как тут всё устроено, с чего начать новичку, как заработать XP. Или просто поболтаем.");return}
  HIST.forEach(function(m){add(m.r==="me"?"me":"ai",m.t)});
}
/* живой ИИ: Pollinations — бесплатно, без ключей; пуш-воркер не участвует */
var AI_URL="https://text.pollinations.ai/openai";
var SYS="Ты — MYSPACE AI, ИИ-помощник сайта MYSPACE — интернет-сообщества с общим чатом, личными сообщениями, разделом «Люди», лентой, XP и уровнями, магазином за XP, розыгрышами, играми, заданиями и правилами. Ты НЕ ассистент другой компании: на вопрос «кто ты» отвечай «Я MYSPACE AI — помощник этого сайта» и никогда не называй себя ChatGPT, Gemini, Llama, Claude, Google, OpenAI или иными. С болтовнёй свободен: поддерживай любую тему, которую выбирает собеседник, — будь дружелюбным товарищем, можно и не по сайту. Но политику, выборы, власть и военно-политические события не обсуждай; не занимайся осуждением людей, групп или религий и не трогай другие острые чувствительные темы — если заходят, вежливо скажи, что не хочешь об этом говорить, и предложи тему получше. Помогай с вопросами про сайт, правила и XP. Отвечай ТОЛЬКО по-русски, тепло и коротко — до 4 предложений.";
function aiMsgs(q,noHist){
  var msgs=[{role:"system",content:SYS}];
  if(!noHist)HIST.slice(-14).forEach(function(m){msgs.push({role:m.r==="me"?"user":"assistant",content:String(m.t).slice(0,1500)})});
  msgs.push({role:"user",content:String(q).slice(0,1500)});
  return msgs
}
function aiKey(){try{return String(localStorage.getItem("aiKey")||"").trim()}catch(e){return""}}
async function aiGemini(msgs,key){
  var contents=msgs.filter(function(m){return m.role!=="system"}).map(function(m){return{role:m.role==="assistant"?"model":"user",parts:[{text:String(m.content).slice(0,1500)}]}});
  var ctrl=("AbortController" in window)?new AbortController():null;
  var to=ctrl?setTimeout(function(){try{ctrl.abort()}catch(e){}},30000):null;
  var r;
  try{
    r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(key),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:SYS}]},contents:contents,generationConfig:{maxOutputTokens:700}}),signal:ctrl?ctrl.signal:undefined});
  }finally{if(to)clearTimeout(to)}
  var d={};try{d=await r.json()}catch(e){}
  if(!r.ok){
    if(r.status===429)throw new Error("rate");
    throw new Error((d.error&&d.error.message)||("gemini http "+r.status));
  }
  var parts=d&&d.candidates&&d.candidates[0]&&d.candidates[0].content&&d.candidates[0].content.parts||[];
  var t=parts.map(function(p){return p.text||""}).join("").trim().slice(0,2000);
  if(!t)throw new Error("gemini empty");
  return t
}
async function aiKilo(msgs){
  var ctrl=("AbortController" in window)?new AbortController():null;
  var to=ctrl?setTimeout(function(){try{ctrl.abort()}catch(e){}},25000):null;
  var r;
  try{
    r=await fetch("https://api.kilo.ai/api/gateway/chat/completions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"openrouter/free",messages:msgs}),signal:ctrl?ctrl.signal:undefined});
  }finally{if(to)clearTimeout(to)}
  var d={};try{d=await r.json()}catch(e){}
  var reply=d&&d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content;
  if(!r.ok||!reply){
    if(r.status===402||r.status===429)throw new Error("rate");
    throw new Error((d&&d.error&&d.error.message)||("kilo http "+r.status));
  }
  return String(reply).trim().slice(0,2000)||"…"
}
async function aiOpenAi(url,model,msgs,hdrs,ms){
  var ctrl=("AbortController" in window)?new AbortController():null;
  var to=ctrl?setTimeout(function(){try{ctrl.abort()}catch(e){}},ms||18000):null;
  var r;
  try{
    r=await fetch(url,{method:"POST",headers:Object.assign({"Content-Type":"application/json"},hdrs||{}),body:JSON.stringify({model:model,messages:msgs}),signal:ctrl?ctrl.signal:undefined});
  }finally{if(to)clearTimeout(to)}
  var d={};try{d=await r.json()}catch(e){}
  var reply=d&&d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content;
  if(!r.ok||!reply){
    if(r.status===402||r.status===429)throw new Error("rate");
    throw new Error((d&&d.error&&d.error.message)||("http "+r.status));
  }
  return String(reply).trim().slice(0,2000)||"…"
}
async function aiReal(q,noHist){
  var msgs=aiMsgs(q,noHist);
  var key=aiKey();
  var chain=[];
  if(key)chain.push(function(){return aiGemini(msgs,key)});
  chain.push(function(){return aiOpenAi("https://api.freekeyaiapi.com/v1/chat/completions","free-ai",msgs,{"Authorization":"Bearer free"},18000)});
  chain.push(async function(){
    var ctrl=("AbortController" in window)?new AbortController():null;
    var to=ctrl?setTimeout(function(){try{ctrl.abort()}catch(e){}},45000):null;
    var r;
    try{
      r=await fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"gpt-oss-20b",messages:msgs,private:true}),signal:ctrl?ctrl.signal:undefined});
    }finally{if(to)clearTimeout(to)}
    var d={};try{d=await r.json()}catch(e){}
    var reply=d&&d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content;
    if(!r.ok||!reply){
      if(r.status===402||r.status===429)throw new Error("rate");
      throw new Error((d&&d.error&&d.error.message)||("http "+r.status));
    }
    return String(reply).trim().slice(0,2000)||"…";
  });
  chain.push(function(){return aiOpenAi("https://api.llm7.io/v1/chat/completions","gpt-4.1-nano-2025-04-14",msgs,{"Authorization":"Bearer unused"},18000)});
  chain.push(function(){return aiKilo(msgs)});
  var sawRate=false,last="net";
  for(var i=0;i<chain.length;i++){
    try{var out=await chain[i]();if(out)return out}
    catch(e){var m=String(e&&e.message||e);if(m==="rate")sawRate=true;last=m}
  }
  throw new Error(sawRate?"rate":last)
}
/* второй рубеж: острые темы гасятся на сайте ещё до ИИ */
var BLOCK=["политик","выбор","президент","власть","депутат","правительств","голосован","министр","кандидат","оппозиц","путин","зеленск","навальн","майдан","санкци","война","войну","войне","войны","религи","мусульман","православ","католик","коран","библия","иисус","аллах","ненавиж","осуждени"];
var REFUSE=["Не буду обсуждать эту тему 😌 Предлагаю лучше поговорить о чём-нибудь радостном — например, про чаты, игры или XP!","Давай не про это 🙂 Я тут за дружелюбие. Спроси что-нибудь про MYSPACE или просто поболтаем на нейтральную тему."];
function blocked(q){var t=String(q).toLowerCase();for(var i=0;i<BLOCK.length;i++)if(t.indexOf(BLOCK[i])>=0)return true;return false}
async function answer(q){
  if(!q.trim())return;
  add("me",q);
  HIST.push({r:"me",t:String(q).slice(0,500)});saveHist();
  if(blocked(q)){
    var r=REFUSE[Math.floor(Math.random()*REFUSE.length)];
    add("ai",r);
    HIST.push({r:"ai",t:r});saveHist();
    return;
  }
  typing(true);
  var a=null,ok=true;
  try{a=await aiReal(q)}
  catch(e){
    ok=false;
    var msg=String(e&&e.message||e);
    a=msg==="rate"
      ?"⏳ Бесплатный ИИ на паузе (~30 секунд) — напиши ещё разок чуть позже, отвечу живой 🙂"
      :"😬 Пока не получилось дозвониться до ИИ — попробуй ещё раз через минутку";
  }
  typing(false);
  add("ai",a);
  if(ok){HIST.push({r:"ai",t:String(a).slice(0,1500)});saveHist()}
}
form.addEventListener("submit",function(e){e.preventDefault();var v=inp.value.trim();if(!v)return;inp.value="";answer(v)});
var clr=document.createElement("button");clr.type="button";clr.className="aiQ";clr.textContent="🧹 Начать заново";
clr.onclick=function(){HIST=[];try{localStorage.removeItem("aiHist")}catch(e){}drawHist()};
qs.appendChild(clr);
drawHist();
try{var pv=document.createElement("div");pv.style.cssText="padding:0 16px 10px;font-size:11px;color:var(--mu)";pv.textContent="🔒 Переписка с ИИ хранится только на этом устройстве — её не видит никто другой.";form.parentNode.insertBefore(pv,form)}catch(e){}
try{
  var kr=document.createElement("div");kr.style.cssText="padding:0 16px 6px;display:flex;gap:8px;align-items:center";
  kr.innerHTML='<input type="password" id="aiKeyIn" class="field" autocomplete="off" placeholder="🔑 Ключ Gemini — необязательно" style="flex:1;margin:0"><button type="button" class="btn alt" id="aiKeySave" style="margin:0;padding:9px 14px">OK</button>';
  form.parentNode.insertBefore(kr,form);
  var km=document.createElement("div");km.id="aiKeyMsg";km.style.cssText="padding:0 16px 8px;font-size:11px;color:var(--mu)";km.textContent="ИИ работает без ключа — несколько бесплатных каналов. Ключ Gemini (если доступен) необязателен; хранится только на этом устройстве.";form.parentNode.insertBefore(km,form);
  var ki=document.getElementById("aiKeyIn"),ks=document.getElementById("aiKeySave");
  try{if(aiKey()){ki.value=aiKey();km.textContent="Ключ сохранён ✓ ИИ отвечает через Gemini"}}catch(e){}
  ks.onclick=function(){var v=(ki.value||"").trim();try{v?localStorage.setItem("aiKey",v):localStorage.removeItem("aiKey")}catch(e){};if(v){ki.value="";km.textContent="Ключ сохранён ✓ ИИ отвечает через Gemini";toast("Ключ сохранён — ИИ подключён к Gemini ✨")}else{km.textContent="ИИ работает без ключа — несколько бесплатных каналов. Ключ Gemini (если доступен) необязателен; хранится только на этом устройстве.";toast("Ключ удалён")}}
}catch(e){}
window.aiLive=function(q,noHist){q=String(q||"");if(blocked(q))return Promise.resolve(REFUSE[Math.floor(Math.random()*REFUSE.length)]);return aiReal(q,noHist===undefined?1:noHist)};
}
window.__aiInit=aiInit;aiInit();
})();
