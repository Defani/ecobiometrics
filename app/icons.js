// ===== Ikon dan thumbnail EcoBiometrics: garis datar + palet Tableau 10, tanpa gradasi/bayangan =====
(() => {
  // palet kategori Tableau 10
  const T = { blue: '#4E79A7', orange: '#F28E2B', red: '#E15759', teal: '#76B7B2', green: '#59A14F', yellow: '#EDC948', purple: '#B07AA1', pink: '#FF9DA7', brown: '#9C755F', gray: '#BAB0AC' };
  const P10 = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf']; // tab10 matplotlib
  // warna garis yang lebih pekat untuk ikon kecil (kontras di atas latar terang)
  const INK = { blue: '#3B6390', orange: '#D9771A', red: '#C9434A', teal: '#4E9893', green: '#468A3D', yellow: '#B8952A', purple: '#94608A', brown: '#7F5E49', gray: '#6E6E73' };

  // ikon garis dalam kotak 100×100 (dipusatkan pada area 22..78)
  const G = {
    menu: ['gray', '<rect x="25" y="25" width="21" height="21" rx="5"/><rect x="54" y="25" width="21" height="21" rx="5"/><rect x="25" y="54" width="21" height="21" rx="5"/><rect x="54" y="54" width="21" height="21" rx="5"/>'],
    data: ['blue', '<rect x="23" y="26" width="54" height="48" rx="6"/><path d="M23 40h54M23 57h54M41 26v48M59 26v48"/>'],
    analisis: ['green', '<path d="M26 74V50M42 74V34M58 74V44M74 74V26"/><path d="M22 74h56"/>'],
    eksplorasi: ['teal', '<path d="M24 74h52M24 74V26"/><circle cx="36" cy="60" r="3.5"/><circle cx="48" cy="52" r="3.5"/><circle cx="58" cy="44" r="3.5"/><circle cx="68" cy="34" r="3.5"/><path d="M32 66L72 30" stroke-dasharray="4 5"/>'],
    statistik: ['purple', '<path d="M22 72h56"/><path d="M24 72c10 0 14-40 26-40s16 40 26 40"/><path d="M50 32v40" stroke-dasharray="4 5"/>'],
    komunitas: ['orange', '<path d="M28 74V58h16v16M36 58V44h24M52 74V64h20v10M62 64V44M48 44V28"/>'],
    peta: ['red', '<path d="M50 76s-20-18-20-34a20 20 0 0 1 40 0c0 16-20 34-20 34z"/><circle cx="50" cy="42" r="7"/>'],
    profil: ['green', '<path d="M18 78h64"/><path d="M34 78V58"/><ellipse cx="34" cy="44" rx="12" ry="16"/><path d="M64 78V52"/><ellipse cx="64" cy="36" rx="14" ry="18"/>'],
    editor: ['yellow', '<path d="M24 74h52"/><path d="M28 64l12-14 10 8 16-22"/><path d="M62 30l10 2-2 10"/>'],
    belajar: ['brown', '<path d="M50 34c-8-6-18-8-26-6v42c8-2 18 0 26 6 8-6 18-8 26-6V28c-8-2-18 0-26 6z"/><path d="M50 34v42"/>'],
    notebook: ['gray', '<rect x="22" y="28" width="56" height="44" rx="6"/><path d="M32 44l8 6-8 6M46 58h14"/>'],
    panduan: ['gray', '<circle cx="50" cy="50" r="26"/><path d="M42 44a8 8 0 1 1 11 7.4c-2 .9-3 2.4-3 4.6v1"/><circle cx="50" cy="65" r="1.5"/>'],
    veg: ['green', '<rect x="24" y="24" width="52" height="52" rx="3"/><rect x="24" y="24" width="26" height="26" rx="2"/><rect x="24" y="24" width="13" height="13" rx="1.5"/><circle cx="62" cy="62" r="4"/><circle cx="58" cy="38" r="3"/><circle cx="38" cy="64" r="3"/>'],
    mang: ['teal', '<path d="M22 66q7-5 14 0t14 0 14 0 14 0"/><path d="M50 30v24M50 40q-10 4-12 20M50 40q10 4 12 20"/><path d="M42 30a8 6 0 0 1 16 0"/>'],
    blank: ['gray', '<rect x="28" y="22" width="44" height="56" rx="5"/><path d="M50 40v20M40 50h20"/>'],
    demo: ['orange', '<rect x="22" y="26" width="56" height="48" rx="6"/><path d="M30 64V54M40 64V46M50 64V50"/><path d="M58 40l14 8-14 8z"/>'],
  };

  // ---------- thumbnail: pratinjau grafik nyata, latar netral, garis bantu tipis ----------
  // bingkai sumbu penuh ala matplotlib + tick ke luar
  const grid = (w, h) => `<g stroke="var(--th-ax,#000)" stroke-width="1" fill="none"><rect x="20" y="12" width="${w - 36}" height="${h - 26}"/>${[.25, .5, .75].map(f => `<path d="M${20 + (w - 36) * f} ${h - 14}v4M16 ${12 + (h - 26) * f}h4"/>`).join('')}</g>`;
  const TH = {
    data: (w, h) => { const cw = (w - 40) / 4; return `<rect x="20" y="16" width="${w - 40}" height="${h - 32}" rx="6" fill="var(--th-card,#fff)" stroke="var(--th-line,#dfe2e6)"/><rect x="20" y="16" width="${w - 40}" height="16" rx="6" fill="var(--th-head,#f1f3f5)"/>${[0, 1, 2, 3, 4].map(r => `<path d="M20 ${32 + r * 14}H${w - 20}" stroke="var(--th-line,#e6e8eb)"/>${[0, 1, 2].map(c => `<rect x="${28 + c * cw}" y="${37 + r * 14}" width="${cw * (.45 + ((r + c) % 3) * .15)}" height="4" rx="2" fill="${c === 0 ? P10[r % 5] : 'var(--th-ink2,#c4c9cf)'}"/>`).join('')}`).join('')}`; },
    analisis: (w, h) => { const v = [.92, .68, .5, .38, .26]; return `${v.map((f, i) => `<rect x="70" y="${18 + i * 18}" width="${(w - 96) * f}" height="11" fill="${P10[i]}"/><rect x="20" y="${21 + i * 18}" width="${40 - i * 3}" height="5" rx="2.5" fill="var(--th-ink2,#c4c9cf)"/>`).join('')}<path d="M70 14V${h - 12}" stroke="var(--th-ink,#8a9099)"/>`; },
    eksplorasi: (w, h) => { const pts = [[.12, .78], [.2, .66], [.28, .7], [.36, .56], [.44, .5], [.52, .52], [.6, .4], [.68, .36], [.76, .3], [.84, .22]]; return `${grid(w, h)}<path d="M20 ${h - 14}H${w - 16}M20 ${h - 14}V12" stroke="var(--th-ink,#8a9099)"/>${pts.map(([x, y], i) => `<circle cx="${x * w}" cy="${y * h}" r="4" fill="${P10[0]}"/><circle cx="${x * w + 8}" cy="${(y + .12) * h}" r="4" fill="${P10[1]}"/>`).join('')}<path d="M${.1 * w} ${.82 * h}L${.88 * w} ${.2 * h}" stroke="var(--th-ink,#5f6670)" stroke-dasharray="5 4"/>`; },
    statistik: (w, h) => `${grid(w, h)}${[[.28, .3, .62, .46, T.blue], [.5, .22, .5, .36, T.orange], [.72, .42, .74, .58, T.red]].map(([x, a, b, m, c]) => `<path d="M${x * w} ${(a - .12) * h}V${a * h}M${x * w} ${b * h}V${(b + .12) * h}" stroke="var(--th-ink,#5f6670)"/><rect x="${x * w - 18}" y="${a * h}" width="36" height="${(b - a) * h}" fill="${c}"/><path d="M${x * w - 18} ${m * h}h36" stroke="#fff" stroke-width="2"/>`).join('')}<path d="M20 ${h - 14}H${w - 16}" stroke="var(--th-ink,#8a9099)"/>`,
    komunitas: (w, h) => { const n = 6, cs = 9; let cells = ''; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = i === j ? 1 : Math.abs(Math.sin(i * 3 + j * 5)) * .8; cells += `<rect x="${w - 30 - n * cs + j * cs}" y="${20 + i * cs}" width="${cs - 1}" height="${cs - 1}" fill="${T.blue}" fill-opacity="${.12 + v * .8}"/>`; } return `<g stroke="var(--th-ink,#5f6670)" fill="none" stroke-width="1.4"><path d="M24 ${h - 18}V70H44V${h - 18}M34 70V48H70M60 ${h - 18}V82H80V${h - 18}M70 82V48M52 48V28"/></g>${cells}`; },
    peta: (w, h) => `<rect x="14" y="12" width="${w - 28}" height="${h - 24}" rx="6" fill="var(--th-map,#eef1ea)"/><path d="M14 ${h * .62}q${w * .25} -18 ${w * .5} -4t${w * .5 - 28} -10" stroke="#a9cbe0" stroke-width="5" fill="none"/><g stroke="var(--th-cn,#d7ddcf)" fill="none"><path d="M30 34q40 10 70 -2t90 8"/><path d="M24 52q60 8 100 -4t90 6"/></g>${[[.2, .4, 0], [.32, .58, 1], [.46, .32, 4], [.58, .55, 1], [.7, .38, 0], [.42, .78, 2], [.8, .7, 4]].map(([x, y, c]) => `<circle cx="${x * w}" cy="${y * h}" r="5.5" fill="${P10[c]}" stroke="#fff" stroke-width="1.6"/>`).join('')}`,
    editor: (w, h) => `${grid(w, h)}<path d="M20 ${h - 14}H${w - 16}M20 ${h - 14}V12" stroke="var(--th-ink,#8a9099)"/><path d="M24 ${h * .72}L${w * .3} ${h * .55} ${w * .45} ${h * .62} ${w * .6} ${h * .38} ${w * .75} ${h * .42} ${w - 24} ${h * .22}" stroke="${P10[0]}" stroke-width="2" fill="none"/><path d="M24 ${h * .8}L${w * .3} ${h * .74} ${w * .45} ${h * .7} ${w * .6} ${h * .6} ${w * .75} ${h * .64} ${w - 24} ${h * .5}" stroke="${P10[1]}" stroke-width="2" fill="none"/><rect x="${w * .56}" y="${h * .14}" width="62" height="18" rx="4" fill="var(--th-card,#fff)" stroke="var(--th-line,#dfe2e6)"/><text x="${w * .56 + 31}" y="${h * .14 + 12.5}" text-anchor="middle" font-size="9" font-family="DejaVu Sans,Verdana,sans-serif" fill="var(--th-ink,#3a3f45)">H′ = 2,77</text>`,
    belajar: (w, h) => `<text x="${w / 2}" y="${h * .46}" text-anchor="middle" font-size="19" font-family="Georgia,serif" font-style="italic" fill="var(--th-ink,#3a3f45)">H′ = −Σ pᵢ ln pᵢ</text>${[.42, .26, .16, .1, .06].map((f, i) => `<rect x="${w / 2 - 70 + i * 30}" y="${h * .82 - f * 60}" width="22" height="${f * 60}" fill="${P10[i]}"/>`).join('')}`,
    veg: (w, h) => { const s = h - 30, x0 = w / 2 - s / 2, y0 = 15; return `<rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="none" stroke="var(--th-ink,#5f6670)" stroke-width="1.4"/><rect x="${x0}" y="${y0}" width="${s / 2}" height="${s / 2}" fill="none" stroke="var(--th-ink,#5f6670)" stroke-dasharray="3 3"/><rect x="${x0}" y="${y0}" width="${s / 4}" height="${s / 4}" fill="none" stroke="var(--th-ink,#5f6670)" stroke-dasharray="2 2"/>${[[.7, .3, 0, 7], [.62, .72, 1, 5], [.3, .76, 4, 4], [.86, .62, 0, 6], [.45, .58, 3, 3], [.82, .86, 1, 4]].map(([a, b, c, r]) => `<circle cx="${x0 + a * s}" cy="${y0 + b * s}" r="${r}" fill="${P10[c]}" fill-opacity=".9"/>`).join('')}`; },
    mang: (w, h) => `${[[T.teal, .2], [T.green, .4], [T.yellow, .6], [T.brown, .8]].map(([c, f], i) => `<rect x="${16 + (w - 32) * i / 4}" y="16" width="${(w - 32) / 4 - 3}" height="${h - 32}" rx="4" fill="${c}" fill-opacity=".22"/><rect x="${16 + (w - 32) * i / 4}" y="${h - 16 - (h - 32) * f}" width="${(w - 32) / 4 - 3}" height="${(h - 32) * f}" rx="4" fill="${c}" fill-opacity=".85"/>`).join('')}`,
    blank: (w, h) => `<rect x="${w / 2 - 44}" y="14" width="88" height="${h - 28}" rx="6" fill="var(--th-card,#fff)" stroke="var(--th-line,#dfe2e6)"/>${[0, 1, 2, 3].map(r => `<path d="M${w / 2 - 44} ${32 + r * 16}h88" stroke="var(--th-line,#eceef1)"/>`).join('')}<path d="M${w / 2 - 14} 14v${h - 28}M${w / 2 + 16} 14v${h - 28}" stroke="var(--th-line,#eceef1)"/>`,
    demo: (w, h) => `${[0, 1, 2].map(i => `<rect x="${20 + i * ((w - 40) / 3)}" y="14" width="${(w - 40) / 3 - 6}" height="24" rx="4" fill="var(--th-card,#fff)" stroke="var(--th-line,#dfe2e6)"/><rect x="${26 + i * ((w - 40) / 3)}" y="22" width="22" height="8" rx="2" fill="${P10[i]}"/>`).join('')}<rect x="20" y="44" width="${(w - 40) * .6}" height="${h - 58}" rx="4" fill="var(--th-card,#fff)" stroke="var(--th-line,#dfe2e6)"/>${[.8, .6, .45, .3].map((f, i) => `<rect x="${28 + i * 22}" y="${h - 20 - f * (h - 72)}" width="14" height="${f * (h - 72)}" fill="${P10[i]}"/>`).join('')}<rect x="${20 + (w - 40) * .6 + 6}" y="44" width="${(w - 40) * .4 - 6}" height="${h - 58}" rx="4" fill="var(--th-map,#eef1ea)"/>`,
  };
  TH.menu = TH.demo; TH.notebook = TH.data;

  // ikon: kotak berwarna lembut + garis berwarna pekat
  function glyph(id, size = 28) {
    const g = G[id]; if (!g) return '';
    const c = T[g[0]], ink = INK[g[0]];
    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true" class="ebi-g"><rect x="2" y="2" width="96" height="96" rx="24" fill="${c}" fill-opacity=".16"/><g fill="none" stroke="${ink}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">${g[1]}</g></svg>`;
  }
  // ikon garis tanpa kotak (untuk sidebar)
  function line(id, size = 22) {
    const g = G[id]; if (!g) return '';
    return `<svg viewBox="16 16 68 68" width="${size}" height="${size}" aria-hidden="true" class="ebi-l"><g fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">${g[1]}</g></svg>`;
  }
  // thumbnail kartu: pratinjau grafik
  function card(id, w = 240, h = 120) {
    const f = TH[id]; if (!f) return glyph(id, Math.min(w, h) * .6);
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" preserveAspectRatio="xMidYMid meet" class="ebi-c">${f(w, h)}</svg>`;
  }
  window.ebIcons = { card, glyph, line, has: id => !!G[id], color: id => G[id] ? T[G[id][0]] : T.gray, palette: P10, T };
})();
