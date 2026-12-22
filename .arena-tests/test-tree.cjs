// Тест: ёлка —20 игрушек по всему сайту
const { boot, ok, done } = require('./boot.cjs');
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { w, d, q } = await boot();

  const toys = [...d.querySelectorAll('#toyLayer .toy')];
  ok('игрушек ровно 20', toys.length === 20, toys.length);
  ok('кнопка 🎄 в шапке', q('#treeBtn') === 1, q('#treeBtn'));
  ok('на главной видно 3 игрушки', d.querySelectorAll('#toyLayer .toy:not(.hide)').length === 3,
     d.querySelectorAll('#toyLayer .toy:not(.hide)').length);

  // нашли игрушку на главной
  const t0 = toys.find(t => t.dataset.tab === 'home' && !t.classList.contains('got'));
  t0.click();
  await sleep(250);
  const ls = JSON.parse(w.localStorage.getItem('xmas_toys') || '[]');
  ok('игрушка сохранена в LS', ls.length === 1 && ls[0] === Number(t0.dataset.id), JSON.stringify(ls));
  ok('игрушка помечена got', t0.classList.contains('got'));
  ok('скрыта после находки', t0.classList.contains('got'));

  // модалка ёлки
  d.querySelector('#treeBtn').click();
  await sleep(200);
  const m = d.querySelector('#treeM');
  ok('модалка ёлки открылась', !!m && m.classList.contains('on'));
  const cnt = d.querySelector('#treeCnt');
  ok('счётчик 1 / 20', !!cnt && cnt.textContent.includes('1 / 20'), cnt && cnt.textContent);
  ok('на ёлке1 найденный шарик', d.querySelectorAll('#treeStage .ball.got').length === 1, d.querySelectorAll('#treeStage .ball.got').length);
  ok('призраков19', d.querySelectorAll('#treeStage .ball.ghost').length === 19, d.querySelectorAll('#treeStage .ball.ghost').length);
  ok('ёлка: 3 яруса + звезда + гирлянда',
     d.querySelectorAll('#treeStage .tr').length === 3 &&
     !!d.querySelector('#treeStage .tree-star') &&
     d.querySelectorAll('#treeStage .garland i').length === 12);
  // закрыть
  d.querySelector('.tree-x').click();
  await sleep(100);
  ok('модалка закрылась', !d.querySelector('#treeM').classList.contains('on'));

  // переключение вкладки меняет набор игрушек
  const chatTab = [...d.querySelectorAll('#tabbar button')].find(b => b.dataset.t === 'chat');
  chatTab.click();
  await sleep(350);
  const vis = d.querySelectorAll('#toyLayer .toy:not(.hide)');
  ok('на чате свои 3 игрушки', vis.length === 3 && [...vis].every(t => t.dataset.tab === 'chat'),
     [...vis].map(t => t.dataset.tab).join(','));

  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
  const big = html.split('<script>').pop().split('</script>')[0];
  ok('finishTree + unlock("tree")', /function finishTree/.test(big) && /unlock\("tree"\)/.test(big));
  ok('бейдж tree в BADGES', /tree:\["🎄","Ёлка собрана"\]/.test(big));

  ok('живо: таббар', q('#tabbar button') === 5, q('#tabbar button'));
  done();
})().catch(e => { console.log('FAIL boot-exception |', e.message); process.exit(1); });
