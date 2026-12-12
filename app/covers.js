// ===== Sampul materi Belajar bergaya seri buku akademik (tanpa merek penerbit) =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const esc = s => String(s ?? '').replace(/<[^>]+>/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COL = ['#137a69', '#1f6fb0', '#7b3fb5', '#c4621f', '#b83a3a', '#2d7f3a', '#8a6d0a', '#0e7c94'];
  // motif garis tipis per jenis metode (gaya figur ilmiah)
  // motif figur garis per jenis metode (tanpa lingkaran)
  const MOT = {
    indeks: (R) => { let d = '', y0 = 22; for (let k = 0; k < 14; k++) { const x = 18 + k * 15, y = 128 - 100 * Math.exp(-k * .32); d += `<rect x="${x}" y="${y.toFixed(1)}" width="10" height="${(128 - y).toFixed(1)}" fill="#fff" fill-opacity="${(.9 - k * .045).toFixed(2)}"/>`; } return `<path d="M14 18V128H226" stroke="#fff" fill="none"/>` + d; },
    kurva: (R) => { let p = 'M14 128', q = 'M14 128'; for (let x = 0; x <= 200; x += 8) { p += `L${14 + x} ${128 - Math.log(1 + x / 6) * 26}`; q += `L${14 + x} ${128 - Math.log(1 + x / 12) * 20}`; } return `<path d="M14 18V128H226" stroke="#fff" fill="none"/><path d="${p}" stroke="#fff" stroke-width="1.8" fill="none"/><path d="${q}" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>`; },
    uji: (R) => { const g = (m, s) => { let d = ''; for (let x = 0; x <= 210; x += 5) { const z = (x - m) / s; d += `${x ? 'L' : 'M'}${14 + x} ${128 - Math.exp(-z * z / 2) * 92}`; } return d; }; return `<path d="M14 128H226" stroke="#fff"/><path d="${g(80, 26)}" stroke="#fff" stroke-width="1.8" fill="none"/><path d="${g(132, 30)}" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" fill="none"/><path d="M94 128V40M146 128V44" stroke="#fff" stroke-opacity=".55" stroke-dasharray="2 3"/>`; },
    ordinasi: (R) => { let m = ''; for (let k = 0; k < 26; k++) { const x = 40 + R() * 160, y = 30 + R() * 96; m += `<path d="M${(x - 3).toFixed(1)} ${y.toFixed(1)}h6M${x.toFixed(1)} ${(y - 3).toFixed(1)}v6" stroke="#fff" stroke-opacity=".75"/>`; } return `<path d="M14 78H226M120 18V138" stroke="#fff" stroke-opacity=".35" stroke-dasharray="3 3"/>` + m + [[60, 30], [200, 50], [170, 128], [52, 118]].map(([x, y]) => `<path d="M120 78L${x} ${y}" stroke="#fff" stroke-width="1.6"/><path d="M${x} ${y}l${(120 - x) * .08} ${(78 - y) * .08}" stroke="#fff" stroke-width="3"/>`).join(''); },
  };
  function wrap(s, n) { const w = esc(s).split(/\s+/), L = []; let l = ''; for (const x of w) { if ((l + ' ' + x).trim().length > n && l) { L.push(l); l = x; } else l = (l + ' ' + x).trim(); } if (l) L.push(l); return L; }
  let ORDER = null;
  function cover(x, gi) {
    try { if (!ORDER) ORDER = LEARN().map(y => y.id); } catch (e) { ORDER = []; }
    const no = Math.max(0, ORDER.indexOf(x.id)) + 1, j = (window.LMETA && LMETA[x.id]?.[1]) || 'indeks', c = COL[gi % COL.length];
    let s = 0; for (const ch of x.id) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const R = () => (s = (s * 16807 + 7) % 2147483647) / 2147483647;
    const yr = typeof lYear === 'function' ? lYear(x) : '', lines = wrap(x.title, 18).slice(0, 4);
    return `<svg class="lcov bk" viewBox="0 0 240 340" preserveAspectRatio="xMidYMid meet" aria-hidden="true" font-family="Arial, Helvetica, sans-serif">
      <rect width="240" height="340" fill="#fff"/>
      <text x="16" y="24" font-size="7.5" letter-spacing="1.6" fill="#666">${tt('SERI METODE EKOLOGI HUTAN', 'FOREST ECOLOGY METHODS SERIES')}</text>
      <text x="224" y="24" font-size="7.5" text-anchor="end" fill="#666">Vol. ${String(no).padStart(2, '0')}</text>
      <path d="M16 32H224" stroke="#1b1b1b" stroke-width=".8"/>
      ${lines.map((l, i) => `<text x="16" y="${62 + i * 23}" font-size="19" font-weight="700" fill="#141414" letter-spacing="-.3">${l}</text>`).join('')}
      <text x="16" y="${70 + lines.length * 23}" font-size="9.5" fill="${c}" font-weight="700">${esc(x.g)}</text>
      <text x="16" y="${84 + lines.length * 23}" font-size="8.5" fill="#555">${yr ? tt('Rumus sejak ', 'Formula since ') + yr + ' · ' : ''}${(typeof LJ === 'function' ? LJ()[j] : j) || ''}</text>
      <g transform="translate(0,192)"><rect width="240" height="148" fill="${c}"/>${(MOT[j] || MOT.indeks)(R)}
        <text x="16" y="136" font-size="8" letter-spacing="1.2" fill="#fff" fill-opacity=".85">ECOBIOMETRICS</text></g>
    </svg>`;
  }
  function hook() {
    if (typeof lCover !== 'function') return setTimeout(hook, 300);
    try { window.lCover = cover; } catch (e) { }
    // perender rak buku menyusun sampul sendiri (.bkc): ganti isinya dengan sampul seri
    const swap = () => { const g = document.getElementById('lgrid'); if (!g) return; let L_; try { L_ = LEARN(); } catch (e) { return; } const groups = [...new Set(L_.map(x => x.g))];
      g.querySelectorAll('[data-lopen]').forEach(card => { const bk = card.querySelector('.bkc'); if (!bk || bk.dataset.sr) return; const x = L_.find(y => y.id === card.dataset.lopen); if (!x) return; bk.dataset.sr = 1; bk.innerHTML = cover(x, groups.indexOf(x.g)); }); };
    const g0 = document.getElementById('lgrid'); if (g0) new MutationObserver(swap).observe(g0, { childList: true, subtree: true }); swap();
    document.body.classList.add('lbk');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
