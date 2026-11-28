/* Biomet Indeks — analisis indeks keanekaragaman (Plotly + jStat + SheetJS) */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- state ---------- */
const S = { hdr: [], raw: [], wb: null, file: '', sample: false, rows: [], units: [], sps: [], comm: new Map(), tot: new Map(), res: [], all: null, inp: [], uLab: 'Plot', sLab: 'Spesies' };
let page = 'home', srt = { k: 'u', d: 1 };

const PALS = {
  'GFW': ['#B2D06B', '#8DB41C', '#E8A0A8', '#E6DC9A', '#A8CF5A', '#6F9A12', '#D9777F', '#00A2E8'],
  'Viridis': ['#440154', '#482878', '#3E4989', '#31688E', '#26828E', '#1F9E89', '#35B779', '#6DCD59', '#B4DE2C', '#FDE725'],
  'Viridis hijau': ['#0B3D2E', '#14634A', '#1F8A5F', '#2FA86E', '#52C17C', '#7ED68B', '#A9E39A', '#D0EEA8', '#EAF7B5', '#FDE725'],
  'Plasma': ['#0D0887', '#4B03A1', '#7D03A8', '#A52C99', '#CC4778', '#E56B5D', '#F89441', '#FDB32F', '#FCD225', '#F0F921'],
  'Magma': ['#000004', '#180F3E', '#451077', '#721F81', '#9F2F7F', '#CD4071', '#F1605D', '#FD9567', '#FEC98D', '#FCFDBF'],
  'Inferno': ['#000004', '#1B0C42', '#4B0C6B', '#781C6D', '#A52C60', '#CF4446', '#ED6925', '#FB9A06', '#F7D03C', '#FCFFA4'],
  'Cividis': ['#00204D', '#123570', '#3B496C', '#575D6D', '#707173', '#8A8678', '#A59C74', '#C3B369', '#E1CC55', '#FFEA46'],
  'Mako': ['#0B0405', '#2B1C3A', '#3B2F5C', '#3A4A7F', '#3568A0', '#3487A6', '#35A4AA', '#5DC0AD', '#A0DBB8', '#DEF5E5'],
  'Hijau hutan': ['#1B5E20', '#43A047', '#9CCC65', '#F9A825', '#8D6E63', '#00838F', '#6A1B9A', '#C62828'],
  'Hijau–biru': ['#084081', '#0868AC', '#2B8CBE', '#4EB3D3', '#7BCCC4', '#A8DDB5', '#CCEBC5', '#E0F3DB'],
  'Tanah': ['#3B2F2F', '#6B4F3A', '#8D6E63', '#B08968', '#D4A373', '#CCD5AE', '#A3B18A', '#588157', '#3A5A40', '#1B4332'],
  'Turbo': ['#30123B', '#4662D7', '#36AAF9', '#1AE4B6', '#72FE5E', '#C7EF34', '#FABA39', '#F66B19', '#CB2A04', '#7A0403'],
  'Okabe-Ito': ['#0072B2', '#E69F00', '#009E73', '#D55E00', '#CC79A7', '#56B4E9', '#F0E442', '#000000'],
  'Tableau': ['#4E79A7', '#F28E2B', '#E15759', '#76B7B2', '#59A14F', '#EDC948', '#B07AA1', '#FF9DA7', '#9C755F', '#BAB0AC'],
  'Set2': ['#66C2A5', '#FC8D62', '#8DA0CB', '#E78AC3', '#A6D854', '#FFD92F', '#E5C494', '#B3B3B3'],
  'Dark2': ['#1B9E77', '#D95F02', '#7570B3', '#E7298A', '#66A61E', '#E6AB02', '#A6761D', '#666666'],
  'Paired': ['#A6CEE3', '#1F78B4', '#B2DF8A', '#33A02C', '#FB9A99', '#E31A1C', '#FDBF6F', '#FF7F00', '#CAB2D6', '#6A3D9A'],
  'Pastel': ['#B3CDE3', '#CCEBC5', '#DECBE4', '#FED9A6', '#FFFFCC', '#E5D8BD', '#FDDAEC', '#F2F2F2'],
  'Hitam putih': ['#000000', '#333333', '#555555', '#777777', '#999999', '#BBBBBB', '#CCCCCC', '#EEEEEE'],
  'Kustom': ['#B2D06B', '#8DB41C', '#E8A0A8', '#E6DC9A', '#6F9A12', '#00A2E8', '#8D6E63', '#444444']
};
const ST = { font: "'Segoe UI', system-ui, sans-serif", fs: 12, pal: 'GFW', grid: false };
const CAT0 = { r: '#E8A0A8', s: '#E6DC9A', t: '#8DB41C' };
let CAT = { ...CAT0 };
const MS = { by: 'sp', fil: '', sz: 6, refit: true };
const mainC = i => ST.pal === 'GFW' ? ['#B2D06B', '#8DB41C', '#6F9A12'][i] : colN(i, 3);
const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 };
function applyCat() {
  CAT = ST.pal === 'GFW' ? { ...CAT0 } : { r: colN(0, 3), s: colN(1, 3), t: colN(2, 3) };
  const st = document.documentElement.style;
  ['r', 's', 't'].forEach(k => { st.setProperty('--tg-' + k, CAT[k]); st.setProperty('--tgt-' + k, lum(CAT[k]) > .6 ? '#222' : '#fff') });
}

/* ---------- helpers ---------- */
const fmt = (v, d = 3) => v == null || !isFinite(v) ? '–' : (+v).toFixed(d);
const cell = v => typeof v === 'number' ? (Number.isInteger(v) ? v : fmt(v)) : (v == null || v === '' ? '–' : v);
const nat = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sum = a => a.reduce((x, y) => x + y, 0);
const num = v => { if (v == null || v === '') return null; if (typeof v === 'number') return isFinite(v) ? v : null; const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null };
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400) }
function status(m) { $('#stMsg').textContent = m }
function hcat(h) { return h == null || !isFinite(h) ? null : h < 1 ? [t('Rendah'), 'r'] : h <= 3 ? [t('Sedang'), 's'] : [t('Tinggi'), 't'] }
const tag = h => { const c = hcat(h); return c ? `<span class="tg ${c[1]}">${c[0]}</span>` : '–' };
function dstr(v) { if (v == null || v === '') return ''; if (v instanceof Date) return v.toISOString().slice(0, 10); return String(v) }

/* ---------- indices ---------- */
function idx(m) {
  const a = [...m.values()].filter(v => v > 0), N = sum(a), Sn = a.length;
  if (!N) return { N: 0, S: 0, H: null, Hm: null, E: null, D: null, G: null, I: null, M: null, Mn: null, B: null, C: null, k: '–' };
  const H = -sum(a.map(v => v / N * Math.log(v / N))), D = sum(a.map(v => (v / N) ** 2));
  const ints = a.map(Math.round), f1 = ints.filter(v => v === 1).length, f2 = ints.filter(v => v === 2).length;
  const C = Sn + (f2 > 0 ? f1 * f1 / (2 * f2) : f1 * (f1 - 1) / 2);
  const c = hcat(H);
  return { N, S: Sn, H, Hm: Sn > 1 ? Math.log(Sn) : null, E: Sn > 1 ? H / Math.log(Sn) : null, D, G: 1 - D, I: 1 / D, M: Sn > 1 && N > 1 ? (Sn - 1) / Math.log(N) : null, Mn: Sn / Math.sqrt(N), B: Math.max(...a) / N, C, k: c ? c[0] : '–' };
}
function hill(m, q) {
  const a = [...m.values()].filter(v => v > 0), N = sum(a), p = a.map(v => v / N);
  if (!N) return null;
  if (Math.abs(q - 1) < 1e-9) return Math.exp(-sum(p.map(x => x * Math.log(x))));
  return Math.pow(sum(p.map(x => Math.pow(x, q))), 1 / (1 - q));
}
function rarefy(m, n) { // Hurlbert expected species in sample of n individuals
  const a = [...m.values()].map(Math.round).filter(v => v > 0), N = sum(a);
  if (n > N) return null;
  let e = 0;
  for (const Ni of a) {
    if (N - Ni < n) { e += 1; continue }
    let r = 1;
    for (let j = 0; j < n; j++) r *= (N - Ni - j) / (N - j);
    e += 1 - r;
  }
  return e;
}
function calcINP() {
  const tot = new Map(), fr = new Map(), dom = new Map();
  let N = 0, hasD = false;
  S.rows.forEach(r => {
    tot.set(r.s, (tot.get(r.s) || 0) + r.n); N += r.n;
    if (!fr.has(r.s)) fr.set(r.s, new Set()); fr.get(r.s).add(r.u);
    if (r.d > 0) { hasD = true; dom.set(r.s, (dom.get(r.s) || 0) + Math.PI / 4 * (r.d / 100) ** 2 * r.n) }
  });
  const nU = S.units.length || 1, area = +$('#aArea').value || 0;
  const keys = [...tot.keys()], F = keys.map(k => fr.get(k).size / nU), sF = sum(F), sD = sum(keys.map(k => dom.get(k) || 0));
  const rows = keys.map((k, i) => {
    const KR = 100 * tot.get(k) / N, FR = 100 * F[i] / sF, DR = hasD && sD ? 100 * (dom.get(k) || 0) / sD : null;
    return { Spesies: k, Jumlah: tot.get(k), K: area > 0 ? tot.get(k) / (area * nU) : null, KR, F: F[i], FR, D: hasD ? (dom.get(k) || 0) / (area > 0 ? area * nU : 1) : null, DR, INP: KR + FR + (DR || 0) };
  }).sort((a, b) => b.INP - a.INP);
  return { rows, hasD, area };
}

/* ---------- statistics (jStat) ---------- */
function desc(arr) {
  const a = arr.filter(v => v != null && isFinite(v)), n = a.length;
  if (!n) return null;
  const mean = jStat.mean(a), sd = n > 1 ? jStat.stdev(a, true) : null, se = sd == null ? null : sd / Math.sqrt(n);
  const t = n > 1 ? jStat.studentt.inv(0.975, n - 1) : null;
  return { n, mean, sd, se, lo: se == null ? null : mean - t * se, hi: se == null ? null : mean + t * se, min: Math.min(...a), med: jStat.median(a), max: Math.max(...a) };
}
function hutch(m1, m2) {
  const f = m => { const a = [...m.values()].filter(v => v > 0), N = sum(a), p = a.map(v => v / N), Sn = a.length, H = -sum(p.map(x => x * Math.log(x))), s2 = sum(p.map(x => x * Math.log(x) ** 2)); return { N, S: Sn, H, v: (s2 - H * H) / N + (Sn - 1) / (2 * N * N) } };
  const A = f(m1), B = f(m2), v = A.v + B.v, t = (A.H - B.H) / Math.sqrt(v), df = v * v / (A.v ** 2 / A.N + B.v ** 2 / B.N);
  return { A, B, t, df, p: 2 * (1 - jStat.studentt.cdf(Math.abs(t), df)) };
}
const IDX_VARS = [['N', 'N'], ['S', 'S'], ['H', 'H′'], ['E', 'E'], ['G', '1−D'], ['M', 'Margalef']];
function corrMat() {
  const rs = S.res.filter(r => r.N > 0), out = [];
  IDX_VARS.forEach(([a]) => IDX_VARS.forEach(([b]) => {
    const p = rs.filter(r => r[a] != null && r[b] != null);
    const x = p.map(r => r[a]), y = p.map(r => r[b]), n = p.length;
    let r = null, pv = null;
    if (n >= 3 && jStat.stdev(x, true) > 0 && jStat.stdev(y, true) > 0) {
      r = jStat.corrcoeff(x, y);
      pv = Math.abs(r) >= 1 ? 0 : 2 * (1 - jStat.studentt.cdf(Math.abs(r * Math.sqrt((n - 2) / (1 - r * r))), n - 2));
    }
    out.push({ a, b, r, p: pv, n });
  }));
  return out;
}
function simMat(metric) {
  const U = S.units, M = U.map(u => S.comm.get(u)), sp = S.sps;
  return U.map((_, i) => U.map((_, j) => {
    const x = sp.map(s => M[i].get(s) || 0), y = sp.map(s => M[j].get(s) || 0);
    if (metric === 'bc') { const d = sum(x.map((v, k) => v + y[k])); return d ? 1 - sum(x.map((v, k) => Math.abs(v - y[k]))) / d : null }
    const a = x.filter(v => v > 0).length, b = y.filter(v => v > 0).length, c = x.filter((v, k) => v > 0 && y[k] > 0).length;
    return metric === 'sor' ? (a + b ? 2 * c / (a + b) : null) : (a + b - c ? c / (a + b - c) : null);
  }));
}

/* ---------- file parsing ---------- */
function parseCSV(t) {
  t = t.replace(/^\uFEFF/, '');
  const first = t.split(/\r?\n/, 1)[0], cnt = c => (first.match(new RegExp(c === '\t' ? '\t' : '\\' + c, 'g')) || []).length;
  const d = [',', ';', '\t'].sort((a, b) => cnt(b) - cnt(a))[0];
  const out = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++ } else q = false } else c += ch }
    else if (ch === '"') q = true;
    else if (ch === d) { r.push(c); c = '' }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); out.push(r); r = []; c = '' }
    else c += ch;
  }
  if (c !== '' || r.length) { r.push(c); out.push(r) }
  return out.filter(r => r.some(x => x.trim() !== '')).map(r => r.map(x => {
    const s = x.trim(); if (s === '') return null;
    const n = d === ',' ? s : s.replace(',', '.');
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(n) ? +n : s;
  }));
}
function setMatrix(a) {
  if (!a.length) { toast(t('Berkas kosong')); return }
  let hi = a.findIndex((r, i) => r.filter(x => typeof x === 'string' && x.trim()).length >= 3 && a[i + 1] && a[i + 1].some(x => x != null));
  if (hi < 0) hi = 0;
  S.hdr = a[hi].map((h, i) => h == null || h === '' ? 'Kolom ' + (i + 1) : String(h).trim());
  S.raw = a.slice(hi + 1).filter(r => r.some(x => x != null && x !== ''));
  fillMap(); build();
}
function loadSheet(n) { setMatrix(XLSX.utils.sheet_to_json(S.wb.Sheets[n], { header: 1, raw: true, defval: null })) }
function readFile(f) {
  const rd = new FileReader(), ext = f.name.split('.').pop().toLowerCase();
  S.file = f.name; S.sample = false; $('#mFmt').value = 'long';
  if (['csv', 'tsv', 'txt'].includes(ext)) {
    rd.onload = () => { S.wb = null; $('#mSheet').innerHTML = '<option>' + esc(f.name) + '</option>'; setMatrix(parseCSV(rd.result)) };
    rd.readAsText(f);
  } else {
    rd.onload = () => {
      try {
        S.wb = XLSX.read(rd.result, { type: 'array', cellDates: true });
        $('#mSheet').innerHTML = S.wb.SheetNames.map(n => `<option>${esc(n)}</option>`).join('');
        const g = S.wb.SheetNames.find(n => /individu|data|matriks|kelimpahan/i.test(n)) || S.wb.SheetNames[0];
        $('#mSheet').value = g; loadSheet(g);
      } catch (e) { toast(t('Gagal membaca berkas: ') + e.message) }
    };
    rd.readAsArrayBuffer(f);
  }
}

/* ---------- mapping & build ---------- */
const MAP = ['mU', 'mS', 'mN', 'mD', 'mLat', 'mLon'];
const RX = { mU: /plot|petak|site|lokasi|transek|unit|sampel|stasiun/i, mS: /spesies|species|jenis|taxon|strata|kategori|nama|famili/i, mN: /jumlah|count|abund|kelimpahan|^n$/i, mD: /dbh|diameter|^dia/i, mLat: /^lat(itude)?$|lintang|latitude/i, mLon: /^(lon|lng|long|longitude)$|bujur|longitude/i, mE: /elevasi|elevation|altitude|ketinggian|^alt$|mdpl|^dpl$/i };
function fillMap() {
  MAP.forEach(id => {
    const s = $('#' + id);
    s.innerHTML = `<option value="-1">${t('— tidak ada —')}</option>` + S.hdr.map((h, k) => `<option value="${k}">${esc(h)}</option>`).join('');
    const k = S.hdr.findIndex(h => RX[id].test(h));
    s.value = k < 0 ? (id === 'mU' ? 0 : -1) : k;
  });
  if (S.hdr.length > 2 && S.raw.length) {
    const sampleN = S.raw.slice(0, 30), numCols = S.hdr.filter((_, k) => sampleN.filter(r => typeof r[k] === 'number').length >= sampleN.length * .6).length;
    const first = S.hdr.findIndex((_, k) => $('#mU').value == k);
    if ($('#mS').value == -1 && numCols >= S.hdr.length - 2 && first >= 0) $('#mFmt').value = 'wide';
  }
  fmtUI();
}
function fmtUI() { const w = $('#mFmt').value === 'wide'; ['mS', 'mN', 'mD', 'mLat', 'mLon'].forEach(id => $('#' + id).closest('.fld').style.display = w ? 'none' : ''); $('#aArea').closest('.fld').style.display = w ? 'none' : '' }
function build() {
  const iU = +$('#mU').value, ign = $('#mIgn').checked, wide = $('#mFmt').value === 'wide', rows = [];
  S.uLab = iU >= 0 ? S.hdr[iU] : t('Plot');
  if (wide) {
    const cols = S.hdr.map((h, k) => k).filter(k => k !== iU && S.raw.filter(r => typeof r[k] === 'number').length >= S.raw.length * .5);
    S.sLab = t('Spesies');
    S.raw.forEach(r => {
      const u = String(iU >= 0 ? r[iU] ?? '' : '').trim();
      if (ign && (u === '' || u === '-')) return;
      cols.forEach(k => { const v = +r[k]; if (v > 0) rows.push({ u, s: S.hdr[k], n: v, d: 0 }) });
    });
  } else {
    const iS = +$('#mS').value, iN = +$('#mN').value, iD = +$('#mD').value, iLat = +$('#mLat').value, iLon = +$('#mLon').value, iE = S.hdr.findIndex(h => RX.mE.test(h));
    S.sLab = iS >= 0 ? S.hdr[iS] : t('Spesies');
    S.raw.forEach(r => {
      const u = String(iU >= 0 ? r[iU] ?? '' : '').trim(), s = String(iS >= 0 ? r[iS] ?? '' : '').trim();
      if (!s || (ign && (u === '' || u === '-'))) return;
      let n = 1; if (iN >= 0) { const v = +r[iN]; if (r[iN] != null && isFinite(v)) { if (v <= 0) return; n = v } }
      rows.push({ u: u || '-', s, n, d: iD >= 0 ? (+r[iD] || 0) : 0, lat: iLat >= 0 ? num(r[iLat]) : null, lon: iLon >= 0 ? num(r[iLon]) : null, e: iE >= 0 ? num(r[iE]) : null, id: r[0] == null ? '' : String(r[0]) });
    });
  }
  S.rows = rows;
  S.units = [...new Set(rows.map(r => r.u))].sort(nat);
  S.comm = new Map(S.units.map(u => [u, new Map()]));
  S.tot = new Map();
  rows.forEach(r => { const m = S.comm.get(r.u); m.set(r.s, (m.get(r.s) || 0) + r.n); S.tot.set(r.s, (S.tot.get(r.s) || 0) + r.n) });
  S.sps = [...S.tot.keys()].sort((a, b) => S.tot.get(b) - S.tot.get(a));
  S.res = S.units.map(u => ({ u, ...idx(S.comm.get(u)) }));
  S.all = idx(S.tot);
  S.inp = calcINP();
  $('#srcT').textContent = S.sample ? t('KIJERUK (data contoh)') : (S.file || t('Belum ada data'));
  MS.fil = ''; MS.refit = true;
  $('#nU').textContent = S.units.length; $('#nN').textContent = fmtN(S.all.N); $('#nS').textContent = S.all.S;
  $('#stInfo').textContent = t('{0} plot · {1} spesies/kategori · {2} individu', S.units.length, S.all.S, fmtN(S.all.N));
  if (!rows.length) toast(t('Tidak ada baris yang valid. Periksa pemetaan kolom.'));
  fillStudioSources(); fillHutch();
  render();
}
const fmtN = v => Number.isInteger(v) ? v : (+v).toFixed(1);

/* ---------- plotting ---------- */
const isDark = () => false; // grafik selalu berlatar putih
const INK = d => d ? '#dfe9e2' : '#222', GRID = d => d ? '#2c3830' : '#ececec', BG = d => d ? '#101612' : '#fff';
function L(o = {}, st = ST) {
  const dk = isDark(), ink = INK(dk);
  const ax = { showline: true, linecolor: ink, linewidth: 1, mirror: false, ticks: 'outside', ticklen: 4, tickcolor: ink, showgrid: st.grid, gridcolor: GRID(dk), zeroline: false, automargin: true };
  const tt = a => { if (a && typeof a.title === 'string') a.title = { text: a.title, standoff: 6 }; return a };
  return { paper_bgcolor: BG(dk), plot_bgcolor: BG(dk), font: { family: st.font, color: ink, size: st.fs }, margin: { l: 62, r: 22, t: 22, b: 58 }, legend: { orientation: 'h', y: -0.26 }, colorway: PALS[st.pal], ...o, xaxis: tt({ ...ax, ...o.xaxis }), yaxis: tt({ ...ax, ...o.yaxis }) };
}
const CFG = { responsive: true, displaylogo: false, displayModeBar: false };
const P = (id, d, l) => Plotly.react(id, d, L(l), CFG);
const LN = { color: '#fff', width: .6 };
const SEQ = ['Viridis', 'Viridis hijau', 'Plasma', 'Magma', 'Inferno', 'Cividis', 'Mako', 'Hijau–biru', 'Tanah', 'Turbo'];
const colN = (i, n, pal = ST.pal) => { const a = PALS[pal]; return SEQ.includes(pal) && n > 1 && n < a.length ? a[Math.round(i * (a.length - 1) / (n - 1))] : a[i % a.length] };
const col = i => PALS[ST.pal][i % PALS[ST.pal].length];
const U = () => S.units, ulab = () => S.uLab;

const CH = [
  { id: 'c1', t: 'Indeks Shannon H′ per plot', d: 'Warna menurut kriteria; garis putus pada 1 dan 3', b: () => {
    const ln = y => ({ type: 'line', x0: 0, x1: 1, xref: 'paper', y0: y, y1: y, line: { dash: 'dot', color: '#666', width: 1 } });
    return [[{ type: 'bar', x: U(), y: S.res.map(r => r.H), text: S.res.map(r => !r.H ? '' : r.H.toFixed(2)), textposition: 'outside', cliponaxis: false, textfont: { size: Math.max(9, ST.fs - 2) }, marker: { color: S.res.map(r => r.H == null ? '#d0d0d0' : CAT[hcat(r.H)[1]]), line: LN }, hovertemplate: `${esc(ulab())} %{x}<br>H′ %{y:.3f}<extra></extra>` }],
      { xaxis: { title: ulab(), type: 'category' }, yaxis: { title: 'H′' }, shapes: [ln(1), ln(3)] }] } },
  { id: 'c2', t: 'Kemerataan Pielou E per plot', d: 'E tidak terdefinisi bila hanya ada satu spesies', b: () => {
    const r = S.res.filter(x => x.E != null);
    return [[{ type: 'bar', x: r.map(x => x.u), y: r.map(x => x.E), text: r.map(x => x.E.toFixed(2)), textposition: 'outside', cliponaxis: false, textfont: { size: Math.max(9, ST.fs - 2) }, marker: { color: mainC(0), line: LN } }], { xaxis: { title: ulab(), type: 'category' }, yaxis: { title: 'E', range: [0, 1.05] } }] } },
  { id: 'c3', t: 'Gini-Simpson (1 − D) per plot', d: 'Peluang dua individu acak berbeda spesies', b: () =>
    [[{ type: 'bar', x: U(), y: S.res.map(r => r.G), text: S.res.map(r => !r.G ? '' : r.G.toFixed(2)), textposition: 'outside', cliponaxis: false, textfont: { size: Math.max(9, ST.fs - 2) }, marker: { color: mainC(1), line: LN } }], { xaxis: { title: ulab(), type: 'category' }, yaxis: { title: '1 − D', range: [0, 1] } }] },
  { id: 'c4', t: 'Komposisi per plot', d: 'Jumlah individu; sepuluh spesies terbanyak, sisanya digabung', b: () => {
    const top = S.sps.slice(0, 10), rest = S.sps.slice(10);
    const tr = top.map((s, i) => ({ type: 'bar', name: s, x: U(), y: U().map(u => S.comm.get(u).get(s) || 0), marker: { color: colN(i, top.length), line: LN } }));
    if (rest.length) tr.push({ type: 'bar', name: t('Lainnya'), x: U(), y: U().map(u => sum(rest.map(s => S.comm.get(u).get(s) || 0))), marker: { color: '#c9c9c9', line: LN } });
    return [tr, { barmode: 'stack', xaxis: { title: ulab(), type: 'category' }, yaxis: { title: t('Individu') }, legend: { orientation: 'h', y: -0.3 } }] } },
  { id: 'c5', t: 'Kurva peringkat kelimpahan', d: 'Sumbu Y berskala logaritmik', b: () =>
    [[{ type: 'scatter', mode: 'lines+markers', x: S.sps.map((_, i) => i + 1), y: S.sps.map(s => S.tot.get(s)), text: S.sps, marker: { color: mainC(0), size: 8 }, line: { color: mainC(0), width: 1.5 }, hovertemplate: '%{text}: %{y}<extra></extra>' }], { xaxis: { title: t('Peringkat') }, yaxis: { title: t('Individu'), type: 'log' }, showlegend: false }] },
  { id: 'c6', t: 'Profil bilangan Hill', d: 'Garis tebal: seluruh data; garis tipis: tiap plot', b: () => {
    const qs = Array.from({ length: 13 }, (_, i) => i * 0.25);
    const tr = U().slice(0, 40).map(u => ({ type: 'scatter', mode: 'lines', x: qs, y: qs.map(q => hill(S.comm.get(u), q)), line: { color: mainC(0), width: 1 }, opacity: .55, name: u, showlegend: false, hovertemplate: `${esc(ulab())} ${esc(u)}: %{y:.2f}<extra></extra>` }));
    tr.push({ type: 'scatter', mode: 'lines+markers', x: qs, y: qs.map(q => hill(S.tot, q)), line: { color: mainC(2), width: 2.5 }, marker: { color: mainC(2), size: 6 }, name: t('Seluruh data') });
    return [tr, { xaxis: { title: t('Orde q') }, yaxis: { title: t('Bilangan Hill (qD)') } }] } },
  { id: 'c7', t: 'Kurva rarefaksi', d: 'Spesies harapan menurut ukuran sampel (Hurlbert)', b: () => {
    const curve = (m, name, color, w) => { const N = Math.floor(sum([...m.values()])), step = Math.max(1, Math.floor(N / 40)), xs = []; for (let n = 1; n <= N; n += step) xs.push(n); if (xs[xs.length - 1] !== N && N > 0) xs.push(N); return { type: 'scatter', mode: 'lines', name, x: xs, y: xs.map(n => rarefy(m, n)), line: { color, width: w } } };
    const top = [...S.res].sort((a, b) => b.N - a.N).slice(0, 6);
    const tr = [curve(S.tot, t('Seluruh data'), '#222', 2.5), ...top.map((r, i) => curve(S.comm.get(r.u), ulab() + ' ' + r.u, col(i), 1.3))];
    return [tr, { xaxis: { title: t('Jumlah individu') }, yaxis: { title: t('Spesies harapan') } }] } },
  { id: 'c8', t: 'Heatmap plot × spesies', d: 'Jumlah individu; dua puluh lima spesies terbanyak', b: () => {
    const sp = S.sps.slice(0, 25);
    return [[{ type: 'heatmap', x: sp, y: U(), z: U().map(u => sp.map(s => S.comm.get(u).get(s) || 0)), colorscale: 'Viridis', xgap: 1, ygap: 1, colorbar: { title: { text: t('Individu') }, thickness: 12 } }], { xaxis: { title: S.sLab, type: 'category', tickangle: -45 }, yaxis: { title: ulab(), type: 'category', autorange: 'reversed' }, margin: { l: 62, r: 18, t: 18, b: 90 } }] } },
  { id: 'c9', t: 'Nilai penting (INP) spesies teratas', d: 'KR + FR + DR; DR muncul bila diameter dipetakan', b: () => {
    const r = S.inp.rows.slice(0, 10).reverse();
    const tr = [['KR', t('Kerapatan relatif'), colN(0, 3)], ['FR', t('Frekuensi relatif'), colN(1, 3)]];
    if (S.inp.hasD) tr.push(['DR', t('Dominansi relatif'), colN(2, 3)]);
    return [tr.map(([k, n, c]) => ({ type: 'bar', orientation: 'h', name: n, y: r.map(x => x.Spesies), x: r.map(x => x[k]), text: r.map(x => x[k] == null ? '' : (+x[k]).toFixed(1)), textposition: 'inside', insidetextanchor: 'middle', textfont: { size: Math.max(9, ST.fs - 2), color: '#222' }, marker: { color: c, line: LN } })), { barmode: 'stack', xaxis: { title: t('INP') + ' (%)' }, yaxis: { type: 'category' }, margin: { l: 110, r: 18, t: 18, b: 70 }, legend: { orientation: 'h', y: -0.28 } }] } },
  { id: 'c10', t: 'Sebaran diameter', d: 'Jumlah individu per kelas diameter', cond: () => S.rows.some(r => r.d > 0), b: () => {
    const d = S.rows.filter(r => r.d > 0);
    return [[{ type: 'histogram', x: d.map(r => r.d), xbins: { size: 5 }, texttemplate: '%{y}', textposition: 'outside', cliponaxis: false, marker: { color: mainC(0), line: LN } }], { xaxis: { title: t('Diameter (cm)') }, yaxis: { title: t('Jumlah') }, bargap: .04 }] } }
];

function xbtn(id) { return ['png', 'jpg', 'svg'].map(f => `<button data-exp="${f}" data-gd="${id}" title="${t('Unduh')} ${f.toUpperCase()}">${f.toUpperCase()}</button>`).join('') }
function initCards() {
  $('#chartGrid').innerHTML = CH.map((c, i) => `<div class="card" id="cc-${c.id}"><div class="ch"><div><h3>${t('Gambar')} ${i + 1}. ${t(c.t)}</h3><p>${t(c.d)}</p></div><span class="xb">${xbtn(c.id)}</span></div><div class="pl" id="${c.id}"></div></div>`).join('');
  $$('.xb[data-for]').forEach(x => x.innerHTML = xbtn(x.dataset.for));
}

/* ---------- export ---------- */
function b64ToBytes(u) { const b = atob(u.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a }
function bytesToUrl(a, mime) { let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return `data:${mime};base64,` + btoa(s) }
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return b => { let c = 0xFFFFFFFF; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0 } })();
function pngDpi(u, dpi) {
  const a = b64ToBytes(u), ppm = Math.round(dpi / 0.0254), ch = new Uint8Array(21), dv = new DataView(ch.buffer);
  dv.setUint32(0, 9); ch.set([0x70, 0x48, 0x59, 0x73], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); ch[16] = 1; dv.setUint32(17, CRC(ch.subarray(4, 17)));
  const out = new Uint8Array(a.length + 21); out.set(a.subarray(0, 33)); out.set(ch, 33); out.set(a.subarray(33), 54);
  return bytesToUrl(out, 'image/png');
}
function jpgDpi(u, dpi) { const a = b64ToBytes(u); if (a[2] === 0xFF && a[3] === 0xE0 && a[6] === 0x4A) { a[13] = 1; a[14] = dpi >> 8; a[15] = dpi & 255; a[16] = dpi >> 8; a[17] = dpi & 255 } return bytesToUrl(a, 'image/jpeg') }
function download(url, name) { const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove() }
function saveBlob(text, name, type) { const u = URL.createObjectURL(new Blob([text], { type })); download(u, name); setTimeout(() => URL.revokeObjectURL(u), 4000) }
async function exportChart(gd, fmt, name, o) {
  const w = Math.round(o.w / 25.4 * 96), h = Math.round(o.h / 25.4 * 96), dpi = o.dpi;
  try {
    status(t('Membuat') + ' ' + fmt.toUpperCase() + '…');
    const dk = isDark(), lt = { paper_bgcolor: '#fff', plot_bgcolor: '#fff', 'font.color': '#222', 'xaxis.linecolor': '#222', 'xaxis.tickcolor': '#222', 'yaxis.linecolor': '#222', 'yaxis.tickcolor': '#222', 'xaxis.gridcolor': '#ececec', 'yaxis.gridcolor': '#ececec' };
    if (dk) await Plotly.relayout(gd, lt);
    let url; try { url = await Plotly.toImage(gd, { format: fmt === 'jpg' ? 'jpeg' : fmt, width: w, height: h, scale: fmt === 'svg' ? 1 : dpi / 96 }) } finally { if (dk) await Plotly.relayout(gd, { paper_bgcolor: BG(true), plot_bgcolor: BG(true), 'font.color': INK(true), 'xaxis.linecolor': INK(true), 'xaxis.tickcolor': INK(true), 'yaxis.linecolor': INK(true), 'yaxis.tickcolor': INK(true), 'xaxis.gridcolor': GRID(true), 'yaxis.gridcolor': GRID(true) }) }
    if (fmt === 'png') url = pngDpi(url, dpi); else if (fmt === 'jpg') url = jpgDpi(url, dpi);
    download(url, `${name}.${fmt}`);
    toast(fmt === 'svg' ? t('SVG diunduh') : t('{0} {1} dpi diunduh ({2} × {3} px)', fmt.toUpperCase(), dpi, Math.round(w * dpi / 96), Math.round(h * dpi / 96)));
  } catch (e) { toast(t('Gagal mengekspor: ') + e.message) } finally { status(t('Siap')) }
}
const expOpts = () => ({ w: +$('#xW').value || 175, h: +$('#xH').value || 120, dpi: Math.min(1200, +$('#xDpi').value || 300) });

/* ---------- tables ---------- */
const IX = [['u', 'Plot', 'l'], ['N', 'N'], ['S', 'S'], ['H', 'H′'], ['Hm', 'H′ maks'], ['E', 'E'], ['D', 'D'], ['G', '1−D'], ['I', '1/D'], ['M', 'Margalef'], ['Mn', 'Menhinick'], ['B', 'Berger-Parker'], ['C', 'Chao1'], ['k', 'Kategori H′', 'l']];
function simpleTable(el, head, rows) { $(el).innerHTML = '<tr>' + head.map((h, i) => `<th class="${i ? '' : 'l'}">${h}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') }
function renderIndex() {
  const x = S.all;
  $('#ixT').textContent = t('Seluruh data · {0} plot', S.units.length);
  const rows = [['Individu (N)', x.N, 0], ['Jumlah spesies / kategori (S)', x.S, 0], ['Shannon-Wiener H′', x.H], ['H′ maksimum (ln S)', x.Hm], ['Pielou E', x.E], ['Simpson D', x.D], ['Gini-Simpson 1 − D', x.G], ['Inverse Simpson 1/D', x.I, 2], ['Margalef', x.M], ['Menhinick', x.Mn], ['Berger-Parker', x.B], ['Chao1 (S taksiran)', x.C, 2], ['Hill N1 = exp(H′)', x.H == null ? null : Math.exp(x.H), 2]];
  $('#ixA').innerHTML = rows.map(r => `<tr><td>${t(r[0])}</td><td>${fmt(r[1], r[2] ?? 3)}</td></tr>`).join('') + `<tr><td>${t('Kategori H′')}</td><td>${tag(x.H)}</td></tr>`;
  const sp = [...S.res].sort((p, q) => { const a = p[srt.k], b = q[srt.k]; return (typeof a === 'string' || typeof b === 'string' ? nat(a ?? '', b ?? '') : (a ?? -1) - (b ?? -1)) * srt.d });
  $('#ixP').innerHTML = '<tr>' + IX.map(h => `<th data-k="${h[0]}" class="${h[2] || ''}">${h[0] === 'u' ? esc(ulab()) : t(h[1])}${srt.k === h[0] ? (srt.d > 0 ? ' ↑' : ' ↓') : ''}</th>`).join('') + '</tr>' +
    sp.map(r => '<tr>' + IX.map(([k, , c]) => k === 'k' ? `<td class="l">${tag(r.H)}</td>` : `<td class="${c || ''}">${k === 'u' ? esc(r.u) : cell(r[k])}</td>`).join('') + '</tr>').join('');
  const I = S.inp;
  $('#inpNote').textContent = I.hasD ? t('KR, FR dan DR dihitung dari seluruh plot; INP maksimum 300.') : t('Diameter belum dipetakan, sehingga INP = KR + FR (maksimum 200).');
  const hd = [t('Spesies'), t('Jumlah'), ...(I.area > 0 ? [t('K (/ha)')] : []), t('KR (%)'), 'F', t('FR (%)'), ...(I.hasD ? [I.area > 0 ? t('D (m²/ha)') : t('D (m²)'), t('DR (%)')] : []), t('INP')];
  simpleTable('#inpT', hd, I.rows.map(r => [esc(r.Spesies), fmtN(r.Jumlah), ...(I.area > 0 ? [fmt(r.K, 1)] : []), fmt(r.KR, 2), fmt(r.F, 2), fmt(r.FR, 2), ...(I.hasD ? [fmt(r.D, 4), fmt(r.DR, 2)] : []), `<b>${fmt(r.INP, 2)}</b>`]));
}
function renderHome() {
  const empty = !S.rows.length; $('#homeEmpty').hidden = !empty; $('#homeBody').hidden = empty;
  if (empty) return;
  const x = S.all, c = hcat(x.H);
  const k = [['Plot', S.units.length, ''], ['Individu', fmtN(x.N), ''], ['Spesies / kategori (S)', x.S, ''], ['Shannon H′', fmt(x.H), c ? `<span class="tg ${c[1]}">${c[0]}</span>` : ''], ['Pielou E', fmt(x.E), t('kemerataan')], ['Gini-Simpson', fmt(x.G), '1 − D'], ['Margalef', fmt(x.M), t('kekayaan')], ['Chao1', fmt(x.C, 1), t('taksiran S')]];
  $('#kpis').innerHTML = k.map(a => `<div class="kpi"><span>${t(a[0])}</span><b>${a[1]}</b><small>${a[2]}</small></div>`).join('');
  const c1 = CH[0].b(); P('h1', c1[0], c1[1]);
  P('h2', [{ type: 'pie', hole: .62, labels: S.sps, values: S.sps.map(s => S.tot.get(s)), marker: { colors: S.sps.map((_, i) => colN(i, S.sps.length)), line: LN }, textinfo: 'none', sort: false, domain: { x: [0, .6] }, hovertemplate: '%{label}: %{value} (%{percent})<extra></extra>' }], { margin: { l: 10, r: 10, t: 10, b: 10 }, showlegend: true, legend: { orientation: 'v', x: .66, y: .5, yanchor: 'middle', font: { size: 12 } }, annotations: [{ text: `<b>${S.sps.length}</b><br>${t('spesies')}`, x: .3, y: .5, xref: 'paper', yref: 'paper', showarrow: false, font: { size: 15 } }] });
  const top = S.sps.slice(0, 8);
  $('#topNote').textContent = S.sps.length > 8 ? t('8 dari {0}', S.sps.length) : t('{0} spesies / kategori', S.sps.length);
  simpleTable('#topT', [esc(S.sLab), t('Individu'), t('Proporsi (%)'), t('Ada di plot')], top.map(s => [esc(s), fmtN(S.tot.get(s)), fmt(100 * S.tot.get(s) / S.all.N, 1), S.units.filter(u => S.comm.get(u).has(s)).length]));
}
function fillHutch() {
  const o = S.units.map(u => `<option>${esc(u)}</option>`).join(''), a = $('#hA').value, b = $('#hB').value;
  $('#hA').innerHTML = o; $('#hB').innerHTML = o;
  const ok = [...S.res].filter(r => r.S > 1).sort((p, q) => q.N - p.N).map(r => r.u), da = ok[0] ?? S.units[0], db = ok[1] ?? S.units[1] ?? S.units[0];
  $('#hA').value = S.units.includes(a) && a !== b ? a : da; $('#hB').value = S.units.includes(b) && a !== b ? b : db;
}
function renderStats() {
  const names = { N: 'Individu (N)', S: 'Spesies (S)', H: 'Shannon H′', E: 'Pielou E', G: 'Gini-Simpson 1−D', M: 'Margalef', I: 'Inverse Simpson 1/D' };
  window._desc = Object.keys(names).map(k => ({ k, name: t(names[k]), d: desc(S.res.filter(r => r.N > 0).map(r => r[k])) })).filter(r => r.d);
  simpleTable('#stD', [t('Indeks'), 'n', t('Rata-rata'), 'SD', 'SE', t('CI 95% bawah'), t('CI 95% atas'), 'Min', 'Median', t('Maks')], window._desc.map(({ name, d }) => [name, d.n, fmt(d.mean), fmt(d.sd), fmt(d.se), fmt(d.lo), fmt(d.hi), fmt(d.min), fmt(d.med), fmt(d.max)]));
  const cm = corrMat(), lab = Object.fromEntries(IDX_VARS);
  const pairs = cm.filter((c, i) => Math.floor(i / IDX_VARS.length) < i % IDX_VARS.length);
  simpleTable('#stC', [t('Pasangan'), 'n', 'r', 'p', t('Keterangan')], pairs.map(c => [`${lab[c.a]} × ${lab[c.b]}`, c.n, fmt(c.r), c.p == null ? '–' : (c.p < 0.001 ? '< 0.001' : fmt(c.p)), c.p == null ? t('tidak dapat dihitung') : c.p < 0.05 ? `<span class="sig">${t('nyata (p < 0.05)')}</span>` : t('tidak nyata')]));
  const v = IDX_VARS.map(x => x[1]), z = IDX_VARS.map((_, i) => IDX_VARS.map((_, j) => cm[i * IDX_VARS.length + j].r));
  P('s1', [{ type: 'heatmap', x: v, y: v, z, zmin: -1, zmax: 1, colorscale: 'Viridis', text: z.map(r => r.map(x => x == null ? '' : x.toFixed(2))), texttemplate: '%{text}', xgap: 1, ygap: 1, colorbar: { title: { text: 'r' }, thickness: 12 } }], { yaxis: { autorange: 'reversed', type: 'category' }, xaxis: { type: 'category' }, margin: { l: 80, r: 18, t: 18, b: 50 } });
  const sm = simMat($('#simM').value);
  P('s2', [{ type: 'heatmap', x: U(), y: U(), z: sm, zmin: 0, zmax: 1, colorscale: 'Viridis', xgap: 1, ygap: 1, colorbar: { title: { text: t('Kemiripan') }, thickness: 12 } }], { xaxis: { title: ulab(), type: 'category' }, yaxis: { title: ulab(), type: 'category', autorange: 'reversed' } });
  renderHutch();
}
function renderHutch() {
  const a = $('#hA').value, b = $('#hB').value, el = $('#hRes');
  if (!a || !b) { el.textContent = t('Muat data terlebih dahulu.'); return }
  if (a === b) { el.textContent = t('Pilih dua plot yang berbeda.'); return }
  const r = hutch(S.comm.get(a), S.comm.get(b));
  if (!isFinite(r.t)) { el.innerHTML = t('Uji tidak dapat dihitung. Varians H′ nol terjadi bila salah satu plot hanya berisi satu spesies.'); return }
  const p = r.p < 0.001 ? '< 0.001' : fmt(r.p, 4), line = (u, o) => t('H′ plot {0} = {1} (N = {2})', esc(u), `<b>${fmt(o.H)}</b>`, fmtN(o.N));
  el.innerHTML = `${line(a, r.A)} · ${line(b, r.B)}<br>t = <b>${fmt(r.t)}</b> · ${t('db')} = <b>${fmt(r.df, 1)}</b> · p = <b>${p}</b><br>` +
    (r.p < 0.05 ? `<span class="sig">${t('Keanekaragaman kedua plot berbeda nyata pada α = 0.05.')}</span>` : t('Tidak ada perbedaan nyata pada α = 0.05.'));
}
function renderData() {
  const q = $('#q').value.toLowerCase(), f = S.raw.filter(r => !q || r.join(' ').toLowerCase().includes(q));
  $('#dt').innerHTML = '<tr>' + S.hdr.map((h, i) => `<th class="${i ? '' : 'l'}">${esc(h)}</th>`).join('') + '</tr>' + f.slice(0, 300).map(r => '<tr>' + S.hdr.map((_, i) => `<td>${esc(r[i] instanceof Date ? dstr(r[i]) : r[i] ?? '')}</td>`).join('') + '</tr>').join('');
  $('#dn').textContent = `${t('{0} dari {1} baris', f.length, S.raw.length)}${f.length > 300 ? ' ' + t('(300 pertama ditampilkan)') : ''} · ${t('{0} catatan dipakai', S.rows.length)}`;
}

/* ---------- studio ---------- */
const SO = { idx: () => S.res.map(r => ({ [S.uLab]: r.u, N: r.N, S: r.S, H: r.H, Hmaks: r.Hm, E: r.E, D: r.D, GiniSimpson: r.G, InvSimpson: r.I, Margalef: r.M, Menhinick: r.Mn, BergerParker: r.B, Chao1: r.C, [t('KategoriH')]: r.k })),
  abu: () => S.units.flatMap(u => { const m = S.comm.get(u), N = sum([...m.values()]); return [...m].map(([s, n]) => ({ [S.uLab]: u, [S.sLab]: s, [t('Jumlah')]: n, [t('Proporsi')]: n / N })) }),
  inp: () => S.inp.rows.map(r => ({ [t('Spesies')]: r.Spesies, [t('Jumlah')]: r.Jumlah, KR: r.KR, F: r.F, FR: r.FR, DR: r.DR, [t('INP')]: r.INP })),
  raw: () => S.rows.map(r => ({ [S.uLab]: r.u, [S.sLab]: r.s, [t('Jumlah')]: r.n, Diameter: r.d || null })) };
const DEF = () => ({ idx: ['unit', 'H', ''], abu: ['unit', t('Jumlah'), 'sp'], inp: [t('Spesies'), t('INP'), ''], raw: ['sp', t('Jumlah'), ''] });
function fillStudioSources() {
  const src = $('#sSrc').value, rows = SO[src](), keys = rows.length ? Object.keys(rows[0]) : [];
  const old = ['sX', 'sY', 'sC', 'sZ'].map(i => $('#' + i).value), opt = (none) => (none ? `<option value="">${t('— tidak ada —')}</option>` : '') + keys.map(k => `<option>${esc(k)}</option>`).join('');
  $('#sX').innerHTML = opt(false); $('#sY').innerHTML = opt(false); $('#sC').innerHTML = opt(true); $('#sZ').innerHTML = opt(true);
  const [dx, dy, dc] = DEF()[src], pick = d => d === 'unit' ? S.uLab : d === 'sp' ? S.sLab : d;
  const keep = (i, v, d) => $('#' + i).value = keys.includes(v) && fillStudioSources.keep ? v : pick(d);
  keep('sX', old[0], dx); keep('sY', old[1], dy); keep('sC', old[2], dc); $('#sZ').value = keys.includes(old[3]) && fillStudioSources.keep ? old[3] : '';
  if (!$('#sZ').value && src === 'abu') $('#sZ').value = t('Jumlah');
  fillStudioSources.keep = true;
  const sp0 = $('#sPal').value; $('#sPal').innerHTML = Object.keys(PALS).map(p => `<option value="${p}">${t(p)}</option>`).join(''); $('#sPal').value = sp0 && PALS[sp0] ? sp0 : ST.pal;
}
function aggRows(rows, X, Y, C, mode) {
  if (mode === 'none') return rows;
  const m = new Map();
  rows.forEach(r => { const k = r[X] + '\u0001' + (C ? r[C] : ''), o = m.get(k) || { [X]: r[X], ...(C ? { [C]: r[C] } : {}), _v: [] }; if (typeof r[Y] === 'number') o._v.push(r[Y]); m.set(k, o) });
  return [...m.values()].map(o => ({ [X]: o[X], ...(C ? { [C]: o[C] } : {}), [Y]: o._v.length ? (mode === 'sum' ? sum(o._v) : sum(o._v) / o._v.length) : null }));
}
function studioStyle() { return { font: $('#sFont').value, fs: +$('#sFs').value || 12, pal: $('#sPal').value || 'GFW', grid: $('#sGrid').checked } }
function renderStudio() {
  const src = $('#sSrc').value, t = $('#sType').value, X = $('#sX').value, Y = $('#sY').value, C = $('#sC').value, Z = $('#sZ').value, ms = +$('#sMs').value || 8, lw = +$('#sLw').value || 1.5;
  const st = studioStyle(), pal = PALS[st.pal];
  let rows = SO[src]();
  const gw = +$('#sW').value || 175, gh = +$('#sH').value || 120, w = Math.round(gw / 25.4 * 96), h = Math.round(gh / 25.4 * 96), box = $('#sPlot');
  box.style.width = w + 'px'; box.style.height = h + 'px';
  $('#sInfo').textContent = `${rows.length} baris · ${gw} × ${gh} mm · ${Math.round(w * (+$('#sDpi').value || 300) / 96)} × ${Math.round(h * (+$('#sDpi').value || 300) / 96)} px`;
  if (!rows.length || !X) { Plotly.purge(box); return }
  const agg = $('#sAgg').value, groups = C ? [...new Set(rows.map(r => r[C]))] : [null], colorOf = i => pal[i % pal.length];
  let data = [], lay = {};
  const sub = (rs, g) => g === null ? rs : rs.filter(r => r[C] === g);
  if (t === 'bar' || t === 'line') {
    const ar = aggRows(rows, X, Y, C, agg);
    data = groups.map((g, i) => { const s = sub(ar, g); return t === 'bar' ? { type: 'bar', name: g ?? Y, x: s.map(r => r[X]), y: s.map(r => r[Y]), marker: { color: colorOf(i), line: LN } } : { type: 'scatter', mode: 'lines+markers', name: g ?? Y, x: s.map(r => r[X]), y: s.map(r => r[Y]), line: { color: colorOf(i), width: lw }, marker: { color: colorOf(i), size: ms } } });
    const bm = $('#sBar').value; lay.barmode = bm === 'relative' ? 'relative' : bm;
    if (bm === 'relative' && t === 'bar') { const tot = new Map(); data.forEach(d => d.x.forEach((x, k) => tot.set(x, (tot.get(x) || 0) + (d.y[k] || 0)))); data.forEach(d => d.y = d.y.map((v, k) => tot.get(d.x[k]) ? 100 * v / tot.get(d.x[k]) : 0)); lay.barmode = 'stack' }
    lay.xaxis = { type: 'category', categoryorder: 'array', categoryarray: [...new Set(rows.map(r => r[X]))].sort(nat) };
  } else if (t === 'scatter') {
    data = groups.map((g, i) => { const s = sub(rows, g); return { type: 'scatter', mode: 'markers', name: g ?? Y, x: s.map(r => r[X]), y: s.map(r => r[Y]), marker: { color: colorOf(i), size: ms, opacity: .85, line: { color: '#fff', width: .5 } } } });
    if ($('#sTrend').checked) {
      const p = rows.filter(r => typeof r[X] === 'number' && typeof r[Y] === 'number'), n = p.length;
      if (n >= 3) { const x = p.map(r => r[X]), y = p.map(r => r[Y]), mx = jStat.mean(x), my = jStat.mean(y), sxx = sum(x.map(v => (v - mx) ** 2)); if (sxx > 0) { const b = sum(x.map((v, k) => (v - mx) * (y[k] - my))) / sxx, a = my - b * mx, r = jStat.corrcoeff(x, y), x0 = Math.min(...x), x1 = Math.max(...x); data.push({ type: 'scatter', mode: 'lines', x: [x0, x1], y: [a + b * x0, a + b * x1], line: { color: '#000', width: lw, dash: 'dash' }, name: `y = ${a.toFixed(2)} ${b < 0 ? '−' : '+'} ${Math.abs(b).toFixed(2)}x (R² = ${(r * r).toFixed(2)})` }) } }
    }
  } else if (t === 'box' || t === 'violin') {
    data = groups.map((g, i) => { const s = sub(rows, g); const o = { type: t, name: g ?? Y, x: s.map(r => r[X]), y: s.map(r => r[Y]), line: { color: '#000', width: 1 }, fillcolor: colorOf(i), marker: { color: colorOf(i), size: 4 } }; if (t === 'box') { o.boxpoints = 'all'; o.jitter = .4; o.pointpos = 0 } else { o.points = 'all'; o.box = { visible: true }; o.meanline = { visible: true } } return o });
    lay[t + 'mode'] = 'group'; lay.xaxis = { type: 'category' };
  } else if (t === 'hist') {
    data = groups.map((g, i) => ({ type: 'histogram', name: g ?? X, x: sub(rows, g).map(r => r[X]), marker: { color: colorOf(i), line: LN }, opacity: C ? .7 : 1 }));
    lay.barmode = C ? 'overlay' : 'group'; lay.yaxis = { title: tr('Frekuensi') };
  } else if (t === 'heat') {
    const xs = [...new Set(rows.map(r => r[X]))], ys = [...new Set(rows.map(r => r[Y]))], zk = Z || Y, m = new Map();
    rows.forEach(r => { const k = r[X] + '\u0001' + r[Y]; m.set(k, (m.get(k) || 0) + (typeof r[zk] === 'number' ? r[zk] : 1)) });
    data = [{ type: 'heatmap', x: xs, y: ys, z: ys.map(y => xs.map(x => m.get(x + '\u0001' + y) ?? null)), colorscale: 'Viridis', xgap: 1, ygap: 1, colorbar: { title: { text: String(zk) }, thickness: 12 } }];
    lay.xaxis = { type: 'category', tickangle: -45 }; lay.yaxis = { type: 'category', autorange: 'reversed' };
  } else if (t === 'pie') {
    const ar = aggRows(rows, X, Y, '', agg === 'none' ? 'sum' : agg);
    data = [{ type: 'pie', hole: .5, labels: ar.map(r => r[X]), values: ar.map(r => r[Y]), marker: { colors: ar.map((_, i) => colorOf(i)), line: LN }, textinfo: 'label+percent', sort: false }];
  }
  const lg = $('#sLeg').value, title = $('#sTitle').value;
  const legend = lg === 'r' ? { orientation: 'v', x: 1.02, y: 1 } : lg === 't' ? { orientation: 'h', y: 1.12 } : { orientation: 'h', y: -0.26 };
  const base = { showlegend: lg !== 'n' && (data.length > 1 || t === 'pie'), legend, margin: { l: 66, r: lg === 'r' ? 130 : 20, t: title ? 52 : 20, b: lg === 'b' ? 84 : 58 } };
  if (title) base.title = { text: title, x: .5, font: { size: st.fs + 3 } };
  const num = k => rows.length && typeof rows[0][k] === 'number';
  const ax = { xaxis: { title: $('#sXt').value || X, ...lay.xaxis }, yaxis: { title: $('#sYt').value || (t === 'hist' ? tr('Frekuensi') : Y), type: $('#sLog').checked ? 'log' : (lay.yaxis && lay.yaxis.type) || undefined, ...(lay.yaxis || {}) } };
  if (ax.yaxis.type === undefined) delete ax.yaxis.type;
  if (t === 'pie') { delete ax.xaxis; delete ax.yaxis; Object.assign(base, { margin: { l: 10, r: lg === 'r' ? 130 : 10, t: title ? 52 : 10, b: 10 } }) }
  const { xaxis, yaxis, ...rest } = lay;
  const layout = L({ ...base, ...rest, ...ax }, st);
  if (t === 'pie') { delete layout.xaxis; delete layout.yaxis }
  Plotly.react(box, data, { ...layout, width: w, height: h }, { ...CFG, responsive: false });
}

/* ---------- data export ---------- */
function toCSV(rows, cols) { const q = v => { v = v == null ? '' : v; v = typeof v === 'number' ? String(v) : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v }; return '\uFEFF' + [cols.join(','), ...rows.map(r => cols.map(c => q(r[c])).join(','))].join('\r\n') }
const hasGeo = () => S.rows.some(r => r.lat != null && r.lon != null);
const cleanRows = () => { const g = hasGeo(); return S.rows.map(r => ({ [S.uLab]: r.u, [S.sLab]: r.s, [t('Jumlah')]: r.n, Diameter_cm: r.d || '', ...(g ? { [t('Lintang')]: r.lat ?? '', [t('Bujur')]: r.lon ?? '' } : {}) })) };
const idxRows = () => S.res.map(r => ({ [S.uLab]: r.u, N: r.N, S: r.S, H: r.H, H_maks: r.Hm, E_Pielou: r.E, D_Simpson: r.D, Gini_Simpson: r.G, Inv_Simpson: r.I, Margalef: r.M, Menhinick: r.Mn, Berger_Parker: r.B, Chao1: r.C, [t('Kategori_H')]: r.k }));
const inpRows = () => S.inp.rows.map(r => ({ [t('Spesies')]: r.Spesies, [t('Jumlah')]: r.Jumlah, [t('K')]: r.K, KR: r.KR, F: r.F, FR: r.FR, D: r.D, DR: r.DR, [t('INP')]: r.INP }));
const descRows = () => (window._desc || []).map(({ name, d }) => ({ [t('Indeks')]: name, n: d.n, [t('Rata_rata')]: d.mean, SD: d.sd, SE: d.se, [t('CI95_bawah')]: d.lo, [t('CI95_atas')]: d.hi, Min: d.min, Median: d.med, [t('Maks')]: d.max }));
function xlsxAll(onlyKey) {
  if (!S.rows.length) { toast(t('Belum ada data')); return }
  renderStats();
  const wb = XLSX.utils.book_new(), add = (n, rows) => { if (rows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), n) };
  const a = S.all, lab = Object.fromEntries(IDX_VARS);
  const sets = { clean: [t('Data bersih'), cleanRows()], idx: [t('Indeks per plot'), idxRows()], inp: [t('INP'), inpRows()] };
  if (onlyKey) { add(...sets[onlyKey]); XLSX.writeFile(wb, onlyKey === 'clean' ? t('data_bersih.xlsx') : t('indeks_per_plot.xlsx')); return }
  add(t('Indeks gabungan'), [{ N: a.N, S: a.S, H: a.H, H_maks: a.Hm, E_Pielou: a.E, D_Simpson: a.D, Gini_Simpson: a.G, Inv_Simpson: a.I, Margalef: a.M, Menhinick: a.Mn, Berger_Parker: a.B, Chao1: a.C, [t('Kategori_H')]: a.k }]);
  add(...sets.idx); add(...sets.inp); add(t('Statistik deskriptif'), descRows());
  add(t('Korelasi'), corrMat().map(c => ({ A: lab[c.a], B: lab[c.b], n: c.n, r: c.r, p: c.p })));
  const sm = simMat($('#simM').value); add(t('Kemiripan'), S.units.map((u, i) => ({ [S.uLab]: u, ...Object.fromEntries(S.units.map((v, j) => [v, sm[i][j]])) })));
  add(...sets.clean);
  XLSX.writeFile(wb, t('hasil_analisis_indeks.xlsx')); toast(t('hasil_analisis_indeks.xlsx') + ' ' + t('diunduh'));
}
function doExport(k) {
  if (!S.rows.length) { toast(t('Belum ada data')); return }
  const csv = (rows, name) => { saveBlob(toCSV(rows, Object.keys(rows[0] || {})), name, 'text/csv'); toast(name + ' ' + t('diunduh')) };
  if (k === 'clean-csv') csv(cleanRows(), t('data_bersih.csv'));
  else if (k === 'idx-csv') csv(idxRows(), t('indeks_per_plot.csv'));
  else if (k === 'inp-csv') csv(inpRows(), t('inp.csv'));
  else if (k === 'desc-csv') { renderStats(); csv(descRows(), t('statistik_deskriptif.csv')) }
  else if (k === 'all-xlsx') xlsxAll();
  else if (k === 'clean-xlsx') xlsxAll('clean');
  else if (k === 'idx-xlsx') xlsxAll('idx');
}

/* ---------- peta sebaran (mini WebGIS, OpenStreetMap) ---------- */
let MAPV = null, mapShown = [];
const geoRows = () => S.rows.filter(r => r.lat != null && r.lon != null && Math.abs(r.lat) <= 90 && Math.abs(r.lon) <= 180 && !(r.lat === 0 && r.lon === 0));
const hex2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function seqColor(f) {
  const a = PALS[SEQ.includes(ST.pal) ? ST.pal : 'Viridis'], x = Math.max(0, Math.min(1, f)) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x)), u = x - i;
  const p = hex2(a[i]), q = hex2(a[i + 1]);
  return '#' + p.map((v, k) => Math.round(v + (q[k] - v) * u).toString(16).padStart(2, '0')).join('');
}
function mapPopup(p) {
  const r = p.r, row = (k, v) => v === '' || v == null ? '' : `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`;
  return `<div class="pt"><i style="background:${p.color}"></i><b>${esc(r.s)}</b></div><table>` +
    row(S.hdr[0] || 'ID', r.id) + row(S.uLab, r.u) + row(S.sLab, r.s) + row(t('Jumlah'), fmtN(r.n)) + row(t('Diameter (cm)'), r.d > 0 ? r.d : '') + row(t('Elevasi (m)'), r.e) + row(t('Koordinat'), r.lat.toFixed(6) + ', ' + r.lon.toFixed(6)) + '</table>';
}
function renderMap() {
  const g = geoRows(), none = !g.length;
  $('#mapEmpty').hidden = !none; $('#mapWrap').hidden = none;
  if (none) return;
  if (!MAPV) {
    MAPV = new MiniMap($('#mapBox'), { popup: mapPopup });
  }
  MAPV.labels = { zin: t('Perbesar'), zout: t('Perkecil'), fit: t('Pas ke data'), warn: t('Ubin peta OpenStreetMap tidak bisa dimuat. Periksa koneksi internet; titik tetap ditampilkan.') };
  MAPV.updateLabels();
  const hasE = g.some(r => r.e != null);
  if (MS.by === 'e' && !hasE) MS.by = 'sp';
  $('#mapBy').innerHTML = `<option value="sp">${t('Spesies / kategori')}</option><option value="u">${esc(S.uLab)}</option>` + (hasE ? `<option value="e">${t('Elevasi (m)')}</option>` : '');
  $('#mapBy').value = MS.by;
  const key = r => MS.by === 'sp' ? r.s : MS.by === 'u' ? r.u : r.e;
  let cats = [], colorOf, legend = '';
  if (MS.by === 'e') {
    const ev = g.filter(r => r.e != null).map(r => r.e), lo = Math.min(...ev), hi = Math.max(...ev);
    colorOf = r => r.e == null ? '#9e9e9e' : seqColor(hi > lo ? (r.e - lo) / (hi - lo) : .5);
    const a = PALS[SEQ.includes(ST.pal) ? ST.pal : 'Viridis'];
    legend = `<div class="lt">${t('Elevasi (m)')}</div><div class="grad" style="background:linear-gradient(90deg,${a.join(',')})"></div><div class="gl"><span>${fmtN(lo)}</span><span>${fmtN(hi)}</span></div>`;
    $('#mapFil').innerHTML = `<option value="">${t('Semua')}</option>`; $('#mapFil').disabled = true; MS.fil = '';
  } else {
    cats = (MS.by === 'sp' ? S.sps : S.units).filter(k => g.some(r => key(r) === k));
    const cnt = new Map(); g.forEach(r => cnt.set(key(r), (cnt.get(key(r)) || 0) + 1));
    colorOf = r => colN(cats.indexOf(key(r)), cats.length);
    if (MS.fil && !cats.includes(MS.fil)) MS.fil = '';
    $('#mapFil').disabled = false;
    $('#mapFil').innerHTML = `<option value="">${t('Semua')}</option>` + cats.map(k => `<option value="${esc(k)}">${esc(k)} (${cnt.get(k)})</option>`).join('');
    legend = `<div class="lt">${MS.by === 'sp' ? t('Spesies / kategori') : esc(S.uLab)}</div>` + cats.map((k, i) => `<div class="li"><i style="background:${colN(i, cats.length)}"></i><span>${esc(k)}</span><small>${cnt.get(k)}</small></div>`).join('');
  }
  $('#mapFil').value = MS.fil;
  mapShown = (MS.fil ? g.filter(r => String(key(r)) === MS.fil) : g);
  const pts = mapShown.map(r => ({ lat: r.lat, lon: r.lon, color: colorOf(r), r }));
  $('#mapNote').textContent = t('{0} titik ditampilkan · {1} dari {2} catatan punya koordinat', mapShown.length, g.length, S.rows.length);
  $('#mapSz').value = MS.sz;
  MAPV.resize();
  MAPV.setPoints(pts, { fit: MS.refit, r: MS.sz });
  MS.refit = false;
  MAPV.setLegend(legend);
}
function geojsonExport() {
  if (!mapShown.length) { toast(t('Belum ada data')); return }
  const fc = { type: 'FeatureCollection', features: mapShown.map(r => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [r.lon, r.lat] }, properties: { id: r.id || null, plot: r.u, species: r.s, count: r.n, elevation_m: r.e, diameter_cm: r.d || null } })) };
  saveBlob(JSON.stringify(fc, null, 1), t('titik_sebaran.geojson'), 'application/geo+json'); toast(t('titik_sebaran.geojson') + ' ' + t('diunduh'));
}

/* ---------- referensi ---------- */
const REFS = [
  { a: 'Amarasinghe, A. A. T., Madawala, M. B., Karunarathna, D. M. S. S., Manawaduge, R. P. C. D., Gabadage, D. E., Botejue, M., Henkanaththegedara, S. M., & Karunarathna, S. (2021). Herpetofaunal diversity of West Bali National Park, Indonesia.', j: 'Global Ecology and Conservation, 28', v: ', e01638.', doi: '10.1016/j.gecco.2021.e01638', u: 'Contoh penerapan indeks keanekaragaman pada survei lapangan di Taman Nasional Bali Barat.' },
  { a: 'Aton, M., McDonald, D., Cañardo Alastuey, J., Azom, R., Batra, P., Bezshapkin, V., Bolyen, E., Cagle, A., Caporaso, J. G., Debelius, J. W., Gorlick, K., Hamsanipally, N., Hunger, L., Keluskar, A., Liao, D., Lu, Y. Y., Navas-Molina, J. A., Pitman, A., Rideout, J. R., … Zhu, Q. (2025). Scikit-bio: a fundamental Python library for biological omic data analysis.', j: 'Nature Methods', v: '.', doi: '10.1038/s41592-025-02981-z', u: 'Pustaka Python acuan untuk metrik keanekaragaman alfa dan beta; berguna sebagai pembanding hasil.' },
  { a: 'Pielou, E. C. (1966). The measurement of diversity in different types of biological collections.', j: 'Journal of Theoretical Biology, 13', v: ', 131–144.', doi: '10.1016/0022-5193(66)90013-0', u: 'Kemerataan Pielou E = H′ / ln S.' },
  { a: 'Shannon, C. E. (1948). A mathematical theory of communication.', j: 'Bell System Technical Journal, 27', v: '(3), 379–423.', doi: '10.1002/j.1538-7305.1948.tb01338.x', u: 'Indeks Shannon H′ dan H′ maksimum (ln S).' },
  { a: 'Simpson, E. H. (1949). Measurement of diversity.', j: 'Nature, 163', v: '(4148), 688.', doi: '10.1038/163688a0', u: 'Simpson D, Gini-Simpson (1 − D) dan inverse Simpson (1/D).' },
  { a: 'Whittaker, R. H. (1972). Evolution and measurement of species diversity.', j: 'Taxon, 21', v: '(2–3), 213–251.', doi: '10.2307/1218190', u: 'Kerangka keanekaragaman alfa, beta dan gamma; latar bagi perbandingan antar plot.' }
];
function renderRefs() {
  $('#refList').innerHTML = REFS.map(r => `<li><div>${esc(r.a)} <i>${esc(r.j)}</i>${esc(r.v)} <a href="https://doi.org/${r.doi}" target="_blank" rel="noopener">https://doi.org/${r.doi}</a></div><small>${t('Dipakai untuk')}: ${t(r.u)}</small></li>`).join('');
}
function copyRefs() {
  const txt = REFS.map(r => `${r.a} ${r.j}${r.v} https://doi.org/${r.doi}`).join('\n\n');
  const ok = () => toast(t('Daftar referensi disalin'));
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, () => toast(t('Gagal menyalin')));
  else { const a = document.createElement('textarea'); a.value = txt; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok() } catch (e) { toast(t('Gagal menyalin')) } a.remove() }
}

/* ---------- palet warna ---------- */
const store = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) { } } };
const swatch = n => `<span class="sw">${PALS[n].slice(0, 8).map(c => `<i style="background:${c}"></i>`).join('')}</span>`;
function buildPalMenu() {
  $('#mPal').innerHTML = `<div class="pt">${t('Palet warna grafik')}</div>` + Object.keys(PALS).map(n => `<button type="button" data-pal="${n}" class="${n === ST.pal ? 'on' : ''}"><span class="pn">${t(n)}</span>${swatch(n)}<span class="ms sm ck">check</span></button>`).join('') +
    `<div class="pc"><span>${t('Warna kustom')}</span><div class="cs">${PALS['Kustom'].map((c, i) => `<input type="color" data-ci="${i}" value="${c}">`).join('')}</div></div>`;
}
function fillPalSelects() {
  const o = Object.keys(PALS).map(p => `<option value="${p}">${t(p)}</option>`).join('');
  const sv = $('#sPal').value; $('#xPal').innerHTML = o; $('#sPal').innerHTML = o; $('#xPal').value = ST.pal; $('#sPal').value = PALS[sv] ? sv : ST.pal;
}
function setPalette(n, keepMenu) {
  if (!PALS[n]) n = 'GFW';
  ST.pal = n; store.set('bi.pal', n); applyCat();
  $('#xPal').value = n; $('#sPal').value = n;
  if (keepMenu) { const row = $('#mPal [data-pal="Kustom"]'); if (row) { row.querySelector('.sw').outerHTML = swatch('Kustom') } $$('#mPal [data-pal]').forEach(b => b.classList.toggle('on', b.dataset.pal === n)) } else buildPalMenu();
  render();
}

/* ---------- bahasa ---------- */
function setLang(l) {
  LANG = l === 'en' ? 'en' : 'id'; store.set('bi.lang', LANG);
  document.documentElement.lang = LANG;
  $$('.seg button').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
  i18nWalk(document.body);
  MAP.forEach(id => { const o = $('#' + id).options[0]; if (o) o.textContent = t('— tidak ada —') });
  if (S.sample) $('#mSheet').innerHTML = `<option>${t('Contoh')}</option>`;
  initCards(); buildPalMenu(); fillPalSelects(); renderRefs(); status(t('Siap'));
  fillStudioSources.keep = false;
  if (S.hdr.length) build(); else render();
}

/* ---------- navigation & render ---------- */
function render() {
  if (page === 'home') renderHome();
  else if (page === 'data') renderData();
  else if (page === 'index') renderIndex();
  else if (page === 'map') renderMap();
  else if (page === 'stats') { if (S.rows.length) renderStats() }
  else if (page === 'charts') { if (S.rows.length) CH.forEach(c => { const el = $('#cc-' + c.id); const ok = !c.cond || c.cond(); el.style.display = ok ? '' : 'none'; if (ok) { const [d, l] = c.b(); P(c.id, d, l) } }) }
  else if (page === 'studio') renderStudio();
}
function go(p) {
  page = p;
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.page === p));
  $$('.page').forEach(x => x.classList.toggle('on', x.id === 'p-' + p));
  render();
  requestAnimationFrame(() => $$('.page.on .pl').forEach(el => el.data && Plotly.Plots.resize(el)));
}
function applyStyle() { ST.font = $('#xFont').value; ST.fs = +$('#xFs').value || 12; ST.grid = $('#xGrid').checked; setPalette($('#xPal').value) }

/* ---------- events ---------- */
$('#nav').onclick = e => { const a = e.target.closest('a[data-page]'); if (a) go(a.dataset.page) };
$('#bOpen').onclick = () => $('#file').click();
$('#dropPick').onclick = e => { e.preventDefault(); $('#file').click() };
$('#file').onchange = e => { const f = e.target.files[0]; if (f) { readFile(f); e.target.value = '' } };
$$('[data-go-open]').forEach(b => b.onclick = () => $('#file').click());
function loadSample() {
  S.wb = null; S.file = ''; S.sample = true; $('#mSheet').innerHTML = `<option>${t('Contoh')}</option>`;
  $('#mFmt').value = 'long'; setMatrix([window.SAMPLE.h, ...window.SAMPLE.r]);
}
$('#bSample').onclick = loadSample; $$('[data-go-sample]').forEach(b => b.onclick = loadSample);
$('#mSheet').onchange = () => { if (S.wb) { $('#mFmt').value = 'long'; loadSheet($('#mSheet').value) } };
$('#mFmt').onchange = () => { fmtUI(); build() };
[...MAP, 'mIgn'].forEach(i => $('#' + i).onchange = build);
$('#aArea').oninput = build;
$('#q').oninput = renderData;
$('#ixP').onclick = e => { const t = e.target.closest('th[data-k]'); if (!t) return; srt = { k: t.dataset.k, d: srt.k === t.dataset.k ? -srt.d : 1 }; renderIndex() };
$('#hA').onchange = $('#hB').onchange = renderHutch;
$('#simM').onchange = renderStats;
$('#bTheme').onclick = () => { const r = document.documentElement, d = r.dataset.theme === 'dark'; r.dataset.theme = d ? 'light' : 'dark'; $('#bTheme .ms').textContent = d ? 'dark_mode' : 'light_mode'; store.set('bi.theme', r.dataset.theme); render() };
$('#bExp').onclick = e => { e.stopPropagation(); $$('.pop').forEach(p => p !== $('#mExp') && p.classList.remove('on')); $('#mExp').classList.toggle('on') };
$('#bPal').onclick = e => { e.stopPropagation(); $('#mExp').classList.remove('on'); $('#mPal').classList.toggle('on') };
$('#mapBy').onchange = () => { MS.by = $('#mapBy').value; MS.fil = ''; MS.refit = true; renderMap() };
$('#mapFil').onchange = () => { MS.fil = $('#mapFil').value; MS.refit = true; renderMap() };
$('#mapSz').oninput = () => { MS.sz = +$('#mapSz').value; MAPV && MAPV.setPoints(MAPV.pts, { r: MS.sz, keepSel: true }) };
$('#mapGeo').onclick = geojsonExport;
$('#bRefCopy').onclick = copyRefs;
document.addEventListener('click', e => {
  if (!e.target.closest('.menu')) $$('.pop').forEach(p => p.classList.remove('on'));
  const x = e.target.closest('[data-x]'); if (x) { $('#mExp').classList.remove('on'); doExport(x.dataset.x) }
  const b = e.target.closest('[data-exp]'); if (b) { const gd = b.dataset.gd; exportChart($('#' + gd), b.dataset.exp, gd, expOpts()) }
  const s = e.target.closest('[data-sexp]'); if (s) exportChart($('#sPlot'), s.dataset.sexp, 'studio_plot', { w: +$('#sW').value || 175, h: +$('#sH').value || 120, dpi: Math.min(1200, +$('#sDpi').value || 300) });
  const pl = e.target.closest('[data-page-link]'); if (pl) { e.preventDefault(); go(pl.dataset.pageLink) }
  const pr = e.target.closest('#mPal [data-pal]'); if (pr) { setPalette(pr.dataset.pal); $('#mPal').classList.remove('on') }
  const lg = e.target.closest('.seg [data-lang]'); if (lg) setLang(lg.dataset.lang);
});
$('#mPal').addEventListener('input', e => {
  const c = e.target.closest('input[data-ci]'); if (!c) return;
  PALS['Kustom'][+c.dataset.ci] = c.value; store.set('bi.custom', JSON.stringify(PALS['Kustom'])); cancelAnimationFrame(setPalette.raf); setPalette.raf = requestAnimationFrame(() => setPalette('Kustom', true));
});
['xFont', 'xFs', 'xPal', 'xGrid'].forEach(i => $('#' + i).onchange = applyStyle);
$('#sSrc').onchange = () => { fillStudioSources.keep = false; fillStudioSources(); renderStudio() };
['sType', 'sX', 'sY', 'sC', 'sZ', 'sAgg', 'sBar', 'sPal', 'sFont', 'sLeg', 'sGrid', 'sLog', 'sTrend'].forEach(i => $('#' + i).onchange = renderStudio);
['sTitle', 'sXt', 'sYt', 'sFs', 'sMs', 'sLw', 'sW', 'sH', 'sDpi'].forEach(i => $('#' + i).oninput = renderStudio);
window.addEventListener('resize', () => $$('.page.on .pl').forEach(el => el.data && Plotly.Plots.resize(el)));
['dragover', 'dragenter'].forEach(ev => document.addEventListener(ev, e => { e.preventDefault(); $('#drop').classList.add('on') }));
['dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => { if (ev === 'dragleave' && e.relatedTarget) return; $('#drop').classList.remove('on') }));
document.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { readFile(f); go('data') } });

/* ---------- init ---------- */
(function init() {
  const th = store.get('bi.theme'); if (th === 'light' || th === 'dark') { document.documentElement.dataset.theme = th; $('#bTheme .ms').textContent = th === 'dark' ? 'light_mode' : 'dark_mode' }
  try { const c = JSON.parse(store.get('bi.custom') || 'null'); if (Array.isArray(c) && c.length === 8 && c.every(x => /^#[0-9a-f]{6}$/i.test(x))) PALS['Kustom'] = c } catch (e) { }
  const pal = store.get('bi.pal'); if (pal && PALS[pal]) ST.pal = pal;
  applyCat();
  i18nCapture(document.body);
  LANG = store.get('bi.lang') === 'en' ? 'en' : 'id';
  document.documentElement.lang = LANG;
  $$('.seg button').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
  fillPalSelects(); buildPalMenu(); renderRefs();
  initCards();
  fillStudioSources.keep = false;
  if (LANG === 'en') i18nWalk(document.body);
  loadSample();
  $('#sPal').value = ST.pal; $('#xPal').value = ST.pal;
})();
