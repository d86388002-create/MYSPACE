// Тест: @упоминания в чате (подсветка + свой ник выделен)
const { boot, ok, done } = require('./boot.cjs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { w, d, q } = await boot();
  try { w.setUser({ name: 'Тестер', username: 'tester', verified: false }); } catch (e) {}
  await sleep(400);
  const tab = [...d.querySelectorAll('#tabbar button')].find(b => b.dataset.t === 'chat');
  if (tab) tab.click();
  await sleep(300);

  const ci = d.querySelector('#chtIn');
  ci.value = '@tester привет миру';
  d.querySelector('#chtSend').click();
  await sleep(1600);

  const row = [...d.querySelectorAll('.cht-row.me')].find(r => (r.textContent || '').includes('привет миру'));
  ok('сообщение видно', !!row);
  const men = row && row.querySelector('b.men');
  ok('@ник подсвечен b.men', !!men, row ? row.textContent.slice(0, 60) : 'нет строки');
  ok('свой ник помечен .men.me', !!(men && men.classList.contains('me')));
  ok('текст рядом с упоминанием цел', !!(row && (row.textContent || '').includes('привет миру')));

  // исходники
  const fs = require('fs');
  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
  const big = html.split('<script>').pop().split('</script>')[0];
  ok('msgTextEl в коде', /function msgTextEl/.test(big));
  ok('туст «упомянул тебя»', /упомянул тебя/.test(big));
  ok('seenMentions (без спама тостами)', /seenMentions/.test(big));

  ok('живо: таббар', q('#tabbar button') === 5, q('#tabbar button'));
  done();
})().catch(e => { console.log('FAIL boot-exception |', e.message); process.exit(1); });
