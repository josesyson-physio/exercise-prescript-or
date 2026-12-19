/* Tiny QR code generator (byte mode, error correction M, versions 1–10). No network, no dependencies.
   window.EP_QR.svg(text, { size, dark, light }) returns an SVG string. */
(() => {
  // [total codewords, EC codewords per block, [blocks, data codewords]...] for level M
  const V = [null,
    [26, 10, [1, 16]], [44, 16, [1, 28]], [70, 26, [1, 44]], [100, 18, [2, 32]], [134, 24, [2, 43]],
    [172, 16, [4, 27]], [196, 18, [4, 31]], [242, 22, [2, 38], [2, 39]], [292, 22, [3, 36], [2, 37]], [346, 26, [4, 43], [1, 44]]];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  // Galois field 256
  const EXP = new Array(512), LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  function rsGen(n) { let g = [1]; for (let i = 0; i < n; i++) { const r = new Array(g.length + 1).fill(0); for (let j = 0; j < g.length; j++) { r[j] ^= g[j]; r[j + 1] ^= mul(g[j], EXP[i]); } g = r; } return g; }
  function rsEc(data, n) {
    const g = rsGen(n), r = data.concat(new Array(n).fill(0));
    for (let i = 0; i < data.length; i++) { const c = r[i]; if (c) for (let j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], c); }
    return r.slice(data.length);
  }
  const dataCap = v => V[v].slice(2).reduce((s, [b, d]) => s + b * d, 0);
  function encode(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let v = 1; while (v <= 10 && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataCap(v) * 8) v++;
    if (v > 10) throw new Error('Text too long for this QR code');
    const bits = [], put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    const cap = dataCap(v) * 8; put(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0; data.length < dataCap(v); p++) data.push(p % 2 ? 0x11 : 0xec);
    // split into blocks, add error correction, interleave
    const ecn = V[v][1], blocks = []; let k = 0;
    V[v].slice(2).forEach(([b, d]) => { for (let i = 0; i < b; i++) { const blk = data.slice(k, k + d); k += d; blocks.push([blk, rsEc(blk, ecn)]); } });
    const out = [], maxD = Math.max(...blocks.map(b => b[0].length));
    for (let i = 0; i < maxD; i++) blocks.forEach(b => { if (i < b[0].length) out.push(b[0][i]); });
    for (let i = 0; i < ecn; i++) blocks.forEach(b => out.push(b[1][i]));
    return { v, cw: out };
  }
  function build(text) {
    const { v, cw } = encode(text), n = v * 4 + 17;
    const m = Array.from({ length: n }, () => new Array(n).fill(null)), fn = Array.from({ length: n }, () => new Array(n).fill(false));
    const set = (r, c, d) => { m[r][c] = d ? 1 : 0; fn[r][c] = true; };
    const finder = (r, c) => { for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++) { const rr = r + i, cc = c + j; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue; const on = i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4)); set(rr, cc, on); } };
    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const al = ALIGN[v];
    al.forEach((r, ri) => al.forEach((c, ci) => { const L = al.length - 1; if ((ri === 0 && ci === 0) || (ri === 0 && ci === L) || (ri === L && ci === 0)) return; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) set(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); }));
    set(n - 8, 8, true); // dark module
    // reserve format and version areas
    for (let i = 0; i < 9; i++) { if (!fn[8][i]) set(8, i, false); if (!fn[i][8]) set(i, 8, false); }
    for (let i = 0; i < 8; i++) { if (!fn[8][n - 1 - i]) set(8, n - 1 - i, false); if (!fn[n - 1 - i][8]) set(n - 1 - i, 8, false); }
    if (v >= 7) {
      let rem = v; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25); const vb = (v << 12) | rem;
      for (let i = 0; i < 18; i++) { const bit = (vb >>> i) & 1, a = n - 11 + (i % 3), b = Math.floor(i / 3); set(a, b, bit); set(b, a, bit); }
    }
    // place data in the zigzag
    const bits = []; cw.forEach(c => { for (let i = 7; i >= 0; i--) bits.push((c >>> i) & 1); });
    let bi = 0;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
        const c = right - j, up = ((right + 1) & 2) === 0, r = up ? n - 1 - vert : vert;
        if (!fn[r][c]) { m[r][c] = bi < bits.length ? bits[bi] : 0; bi++; }
      }
    }
    const MASKS = [(r, c) => (r + c) % 2 === 0, r => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => (r * c) % 2 + (r * c) % 3 === 0,
      (r, c) => ((r * c) % 2 + (r * c) % 3) % 2 === 0, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2 === 0];
    function withMask(k) {
      const g = m.map((row, r) => row.map((x, c) => (fn[r][c] ? x : x ^ (MASKS[k](r, c) ? 1 : 0))));
      let fb = (0 << 3) | k, rem = fb; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537); const f = ((fb << 10) | rem) ^ 0x5412;
      const fbit = i => (f >>> i) & 1;
      for (let i = 0; i <= 5; i++) g[i][8] = fbit(i);
      g[7][8] = fbit(6); g[8][8] = fbit(7); g[8][7] = fbit(8);
      for (let i = 9; i < 15; i++) g[8][14 - i] = fbit(i);
      for (let i = 0; i < 8; i++) g[8][n - 1 - i] = fbit(i);
      for (let i = 8; i < 15; i++) g[n - 15 + i][8] = fbit(i);
      g[n - 8][8] = 1;
      return g;
    }
    function penalty(g) {
      let p = 0;
      for (let pass = 0; pass < 2; pass++) for (let a = 0; a < n; a++) { let run = 1; for (let b = 1; b < n; b++) { const x = pass ? g[b][a] : g[a][b], y = pass ? g[b - 1][a] : g[a][b - 1]; if (x === y) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) { const x = g[r][c]; if (x === g[r + 1][c] && x === g[r][c + 1] && x === g[r + 1][c + 1]) p += 3; }
      const pat = [1, 0, 1, 1, 1, 0, 1];
      for (let a = 0; a < n; a++) for (let b = 0; b <= n - 11; b++) for (const pass of [0, 1]) {
        const at = i => (pass ? g[b + i][a] : g[a][b + i]);
        let m1 = true, m2 = true; for (let i = 0; i < 7; i++) { if (at(i) !== pat[i]) m1 = false; if (at(i + 4) !== pat[i]) m2 = false; }
        if (m1 && at(7) === 0 && at(8) === 0 && at(9) === 0 && at(10) === 0) p += 40;
        if (m2 && at(0) === 0 && at(1) === 0 && at(2) === 0 && at(3) === 0) p += 40;
      }
      let dark = 0; g.forEach(row => row.forEach(x => { dark += x; })); p += Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
      return p;
    }
    let best = null, bestP = Infinity;
    for (let k = 0; k < 8; k++) { const g = withMask(k), p = penalty(g); if (p < bestP) { bestP = p; best = g; } }
    return best;
  }
  function svg(text, { size = 220, dark = '#0e1b2b', light = '#ffffff', quiet = 4 } = {}) {
    const g = build(text), n = g.length, t = n + quiet * 2; let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r][c]) d += `M${c + quiet} ${r + quiet}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" width="${size}" height="${size}" shape-rendering="crispEdges" role="img" aria-label="UPI QR code"><rect width="${t}" height="${t}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
  }
  window.EP_QR = { svg, build };
})();
