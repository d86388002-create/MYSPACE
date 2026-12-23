/* ===== СВОИ НОВОСТИ (раздел «Новости») ===== */
const OWN_NEWS_KEY="myspace_goodnews";
function ownNews(){const a=LS.g(OWN_NEWS_KEY,[]);return Array.isArray(a)?a:[]}
mb(()=>{const f=$("goodNewsForm");if(!f||f.dataset.b)return;f.dataset.b="1";
  const say=t=>{$("gnMsg").textContent=t;setTimeout(()=>{$("gnMsg").textContent=""},2500)};
  f.addEventListener("submit",e=>{e.preventDefault();
    const title=$("gnTitle").value.trim().slice(0,120),text=$("gnText").value.trim().slice(0,500);
    if(!title||!text){say("Заполни заголовок и текст.");return}
    LS.s(OWN_NEWS_KEY,[{title,text,at:Date.now()},...ownNews()].slice(0,50));
    f.reset();newsRender();say("Новость сохранена 💚")});
  $("gnClear").onclick=()=>{if(!ownNews().length||!confirm("Удалить все свои новости с этого устройства?"))return;LS.s(OWN_NEWS_KEY,[]);newsRender();say("Твои новости удалены")};
});

/* ===== ПОМОЧЬ ПЛАНЕТЕ =====
   Перед добавлением фонда проверь его по перечню нежелательных организаций Минюста РФ:
   Greenpeace и WWF (Всемирный фонд дикой природы) убраны отсюда именно по этой причине. */
const FUNDS=[
  {name:"UNICEF",desc:"Помощь детям: образование, здоровье, защита от насилия и нищеты.",url:"https://www.unicef.org/"},
  {name:"Красный Крест",desc:"Гуманитарная помощь, поддержка в кризисных ситуациях и бедствиях.",url:"https://www.icrc.org/ru/"},
  {name:"Oceana",desc:"Защита океанов и морских животных, борьба с пластиковым загрязнением.",url:"https://oceana.org/"}
];
const HELP_KEY="myspace_helpfunds";
function helpGoals(){const a=LS.g(HELP_KEY,[]);return Array.isArray(a)?a:[]}
function helpFundsRender(){
  const grid=$("fundGrid");if(!grid)return;
  grid.innerHTML=FUNDS.map(f=>`<div class="card" style="padding:14px"><h3 style="margin:0 0 6px;font-size:16px">${esc(f.name)}</h3><p style="margin:0 0 10px;color:var(--mu);font-size:14px">${esc(f.desc)}</p><a href="${esc(f.url)}" target="_blank" rel="noopener" class="btn" style="font-size:13px;padding:8px 14px">Перейти в фонд ↗</a></div>`).join("");
}
function helpFundsListRender(){
  const box=$("helpFundsList");if(!box)return;
  const list=helpGoals();
  if(!list.length){box.innerHTML='<p class="muted">Пока нет сборов. Добавь первый выше 👆</p>';return}
  box.innerHTML='<div style="font-size:12px;color:var(--ac);font-weight:700;text-transform:uppercase;margin-bottom:6px">Твои сборы</div>'+list.map(x=>`<div class="card" style="padding:10px 14px"><div style="display:flex;justify-content:space-between;align-items:center"><div>${esc(x.goal)}</div><div style="font-weight:700;color:var(--ac2)">${esc(x.amount)} ₽</div></div></div>`).join("");
}
mb(()=>{const f=$("helpFundForm");if(!f||f.dataset.b)return;f.dataset.b="1";
  const say=t=>{$("hfMsg").textContent=t;setTimeout(()=>{$("hfMsg").textContent=""},2500)};
  f.addEventListener("submit",e=>{e.preventDefault();
    const goal=$("hfGoal").value.trim().slice(0,100),amount=Math.floor(Number($("hfAmount").value));
    if(!goal||!(amount>0)){say("Укажи цель и сумму больше нуля.");return}
    LS.s(HELP_KEY,[{goal,amount,at:Date.now()},...helpGoals()].slice(0,50));
    f.reset();helpFundsListRender();say("Сбор добавлен 💚")});
});
