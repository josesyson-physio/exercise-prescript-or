/* Exercise Prescriptor assessment report: a one-page vector PDF built without libraries.
   The report carries its own measurements (as a PDF comment) so it can be uploaded later to compare.
   Works in the browser (window.EPReport) and in Node (module.exports). */
(function (root) {
  'use strict';
  const W = 595.28, H = 841.89;
  const WID = { F1: [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,761,222,556,333,1000,556,556,333,1000,667,333,1000,761,611,761,761,222,222,333,333,350,556,1000,333,1000,500,333,944,761,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500], F2: [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,761,278,556,500,1000,556,556,333,1000,667,333,1000,761,611,761,761,278,278,500,500,350,556,1000,333,1000,556,333,944,761,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556] };
  const CP = { 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2013: 0x96, 0x2014: 0x97, 0x2022: 0x95, 0x00B7: 0xB7, 0x00B0: 0xB0, 0x2026: 0x85, 0x20AC: 0x80, 0x00D7: 0xD7 };
  const bytesOf = s => Array.from(String(s)).map(ch => { const c = ch.codePointAt(0); if (c >= 32 && c < 127) return c; if (CP[c]) return CP[c]; if (c >= 160 && c < 256) return c; if (c === 0x2192) return 0x3E; return 0x3F; });
  const textW = (s, size, font) => bytesOf(s).reduce((a, b) => a + (WID[font][b - 32] || 556), 0) * size / 1000;
  const hex = s => '<' + bytesOf(s).map(b => b.toString(16).padStart(2, '0')).join('') + '>';
  const rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' '); };
  const mix = (a, b, t) => { const p = x => [0, 2, 4].map(i => parseInt(x.replace('#', '').slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const f2 = n => (Math.round(n * 100) / 100).toString();
  const ALPHAS = [0.05, 0.1, 0.18, 0.3, 0.5, 0.75];
  const C = { ink: '#0e1b2b', muted: '#566579', red: '#d7263d', red2: '#ff5a6b', sun: '#e8b04b', sun2: '#f5d28a', night: '#0e1b2b', night2: '#14253a', line: '#e1e7ef', soft: '#f4f6f9', white: '#ffffff', green: '#137a4b' };

  function Canvas() { this.o = []; }
  const P = Canvas.prototype;
  P.raw = function (s) { this.o.push(s); return this; };
  P.fill = function (c) { return this.raw(rgb(c) + ' rg'); };
  P.stroke = function (c, w) { this.raw(rgb(c) + ' RG'); if (w) this.raw(f2(w) + ' w'); return this; };
  P.alpha = function (a) { const i = ALPHAS.reduce((bi, v, k) => Math.abs(v - a) < Math.abs(ALPHAS[bi] - a) ? k : bi, 0); return this.raw('/GS' + i + ' gs'); };
  P.save = function () { return this.raw('q'); };
  P.restore = function () { return this.raw('Q'); };
  P.rect = function (x, y, w, h, c) { return this.fill(c).raw(`${f2(x)} ${f2(H - y - h)} ${f2(w)} ${f2(h)} re f`); };
  P.rrPath = function (x, y, w, h, r) {
    const k = 0.5523 * r, X = x, Y = H - y - h;
    this.raw(`${f2(X + r)} ${f2(Y)} m ${f2(X + w - r)} ${f2(Y)} l ${f2(X + w - r + k)} ${f2(Y)} ${f2(X + w)} ${f2(Y + r - k)} ${f2(X + w)} ${f2(Y + r)} c`);
    this.raw(`${f2(X + w)} ${f2(Y + h - r)} l ${f2(X + w)} ${f2(Y + h - r + k)} ${f2(X + w - r + k)} ${f2(Y + h)} ${f2(X + w - r)} ${f2(Y + h)} c`);
    this.raw(`${f2(X + r)} ${f2(Y + h)} l ${f2(X + r - k)} ${f2(Y + h)} ${f2(X)} ${f2(Y + h - r + k)} ${f2(X)} ${f2(Y + h - r)} c`);
    this.raw(`${f2(X)} ${f2(Y + r)} l ${f2(X)} ${f2(Y + r - k)} ${f2(X + r - k)} ${f2(Y)} ${f2(X + r)} ${f2(Y)} c h`);
    return this;
  };
  P.rr = function (x, y, w, h, r, c, sc, sw) { if (c) this.fill(c); if (sc) this.stroke(sc, sw || 0.8); this.rrPath(x, y, w, h, r); return this.raw(c && sc ? 'B' : c ? 'f' : 'S'); };
  P.circlePath = function (cx, cy, r) { const k = 0.5523 * r, X = cx, Y = H - cy; return this.raw(`${f2(X + r)} ${f2(Y)} m ${f2(X + r)} ${f2(Y + k)} ${f2(X + k)} ${f2(Y + r)} ${f2(X)} ${f2(Y + r)} c ${f2(X - k)} ${f2(Y + r)} ${f2(X - r)} ${f2(Y + k)} ${f2(X - r)} ${f2(Y)} c ${f2(X - r)} ${f2(Y - k)} ${f2(X - k)} ${f2(Y - r)} ${f2(X)} ${f2(Y - r)} c ${f2(X + k)} ${f2(Y - r)} ${f2(X + r)} ${f2(Y - k)} ${f2(X + r)} ${f2(Y)} c h`); };
  P.circle = function (cx, cy, r, c, sc, sw) { if (c) this.fill(c); if (sc) this.stroke(sc, sw || 1); this.circlePath(cx, cy, r); return this.raw(c && sc ? 'B' : c ? 'f' : 'S'); };
  P.line = function (x1, y1, x2, y2, c, w, dash) { this.save().stroke(c, w); if (dash) this.raw(`[${dash.join(' ')}] 0 d`); this.raw('1 J'); this.raw(`${f2(x1)} ${f2(H - y1)} m ${f2(x2)} ${f2(H - y2)} l S`); return this.restore(); };
  P.poly = function (pts, c, w) { this.save().stroke(c, w).raw('1 J 1 j'); this.raw(pts.map((p, i) => `${f2(p[0])} ${f2(H - p[1])} ${i ? 'l' : 'm'}`).join(' ') + ' S'); return this.restore(); };
  P.arc = function (cx, cy, r, a0, a1, c, w) { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3)), pts = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return this.poly(pts, c, w); };
  P.text = function (x, y, s, size, o = {}) {
    const font = o.bold ? 'F2' : 'F1', w = textW(s, size, font) + (o.cs || 0) * Math.max(0, bytesOf(s).length - 1), X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
    this.fill(o.color || C.ink).raw(`BT /${font} ${f2(size)} Tf ${f2(o.cs || 0)} Tc ${f2(X)} ${f2(H - y)} Td ${hex(s)} Tj ET`); return w;
  };
  P.wrap = function (x, y, s, size, maxW, lh, o = {}) {
    const words = String(s).split(' '), font = o.bold ? 'F2' : 'F1'; let line = '', yy = y;
    words.forEach(wd => { const t = line ? line + ' ' + wd : wd; if (textW(t, size, font) > maxW && line) { this.text(x, yy, line, size, o); yy += lh; line = wd; } else line = t; });
    if (line) { this.text(x, yy, line, size, o); yy += lh; } return yy;
  };
  P.gradBar = function (x, y, w, h, stops, n = 60) { for (let i = 0; i < n; i++) { const t = i / (n - 1); let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++; const [t0, c0] = stops[k], [t1, c1] = stops[k + 1]; this.rect(x + w * i / n, y, w / n + 0.4, h, mix(c0, c1, Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1))))); } return this; };
  P.glow = function (cx, cy, r, c) { this.save(); [[3.2, 0.05], [2.4, 0.1], [1.7, 0.18], [1.25, 0.3]].forEach(([k, a]) => { this.alpha(a); this.circle(cx, cy, r * k, c); }); this.restore(); this.circle(cx, cy, r, c); this.circle(cx, cy, r * 0.42, C.white); return this; };
  P.body = function (d, x, y, s, fillC, strokeC) {
    const t = String(d).match(/[MCZ]|-?\d*\.?\d+/g); let out = [], i = 0;
    while (i < t.length) { const k = t[i++]; if (k === 'M') { out.push(`${f2(x + t[i] * s)} ${f2(H - (y + t[i + 1] * s))} m`); i += 2; } else if (k === 'C') { const v = t.slice(i, i + 6).map(Number); out.push(`${f2(x + v[0] * s)} ${f2(H - (y + v[1] * s))} ${f2(x + v[2] * s)} ${f2(H - (y + v[3] * s))} ${f2(x + v[4] * s)} ${f2(H - (y + v[5] * s))} c`); i += 6; } else if (k === 'Z') out.push('h'); }
    this.save().fill(fillC).stroke(strokeC, 0.8).raw(out.join(' ') + ' B').restore(); return this;
  };

  const psAvg = ps => { const r = (ps || []).filter(x => String(x[0]).trim()); return r.length ? r.reduce((a, x) => a + Number(x[1]), 0) / r.length : null; };
  function score(d) {
    const parts = [];
    (d.rom || []).forEach(r => parts.push(Math.min(1, r.deg / r.typ)));
    ['R', 'L'].forEach(s => { if (d.bal && d.bal[s] != null) parts.push(Math.min(1, d.bal[s] / 30)); });
    if (d.sts != null) parts.push(Math.min(1, d.sts / 15));
    if (d.pain != null) parts.push((10 - d.pain) / 10);
    const pa = psAvg(d.psfs); if (pa != null) parts.push(pa / 10);
    if (d.sane != null) parts.push(d.sane / 100);
    if (d.posture && d.posture.items && d.posture.items.length) parts.push(Math.max(0.4, 1 - 0.15 * (d.posture.flags || 0)));
    return parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100) : null;
  }
  const sideW = s => s === 'R' ? 'right' : 'left';
  const PAIN_W = ['no pain', 'very mild', 'mild', 'mild', 'moderate', 'moderate', 'moderate', 'severe', 'severe', 'very severe', 'worst imaginable'];
  /* weak zones: body-map coordinates (front view, viewer's left is the client's right) */
  const ZONE = { shflex: [64, 78], shabd: [64, 78], elbflex: [50, 150], hipflex: [79, 196], slr: [84, 250], kneeflex: [83, 296], ankdf: [85, 385] };
  function weakZones(d) {
    const z = [];
    (d.rom || []).forEach(r => { if (r.deg < r.typ * 0.85 && ZONE[r.mv]) { const [x, y] = ZONE[r.mv]; z.push({ x: r.side === 'R' ? x : 200 - x, y, v: r.mv === 'slr' ? 'back' : 'front', label: `${r.side === 'R' ? 'Right' : 'Left'} ${r.name.toLowerCase()}: limited (${Math.round(r.deg / r.typ * 100)}%)` }); } });
    ['R', 'L'].forEach(s => { if (d.bal && d.bal[s] != null && d.bal[s] < 10) z.push({ x: s === 'R' ? 85 : 115, y: 390, v: 'front', label: `${s === 'R' ? 'Right' : 'Left'} leg balance: ${d.bal[s]} s of 30` }); });
    (d.tape || []).forEach(r => { if (r.t === 'ktw' && r.cm < 9) z.push({ x: r.side === 'R' ? 85 : 115, y: 385, v: 'front', label: `${r.side === 'R' ? 'Right' : 'Left'} ankle bend: ${r.cm} cm knee-to-wall` }); if (r.t === 'schober' && r.cm < 5) z.push({ x: 100, y: 170, v: 'back', label: `Low back bending: ${r.cm} cm (Schober)` }); });
    if (d.sts != null && d.sts < 12) z.push({ x: 84, y: 250, v: 'front', label: `Leg strength: ${d.sts} sit-to-stands in 30 s` }, { x: 116, y: 250, v: 'front', label: '' });
    if (d.posture && (d.posture.flags || 0) > 0) z.push({ x: 100, y: 57, v: 'back', label: (d.posture.items.find(i => /ahead|higher/.test(i[1])) || ['Posture', ''])[0] + ': ' + ((d.posture.items.find(i => /ahead|higher/.test(i[1])) || [, ''])[1]) });
    return z;
  }
  function sentences(d) {
    const out = [], main = (d.spots || []).find(s => s.main);
    if (main) out.push(['red', `Your main pain is at the ${main.label.toLowerCase()}${d.pain != null ? `, ${d.pain}/10 today (${PAIN_W[d.pain]})` : ''}.`]);
    else if (d.pain != null) out.push(['red', `Your pain today is ${d.pain}/10 (${PAIN_W[d.pain]}).`]);
    const low = (d.rom || []).slice().sort((a, b) => a.deg / a.typ - b.deg / b.typ)[0];
    if (low && low.deg < low.typ * 0.9) out.push(['sun', `Your ${sideW(low.side)} ${low.name.toLowerCase()} reaches about ${Math.round(low.deg / low.typ * 100)}% of its usual range (${low.deg}° of about ${low.typ}°).`]);
    const bal = ['R', 'L'].filter(s => d.bal && d.bal[s] != null && d.bal[s] < 10)[0];
    if (bal) out.push(['sun', `Balancing on your ${sideW(bal)} leg is difficult right now: ${d.bal[bal]} seconds out of 30.`]);
    const pa = psAvg(d.psfs); if (pa != null && pa < 6) { const hard = d.psfs.filter(x => String(x[0]).trim()).sort((x, y) => x[1] - y[1])[0]; out.push(['sun', `Daily activities score ${pa.toFixed(1)} out of 10; hardest right now: ${hard[0].toLowerCase()} (${hard[1]}/10).`]); }
    if (d.sts != null && d.sts < 12) out.push(['sun', `You stood up ${d.sts} times in 30 seconds. Your legs need more strength for daily tasks.`]);
    const pf = d.posture && (d.posture.items || []).find(i => /ahead|higher/.test(i[1]));
    if (pf && out.length < 4) out.push(['sun', `${pf[0]}: ${pf[1]}.`]);
    if(d.mediaAngles?.length&&!out.length)out.push(['sun','Photo and video estimates require review by your physiotherapist.']);
    if (!out.length) out.push(['sun', 'Your measurements today are within the usual ranges.']);
    return out.slice(0, 4);
  }

  /* ---------- Biomechanics explainer: two pages per body area ---------- */
  const BIO = {
    knee: { area: 'knee', intro: 'Your knee works like a simple machine. Muscles pull, bones act as levers, the knee joint is the pivot and the kneecap works as a pulley. Seeing it this way explains why some movements hurt and why building capacity helps.',
      lever: { cls: 'Third-class lever', bar: 'Shin bone (tibia)', f: [0.04, 'Pivot: knee joint'], e: [0.2, 'up', 'Effort: quadriceps pulling via the patellar tendon'], l: [0.95, 'down', 'Load: weight of the leg and foot'], note: 'The muscle attaches close to the pivot and the load sits far away, so the quadriceps must pull with a force many times bigger than the load. This gives speed and range, but costs force.' },
      b: { type: 'pulley', title: 'The kneecap is a pulley', rope: 'Quadriceps tendon', wheel: 'Kneecap', anchor: 'Shin bone', text: 'The kneecap lifts the tendon away from the joint, giving the muscle a longer lever. The price: the tendon presses the kneecap into the thigh bone. The more the knee bends under load (stairs, squats), the higher this pressure.' },
      c: { type: 'spring', title: 'Shock absorbers', top: 'Thigh bone', bottom: 'Shin bone', label: 'Cartilage, menisci and muscles', text: 'Cartilage and the menisci spread load like washers, and the muscles act as dampers. Strong, well-timed muscles take load off the joint surfaces.' },
      why: ['Load beyond what the tissues can currently tolerate makes them sensitive, especially under the kneecap pulley.', 'If the hip lets the knee drift inwards, the tendon runs off-centre over the pulley and pressure concentrates on one side.'],
      helps: ['Build quadriceps and hip strength gradually, so the same task uses a smaller share of capacity.', 'Change load, not rest: bend the knee less under load for a while, then increase it again.', 'Keep the knee in line with the second toe during stairs and squats.'] },
    shoulder: { area: 'shoulder', intro: 'Your shoulder is the most mobile joint in the body. A shallow socket, a long arm lever and a team of muscles that must steer the ball while lifting make it powerful but sensitive to overload.',
      lever: { cls: 'Third-class lever', bar: 'Arm (humerus and forearm)', f: [0.04, 'Pivot: shoulder joint'], e: [0.22, 'up', 'Effort: deltoid'], l: [0.95, 'down', 'Load: weight of the arm and anything in the hand'], note: 'Holding the arm straight out makes the load arm long. Even a light object at arm’s length asks the shoulder muscles for a large force. Bending the elbow or holding objects close shortens the lever.' },
      b: { type: 'guy', title: 'The rotator cuff keeps the ball centred', mast: 'Upper arm (ball)', ropes: 'Rotator cuff', text: 'The deltoid pulls the ball upwards. The rotator cuff pulls it down and in, like guy-ropes on a tent. When the cuff tires, the ball rides up and pinches the space under the bony roof.' },
      c: { type: 'pulley', title: 'The biceps tendon runs in a groove', rope: 'Long head of biceps', wheel: 'Front of the ball', anchor: 'Forearm', text: 'The biceps tendon bends around the front of the ball like a rope over a pulley. Repeated overhead load increases friction and pressure in this groove.' },
      why: ['Lifting with a long lever, often or overhead, can exceed what the tendons currently tolerate.', 'A tired cuff lets the ball drift, so the tendons under the bony roof are squeezed.'],
      helps: ['Keep loads close to the body and below shoulder height while it settles.', 'Strengthen the rotator cuff and shoulder-blade muscles so the ball stays centred.', 'Raise the arm slightly forwards (in the plane of the shoulder blade), where there is more room.'] },
    neck: { area: 'neck', intro: 'Your head weighs about as much as a bowling ball and balances on top of the spine like a seesaw. The neck muscles behind it work constantly to hold it up.',
      lever: { cls: 'First-class lever (seesaw)', bar: 'Skull balanced on the spine', f: [0.5, 'Pivot: top of the neck'], e: [0.15, 'down', 'Effort: neck muscles at the back'], l: [0.86, 'down', 'Load: weight of the head'], note: 'When the head drifts forwards, its weight moves further from the pivot. The neck muscles then have to work much harder to hold it, all day long.' },
      b: { type: 'guy', title: 'Deep neck muscles are guy-ropes', mast: 'Cervical spine', ropes: 'Deep neck flexors and extensors', text: 'Small deep muscles hold each segment steady like guy-ropes around a mast. When they are weak, the larger surface muscles take over and become tight and sore.' },
      c: { type: 'chart', title: 'Head position changes the load', text: 'Each extra bit of forward head position lengthens the lever. Sustained postures load the same tissues for hours without a break.' },
      why: ['Long periods in one position keep the same tissues loaded without rest.', 'Forward head posture lengthens the lever, so the back-of-neck muscles fatigue.'],
      helps: ['Change position often: the best posture is the next one.', 'Bring screens up to eye level so the head stays over the shoulders.', 'Train the deep neck muscles so they share the work.'] },
    back: { area: 'low back', intro: 'When you bend and lift, your low back works like a crane. The joints are the pivot, the back muscles are the cable close to the pivot, and your upper body and anything you carry is the load far in front.',
      lever: { cls: 'First-class lever', bar: 'Upper body leaning forward', f: [0.18, 'Pivot: low back joint'], e: [0.05, 'down', 'Effort: back muscles'], l: [0.88, 'down', 'Load: upper body plus what you lift'], note: 'The back muscles sit only a few centimetres from the pivot while the load is far in front, so they must pull very hard. Holding objects close to the body shortens the load arm dramatically.' },
      b: { type: 'cylinder', title: 'Your core is a pressurised cylinder', label: 'Abdominal wall, diaphragm and pelvic floor', text: 'The trunk muscles wrap around the spine like a corset. Tensing them gently raises pressure inside the cylinder and shares the load with the spine.' },
      c: { type: 'pulley', title: 'The hips are the main hinge', rope: 'Hamstrings and glutes', wheel: 'Hip joint', anchor: 'Pelvis', text: 'Strong hips let you bend by hinging at the hips, so the powerful hip muscles do the lifting instead of the low back alone.' },
      why: ['Load or sudden change in activity beyond what the back currently tolerates makes it sensitive.', 'Long lever lifting (object far away) multiplies the load on the low back.'],
      helps: ['Keep moving: gentle, regular activity is better than rest.', 'Hold loads close and hinge at the hips.', 'Build strength gradually so everyday lifting uses a smaller share of capacity.'] },
    hip: { area: 'hip', intro: 'Every time you stand on one leg, for example while walking, your pelvis balances on the hip like a seesaw. The muscles on the side of the hip stop the other side from dropping.',
      lever: { cls: 'First-class lever (seesaw)', bar: 'Pelvis', f: [0.42, 'Pivot: hip joint'], e: [0.18, 'down', 'Effort: side hip muscles (gluteus medius)'], l: [0.9, 'down', 'Load: body weight'], note: 'Body weight acts far from the hip and the muscles pull close to it, so the hip muscles and joint carry several times body weight with every step.' },
      b: { type: 'pulley', title: 'The gluteal tendons wrap the hip bone', rope: 'Gluteal tendons', wheel: 'Bony point of the hip', anchor: 'Thigh bone', text: 'The tendons pass over the bony point on the side of the hip like a rope over a pulley. Crossing the legs or hanging on one hip squeezes them against the bone.' },
      c: { type: 'spring', title: 'Cartilage cushions the ball', top: 'Pelvis (socket)', bottom: 'Thigh bone (ball)', label: 'Cartilage and labrum', text: 'Cartilage and the labrum spread load around the socket. Muscles that control the pelvis reduce peak pressure on the joint.' },
      why: ['Weak side hip muscles let the pelvis drop, which increases load on the hip and the tendons.', 'Postures that pull the leg across the body compress the tendons on the side of the hip.'],
      helps: ['Avoid crossing the legs and standing hanging on one hip while it settles.', 'Strengthen the side hip muscles gradually.', 'Keep walking, adjusting distance and pace to what the hip tolerates.'] },
    ankle: { area: 'ankle and foot', intro: 'Rising onto your toes turns the foot into a lever, the Achilles tendon into a spring and the arch into a cable system. Together they let you walk, run and jump efficiently.',
      lever: { cls: 'Second-class lever', bar: 'Foot', f: [0.96, 'Pivot: ball of the foot'], e: [0.04, 'up', 'Effort: calf muscles via the Achilles tendon'], l: [0.55, 'down', 'Load: body weight through the ankle'], note: 'The load sits between the pivot and the effort, which gives the calf a mechanical advantage. Even so, the calf and Achilles carry several times body weight when walking and much more when running.' },
      b: { type: 'spring', title: 'The Achilles tendon is a spring', top: 'Calf muscles', bottom: 'Heel bone', label: 'Achilles tendon', text: 'The tendon stretches as you land and recoils as you push off, saving energy. Springs tolerate the loads they are trained for; sudden increases in running or jumping overload them.' },
      c: { type: 'pulley', title: 'The windlass: a cable round a drum', rope: 'Plantar fascia', wheel: 'Big toe joint', anchor: 'Heel', text: 'As the big toe bends back, the plantar fascia winds around the joint like a cable on a drum, lifting the arch. Overload of this cable causes heel pain.' },
      why: ['Load (running, standing, jumping) increased faster than the tendon or fascia could adapt.', 'Reduced calf strength or ankle movement makes each step load the same tissues more.'],
      helps: ['Adjust running and standing time instead of stopping completely.', 'Build calf strength gradually so the spring can take more load.', 'Supportive footwear can reduce load while it settles.'] },
    elbowhand: { area: 'elbow, wrist and hand', intro: 'Your forearm is a lever, and your hand uses tendons that run through a series of pulleys. Every grip also asks the wrist muscles to hold the wrist steady.',
      lever: { cls: 'Third-class lever', bar: 'Forearm', f: [0.04, 'Pivot: elbow joint'], e: [0.15, 'up', 'Effort: biceps and brachialis'], l: [0.95, 'down', 'Load: weight in the hand'], note: 'The muscles attach near the elbow and the load is in the hand, so a light object asks for a big muscle force. Carrying with the elbow bent and the object close helps.' },
      b: { type: 'pulley', title: 'Finger tendons run through pulleys', rope: 'Finger flexor tendons', wheel: 'Pulleys (A2, A4)', anchor: 'Finger bones', text: 'Fibrous rings hold the tendons close to the bones like the guides on a fishing rod, turning muscle pull into strong finger bending.' },
      c: { type: 'guy', title: 'Gripping needs wrist stabilisers', mast: 'Wrist', ropes: 'Wrist extensor muscles', text: 'When you grip, the wrist extensors on the back of the forearm switch on to stop the wrist bending. Repeated gripping overloads their tendon at the elbow (tennis elbow).' },
      why: ['Repeated gripping or lifting with the palm down loads the wrist extensor tendon at the elbow.', 'Loads held far from the body increase the force the forearm muscles must make.'],
      helps: ['Lift with the palm up and the elbow close to the body for a while.', 'Use a thicker handle and take breaks from repeated gripping.', 'Build forearm strength gradually.'] },
  };

  const arrowHead = (c, x1, y1, x2, y2, col, s = 7) => { const a = Math.atan2(y2 - y1, x2 - x1), p1 = [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)], p2 = [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)]; c.fill(col).raw(`${f2(x2)} ${f2(H - y2)} m ${f2(p1[0])} ${f2(H - p1[1])} l ${f2(p2[0])} ${f2(H - p2[1])} l h f`); };
  const arrow = (c, x1, y1, x2, y2, col, w = 2.6) => { c.line(x1, y1, x2, y2, col, w); arrowHead(c, x1, y1, x2, y2, col, 5 + w * 1.6); };
  function panel(c, x, y, w, h, title) {
    c.rr(x, y, w, h, 16, C.night2);
    c.save().alpha(0.1); for (let gx = x + 12; gx < x + w; gx += 16) c.line(gx, y + 6, gx, y + h - 6, '#ffffff', 0.3); for (let gy = y + 12; gy < y + h; gy += 16) c.line(x + 6, gy, x + w - 6, gy, '#ffffff', 0.3); c.restore();
    if (title) c.text(x + 16, y + 22, title, 10.5, { bold: true, color: C.white });
  }
  const tag = (c, x, y, s, col, align) => { const w = textW(s, 7.6, 'F1') + 12, X = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x; c.rr(X, y - 9.5, w, 14, 7, '#22364f'); c.text(X + 6, y, s, 7.6, { color: col || '#e6edf5' }); };
  function drawLever(c, x, y, w, L) {
    const bx0 = x + 30, bx1 = x + w - 30, by = y + 92, px = t => bx0 + (bx1 - bx0) * t;
    c.save(); c.rr(bx0, by - 5, bx1 - bx0, 10, 5, '#e6edf5'); c.restore();
    const fx = px(L.f[0]); c.fill(C.white).raw(`${f2(fx)} ${f2(H - (by + 5))} m ${f2(fx - 13)} ${f2(H - (by + 28))} l ${f2(fx + 13)} ${f2(H - (by + 28))} l h f`); c.line(fx - 22, by + 29, fx + 22, by + 29, '#6f86a3', 1.4);
    tag(c, fx, by + 44, L.f[1], C.white, 'center');
    const ex = px(L.e[0]), up = L.e[1] === 'up'; arrow(c, ex, up ? by - 6 : by - 62, ex, up ? by - 60 : by - 8, C.red2, 3.2);
    tag(c, Math.min(Math.max(ex, x + 90), x + w - 90), by - 70, L.e[2], '#ff9aa5', 'center');
    const lx = px(L.l[0]); arrow(c, lx, by + 8, lx, by + 58, C.sun, 3.2); tag(c, Math.min(lx, x + w - 20), by + 72, L.l[2], C.sun2, lx > x + w - 120 ? 'right' : 'center');
    c.text(x + w / 2, by - 12, L.bar, 7.6, { color: '#8ea2ba', align: 'center' });
    const yb = by + 92, dim = (a, b2, label, col) => { const A = Math.min(a, b2), B = Math.max(a, b2); if (B - A < 8) return; c.line(A, yb, B, yb, col, 1); c.line(A, yb - 4, A, yb + 4, col, 1); c.line(B, yb - 4, B, yb + 4, col, 1); c.text((A + B) / 2, yb + 13, label, 7.4, { color: col, align: 'center' }); };
    dim(fx, ex, 'effort arm', '#ff9aa5'); c.save().raw('1 0 0 1 0 -26 cm'); dim(fx, lx, 'load arm', C.sun2); c.restore();
  }
  function drawComp(c, x, y, w, h, B) {
    const cx = x + w / 2, cy = y + h / 2 + 4;
    if (B.type === 'pulley') {
      const r = 24, P = cx + 10, Q = cy - 6;
      c.circle(P, Q, r, '#22364f', '#e6edf5', 2); c.circle(P, Q, 5, '#e6edf5');
      c.rr(x + 18, Q - r - 9, 46, 18, 6, '#7a1f2c'); c.text(x + 41, Q - r + 3.5, 'muscle', 7, { color: '#ffd0d4', align: 'center' });
      const pts = [[x + 64, Q - r]]; for (let i = 0; i <= 12; i++) { const a = (-90 + 90 * i / 12) * Math.PI / 180; pts.push([P + r * Math.cos(a), Q + r * Math.sin(a)]); } pts.push([P + r, Q + 52]);
      c.poly(pts, C.red2, 3); c.rr(P + r - 14, Q + 52, 28, 10, 4, '#e6edf5');
      arrow(c, P - 30, Q - r - 14, P - 60, Q - r - 14, C.red2, 1.8); arrow(c, P + r + 12, Q + 20, P + r + 12, Q + 46, C.red2, 1.8);
      arrow(c, P + r + 26, Q - r - 26, P + 9, Q - 9, C.sun, 2.6);
      tag(c, x + 18, Q - r - 22, B.rope, '#ff9aa5'); tag(c, P - r - 4, Q + 4, B.wheel, C.white, 'right'); tag(c, P + r + 20, Q + 60, B.anchor, '#e6edf5'); tag(c, P + r + 28, Q - r - 30, 'pressure', C.sun2);
    } else if (B.type === 'spring') {
      c.rr(cx - 40, cy - 52, 80, 14, 5, '#e6edf5'); c.rr(cx - 40, cy + 34, 80, 14, 5, '#e6edf5');
      const pts = []; for (let i = 0; i <= 14; i++) pts.push([cx + (i === 0 || i === 14 ? 0 : (i % 2 ? -13 : 13)), cy - 38 + 72 * i / 14]); c.poly(pts, C.sun, 2.4);
      arrow(c, cx - 58, cy - 72, cx - 58, cy - 44, C.sun, 2.4); tag(c, cx - 66, cy - 76, 'load', C.sun2, 'right'); arrow(c, cx + 58, cy + 2, cx + 58, cy - 26, C.red2, 2); arrow(c, cx + 58, cy + 2, cx + 58, cy + 30, C.red2, 2); tag(c, cx + 66, cy + 34, 'squash and recoil', '#ff9aa5');
      tag(c, cx, cy - 58, B.top, '#e6edf5', 'center'); tag(c, cx, cy + 62, B.bottom, '#e6edf5', 'center'); tag(c, cx - 20, cy + 4, B.label, C.sun2, 'right');
    } else if (B.type === 'guy') {
      c.rr(cx - 5, cy - 40, 10, 84, 4, '#e6edf5'); c.circle(cx, cy - 46, 13, '#22364f', '#e6edf5', 2);
      [[-62, 44], [62, 44], [-42, 44], [42, 44]].forEach(([dx, dy], i) => { c.line(cx + (i % 2 ? 4 : -4), cy - 30, cx + dx, cy + dy, i < 2 ? C.red2 : '#f08a5d', 2); c.circle(cx + dx, cy + dy, 3, C.white); });
      c.line(cx - 80, cy + 47, cx + 80, cy + 47, '#6f86a3', 1.2);
      arrow(c, cx + 40, cy - 66, cx + 14, cy - 52, C.sun, 2); tag(c, cx + 98, cy - 72, 'pull to balance', C.sun2, 'right');
      tag(c, cx, cy + 66, B.ropes, '#ff9aa5', 'center'); tag(c, cx - 14, cy - 2, B.mast, C.white, 'right');
    } else if (B.type === 'cylinder') {
      c.rr(cx - 44, cy - 50, 88, 104, 30, '#22364f', '#e6edf5', 1.6); c.rr(cx - 5, cy - 50, 10, 104, 4, '#e6edf5');
      [-30, -6, 18, 40].forEach(dy => { c.save().stroke(C.red2, 1.6).raw(`${f2(cx - 44)} ${f2(H - (cy + dy))} m ${f2(cx - 44)} ${f2(H - (cy + dy + 9))} ${f2(cx + 44)} ${f2(H - (cy + dy + 9))} ${f2(cx + 44)} ${f2(H - (cy + dy))} c S`).restore(); });
      [[-70, 0, -48, 0], [70, 0, 48, 0], [0, -76, 0, -54], [0, 80, 0, 58]].forEach(([a, b2, c2, d2]) => arrow(c, cx + a, cy + b2, cx + c2, cy + d2, C.sun, 2.2));
      tag(c, cx, cy + 92, B.label, '#ff9aa5', 'center'); tag(c, cx + 50, cy - 60, 'spine', C.white);
    } else if (B.type === 'chart') {
      const x0 = x + 30, y0 = y + h - 30, gw = w - 60, gh = h - 70;
      c.line(x0, y0, x0 + gw, y0, '#6f86a3', 1); c.line(x0, y0, x0, y0 - gh, '#6f86a3', 1);
      const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([x0 + gw * t, y0 - gh * (0.15 + 0.8 * t * t)]); } c.poly(pts, C.sun, 2.4);
      c.text(x0 + gw, y0 + 14, 'head further forward', 7.4, { color: '#8ea2ba', align: 'right' }); c.text(x0 + 6, y0 - gh - 4, 'load on neck muscles', 7.4, { color: '#8ea2ba' });
      c.circle(x0 + gw * 0.15, y0 - gh * 0.17, 4, C.white); tag(c, x0 + gw * 0.15 + 8, y0 - gh * 0.17 - 8, 'head over shoulders', C.white);
      c.circle(x0 + gw * 0.75, y0 - gh * (0.15 + 0.8 * 0.5625), 4, C.red2); tag(c, x0 + gw * 0.75 - 6, y0 - gh * 0.6 - 10, 'forward head', '#ff9aa5', 'right');
    }
  }
  function loadChart(c, x, y, w, h) {
    const x0 = x + 34, y0 = y + h - 34, gw = w - 60, gh = h - 74;
    c.line(x0, y0, x0 + gw, y0, '#6f86a3', 1); c.line(x0, y0, x0, y0 - gh, '#6f86a3', 1);
    c.text(x0 + gw, y0 + 15, 'weeks', 7.4, { color: '#8ea2ba', align: 'right' }); c.text(x0 + 6, y0 - gh - 6, 'load', 7.4, { color: '#8ea2ba' });
    const cap = t => 0.35 + 0.45 * t, load = t => 0.3 + 0.12 * Math.sin(t * 19) + (t > 0.18 && t < 0.26 ? 0.38 : 0) + 0.32 * t;
    const N = 80, P = t => [x0 + gw * t, 0];
    for (let i = 0; i < N; i++) { const t = i / N, t2 = (i + 1) / N; if (load(t) > cap(t)) { c.save().alpha(0.3); c.rect(x0 + gw * t, y0 - gh * load(t), gw / N + 0.5, gh * (load(t) - cap(t)), C.red2); c.restore(); } }
    const cp = [], lp = []; for (let i = 0; i <= N; i++) { const t = i / N; cp.push([x0 + gw * t, y0 - gh * cap(t)]); lp.push([x0 + gw * t, y0 - gh * Math.min(1, load(t))]); }
    c.poly(cp, C.white, 2.4); c.poly(lp, C.red2, 1.8);
    tag(c, x0 + gw * 0.6, y0 - gh * cap(0.6) - 14, 'your capacity grows with training', C.white);
    tag(c, x0 + gw * 0.2, y0 - gh * 0.98, 'too much, too soon: pain', '#ff9aa5');
    tag(c, x0 + gw * 0.55, y0 - gh * 0.22, 'daily load', '#ff9aa5');
    void P;
  }
  function bioPages(d) {
    const B = BIO[d.region]; if (!B) return [];
    const p1 = new Canvas(), p2 = new Canvas();
    [p1, p2].forEach((c, i) => {
      c.rect(0, 0, W, 64, C.night); c.gradBar(0, 62, W, 3, [[0, C.red], [1, '#ff6b7a']], 40);
      c.text(36, 38, i ? 'Why it hurts, and what changes it' : `How your ${B.area} works: a mechanical view`, 15, { bold: true, color: C.white });
      c.text(W - 36, 38, `${d.ref || ''} · page ${i + 2} of ${3+Math.ceil((d.mediaAngles||[]).length/8)}`, 8.5, { color: '#b9c7d8', align: 'right' });
      c.line(36, 812, W - 36, 812, C.line, 0.8); c.text(36, 826, 'A simplified mechanical model to help you understand your body. Your physiotherapist will explain how it applies to you.', 7.2, { color: C.muted });
    });
    /* page 2 */
    let c = p1; c.wrap(36, 92, B.intro, 10.5, 523, 15, { color: C.ink });
    panel(c, 36, 130, 523, 300, '1  Levers: ' + B.lever.cls);
    drawLever(c, 36, 148, 523, B.lever);
    c.wrap(52, 404, B.lever.note, 8.8, 491, 12, { color: '#d8e2ee' });
    panel(c, 36, 446, 256, 250, '2  ' + B.b.title); drawComp(c, 36, 470, 256, 200, B.b);
    panel(c, 303, 446, 256, 250, '3  ' + B.c.title); drawComp(c, 303, 470, 256, 200, B.c);
    c.wrap(36, 716, B.b.text, 8.8, 250, 12, { color: C.ink }); c.wrap(303, 716, B.c.text, 8.8, 256, 12, { color: C.ink });
    /* page 3 */
    c = p2;
    const mine = [];
    const main = (d.spots || []).find(s => s.main); if (main) mine.push(['red', `Your main pain is at the ${main.label.toLowerCase()}${d.pain != null ? ` (${d.pain}/10 today)` : ''}.`]);
    const low = (d.rom || []).slice().sort((a, b) => a.deg / a.typ - b.deg / b.typ)[0];
    if (low && low.deg < low.typ * 0.9) mine.push(['sun', `Your ${sideW(low.side)} ${low.name.toLowerCase()} moves through ${Math.round(low.deg / low.typ * 100)}% of its usual arc: the lever is working over a shorter range.`]);
    const bal = ['R', 'L'].find(s => d.bal && d.bal[s] != null && d.bal[s] < 10); if (bal) mine.push(['sun', `Balance on the ${sideW(bal)} leg is ${d.bal[bal]} s: the stabilising muscles tire quickly, so each step loads the joint more.`]);
    if (d.sts != null && d.sts < 12) mine.push(['sun', `${d.sts} sit-to-stands in 30 s: less effort is available, so everyday loads use more of your capacity.`]);
    const pf = d.posture && (d.posture.items || []).find(i => /ahead|higher/.test(i[1])); if (pf) mine.push(['sun', `${pf[0]}: ${pf[1]}. This lengthens the lever the muscles must hold against.`]);
    c.text(36, 96, 'What your measurements show', 13, { bold: true });
    if(!mine.length&&d.mediaAngles?.length)mine.push(['sun','Check the projected angles with your physiotherapist.']);
    let yy = 118; (mine.length ? mine : [['sun', 'Your measurements today are close to the usual ranges.']]).slice(0, 4).forEach(([t, s]) => { c.circle(42, yy - 3.5, 4, t === 'red' ? C.red : C.sun); yy = c.wrap(54, yy, s, 10, 505, 13.5) + 6; });
    yy = Math.max(yy + 8, 200);
    panel(c, 36, yy, 523, 230, '4  Load and capacity'); loadChart(c, 36, yy + 26, 523, 200);
    yy += 246;
    c.text(36, yy, 'Why it hurts', 13, { bold: true }); yy += 20;
    B.why.forEach(s => { c.circle(42, yy - 3.5, 4, C.red); yy = c.wrap(54, yy, s, 10, 505, 13.5) + 6; });
    yy += 12; c.text(36, yy, 'What changes it', 13, { bold: true }); yy += 20;
    B.helps.forEach(s => { c.circle(42, yy - 3.5, 4, C.green); yy = c.wrap(54, yy, s, 10, 505, 13.5) + 6; });
    yy += 10;
    c.rr(36, yy, 523, 52, 14, '#fdf5e4', '#efd9a6', 0.8); c.text(52, yy + 21, 'Pain does not always mean damage.', 10.5, { bold: true }); c.text(52, yy + 37, 'It usually means the tissue is sensitive to its current load. Capacity can be built, step by step.', 9.2, { color: C.ink });
    yy += 66;
    const G = [['Lever', 'a rigid bar that turns about a pivot'], ['Pivot', 'the joint the bone turns around'], ['Effort', 'the pull of the muscle'], ['Load', 'the weight being moved'], ['Pulley', 'redirects a pull and creates pressure'], ['Spring', 'stores and returns energy']];
    c.rr(36, yy, 523, 72, 14, C.soft, C.line, 0.8);
    G.forEach(([k, v], i) => { const gx = 52 + (i % 3) * 170, gy = yy + 26 + Math.floor(i / 3) * 26; c.text(gx, gy, k, 9, { bold: true }); c.text(gx, gy + 11, v, 7.6, { color: C.muted }); });
    return [p1.o.join('\n'), p2.o.join('\n')];
  }

  /* Exercise Prescriptor mark: an R whose x is a person jumping (512-unit design grid) */
  function rxMark(c, x, y, size, rCol, fCol) {
    const k = size / 512, t = (X, Y) => [x + (46 + 0.82 * X) * k, y + (34 + 0.82 * Y) * k], P = (X, Y) => { const q = t(X, Y); return `${f2(q[0])} ${f2(H - q[1])}`; }, K = 50.8;
    c.save().stroke(rCol, 58 * 0.82 * k).raw('1 J 1 j');
    c.raw(`${P(100, 414)} m ${P(100, 104)} l ${P(206, 104)} l ${P(206 + K, 104)} ${P(298, 196 - K)} ${P(298, 196)} c ${P(298, 196 + K)} ${P(206 + K, 288)} ${P(206, 288)} c ${P(100, 288)} l S`);
    c.raw(`${P(196, 288)} m ${P(268, 414)} l S`).restore();
    c.save().stroke(fCol, 50 * 0.82 * k).raw('1 J');
    c.raw(`${P(340, 316)} m ${P(450, 426)} l S ${P(456, 316)} m ${P(346, 426)} l S`).restore();
    const h = t(398, 260); c.circle(h[0], h[1], 30 * 0.82 * k, fCol);
  }
  function buildReport(d) {
    const c = new Canvas(), base = d.base || null, sc = score(d), sb = base ? score(base) : null;
    /* header */
    c.rect(0, 0, W, 168, C.night);
    c.save().alpha(0.1); for (let x = 0; x < W; x += 24) c.line(x, 0, x, 168, '#ffffff', 0.4); for (let y = 12; y < 168; y += 24) c.line(0, y, W, y, '#ffffff', 0.4); c.restore();
    c.save().raw(`0 ${f2(H - 168)} ${f2(W)} 168 re W n`); c.save().alpha(0.18); c.circle(W - 40, 10, 130, C.red); c.restore(); c.save().alpha(0.06); c.circle(W - 190, 175, 95, '#9fc0e8'); c.restore(); c.restore();
    c.gradBar(0, 166, W, 3, [[0, C.red], [1, '#ff6b7a']], 40);
    c.rr(40, 38, 42, 42, 11, '#1d3352'); rxMark(c, 40, 38, 42, '#ef3b43', '#f7b500');
    c.text(96, 54, 'MotionPlus Physio', 10, { color: '#b9c7d8' });
    c.text(96, 77, base ? 'Session Progress Report' : 'Movement Assessment Report', 21, { bold: true, color: C.white });
    c.text(40, 122, 'CLIENT', 7.5, { color: '#8ea2ba', cs: 1.2 }); c.text(40, 140, d.ref || 'Client', 15, { bold: true, color: C.white });
    c.text(190, 122, 'DATE', 7.5, { color: '#8ea2ba', cs: 1.2 }); c.text(190, 140, d.date, 12, { color: C.white });
    c.text(320, 122, 'ASSESSED BY', 7.5, { color: '#8ea2ba', cs: 1.2 }); c.text(320, 140, d.physio || 'Physiotherapist', 12, { color: C.white });
    if (d.area) { c.text(W - 40, 122, 'AREA', 7.5, { color: '#8ea2ba', cs: 1.2, align: 'right' }); c.text(W - 40, 140, d.area, 12, { color: C.sun2, align: 'right' }); }

    /* hero: index ring + plain-language findings */
    const rx = 112, ry = 268, rr = 56;
    c.rr(36, 190, 523, 160, 18, C.soft, C.line, 0.8);
    c.arc(rx, ry, rr, 135, 405, C.line, 11);
    if (sc != null) { const end = 135 + 270 * sc / 100, n = 40; for (let i = 0; i < n; i++) { const a0 = 135 + (end - 135) * i / n, a1 = 135 + (end - 135) * (i + 1) / n; c.arc(rx, ry, rr, a0, a1 + 0.6, mix(C.red, C.sun, i / n), 11); } }
    c.text(rx, ry + 8, sc != null ? String(sc) : '–', 34, { bold: true, align: 'center' });
    c.text(rx, ry + 24, 'out of 100', 8, { color: C.muted, align: 'center' });
    c.text(rx, ry + 52, 'Movement index', 9.5, { bold: true, align: 'center' });
    if (base && sb != null && sc != null) { const dlt = sc - sb; c.rr(rx - 34, ry + 60, 68, 17, 8.5, dlt >= 0 ? '#e3f3ea' : '#fbe3e6'); c.text(rx, ry + 72, `${dlt >= 0 ? '+' : ''}${dlt} this session`, 8.5, { bold: true, color: dlt >= 0 ? C.green : C.red, align: 'center' }); }
    c.text(200, 216, base ? 'What changed today' : 'What we found today', 13, { bold: true });
    let yy = 238;
    const lines = base ? progressLines(d, base) : sentences(d);
    lines.forEach(([tone, s]) => { c.circle(206, yy - 3.5, 4, tone === 'red' ? C.red : tone === 'green' ? C.green : C.sun); yy = c.wrap(218, yy, s, 10.5, 326, 14) + 7; });

    /* body map panel */
    const px = 36, py = 366, pw = 262, ph = 278;
    c.rr(px, py, pw, ph, 18, C.night2);
    c.save().alpha(0.1); for (let x = px + 13; x < px + pw; x += 18) c.line(x, py + 8, x, py + ph - 8, '#ffffff', 0.35); for (let y = py + 13; y < py + ph; y += 18) c.line(px + 8, y, px + pw - 8, y, '#ffffff', 0.35); c.restore();
    const s = 0.5, fx = px + 26, bx = px + 142, by = py + 32;
    c.text(fx + 52, py + 22, 'FRONT', 7.5, { color: '#8ea2ba', cs: 1.4, align: 'center' }); c.text(bx + 52, py + 22, 'BACK', 7.5, { color: '#8ea2ba', cs: 1.4, align: 'center' });
    c.text(fx + 2, py + 22, 'R', 7.5, { color: '#8ea2ba' }); c.text(fx + 100, py + 22, 'L', 7.5, { color: '#8ea2ba', align: 'right' }); c.text(bx + 2, py + 22, 'L', 7.5, { color: '#8ea2ba' }); c.text(bx + 100, py + 22, 'R', 7.5, { color: '#8ea2ba', align: 'right' });
    c.body(d.bodyPath, fx, by, s, '#22364f', '#3e5672'); c.body(d.bodyPath, bx, by, s, '#22364f', '#3e5672');
    const wz = weakZones(d);
    wz.forEach(z => { const ox = z.v === 'front' ? fx : bx, x = z.v === 'back' ? 200 - z.x : z.x; c.glow(ox + x * s, by + z.y * s, 4.2, C.sun); });
    (d.spots || []).forEach(p => c.glow((p.v === 'front' ? fx : bx) + p.x * s, by + p.y * s, p.main ? 5.4 : 4.2, C.red2));
    c.circle(px + 20, py + ph - 18, 4, C.red2); c.text(px + 29, py + ph - 15, 'Pain focus', 8, { color: '#d8e2ee' });
    c.circle(px + 100, py + ph - 18, 4, C.sun); c.text(px + 109, py + ph - 15, 'Weak or limited', 8, { color: '#d8e2ee' });

    /* zones list + pain meter */
    const zx = 316; let zy = 380;
    c.text(zx, zy, 'Focus zones', 12, { bold: true }); zy += 8;
    const fz = (d.spots || []).slice(0, 4);
    if (!fz.length) { zy += 14; c.text(zx, zy, 'No pain points marked.', 9.5, { color: C.muted }); }
    fz.forEach(p => { zy += 19; c.circle(zx + 4, zy - 3.5, 3.6, C.red); c.text(zx + 14, zy, p.label, 10, { bold: p.main }); if (p.main) { const tw = 14 + 6 + require_w(p.label, 10, true); c.rr(zx + tw, zy - 10, 40, 13, 6.5, '#fbe3e6'); c.text(zx + tw + 20, zy - 0.8, 'MAIN', 7, { bold: true, color: C.red, align: 'center', cs: 0.8 }); } });
    if ((d.spots || []).length > 4) { zy += 16; c.text(zx + 14, zy, `+${d.spots.length - 4} more`, 9, { color: C.muted }); }
    zy += 30; c.text(zx, zy, 'Weak zones', 12, { bold: true }); zy += 8;
    const wl = wz.filter(z => z.label).slice(0, 4);
    if (!wl.length) { zy += 14; c.text(zx, zy, 'No weak zones found in today’s tests.', 9.5, { color: C.muted }); }
    wl.forEach(z => { zy += 19; c.circle(zx + 4, zy - 3.5, 3.6, C.sun); zy = c.wrap(zx + 14, zy, z.label, 10, 225, 13) - 13; });
    if (d.pain != null) {
      const my = 600; c.text(zx, my, 'Pain today', 12, { bold: true }); c.text(W - 40, my, `${d.pain}/10  ${PAIN_W[d.pain]}`, 10.5, { bold: true, align: 'right', color: d.pain >= 7 ? C.red : C.ink });
      c.save(); c.rrPath(zx, my + 12, 239, 12, 6); c.raw('W n'); c.gradBar(zx, my + 12, 239, 12, [[0, '#fff1b8'], [0.45, C.sun], [0.75, '#f08a5d'], [1, C.red]], 70); c.restore();
      const mx = zx + 239 * d.pain / 10; c.circle(mx, my + 18, 8.5, C.white, C.ink, 2); c.circle(mx, my + 18, 3, C.ink);
      if (base && base.pain != null && base.pain !== d.pain) { const bx2 = zx + 239 * base.pain / 10; c.circle(bx2, my + 18, 4, C.white, C.muted, 1.2); c.text(bx2, my + 40, `start ${base.pain}`, 7.5, { color: C.muted, align: 'center' }); }
      c.text(zx, my + 40, '0', 7.5, { color: C.muted }); c.text(zx + 239, my + 40, '10', 7.5, { color: C.muted, align: 'right' });
    }

    /* measurement cards */
    const cards = metricCards(d, base).slice(0, 4), cw = (523 - 3 * 10) / 4, cy = 678, ch = 104;
    if (cards.length) c.text(36, cy - 8, 'Key measurements', 12, { bold: true });
    cards.forEach((m, i) => {
      const x = 36 + i * (cw + 10); c.rr(x, cy, cw, ch, 14, C.white, C.line, 0.8);
      c.text(x + 12, cy + 18, m.title, 8.5, { bold: true, color: C.muted });
      if (m.sub) c.text(x + 12, cy + 30, m.sub, 7.5, { color: C.muted });
      if (m.kind === 'gauge') { const gx = x + cw / 2, gy = cy + 76, r = 26; c.arc(gx, gy, r, 180, 360, C.line, 7); c.arc(gx, gy, r, 180, 180 + 180 * Math.min(1, m.pct), m.pct < 0.85 ? C.sun : C.red, 7); if (m.basePct != null) { const a = (180 + 180 * Math.min(1, m.basePct)) * Math.PI / 180; c.line(gx + (r - 3) * Math.cos(a), gy + (r - 3) * Math.sin(a), gx + (r + 8) * Math.cos(a), gy + (r + 8) * Math.sin(a), C.ink, 1.4); } c.text(gx, gy - 1, m.value, 13.5, { bold: true, align: 'center' }); }
      else if (m.kind === 'bar') { c.text(x + 12, cy + 62, m.value, 20, { bold: true }); c.rr(x + 12, cy + 74, cw - 24, 7, 3.5, C.line); c.rr(x + 12, cy + 74, Math.max(7, (cw - 24) * Math.min(1, m.pct)), 7, 3.5, m.pct < 0.34 ? C.sun : C.red); if (m.basePct != null) c.line(x + 12 + (cw - 24) * Math.min(1, m.basePct), cy + 71, x + 12 + (cw - 24) * Math.min(1, m.basePct), cy + 84, C.ink, 1.4); }
      else if (m.kind === 'posture') { const ox = x + 34, oy = cy + 80, L = 32, th = m.angle * Math.PI / 180; c.line(ox, oy, ox, oy - L - 4, C.sun, 1.4, [3, 2.5]); const ex = ox + L * Math.sin(th), ey = oy - L * Math.cos(th); c.arc(ox, oy, 22, -90, -90 + m.angle, C.red, 1.2); c.line(ox, oy, ex, ey, C.red, 2.6); c.circle(ex, ey - 3, 7, C.white, C.red, 1.6); c.circle(ox, oy, 3.2, C.red); c.line(ox - 16, oy, ox + 16, oy, C.line, 2.4); c.text(x + cw - 12, cy + 66, m.value, 22, { bold: true, align: 'right' }); }
      else { c.text(x + 12, cy + 66, m.value, 24, { bold: true }); }
      if (m.foot) c.text(x + 12, cy + ch - 10, m.foot, 7.8, { color: m.footColor || C.muted, bold: !!m.footColor });
    });

    /* footer */
    c.line(36, 800, W - 36, 800, C.line, 0.8);
    c.wrap(36, 813, `Prepared by ${d.physio || 'your physiotherapist'}${d.clinic ? ', ' + d.clinic : ''}. This report summarises today’s measurements to help you understand your body. It is not a diagnosis or a treatment plan; your physiotherapist will explain it.`, 7.4, 320, 10, { color: C.muted });
    c.text(W - 36, 813, 'Re-check code ' + d.code, 8, { bold: true, align: 'right' });
    c.text(W - 36, 824, 'Upload this PDF in Exercise Prescriptor to compare', 7, { color: C.muted, align: 'right' });

    const extra = d.explain === false ? [] : bioPages(d);
    if (extra.length) c.text(W - 36, 835, 'Continued: how your body works, pages 2–3', 7, { color: C.muted, align: 'right' });
    const readings=d.mediaAngles||[];
    for(let i=0;i<readings.length;i+=8){
      const a=new Canvas();
      a.rect(0,0,W,68,C.night);
      a.text(36,40,'Photo and video angle estimates',17,{bold:true,color:C.white});
      a.text(W-36,40,'Page '+(extra.length+2),10,{color:C.white,align:'right'});
      a.text(36,95,(d.ref||'Client')+' · '+d.date,11,{bold:true});
      a.wrap(36,118,'These are 2D estimates from clinician-marked points. They do not affect the assessment score. Confirm with a goniometer before clinical use.',10,515,14,{color:C.muted});
      readings.slice(i,i+8).forEach((r,j)=>{
        const y=155+j*79;
        a.rr(36,y,523,70,10,C.soft,C.line,.5);
        a.text(50,y+20,(r.side==='R'?'Right':'Left')+' · '+r.name,11,{bold:true});
        a.text(50,y+38,(r.source==='video'?'Video at '+r.time+' s':'Photo')+' · '+(r.mode==='straight'?'Straight limb = 0°':'Inside angle'),10,{color:C.muted});
        a.text(50,y+55,r.delta==null?'Single position':'Start '+r.start+'° at '+r.startTime+' s   ·   Absolute change '+r.delta+'°',10,{color:C.muted});
        a.text(538,y+43,r.deg+'°',21,{bold:true,align:'right',color:'#115bbe'});
      });
      a.text(36,810,'The original photos and videos are excluded from this report.',9,{color:C.muted});
      extra.push(a.o.join('\n'));
    }
    return assemble([c.o.join('\n'), ...extra], d);
  }
  function require_w(s, size, bold) { return textW(s, size, bold ? 'F2' : 'F1'); }
  function metricCards(d, base) {
    const out = [], B = base || {};
    const pa = psAvg(d.psfs), pb = psAvg(B.psfs);
    if (pa != null) out.push({ kind: 'bar', title: 'Daily function (PSFS)', sub: 'Your own activities · 10 = as before', value: pa.toFixed(1) + '/10', pct: pa / 10, basePct: pb != null ? pb / 10 : null, foot: pb != null ? `${pa - pb >= 0 ? '+' : ''}${(pa - pb).toFixed(1)} since start` : pa < 5 ? 'Daily tasks are hard' : 'Coping with daily tasks', footColor: pb != null ? (pa >= pb ? C.green : C.red) : null });
    (d.rom || []).slice().sort((a, b) => a.deg / a.typ - b.deg / b.typ).forEach(r => {
      const pr = (B.rom || []).find(x => x.mv === r.mv && x.side === r.side), dl = pr ? r.deg - pr.deg : null;
      out.push({ kind: 'gauge', title: r.name.replace(/ \(.*\)/, ''), sub: (r.side === 'R' ? 'Right' : 'Left') + (r.est ? ' · estimate' : ` · usual about ${r.typ}°`), value: r.deg + '°', pct: r.deg / r.typ, basePct: pr ? pr.deg / r.typ : null, foot: dl != null ? `${dl >= 0 ? '+' : ''}${dl}° since start` : `${Math.round(r.deg / r.typ * 100)}% of usual range`, footColor: dl != null ? (dl >= 0 ? C.green : C.red) : null });
    });
    (d.mediaAngles||[]).forEach(r=>out.push({kind:'num',title:r.name.split(' (')[0],sub:(r.side==='R'?'Right':'Left')+' · '+r.source+' estimate',value:r.deg+'°',foot:(r.mode==='straight'?'Straight = 0°':'Inside angle')+(r.delta!=null?' · change '+r.delta+'°':'')}));
    (d.tape || []).forEach(r => { const pr = (B.tape || []).find(x => x.t === r.t && x.side === r.side), lowerBetter = r.t === 'ftf' || r.t === 'ctc', dl = pr ? r.cm - pr.cm : null, better = dl != null && (lowerBetter ? dl <= 0 : dl >= 0);
      out.push({ kind: 'num', title: r.name.replace(/ \(.*\)/, ''), sub: (r.side ? (r.side === 'R' ? 'Right · ' : 'Left · ') : '') + 'tape measure', value: r.cm + ' cm', foot: dl != null ? `${dl >= 0 ? '+' : ''}${Math.round(dl * 10) / 10} cm since start` : (r.name.match(/\((.*)\)/) || [, ''])[1], footColor: dl != null ? (better ? C.green : C.red) : null }); });
    ['R', 'L'].forEach(s => { if (d.bal && d.bal[s] != null) { const pv = B.bal && B.bal[s]; out.push({ kind: 'bar', title: 'Balance', sub: (s === 'R' ? 'Right' : 'Left') + ' leg · goal 30 s', value: d.bal[s] + ' s', pct: d.bal[s] / 30, basePct: pv != null ? pv / 30 : null, foot: pv != null ? `${d.bal[s] - pv >= 0 ? '+' : ''}${Math.round((d.bal[s] - pv) * 10) / 10} s since start` : d.bal[s] < 10 ? 'Needs work' : 'Good control', footColor: pv != null ? (d.bal[s] >= pv ? C.green : C.red) : null }); } });
    if (d.sts != null) { const pv = B.sts; out.push({ kind: 'bar', title: 'Sit-to-stand', sub: 'Stands in 30 seconds', value: String(d.sts), pct: d.sts / 15, basePct: pv != null ? pv / 15 : null, foot: pv != null ? `${d.sts - pv >= 0 ? '+' : ''}${d.sts - pv} since start` : d.sts < 12 ? 'Leg strength to build' : 'Good leg strength', footColor: pv != null ? (d.sts >= pv ? C.green : C.red) : null }); }
    const po = d.posture;
    if (po && po.pts && po.view === 'side' && po.pts.length >= 3) { const xs = po.pts.map(p => p[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, top = Math.min(...po.pts.map(p => p[1])), hh = Math.max(...po.pts.map(p => p[1])) - top || 1; const pts = po.pts.map(p => [(p[0] - cx) / hh + cx, (p[1] - top) / hh]); const ank = pts[pts.length - 1]; const head = (po.items[0] || [, ''])[1]; const ang = Number((head.match(/(\d+)°/) || [, 0])[1]); out.splice(Math.min(1, out.length), 0, { kind: 'posture', title: 'Head posture', sub: 'Side view · ideal 0°', angle: ang, value: ang + '°', foot: /ahead/.test(head) ? 'Head forward of shoulders' : 'Head over shoulders', footColor: ang >= 10 ? '#b07800' : null }); }
    else if (po && (po.items || []).length) out.push({ kind: 'num', title: 'Posture', sub: po.view === 'front' ? 'Front view' : 'Side view', value: (po.items[0][1].match(/\d+(\.\d)?°/) || ['OK'])[0], foot: po.items[0][0] });
    return out;
  }
  function progressLines(d, b) {
    const out = [];
    (d.rom || []).forEach(r => { const p = (b.rom || []).find(x => x.mv === r.mv && x.side === r.side); if (p && r.deg !== p.deg) out.push([r.deg > p.deg ? 'green' : 'red', `${r.side === 'R' ? 'Right' : 'Left'} ${r.name.toLowerCase()}: ${p.deg}° to ${r.deg}° (${r.deg > p.deg ? '+' : ''}${r.deg - p.deg}°).`]); });
    if (d.pain != null && b.pain != null && d.pain !== b.pain) out.push([d.pain < b.pain ? 'green' : 'red', `Pain: ${b.pain}/10 to ${d.pain}/10.`]);
    ['R', 'L'].forEach(s => { const a = b.bal && b.bal[s], c2 = d.bal && d.bal[s]; if (a != null && c2 != null && a !== c2) out.push([c2 > a ? 'green' : 'red', `${s === 'R' ? 'Right' : 'Left'} leg balance: ${a} s to ${c2} s.`]); });
    const pa = psAvg(d.psfs), pb = psAvg(b.psfs); if (pa != null && pb != null && pa !== pb) out.push([pa > pb ? 'green' : 'red', `Daily function (PSFS): ${pb.toFixed(1)} to ${pa.toFixed(1)} out of 10.`]);
    if (d.sts != null && b.sts != null && d.sts !== b.sts) out.push([d.sts > b.sts ? 'green' : 'red', `Sit-to-stand: ${b.sts} to ${d.sts} in 30 seconds.`]);
    if (!out.length) out.push(['sun', 'Measurements are the same as at the start of the session.']);
    return out.slice(0, 4);
  }
  function assemble(pages, d) {
    const payload = { ...d }; delete payload.bodyPath; delete payload.base;
    const b64 = (typeof btoa === 'function') ? btoa(unescape(encodeURIComponent(JSON.stringify(payload)))) : Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
    const n = pages.length, FONT1 = 3 + 2 * n, FONT2 = FONT1 + 1, GS0 = FONT2 + 1, objs = [];
    objs.push('<< /Type /Catalog /Pages 2 0 R >>');
    objs.push(`<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + 2 * i} 0 R`).join(' ')}] /Count ${n} >>`);
    pages.forEach((content, i) => {
      objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${FONT1} 0 R /F2 ${FONT2} 0 R >> /ExtGState << ${ALPHAS.map((a, k) => `/GS${k} ${GS0 + k} 0 R`).join(' ')} >> >> /Contents ${4 + 2 * i} 0 R >>`);
      objs.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    });
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    ALPHAS.forEach(a => objs.push(`<< /Type /ExtGState /ca ${a} /CA ${a} >>`));
    const info = objs.length + 1;
    objs.push(`<< /Title ${hex('Assessment report ' + (d.ref || ''))} /Author ${hex(d.physio || 'MotionPlus Physio')} /Creator (Exercise Prescriptor by MotionPlus Physio) /Producer (Exercise Prescriptor) >>`);
    let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n%EPX:' + b64 + '\n'; const offs = [];
    objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255; return bytes;
  }
  function readReport(bytes) {
    let s = ''; const n = Math.min(bytes.length, 200000); for (let i = 0; i < n; i++) s += String.fromCharCode(bytes[i]);
    const m = s.match(/%EPX:([A-Za-z0-9+\/=]+)/); if (!m) return null;
    try { const json = (typeof atob === 'function') ? decodeURIComponent(escape(atob(m[1]))) : Buffer.from(m[1], 'base64').toString('utf8'); return JSON.parse(json); } catch { return null; }
  }
  const api = { buildReport, readReport, score, regions: Object.keys(BIO), bio: BIO };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EPReport = api;
})(typeof window !== 'undefined' ? window : globalThis);
