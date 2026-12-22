// Тест: стикеры и гифки в чате
const { boot, ok, done } = require('./boot.cjs');
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { w, d, q } = await boot();
  try { w.setUser({ name: 'Тестер', username: 'tester', verified: false }); } catch (e) {}
  await sleep(400);
  const tab = [...d.querySelectorAll('#tabbar button')].find(b => b.dataset.t === 'chat');
  if (tab) tab.click();
  await sleep(300);

  const sb = d.querySelector('#chtStkBtn');
  ok('кнопка 🎀 есть', !!sb);
  sb.click();
  await sleep(150);
  const stk = d.querySelector('#chtStk');
  ok('панель стикеров открылась', !!stk && !stk.classList.contains('hide'));
  const cells = stk ? stk.querySelectorAll('button').length : 0;
  ok('стикеров в панели >= 20', cells >= 20, cells);
  const gifIn = stk && stk.querySelector('.stk-gif input[type="url"]');
  ok('поле для .gif ссылки есть', !!gifIn);

  // отправляем стикер
  const first = stk && [...stk.querySelectorAll('button')].find(b => b.textContent === '🎄');
  ok('есть стикер 🎄', !!first);
  if (first) {
    first.click();
    await sleep(1600);
    const row = [...d.querySelectorAll('.cht-row.me')].find(r => r.querySelector('p.stk'));
    ok('стикер отобразился в чате', !!row, d.querySelectorAll('.cht-row.me').length);
    ok('стикер крупный (p.stk)', !!(row && row.querySelector('p.stk').textContent.includes('🎄')));
  }

  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
  const big = html.split('<script>').pop().split('</script>')[0];
  ok('sendSticker в коде', /function sendSticker/.test(big));
  ok('GIF-валидация .gif', big.includes('.gif(\\?|#|$)'));
  ok('SAFE пускает giphy/tenor', big.includes('media\\.giphy\\.com'));

  ok('живо: таббар', q('#tabbar button') === 5, q('#tabbar button'));
  done();
})().catch(e => { console.log('FAIL boot-exception |', e.message); process.exit(1); });
