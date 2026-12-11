// ===== Adegan flat bergaya game: plot → ukur DBH → buka laptop → popup menu aplikasi → grafik =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const G = 250;        // garis tanah
  const DUR = 16;       // detik per putaran
  const E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const backTree = (x, h, w, c) => `<rect x="${x - 2}" y="${G - h * .45}" width="4" height="${h * .45}" fill="#cbb89c"/><path d="M${x} ${G - h}L${x + w} ${G - h * .38}H${x - w}Z" fill="${c}"/>`;
  const tree = (x, s, c1, c2) => `<rect x="${x - 4.5 * s}" y="${G - 56 * s}" width="${9 * s}" height="${56 * s}" rx="${2 * s}" fill="#7a5230"/><circle cx="${x}" cy="${G - 76 * s}" r="${30 * s}" fill="${c1}"/><circle cx="${x - 16 * s}" cy="${G - 64 * s}" r="${17 * s}" fill="${c1}"/><circle cx="${x + 17 * s}" cy="${G - 66 * s}" r="${16 * s}" fill="${c1}"/><circle cx="${x - 9 * s}" cy="${G - 88 * s}" r="${12 * s}" fill="${c2}"/>`;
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
    const show = (name, a, b, extra = '') => k(name, [[0, 'opacity:0;transform:scale(.6)'], [a, 'opacity:0;transform:scale(.6)'], [a + 1.5, 'opacity:1;transform:scale(1)' + extra], [b - .5, 'opacity:1;transform:scale(1)'], [b, 'opacity:0;transform:scale(.95)'], [100, 'opacity:0']]);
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
  function popup(cls, crumb, body) {
    return `<g class="gm-pop ${cls}"><rect x="500" y="22" width="300" height="168" rx="14" fill="#fff" stroke="#d1d1d6"/><rect x="500" y="22" width="300" height="30" rx="14" fill="#f2f2f7"/><rect x="500" y="38" width="300" height="14" fill="#f2f2f7"/>
      <circle cx="516" cy="37" r="4" fill="#ff5f57"/><circle cx="530" cy="37" r="4" fill="#febc2e"/><circle cx="544" cy="37" r="4" fill="#28c840"/>
      <text x="560" y="41" font-size="11" font-weight="600" fill="#3a3a3c">${E(crumb)}</text>${body}
      <path d="M${STUMP - 2} 190l10 12 8-12z" fill="#fff" stroke="#d1d1d6"/><path d="M${STUMP - 1} 189h17" stroke="#fff" stroke-width="3"/></g>`;
  }
  function sceneHTML() {
    const steps = [tt('Buat plot', 'Lay plot'), tt('Ukur DBH', 'Measure DBH'), tt('Isi lembar', 'Fill sheet'), tt('Analisis', 'Analyse'), tt('Grafik', 'Chart')];
    const titles = [tt('Langkah 1 · Pasang plot 20 × 20 m', 'Step 1 · Lay a 20 × 20 m plot'), tt('Langkah 2 · Ukur DBH setinggi 1,3 m', 'Step 2 · Measure DBH at 1.3 m'), tt('Langkah 3 · Menu Data › isi Lembar Pohon', 'Step 3 · Data menu › fill the Tree sheet'), tt('Langkah 4 · Menu Analisis › INP dan H′', 'Step 4 · Analysis menu › IVI and H′'), tt('Langkah 5 · Editor plot › grafik siap terbit', 'Step 5 · Plot editor › publication chart')];
    const sx = i => 180 + i * 160;
    const p1 = popup('p1', tt('Data › Lembar Pohon', 'Data › Tree sheet'), `
      <g font-size="8.5" font-weight="600" fill="#8e8e93"><text x="514" y="72">${tt('Kode plot', 'Plot')}</text><text x="572" y="72">${tt('Nama ilmiah', 'Species')}</text><text x="676" y="72">DBH</text><text x="726" y="72">${tt('Tinggi', 'Height')}</text></g>
      <path d="M512 78h276" stroke="#e5e5ea"/>
      ${[['TP01', 'Shorea leprosula', '32,4', '24'], ['TP01', 'Schima wallichii', '21,8', '17'], ['TP02', 'Castanopsis argentea', '45,1', '28'], ['TP02', 'Altingia excelsa', '27,0', '21']].map((r, i) => `<g class="gm-row${i}" font-size="9.5" fill="#1d1d1f"><rect x="508" y="${84 + i * 24}" width="284" height="20" rx="5" fill="${i % 2 ? '#fff' : '#f7f7f9'}"/><text x="514" y="${98 + i * 24}">${r[0]}</text><text x="572" y="${98 + i * 24}" font-style="italic">${r[1]}</text><text x="676" y="${98 + i * 24}">${r[2]}</text><text x="726" y="${98 + i * 24}">${r[3]}</text></g>`).join('')}`);
    const p2 = popup('p2', tt('Analisis › Keanekaragaman dan INP', 'Analysis › Diversity and IVI'), `
      ${[[tt('INP tertinggi', 'Top IVI'), 'Shorea leprosula · 86,4'], [tt('Indeks Shannon', 'Shannon index'), 'H′ = 2,77 (sedang)'], [tt('Biomassa', 'Biomass'), 'AGB = 0,0673 (ρD²H)^0,976']].map((r, i) => `<g class="gm-li${i}"><rect x="512" y="${66 + i * 38}" width="276" height="32" rx="8" fill="#f7f7f9"/><text x="524" y="${80 + i * 38}" font-size="8.5" font-weight="600" fill="#8e8e93">${E(r[0])}</text><text x="524" y="${93 + i * 38}" font-size="11" font-weight="700" fill="#1d1d1f">${E(r[1])}</text></g>`).join('')}`);
    const p3 = popup('p3', tt('Editor plot › Grafik', 'Plot editor › Chart'), `
      <path d="M528 170h244M528 70v100" stroke="#d1d1d6"/>
      ${[[64, '#2f7d32'], [44, '#4f5fd9'], [84, '#f4511e'], [56, '#2f7d32']].map(([h, c], i) => `<rect class="gm-bar${i}" x="${552 + i * 52}" y="${170 - h}" width="30" height="${h}" rx="5" fill="${c}"/>`).join('')}
      <g class="gm-h"><rect x="700" y="62" width="76" height="22" rx="11" fill="#1d1d1f"/><text x="738" y="77" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">H′ 2,77</text></g>`);
    return `<style>${css()}</style><div class="lp-w"><div class="fs-card gm" aria-label="${tt('Animasi tahapan: pasang plot, ukur DBH, isi lembar data di aplikasi, analisis, lalu grafik', 'Step animation: lay plot, measure DBH, fill the sheet in the app, analyse, then chart')}">
    <svg viewBox="0 0 1000 340" class="fs-svg gm-svg" role="img" font-family="var(--f),system-ui">
      <!-- judul langkah aktif -->
      ${titles.map((x, i) => `<text class="gm-title${i}" x="40" y="40" font-size="17" font-weight="700" fill="#1d1d1f" opacity="0">${E(x)}</text>`).join('')}
      <!-- latar hutan flat -->
      <path d="M0 206 Q 120 162 240 190 T 480 182 T 720 178 T 1000 188 V${G}H0Z" fill="#e3efd8"/>
      ${[30, 95, 160, 230, 380, 540, 600, 720, 790, 860, 930, 975].map((x, i) => backTree(x, 70 + (i % 3) * 16, 16 + (i % 2) * 4, i % 2 ? '#bcd9a8' : '#a9cf95')).join('')}
      <rect x="0" y="${G}" width="1000" height="14" fill="#9cc77e"/><rect x="0" y="${G + 14}" width="1000" height="7" fill="#8a6a4a"/>
      <!-- plot -->
      <g class="gm-plot"><path d="M250 ${G}V${G - 38}M520 ${G}V${G - 38}" stroke="#3a3a3c" stroke-width="3"/><path d="M250 ${G - 38}l16 6-16 6z" fill="#e8762c"/><path d="M520 ${G - 38}l16 6-16 6z" fill="#e8762c"/><path d="M250 ${G - 22}H520" stroke="#e8762c" stroke-width="1.6" stroke-dasharray="6 5"/><text x="385" y="${G - 27}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3a3a3c">20 m</text></g>
      ${[140, 400, 560, 860].map(x => `<ellipse cx="${x}" cy="${G}" rx="18" ry="9" fill="#7fbf5f"/>`).join('')}
      ${tree(170, .8, '#5fa84a', '#8fcf6a')}${tree(880, .9, '#5fa84a', '#8fcf6a')}${tree(960, .7, '#4f9a3c', '#7fbf5f')}
      ${[TREE1, TREE2].map((x, i) => `<g>${tree(x, 1, i ? '#4f9a3c' : '#5fa84a', '#8fcf6a')}<ellipse class="gm-tape t${i}" cx="${x}" cy="${G - 34}" rx="7.5" ry="2.8" fill="none" stroke="#f4b400" stroke-width="3"/><g class="gm-bub b${i}"><rect x="${x - 38}" y="${G - 142}" width="76" height="22" rx="11" fill="#1d1d1f"/><text x="${x}" y="${G - 127}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">DBH ${['32,4', '21,8'][i]} cm</text></g></g>`).join('')}
      <!-- tunggul dan laptop -->
      <rect x="${STUMP - 22}" y="${G - 22}" width="46" height="22" rx="4" fill="#8a5a35"/><ellipse cx="${STUMP + 1}" cy="${G - 22}" rx="23" ry="5" fill="#b07a4c"/>
      <g class="gm-lap"><path d="M${STUMP - 14} ${G - 27}h30l-3 -22h-24z" fill="#3a3a3c"/><rect x="${STUMP - 9}" y="${G - 46}" width="20" height="14" rx="1.5" fill="#8ab4ff"/><rect x="${STUMP - 18}" y="${G - 28}" width="38" height="4" rx="2" fill="#636366"/></g>
      ${p1}${p2}${p3}
      <!-- tokoh -->
      <g class="gm-walk"><g transform="translate(${X0} ${G - 52})">
        <g class="gm-legL"><rect x="-6" y="31" width="5" height="21" rx="2.5" fill="#3a3a3c"/></g>
        <g class="gm-legR"><rect x="1" y="31" width="5" height="21" rx="2.5" fill="#3a3a3c"/></g>
        <rect x="-9" y="7" width="18" height="27" rx="7" fill="#e8762c"/><rect x="-9" y="14" width="18" height="2.6" fill="#ffd8a8"/>
        <circle cx="0" cy="-1" r="8" fill="#f2c7a5"/><path d="M-9 -3q0-11 9-11t9 11z" fill="#2f5d34"/><rect x="-11" y="-4" width="22" height="3" rx="1.5" fill="#2f5d34"/>
        <g class="gm-arm"><rect x="5" y="11" width="22" height="5" rx="2.5" fill="#f2c7a5"/></g>
        <rect x="-18" y="13" width="9" height="13" rx="2" fill="#fff" stroke="#3a3a3c" stroke-width="1"/>
      </g></g>
      <!-- bilah misi -->
      <path d="M${sx(0)} 304H${sx(4)}" stroke="#e5e5ea" stroke-width="4" stroke-linecap="round"/>
      <path class="gm-qline" d="M${sx(0)} 304H${sx(4)}" stroke="#1d1d1f" stroke-width="4" stroke-linecap="round"/>
      ${steps.map((l, i) => `<g><circle cx="${sx(i)}" cy="304" r="11" fill="#fff" stroke="#d1d1d6" stroke-width="2"/><circle class="gm-qf${i}" cx="${sx(i)}" cy="304" r="11" fill="#1d1d1f" opacity="0"/><text x="${sx(i)}" y="308" text-anchor="middle" font-size="10" font-weight="700" fill="#8e8e93">${i + 1}</text><text class="gm-qf${i}" x="${sx(i)}" y="308" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" opacity="0">${i + 1}</text><text x="${sx(i)}" y="332" text-anchor="middle" font-size="11.5" font-weight="600" fill="#3a3a3c">${E(l)}</text></g>`).join('')}
    </svg></div></div>`;
  }
  function mount() {
    const s = document.getElementById('lp-scene'); if (!s) return setTimeout(mount, 300);
    if (s.dataset.v === 'gm2') return; s.dataset.v = 'gm2'; s.innerHTML = sceneHTML();
  }
  window.ebScene = { html: sceneHTML };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
