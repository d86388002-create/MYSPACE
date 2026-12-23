# MYSPACE

Сайт клуба: чат, истории, личные сообщения, стена, фото, игры, розыгрыши.
Страница без сборки: `index.html`, `css/app.css`, `js/*.js`. Публикует GitHub Pages из ветки `main`: https://d86388002-create.github.io/MYSPACE/

## Запуск и проверки

Нужен Node 22.18 или новее.

```
npm ci
npm start        # http://localhost:8080
npm run check    # линтер, тесты сайта, серверных функций и правил базы
```

Отдельно: `npm run lint`, `npm test`, `npm run test:functions`, `npm run test:rules`. На GitHub то же самое запускает `.github/workflows/check.yml`.

## Что где лежит

| Путь | Что это |
|---|---|
| `js/config.js` | тексты, список команды, вопросы, настройки |
| `js/core.js` | вход, навигация, запись в облако, XP, профили, розыгрыш |
| `js/chat.js` | чат, истории, личные сообщения, уведомления |
| `js/letters.js`, `admin.js`, `shop.js`, `news.js`, `planet.js`, `xmas.js` | разделы |
| `supabase/functions/tg-auth` | вход через Telegram, выдаёт токен Firebase |
| `supabase/functions/club` | пуши, итог розыгрыша, ссылка на загрузку файла |
| `supabase/functions/news` | новости |
| `supabase/migrations` | таблицы, роли админов, права на хранилище |
| `firestore.rules`, `firestore.indexes.json` | кто что читает и пишет, индекс личных сообщений |
| `worker/` | пересылка писем в Telegram, пока не подключена |

Скрипты `js/*.js` — обычные, с общими именами. Порядок подключения в `index.html` менять нельзя.

## Как устроен вход

1. Человек подтверждает себя в Telegram: кнопкой, в Mini App или кодом для бота.
2. `tg-auth` проверяет подпись и выдаёт токен Firebase: `uid = tg_<id>`, ник и роль.
3. Правила Firestore верят только токену. Ник в браузере прав не даёт.

## Как добавить админа

В Supabase откройте SQL Editor (ник без @, строчными буквами):

```sql
insert into public.club_admins (nick, role, name) values ('nickname', 'admin', 'Имя');
```

Потом человек выходит и входит заново. При первом входе ник привязывается к его Telegram ID. Права действуют 30 дней после входа.
Чтобы снять права: `delete from public.club_admins where nick = 'nickname';`. Уже выданный вход сохраняет роль до выхода, но не дольше 30 дней.

Список `adminNicks` в `js/config.js` рисует корону 👑 и прав не даёт.

## Секреты

Хранятся в Supabase → Edge Functions → Secrets. В репозиторий их класть нельзя.

| Имя | Зачем |
|---|---|
| `BOT_TOKEN` | токен бота Telegram |
| `FIREBASE_SERVICE_ACCOUNT` | JSON-ключ сервисного аккаунта Firebase целиком |
| `PUSH_WORKER_URL` | необязательно: адрес Worker для пушей |
| `SITE_URL` | необязательно: адрес сайта для ссылок в пушах |

## Публикация

Порядок важен: если включить строгие правила раньше нового входа, чат и письма перестанут работать.

1. Миграция `20261223084959_club_admins.sql`.
2. Функции: `npx supabase functions deploy tg-auth club news`. Проверка: `…/functions/v1/tg-auth?action=ping` отвечает `"firebase":true`.
3. Сайт: слить ветку в `main`.
4. Войти на сайте и написать в чат.
5. Правила и индекс: `npx firebase-tools deploy --only firestore`. Или вставить `firestore.rules` в консоли Firebase → Firestore → Rules.
6. Миграция `20261223130000_close_anon_upload.sql`.

Откат правил: консоль Firebase → Firestore → Rules → история версий.

## Что хранится только на устройстве

Монеты MC, покупки, история кошелька и серия дней лежат в браузере. При очистке данных сайта они пропадут, и подделать их можно.
