/* ---------- случайный комплимент ---------- */
const COMPS=[
  "Ты делаешь этот чат теплее 💜","С тобой интереснее даже обычный день","Твоя энергия — огонь 🔥","Спасибо, что ты здесь","Ты — часть легенды этого чата",
  "У тебя отличный вайб","Ты умеешь поднять настроение","С тобой чат становится живее","Ты крутой, не забывай об этом","Твоё присутствие — уже достижение",
  "Сегодня ты заслуживаешь комплимент ✨","Ты как сухарик: иногда неожиданно, но всегда в тему 🥨","Спасибо за то, что просто есть","Ты — свой человек","Уют начинается с таких, как ты"
];
$("compBtn").onclick=e=>{const t=COMPS[Math.floor(Math.random()*COMPS.length)];$("compBox").textContent=t;confetti(e.clientX,e.clientY,["💜","✨","💌"]);xp(3,true)};

/* ---------- плавающая кнопка быстрого действия ---------- */
{const fab=document.createElement("button");fab.className="float-btn";fab.title="Быстрые действия";fab.innerHTML="✦";fab.onclick=()=>{
  const acts=[["📸","Добавить фото",()=>go("photos")],["💌","Написать на стену",()=>go("feed","wall")],["🎮","Играть",()=>go("play")],["🎁","Бонус",()=>{$("dBtn").click()}]];
  const a=acts[Math.floor(Math.random()*acts.length)];toast(a[0]+" "+a[1]);setTimeout(a[2],400)};
  document.body.appendChild(fab)}

/* ---------- MYSPACE AI: готовые ответы ---------- */
{
  const answers = {
    rules: "В сообществе важно уважать участников, не оскорблять и не травить людей, не спамить и не публиковать чужие личные данные без разрешения. Полный список открыт во вкладке «Правила» 📜",
    letter: "Открой «Люди» → «Письмо», выбери тип (жалоба, благодарность или идея), напиши текст и отправь. Письмо попадёт администраторам в админ-панель. Можно отправить анонимно: тогда имя и ник в письмо не попадут.",
    report: "Открой «Люди» → «Жалоба». Опиши ситуацию спокойно и по возможности добавь подробности. Администрация сможет рассмотреть обращение.",
    admin: "Открой «Люди» → «Команда» и найди администрацию. Там можно посмотреть информацию об администраторах и перейти к доступным контактам.",
    login: "На главной странице нажми «Войти через Telegram» и подтверди вход в Telegram. Используй только официальный виджет на сайте.",
    profile: "Нажми на свою иконку или имя в верхней части сайта. Если доступно редактирование профиля, там можно обновить информацию о себе.",
    memory: "Перейди во вкладку «Воспоминания» и воспользуйся кнопкой добавления фото. Добавляй только те изображения, которыми имеешь право делиться, и уважай приватность других людей.",
    privacy: "Не публикуй пароли, номера телефонов, адреса, документы и чужие личные переписки. Перед публикацией чужого фото или сообщения обязательно получи разрешение.",
    help: "Пока я умею отвечать на частые вопросы о правилах, профиле, входе, обращениях и разделах сайта. Полноценный ИИ, который сможет свободно общаться, появится позже."
  };
  const list = $("aiQuestionList");
  const answer = $("aiAnswer");
  if (list && answer) {
    list.addEventListener("click", e => {
      const btn = e.target.closest("[data-ai-q]");
      if (!btn) return;
      const key = btn.dataset.aiQ;
      answer.textContent = answers[key] || "Пока у меня нет ответа на этот вопрос. Попробуй выбрать другой 🙂";
      list.querySelectorAll("[data-ai-q]").forEach(item => {
        item.setAttribute("aria-pressed", item === btn ? "true" : "false");
      });
    });
  }
}

/* ---------- личные письма: сохраняем в общую очередь админов Firebase ---------- */
{let ltype="thanks";
  window.__letterInit=function(){const box=$("letterTypes");if(!box||box.dataset.i)return;box.dataset.i="1";
  box.onclick=e=>{const b=e.target.closest("button");if(!b)return;ltype=b.dataset.t;$$("button",box).forEach(x=>x.classList.toggle("mine",x===b))}};
  window.__letterInit();
  mb(()=>{const _b=$("letterText");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.addEventListener("input",()=>$("letterCnt").textContent=$("letterText").value.length+" / 800");});
  const say=(m,bad)=>{const el=$("letterMsg");el.textContent=m;el.classList.toggle("err",!!bad)};
  mb(()=>{const _b=$("letterSend");if(!_b||_b.dataset.b)return;_b.dataset.b="1";_b.onclick=async()=>{
    const text=$("letterText").value.trim();
    if($("letterHp").value)return;
    if(text.length<5){say("Напиши чуть подробнее — хотя бы пару слов.",true);return}
    if(Date.now()-LS.g("letterLast",0)<60000){say("Подожди минуту перед следующим письмом.",true);return}
    const anon=$("letterAnon").checked;
    const data={type:ltype,text:text.slice(0,800),anon,name:anon?"":($("letterName").value.trim()||curName().replace("@","")).slice(0,40),username:anon?"":String(user&&user.username||"").slice(0,33),author:anon?"Аноним":(curName()||"Участник"),ts:Date.now(),source:"private-letter"};
    $("letterSend").disabled=true;say("Сохраняю обращение…");lastErr="";
    try{
      const shared=!!fb;
      const ok=await add("letters",data);
      if(!ok)throw new Error(lastErr||"Не удалось сохранить обращение");
      const letterShared=shared&&!lastErr;
      // Жалобы из формы письма также попадают в общую очередь жалоб.
      let reportOk=true;
      if(ltype==="complaint")reportOk=await add("reports",{subject:"Жалоба из личного письма",details:text.slice(0,800),anon,author:data.author,username:data.username,ts:data.ts,source:"private-letter"});
      const allShared=letterShared&&(ltype!=="complaint"||(reportOk&&!lastErr));
      LS.s("letterLast",Date.now());$("letterText").value="";$("letterCnt").textContent="0 / 800";
      if(allShared){say(ltype==="complaint"?"Жалоба отправлена в общую очередь админов ✓":ltype==="wish"?"Желание отправлено в общую очередь админов ✓":ltype==="thanks"?"Благодарность отправлена администраторам ✓":"Идея отправлена администраторам ✓");confetti(innerWidth/2,innerHeight/2,["✉️","💜"])}
      else say("Сохранено только на этом устройстве: общая база сейчас недоступна. Администраторы с других устройств пока не увидят запись.",true);
    }catch(e){say((e.message||"Не удалось сохранить")+". Текст остался в поле — попробуй позже.",true)}
    $("letterSend").disabled=false;
  };});
}
