<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Фонд Дети+</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', sans-serif; background: linear-gradient(135deg, #1a1a2e, #16213e); color: #fff; min-height: 100vh; }
  header { text-align: center; padding: 50px 20px 25px; }
  header h1 { font-size: 2.5em; background: linear-gradient(90deg, #00d2ff, #a855f7); -webkit-background-clip: text; background-clip: text; color: transparent; }
  header p { color: #aaa; margin-top: 10px; }
  section { max-width: 900px; margin: 30px auto; padding: 20px; }
  h2 { font-size: 1.8em; margin-bottom: 20px; border-left: 4px solid #a855f7; padding-left: 12px; }
  .btn { display: inline-block; padding: 14px 32px; border-radius: 30px; text-decoration: none; font-size: 1.1em; font-weight: bold; transition: .3s; margin: 5px; cursor: pointer; border: none; }
  .btn-tg { background: #229ED9; color: #fff; }
  .btn-tg:hover { background: #1c8ac0; transform: scale(1.05); }
  .btn-wa { background: #25D366; color: #fff; }
  .btn-wa:hover { background: #1fb857; transform: scale(1.05); }
  .btn-phone { background: #a855f7; color: #fff; }
  .btn-phone:hover { background: #8e3fd6; transform: scale(1.05); }
  .btn-warn { background: #ef4444; color: #fff; }
  .card { background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.1); border-radius: 14px; padding: 20px; margin-bottom: 15px; }
  .card h3 { color: #00d2ff; margin-bottom: 10px; }
  .card p, .card li { line-height: 1.6; color: #ddd; }
  .badge { display: inline-block; background: #a855f7; border-radius: 20px; padding: 4px 14px; font-size: .85em; margin-bottom: 10px; }
  .badge-admin { background: #f59e0b; }
  .badge-helper { background: #10b981; }
  .rules-list { margin: 10px 0 0 20px; }
  .rules-list li { margin: 10px 0; }
  .motto-box { text-align: center; background: rgba(168,85,247,.15); border: 1px dashed #a855f7; border-radius: 16px; padding: 25px; margin-bottom: 30px; }
  .motto-line { font-size: 1.3em; font-weight: bold; margin: 8px 0; text-shadow: 0 2px 4px rgba(0,0,0,.4); }
  .note-banner { background: rgba(34,158,217,.2); border: 1px solid #229ED9; border-radius: 14px; padding: 18px; text-align: center; margin-bottom: 10px; }
  .note-banner p { font-size: 1.2em; font-weight: bold; }
  .privacy-banner { background: rgba(34,197,94,.15); border: 1px solid #22c55e; border-radius: 14px; padding: 14px; text-align: center; margin-bottom: 10px; font-size: .95em; color: #bbf7d0; }
  .contact { text-align: center; }
  .contact a.phone { color: #00d2ff; font-size: 1.4em; text-decoration: none; font-weight: bold; }
  .address-box { text-align: center; }
  .map-frame { width: 100%; height: 300px; border: 0; border-radius: 12px; margin-top: 15px; }
  footer { text-align: center; padding: 30px; color: #666; }
  .empty-msg { color: #888; font-style: italic; }
  input, select, textarea { background: #fff; color: #1a1a2e; }
  /* Галерея */
  .gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
  .gallery-item { position: relative; border-radius: 12px; overflow: hidden; cursor: pointer; aspect-ratio: 1; }
  .gallery-item img { width: 100%; height: 100%; object-fit: cover; transition: .3s; }
  .gallery-item:hover img { transform: scale(1.08); }
  .gallery-item .del-btn { position: absolute; top: 6px; right: 6px; background: #ef4444; color: #fff; border: none; border-radius: 50%; width: 30px; height: 30px; cursor: pointer; font-size: 14px; display: none; }
  .admin-mode .gallery-item .del-btn { display: block; }
  #lightbox { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,.95); z-index: 200; align-items: center; justify-content: center; }
  #lightbox img { max-width: 95%; max-height: 95%; border-radius: 10px; }
  #lightbox .close-lb { position: absolute; top: 15px; right: 25px; font-size: 40px; color: #fff; cursor: pointer; }
  /* Админка */
  #adminBtn { position: fixed; bottom: 20px; right: 20px; background: #a855f7; border: none; color: #fff; padding: 12px 20px; border-radius: 25px; cursor: pointer; z-index: 150; }
  #adminPanel { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,.92); z-index: 300; padding: 40px 20px; overflow: auto; }
  #adminPanel input, #adminPanel select { width: 100%; max-width: 500px; padding: 12px; margin: 8px 0; border-radius: 8px; border: none; display: block; }
  #adminPanel button { padding: 10px 24px; border-radius: 8px; border: none; cursor: pointer; margin: 5px 5px; }
  .btn-save { background: #22c55e; color: #fff; }
  .btn-close { background: #ef4444; color: #fff; }
  /* Игры */
  .game-card { background: rgba(168,85,247,.1); border: 1px solid rgba(168,85,247,.4); border-radius: 14px; padding: 18px; margin-bottom: 12px; }
  .game-card h3 { color: #c084fc; }
  /* Викторина */
  .quiz-q { font-weight: bold; margin: 14px 0 6px; }
  .quiz-btn { display: block; width: 100%; text-align: left; background: rgba(255,255,255,.08); color: #ddd; border: 1px solid rgba(255,255,255,.15); border-radius: 8px; padding: 10px 14px; margin: 6px 0; cursor: pointer; font-size: 1em; }
  .quiz-btn:hover { background: rgba(255,255,255,.15); }
  .quiz-btn.ok { background: #22c55e; color: #fff; }
  .quiz-btn.bad { background: #ef4444; color: #fff; }
  /* Время заботы */
  .med-card-ok { border-left: 4px solid #25D366; }
  .med-card-warn { border-left: 4px solid #ef4444; }
  .med-card-idle { border-left: 4px solid #64748b; }
  /* Дополнения */
  .mood-btns { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin: 15px 0; }
  .mood-btn { font-size: 2em; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.15); border-radius: 14px; padding: 10px 18px; cursor: pointer; transition: .2s; }
  .mood-btn:hover { transform: scale(1.15); background: rgba(168,85,247,.25); }
  .mood-btn.active { background: #a855f7; border-color: #a855f7; }
  .mood-count { text-align: center; color: #aaa; font-size: .9em; margin-top: 8px; }
  #supportWord { text-align: center; font-size: 1.4em; font-weight: bold; color: #fbbf24; min-height: 40px; margin: 15px 0; }
  .question-of-day { text-align: center; font-size: 1.2em; color: #00d2ff; margin: 10px 0; }
  .wheel-result { text-align: center; font-size: 1.3em; font-weight: bold; color: #c084fc; min-height: 36px; margin: 12px 0; }
  .bday-banner { background: rgba(251,191,36,.2); border: 1px solid #fbbf24; border-radius: 14px; padding: 15px; text-align: center; margin-bottom: 10px; font-size: 1.15em; font-weight: bold; display: none; }
  .audio-item { background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.1); border-radius: 12px; padding: 14px; margin-bottom: 12px; }
  .audio-item audio { width: 100%; margin-top: 8px; }
  .level-bar { background: rgba(255,255,255,.1); border-radius: 10px; height: 20px; overflow: hidden; margin-top: 10px; }
  .level-fill { background: linear-gradient(90deg, #fbbf24, #f59e0b); height: 100%; transition: .5s; }
  #helpBtn { position: fixed; bottom: 20px; left: 20px; background: #ef4444; border: none; color: #fff; padding: 12px 20px; border-radius: 25px; cursor: pointer; z-index: 150; font-weight: bold; }
  #helpOverlay { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,.95); z-index: 400; align-items: center; justify-content: center; padding: 20px; text-align: center; overflow: auto; }
  #helpOverlay .card { max-width: 480px; display: inline-block; }
  .confetti-piece { position: fixed; width: 10px; height: 10px; z-index: 999; pointer-events: none; animation: confFall 3s linear forwards; }
  @keyframes confFall { to { transform: translateY(110vh) rotate(720deg); opacity: .2; } }
  /* ===== ЧАТ ===== */
  #chatBtn { position: fixed; bottom: 20px; left: 150px; background: #229ED9; border: none; color: #fff; padding: 12px 22px; border-radius: 25px; cursor: pointer; z-index: 150; font-weight: bold; font-size: 1.05em; }
  #chatPanel { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,.9); z-index: 350; padding: 20px; }
  .chat-box { max-width: 600px; margin: 0 auto; height: 100%; display: flex; flex-direction: column; background: rgba(26,26,46,.98); border: 1px solid rgba(168,85,247,.4); border-radius: 16px; overflow: hidden; }
  .chat-head { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; background: rgba(168,85,247,.2); border-bottom: 1px solid rgba(255,255,255,.1); }
  .chat-head h3 { color: #c084fc; }
  .chat-head button { background: #ef4444; color: #fff; border: none; border-radius: 50%; width: 32px; height: 32px; cursor: pointer; font-size: 16px; }
  #chatMessages { flex: 1; overflow-y: auto; padding: 15px; display: flex; flex-direction: column; gap: 10px; }
  .chat-msg { background: rgba(255,255,255,.08); border-radius: 12px; padding: 10px 14px; max-width: 85%; }
  .chat-msg.own { background: rgba(168,85,247,.35); align-self: flex-end; }
  .chat-name { font-weight: bold; color: #00d2ff; margin-right: 8px; }
  .chat-time { font-size: .75em; color: #888; }
  .chat-input-row { display: flex; gap: 8px; padding: 12px; border-top: 1px solid rgba(255,255,255,.1); }
  .chat-input-row input { flex: 1; padding: 12px; border-radius: 10px; border: none; }
  .chat-input-row button { background: #a855f7; color: #fff; border: none; border-radius: 10px; padding: 0 18px; cursor: pointer; font-size: 1.1em; }
  .chat-name-row { display: flex; gap: 8px; padding: 10px 12px; border-top: 1px solid rgba(255,255,255,.1); }
  .chat-name-row input { flex: 1; padding: 10px; border-radius: 10px; border: none; }
  .chat-name-row button { background: #22c55e; color: #fff; border: none; border-radius: 10px; padding: 0 16px; cursor: pointer; }
  .chat-note { background: rgba(251,191,36,.15); border: 1px solid #fbbf24; border-radius: 10px; padding: 10px 14px; margin: 10px 12px 0; font-size: .85em; color: #fde68a; display: none; }
  .chat-rules { padding: 8px 14px; font-size: .8em; color: #aaa; text-align: center; }
</style>
</head>
<body>

<header>
  <h1>🌸 Фонд Дети+</h1>
  <p>Фонд поддержки детей и подростков, где дружба сильнее диагнозов</p>
</header>

<section>
  <div class="privacy-banner">
    🔒 Здесь не сливают переписки и не пересказывают чужие истории. То, чем поделился в чате фонда, остаётся в чате фонда 💙
  </div>
  <div class="note-banner">
    <p>📢 <span id="adminNote"></span></p>
  </div>
  <div class="motto-box">
    <div class="motto-line">Дети за дружбу</div>
    <div class="motto-line">Дружба за жизнь</div>
    <div class="motto-line">ВИЧ не разлучит</div>
    <div class="motto-line">Держись и крепись</div>
  </div>
</section>

<section>
  <h2>✈️ Наш чат и связь с нами</h2>
  <p style="margin-bottom:20px">Вступай в чат фонда, задавай вопросы, делись идеями:</p>
  <a class="btn btn-tg" href="https://t.me/+79117345157" target="_blank">Написать в Telegram ✈️</a>
  <a class="btn btn-wa" href="https://wa.me/79117345157" target="_blank">WhatsApp 💬</a>
  <a class="btn btn-phone" href="tel:+79117345157">Позвонить 📞</a>
</section>

<section>
  <h2>😊 Настроение дня</h2>
  <p style="margin-bottom:10px; color:#aaa">Выбери смайлик — как ты сегодня?</p>
  <div class="mood-btns">
    <button class="mood-btn" data-mood="good" onclick="setMood('good')">😊</button>
    <button class="mood-btn" data-mood="ok" onclick="setMood('ok')">😐</button>
    <button class="mood-btn" data-mood="sad" onclick="setMood('sad')">😔</button>
  </div>
  <p class="mood-count" id="moodCounts"></p>
</section>

<section>
  <h2>💬 Тёплые слова</h2>
  <div class="card" style="text-align:center">
    <div id="supportWord">Нажми кнопку — получи поддержку</div>
    <button class="btn btn-tg" onclick="showWarmWord()">Поддержи меня 💙</button>
  </div>
</section>

<section>
  <h2>❓ Вопрос дня</h2>
  <div class="card" style="text-align:center">
    <p class="question-of-day" id="dailyQ"></p>
    <p style="color:#aaa">Ответь в чате — так мы узнаём друг друга ближе 💙</p>
  </div>
</section>

<section>
  <h2>🎡 Колесо тем</h2>
  <div class="card" style="text-align:center">
    <p style="margin-bottom:10px">Не знаешь, о чём поговорить в чате? Крути колесо!</p>
    <div class="wheel-result" id="wheelResult">…</div>
    <button class="btn btn-tg" onclick="spinWheel()">Крутить колесо 🎡</button>
  </div>
</section>

<section>
  <h2>👥 Команда фонда</h2>
  <h3 style="margin-bottom:12px">👑 Админы</h3>
  <div id="adminsList"></div>
  <h3 style="margin:20px 0 12px">🤝 Помощники</h3>
  <div id="helpersList"></div>
</section>

<section>
  <h2>🏆 Достижения</h2>
  <div id="achievements"></div>
</section>

<section>
  <h2>🏅 Твой путь в фонде</h2>
  <div class="card" style="text-align:center">
    <p>Твой уровень: <b id="levelName" style="color:#fbbf24"></b></p>
    <div class="level-bar"><div class="level-fill" id="levelFill"></div></div>
    <p id="levelVisits" style="color:#aaa; margin-top:8px"></p>
    <p style="margin-top:10px; color:#aaa">Гость → Друг → Часть семьи фонда. Приходи почаще — уровень растёт! 🌱</p>
  </div>
</section>

<section>
  <h2>📸 Галерея</h2>
  <p style="margin-bottom:15px; color:#aaa">Наши фото и моменты. Публикуем только с согласия тех, кто на фото. Нажми на фото, чтобы рассмотреть ✨</p>
  <div class="gallery-grid" id="gallery"></div>
  <p id="galleryEmpty" class="empty-msg" style="margin-top:15px">Пока тут пусто — скоро админ добавит первые фото!</p>
</section>

<section>
  <h2>🎮 Игры для сближения</h2>
  <p style="margin-bottom:15px; color:#aaa">Играем в чате каждый вечер! За активность — достижения 🏆</p>
  <div class="game-card">
    <h3>🎲 Две правды и одна ложь</h3>
    <p>Каждый пишет 3 факта о себе — два правдивых и один выдуманный. Остальные угадывают, где ложь. Лучшая загадка дня получает балл!</p>
  </div>
  <div class="game-card">
    <h3>❓ Блиц-знакомство</h3>
    <p>Каждый день админ задаёт вопрос дня: «какой запах у тебя с детства тёплый?», «что тебя смешит до слёз?». Отвечаем по цепочке, узнаём друг друга.</p>
  </div>
  <div class="game-card">
    <h3>🗺️ Общее и разное</h3>
    <p>Находим 5 вещей, которые есть у всех, и 5 отличий. Смысл игры: мы разные, но похожи 💙</p>
  </div>
  <div class="game-card">
    <h3>🏆 Олимпиада добрых дел</h3>
    <p>Неделя маленьких заданий: «сделай комплимент трём людям», «расскажи о любимой песне», «поддержи того, кому грустно». За каждое — балл. В конце недели победитель получает звание и достижение на сайте!</p>
  </div>
  <div class="game-card">
    <h3>🧠 Викторина «Знаешь ли ты наш фонд?»</h3>
    <p>Пройди прямо здесь — проверь, как хорошо ты знаешь фонд «Дети+»:</p>
    <div id="quiz"></div>
    <p id="quizResult" style="margin-top:12px; font-weight:bold; display:none"></p>
  </div>
  <div class="game-card">
    <h3>💪 Счётчик добрых дел</h3>
    <p>Общая цель: <b id="goalText"></b></p>
    <div style="background:rgba(255,255,255,.1); border-radius:10px; height:24px; margin-top:10px; overflow:hidden">
      <div id="goalBar" style="background:linear-gradient(90deg,#00d2ff,#a855f7); height:100%; width:0%; transition:.5s"></div>
    </div>
    <p style="margin-top:8px; font-size:.9em; color:#aaa">Когда дойдём до цели — общее достижение «Мы рядом» и праздник в чате!</p>
  </div>
</section>

<section>
  <h2>📅 Наши события</h2>
  <div class="card" style="text-align:center; display:none" id="countdownBox">
    <p id="countdownText" style="font-size:1.2em; font-weight:bold; color:#00d2ff"></p>
  </div>
  <div id="eventsList"></div>
</section>

<section>
  <h2>🎂 Дни рождения</h2>
  <div class="bday-banner" id="bdayBanner"></div>
  <div id="bdayList"></div>
</section>

<section>
  <h2>🎧 Наши голоса</h2>
  <p style="margin-bottom:15px; color:#aaa">Короткие тёплые аудио от участников. Запиши своё — админ добавит на сайт!</p>
  <div id="audioList"></div>
</section>

<section>
  <h2>🎬 Наши моменты</h2>
  <p style="margin-bottom:15px; color:#aaa">Видео с встреч и праздников фонда.</p>
  <div id="videoList"></div>
</section>

<section>
  <h2>🎵 Песня недели</h2>
  <div id="songBox"></div>
</section>

<section>
  <h2>⏰ Время заботы</h2>
  <p style="margin-bottom:15px; color:#aaa">Личный планировщик приёма лекарств. Данные хранятся только в твоём браузере — их никто не видит.</p>
  <div class="card">
    <h3>💊 Добавить приём</h3>
    <input id="medName" placeholder="Название (например: витамин D)" style="width:100%; padding:10px; margin:8px 0; border-radius:8px; border:none;">
    <input type="time" id="medTime" style="width:100%; max-width:200px; padding:10px; margin:8px 0; border-radius:8px; border:none;">
    <select id="medFreq" style="width:100%; max-width:250px; padding:10px; margin:8px 0; border-radius:8px; border:none;">
      <option value="daily">Каждый день</option>
      <option value="weekdays">По будням</option>
      <option value="monday">Понедельник</option>
      <option value="tuesday">Вторник</option>
      <option value="wednesday">Среда</option>
      <option value="thursday">Четверг</option>
      <option value="friday">Пятница</option>
      <option value="saturday">Суббота</option>
      <option value="sunday">Воскресенье</option>
    </select>
    <button class="btn btn-tg" onclick="addMed()">Добавить</button>
  </div>
  <div id="medsList" style="margin-top:20px;"></div>
  <div class="card" style="margin-top:20px">
    <h3>💡 Важно</h3>
    <p>Принимай лекарства по назначению врача. Если забыл приём — не удваивай дозу сам, а напиши своему лечащему врачу. Этот планировщик — просто напоминание, он не заменяет врача.</p>
  </div>
</section>

<section>
  <h2>🧭 Что делать, если…</h2>
  <p style="margin-bottom:15px; color:#aaa">Короткие подсказки на трудные моменты. Всегда можно написать админу в личку 💙</p>
  <div class="card">
    <h3>😰 Страшно идти на встречу</h3>
    <p>1. Напиши админу — встретим и познакомим заранее.<br>
    2. Приди на 10 минут — можешь уйти, когда захочешь.<br>
    3. Помни: все когда-то приходили впервые, и никто никого не оценивает.</p>
  </div>
  <div class="card">
    <h3>😔 В чате стало тревожно</h3>
    <p>1. Можно просто выйти на пару часов — это нормально.<br>
    2. Напиши помощнику или админу в личку — разберёмся вместе.<br>
    3. Если разговор задел тебя — скажи «давайте свернём тему», это право каждого.</p>
  </div>
  <div class="card">
    <h3>😶 Не хочется ни с кем говорить</h3>
    <p>1. Ты не обязана отвечать сразу — молчание никого не обижает.<br>
    2. Поставь статус «читаю, но тихо» — мы поймём.<br>
    3. Когда захочешь вернуться — мы всё равно здесь.</p>
  </div>
</section>

<section>
  <h2>💬 Отзывы</h2>
  <div id="reviewsList"></div>
  <div class="card">
    <h3>Хочешь оставить отзыв или предложить что-то добавить?</h3>
    <p>Напиши админу в личку — и твой отзыв появится на сайте 💙</p>
    <p style="margin-top:12px">
      <a class="btn btn-tg" href="https://t.me/+79117345157" target="_blank">Написать в Telegram ✈️</a>
      <a class="btn btn-wa" href="https://wa.me/79117345157" target="_blank">WhatsApp 💬</a>
    </p>
  </div>
</section>

<section>
  <h2>📋 Правила чата: как сделать его классным местом для всех</h2>

  <div class="card">
    <p>Привет, друзья! 🚀<br><br>
    Этот чат — место, где мы общаемся, поддерживаем друг друга, делимся интересными штуками и просто проводим время без негатива и хаоса. Чтобы у нас тут всегда была приятная атмосфера, есть несколько простых правил.</p>
  </div>

  <div class="card">
    <h3>1. 🐱 Уважение — наше всё</h3>
    <ul class="rules-list">
      <li>💕 Обсуждаем идеи, а не людей. Если у нас разные мнения, давайте выражать их без жёсткой критики и нападок.</li>
      <li>💕 Помогаем, а не провоцируем. Если видим, что кто-то заводится, стараемся разрядить обстановку или перевести разговор в другое русло.</li>
      <li>💕 Помним,что здесь люди разного возраста. В группе есть как 14-летние, так и ребята постарше, и каждому должно быть комфортно.</li>
    </ul>
  </div>

  <div class="card">
    <h3>2. 🆗 Без опасных тем</h3>
    <p>Политика, религия, ЛГБТ-дискуссии, радикальные взгляды — это всё лучше обсуждать в личке.</p>
  </div>

  <div class="card">
    <h3>3. ‼️ Сдерживаем мат</h3>
    <p>Мы просим воздерживаться от мата и резких выражений в чате, чтобы всем было комфортно. Если что-то вылетело случайно — просто продолжайте общение в дружелюбном тоне. Спасибо за понимание!<br><br>
    Понимаем, что иногда слово вырывается, но если после замечания это продолжается — придётся на время исключить из группы.</p>
  </div>

  <div class="card">
    <h3>4. ⚡️ Чат ≠ помойка</h3>
    <p>Новости, сплетни, жесть, слив чужих переписок — это не про нас. Алкоголь, пошлости — тоже мимо. Мы верим, что круто проводить время можно и без этого.</p>
  </div>

  <div class="card">
    <h3>5. Что делать, если ну прям очень хочется обсудить что-то горяченькое?</h3>
    <p>Напишите в личку. Если в чате видно, что тема зашла не всем, лучше свернуть обсуждение.</p>
  </div>

  <div class="card">
    <h3>⭐️ Обращение к ребятам 18+</h3>
    <p>Друзья, вы начинали здесь подростками, а теперь работаете, учитесь, строите свою жизнь. Мы видим, какие вы крутые, и знаем, что вы можете быть примером для тех, кто младше.<br><br>
    Ваш опыт, ваша поддержка реально важны для тех, кто только проходит через то, что вы уже пережили. Давайте делать чат таким, где и вам, и всем остальным будет комфортно.</p>
  </div>

  <div class="card">
    <h3>Как сделать чат живым, но не токсичным?</h3>
    <ul class="rules-list">
      <li>🔥 Делитесь мемами, но без жести</li>
      <li>💃 Рассказывайте о своих успехах и поддерживайте других</li>
      <li>⚡️ Спрашивайте совет — вам точно помогут</li>
      <li>🔥 Давайте тему дня: например, «какую музыку слушаете сегодня?» или «лучшая книга месяца»</li>
    </ul>
  </div>

  <div class="card">
    <p>Этот чат — наше общее пространство, и каждый влияет на атмосферу в нём. Пусть здесь будет место для дружбы, поддержки и интересных разговоров.<br><br>
    Если что, пишите в личку — всегда можно обсудить 💙</p>
  </div>

  <div class="card">
    <h3>UPD. 🐆 Санкции за нарушение правил</h3>
    <ul class="rules-list">
      <li>😈 3 предупреждения за нарушение</li>
      <li>😡 После третьего предупреждения участник временно исключается из чата</li>
    </ul>
    <p style="margin-top:10px">Ставим реакцию на это сообщение — это будет значить, что вы ознакомились и согласны с правилами ☺️</p>
  </div>
</section>

<section>
  <h2>🔗 Полезное</h2>
  <div class="card">
    <h3>☎️ Детский телефон доверия</h3>
    <p>Бесплатно и анонимно, круглосуточно: <a href="tel:88002000122" style="color:#00d2ff; font-weight:bold">8 800 2000 122</a>. Позвонить может любой ребёнок или подросток — просто поговорить тоже можно.</p>
  </div>
  <div class="card">
    <h3>🚨 Экстренная помощь</h3>
    <p>Единый номер экстренных служб: <a href="tel:112" style="color:#00d2ff; font-weight:bold">112</a></p>
  </div>
  <div class="card">
    <h3>🆘 Сложно прямо сейчас?</h3>
    <p>Нажми красную кнопку «Мне нужна помощь» внизу слева — там всё главное на одном экране.</p>
  </div>
</section>

<section>
  <h2>📝 Хочу вступить</h2>
  <div class="card">
    <p style="margin-bottom:10px">Заполни короткую анкету — она скопируется, и ты отправишь её админу в Telegram. После разговора админ пригласит в чат 💙</p>
    <input id="joinName" placeholder="Как тебя зовут?" style="width:100%; padding:10px; margin:8px 0; border-radius:8px; border:none;">
    <input id="joinAge" placeholder="Сколько тебе лет?" type="number" min="5" max="99" style="width:100%; max-width:200px; padding:10px; margin:8px 0; border-radius:8px; border:none;">
    <input id="joinFrom" placeholder="Откуда узнал о фонде (необязательно)" style="width:100%; padding:10px; margin:8px 0; border-radius:8px; border:none;">
    <butto0)" style="max-width:300px">
      <button class="btn-save" onclick="saveGoal()">Обновить счётчик</button>
    </div>
    <div class="card">
      <h3>Добавить фото в галерею</h3>
      <input type="file" id="photoInput" accept="image/*" multiple style="color:#000">
      <button class="btn-save" onclick="addPhotos()">Загрузить</button>
    </div>
    <div class="card">
      <h3>Добавить админа / помощника</h3>
      <input id="teamName" placeholder="Имя">
      <select id="teamRole">
        <option value="admin">Админ</option>
        <option value="helper">Помощник</option>
      </select>
      <input id="teamDesc" placeholder="Описание (кем является, чем занимается)">
      <button class="btn-save" onclick="addTeam()">Добавить</button>
    </div>
    <div class="card">
      <h3>Добавить достижение</h3>
      <input id="achName" placeholder="Название (например: Первый пост)">
      <input id="achDesc" placeholder="За что даётся">
      <button class="btn-save" onclick="addAch()">Добавить</button>
    </div>
    <div class="card">
      <h3>❓ Секретное достижение</h3>
      <input id="secretAchName" placeholder="Название (участники увидят «???»)">
      <button class="btn-save" onclick="addSecretAch()">Добавить</button>
    </div>
    <div class="card">
      <h3>Добавить отзыв</h3>
      <input id="revName" placeholder="Имя автора">
      <input id="revText" placeholder="Текст отзыва">
      <button class="btn-save" onclick="addReview()">Добавить</button>
    </div>
    <div class="card">
      <h3>🎂 Добавить день рождения</h3>
      <input id="bdayName" placeholder="Имя">
      <input type="date" id="bdayDate">
      <button class="btn-save" onclick="addBday()">Добавить</button>
    </div>
    <div class="card">
      <h3>📅 Добавить событие</h3>
      <input id="evTitle" placeholder="Название (например: встреча в парке)">
      <input type="datetime-local" id="evDate">
      <button class="btn-save" onclick="addEvent()">Добавить</button>
    </div>
    <div class="card">
      <h3>💬 Добавить тёплое слово</h3>
      <input id="warmInput" placeholder="Фраза поддержки (например: Ты справишься!)">
      <button class="btn-save" onclick="addWarm()">Добавить</button>
    </div>
    <div class="card">
      <h3>🎧 Загрузить аудио</h3>
      <input id="audioName" placeholder="Название записи">
      <input type="file" id="audioInput" accept="audio/*" style="color:#000">
      <button class="btn-save" onclick="addAudio()">Загрузить</button>
    </div>
    <div class="card">
      <h3>🎬 Добавить видео</h3>
      <input id="videoTitle" placeholder="Название видео">
      <input id="videoUrl" placeholder="Ссылка на YouTube или VK">
      <button class="btn-save" onclick="addVideo()">Добавить</button>
    </div>
    <div class="card">
      <h3>🎵 Песня недели</h3>
      <input id="songName" placeholder="Исполнитель — название песни">
      <button class="btn-save" onclick="saveSong()">Сохранить</button>
    </div>
    <div class="card">
      <h3>Управление галереей</h3>
      <p>Чтобы удалить фото — закрой панель и нажми крестик прямо на фото (крестики видны только в режиме админа).</p>
    </div>
    <button class="btn-close" onclick="logout()">Выйти</button>
  </div>
</div>

<script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-database-compat.js"></script>

<script>
// ===== НАСТРОЙКИ =====
const ADMIN_PASSWORD = "tanya2026";   // пароль панели админа

let isAdmin = false;

// ===== ЧАТ: настройка =====
// ЧТОБЫ ВКЛЮЧИТЬ ОБЩИЙ ЧАТ (все видят всех):
// 1. Зайди на console.firebase.google.com (бесплатно, нужен Google-аккаунт).
// 2. «Create a project» → назови, например, deti-plus.
// 3. В меню слева: Realtime Database → Create Database → «Start in test mode».
// 4. Шестерёнка → Project settings → блок «SDK setup and configuration» → кнопка Config.
// 5. Скопируй значения и вставь их ниже вместо слов ВСТАВЬ_СЮДА.
// Пока ключиjoin("")
    : '<p class="empty-msg">Пока никого — помощников добавит админ в своей панели.</p>';
  localStorage.setItem("admins", JSON.stringify(admins));
  localStorage.setItem("helpers", JSON.stringify(helpers));
}

// ===== Достижения =====
function renderAch() {
  document.getElementById("achievements").innerHTML = achievements.map(a =>
    '<div class="card"><span class="badge">Достижение</span><h3>' + a.name + '</h3><p>' + a.desc + '</p></div>').join("");
  localStorage.setItem("ach", JSON.stringify(achievements));
}

// ===== Отзывы =====
function renderReviews() {
  document.getElementById("reviewsList").innerHTML = reviews.map(r =>
    '<div class="card"><h3>💬 ' + r.name + '</h3><p>' + r.text + '</p></div>').join("");
  localStorage.setItem("reviews", JSON.stringify(reviews));
}

// ===== Галерея =====
function renderGallery() {
  const g = document.getElementById("gallery");
  document.getElementById("galleryEmpty").style.display = photos.length ? "none" : "block";
  g.innerHTML = photos.map((p, i) =>
    '<div class="gallery-item" onclick="openLightbox(' + i + ')">' +
       '<img src="' + p + '" alt="Фото ' + (i + 1) + '">' +
       '<button class="del-btn" onclick="event.stopPropagation(); deletePhoto(' + i + ')">✕</button>' +
     '</div>').join("");
  document.body.classList.toggle("admin-mode", isAdmin);
  localStorage.setItem("photos", JSON.stringify(photos));
}

function openLightbox(i) {
  document.getElementById("lightboxImg").src = photos[i];
  document.getElementById("lightbox").style.display = "flex";
}
function closeLightbox() { document.getElementById("lightbox").style.display = "none"; }

function compressImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1000;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function addPhotos() {
  const input = document.getElementById("photoInput");
  if (!input.files.length) return alert("Выбери хотя бы одно фото!");
  for (const file of input.files) {
    photos.push(await compressImage(file));
  }
  input.value = "";
  renderGallery();
  alert("Фото добавлены! 🎉");
}

function deletePhoto(i) {
  if (!isAdmin) return;
  if (!confirm("Удалить это фото?")) return;
  photos.splice(i, 1);
  renderGallery();
}

// ===== Настроение дня =====
let moodCounts = JSON.parse(localStorage.getItem("moodCounts") || '{"good":0,"ok":0,"sad":0}');
function setMood(m) {
  const today = new Date().toISOString().slice(0, 10);
  if (localStorage.getItem("moodDate") !== today) {
    localStorage.setItem("moodDate", today);
    localStorage.removeItem("myMoodToday");
  }
  if (localStorage.getItem("myMoodToday")) return alert("Ты уже выбрал настроение сегодня 🙂");
  moodCounts[m]++;
  localStorage.setItem("myMoodToday", m);
  localStorage.setItem("moodCounts", JSON.stringify(moodCounts));
  renderMood();
}
function renderMood() {
  const today = new Date().toISOString().slice(0, 10);
  if (localStorage.getItem("moodDate") !== today) localStorage.removeItem("myMoodToday");
  const my = localStorage.getItem("myMoodToday");
  document.querySelectorAll(".mood-btn").forEach(b => b.classList.toggle("active", b.dataset.mood === my));
  const total = moodCounts.good + moodCounts.ok + moodCounts.sad;
  document.getElementById("moodCounts").textContent = total
    ? "Голосов на этом устройстве: " + total + " · 😊 " + moodCounts.good + " · 😐 " + moodCounts.ok + " · 😔 " + moodCounts.sad
    : "Пока никто не голосовал — будешь первым!";
}

// ===== Тёплые слова =====
let warmWords = JSON.parse(localStorage.getItem("warmWords") || 'null') || [
  "Ты справишься!", "Ты не один — мы рядом.", "Ровного тебе дня 💙",
  "Ты сильнее, чем думаешь.", "Сегодня хороший день, чтобы заметить что-то доброе.",
  "Гордишься тобой!", "Ошибки — это шаги, а не провалы."
];
function showWarmWord() {
  document.getElementById("supportWord").textContent = "💬 " + warmWords[Math.floor(Math.random() * warmWords.length)];
}

// ===== Конфетти =====
function confetti() {
  const colors = ["#a855f7", "#00d2ff", "#fbbf24", "#25D366", "#ef4444"];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement("div");
    p.className = "confetti-piece";
    p.style.left = Math.random() * 100 + "vw";
    p.style.top = "-10px";
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = (2.5 + Math.random() * 2) + "s";
    p.style.animationDelay = (Math.random() * 1.5) + "s";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 5500);
  }
}

// ===== Дни рождения =====
let bdays = JSON.parse(localStorage.getItem("bdays") || '[]');
function renderBdays() {
  const now = new Date();
  let todayName = "";
  const list = bdays.map(b => {
    const parts = b.date.split("-");
    const isToday = parseInt(parts[1]) === now.getMonth() + 1 && parseInt(parts[2]) === now.getDate();
    if (isToday) todayName = b.name;
    return '<div class="card"><h3>🎂 ' + b.name + '</h3><p>' + parts.reverse().join(".") + (isToday ? " — С Днём Рождения! 🎉" : "") + '</p></div>';
  }).join("");
  document.getElementById("bdayList").innerHTML = list || '<p class="empty-msg">Дни рождения скоро появятся — их добавит админ.</p>';
  if (todayName) {
    const banner = document.getElementById("bdayBanner");
    banner.style.display = "block";
    banner.textContent = "🎉 Сегодня день рождения у " + todayName + "! Поздравьте в чате!";
    confetti();
  }
}

// ===== Календарь и обратный отсчёт =====
let events = JSON.parse(localStorage.getItem("events") || '[]');
function renderEvents() {
  const sorted = events.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
  document.getElementById("eventsList").innerHTML = sorted.length ? sorted.map(e =>
    '<div class="card"><h3>📅 ' + e.title + '</h3><p>' +
    new Date(e.date).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) +
    '</p></div>').join("") : '<p class="empty-msg">Событий пока нет — их добавит админ.</p>';
}
function updateCountdown() {
  const box = document.getElementById("countdownBox");
  const sorted = events.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
  const next = sorted.find(e => new Date(e.date) > new Date());
  if (!next) { box.style.display = "none"; return; }
  box.style.display = "block";
  let diff = Math.max(0, Math.floor((new Date(next.date) - new Date()) / 1000));
  const d = Math.floor(diff / 86400); diff %= 86400;
  const h = Math.floor(diff / 3600); diff %= 3600;
  const m = Math.floor(diff / 60);
  const s = diff % 60;
  document.getElementById("countdownText").textContent = "⏳ До «" + next.title + "» осталось " + d + " дн. " + h + " ч. " + m + " мин. " + s + " сек.";
}
setInterval(updateCountdown, 1000);

// ===== Вопрос дня =====
const dailyQuestions = [
  "Какая песня сейчас у тебя на повторе?", "Что тебя смешит до слёз?",
  "Любимый запах из детства?", "Что бы ты сделал(а), если бы был(а) невидимкой на день?",
  "Какое место тебе хочется показать друзьям?", "Твоя самая странная привычка?",
  "Что тебя успокаивает, когда тревожно?", "Какой супермен навык тебе бы пригодился?",
  "Лучшее, что случилось на этой неделе?", "О чём мечтал(а) в 10 лет?"
];
(function() {
  const start = new Date(new Date().getFullYear(), 0, 0);
  const dayNum = Math.floor((Date.now() - start) / 86400000);
  document.getElementById("dailyQ").textContent = "💭 " + dailyQuestions[dayNum % dailyQuestions.length];
})();

// ===== Колесо тем =====
const wheelTopics = [
  "Любимаяеда детства", "Самый смелый поступок", "Фильм, который пересматриваешь не раз",
  "Место, где ты счастлив(а)", "Песня, которая тебя заряжает", "Что умеешь, чем гордишься",
  "Самая смешная история из школы", "Животное, с которым тебя сравнили бы друзья",
  "Что хочешь научиться делать в этом году", "Кто поддержал тебя, когда было трудно"
];
function spinWheel() {
  const el = document.getElementById("wheelResult");
  let ticks = 0;
  const timer = setInterval(() => {
    el.textContent = "🎡 " + wheelTopics[Math.floor(Math.random() * wheelTopics.length)];
    ticks++;
    if (ticks > 20) clearInterval(timer);
  }, 100);
}

// ===== Аудио «Наши голоса» =====
let audios = JSON.parse(localStorage.getItem("audios") || '[]');
function renderAudios() {
  document.getElementById("audioList").innerHTML = audios.length ? audios.map(a =>
    '<div class="audio-item"><h3>🎧 ' + a.name + '</h3><audio controls src="' + a.data + '"></audio></div>').join("")
    : '<p class="empty-msg">Записей пока нет — запиши тёплое слово на телефон и загрузи в админке!</p>';
}
async function addAudio() {
  const f = document.getElementById("audioInput").files[0];
  const n = document.getElementById("audioName").value.trim();
  if (!f || !n) return alert("Выбери файл и напиши название!");
  if (f.size > 3 * 1024 * 1024) return alert("Файл слишком большой (максимум 3 МБ). Запиши покороче!");
  const data = await new Promise(r => { const reader = new FileReader(); reader.onload = e => r(e.target.result); reader.readAsDataURL(f); });
  audios.push({ name: n, data: data });
  localStorage.setItem("audios", JSON.stringify(audios));
  document.getElementById("audioName").value = "";
  renderAudios();
  alert("Аудио добавлено! 🎧");
}

// ===== Видео «Наши моменты» =====
let videos = JSON.parse(localStorage.getItem("videos") || '[]');
function renderVideos() {
  document.getElementById("videoList").innerHTML = videos.length ? videos.map(v => {
    const m = v.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
    const body = m
      ? '<iframe width="100%" height="220" src="https://www.youtube.com/embed/' + m[1] + '" frameborder="0" allowfullscreen style="border-radius:12px; margin-top:8px"></iframe>'
      : '<p><a href="' + v.url + '" target="_blank" style="color:#00d2ff">Смотреть видео</a></p>';
    return '<div class="card"><h3>🎬 ' + v.title + '</h3>' + body + '</div>';
  }).join("") : '<p class="empty-msg">Видео пока нет — добавьте ссылку в админке!</p>';
}
function addVideo() {
  const t = document.getElementById("videoTitle").value.trim();
  const u = document.getElementById("videoUrl").value.trim();
  if (!t || !u) return alert("Заполни название и ссылку!");
  videos.push({ title: t, url: u });
  localStorage.setItem("videos", JSON.stringify(videos));
  document.getElementById("videoTitle").value = ""; document.getElementById("videoUrl").value = "";
  renderVideos();
}

// ===== Песня недели =====
let songWeek = localStorage.getItem("songWeek") || "";
let songVotes = parseInt(localStorage.getItem("songVotes") || "0");
function renderSong() {
  const box = document.getElementById("songBox");
  if (!songWeek) { box.innerHTML = '<p class="empty-msg">Песня недели скоро появится — её выберет админ.</p>'; return; }
  const voted = localStorage.getItem("songVoted");
  box.innerHTML = '<div class="card"><h3>🎵 ' + songWeek + '</h3><p>Голосов: ' + songVotes + '</p>' +
    '<button class="btn btn-tg" onclick="voteSong()">' + (voted ? 'Голос учтён ✅' : 'Голосовать за эту песню') + '</button></div>';
}
function voteSong() {
  if (localStorage.getItem("songVoted")) return alert("Ты уже отдал голос за эту песню на этом устройстве 🙂");
  songVotes++;
  localStorage.setItem("songVotes", songVotes);
  localStorage.setItem("songVoted", "yes");
  renderSong();
  alert("Спасибо за голос! 🎵");
}

// ===== Уровни участников =====
(function() {
  let visits = parseInt(localStorage.getItem("visits") || "0") + 1;
  localStorage.setItem("visits", visits);
  const level = visits < 3 ? { n: "Гость", p: 33 } : visits < 10 ? { n: "Друг", p: 66 } : { n: "Часть семьи фонда", p: 100 };
  document.getElementById("levelName").textContent = level.n;
  document.getElementById("levelFill").style.width = level.p + "%";
  document.getElementById("levelVisits").textContent = "Визитов на сайт: " + visits;
})();

// ===== Анкета «Хочу вступить» =====
function sendJoinForm() {
  const name = document.getElementById("joinName").value.trim();
  const age = document.getElementById("joinAge").value.trim();
  const from = document.getElementById("joinFrom").value.trim();
  if (!name || !age) return alert("Заполни имя и возраст!");
  const msg = "Привет! Хочу вступить в фонд «Дети+».\nИмя: " + name + "\nВозраст: " + age + "\nОткуда узнал: " + (from || "не указано");
  if (navigator.clipboard) navigator.clipboard.writeText(msg);
  alert("Заявка скопирована! Вставь её в сообщение админу в Telegram 💙");
  window.open("https://t.me/+79117345157", "_blank");
}

// ===== Кнопка помощи =====
function openHelp() { document.getElementById("helpOverlay").style.display = "flex"; }
function closeHelp() { document.getElementById("helpOverlay").style.display = "none"; }

// ===== Время заботы (планировщик таблеток) =====
let meds = JSON.parse(localStorage.getItem("meds") || '[]');

function renderMeds() {
  const list = document.getElementById("medsList");
  const now = new Date();
  const todayDay = now.getDay();
  const dayNames = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const todayKey = dayNames[todayDay];
  const currentTimeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  list.innerHTML = meds.map((m, i) => {
    const isToday = m.freq === 'daily' || (m.freq === 'weekdays' && todayDay >= 1 && todayDay <= 5) || m.freq === todayKey;
    const isDue = isToday && m.time <= currentTimeStr;
    let status = '', cls = 'med-card-idle';
    if (m.takenToday) { status = '✅ Принято'; cls = 'med-card-ok'; }
    else if (isDue) { status = '⚠️ Пора принять'; cls = 'med-card-warn'; }
    return '<div class="card ' + cls + '">' +
      '<h3>' + m.name + '</h3>' +
      '<p>⏰ ' + m.time + ' • ' + m.freqLabel + '</p>' +
      (status ? '<p style="font-weight:bold">' + status + '</p>' : '') +
      '<button class="btn btn-wa" onclick="toggleTaken(' + i + ')">' + (m.takenToday ? 'Отменить отметку' : 'Я принял') + '</button>' +
      '<button class="btn btn-warn" onclick="deleteMed(' + i + ')">Удалить</button>' +
    '</div>';
  }).join("") || '<p class="empty-msg">Пока нет расписаний. Добавь первый приём!</p>';
}

function addMed() {
  const name = document.getElementById('medName').value.trim();
  const time = document.getElementById('medTime').value;
  const freq = document.getElementById('medFreq').value;
  if (!name || !time) return alert('Заполни название и время!');
  const labelMap = {
    'daily': 'каждый день', 'weekdays': 'по будням',
    'monday': 'понедельник', 'tuesday': 'вторник', 'wednesday': 'среда',
    'thursday': 'четверг', 'friday': 'пятница', 'saturday': 'суббота', 'sunday': 'воскресенье'
  };
  meds.push({ name, time, freq, freqLabel: labelMap[freq] || freq, takenToday: false, takenDate: "" });
  localStorage.setItem("meds", JSON.stringify(meds));
  document.getElementById('medName').value = '';
  renderMeds();
}

function toggleTaken(i) {
  const todayStr = new Date().toISOString().slice(0, 10);
  if (!meds[i].takenToday) {
    meds[i].takenToday = true;
    meds[i].takenDate = todayStr;
    alert("Молодец, что заботишься о себе! 💙");
  } else {
    meds[i].takenToday = false;
    meds[i].takenDate = "";
  }
  localStorage.setItem("meds", JSON.stringify(meds));
  renderMeds();
}

function deleteMed(i) {
  if (!confirm('Удалить это напоминание?')) return;
  meds.splice(i, 1);
  localStorage.setItem("meds", JSON.stringify(meds));
  renderMeds();
}

// Сброс отметок «принято» при новом дне
(function dailyReset() {
  const todayStr = new Date().ring().slice(0, 10);
  let changed = false;
  meds.forEach(m => { if (m.takenDate !== todayStr && m.takenToday) { m.takenToday = false; changed = true; } });
  if (changed) localStorage.setItem("meds", JSON.stringify(meds));
})();

setInterval(renderMeds, 60000);

// ===== ЧАТ =====
let chatName = localStorage.getItem("chatName") || "";
let localChat = JSON.parse(localStorage.getItem("localChat") || "[]");
let chatRef = null;

function escText(t) {
  const d = document.createElement("div");
  d.textContent = t;
  return d.innerHTML;
}

function renderChat(msgs) {
  const box = document.getElementById("chatMessages");
  box.innerHTML = msgs.map(m =>
    '<div class="chat-msg' + (m.name === chatName ? ' own' : '') + '">' +
      '<span class="chat-name">' + escText(m.name) + '</span>' +
      '<span class="chat-time">' + escText(m.time) + '</span>' +
      '<div>' + escText(m.text) + '</div>' +
    '</div>').join("");
  box.scrollTop = box.scrollHeight;
}

function initChat() {
  document.getElementById("chatNameRow").style.display = chatName ? "none" : "flex";
  const configReady = firebaseConfig.apiKey !== "ВСТАВЬ_СЮДА";
  if (configReady && typeof firebase !== "undefined") {
    try {
      firebase.initializeApp(firebaseConfig);
      chatRef = firebase.database().ref("chat");
      chatRef.limitToLast(50).on("value", snap => {
        const arr = [];
        snap.forEach(c => arr.push(c.val()));
        renderChat(arr);
      });
      return; // общий чат подключён
    } catch (e) { console.log("Firebase не подключился", e); }
  }
  document.getElementById("chatModeNote").style.display = "block";
  renderChat(localChat);
}

function saveChatName() {
  const n = document.getElementById("chatNameInput").value.trim();
  if (!n) return alert("Введи имя, чтобы вас знали в чате!");
  chatName = n;
  localStorage.setItem("chatName", n);
  document.getElementById("chatNameRow").style.display = "none";
}

function sendChatMsg() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;
  if (!chatName) {
    document.getElementById("chatNameRow").style.display = "flex";
    document.getElementById("chatNameInput").focus();
    return alert("Сначала введи имя!");
  }
  const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  if (chatRef) {
    chatRef.push({ name: chatName, text: text, time: time });
  } else {
    localChat.push({ name: chatName, text: text, time: time });
    if (localChat.length > 50) localChat = localChat.slice(-50);
    localStorage.setItem("localChat", JSON.stringify(localChat));
    renderChat(localChat);
  }
  input.value = "";
}

function openChat() {
  document.getElementById("chatPanel").style.display = "block";
  document.getElementById("chatInput").focus();
}
function closeChat() { document.getElementById("chatPanel").style.display = "none"; }

// ===== Админка =====
function openAdmin() { document.getElementById("adminPanel").style.display = "block"; }
function closeAdmin() { document.getElementById("adminPanel").style.display = "none"; }
function login() {
  if (document.getElementById("pass").value === ADMIN_PASSWORD) {
    isAdmin = true;
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("adminContent").style.display = "block";
    document.getElementById("noteInput").value = adminNote;
    renderGallery();
  } else alert("Неверный пароль!");
}
function logout() {
  isAdmin = false;
  document.getElementById("loginForm").style.display = "block";
  document.getElementById("adminContent").style.display = "none";
  closeAdmin();
  renderGallery();
}
function saveNote() {
  adminNote = document.getElementById("noteInput").value.trim();
  if (!adminNote) return alert("Введи текст заметки");
  localStorage.setItem("adminNote", adminNote);
  document.getElementById("adminNote").textContent = adminNote;
  alert("Заметка обновлена! 📢");
}
function saveGoal() {
  const d = parseInt(document.getElementById("goalDone").value);
  const t = parseInt(document.getElementById("goalTotal").value);
  if (isNaN(d) || isNaN(t) || t < 1) return alert("Введи корректные числа");
  goalDone = d; goalTotal = t;
  localStorage.setItem("goalDone", d);
  localStorage.setItem("goalTotal", t);
  renderGoal();
  alert("Счётчик обновлён! 💪");
}
function addTeam() {
  const n = document.getElementById("teamName").value.trim();
  const d = document.getElementById("teamDesc").value.trim();
  const role = document.getElementById("teamRole").value;
  if (!n) return alert("Введи имя");
  const person = { name: n, desc: d };
  if (role === "admin") admins.push(person); else helpers.push(person);
  document.getElementById("teamName").value = ""; document.getElementById("teamDesc").value = "";
  renderTeam();
}
function addAch() {
  const n = document.getElementById("achName").value.trim();
  const d = document.getElementById("achDesc").value.trim();
  if (!n) return alert("Введи название");
  achievements.push({ name: n, desc: d });
  document.getElementById("achName").value = ""; document.getElementById("achDesc").value = "";
  renderAch();
}
function addSecretAch() {
  const n = document.getElementById("secretAchName").value.trim();
  if (!n) return alert("Введи название");
  achievements.push({ name: "❓ " + n, desc: "Секретное достижение. Получи его — и узнаешь, за что!" });
  document.getElementById("secretAchName").value = "";
  renderAch();
}
function addReview() {
  const n = document.getElementById("revName").value.trim();
  const t = document.getElementById("revText").value.trim();
  if (!n || !t) return alert("Заполни имя и текст отзыва");
  reviews.push({ name: n, text: t });
  document.getElementById("revName").value = ""; document.getElementById("revText").value = "";
  renderReviews();
}
function addBday() {
  const n = document.getElementById("bdayName").value.trim();
  const d = document.getElementById("bdayDate").value;
  if (!n || !d) return alert("Заполни имя и дату!");
  bdays.push({ name: n, date: d });
  localStorage.setItem("bdays", JSON.stringify(bdays));
  document.getElementById("bdayName").value = "";
  renderBdays();
}
function addEvent() {
  const t = document.getElementById("evTitle").value.trim();
  const d = document.getElementById("evDate").value;
  if (!t || !d) return alert("Заполни название и дату!");
  events.push({ title: t, date: d });
  localStorage.setItem("events", JSON.stringify(events));
  document.getElementById("evTitle").value = "";
  renderEvents(); updateCountdown();
}
function addWarm() {
  const w = document.getElementById("warmInput").value.trim();
  if (!w) return alert("Введи фразу!");
  warmWords.push(w);
  localStorage.setItem("warmWords", JSON.stringify(warmWords));
  document.getElementById("warmInput").value = "";
  alert("Тёплое слово добавлено! 💙");
}
function saveSong() {
  const s = document.getElementById("songName").value.trim();
  if (!s) return alert("Введи песню!");
  songWeek = s; songVotes = 0;
  localStorage.removeItem("songVoted");
  localStorage.setItem("songWeek", s);
  localStorage.setItem("songVotes", "0");
  renderSong();
}

// ===== Запуск =====
renderGoal();
renderQuiz();
renderTeam();
renderAch();
renderReviews();
renderGallery();
renderMood();
renderBdays();
renderEvents();
updateCountdown();
renderAudios();
renderVideos();
renderSong();
renderMeds();
initChat();
</script>
</body>
</html>
