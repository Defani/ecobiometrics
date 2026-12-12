// ===== Sampul materi Belajar bergaya seri buku akademik (tanpa merek penerbit) =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const esc = s => String(s ?? '').replace(/<[^>]+>/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COL = ['#1b4332', '#2d6a4f', '#6b4f2f', '#40624a', '#7a6a2f', '#2f4f4f', '#5e503f', '#3a5a40'];
  // motif garis tipis per jenis metode (gaya figur ilmiah)
  const MOT = {
    indeks: (R) => Array.from({ length: 8 }, (_, i) => `<ellipse cx="170" cy="96" rx="${18 + i * 17}" ry="${11 + i * 10}" transform="rotate(-14 170 96)" fill="none" stroke="#fff" stroke-opacity="${.75 - i * .07}" stroke-width="1"/>`).join(''),
    kurva: (R) => { let p = 'M14 128', q = 'M14 128'; for (let x = 0; x <= 200; x += 8) { p += `L${14 + x} ${128 - Math.log(1 + x / 6) * 26}`; q += `L${14 + x} ${128 - Math.log(1 + x / 12) * 20}`; } return `<path d="M14 18V128H226" stroke="#fff" fill="none"/><path d="${p}" stroke="#fff" stroke-width="1.6" fill="none"/><path d="${q}" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>`; },
    uji: (R) => { const g = (m, s) => { let d = ''; for (let x = 0; x <= 210; x += 5) { const z = (x - m) / s; d += `${x ? 'L' : 'M'}${14 + x} ${128 - Math.exp(-z * z / 2) * 92}`; } return d; }; return `<path d="M14 128H226" stroke="#fff"/><path d="${g(80, 26)}" stroke="#fff" stroke-width="1.6" fill="none"/><path d="${g(132, 30)}" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" fill="none"/><path d="M94 128V40M146 128V44" stroke="#fff" stroke-opacity=".5" stroke-dasharray="2 3"/>`; },
    ordinasi: (R) => `<path d="M14 82H226M120 14V140" stroke="#fff" stroke-opacity=".35" stroke-dasharray="3 3"/>` + [[78, 64, 30, 18, -20], [140, 96, 34, 20, 15], [112, 52, 24, 14, 40]].map(([x, y, a, b, r], k) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})" fill="none" stroke="#fff" stroke-opacity="${.9 - k * .2}"/>` + Array.from({ length: 7 }, () => `<circle cx="${x + (R() - .5) * a * 1.4}" cy="${y + (R() - .5) * b * 1.4}" r="1.8" fill="#fff" fill-opacity="${.9 - k * .2}"/>`).join('')).join(''),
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
