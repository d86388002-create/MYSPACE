/* Загружает настоящую страницу в jsdom вместе с js/*.js. Сеть закрыта: облака нет, сайт работает в локальном режиме. */
const fs = require('fs'), path = require('path');
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');
const ROOT = path.join(__dirname, '..'), ORIGIN = 'https://club.test/MYSPACE/';

class Disk extends ResourceLoader {
  fetch(url) {
    if (!url.startsWith(ORIGIN)) return Promise.resolve(Buffer.from(''));
    if (this.slow && url.endsWith(this.slow)) return new Promise(r => setTimeout(r, 400)).then(() => { this.slow = null; return this.fetch(url) });
    return fs.promises.readFile(path.join(ROOT, decodeURIComponent(new URL(url).pathname.replace('/MYSPACE/', ''))));
  }
}
/* opt.storage — что лежит в localStorage до загрузки, opt.hash — адрес раздела, opt.fetch — ответ сети, opt.slow — скрипт, который грузится с задержкой, opt.splash — показать заставку */
async function boot(opt = {}) {
  const errors = [], vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errors.push(String(e.detail?.stack || e.stack || e)) });
  vc.on('error', (...a) => errors.push(a.map(x => x?.stack || x).join(' ')));
  const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), {
    url: ORIGIN + (opt.hash || ''), runScripts: 'dangerously', resources: Object.assign(new Disk(), { slow: opt.slow }), pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      Object.entries(opt.storage || {}).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v)));
      if (!opt.splash) w.sessionStorage.setItem('splash', '1');
      w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView = () => {};
      w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true });
      w.HTMLMediaElement.prototype.play = async () => {};
      w.HTMLMediaElement.prototype.pause = () => {};
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
      w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
      w.fetch = opt.fetch || (async () => { throw new Error('offline') });
      w.confirm = () => true; w.alert = () => {};
    }
  });
  const w = dom.window;
  await new Promise(r => w.document.readyState === 'complete' ? r() : w.addEventListener('load', r));
  /* спам-защита отбрасывает сообщения в первые 1,5 секунды жизни страницы */
  await new Promise(r => setTimeout(r, opt.wait ?? 1600));
  return { w, d: w.document, q: s => w.document.querySelectorAll(s).length, errors, close: () => w.close() };
}

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name) } else { fail++; console.log('  ✗ ' + name + (extra === undefined ? '' : ' → ' + extra)) }
}
function done() { console.log(`${pass} ok, ${fail} fail`); process.exit(fail ? 1 : 0) }
const source = () => fs.readdirSync(path.join(ROOT, 'js')).map(f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8')).join('\n');
module.exports = { boot, ok, done, source, ROOT };
