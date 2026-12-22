// Тест: редактирование своих сообщений в чате
const { boot, ok, done } = require('./boot.cjs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { w, d, q } = await boot();

  // логинимся (иначе needLogin блокирует отправку)
  try { w.setUser({ name: 'Тестер', username: 'tester', verified: false }); } catch (e) {}
  await sleep(400);

  // открываем чат
  const tab = [...d.querySelectorAll('#tabbar button')].find(b => b.dataset.t === 'chat');
  if (tab) tab.click();
  await sleep(300);

  // отправляем сообщение
  const ci = d.querySelector('#chtIn');
  ok('chtIn есть', !!ci);
  ci.value = 'текст для правки';
  d.querySelector('#chtSend').click();
  await sleep(1600);

  const row = [...d.querySelectorAll('.cht-row.me')].find(r => (r.textContent || '').includes('текст для правки'));
  ok('сообщение отправлено и видно', !!row, d.querySelectorAll('.cht-row.me').length);
  if (row) {
    const eb = [...row.querySelectorAll('button')].find(b => b.title === 'Редактировать');
    ok('кнопка ✏️ у своего сообщения', !!eb);
    if (eb) {
      eb.click();
      const ta = row.querySelector('.edt-in');
      ok('открылось поле правки', !!ta);
      if (ta) {
        ta.value = 'текст после правки';
        const save = [...row.querySelectorAll('.edt-bar button')].find(b => b.textContent === 'Сохранить');
        ok('кнопка Сохранить есть', !!save);
        save.click();
        await sleep(700);
        const row2 = [...d.querySelectorAll('.cht-row.me')].find(r => (r.textContent || '').includes('правк'));
        const txt = row2 ? row2.textContent : '';
        ok('текст обновился', txt.includes('текст после правки'), txt.slice(0, 80));
        ok('появилось «изменено»', !!(row2 && row2.querySelector('.edti')));
      }
    }
  }
  ok('живо: таббар', q('#tabbar button') === 5, q('#tabbar button'));
  done();
})().catch(e => { console.log('FAIL boot-exception |', e.message); process.exit(1); });
