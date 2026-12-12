// ===== Plot studio: penyusun grafik berbasis shelf (Kolom/Baris/Marks) + panel Tampilkan =====
// Gaya figur jurnal: sumbu bentuk L, tick ke luar, tanpa gridline, Arial, latar putih.
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FONT = 'Arial, Helvetica, sans-serif';
  const PALS = {
    alam: ['#2d6a4f', '#95a83a', '#8c6a46', '#52b788', '#1b4332', '#b5a642', '#5e503f', '#74c69d', '#6b8f71', '#a3b18a'],
    tab10: ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf'],
    okabe: ['#0072B2', '#E69F00', '#009E73', '#D55E00', '#CC79A7', '#56B4E9', '#F0E442', '#000000'],
    abu: ['#222222', '#555555', '#888888', '#aaaaaa', '#cccccc', '#444444', '#777777'],
  };
  const PALN = { alam: tt('Alam', 'Nature'), tab10: 'Tab10', okabe: 'Okabe–Ito', abu: tt('Abu-abu', 'Greyscale') };
  const AGG = ['SUM', 'AVG', 'MEDIAN', 'COUNT', 'MIN', 'MAX'];
  const AGGN = { SUM: tt('Jumlah', 'Sum'), AVG: tt('Rerata', 'Average'), MEDIAN: 'Median', COUNT: tt('Hitung', 'Count'), MIN: 'Min', MAX: 'Maks' };

  // ---------- data ----------
  const ST = { src: 'sheet', cols: [], rows: [], color: null, size: null, label: null, chart: 'auto', pal: 'alam', title: '', fs: 11, vals: false, w: 760, h: 440 };
  let D = { hdr: [], rows: [], types: [] };
  function sources() {
    const L = [{ id: 'sheet', name: tt('Lembar aktif', 'Active sheet') + (window.S && S.name ? ' · ' + S.name : '') }];
    try { (ED.lib || []).forEach((x, i) => x.data && L.push({ id: 'fig' + i, name: tt('Gambar', 'Figure') + ': ' + String(x.cap || '').slice(0, 60) })); } catch (e) { }
    return L;
  }
  const num = v => { if (v == null || v === '') return NaN; const n = typeof v === 'number' ? v : +String(v).replace(',', '.'); return isFinite(n) ? n : NaN; };
  function load() {
    let hdr = [], rows = [];
    try {
      if (ST.src === 'sheet') { hdr = S.hdr || []; rows = (typeof activeRows === 'function' ? activeRows() : (S.rows || []).map(r => r.v)) || []; }
      else { const it = ED.lib[+ST.src.slice(3)]; hdr = it.data.head.map(String); rows = it.data.rows; }
    } catch (e) { }
    const types = hdr.map((_, i) => { let n = 0, k = 0; for (const r of rows) { const v = r[i]; if (v === '' || v == null) continue; k++; if (isFinite(num(v))) n++; } return k && n / k > .85 ? 'm' : 'd'; });
    D = { hdr, rows, types };
    const ok = p => p && p.f < hdr.length;
    ST.cols = ST.cols.filter(ok); ST.rows = ST.rows.filter(ok); ['color', 'size', 'label'].forEach(k => { if (!ok(ST[k])) ST[k] = null; });
  }
  const isM = p => D.types[p.f] === 'm' && p.as !== 'd';
  const fname = p => D.hdr[p.f];
  const plabel = p => isM(p) ? `${AGGN[p.agg || 'SUM']}(${fname(p)})` : fname(p);
  function aggr(vals, a) {
    const v = vals.filter(x => isFinite(x)); if (a === 'COUNT') return vals.length; if (!v.length) return NaN;
    if (a === 'SUM') return v.reduce((s, x) => s + x, 0); if (a === 'AVG') return v.reduce((s, x) => s + x, 0) / v.length;
    if (a === 'MIN') return Math.min(...v); if (a === 'MAX') return Math.max(...v);
    const s = [...v].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  // kelompokkan baris menurut dimensi, hitung agregat tiap ukuran
  function group(dims, meas) {
    const map = new Map();
    for (const r of D.rows) { const key = dims.map(p => String(r[p.f] ?? '—')); const k = key.join('\u0001'); if (!map.has(k)) map.set(k, { key, rows: [] }); map.get(k).rows.push(r); }
    return [...map.values()].map(g => ({ key: g.key, v: meas.map(p => aggr(g.rows.map(r => num(r[p.f])), p.agg || 'SUM')), n: g.rows.length, raw: g.rows }));
  }
  const uniq = (arr) => { const s = [...new Set(arr)]; return s.every(x => isFinite(num(x))) ? s.sort((a, b) => num(a) - num(b)) : s.sort((a, b) => String(a).localeCompare(String(b), 'id')); };

  // ---------- jenis grafik (panel Tampilkan) ----------
  const CH = () => [
    ['table', tt('Tabel teks', 'Text table'), '≥1 D', (d, m) => d >= 1],
    ['heat', tt('Peta panas', 'Heat map'), '2 D · 1 U', (d, m) => d >= 2 && m >= 1],
    ['hilite', tt('Tabel sorot', 'Highlight table'), '2 D · 1 U', (d, m) => d >= 2 && m >= 1],
    ['hbar', tt('Batang horizontal', 'Horizontal bars'), '1 D · 1 U', (d, m) => d >= 1 && m >= 1],
    ['bar', tt('Batang vertikal', 'Vertical bars'), '1 D · 1 U', (d, m) => d >= 1 && m >= 1],
    ['stack', tt('Batang bertumpuk', 'Stacked bars'), '2 D · 1 U', (d, m) => d >= 2 && m >= 1],
    ['side', tt('Batang berdampingan', 'Side-by-side bars'), '2 D · 1 U', (d, m) => (d >= 2 && m >= 1) || (d >= 1 && m >= 2)],
    ['line', tt('Garis', 'Line'), '1 D · 1 U', (d, m) => d >= 1 && m >= 1],
    ['area', tt('Area', 'Area'), '1 D · 1 U', (d, m) => d >= 1 && m >= 1],
    ['dual', tt('Sumbu ganda', 'Dual axis'), '1 D · 2 U', (d, m) => d >= 1 && m >= 2],
    ['scatter', tt('Sebar titik', 'Scatter plot'), '2 U', (d, m) => m >= 2],
    ['bubble', tt('Gelembung', 'Bubble scatter'), '3 U', (d, m) => m >= 3 || (m >= 2 && ST.size)],
    ['hist', tt('Histogram', 'Histogram'), '1 U', (d, m) => m >= 1],
    ['box', tt('Diagram kotak', 'Box plot'), '1 D · 1 U', (d, m) => m >= 1],
    ['pie', tt('Pai', 'Pie'), '1 D · 1 U', (d, m) => d >= 1 && m >= 1],
    ['donut', tt('Donat', 'Donut'), '1 D · 1 U', (d, m) => d >= 1 && m >= 1],
    ['tree', tt('Peta pohon', 'Treemap'), '1 D · 1 U', (d, m) => d >= 1 && m >= 1],
    ['pack', tt('Gelembung terkemas', 'Packed bubbles'), '1 D · 1 U', (d, m) => d >= 1 && m >= 1],
    ['bullet', tt('Grafik peluru', 'Bullet graph'), '1 D · 2 U', (d, m) => d >= 1 && m >= 2],
    ['gantt', tt('Gantt', 'Gantt'), '1 D · 2 U', (d, m) => d >= 1 && m >= 2],
    ['lolli', tt('Lolipop', 'Lollipop'), '1 D · 1 U', (d, m) => d >= 1 && m >= 1],
  ];
  const ICO = {
    table: '<path d="M4 6h24M4 12h24M4 18h24M4 24h24M12 6v18"/>', heat: '<g stroke="none"><rect x="4" y="5" width="7" height="7" opacity=".9"/><rect x="12" y="5" width="7" height="7" opacity=".4"/><rect x="20" y="5" width="7" height="7" opacity=".7"/><rect x="4" y="13" width="7" height="7" opacity=".3"/><rect x="12" y="13" width="7" height="7" opacity="1"/><rect x="20" y="13" width="7" height="7" opacity=".5"/><rect x="4" y="21" width="7" height="6" opacity=".6"/><rect x="12" y="21" width="7" height="6" opacity=".2"/><rect x="20" y="21" width="7" height="6" opacity=".8"/></g>',
    hilite: '<g stroke="none"><rect x="4" y="5" width="11" height="6" opacity=".3"/><rect x="16" y="5" width="11" height="6" opacity=".9"/><rect x="4" y="12" width="11" height="6" opacity=".7"/><rect x="16" y="12" width="11" height="6" opacity=".2"/><rect x="4" y="19" width="11" height="6" opacity=".5"/><rect x="16" y="19" width="11" height="6" opacity=".6"/></g>',
    hbar: '<g stroke="none"><rect x="5" y="6" width="20" height="4"/><rect x="5" y="13" width="14" height="4"/><rect x="5" y="20" width="9" height="4"/></g><path d="M5 4v22"/>', bar: '<g stroke="none"><rect x="7" y="10" width="4" height="16"/><rect x="14" y="5" width="4" height="21"/><rect x="21" y="15" width="4" height="11"/></g><path d="M4 26h24"/>',
    stack: '<g stroke="none"><rect x="7" y="14" width="5" height="12"/><rect x="7" y="8" width="5" height="6" opacity=".5"/><rect x="16" y="10" width="5" height="16"/><rect x="16" y="4" width="5" height="6" opacity=".5"/></g><path d="M4 26h24"/>', side: '<g stroke="none"><rect x="6" y="10" width="4" height="16"/><rect x="10" y="15" width="4" height="11" opacity=".5"/><rect x="17" y="6" width="4" height="20"/><rect x="21" y="12" width="4" height="14" opacity=".5"/></g><path d="M4 26h24"/>',
    line: '<path d="M4 24l7-8 6 4 11-13"/>', area: '<path d="M4 26V20l7-8 6 4 11-10v20z" stroke="none" opacity=".6"/><path d="M4 20l7-8 6 4 11-10"/>', dual: '<path d="M4 22l8-6 7 3 9-10"/><path d="M4 10l8 6 7-2 9 8" stroke-dasharray="3 2"/>',
    scatter: '<g stroke="none"><circle cx="8" cy="21" r="2"/><circle cx="12" cy="16" r="2"/><circle cx="17" cy="18" r="2"/><circle cx="20" cy="11" r="2"/><circle cx="25" cy="8" r="2"/></g><path d="M4 4v22h24"/>', bubble: '<g stroke="none" opacity=".7"><circle cx="10" cy="19" r="4"/><circle cx="19" cy="12" r="6"/><circle cx="24" cy="21" r="3"/></g><path d="M4 4v22h24"/>',
    hist: '<g stroke="none"><rect x="5" y="18" width="4" height="8"/><rect x="9" y="10" width="4" height="16"/><rect x="13" y="6" width="4" height="20"/><rect x="17" y="12" width="4" height="14"/><rect x="21" y="19" width="4" height="7"/></g>', box: '<path d="M10 4v5M10 21v5M7 4h6M7 26h6M22 7v4M22 19v5"/><rect x="6" y="9" width="8" height="12" fill="none"/><rect x="18" y="11" width="8" height="8" fill="none"/><path d="M6 15h8M18 14h8"/>',
    pie: '<circle cx="16" cy="16" r="11" fill="none"/><path d="M16 16V5M16 16l9 7" />', donut: '<circle cx="16" cy="16" r="11" fill="none"/><circle cx="16" cy="16" r="5" fill="none"/><path d="M16 5v6M25 22l-5-3"/>',
    tree: '<rect x="4" y="5" width="14" height="22" fill="none"/><rect x="18" y="5" width="10" height="12" fill="none"/><rect x="18" y="17" width="10" height="10" fill="none"/>', pack: '<circle cx="12" cy="13" r="7" fill="none"/><circle cx="22" cy="19" r="5" fill="none"/><circle cx="21" cy="8" r="3" fill="none"/><circle cx="11" cy="24" r="3" fill="none"/>',
    bullet: '<g stroke="none"><rect x="4" y="8" width="24" height="5" opacity=".25"/><rect x="4" y="9.5" width="16" height="2"/><rect x="4" y="19" width="24" height="5" opacity=".25"/><rect x="4" y="20.5" width="11" height="2"/></g><path d="M22 6v9M18 17v9"/>', gantt: '<g stroke="none"><rect x="6" y="6" width="10" height="4"/><rect x="12" y="13" width="12" height="4"/><rect x="9" y="20" width="8" height="4"/></g>',
    lolli: '<path d="M5 8h16M5 16h11M5 24h19"/><g stroke="none"><circle cx="21" cy="8" r="2.5"/><circle cx="16" cy="16" r="2.5"/><circle cx="24" cy="24" r="2.5"/></g>',
  };
  function auto(d, m, rowsHasDim) {
    if (!d && m === 1) return 'hist'; if (!d && m >= 2) return ST.size || m >= 3 ? 'bubble' : 'scatter';
    if (d === 1 && m === 1) return rowsHasDim ? 'hbar' : 'bar'; if (d === 1 && m >= 2) return 'side';
    if (d >= 2 && m >= 1) return 'stack'; return 'table';
  }

  // ---------- skala & sumbu ----------
  const niceStep = (r, n) => { const raw = r / Math.max(n, 1), p = 10 ** Math.floor(Math.log10(raw || 1)), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
  function lin(lo, hi, a, b, n = 5) { if (!isFinite(lo)) lo = 0; if (!isFinite(hi)) hi = 1; if (hi === lo) hi = lo + 1; const st = niceStep(hi - lo, n); lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; const f = v => a + (v - lo) / (hi - lo) * (b - a); f.ticks = []; for (let v = lo; v <= hi + st * 1e-6; v += st) f.ticks.push(+v.toFixed(10)); f.lo = lo; f.hi = hi; return f; }
  const fmt = v => { if (!isFinite(v)) return ''; const a = Math.abs(v); const s = a >= 1000 ? v.toFixed(0) : a >= 10 ? (+v.toFixed(1)).toString() : (+v.toFixed(2)).toString(); return s.replace('.', ','); };
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" ${o.a ? `text-anchor="${o.a}"` : ''} ${o.r ? `transform="rotate(${o.r} ${x} ${y})"` : ''} ${o.it ? 'font-style="italic"' : ''} ${o.b ? 'font-weight="700"' : ''} font-size="${o.fs || ST.fs}">${esc(s)}</text>`;
  function yAxis(y, x0, x1, lab) { return `<path d="M${x0 + .5} ${y(y.hi)}V${y(y.lo) + .5}" stroke="#000"/>` + y.ticks.map(v => `<path d="M${x0 - 4} ${Math.round(y(v)) + .5}H${x0}" stroke="#000"/>${T(x0 - 7, y(v) + 4, fmt(v), { a: 'end' })}`).join('') + (lab ? T(14, (y(y.lo) + y(y.hi)) / 2, lab, { a: 'middle', r: -90, fs: ST.fs + .5 }) : ''); }
  function xAxisLin(x, y0, lab, W) { return `<path d="M${x(x.lo)} ${y0 + .5}H${x(x.hi)}" stroke="#000"/>` + x.ticks.map(v => `<path d="M${Math.round(x(v)) + .5} ${y0}V${y0 + 4}" stroke="#000"/>${T(x(v), y0 + 16, fmt(v), { a: 'middle' })}`).join('') + (lab ? T((x(x.lo) + x(x.hi)) / 2, y0 + 34, lab, { a: 'middle', fs: ST.fs + .5 }) : ''); }
  function band(keys, a, b, pad = .2) { const n = keys.length || 1, step = (b - a) / n, bw = step * (1 - pad); const f = k => a + keys.indexOf(k) * step + (step - bw) / 2; f.bw = bw; f.step = step; return f; }
  function xAxisBand(x, keys, y0, x0, x1, lab) { const rot = keys.some(k => String(k).length * ST.fs * .55 > x.step); return `<path d="M${x0} ${y0 + .5}H${x1}" stroke="#000"/>` + keys.map(k => { const c = x(k) + x.bw / 2; return `<path d="M${Math.round(c) + .5} ${y0}V${y0 + 4}" stroke="#000"/>` + (rot ? T(c - 2, y0 + 12, k, { a: 'end', r: -40 }) : T(c, y0 + 16, k, { a: 'middle' })); }).join('') + (lab ? T((x0 + x1) / 2, y0 + (rot ? 62 : 34), lab, { a: 'middle', fs: ST.fs + .5 }) : ''); }
  function yAxisBand(y, keys, x0, y0, y1, lab, ml) { return `<path d="M${x0 + .5} ${y0}V${y1}" stroke="#000"/>` + keys.map(k => { const c = y(k) + y.bw / 2; return `<path d="M${x0 - 4} ${Math.round(c) + .5}H${x0}" stroke="#000"/>${T(x0 - 7, c + 4, k, { a: 'end' })}`; }).join('') + (lab ? T(14, (y0 + y1) / 2, lab, { a: 'middle', r: -90, fs: ST.fs + .5 }) : ''); }
  function legend(items, x, y, kind = 'rect') { if (!items.length) return ''; let o = `<g transform="translate(${x},${y})">`; items.forEach(([l, c], i) => { o += `<g transform="translate(0,${i * 16})">${kind === 'line' ? `<path d="M0 6h14" stroke="${c}" stroke-width="2"/>` : `<rect width="10" height="10" y="1" fill="${c}"/>`}${T(kind === 'line' ? 18 : 15, 10, l)}</g>`; }); return o + '</g>'; }
  const shade = (c, k) => { const p = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return '#' + p.map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join(''); };

  // ---------- penggambar ----------
  function draw(kind, F) {
    const W = ST.w, H = ST.h, P = PALS[ST.pal], dims = F.dims, meas = F.meas, cd = F.colorDim;
    const legW = cd ? Math.min(170, 24 + Math.max(...uniq(D.rows.map(r => String(r[cd.f] ?? '—'))).map(s => s.length)) * ST.fs * .58) : 0;
    let m = { l: 64, r: 16 + legW, t: 16, b: 50 }, iw = () => W - m.l - m.r, ih = () => H - m.t - m.b, o = '';
    const colorOf = k => P[Math.max(0, uniq(D.rows.map(r => String(r[cd.f] ?? '—'))).indexOf(k)) % P.length];
    const leg = () => cd ? legend(uniq(D.rows.map(r => String(r[cd.f] ?? '—'))).slice(0, 18).map(k => [k, colorOf(k)]), W - legW + 6, m.t + 4) + T(W - legW + 6, m.t - 4, fname(cd), { b: 1 }) : '';
    const val = (x, y, v, a = 'middle') => ST.vals || ST.label ? T(x, y, fmt(v), { a, fs: ST.fs - 1 }) : '';
    if (kind === 'table' || kind === 'heat' || kind === 'hilite') {
      const rd = dims[0], cdm = dims[1], ms = meas[0];
      const g = group(dims.slice(0, 2), ms ? [ms] : []), rk = uniq(g.map(x => x.key[0])), ck = cdm ? uniq(g.map(x => x.key[1])) : [ms ? plabel(ms) : 'n'];
      const cell = new Map(g.map(x => [x.key[0] + '\u0001' + (cdm ? x.key[1] : ck[0]), ms ? x.v[0] : x.n])), vs = [...cell.values()].filter(isFinite), lo = Math.min(...vs), hi = Math.max(...vs);
      const lw = Math.min(200, 16 + Math.max(...rk.map(s => String(s).length)) * ST.fs * .58), cw = Math.max(54, Math.min(110, (W - lw - 20) / ck.length)), rh = Math.max(20, ST.fs * 2);
      const Hh = 30 + rk.length * rh + 10; o += T(lw - 8, 20, fname(rd), { a: 'end', b: 1 });
      ck.forEach((c, j) => o += T(lw + j * cw + cw / 2, 20, c, { a: 'middle', b: 1 }));
      o += `<path d="M0 26.5H${lw + ck.length * cw}" stroke="#000"/>`;
      rk.forEach((r, i) => { const y = 28 + i * rh; o += T(lw - 8, y + rh / 2 + 4, r, { a: 'end' }); ck.forEach((c, j) => { const v = cell.get(r + '\u0001' + c), k = isFinite(v) && hi > lo ? (v - lo) / (hi - lo) : 0, x = lw + j * cw;
        if (kind !== 'table' && isFinite(v)) o += `<rect x="${x + 1}" y="${y + 1}" width="${cw - 2}" height="${rh - 2}" fill="${shade(P[0], .92 - k * .82)}"/>`;
        if (kind !== 'heat' || ST.vals) o += T(x + cw / 2, y + rh / 2 + 4, isFinite(v) ? fmt(v) : '', { a: 'middle', fs: ST.fs - .5 }) ; }); });
      o += `<path d="M0 ${28 + rk.length * rh + .5}H${lw + ck.length * cw}" stroke="#000"/>`;
      return { svg: o, w: Math.max(W, lw + ck.length * cw + 4), h: Math.max(120, Hh) };
    }
    if (kind === 'hist') {
      const ms = meas[0], v = D.rows.map(r => num(r[ms.f])).filter(isFinite); if (!v.length) return null;
      const lo = Math.min(...v), hi = Math.max(...v), k = Math.max(5, Math.min(30, Math.ceil(Math.log2(v.length) + 1))), w = (hi - lo) / k || 1, bins = Array(k).fill(0); v.forEach(x => bins[Math.min(k - 1, Math.floor((x - lo) / w))]++);
      const x = lin(lo, lo + k * w, m.l, W - m.r, 6), y = lin(0, Math.max(...bins), H - m.b, m.t);
      bins.forEach((c, i) => o += `<rect x="${x(lo + i * w)}" y="${y(c)}" width="${Math.max(0, x(lo + (i + 1) * w) - x(lo + i * w))}" height="${y(0) - y(c)}" fill="${P[0]}" stroke="#fff" stroke-width=".8"/>`);
      return { svg: o + yAxis(y, m.l, 0, tt('Frekuensi', 'Frequency')) + xAxisLin(x, H - m.b, fname(ms)) };
    }
    if (kind === 'scatter' || kind === 'bubble') {
      const mx = meas[0], my = meas[1], ms = kind === 'bubble' ? (ST.size || meas[2]) : ST.size;
      const pts = D.rows.map(r => ({ x: num(r[mx.f]), y: num(r[my.f]), s: ms ? num(r[ms.f]) : 1, c: cd ? String(r[cd.f] ?? '—') : '', r })).filter(p => isFinite(p.x) && isFinite(p.y));
      if (!pts.length) return null;
      const x = lin(Math.min(...pts.map(p => p.x)), Math.max(...pts.map(p => p.x)), m.l, W - m.r), y = lin(Math.min(...pts.map(p => p.y)), Math.max(...pts.map(p => p.y)), H - m.b, m.t);
      const smax = Math.max(...pts.map(p => p.s).filter(isFinite), 1), rad = p => ms ? 2 + Math.sqrt(Math.max(p.s, 0) / smax) * 16 : 3;
      pts.sort((a, b) => rad(b) - rad(a)).forEach(p => o += `<circle cx="${x(p.x)}" cy="${y(p.y)}" r="${rad(p)}" fill="${cd ? colorOf(p.c) : P[0]}" fill-opacity="${ms ? .55 : .85}" stroke="${ms ? '#fff' : 'none'}" stroke-width=".6"/>` + (ST.label ? T(x(p.x) + rad(p) + 2, y(p.y) + 3, p.r[ST.label.f], { fs: ST.fs - 2 }) : ''));
      if (!cd && pts.length > 2) { const n = pts.length, sx = pts.reduce((a, p) => a + p.x, 0), sy = pts.reduce((a, p) => a + p.y, 0), sxx = pts.reduce((a, p) => a + p.x * p.x, 0), sxy = pts.reduce((a, p) => a + p.x * p.y, 0), b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n;
        if (isFinite(b)) o += `<path d="M${x(x.lo)} ${y(a + b * x.lo)}L${x(x.hi)} ${y(a + b * x.hi)}" stroke="#000" stroke-dasharray="4 3" clip-path="url(#psClip)"/>`; }
      return { svg: `<clipPath id="psClip"><rect x="${m.l}" y="${m.t}" width="${iw()}" height="${ih()}"/></clipPath>` + o + yAxis(y, m.l, 0, fname(my)) + xAxisLin(x, H - m.b, fname(mx)) + leg() };
    }
    if (kind === 'box') {
      const ms = meas[0], gd = dims[0], keys = gd ? uniq(D.rows.map(r => String(r[gd.f] ?? '—'))) : [fname(ms)];
      const st = keys.map(k => { const v = D.rows.filter(r => !gd || String(r[gd.f] ?? '—') === k).map(r => num(r[ms.f])).filter(isFinite).sort((a, b) => a - b); const q = p => { if (!v.length) return NaN; const i = (v.length - 1) * p, lo = Math.floor(i); return v[lo] + (v[Math.ceil(i)] - v[lo]) * (i - lo); }; const q1 = q(.25), q3 = q(.75), iq = q3 - q1, lo = v.find(x => x >= q1 - 1.5 * iq), hi = [...v].reverse().find(x => x <= q3 + 1.5 * iq); return { k, q1, q3, md: q(.5), lo, hi, out: v.filter(x => x < lo || x > hi) }; });
      const all = D.rows.map(r => num(r[ms.f])).filter(isFinite), y = lin(Math.min(...all), Math.max(...all), H - m.b, m.t), x = band(keys, m.l, W - m.r, .45);
      st.forEach((s, i) => { if (!isFinite(s.md)) return; const c = x(s.k), cx = c + x.bw / 2, col = P[i % P.length];
        o += `<path d="M${cx} ${y(s.hi)}V${y(s.q3)}M${cx} ${y(s.q1)}V${y(s.lo)}M${cx - x.bw * .25} ${y(s.hi)}h${x.bw * .5}M${cx - x.bw * .25} ${y(s.lo)}h${x.bw * .5}" stroke="#000"/><rect x="${c}" y="${y(s.q3)}" width="${x.bw}" height="${Math.max(1, y(s.q1) - y(s.q3))}" fill="${col}" fill-opacity=".75" stroke="#000"/><path d="M${c} ${y(s.md)}h${x.bw}" stroke="#000" stroke-width="2"/>` + s.out.map(v => `<circle cx="${cx}" cy="${y(v)}" r="2.4" fill="none" stroke="#000"/>`).join(''); });
      return { svg: o + yAxis(y, m.l, 0, fname(ms)) + xAxisBand(x, keys, H - m.b, m.l, W - m.r, gd ? fname(gd) : '') };
    }
    const d0 = dims[0], ms0 = meas[0];
    if (kind === 'pie' || kind === 'donut' || kind === 'tree' || kind === 'pack') {
      const g = group([d0], [ms0]).filter(x => x.v[0] > 0).sort((a, b) => b.v[0] - a.v[0]), tot = g.reduce((s, x) => s + x.v[0], 0); if (!g.length) return null;
      const col = i => P[i % P.length], lg = legend(g.slice(0, 18).map((x, i) => [x.key[0], col(i)]), W - 170, m.t + 14) + T(W - 170, m.t + 4, fname(d0), { b: 1 });
      if (kind === 'pie' || kind === 'donut') {
        const cx = (W - 170) / 2, cy = H / 2, R = Math.min(cx - 20, cy - 20), r0 = kind === 'donut' ? R * .55 : 0; let a = -Math.PI / 2;
        g.forEach((x, i) => { const da = x.v[0] / tot * Math.PI * 2, a1 = a + da, L = da > Math.PI ? 1 : 0, p = (r, t) => `${cx + r * Math.cos(t)} ${cy + r * Math.sin(t)}`;
          o += `<path d="M${p(R, a)}A${R} ${R} 0 ${L} 1 ${p(R, a1)}${r0 ? `L${p(r0, a1)}A${r0} ${r0} 0 ${L} 0 ${p(r0, a)}` : `L${cx} ${cy}`}Z" fill="${col(i)}" stroke="#fff" stroke-width="1.2"/>`;
          if (ST.vals || ST.label) { const mid = a + da / 2, rr = (R + r0) / 2 || R * .62; o += T(cx + rr * Math.cos(mid), cy + rr * Math.sin(mid) + 4, (x.v[0] / tot * 100).toFixed(1).replace('.', ',') + '%', { a: 'middle', fs: ST.fs - 1 }); } a = a1; });
        if (kind === 'donut') o += T(cx, cy + 5, fmt(tot), { a: 'middle', b: 1, fs: ST.fs + 4 });
        return { svg: o + lg };
      }
      if (kind === 'tree') {
        // squarified treemap sederhana (irisan bergantian)
        const rects = []; const lay = (items, x, y, w, h) => { if (!items.length) return; if (items.length === 1) { rects.push({ it: items[0], x, y, w, h }); return; } const s = items.reduce((a, b) => a + b.v[0], 0); let acc = 0, i = 0; while (i < items.length - 1 && acc + items[i].v[0] < s / 2) acc += items[i++].v[0]; if (!i) acc = items[i++].v[0]; const f = acc / s; if (w >= h) { lay(items.slice(0, i), x, y, w * f, h); lay(items.slice(i), x + w * f, y, w * (1 - f), h); } else { lay(items.slice(0, i), x, y, w, h * f); lay(items.slice(i), x, y + h * f, w, h * (1 - f)); } };
        lay(g, 4, 4, W - 8, H - 8); rects.forEach(({ it, x, y, w, h }) => { const i = g.indexOf(it); o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col(i)}" stroke="#fff" stroke-width="1.5"/>`; if (w > 50 && h > 26) o += `<text x="${x + 6}" y="${y + 16}" font-size="${ST.fs}" fill="#fff">${esc(it.key[0])}</text>` + `<text x="${x + 6}" y="${y + 30}" font-size="${ST.fs - 1}" fill="#fff" opacity=".85">${fmt(it.v[0])}</text>`; });
        return { svg: o };
      }
      // gelembung terkemas: penempatan spiral rakus
      const mx = Math.max(...g.map(x => x.v[0])), placed = [], Rm = Math.min(W - 170, H) * .2;
      g.forEach((x, i) => { const r = Math.max(4, Math.sqrt(x.v[0] / mx) * Rm); let a = 0, d = 0, px = 0, py = 0; for (let k = 0; k < 4000; k++) { px = Math.cos(a) * d; py = Math.sin(a) * d; if (placed.every(p => Math.hypot(p.x - px, p.y - py) >= p.r + r + 2)) break; a += .35; d += .35; } placed.push({ x: px, y: py, r, i, it: x }); });
      const cx = (W - 170) / 2, cy = H / 2; placed.forEach(p => { o += `<circle cx="${cx + p.x}" cy="${cy + p.y}" r="${p.r}" fill="${col(p.i)}" fill-opacity=".85"/>`; if (p.r > 22) o += T(cx + p.x, cy + p.y + 4, String(p.it.key[0]).slice(0, Math.floor(p.r / 4)), { a: 'middle', fs: ST.fs - 1 }); });
      return { svg: o + lg };
    }
    // batang/garis/area/peluru/gantt/lolipop/sumbu ganda/bertumpuk/berdampingan
    const second = cd || dims[1];
    if ((kind === 'stack' || kind === 'side' || kind === 'line' || kind === 'area') && second && second !== d0) {
      const g = group([d0, second], [ms0]), ks = uniq(g.map(x => x.key[0])), ss = uniq(g.map(x => x.key[1])), cell = new Map(g.map(x => [x.key[0] + '\u0001' + x.key[1], x.v[0]]));
      const sc = k => P[ss.indexOf(k) % P.length]; if (!cd) m.r = 16 + Math.min(170, 24 + Math.max(...ss.map(s => s.length)) * ST.fs * .58);
      const lg2 = legend(ss.slice(0, 18).map(k => [k, sc(k)]), W - m.r + 10, m.t + 14, kind === 'line' ? 'line' : 'rect') + T(W - m.r + 10, m.t + 4, fname(second), { b: 1 });
      const tots = ks.map(k => ss.reduce((s, z) => s + (cell.get(k + '\u0001' + z) || 0), 0));
      const vmax = kind === 'stack' || kind === 'area' ? Math.max(...tots) : Math.max(...[...cell.values()].filter(isFinite));
      const y = lin(Math.min(0, ...[...cell.values()].filter(isFinite)), vmax, H - m.b, m.t), x = band(ks, m.l, W - m.r, kind === 'line' || kind === 'area' ? 0 : .25);
      if (kind === 'stack') ks.forEach(k => { let acc = 0; ss.forEach(z => { const v = cell.get(k + '\u0001' + z) || 0; if (!v) return; o += `<rect x="${x(k)}" y="${y(acc + v)}" width="${x.bw}" height="${y(acc) - y(acc + v)}" fill="${sc(z)}" stroke="#fff" stroke-width=".6"/>`; acc += v; }); });
      if (kind === 'side') ks.forEach(k => { const bw = x.bw / ss.length; ss.forEach((z, j) => { const v = cell.get(k + '\u0001' + z); if (!isFinite(v)) return; o += `<rect x="${x(k) + j * bw}" y="${y(Math.max(v, 0))}" width="${bw - .5}" height="${Math.abs(y(v) - y(0))}" fill="${sc(z)}"/>`; }); });
      if (kind === 'line') ss.forEach(z => { const p = ks.map(k => [x(k) + x.bw / 2, cell.get(k + '\u0001' + z)]).filter(q => isFinite(q[1])); o += `<path d="M${p.map(q => q[0] + ' ' + y(q[1])).join('L')}" fill="none" stroke="${sc(z)}" stroke-width="1.8"/>` + p.map(q => `<circle cx="${q[0]}" cy="${y(q[1])}" r="2.6" fill="${sc(z)}"/>`).join(''); });
      if (kind === 'area') { const base = ks.map(() => 0); ss.forEach(z => { const top = ks.map((k, i) => base[i] + (cell.get(k + '\u0001' + z) || 0)); o += `<path d="M${ks.map((k, i) => (x(k) + x.bw / 2) + ' ' + y(top[i])).join('L')}L${[...ks].reverse().map((k, i) => (x(k) + x.bw / 2) + ' ' + y(base[ks.length - 1 - i])).join('L')}Z" fill="${sc(z)}" fill-opacity=".85" stroke="#fff" stroke-width=".6"/>`; top.forEach((v, i) => base[i] = v); }); }
      return { svg: o + yAxis(y, m.l, 0, plabel(ms0)) + xAxisBand(x, ks, H - m.b, m.l, W - m.r, fname(d0)) + lg2 };
    }
    if (kind === 'side' && meas.length >= 2) {
      const g = group([d0], meas), ks = g.map(x => x.key[0]); m.r = 150; const vals = g.flatMap(x => x.v).filter(isFinite), y = lin(Math.min(0, ...vals), Math.max(...vals), H - m.b, m.t), x = band(ks, m.l, W - m.r, .25), bw = x.bw / meas.length;
      g.forEach(r => meas.forEach((p, j) => { const v = r.v[j]; if (isFinite(v)) o += `<rect x="${x(r.key[0]) + j * bw}" y="${y(Math.max(v, 0))}" width="${bw - .5}" height="${Math.abs(y(v) - y(0))}" fill="${P[j % P.length]}"/>`; }));
      return { svg: o + yAxis(y, m.l, 0, '') + xAxisBand(x, ks, H - m.b, m.l, W - m.r, fname(d0)) + legend(meas.map((p, j) => [plabel(p), P[j % P.length]]), W - 140, m.t + 4) };
    }
    const g = group([d0], meas); let ks = g.map(x => x.key[0]); const u = uniq(ks); g.sort((a, b) => u.indexOf(a.key[0]) - u.indexOf(b.key[0])); ks = g.map(x => x.key[0]);
    if (kind === 'hbar' || kind === 'lolli' || kind === 'bullet' || kind === 'gantt') {
      const lw = Math.min(220, 16 + Math.max(...ks.map(s => String(s).length)) * ST.fs * .58); m.l = lw;
      const y = band(ks, m.t, H - m.b, .3);
      if (kind === 'gantt') { const st = g.map(r => r.v[0]), du = g.map(r => r.v[1]), x = lin(Math.min(...st), Math.max(...st.map((s, i) => s + du[i])), m.l, W - m.r);
        g.forEach((r, i) => o += `<rect x="${x(st[i])}" y="${y(r.key[0])}" width="${Math.max(1, x(st[i] + du[i]) - x(st[i]))}" height="${y.bw}" fill="${P[i % P.length]}"/>`);
        return { svg: o + yAxisBand(y, ks, m.l, m.t, H - m.b, '') + xAxisLin(x, H - m.b, `${plabel(meas[0])} + ${plabel(meas[1])}`) }; }
      const vs = g.flatMap(r => kind === 'bullet' ? r.v.slice(0, 2) : [r.v[0]]).filter(isFinite), x = lin(Math.min(0, ...vs), Math.max(...vs), m.l, W - m.r);
      g.forEach((r, i) => { const v = r.v[0], yy = y(r.key[0]), c = ST.color && !cd ? P[i % P.length] : P[0];
        if (kind === 'hbar') o += `<rect x="${x(Math.min(0, v))}" y="${yy}" width="${Math.abs(x(v) - x(0))}" height="${y.bw}" fill="${c}"/>` + val(x(v) + 4, yy + y.bw / 2 + 4, v, 'start');
        if (kind === 'lolli') o += `<path d="M${x(0)} ${yy + y.bw / 2}H${x(v)}" stroke="${c}" stroke-width="1.6"/><circle cx="${x(v)}" cy="${yy + y.bw / 2}" r="${Math.max(3.5, y.bw * .22)}" fill="${c}"/>` + val(x(v) + 8, yy + y.bw / 2 + 4, v, 'start');
        if (kind === 'bullet') { const tg = r.v[1]; o += `<rect x="${x(0)}" y="${yy}" width="${x(x.hi) - x(0)}" height="${y.bw}" fill="${shade(P[0], .85)}"/><rect x="${x(0)}" y="${yy + y.bw * .3}" width="${Math.max(0, x(v) - x(0))}" height="${y.bw * .4}" fill="${P[0]}"/>` + (isFinite(tg) ? `<path d="M${x(tg)} ${yy + 2}V${yy + y.bw - 2}" stroke="#000" stroke-width="2"/>` : ''); } });
      return { svg: o + yAxisBand(y, ks, m.l, m.t, H - m.b, '') + xAxisLin(x, H - m.b, kind === 'bullet' ? `${plabel(meas[0])} · ${tt('target', 'target')}: ${plabel(meas[1])}` : plabel(ms0)) };
    }
    if (kind === 'dual') {
      m.r = 64; const x = band(ks, m.l, W - m.r, 0), a = g.map(r => r.v[0]), b = g.map(r => r.v[1]), y1 = lin(Math.min(0, ...a), Math.max(...a), H - m.b, m.t), y2 = lin(Math.min(0, ...b), Math.max(...b), H - m.b, m.t), cx = k => x(k) + x.bw / 2;
      o += `<path d="M${g.map(r => cx(r.key[0]) + ' ' + y1(r.v[0])).join('L')}" fill="none" stroke="${P[0]}" stroke-width="1.8"/><path d="M${g.map(r => cx(r.key[0]) + ' ' + y2(r.v[1])).join('L')}" fill="none" stroke="${P[2]}" stroke-width="1.8" stroke-dasharray="5 3"/>`;
      o += `<path d="M${W - m.r + .5} ${y2(y2.hi)}V${y2(y2.lo)}" stroke="#000"/>` + y2.ticks.map(v => `<path d="M${W - m.r} ${Math.round(y2(v)) + .5}h4" stroke="#000"/>${T(W - m.r + 7, y2(v) + 4, fmt(v))}`).join('') + T(W - 12, (H - m.b + m.t) / 2, plabel(meas[1]), { a: 'middle', r: 90, fs: ST.fs + .5 });
      return { svg: o + yAxis(y1, m.l, 0, plabel(meas[0])) + xAxisBand(x, ks, H - m.b, m.l, W - m.r, fname(d0)) };
    }
    // batang vertikal / garis / area dengan satu seri
    const line = kind === 'line' || kind === 'area', x = band(ks, m.l, W - m.r, line ? 0 : .25), vs = g.map(r => r.v[0]), y = lin(Math.min(0, ...vs.filter(isFinite)), Math.max(...vs.filter(isFinite)), H - m.b, m.t);
    if (kind === 'bar') g.forEach((r, i) => { const v = r.v[0]; if (!isFinite(v)) return; o += `<rect x="${x(r.key[0])}" y="${y(Math.max(v, 0))}" width="${x.bw}" height="${Math.abs(y(v) - y(0))}" fill="${ST.color ? P[i % P.length] : P[0]}"/>` + val(x(r.key[0]) + x.bw / 2, y(Math.max(v, 0)) - 4, v); });
    else { const p = g.map(r => [x(r.key[0]) + x.bw / 2, r.v[0]]).filter(q => isFinite(q[1]));
      if (kind === 'area') o += `<path d="M${p[0][0]} ${y(0)}L${p.map(q => q[0] + ' ' + y(q[1])).join('L')}L${p[p.length - 1][0]} ${y(0)}Z" fill="${P[0]}" fill-opacity=".35"/>`;
      o += `<path d="M${p.map(q => q[0] + ' ' + y(q[1])).join('L')}" fill="none" stroke="${P[0]}" stroke-width="1.8"/>` + p.map(q => `<circle cx="${q[0]}" cy="${y(q[1])}" r="2.8" fill="${P[0]}"/>` + val(q[0], y(q[1]) - 7, q[1])).join(''); }
    return { svg: o + yAxis(y, m.l, 0, plabel(ms0)) + xAxisBand(x, ks, H - m.b, m.l, W - m.r, fname(d0)) };
  }

  // ---------- antarmuka ----------
  let pg;
  const pill = (p, where, i) => `<span class="ps-pill ${isM(p) ? 'm' : 'd'}" data-w="${where}" data-i="${i}" draggable="true">${isM(p) ? `<button class="ps-agg" title="${tt('Ganti agregasi', 'Change aggregation')}">${(p.agg || 'SUM')}</button>` : ''}<b>${esc(fname(p))}</b><button class="ps-x" aria-label="${tt('Hapus', 'Remove')}">×</button></span>`;
  const shelf = (k, l) => `<div class="ps-shelf" data-drop="${k}"><span class="ps-sl">${l}</span><div class="ps-pills">${ST[k].map((p, i) => pill(p, k, i)).join('') || `<i class="ps-ph">${tt('Seret kolom ke sini', 'Drop fields here')}</i>`}</div></div>`;
  const mark = (k, l, ic) => `<div class="ps-mk" data-drop="${k}"><span class="ms">${ic}</span><small>${l}</small>${ST[k] ? pill(ST[k], k, 0) : ''}</div>`;
  function fields() { const all = [...ST.cols, ...ST.rows]; return { dims: all.filter(p => !isM(p)), meas: all.filter(isM), rowsHasDim: ST.rows.some(p => !isM(p)), colorDim: ST.color && !isM(ST.color) ? ST.color : null }; }
  function render() {
    pg = document.getElementById('pg-editor'); if (!pg) return; document.body.classList.remove('ownside');
    load();
    const F = fields(), nd = F.dims.length + (F.colorDim && !F.dims.includes(F.colorDim) ? 1 : 0), nm = F.meas.length;
    const chart = ST.chart === 'auto' ? auto(F.dims.length, nm, F.rowsHasDim) : ST.chart;
    const fl = D.hdr.map((h, i) => ({ h, i, m: D.types[i] === 'm' }));
    const ok = CH().find(c => c[0] === chart)?.[3](nd, nm);
    let out = null; if (D.hdr.length && ok) { try { out = draw(chart, F); } catch (e) { console.warn(e); } }
    const title = ST.title || (nm || F.dims.length ? [...F.meas.map(plabel), ...F.dims.map(fname)].slice(0, 3).join(tt(' menurut ', ' by ')) : '');
    pg.innerHTML = `<div class="ps">
      <aside class="ps-data"><h4>${tt('Data', 'Data')}</h4>
        <select class="in" id="psSrc">${sources().map(s => `<option value="${s.id}" ${s.id === ST.src ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
        <h5>${tt('Dimensi', 'Dimensions')}</h5><div class="ps-fl">${fl.filter(f => !f.m).map(f => `<span class="ps-f d" draggable="true" data-f="${f.i}"><span class="ms">text_fields</span>${esc(f.h)}</span>`).join('') || `<i class="ps-ph">—</i>`}</div>
        <h5>${tt('Ukuran', 'Measures')}</h5><div class="ps-fl">${fl.filter(f => f.m).map(f => `<span class="ps-f m" draggable="true" data-f="${f.i}"><span class="ms">tag</span>${esc(f.h)}</span>`).join('') || `<i class="ps-ph">—</i>`}</div>
        <p class="ps-hint">${tt('Seret kolom ke Kolom, Baris, atau Marks. Klik dua kali untuk menambah otomatis.', 'Drag fields to Columns, Rows or Marks. Double-click to add automatically.')}</p>
      </aside>
      <section class="ps-main">
        <div class="ps-shelves">${shelf('cols', tt('Kolom', 'Columns'))}${shelf('rows', tt('Baris', 'Rows'))}</div>
        <div class="ps-work">
          <div class="ps-marks"><h5>Marks</h5><select class="in" id="psChart"><option value="auto" ${ST.chart === 'auto' ? 'selected' : ''}>${tt('Otomatis', 'Automatic')}</option>${CH().map(c => `<option value="${c[0]}" ${ST.chart === c[0] ? 'selected' : ''}>${c[1]}</option>`).join('')}</select>
            <div class="ps-mks">${mark('color', tt('Warna', 'Colour'), 'palette')}${mark('size', tt('Ukuran', 'Size'), 'bubble_chart')}${mark('label', tt('Label', 'Label'), 'label')}</div></div>
          <div class="ps-canvas">
            <input class="ps-title" id="psTitle" value="${esc(title)}" placeholder="${tt('Judul grafik', 'Chart title')}">
            <div class="ps-fig" id="psFig">${out ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${out.w || ST.w} ${out.h || ST.h}" width="${out.w || ST.w}" height="${out.h || ST.h}" font-family="${FONT}" font-size="${ST.fs}" fill="#000"><rect width="100%" height="100%" fill="#fff"/>${out.svg}</svg>`
              : `<div class="ps-empty">${!D.hdr.length ? tt('Belum ada data. Isi lembar di menu Data, atau kirim gambar dari halaman analisis.', 'No data yet. Fill a sheet in Data, or send a figure from an analysis page.') : !ok && (nd || nm) ? tt('Kombinasi kolom ini belum cocok untuk ', 'These fields do not fit ') + (CH().find(c => c[0] === chart)?.[1] || '') + ' (' + (CH().find(c => c[0] === chart)?.[2] || '') + ')' : tt('Seret dimensi dan ukuran ke shelf Kolom dan Baris untuk mulai.', 'Drag dimensions and measures onto the Columns and Rows shelves to start.')}</div>`}</div>
          </div>
        </div>
      </section>
      <aside class="ps-side">
        <h4>${tt('Tampilkan', 'Show me')}</h4>
        <div class="ps-show">${CH().map(c => { const en = c[3](nd, nm); return `<button class="${chart === c[0] ? 'on' : ''} ${en ? '' : 'off'}" data-c="${c[0]}" title="${c[1]} · ${c[2]}" ${en ? '' : 'aria-disabled="true"'}><svg viewBox="0 0 32 32" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${ICO[c[0]] || ''}</svg></button>`; }).join('')}</div>
        <p class="ps-need">${(CH().find(c => c[0] === chart) || [])[1] || ''} · <span>${(CH().find(c => c[0] === chart) || [])[2] || ''}</span></p>
        <p class="ps-key">D = ${tt('dimensi', 'dimension')}, U = ${tt('ukuran', 'measure')}</p>
        <h4>${tt('Format', 'Format')}</h4>
        <label>${tt('Palet', 'Palette')}<select class="in" id="psPal">${Object.keys(PALS).map(k => `<option value="${k}" ${ST.pal === k ? 'selected' : ''}>${PALN[k]}</option>`).join('')}</select></label>
        <div class="ps-sw">${PALS[ST.pal].slice(0, 8).map(c => `<i style="background:${c}"></i>`).join('')}</div>
        <label>${tt('Ukuran huruf', 'Font size')}<input class="in" type="number" id="psFs" min="8" max="16" step=".5" value="${ST.fs}"></label>
        <div class="ps-2"><label>${tt('Lebar', 'Width')}<input class="in" type="number" id="psW" min="320" max="1600" step="20" value="${ST.w}"></label><label>${tt('Tinggi', 'Height')}<input class="in" type="number" id="psH" min="200" max="1200" step="20" value="${ST.h}"></label></div>
        <label class="ps-ck"><input type="checkbox" id="psVals" ${ST.vals ? 'checked' : ''}>${tt('Tampilkan nilai', 'Show values')}</label>
        <div class="ps-ex"><button class="btn" data-x="png"><span class="ms">image</span>PNG</button><button class="btn" data-x="svg"><span class="ms">draw</span>SVG</button></div>
        <button class="btn ps-clear" data-x="clear"><span class="ms">restart_alt</span>${tt('Kosongkan', 'Clear')}</button>
      </aside></div>`;
    bind();
  }
  function add(f, where) { const p = { f: +f }; if (D.types[p.f] === 'm') p.agg = 'SUM'; if (['color', 'size', 'label'].includes(where)) ST[where] = p; else ST[where].push(p); }
  function bind() {
    const $ = s => pg.querySelector(s);
    $('#psSrc').onchange = e => { ST.src = e.target.value; ST.cols = []; ST.rows = []; ST.color = ST.size = ST.label = null; render(); };
    $('#psChart').onchange = e => { ST.chart = e.target.value; render(); };
    $('#psPal').onchange = e => { ST.pal = e.target.value; render(); };
    $('#psFs').onchange = e => { ST.fs = Math.max(8, Math.min(16, +e.target.value || 11)); render(); };
    $('#psW').onchange = e => { ST.w = Math.max(320, Math.min(1600, +e.target.value || 760)); render(); };
    $('#psH').onchange = e => { ST.h = Math.max(200, Math.min(1200, +e.target.value || 440)); render(); };
    $('#psVals').onchange = e => { ST.vals = e.target.checked; render(); };
    $('#psTitle').onchange = e => { ST.title = e.target.value; };
    pg.querySelectorAll('.ps-show button').forEach(b => b.onclick = () => { if (b.classList.contains('off')) return; ST.chart = b.dataset.c; render(); });
    pg.querySelectorAll('.ps-f').forEach(el => {
      el.ondragstart = e => e.dataTransfer.setData('text/plain', JSON.stringify({ f: el.dataset.f }));
      el.ondblclick = () => { const m = D.types[+el.dataset.f] === 'm'; add(el.dataset.f, m ? (ST.rows.some(isM) && !ST.cols.some(isM) ? 'cols' : 'rows') : (ST.cols.some(p => !isM(p)) ? 'rows' : 'cols')); render(); };
    });
    pg.querySelectorAll('.ps-pill').forEach(el => {
      el.ondragstart = e => e.dataTransfer.setData('text/plain', JSON.stringify({ from: el.dataset.w, i: +el.dataset.i }));
      const P = () => (['color', 'size', 'label'].includes(el.dataset.w) ? ST[el.dataset.w] : ST[el.dataset.w][+el.dataset.i]);
      el.querySelector('.ps-x').onclick = () => { if (['color', 'size', 'label'].includes(el.dataset.w)) ST[el.dataset.w] = null; else ST[el.dataset.w].splice(+el.dataset.i, 1); render(); };
      const ag = el.querySelector('.ps-agg'); if (ag) ag.onclick = () => { const p = P(); p.agg = AGG[(AGG.indexOf(p.agg || 'SUM') + 1) % AGG.length]; render(); };
    });
    pg.querySelectorAll('[data-drop]').forEach(z => {
      z.ondragover = e => { e.preventDefault(); z.classList.add('hov'); }; z.ondragleave = () => z.classList.remove('hov');
      z.ondrop = e => { e.preventDefault(); z.classList.remove('hov'); let d; try { d = JSON.parse(e.dataTransfer.getData('text/plain')); } catch (er) { return; }
        const to = z.dataset.drop;
        if (d.f != null) add(d.f, to);
        else if (d.from) { const src = ['color', 'size', 'label'].includes(d.from) ? ST[d.from] : ST[d.from][d.i]; if (!src) return; if (['color', 'size', 'label'].includes(d.from)) ST[d.from] = null; else ST[d.from].splice(d.i, 1); if (['color', 'size', 'label'].includes(to)) ST[to] = src; else ST[to].push(src); }
        render(); };
    });
    pg.querySelectorAll('[data-x]').forEach(b => b.onclick = () => {
      const x = b.dataset.x; if (x === 'clear') { Object.assign(ST, { cols: [], rows: [], color: null, size: null, label: null, chart: 'auto', title: '' }); return render(); }
      const svg = pg.querySelector('#psFig svg'); if (!svg) return; const ttl = pg.querySelector('#psTitle').value.trim();
      const W = +svg.getAttribute('width'), H = +svg.getAttribute('height'), th = ttl ? 30 : 0;
      const full = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H + th}" viewBox="0 0 ${W} ${H + th}" font-family="${FONT}"><rect width="100%" height="100%" fill="#fff"/>${ttl ? `<text x="${W / 2}" y="20" text-anchor="middle" font-size="${ST.fs + 3}" font-weight="700">${esc(ttl)}</text>` : ''}<g transform="translate(0,${th})">${svg.innerHTML}</g></svg>`;
      const name = (ttl || 'grafik').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_').slice(0, 60) || 'grafik';
      if (x === 'svg') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([full], { type: 'image/svg+xml' })); a.download = name + '.svg'; a.click(); return; }
      const img = new Image(), k = 3; img.onload = () => { const c = document.createElement('canvas'); c.width = W * k; c.height = (H + th) * k; const g = c.getContext('2d'); g.scale(k, k); g.drawImage(img, 0, 0); const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = name + '.png'; a.click(); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(full);
    });
  }
  // ganti editor Ploots Click yang tersemat dengan Plot studio
  function hook() {
    try { window.renderEditor = function () { try { if (ED.pending != null && ED.lib[ED.pending]?.data) { ST.src = 'fig' + ED.pending; ST.cols = []; ST.rows = []; ED.pending = null; } } catch (e) { } render(); }; } catch (e) { }
    if ((location.hash || '').slice(1).split('/')[0] === 'editor') window.renderEditor();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
  window.ebStudio = { render, ST };
})();
