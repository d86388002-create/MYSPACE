/* MYSPACE — релакс-музыка без внешних файлов
 * Подключите перед </body>:
 * <script src="relax-music.js"></script>
 * Музыка запускается только после нажатия пользователя из-за правил браузеров.
 */
(function () {
  "use strict";

  const dock = document.getElementById("musicDock") || (() => {
    const el = document.createElement("div");
    el.id = "musicDock";
    el.setAttribute("aria-label", "Релакс-музыка");
    document.body.appendChild(el);
    return el;
  })();

  let toggle = document.getElementById("musicToggle");
  let volume = document.getElementById("musicVolume");
  let label = document.getElementById("musicLabel");

  if (!toggle) {
    toggle = document.createElement("button");
    toggle.id = "musicToggle";
    toggle.type = "button";
    dock.appendChild(toggle);
  }
  if (!label) {
    label = document.createElement("span");
    label.id = "musicLabel";
    dock.appendChild(label);
  }
  if (!volume) {
    volume = document.createElement("input");
    volume.id = "musicVolume";
    volume.type = "range";
    volume.min = "0";
    volume.max = "1";
    volume.step = "0.01";
    dock.appendChild(volume);
  }

  if (!document.getElementById("relaxTrackSelect")) {
    const select = document.createElement("select");
    select.id = "relaxTrackSelect";
    select.setAttribute("aria-label", "Тип расслабляющей музыки");
    select.innerHTML = [
      '<option value="ambient">Мягкий космос</option>',
      '<option value="rain">Тёплый дождь</option>',
      '<option value="night">Ночная атмосфера</option>'
    ].join("");
    dock.insertBefore(select, volume);
  }

  const select = document.getElementById("relaxTrackSelect");
  const savedVolume = localStorage.getItem("myspace_music_volume");
  if (savedVolume !== null) volume.value = savedVolume;
  else volume.value = "0.28";

  let ctx = null;
  let master = null;
  let nodes = [];
  let playing = false;

  function stopAll() {
    nodes.forEach((node) => {
      try { node.stop?.(); } catch (_) {}
      try { node.disconnect(); } catch (_) {}
    });
    nodes = [];
  }

  function tone(freq, gainValue, type = "sine") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = type;
    osc.frequency.value = freq;
    filter.type = "lowpass";
    filter.frequency.value = 900;
    gain.gain.value = gainValue;
    osc.connect(filter).connect(gain).connect(master);
    osc.start();
    nodes.push(osc, gain, filter);
  }

  function startAmbient() {
    tone(110, 0.055, "sine");
    tone(164.81, 0.035, "sine");
    tone(220, 0.018, "triangle");
  }

  function startNight() {
    tone(82.41, 0.055, "sine");
    tone(123.47, 0.032, "sine");
    tone(246.94, 0.012, "triangle");
  }

  function startRain() {
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = 1800;
    gain.gain.value = 0.12;
    source.connect(filter).connect(gain).connect(master);
    source.start();
    nodes.push(source, filter, gain);
  }

  function rebuild() {
    if (!playing) return;
    stopAll();
    if (select.value === "rain") startRain();
    else if (select.value === "night") startNight();
    else startAmbient();
  }

  async function start() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") await ctx.resume();
    master = master || ctx.createGain();
    master.gain.value = Number(volume.value) || 0;
    master.connect(ctx.destination);
    rebuild();
    playing = true;
    toggle.textContent = "Ⅱ";
    toggle.setAttribute("aria-label", "Выключить расслабляющую музыку");
    label.textContent = select.options[select.selectedIndex].text;
  }

  function stop() {
    playing = false;
    stopAll();
    toggle.textContent = "♪";
    toggle.setAttribute("aria-label", "Включить расслабляющую музыку");
  }

  toggle.addEventListener("click", () => playing ? stop() : start());
  volume.addEventListener("input", () => {
    const value = Number(volume.value) || 0;
    if (master) master.gain.setTargetAtTime(value, ctx.currentTime, 0.08);
    localStorage.setItem("myspace_music_volume", String(value));
  });
  select.addEventListener("change", () => {
    if (playing) rebuild();
    label.textContent = select.options[select.selectedIndex].text;
  });

  toggle.textContent = "♪";
  toggle.setAttribute("aria-label", "Включить расслабляющую музыку");
  label.textContent = select.options[select.selectedIndex].text;

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (playing) ctx.resume();
  });
})();
