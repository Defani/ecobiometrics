// ===== Adegan bergaya figur ilmiah: plot → ukur DBH → buka laptop → popup menu asli aplikasi → grafik =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const G = 250;        // garis tanah
  const DUR = 16;       // detik per putaran
  const E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // jadwal (persen dari satu putaran)
  const T = { plot: [0, 6], walk1: [6, 14], m1: [14, 24], walk2: [24, 30], m2: [30, 38], walk3: [38, 46], p1: [46, 60], p2: [60, 74], p3: [74, 90] };
  const TREE1 = 300, TREE2 = 460, STUMP = 640, X0 = 70;
  // keyframe CSS dibangun di sini agar semua tahap memakai satu jam yang sama
  function css() {
    const k = (name, frames) => `@keyframes ${name}{${frames.map(([p, v]) => `${p}%{${v}}`).join('')}}`;
    const tx = x => `transform:translateX(${x}px)`;
    // berjalan: posisi tokoh
    const walk = k('gmWalk', [[0, tx(0)], [T.walk1[0], tx(0)], [T.walk1[1], tx(TREE1 - 32 - X0)], [T.walk2[0], tx(TREE1 - 32 - X0)], [T.walk2[1], tx(TREE2 - 32 - X0)], [T.walk3[0], tx(TREE2 - 32 - X0)], [T.walk3[1], tx(STUMP - 34 - X0)], [94, tx(STUMP - 34 - X0) + ';opacity:1'], [100, tx(STUMP - 34 - X0) + ';opacity:0']]);
    // ayunan kaki hanya saat berjalan
    const legF = sign => { const f = [[0, 'transform:rotate(0)']]; [T.walk1, T.walk2, T.walk3].forEach(([a, b]) => { f.push([a, 'transform:rotate(0)']); for (let p = a + .8, j = 0; p < b; p += .8, j++) f.push([+p.toFixed(1), `transform:rotate(${(j % 2 ? 1 : -1) * sign * 20}deg)`]); f.push([b, 'transform:rotate(0)']); }); f.push([100, 'transform:rotate(0)']); return f.sort((x, y) => x[0] - y[0]); };
    const legL = k('gmLegL', legF(1)), legR = k('gmLegR', legF(-1));
    // lengan: terangkat saat mengukur dan mengetik
    const arm = k('gmArm', [[0, 'transform:rotate(60deg)'], [T.m1[0], 'transform:rotate(60deg)'], [T.m1[0] + 2, 'transform:rotate(0)'], [T.m1[1], 'transform:rotate(0)'], [T.m1[1] + 1, 'transform:rotate(60deg)'], [T.m2[0], 'transform:rotate(60deg)'], [T.m2[0] + 2, 'transform:rotate(0)'], [T.m2[1], 'transform:rotate(0)'], [T.m2[1] + 1, 'transform:rotate(60deg)'], [T.p1[0], 'transform:rotate(60deg)'], [T.p1[0] + 1, 'transform:rotate(20deg)'], [100, 'transform:rotate(20deg)']]);
    const show = (name, a, b, extra = '') => k(name, [[0, 'opacity:0;transform:scale(.6)'], [a, 'opacity:0;transform:scale(.6)'], [a + 1.2, 'opacity:1;transform:scale(1.08)'], [a + 2, 'opacity:1;transform:scale(1)' + extra], [b - .5, 'opacity:1;transform:scale(1)'], [b, 'opacity:0;transform:scale(.95)'], [100, 'opacity:0']]);
    const stay = (name, a) => k(name, [[0, 'opacity:0'], [a, 'opacity:0'], [a + 1.5, 'opacity:1'], [94, 'opacity:1'], [100, 'opacity:0']]);
    const grow = (name, a, axis) => k(name, [[0, `transform:scale${axis}(0)`], [a, `transform:scale${axis}(0)`], [a + 3, `transform:scale${axis}(1)`], [94, `transform:scale${axis}(1)`], [100, `transform:scale${axis}(0)`]]);
    let s = walk + legL + legR + arm;
    s += show('gmBub1', T.m1[0] + 3, T.m1[1] + 4) + show('gmBub2', T.m2[0] + 3, T.m2[1] + 4);
    s += show('gmTape1', T.m1[0] + 1, T.m1[1]) + show('gmTape2', T.m2[0] + 1, T.m2[1]);
    s += stay('gmPlot', 1) + stay('gmLap', T.walk3[1] - 1);
    s += show('gmP1', T.p1[0], T.p1[1]) + show('gmP2', T.p2[0], T.p2[1]) + show('gmP3', T.p3[0], T.p3[1] + 4);
    [0, 1, 2, 3].forEach(i => { s += grow('gmRow' + i, T.p1[0] + 2 + i * 2.2, 'X'); });
    [0, 1, 2].forEach(i => { s += grow('gmLi' + i, T.p2[0] + 2 + i * 2.5, 'X'); });
    [0, 1, 2, 3].forEach(i => { s += grow('gmBar' + i, T.p3[0] + 2 + i * 1.5, 'Y'); });
    s += show('gmH', T.p3[0] + 9, T.p3[1] + 4);
    // judul langkah aktif dan bilah misi
    const W = [[0, T.walk1[1]], [T.m1[0], T.walk3[1]], [T.p1[0], T.p1[1]], [T.p2[0], T.p2[1]], [T.p3[0], 96]];
    W.forEach(([a, b], i) => { s += k('gmTitle' + i, [[0, 'opacity:0;transform:translateY(6px)'], [Math.max(a, 0), 'opacity:0;transform:translateY(6px)'], [a + 1, 'opacity:1;transform:none'], [b - .5, 'opacity:1;transform:none'], [b, 'opacity:0'], [100, 'opacity:0']]); s += stay('gmQ' + i, a + .5); });
    s += k('gmQline', [[0, 'transform:scaleX(0)'], ...W.map(([a], i) => [a + 1, `transform:scaleX(${i / 4})`]), [94, 'transform:scaleX(1)'], [100, 'transform:scaleX(0)']]);
    const a = (sel, name, origin) => `${sel}{animation:${name} ${DUR}s linear infinite;${origin ? `transform-box:fill-box;transform-origin:${origin};` : ''}}`;
    s += a('.gm-walk', 'gmWalk') + a('.gm-legL', 'gmLegL', '50% 0') + a('.gm-legR', 'gmLegR', '50% 0') + a('.gm-arm', 'gmArm', '0 50%');
    s += a('.gm-bub.b0', 'gmBub1', '50% 100%') + a('.gm-bub.b1', 'gmBub2', '50% 100%') + a('.gm-tape.t0', 'gmTape1', 'center') + a('.gm-tape.t1', 'gmTape2', 'center');
    s += a('.gm-plot', 'gmPlot') + a('.gm-lap', 'gmLap') + a('.gm-pop.p1', 'gmP1', '50% 100%') + a('.gm-pop.p2', 'gmP2', '50% 100%') + a('.gm-pop.p3', 'gmP3', '50% 100%');
    [0, 1, 2, 3].forEach(i => { s += a('.gm-row' + i, 'gmRow' + i, '0 50%') + a('.gm-bar' + i, 'gmBar' + i, '50% 100%'); });
    [0, 1, 2].forEach(i => { s += a('.gm-li' + i, 'gmLi' + i, '0 50%'); });
    s += a('.gm-h', 'gmH', 'center');
    [0, 1, 2, 3, 4].forEach(i => { s += a('.gm-title' + i, 'gmTitle' + i) + a('.gm-qf' + i, 'gmQ' + i); });
    s += a('.gm-qline', 'gmQline', '0 50%');
    s += `@media (prefers-reduced-motion:reduce){.gm-svg *{animation-duration:${DUR * 1.4}s!important}}`;
    return s;
  }
  // ---------- gaya ilustrasi ilmiah: garis tinta tipis, warna kalem, anotasi bergaris penunjuk ----------
  const INK = '#2b2f2c';
  // tajuk bergaya figur ilmiah: siluet dari lingkaran bertumpuk dengan garis tepi tinta
  const crown = (pts, fill) => pts.map(([x, y, r]) => `<circle cx="${x + 3}" cy="${y + 4}" r="${r}" fill="#4f8f4a"/>`).join('') + pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
  const tree = (x, s, fill) => `<path d="M${x - 5 * s} ${G}L${x - 4 * s} ${G - 60 * s}H${x + 4 * s}L${x + 5 * s} ${G}Z" fill="#8a5f3f" stroke-linejoin="round"/><path d="M${x} ${G - 40 * s}l${-9 * s} ${-14 * s}M${x} ${G - 46 * s}l${8 * s} ${-12 * s}" stroke="#8a5f3f" stroke-width="3" stroke-linecap="round" fill="none"/>`
    + crown([[x, G - 80 * s, 26 * s], [x - 20 * s, G - 66 * s, 16 * s], [x + 20 * s, G - 68 * s, 16 * s], [x - 8 * s, G - 98 * s, 14 * s], [x + 12 * s, G - 92 * s, 14 * s]], fill)
    + `<path d="M${x - 12 * s} ${G - 86 * s}q6 -6 12 -2M${x + 6 * s} ${G - 72 * s}q6 -5 12 -1" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".35"/>`;
  const backTree = (x, h, w) => `<path d="M${x} ${G - h}C${x + w} ${G - h * .7} ${x + w} ${G - h * .25} ${x} ${G - h * .22}C${x - w} ${G - h * .25} ${x - w} ${G - h * .7} ${x} ${G - h}Z" class="sc-back" fill="#dcefd2"/><path d="M${x} ${G - h * .22}V${G}" class="sc-backt" stroke="#cdd8c2" stroke-width="2"/>`;
  // label anotasi: titik, garis penunjuk, teks
  const note = (x1, y1, x2, y2, txt, anchor = 'start', it = false) => `<g class="sc-note"><circle cx="${x1}" cy="${y1}" r="2" fill="${INK}"/><path d="M${x1} ${y1}L${x2} ${y2}H${x2 + (anchor === 'start' ? 6 : -6)}" stroke="${INK}" stroke-width=".9" fill="none"/><text x="${x2 + (anchor === 'start' ? 9 : -9)}" y="${y2 + 3.5}" text-anchor="${anchor}" font-size="10" ${it ? 'font-style="italic"' : ''} fill="${INK}" class="sc-ink">${E(txt)}</text></g>`;

  // ---------- jendela aplikasi: replika menu asli (bilah atas, sidebar ikon, isi halaman) ----------
  const WX = 466, WY = 14, WW = 356, WH = 186;
  const glyph = (id, x, y, s) => window.ebIcons?.has?.(id) ? ebIcons.glyph(id, s).replace('<svg ', `<svg x="${x}" y="${y}" `) : `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="4" fill="#9cc58a"/>`;
  const NAV = () => [['menu', tt('Menu', 'Menu')], ['data', tt('Data', 'Data')], ['analisis', tt('Analisis', 'Analysis')], ['eksplorasi', tt('Eksplorasi', 'Explore')], ['peta', tt('Peta', 'Map')]];
  const RAIL = ['data', 'analisis', 'statistik', 'peta', 'editor'];
  function win(cls, nav, rail, body, pointer) {
    let nx = WX + 96;
    const navs = NAV().map(([k, l]) => { const w = l.length * 5.2 + 12, on = k === nav, g = `${on ? `<rect x="${nx}" y="${WY + 6}" width="${w}" height="16" rx="8" class="w-pill" fill="#ebebef"/>` : ''}<text x="${nx + w / 2}" y="${WY + 17.5}" text-anchor="middle" font-size="8.6" font-weight="${on ? 700 : 500}" class="${on ? 'w-ink' : 'w-mute'}" fill="${on ? '#1d1d1f' : '#8e8e93'}">${E(l)}</text>`; if (on) pointer = pointer || [nx + w / 2 + 4, WY + 18]; nx += w + 2; return g; }).join('');
    const rails = RAIL.map((k, i) => { const y = WY + 40 + i * 27, on = k === rail; return `${on ? `<rect x="${WX + 9}" y="${y - 3}" width="24" height="24" rx="7" class="w-pill" fill="#ebebef"/><rect x="${WX + 6}" y="${y + 3}" width="2.5" height="12" rx="1.2" class="w-ind" fill="#1d1d1f"/>` : ''}${glyph(k, WX + 12, y, 18)}`; }).join('');
    const pt = pointer ? `<path transform="translate(${pointer[0]} ${pointer[1]})" d="M0 0l0 13 3.4-3.2 2.4 5.4 2.2-1-2.4-5.3 4.6-.3z" fill="#fff" stroke="#1d1d1f" stroke-width="1" stroke-linejoin="round"/>` : '';
    return `<g class="gm-pop ${cls}">
      <rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="11" class="w-bg" fill="#fff" stroke="#c7c7cc"/>
      <path d="M${WX} ${WY + 28}H${WX + WW}" class="w-line" stroke="#e5e5ea"/>
      <circle cx="${WX + 15}" cy="${WY + 14}" r="5.5" fill="#3f8f45"/><path d="M${WX + 12} ${WY + 16}q3 -7 6 -4" stroke="#fff" stroke-width="1.4" fill="none"/>
      <text x="${WX + 25}" y="${WY + 17.5}" font-size="9" font-weight="700" class="w-ink" fill="#1d1d1f">EcoBiometrics</text>${navs}
      <rect x="${WX + 6}" y="${WY + 34}" width="30" height="${WH - 42}" rx="11" class="w-rail" fill="#fff" stroke="#e5e5ea"/>${rails}
      ${body}${pt}
      <path d="M${STUMP - 8} ${WY + WH}l8 11 8-11z" class="w-bg" fill="#fff" stroke="#c7c7cc"/><path d="M${STUMP - 7} ${WY + WH - .5}h14" class="w-bgs" stroke="#fff" stroke-width="2"/></g>`;
  }
  const CX = WX + 46; // tepi kiri isi halaman

  function sceneHTML() {
    const steps = [tt('Pasang plot', 'Lay plot'), tt('Ukur DBH', 'Measure DBH'), tt('Isi lembar', 'Fill sheet'), tt('Analisis', 'Analyse'), tt('Grafik', 'Chart')];
    const titles = [tt('Pasang plot 20 × 20 m', 'Lay a 20 × 20 m plot'), tt('Ukur DBH setinggi 1,3 m', 'Measure DBH at 1.3 m'), tt('Menu Data › isi lembar Pohon', 'Data menu › fill the Tree sheet'), tt('Menu Analisis › INP dan H′', 'Analysis menu › IVI and H′'), tt('Editor plot › grafik siap terbit', 'Plot editor › publication chart')];
    const sx = i => 180 + i * 160;

    // popup 1: halaman Data, tab lembar Pohon-Tiang-Pancang-Semai
    const tabs = [tt('Pohon', 'Tree'), tt('Tiang', 'Pole'), tt('Pancang', 'Sapling'), tt('Semai', 'Seedling')];
    let tx = CX;
    const tabsSvg = tabs.map((l, i) => { const w = l.length * 5.4 + 16, g = `<rect x="${tx}" y="${WY + 36}" width="${w}" height="17" rx="6" ${i ? 'class="w-tab" fill="#f2f2f5"' : 'class="w-bg" fill="#fff" stroke="#c7c7cc"'}/><text x="${tx + w / 2}" y="${WY + 47.5}" text-anchor="middle" font-size="8.4" font-weight="${i ? 500 : 700}" class="${i ? 'w-mute' : 'w-ink'}" fill="${i ? '#6e6e73' : '#1d1d1f'}">${E(l)}</text>`; tx += w + 4; return g; }).join('');
    const cols = [[CX + 2, tt('Plot', 'Plot')], [CX + 34, tt('Nama ilmiah', 'Species')], [CX + 138, 'DBH (cm)'], [CX + 184, tt('Tinggi (m)', 'Height (m)')], [CX + 236, 'X'], [CX + 256, 'Y']];
    const rows = [['TP01', 'Shorea leprosula', '32,4', '24', '4,2', '6,1'], ['TP01', 'Schima wallichii', '21,8', '17', '11,5', '3,8'], ['TP02', 'Castanopsis argentea', '45,1', '28', '7,3', '14,6'], ['TP02', 'Altingia excelsa', '27,0', '21', '16,0', '9,2']];
    const p1 = win('p1', 'data', 'data', `${tabsSvg}
      <rect x="${CX}" y="${WY + 59}" width="${WW - 56}" height="15" class="w-bar" fill="#f7f7f9"/>
      ${cols.map(([x, l]) => `<text x="${x}" y="${WY + 69.5}" font-size="7.6" font-weight="600" class="w-mute" fill="#6e6e73">${E(l)}</text>`).join('')}
      ${rows.map((r, i) => `<g class="gm-row${i}"><path d="M${CX} ${WY + 94 + i * 20}H${WX + WW - 10}" class="w-line" stroke="#ececf0"/>${r.map((v, j) => `<text x="${cols[j][0]}" y="${WY + 88 + i * 20}" font-size="8.4" ${j === 1 ? 'font-style="italic"' : ''} class="w-ink" fill="#1d1d1f">${E(v)}</text>`).join('')}</g>`).join('')}
      <rect x="${CX}" y="${WY + 156}" width="1.2" height="10" fill="#1d1d1f" class="w-ind gm-caret"/>`);

    // popup 2: halaman Analisis, subnavigasi bagian dan tabel INP
    const subs = [tt('Ringkasan hasil', 'Summary'), tt('Keanekaragaman', 'Diversity'), tt('Komposisi', 'Composition'), tt('Struktur', 'Structure')];
    const AX = CX + 94;
    const p2 = win('p2', 'analisis', 'analisis', `
      ${subs.map((l, i) => `${i === 2 ? `<rect x="${CX}" y="${WY + 38 + i * 21}" width="86" height="17" rx="6" class="w-pill" fill="#ebebef"/>` : ''}<text x="${CX + 7}" y="${WY + 49.5 + i * 21}" font-size="8.4" font-weight="${i === 2 ? 700 : 500}" class="${i === 2 ? 'w-ink' : 'w-mute'}" fill="${i === 2 ? '#1d1d1f' : '#6e6e73'}">${E(l)}</text>`).join('')}
      <path d="M${AX - 6} ${WY + 38}V${WY + WH - 10}" class="w-line" stroke="#ececf0"/>
      <text x="${AX}" y="${WY + 48}" font-size="8.6" font-weight="700" class="w-ink" fill="#1d1d1f">${E(tt('Tabel 3. INP tingkat pohon', 'Table 3. Tree-stage IVI'))}</text>
      <path d="M${AX} ${WY + 55}H${WX + WW - 10}" stroke="#1d1d1f" class="w-rule" stroke-width="1"/>
      ${[[AX, tt('Spesies', 'Species')], [AX + 82, 'KR'], [AX + 108, 'FR'], [AX + 134, 'DR'], [AX + 160, 'INP']].map(([x, l]) => `<text x="${x}" y="${WY + 65}" font-size="7.6" font-weight="600" class="w-ink" fill="#1d1d1f">${E(l)}</text>`).join('')}
      <path d="M${AX} ${WY + 69}H${WX + WW - 10}" stroke="#1d1d1f" class="w-rule" stroke-width=".6"/>
      ${[['S. leprosula', '31,2', '22,0', '33,2', '86,4'], ['C. argentea', '18,4', '16,5', '27,9', '62,8'], ['S. wallichii', '15,6', '16,5', '12,1', '44,2']].map((r, i) => `<g class="gm-li${i}">${r.map((v, j) => `<text x="${AX + [0, 82, 108, 134, 160][j]}" y="${WY + 82 + i * 15}" font-size="8.2" ${j ? '' : 'font-style="italic"'} ${j === 4 ? 'font-weight="700"' : ''} class="w-ink" fill="#1d1d1f">${E(v)}</text>`).join('')}</g>`).join('')}
      <path d="M${AX} ${WY + 117}H${WX + WW - 10}" stroke="#1d1d1f" class="w-rule" stroke-width="1"/>
      <g class="gm-li2"><rect x="${AX}" y="${WY + 128}" width="170" height="38" rx="8" class="w-bar" fill="#f7f7f9"/><text x="${AX + 10}" y="${WY + 144}" font-size="9" font-weight="700" class="w-ink" fill="#1d1d1f">H′ = 2,77 · E = 0,84</text><text x="${AX + 10}" y="${WY + 158}" font-size="7.6" class="w-mute" fill="#6e6e73">${E(tt('Keanekaragaman sedang (Magurran 2004)', 'Moderate diversity (Magurran 2004)'))}</text></g>`);

    // popup 3: Editor plot, grafik bergaya jurnal
    const BX = CX + 30, BY = WY + 152, sp = [['S. lep', 86], ['C. arg', 63], ['S. wal', 44], ['A. exc', 31]];
    const p3 = win('p3', '', 'editor', `
      <rect x="${CX}" y="${WY + 36}" width="78" height="17" rx="6" class="w-tab" fill="#f2f2f5"/><text x="${CX + 8}" y="${WY + 47.5}" font-size="8.2" class="w-ink" fill="#1d1d1f">${E(tt('Gaya: Jurnal', 'Style: Journal'))} ▾</text>
      <rect x="${WX + WW - 76}" y="${WY + 36}" width="66" height="17" rx="8.5" fill="#1d1d1f" class="w-btn"/><text x="${WX + WW - 43}" y="${WY + 47.5}" text-anchor="middle" font-size="8.2" font-weight="700" fill="#fff" class="w-btnt">${E(tt('Unduh PNG', 'Save PNG'))}</text>
      <path d="M${BX} ${WY + 64}V${BY}H${BX + 200}" stroke="#1d1d1f" class="w-rule" stroke-width="1" fill="none"/>
      ${[0, 50, 100].map(v => `<path d="M${BX - 3} ${BY - v * .84}H${BX}" stroke="#1d1d1f" class="w-rule"/><text x="${BX - 5}" y="${BY - v * .84 + 3}" text-anchor="end" font-size="7" class="w-mute" fill="#6e6e73">${v}</text>`).join('')}
      <text transform="translate(${BX - 20} ${BY - 42}) rotate(-90)" text-anchor="middle" font-size="7.6" class="w-ink" fill="#1d1d1f">INP (%)</text>
      ${sp.map(([l, v], i) => { const x = BX + 18 + i * 46, h = v * .84; return `<g class="gm-bar${i}"><rect x="${x}" y="${BY - h}" width="24" height="${h}" fill="${['#4d7c4a', '#7da36f', '#a9c69a', '#d3e2c8'][i]}" stroke="#1d1d1f" stroke-width=".8" class="w-barc"/><path d="M${x + 12} ${BY - h - 7}v14M${x + 8} ${BY - h - 7}h8M${x + 8} ${BY - h + 7}h8" stroke="#1d1d1f" stroke-width=".8" class="w-rule"/></g><text x="${x + 12}" y="${BY + 10}" text-anchor="middle" font-size="7.4" font-style="italic" class="w-ink" fill="#1d1d1f">${l}</text>`; }).join('')}
      <g class="gm-h"><text x="${BX + 196}" y="${WY + 74}" text-anchor="end" font-size="8.4" font-weight="700" class="w-ink" fill="#1d1d1f">H′ = 2,77</text></g>`, [WX + 24, WY + 158]);

    return `<style>${css()}${sciCss()}</style><div class="lp-w"><div class="fs-card gm sci" aria-label="${tt('Animasi tahapan: pasang plot, ukur DBH, isi lembar data di aplikasi, analisis, lalu grafik', 'Step animation: lay plot, measure DBH, fill the sheet in the app, analyse, then chart')}">
    <svg viewBox="0 0 1000 350" class="fs-svg gm-svg" role="img" font-family="var(--f),system-ui">
      <defs>
        <pattern id="scHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" class="sc-hl" stroke="#c9b597" stroke-width="1.1"/></pattern>
        <marker id="scArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L9 5L0 9z" fill="${INK}" class="sc-inkf"/></marker>
      </defs>
      <!-- judul langkah aktif, bergaya label panel figur -->
      ${titles.map((x, i) => `<g class="gm-title${i}" opacity="0"><circle cx="50" cy="35" r="11" fill="none" stroke="${INK}" stroke-width="1.3" class="sc-inks"/><text x="50" y="39.5" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}" class="sc-ink">${'abcde'[i]}</text><text x="70" y="40" font-size="16" font-weight="650" fill="${INK}" class="sc-ink">${E(x)}</text></g>`).join('')}
            <!-- latar: siluet tegakan tipis -->
      ${[30, 92, 150, 222, 372, 548, 606, 724, 790, 858, 926, 978].map((x, i) => backTree(x, 74 + (i % 3) * 16, 17 + (i % 2) * 4)).join('')}
      <!-- profil tanah -->
      <rect x="0" y="${G}" width="1000" height="26" rx="3" class="sc-soil" fill="#9c8f52"/><path d="M0 ${G}H1000" stroke="#b9c9e6" stroke-width="3" class="sc-sky" opacity=".7"/>
      ${[[120, 3], [410, 4], [560, 3], [870, 4]].map(([x, n]) => Array.from({ length: n }, (_, j) => `<path d="M${x + j * 5} ${G}l${j % 2 ? 2 : -2} -9" stroke="#5f8a52" stroke-width="1.4" stroke-linecap="round"/>`).join('')).join('')}
      <!-- plot: patok dan garis ukur 20 m -->
      <g class="gm-plot"><path d="M250 ${G}V${G - 40}M520 ${G}V${G - 40}" stroke="${INK}" stroke-width="2.2" class="sc-inks"/><path d="M250 ${G - 40}l14 5-14 5z" fill="#d9822b"/><path d="M520 ${G - 40}l14 5-14 5z" fill="#d9822b"/>
        <path d="M254 ${G - 16}H516" stroke="${INK}" stroke-width=".9" marker-start="url(#scArr)" marker-end="url(#scArr)" class="sc-inks"/><rect x="368" y="${G - 24}" width="34" height="14" class="sc-gap" fill="var(--bg,#f6f7f9)"/><text x="385" y="${G - 13.5}" text-anchor="middle" font-size="10" font-weight="600" fill="${INK}" class="sc-ink">20 m</text></g>
      ${tree(165, .78, '#8fd07a')}${tree(880, .9, '#7cc46a')}${tree(962, .7, '#8fd07a')}
      ${[TREE1, TREE2].map((x, i) => `<g>${tree(x, 1, i ? '#6dbb5e' : '#7cc96a')}
        <ellipse class="gm-tape t${i}" cx="${x}" cy="${G - 34}" rx="7" ry="2.6" fill="none" stroke="#d9822b" stroke-width="2.6"/>
        <g class="gm-bub b${i}"><path d="M${x + 16} ${G - 2}V${G - 32}" stroke="${INK}" stroke-width=".9" marker-start="url(#scArr)" marker-end="url(#scArr)" class="sc-inks"/><text x="${x + 20}" y="${G - 14}" text-anchor="start" font-size="9.5" fill="${INK}" class="sc-ink">1,3 m</text>
          <path d="M${x + 7} ${G - 34}L${x + 30} ${G - 96}" stroke="${INK}" stroke-width=".8" class="sc-inks" stroke-dasharray="2 2"/><circle cx="${x + 38}" cy="${G - 118}" r="21" fill="#a9c8ea"/><text x="${x + 38}" y="${G - 114}" text-anchor="middle" font-size="12" font-weight="600" fill="#1d1d1f">${['32,4', '21,8'][i]}</text><text x="${x + 38}" y="${G - 146}" text-anchor="middle" font-size="10" fill="${INK}" class="sc-ink">DBH (cm)</text></g></g>`).join('')}
      <!-- meja kerja dan laptop -->
      <g class="sc-desk"><rect x="${STUMP - 30}" y="${G - 40}" width="76" height="6" rx="2" fill="#c98f5a"/>
        <path d="M${STUMP - 24} ${G - 34}V${G}M${STUMP + 40} ${G - 34}V${G}M${STUMP - 24} ${G - 20}H${STUMP + 40}" stroke="#7a5a3c" stroke-width="3" stroke-linecap="round"/>
        <rect x="${STUMP + 22}" y="${G - 52}" width="9" height="12" rx="2" fill="#ff6b6b"/><path d="M${STUMP + 31} ${G - 49}q5 0 5 4t-5 4" fill="none" stroke="#ff6b6b" stroke-width="2"/>
        <rect x="${STUMP + 34}" y="${G - 47}" width="11" height="7" rx="1" fill="#ffd166"/></g>
      <g class="gm-lap"><path d="M${STUMP - 13} ${G - 41}l-2 -22h28l-2 22z" fill="#4a5568"/><rect x="${STUMP - 10}" y="${G - 60}" width="22" height="15" rx="1" fill="#8ec5ff"/><rect x="${STUMP - 19}" y="${G - 42}" width="40" height="3" rx="1.5" fill="#718096"/></g>
      ${p1}${p2}${p3}
      <!-- tokoh: petugas lapangan, garis tinta -->
      <g class="gm-walk"><g transform="translate(${X0} ${G - 52})">
        <g class="gm-legL"><rect x="-6.5" y="30" width="6" height="22" rx="3" fill="#3d4a5c"/></g>
        <g class="gm-legR"><rect x=".5" y="30" width="6" height="22" rx="3" fill="#33404f"/></g>
        <rect x="-10" y="6" width="20" height="28" rx="9" fill="#ff8a3d"/><rect x="-10" y="15" width="20" height="3" fill="#ffd166"/>
        <circle cx="0" cy="-6" r="11" fill="#f6c9a0"/><circle cx="3.5" cy="-6" r="1.4" fill="#2b2f2c"/><path d="M2 -1q2.5 1.6 5 0" stroke="#2b2f2c" stroke-width="1.1" fill="none" stroke-linecap="round"/>
        <path d="M-12 -8q0-14 12-14t12 14z" fill="#3fa34d"/><rect x="-14" y="-9" width="28" height="4" rx="2" fill="#2f8a3d"/>
        <g class="gm-arm"><rect x="5" y="11" width="22" height="6" rx="3" fill="#f6c9a0"/></g>
        <rect x="-20" y="12" width="10" height="14" rx="2" fill="#fff"/><rect x="-18" y="15" width="6" height="1.4" fill="#c7c7cc"/><rect x="-18" y="18" width="6" height="1.4" fill="#c7c7cc"/>
      </g></g>
      <!-- skala -->
      <g class="sc-scale" transform="translate(40 ${G + 42})"><path d="M0 0H90" stroke="${INK}" stroke-width="3" class="sc-inks"/><path d="M45 0H90" stroke="var(--bg,#f6f7f9)" stroke-width="1.6" class="sc-gaps"/>${[0, 45, 90].map((x, i) => `<path d="M${x} -4V4" stroke="${INK}" class="sc-inks"/><text x="${x}" y="16" text-anchor="middle" font-size="9" fill="${INK}" class="sc-ink">${[0, 5, '10 m'][i]}</text>`).join('')}</g>
      <!-- bilah tahapan -->
      <path d="M${sx(0)} 312H${sx(4)}" stroke="#d8dbd6" class="sc-track" stroke-width="2"/>
      <path class="gm-qline" d="M${sx(0)} 312H${sx(4)}" stroke="${INK}" stroke-width="2"/>
      ${steps.map((l, i) => `<g><circle cx="${sx(i)}" cy="312" r="9" class="sc-node" fill="var(--bg,#f6f7f9)" stroke="#b9beb6" stroke-width="1.5"/><circle class="gm-qf${i}" cx="${sx(i)}" cy="312" r="9" fill="${INK}" opacity="0"/><text x="${sx(i)}" y="315.5" text-anchor="middle" font-size="9" font-weight="700" fill="#8e8e93">${'abcde'[i]}</text><text class="gm-qf${i} sc-qt" x="${sx(i)}" y="315.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" opacity="0">${'abcde'[i]}</text><text x="${sx(i)}" y="336" text-anchor="middle" font-size="11" font-weight="600" fill="#3a3a3c" class="sc-lab">${E(l)}</text></g>`).join('')}
    </svg></div></div>`;
  }
  function sciCss() {
    return `.gm-caret{animation:gmCaret 1s steps(1) infinite}@keyframes gmCaret{50%{opacity:0}}
    [data-theme="dark"] .gm-svg .sc-ink{fill:#e5e5ea}[data-theme="dark"] .gm-svg .sc-inks{stroke:#e5e5ea}[data-theme="dark"] .gm-svg .sc-inkf{fill:#e5e5ea}
    [data-theme="dark"] .gm-svg .sc-note path{stroke:#e5e5ea}[data-theme="dark"] .gm-svg .sc-note circle{fill:#e5e5ea}
    [data-theme="dark"] .gm-svg .sc-back{fill:#25302a}[data-theme="dark"] .gm-svg .sc-backt{stroke:#2e3a33}[data-theme="dark"] .gm-svg .sc-soil{fill:#4f4a2e}
    [data-theme="dark"] .gm-svg .sc-lab{fill:#d1d1d6}[data-theme="dark"] .gm-svg .sc-track{stroke:#3a3a3c}[data-theme="dark"] .gm-svg .gm-qline{stroke:#f5f5f7}
    [data-theme="dark"] .gm-svg [class^="gm-qf"]{fill:#f5f5f7}[data-theme="dark"] .gm-svg .sc-qt{fill:#1c1c1e}
    [data-theme="dark"] .gm-svg .w-bg{fill:#1c1c1e;stroke:#3a3a3c}[data-theme="dark"] .gm-svg .w-bgs{stroke:#1c1c1e}[data-theme="dark"] .gm-svg .w-rail{fill:#1c1c1e;stroke:#3a3a3c}
    [data-theme="dark"] .gm-svg .w-bar,[data-theme="dark"] .gm-svg .w-tab{fill:#2c2c2e}[data-theme="dark"] .gm-svg .w-pill{fill:#3a3a3c}[data-theme="dark"] .gm-svg .w-line{stroke:#3a3a3c}
    [data-theme="dark"] .gm-svg .w-ink{fill:#f5f5f7}[data-theme="dark"] .gm-svg .w-mute{fill:#98989d}[data-theme="dark"] .gm-svg .w-ind{fill:#f5f5f7}[data-theme="dark"] .gm-svg .w-rule{stroke:#d1d1d6}
    [data-theme="dark"] .gm-svg .w-btn{fill:#f5f5f7}[data-theme="dark"] .gm-svg .w-btnt{fill:#1c1c1e}[data-theme="dark"] .gm-svg .w-barc{stroke:#d1d1d6}`;
  }
  function simpleHTML() {
    const st = [
      ['straighten', tt('Ukur di lapangan', 'Measure in the field'), tt('Diameter setinggi dada, tinggi, dan posisi pohon di plot bersarang 20 × 20 m.', 'Diameter at breast height, height and tree position in nested 20 × 20 m plots.'), 'DBH · H · XY'],
      ['table_chart', tt('Isi lembar data', 'Fill the sheet'), tt('Satu lembar per tingkat: pohon, tiang, pancang, semai. Peran kolom dikenali otomatis.', 'One sheet per stratum: tree, pole, sapling, seedling. Column roles are detected automatically.'), 'XLSX · CSV'],
      ['query_stats', tt('Jadi grafik dan tabel', 'Get charts and tables'), tt('INP, Shannon, struktur tegakan, uji statistik, dan peta siap dilampirkan.', 'IVI, Shannon, stand structure, statistical tests and maps ready to attach.'), 'PNG · SVG · PDF'],
    ];
    return `<div class="lp-w"><div class="fs3">${st.map(([ic, h, p, tag], i) => `<div class="fs3-it"><span class="fs3-ic ms">${ic}</span><span class="fs3-no">${String(i + 1).padStart(2, '0')}</span><b>${h}</b><p>${p}</p><code>${tag}</code></div>`).join('<span class="fs3-ar" aria-hidden="true"></span>')}</div></div>`;
  }
  function mount() {
    const s = document.getElementById('lp-scene'); if (!s) return setTimeout(mount, 300);
    if (s.dataset.v === 'ic1') return; s.dataset.v = 'ic1'; s.innerHTML = simpleHTML();
  }
  window.ebScene = { html: sceneHTML };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
