/* First-open intro for Exercise Prescriptor.
   A power-on tap, the message (AI + human capability = super intelligence), the Inclusive.Si eye,
   then a power-on reveal of the Exercise Prescriptor mark signed by the MotionPlus Physio logo.
   Shown once per device; replay from About. No network, no files beyond the app's own. */
(() => {
  const KEY = 'rx-intro-seen';
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isClientView = () => /^#(home=|intake)/.test(location.hash);
  const forced = () => /[?&]intro=1\b/.test(location.search);

  const RX = `<svg class="ix-rx" viewBox="0 0 512 512" aria-hidden="true">
    <defs>
      <linearGradient id="ixr" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#F2464C"/><stop offset="1" stop-color="#C8141D"/></linearGradient>
      <linearGradient id="ixy" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#FFD54A"/><stop offset="1" stop-color="#F5A300"/></linearGradient>
    </defs>
    <path class="ix-rpath" pathLength="1" d="M100 414 V104 H206 A92 92 0 0 1 206 288 H100" fill="none" stroke="url(#ixr)" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="ix-rleg" pathLength="1" d="M196 288 L268 414" fill="none" stroke="url(#ixr)" stroke-width="58" stroke-linecap="round"/>
    <g class="ix-fig"><path d="M340 316 L450 426 M456 316 L346 426" stroke="url(#ixy)" stroke-width="50" stroke-linecap="round"/><circle cx="398" cy="260" r="30" fill="url(#ixy)"/></g>
  </svg>`;
  const EYE = `<svg class="ix-eye" viewBox="-200 -110 400 220" aria-hidden="true">
    <defs><radialGradient id="ixp" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#c3c9ff"/><stop offset="1" stop-color="#5560ff"/></radialGradient></defs>
    <g class="ix-lid"><path d="M-156 0 C-100 -52 -52 -81 0 -81 C52 -81 100 -52 156 0 C100 52 52 81 0 81 C-52 81 -100 52 -156 0Z" fill="none" stroke="#f5f6ff" stroke-width="38" stroke-linejoin="miter" stroke-miterlimit="4"/>
    <g class="ix-iris" fill="none" stroke="#f5f6ff" stroke-width="15" stroke-linecap="round"><path d="M-11.39 -42.5 A44 44 0 0 1 41.85 13.6"/><path d="M25.86 35.6 A44 44 0 0 1 -29.44 32.7"/><path d="M-43.04 9.15 A44 44 0 0 1 -32.7 -29.44"/></g>
    <circle class="ix-pupil" r="20" fill="url(#ixp)"/></g></svg>`;

  const html = `
  <div class="ix-bg" aria-hidden="true"></div>
  <div class="ix-top"><button type="button" class="ix-mute" aria-label="Sound off" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="ix-wave" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg></button><button type="button" class="ix-skip">Skip</button></div>
  <section class="ix-s ix-power" data-s="power">
    <button type="button" class="ix-pbtn" aria-label="Power on Exercise Prescriptor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/></svg></button>
    <p class="ix-hint">Tap to power on</p>
  </section>
  <div class="ix-line" aria-hidden="true"></div>
  <section class="ix-s" data-s="q"><h2 class="ix-big">Will AI replace physiotherapists?</h2></section>
  <section class="ix-s" data-s="no"><h2 class="ix-huge">No.</h2></section>
  <section class="ix-s" data-s="but"><h2 class="ix-big">But it will replace physiotherapists<br>who don’t bring it into their work.</h2></section>
  <section class="ix-s ix-eq" data-s="eq">
    <span class="ix-w ix-w1">Human capability</span>
    <span class="ix-op ix-plus">+</span>
    <span class="ix-w ix-w2">Artificial intelligence</span>
    <span class="ix-op ix-eqs">=</span>
    <span class="ix-w ix-w3">Super intelligence</span>
  </section>
  <section class="ix-s ix-isi" data-s="isi">
    <div class="ix-rings" aria-hidden="true"><i></i><i></i><i></i></div>
    ${EYE}
    <p class="ix-isiword">Inclusive<i>.</i><b>Si</b></p>
    <p class="ix-isitag">Inclusive Super Intelligence</p>
  </section>
  <section class="ix-s ix-boot" data-s="boot">
    <div class="ix-streaks" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * (360 / 14)}deg;--d:${(i % 4) * 60}ms"></i>`).join('')}</div>
    <div class="ix-flash" aria-hidden="true"></div>
    ${RX}
    <p class="ix-name"><span>Exercise</span> <b>Prescriptor</b></p>
    <p class="ix-by"><span>by</span><img src="brand/motionplus-physio.png" alt="MotionPlus Physio" width="72" height="79"></p>
    <button type="button" class="ix-go">Get started</button>
  </section>
  <section class="ix-s ix-static" data-s="static">
    <div class="ix-static-in">
      <h2>Will AI replace physiotherapists? <b>No.</b></h2>
      <p>But it will replace physiotherapists who don’t bring it into their work.</p>
      <p class="ix-eqline">Human capability <span>+</span> Artificial intelligence <span>=</span> <b>Super intelligence</b></p>
      <div class="ix-static-logos">${EYE.replace('ix-eye', 'ix-eye ix-eye-s')}<p class="ix-isiword">Inclusive<i>.</i><b>Si</b></p></div>
      ${RX.replace('ix-rx', 'ix-rx ix-rx-s')}
      <p class="ix-name"><span>Exercise</span> <b>Prescriptor</b></p>
      <p class="ix-by"><span>by</span><img src="brand/motionplus-physio.png" alt="MotionPlus Physio" width="72" height="79"></p>
      <button type="button" class="ix-go">Get started</button>
    </div>
  </section>`;

  /* --- sound: synthesised on the device, nothing downloaded --- */
  let ac = null, muted = store.get('rx-intro-mute') === '1';
  const audio = () => { if (muted) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; } };
  const tone = (f0, f1, dur, vol = 0.12, type = 'sine', delay = 0) => {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.08, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  };
  const sfx = {
    power: () => { tone(55, 220, 1.1, 0.18, 'sine'); tone(110, 440, 1.1, 0.05, 'triangle'); },
    tick: () => tone(880, 660, 0.12, 0.04, 'sine'),
    no: () => tone(196, 98, 0.5, 0.12, 'sine'),
    eq: () => { tone(523, 523, 0.5, 0.05, 'sine'); tone(659, 659, 0.5, 0.05, 'sine', 0.12); tone(784, 784, 0.9, 0.06, 'sine', 0.24); },
    isi: () => { tone(220, 330, 1.6, 0.06, 'sine'); tone(330, 495, 1.6, 0.04, 'triangle', 0.1); },
    whoosh: () => { tone(80, 1200, 0.9, 0.06, 'sawtooth'); },
    boot: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 1.4 - i * 0.1, 0.07, 'sine', i * 0.09)); tone(65, 65, 1.6, 0.16, 'sine'); }
  };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

  let root = null, timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const show = s => { root.querySelectorAll('.ix-s').forEach(el => el.classList.toggle('on', el.dataset.s === s)); };

  function close() {
    timers.forEach(clearTimeout); timers = [];
    store.set(KEY, new Date().toISOString().slice(0, 10));
    if (!root) return;
    root.classList.add('ix-out');
    document.documentElement.classList.remove('ix-lock');
    const r = root; root = null;
    setTimeout(() => r.remove(), 650);
    try { ac && ac.close(); } catch {} ac = null;
  }

  function run() {
    root.classList.add('ix-running'); buzz(30); sfx.power();
    show('');
    root.querySelector('.ix-line').classList.add('on');
    at(1300, () => { show('q'); sfx.tick(); });
    at(4300, () => { show('no'); sfx.no(); buzz(20); });
    at(6300, () => { show('but'); sfx.tick(); });
    at(10300, () => { show('eq'); });
    at(10500, () => sfx.tick());
    at(11300, () => sfx.tick());
    at(12500, () => { sfx.eq(); buzz([10, 40, 10]); });
    at(15700, () => { show('isi'); sfx.isi(); });
    at(19900, () => { show('boot'); sfx.whoosh(); });
    at(20900, () => { sfx.boot(); buzz(40); });
  }

  function open() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'ix'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Welcome to Exercise Prescriptor');
    root.innerHTML = html;
    document.body.appendChild(root);
    document.documentElement.classList.add('ix-lock');
    const mute = root.querySelector('.ix-mute');
    const paintMute = () => { mute.setAttribute('aria-pressed', String(muted)); mute.setAttribute('aria-label', muted ? 'Sound on' : 'Sound off'); mute.classList.toggle('off', muted); };
    paintMute();
    mute.addEventListener('click', () => { muted = !muted; store.set('rx-intro-mute', muted ? '1' : '0'); paintMute(); });
    root.querySelector('.ix-skip').addEventListener('click', close);
    root.querySelectorAll('.ix-go').forEach(b => b.addEventListener('click', close));
    root.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    if (reduce()) { show('static'); root.querySelector('.ix-static .ix-go').focus(); return; }
    show('power');
    const pb = root.querySelector('.ix-pbtn');
    pb.addEventListener('click', run, { once: true });
    setTimeout(() => pb.focus(), 50);
  }

  window.EP_INTRO = { open };
  document.addEventListener('click', e => { if (e.target.closest('[data-intro]')) { e.preventDefault(); open(); } });
  const start = () => { if (forced() || (!store.get(KEY) && !isClientView() && !navigator.webdriver)) open(); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
