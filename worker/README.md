# Письма в Telegram

`letter.js` — Cloudflare Worker: принимает `POST /letter` и пересылает письмо владельцу в Telegram. Сейчас не подключён, письма и жалобы ждут в админ-панели.

Чтобы включить:

1. Cloudflare → Workers → Create, вставьте содержимое `letter.js`.
2. Settings → Variables:
   - `BOT_TOKEN` (секрет) — токен бота;
   - `OWNER_CHAT_ID` (секрет) — ваш chat id, бот должен быть запущен;
   - `ALLOWED_ORIGIN` — `https://d86388002-create.github.io`.
3. Создайте KV и привяжите под именем `LETTERS_KV`: это ограничение «одно письмо в минуту».
4. Впишите адрес Worker в `authUrl` в `js/config.js` и добавьте его в `connect-src` в `index.html`.
