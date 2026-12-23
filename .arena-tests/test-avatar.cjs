// Тест: своя аватарка из assets (syncOwnAvatar) + photoOk пускает свой домен
const fs = require('fs');
const { boot } = require('./boot.cjs');
(async () => {
  const { d } = await boot();
  const ok = (n, c, x) => { console.log((c ? '  PASS ' : '  FAIL ') + n + (c ? '' : ' | ' + x)); c ? P++ : F++; };
  let P = 0, F = 0;
  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
  const big = require('./boot.cjs').source();

  ok('syncOwnAvatar определён', /function syncOwnAvatar/.test(big), 'нет');
  ok('путь assets/avatar-<username>', /assets\/avatar-"\+un\+"\.jpg/.test(big), 'нет');
  ok('HEAD с cache no-store', /method:"HEAD",cache:"no-store"/.test(big), 'нет');
  ok('обновляет user.photo + LS + renderHead', /user\.photo=url;LS\.s\("user",user\);renderHead\(\)/.test(big), 'нет');
  ok('публикует профиль в directory', /saveProfileDoc\(\)/.test(big) && /add\("profiles",\{uid:activityId\(\)/.test(big), 'нет');
  ok('photoOk пускает свой домен', /x\.hostname===location\.hostname/.test(big), 'нет');

  const f = __dirname + '/../assets/avatar-dilshod_228.jpg';
  ok('assets/avatar-dilshod_228.jpg существует', fs.existsSync(f), 'нет');
  ok('файл меньше 300 КБ', fs.existsSync(f) && fs.statSync(f).size < 300 * 1024, fs.existsSync(f) ? fs.statSync(f).size : 'нет');

  ok('живо: таббар', d.querySelectorAll('#tabbar button').length === 5, d.querySelectorAll('#tabbar button').length);
  console.log('TOTAL pass=' + P + ' fail=' + F);
  process.exit(F ? 1 : 0);
})().catch(e => { console.error('FAIL boot-exception |', e.message); process.exit(1); });
