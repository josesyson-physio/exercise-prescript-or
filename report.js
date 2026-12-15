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
  const C = { ink: '#1d1413', muted: '#7a6660', red: '#d7263d', red2: '#ff5a5f', sun: '#ffc824', sun2: '#ffe27a', night: '#160f0e', night2: '#241a19', line: '#eadfd6', soft: '#fbf6ef', white: '#ffffff', green: '#1f9d55' };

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

  function score(d) {
    const parts = [];
    (d.rom || []).forEach(r => parts.push(Math.min(1, r.deg / r.typ)));
    ['R', 'L'].forEach(s => { if (d.bal && d.bal[s] != null) parts.push(Math.min(1, d.bal[s] / 30)); });
    if (d.sts != null) parts.push(Math.min(1, d.sts / 15));
    if (d.pain != null) parts.push((10 - d.pain) / 10);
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
    if (d.sts != null && d.sts < 12) out.push(['sun', `You stood up ${d.sts} times in 30 seconds. Your legs need more strength for daily tasks.`]);
    const pf = d.posture && (d.posture.items || []).find(i => /ahead|higher/.test(i[1]));
    if (pf && out.length < 4) out.push(['sun', `${pf[0]}: ${pf[1]}.`]);
    if (!out.length) out.push(['sun', 'Your measurements today are within the usual ranges.']);
    return out.slice(0, 4);
  }

  function buildReport(d) {
    const c = new Canvas(), base = d.base || null, sc = score(d), sb = base ? score(base) : null;
    /* header */
    c.rect(0, 0, W, 168, C.night);
    c.save().alpha(0.1); for (let x = 0; x < W; x += 24) c.line(x, 0, x, 168, '#ffffff', 0.4); for (let y = 12; y < 168; y += 24) c.line(0, y, W, y, '#ffffff', 0.4); c.restore();
    c.save().raw(`0 ${f2(H - 168)} ${f2(W)} 168 re W n`); c.save().alpha(0.3); c.circle(W - 40, 10, 130, C.red); c.restore(); c.save().alpha(0.1); c.circle(W - 190, 175, 95, C.sun); c.restore(); c.restore();
    c.gradBar(0, 166, W, 4, [[0, C.red], [0.6, '#ff8a3d'], [1, C.sun]], 80);
    c.rr(40, 38, 42, 42, 11, C.red); c.text(51, 69, 'R', 26, { bold: true, color: C.white }); c.line(62, 72, 75, 50, C.sun, 3.4); c.circle(76, 48, 2.6, C.sun2);
    c.text(96, 54, 'MotionPlus Physio', 10, { color: '#c9b9b3' });
    c.text(96, 77, base ? 'Session Progress Report' : 'Movement Assessment Report', 21, { bold: true, color: C.white });
    c.text(40, 122, 'CLIENT', 7.5, { color: '#a8948d', cs: 1.2 }); c.text(40, 140, d.ref || 'Client', 15, { bold: true, color: C.white });
    c.text(190, 122, 'DATE', 7.5, { color: '#a8948d', cs: 1.2 }); c.text(190, 140, d.date, 12, { color: C.white });
    c.text(320, 122, 'ASSESSED BY', 7.5, { color: '#a8948d', cs: 1.2 }); c.text(320, 140, d.physio || 'Physiotherapist', 12, { color: C.white });
    if (d.area) { c.text(W - 40, 122, 'AREA', 7.5, { color: '#a8948d', cs: 1.2, align: 'right' }); c.text(W - 40, 140, d.area, 12, { color: C.sun2, align: 'right' }); }

    /* hero: index ring + plain-language findings */
    const rx = 112, ry = 268, rr = 56;
    c.rr(36, 190, 523, 160, 18, C.soft, C.line, 0.8);
    c.arc(rx, ry, rr, 135, 405, C.line, 11);
    if (sc != null) { const end = 135 + 270 * sc / 100, n = 40; for (let i = 0; i < n; i++) { const a0 = 135 + (end - 135) * i / n, a1 = 135 + (end - 135) * (i + 1) / n; c.arc(rx, ry, rr, a0, a1 + 0.6, mix(C.red, C.sun, i / n), 11); } }
    c.text(rx, ry + 8, sc != null ? String(sc) : '–', 34, { bold: true, align: 'center' });
    c.text(rx, ry + 24, 'out of 100', 8, { color: C.muted, align: 'center' });
    c.text(rx, ry + 52, 'Movement index', 9.5, { bold: true, align: 'center' });
    if (base && sb != null && sc != null) { const dlt = sc - sb; c.rr(rx - 34, ry + 60, 68, 17, 8.5, dlt >= 0 ? '#e3f5ea' : '#fde3e6'); c.text(rx, ry + 72, `${dlt >= 0 ? '+' : ''}${dlt} this session`, 8.5, { bold: true, color: dlt >= 0 ? C.green : C.red, align: 'center' }); }
    c.text(200, 216, base ? 'What changed today' : 'What we found today', 13, { bold: true });
    let yy = 238;
    const lines = base ? progressLines(d, base) : sentences(d);
    lines.forEach(([tone, s]) => { c.circle(206, yy - 3.5, 4, tone === 'red' ? C.red : tone === 'green' ? C.green : C.sun); yy = c.wrap(218, yy, s, 10.5, 326, 14) + 7; });

    /* body map panel */
    const px = 36, py = 366, pw = 262, ph = 278;
    c.rr(px, py, pw, ph, 18, C.night2);
    c.save().alpha(0.1); for (let x = px + 13; x < px + pw; x += 18) c.line(x, py + 8, x, py + ph - 8, '#ffffff', 0.35); for (let y = py + 13; y < py + ph; y += 18) c.line(px + 8, y, px + pw - 8, y, '#ffffff', 0.35); c.restore();
    const s = 0.5, fx = px + 26, bx = px + 142, by = py + 32;
    c.text(fx + 52, py + 22, 'FRONT', 7.5, { color: '#a8948d', cs: 1.4, align: 'center' }); c.text(bx + 52, py + 22, 'BACK', 7.5, { color: '#a8948d', cs: 1.4, align: 'center' });
    c.text(fx + 2, py + 22, 'R', 7.5, { color: '#a8948d' }); c.text(fx + 100, py + 22, 'L', 7.5, { color: '#a8948d', align: 'right' }); c.text(bx + 2, py + 22, 'L', 7.5, { color: '#a8948d' }); c.text(bx + 100, py + 22, 'R', 7.5, { color: '#a8948d', align: 'right' });
    c.body(d.bodyPath, fx, by, s, '#3a2c2a', '#6b5450'); c.body(d.bodyPath, bx, by, s, '#3a2c2a', '#6b5450');
    const wz = weakZones(d);
    wz.forEach(z => { const ox = z.v === 'front' ? fx : bx, x = z.v === 'back' ? 200 - z.x : z.x; c.glow(ox + x * s, by + z.y * s, 4.2, C.sun); });
    (d.spots || []).forEach(p => c.glow((p.v === 'front' ? fx : bx) + p.x * s, by + p.y * s, p.main ? 5.4 : 4.2, C.red2));
    c.circle(px + 20, py + ph - 18, 4, C.red2); c.text(px + 29, py + ph - 15, 'Pain focus', 8, { color: '#e8d9d3' });
    c.circle(px + 100, py + ph - 18, 4, C.sun); c.text(px + 109, py + ph - 15, 'Weak or limited', 8, { color: '#e8d9d3' });

    /* zones list + pain meter */
    const zx = 316; let zy = 380;
    c.text(zx, zy, 'Focus zones', 12, { bold: true }); zy += 8;
    const fz = (d.spots || []).slice(0, 4);
    if (!fz.length) { zy += 14; c.text(zx, zy, 'No pain points marked.', 9.5, { color: C.muted }); }
    fz.forEach(p => { zy += 19; c.circle(zx + 4, zy - 3.5, 3.6, C.red); c.text(zx + 14, zy, p.label, 10, { bold: p.main }); if (p.main) { const tw = 14 + 6 + require_w(p.label, 10, true); c.rr(zx + tw, zy - 10, 40, 13, 6.5, '#fde3e6'); c.text(zx + tw + 20, zy - 0.8, 'MAIN', 7, { bold: true, color: C.red, align: 'center', cs: 0.8 }); } });
    if ((d.spots || []).length > 4) { zy += 16; c.text(zx + 14, zy, `+${d.spots.length - 4} more`, 9, { color: C.muted }); }
    zy += 30; c.text(zx, zy, 'Weak zones', 12, { bold: true }); zy += 8;
    const wl = wz.filter(z => z.label).slice(0, 4);
    if (!wl.length) { zy += 14; c.text(zx, zy, 'No weak zones found in today’s tests.', 9.5, { color: C.muted }); }
    wl.forEach(z => { zy += 19; c.circle(zx + 4, zy - 3.5, 3.6, C.sun); zy = c.wrap(zx + 14, zy, z.label, 10, 225, 13) - 13; });
    if (d.pain != null) {
      const my = 600; c.text(zx, my, 'Pain today', 12, { bold: true }); c.text(W - 40, my, `${d.pain}/10  ${PAIN_W[d.pain]}`, 10.5, { bold: true, align: 'right', color: d.pain >= 7 ? C.red : C.ink });
      c.save(); c.rrPath(zx, my + 12, 239, 12, 6); c.raw('W n'); c.gradBar(zx, my + 12, 239, 12, [[0, '#fff1b8'], [0.45, C.sun], [0.75, '#ff8a3d'], [1, C.red]], 70); c.restore();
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
      else if (m.kind === 'posture') { const ox = x + 34, oy = cy + 88, L = 38, th = m.angle * Math.PI / 180; c.line(ox, oy, ox, oy - L - 4, C.sun, 1.4, [3, 2.5]); const ex = ox + L * Math.sin(th), ey = oy - L * Math.cos(th); c.arc(ox, oy, 22, -90, -90 + m.angle, C.red, 1.2); c.line(ox, oy, ex, ey, C.red, 2.6); c.circle(ex, ey - 3, 7, C.white, C.red, 1.6); c.circle(ox, oy, 3.2, C.red); c.line(ox - 16, oy, ox + 16, oy, C.line, 2.4); c.text(x + cw - 12, cy + 66, m.value, 22, { bold: true, align: 'right' }); }
      else { c.text(x + 12, cy + 66, m.value, 24, { bold: true }); }
      if (m.foot) c.text(x + 12, cy + ch - 10, m.foot, 7.8, { color: m.footColor || C.muted, bold: !!m.footColor });
    });

    /* footer */
    c.line(36, 800, W - 36, 800, C.line, 0.8);
    c.wrap(36, 813, `Prepared by ${d.physio || 'your physiotherapist'}${d.clinic ? ', ' + d.clinic : ''}. This report summarises today’s measurements to help you understand your body. It is not a diagnosis or a treatment plan; your physiotherapist will explain it.`, 7.4, 320, 10, { color: C.muted });
    c.text(W - 36, 813, 'Re-check code ' + d.code, 8, { bold: true, align: 'right' });
    c.text(W - 36, 824, 'Upload this PDF in Exercise Prescriptor to compare', 7, { color: C.muted, align: 'right' });

    return assemble(c.o.join('\n'), d);
  }
  function require_w(s, size, bold) { return textW(s, size, bold ? 'F2' : 'F1'); }
  function metricCards(d, base) {
    const out = [], B = base || {};
    (d.rom || []).slice().sort((a, b) => a.deg / a.typ - b.deg / b.typ).forEach(r => {
      const pr = (B.rom || []).find(x => x.mv === r.mv && x.side === r.side), dl = pr ? r.deg - pr.deg : null;
      out.push({ kind: 'gauge', title: r.name.replace(/ \(.*\)/, ''), sub: (r.side === 'R' ? 'Right' : 'Left') + ` · usual about ${r.typ}°`, value: r.deg + '°', pct: r.deg / r.typ, basePct: pr ? pr.deg / r.typ : null, foot: dl != null ? `${dl >= 0 ? '+' : ''}${dl}° since start` : `${Math.round(r.deg / r.typ * 100)}% of usual range`, footColor: dl != null ? (dl >= 0 ? C.green : C.red) : null });
    });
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
    if (d.sts != null && b.sts != null && d.sts !== b.sts) out.push([d.sts > b.sts ? 'green' : 'red', `Sit-to-stand: ${b.sts} to ${d.sts} in 30 seconds.`]);
    if (!out.length) out.push(['sun', 'Measurements are the same as at the start of the session.']);
    return out.slice(0, 4);
  }
  function assemble(content, d) {
    const payload = { ...d }; delete payload.bodyPath; delete payload.base;
    const b64 = (typeof btoa === 'function') ? btoa(unescape(encodeURIComponent(JSON.stringify(payload)))) : Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
    const objs = [];
    objs.push('<< /Type /Catalog /Pages 2 0 R >>');
    objs.push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> /ExtGState << ${ALPHAS.map((a, i) => `/GS${i} ${7 + i} 0 R`).join(' ')} >> >> /Contents 4 0 R >>`);
    objs.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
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
  const api = { buildReport, readReport, score };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EPReport = api;
})(typeof window !== 'undefined' ? window : globalThis);
