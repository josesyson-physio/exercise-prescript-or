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

  /* --- score: a cinematic soundtrack synthesised on the device (nothing downloaded) ---
     sub-bass, a slow string-like pad, a brass "braam" on "No.", a riser into a major lift on
     "Super intelligence", an airy shimmer for the eye, and a final impact with a long hall tail. */
  let muted = store.get('rx-intro-mute') === '1';
  const S = { ctx: null, out: null, rev: null, t0: 0 };
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);            // MIDI note to frequency
  const N = { A1: 33, C2: 36, E2: 40, F2: 41, G2: 43, A2: 45, B2: 47, C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, B3: 59, C4: 60, D4: 62, E4: 64, G4: 67, A4: 69, B4: 71, C5: 72, E5: 76, G5: 79, C6: 84, E6: 88, G6: 91 };
  function hall(ctx, secs) {                                       // generated reverb impulse: a long, dark hall
    const len = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const x = (Math.random() * 2 - 1); lp += (x - lp) * (0.25 - 0.2 * i / len); d[i] = lp * Math.pow(1 - i / len, 2.6); } }
    const cv = ctx.createConvolver(); cv.buffer = buf; return cv;
  }
  function audioInit() {
    if (S.ctx) return S.ctx;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.01; comp.release.value = 0.4;
      const master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
      const rev = hall(ctx, 5.5), wet = ctx.createGain(); wet.gain.value = 0.55;
      rev.connect(wet).connect(comp); comp.connect(master).connect(ctx.destination);
      S.ctx = ctx; S.bus = comp; S.out = master; S.rev = rev; S.t0 = ctx.currentTime + 0.05;
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch { return null; }
  }
  const T = sec => S.t0 + sec;
  function env(g, t, a, hold, r, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + r); }
  function send(node, dry = 1, wet = 0.6) { const d = S.ctx.createGain(), w = S.ctx.createGain(); d.gain.value = dry; w.gain.value = wet; node.connect(d).connect(S.bus); node.connect(w).connect(S.rev); }
  // a warm ensemble pad: each note is three detuned saws through a slowly opening low-pass filter
  function pad(notes, at, { a = 2, hold = 2, r = 3, peak = 0.05, f0 = 300, f1 = 1400, wet = 0.8, type = 'sawtooth' } = {}) {
    const ctx = S.ctx, t = T(at), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 0.7; lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(f1, t + a + hold * 0.6); lp.frequency.exponentialRampToValueAtTime(Math.max(120, f0 * 0.6), t + a + hold + r);
    env(g, t, a, hold, r, peak); lp.connect(g); send(g, 0.7, wet);
    notes.forEach((n, i) => [-9, 0, 9].forEach(c => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz(n); o.detune.value = c + (i % 2 ? 3 : -3); const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (p) { p.pan.value = c / 14; o.connect(p).connect(lp); } else o.connect(lp); o.start(t); o.stop(t + a + hold + r + 0.1); }));
  }
  // sub-bass boom: a sine that drops in pitch, felt more than heard
  function sub(at, f0 = 70, f1 = 32, dur = 2.6, peak = 0.55) {
    const ctx = S.ctx, t = T(at), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); send(g, 1, 0.15); o.start(t); o.stop(t + dur + 0.1);
    // an octave above so phone speakers, which can't play deep bass, still feel the hit
    const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'triangle';
    o2.frequency.setValueAtTime(f0 * 2, t); o2.frequency.exponentialRampToValueAtTime(f1 * 2, t + dur * 0.7);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(peak * 0.28, t + 0.02); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.8);
    o2.connect(g2); send(g2, 1, 0.3); o2.start(t); o2.stop(t + dur + 0.1);
  }
  // the "braam": low brass cluster, filter blooms open then closes, slightly driven
  function braam(notes, at, dur = 3.4, peak = 0.11) {
    const ctx = S.ctx, t = T(at), lp = ctx.createBiquadFilter(), g = ctx.createGain(), sh = ctx.createWaveShaper();
    const curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(2.2 * x); } sh.curve = curve;
    lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(140, t); lp.frequency.exponentialRampToValueAtTime(1500, t + 0.35); lp.frequency.exponentialRampToValueAtTime(220, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.12); g.gain.setValueAtTime(peak, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    sh.connect(lp).connect(g); send(g, 0.9, 0.7);
    notes.forEach(n => [-14, -5, 5, 14].forEach(c => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = c; o.connect(sh); o.start(t); o.stop(t + dur + 0.1); }));
  }
  // filtered noise: risers (filter sweeps up, volume swells) and air
  function noise(at, dur, { f0 = 200, f1 = 9000, peak = 0.05, type = 'bandpass', q = 1.2, swell = true, wet = 0.7 } = {}) {
    const ctx = S.ctx, t = T(at), len = Math.floor(ctx.sampleRate * (dur + 0.2)), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = buf; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    if (swell) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.97); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08); }
    else { g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
    src.connect(f).connect(g); send(g, 0.8, wet); src.start(t); src.stop(t + dur + 0.2);
  }
  // glassy shimmer: pure high sines with a slow tremolo, mostly reverb
  function shimmer(notes, at, dur = 4, peak = 0.018, spread = 0.12) {
    const ctx = S.ctx;
    notes.forEach((n, i) => { const t = T(at + i * spread), o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sine'; o.frequency.value = hz(n); lfo.frequency.value = 4 + i * 0.7; lg.gain.value = peak * 0.35; lfo.connect(lg).connect(g.gain);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); send(g, 0.35, 1); o.start(t); lfo.start(t); o.stop(t + dur + 0.1); lfo.stop(t + dur + 0.1); });
  }
  // a single soft heartbeat-like pulse under the text
  function pulse(at, n = 1, gap = 0.9) { for (let i = 0; i < n; i++) { sub(at + i * gap, 58, 40, 0.5, 0.22); sub(at + i * gap + 0.22, 52, 38, 0.45, 0.14); } }

  function score() {
    if (!audioInit()) return;
    S.t0 = S.ctx.currentTime + 0.03;
    // 0s power on: the room wakes — sub drop, a breath of air, a low drone starts
    sub(0, 90, 30, 3.2, 0.6); noise(0, 1.2, { f0: 300, f1: 3000, peak: 0.03 });
    pad([N.A1, N.E2, N.A2], 0.2, { a: 3, hold: 8, r: 4, peak: 0.045, f0: 110, f1: 560, wet: 0.5 });
    // 1.3s the question: A minor, hushed
    pad([N.A2, N.C3, N.E3], 1.3, { a: 2.2, hold: 1.2, r: 1.2, peak: 0.042, f0: 260, f1: 900 });
    shimmer([N.E5], 2.2, 2.4, 0.008);
    // 4.3s "No.": the braam
    noise(3.4, 0.9, { f0: 400, f1: 6000, peak: 0.035 });
    braam([N.A1, N.E2, N.A2, N.C3], 4.3, 3.6, 0.12); sub(4.3, 80, 30, 3, 0.6);
    // 6.3s "But…": F major warmth with a heartbeat underneath — tension, not threat
    pad([N.F2, N.C3, N.F3, N.A3], 6.4, { a: 1.8, hold: 2.2, r: 1.6, peak: 0.034, f0: 240, f1: 1200 });
    pulse(7.2, 3, 0.95);
    // 10.3s the equation: builds step by step, a riser, then the lift on "Super intelligence"
    pad([N.C3, N.G3, N.C4], 10.4, { a: 1, hold: 1.2, r: 1, peak: 0.028, f0: 400, f1: 1500 });
    pad([N.G2, N.D3, N.G3, N.B3], 11.3, { a: 0.9, hold: 1, r: 0.8, peak: 0.03, f0: 450, f1: 1800 });
    noise(10.6, 1.9, { f0: 200, f1: 9000, peak: 0.05, q: 0.9 });
    pad([N.C2, N.C3, N.E3, N.G3, N.C4, N.E4], 12.5, { a: 0.25, hold: 1.8, r: 2.4, peak: 0.05, f0: 700, f1: 3200, wet: 1 });
    sub(12.5, 66, 33, 2.4, 0.5);
    shimmer([N.C5, N.E5, N.G5, N.C6], 12.55, 3.4, 0.016, 0.09);
    // 15.7s Inclusive.Si: the eye opens — airy, wide, a little holy
    pad([N.A2, N.E3, N.A3, N.C4, N.E4], 15.7, { a: 1.4, hold: 2, r: 2, peak: 0.026, f0: 600, f1: 2200, type: 'triangle', wet: 1 });
    noise(15.7, 3.8, { f0: 2500, f1: 7000, peak: 0.01, type: 'bandpass', q: 0.6, swell: false, wet: 1 });
    shimmer([N.E5, N.A4, N.C5, N.E6], 16.2, 3.4, 0.012, 0.5);
    // 19.9s power-on: reverse riser into the impact, then a bright C major with a long hall tail
    noise(19.9, 1.0, { f0: 600, f1: 12000, peak: 0.08, type: 'highpass', q: 0.5 });
    pad([N.G2, N.D3, N.G3], 19.9, { a: 0.9, hold: 0.1, r: 0.3, peak: 0.03, f0: 300, f1: 2400 });
    sub(20.9, 95, 28, 4, 0.75); braam([N.C2, N.G2, N.C3, N.E3], 20.9, 4.2, 0.1);
    pad([N.C3, N.G3, N.C4, N.E4, N.G4], 21.0, { a: 0.6, hold: 2.6, r: 4.5, peak: 0.045, f0: 900, f1: 4000, wet: 1 });
    shimmer([N.C5, N.G5, N.E6, N.G6], 21.2, 5, 0.014, 0.16);
    noise(20.9, 2.2, { f0: 8000, f1: 2500, peak: 0.03, type: 'bandpass', q: 0.7, swell: false, wet: 1 });
  }
  const setMuted = m => { muted = m; if (S.out && S.ctx) S.out.gain.setTargetAtTime(m ? 0 : 0.9, S.ctx.currentTime, 0.08); };
  const audioStop = () => { const s = S.ctx; if (!s) return; try { S.out.gain.setTargetAtTime(0, s.currentTime, 0.25); setTimeout(() => s.close(), 1400); } catch {} S.ctx = null; };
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
    audioStop();
  }

  function run() {
    root.classList.add('ix-running'); buzz(30); score();
    show('');
    root.querySelector('.ix-line').classList.add('on');
    at(1300, () => { show('q'); });
    at(4300, () => { show('no'); buzz(20); });
    at(6300, () => { show('but'); });
    at(10300, () => { show('eq'); });
    at(12500, () => buzz([10, 40, 10]));
    at(15700, () => { show('isi'); });
    at(19900, () => { show('boot'); });
    at(20900, () => buzz(60));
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
    mute.addEventListener('click', () => { setMuted(!muted); store.set('rx-intro-mute', muted ? '1' : '0'); paintMute(); });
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
