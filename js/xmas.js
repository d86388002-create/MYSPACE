/* ---------- новогодняя ёлка:20 игрушек спрятаны по всему сайту ---------- */
const TOYS=[
 {id:0,tab:"home",x:5,y:18},{id:1,tab:"home",x:93,y:30},{id:2,tab:"home",x:50,y:84},
 {id:3,tab:"chat",x:6,y:22},{id:4,tab:"chat",x:94,y:44},{id:5,tab:"chat",x:8,y:70},
 {id:6,tab:"people",x:92,y:20},{id:7,tab:"people",x:6,y:78},
 {id:8,tab:"photos",x:8,y:30},{id:9,tab:"photos",x:93,y:62},
 {id:10,tab:"feed",x:7,y:16},{id:11,tab:"feed",x:94,y:70},
 {id:12,tab:"play",x:5,y:44},{id:13,tab:"play",x:94,y:84},
 {id:14,tab:"rules",x:90,y:15},{id:15,tab:"activity",x:6,y:36},
 {id:16,tab:"ai",x:92,y:54},{id:17,tab:"goodnews",x:7,y:60},
 {id:18,tab:"help",x:93,y:40},{id:19,tab:"ads",x:7,y:52}
];
const XMAS_TOYS_KEY="xmas_toys";
function toysFound(){try{const a=LS.g(XMAS_TOYS_KEY,[]);return Array.isArray(a)?a:[]}catch(e){return[]}}
function toyColor(i){return["#ff5d73","#ffd166","#4cc9f0","#b388ff","#80ed99","#ff9f1c","#f72585","#72efdd","#ffd6a5","#bdb2ff","#ffc6ff","#a0c4ff","#caffbf","#fdffb6","#ffadad","#98f5e1","#d0bfff","#fde4cf","#c1fba4","#f1c0e8"][i%20]}
function showToys(tab){try{document.querySelectorAll("#toyLayer .toy").forEach(el=>el.classList.toggle("hide",el.dataset.tab!==tab))}catch(e){}}
let treeM=null;
function findToy(t,el){
  try{
    if(!el||el.classList.contains("got"))return;
    const f=toysFound();
    if(f.includes(t.id))return;
    f.push(t.id);LS.s(XMAS_TOYS_KEY,f.slice(-20));
    el.classList.add("got");
    try{const r=el.getBoundingClientRect();confetti(r.left+12,r.top+12)}catch(e){}
    toast("Ёлочная игрушка! 🎁 "+Math.min(f.length,20)+"/20");
    if(f.length>=20)finishTree();
    else if(treeM&&treeM.classList.contains("on"))renderTree();
  }catch(e){}
}
function finishTree(){try{
  confetti(...mid());
  setTimeout(()=>{try{toast("🎄 Ёлка собрана! С Новым годом! 🎉");xp(50,true);unlock("tree")}catch(e){}},700);
  if(treeM)renderTree();
}catch(e){}}
function buildTreeM(){
  treeM=document.createElement("div");treeM.className="tree-m";treeM.id="treeM";
  treeM.innerHTML='<div class="tree-card"><button class="tree-x" type="button" aria-label="Закрыть">✕</button><h3>🎄 Собери ёлку</h3><div class="tree-stage" id="treeStage"></div><div class="tree-cnt" id="treeCnt"></div><p class="tree-hint">20 игрушек спрятаны по всему сайту — ищи сияющие шарики на вкладках!</p></div>';
  document.body.appendChild(treeM);
  treeM.querySelector(".tree-x").onclick=()=>treeM.classList.remove("on");
  treeM.addEventListener("click",e=>{if(e.target===treeM)treeM.classList.remove("on")});
}
function renderTree(){
  try{
    const st=$("treeStage");if(!st)return;
    const f=toysFound(),done=f.length>=20;
    let html='<div class="tree-star'+(done?" shine":"")+'">⭐</div>';
    html+='<div class="tr t1"></div><div class="tr t2"></div><div class="tr t3"></div><div class="tr-trunk"></div><div class="tr-ground"></div>';
    const GL=[[40,24],[60,24],[32,38],[50,38],[68,38],[24,52],[42,52],[58,52],[76,52],[36,68],[50,68],[64,68]];
    html+='<div class="garland">'+GL.map((p,i)=>'<i style="left:'+p[0]+'%;top:'+p[1]+'%;animation-delay:'+(i*.17).toFixed(2)+'s"></i>').join("")+'</div>';
    const POS=[[50,20],[38,30],[62,30],[30,44],[50,46],[70,44],[24,58],[42,60],[58,60],[76,58],[34,72],[50,74],[66,72],[44,80],[56,80],[18,52],[82,52],[14,70],[86,70],[50,34]];
    html+=POS.map((p,i)=>{
      const got=f.includes(i);
      return got
        ?'<i class="ball got" style="left:'+p[0]+'%;top:'+p[1]+'%;background:radial-gradient(circle at 32% 30%,rgba(255,255,255,.9),rgba(255,255,255,0) 42%),'+toyColor(i)+'"></i>'
        :'<i class="ball ghost" style="left:'+p[0]+'%;top:'+p[1]+'%">?</i>';
    }).join("");
    st.innerHTML=html;
    st.classList.toggle("done",done);
    const c=$("treeCnt");if(c)c.textContent=f.length+" / 20"+(done?" — готово! 🎉":"");
  }catch(e){}
}
function toggleTreeM(){if(!treeM)buildTreeM();if(!treeM)return;treeM.classList.toggle("on");renderTree()}
(function initTree(){
  try{
    const layer=document.createElement("div");layer.id="toyLayer";
    TOYS.forEach(t=>{
      const b=document.createElement("button");b.type="button";b.className="toy";
      b.dataset.tab=t.tab;b.dataset.id=String(t.id);
      b.style.left=t.x+"vw";b.style.top=t.y+"vh";
      b.title="Найди меня!";b.setAttribute("aria-label","Ёлочная игрушка");
      b.onclick=()=>findToy(t,b);
      layer.appendChild(b);
    });
    document.body.appendChild(layer);
    toysFound().forEach(id=>{const el=layer.querySelector('.toy[data-id="'+id+'"]');if(el)el.classList.add("got")});
    const tb=document.createElement("button");tb.className="hbtn";tb.id="treeBtn";tb.type="button";
    tb.title="Собрать ёлку";tb.setAttribute("aria-label","Ёлка");tb.textContent="🎄";
    const bell=$("bellBtn");
    if(bell&&bell.parentNode)bell.parentNode.insertBefore(tb,bell);
    tb.onclick=toggleTreeM;
    let ht=String(location.hash||"#home").replace("#","").split("/")[0];
    if(typeof TABS!=="undefined"&&TABS.indexOf(ht)<0)ht="home";
    showToys(ht);
  }catch(e){}
})();

/* адрес вида #play/shop открываем последним: к этому моменту подключены все модули */
{const h=location.hash.replace("#","").split("/");if(h[0])go(h[0],h[1])}
