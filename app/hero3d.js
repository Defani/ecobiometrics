// ===== Hero: dasbor produk (KPI, INP, kelas diameter) + profil 3D tegakan (three.js) dengan palet Tableau 10 =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const V = '0.160.0';
  const P = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf']; // tab10
  const SP = [['Shorea leprosula', 86.4], ['Castanopsis argentea', 62.8], ['Schima wallichii', 44.2], ['Altingia excelsa', 31.5], ['Litsea firma', 22.9]];

  function dashHTML() {
    const kpi = [[tt('Spesies', 'Species'), '87', '+6'], ['Shannon H′', '2,77', '+0,12'], [tt('Kerapatan', 'Density'), '412', 'ind/ha'], [tt('Biomassa', 'Biomass'), '312', 'Mg/ha']];
    const dc = [148, 96, 61, 38, 22, 13, 7];
    const max = 148;
    return `<div class="hd-win" aria-hidden="true">
      <div class="hd-bar"><span class="hd-dot"></span><b>${tt('Ringkasan tegakan', 'Stand summary')}</b><span class="hd-sub">TN Gunung Ciremai · 2026</span><span class="hd-sp"></span><span class="hd-chip">${tt('Tingkat', 'Stage')}: ${tt('Semua', 'All')} ▾</span><span class="hd-chip">${tt('Zona', 'Zone')}: ${tt('Semua', 'All')} ▾</span></div>
      <div class="hd-kpi">${kpi.map(([l, v, d], i) => `<div><small>${l}</small><b>${v}</b><em class="${i < 2 ? 'up' : ''}">${d}</em><svg viewBox="0 0 60 18"><path d="M0 ${14 - i}L10 ${12 - i} 20 ${13 - i} 30 ${9 - i} 40 ${10 - i} 50 ${6 - i} 60 ${4 - i}" fill="none" stroke="${P[i]}" stroke-width="1.6"/></svg></div>`).join('')}</div>
      <div class="hd-row">
        <div class="hd-card"><h4>${tt('INP 5 spesies teratas', 'Top 5 species by IVI')}</h4>${SP.map(([n, v], i) => `<div class="hd-hb"><span class="i">${n}</span><span class="tr"><i style="width:${v / 90 * 100}%;background:${P[i]}"></i></span><b>${String(v).replace('.', ',')}</b></div>`).join('')}</div>
        <div class="hd-card hd-3d"><h4>${tt('Profil 3D tegakan · plot 20 × 20 m', '3D stand profile · 20 × 20 m plot')}</h4><div class="hd-gl" id="hd-gl"></div><div class="hd-lg">${SP.map(([n], i) => `<span><i style="background:${P[i]}"></i>${n.split(' ')[0][0]}. ${n.split(' ')[1]}</span>`).join('')}</div></div>
      </div>
      <div class="hd-card hd-dc"><h4>${tt('Sebaran kelas diameter', 'Diameter class distribution')} <small>(ind/ha)</small></h4>
        <svg viewBox="0 0 520 92" class="hd-hist"><rect x="30" y="8" width="482" height="70" fill="none" stroke="var(--hd-ax)"/>${[0, .5, 1].map(f => `<path d="M26 ${78 - f * 66}H30" stroke="var(--hd-ax)"/><text x="24" y="${81 - f * 66}" text-anchor="end">${Math.round(f * max)}</text>`).join('')}${dc.map((v, i) => `<rect x="${40 + i * 67}" y="${78 - v / max * 66}" width="58" height="${v / max * 66}" fill="${P[i % 10]}" stroke="var(--hd-ax)" stroke-width=".6"/><text x="${67 + i * 67}" y="90" text-anchor="middle">${10 + i * 10}–${20 + i * 10}</text>`).join('')}<path d="M67 ${78 - 66}C 140 50, 260 66, 470 74" fill="none" stroke="var(--hd-ax)" stroke-width="1.4" stroke-dasharray="5 4"/></svg></div>
    </div>`;
  }

  // profil 3D realistis memakai mesin yang sama dengan halaman Profil 3D (app/profil.js)
  async function gl3d(host) {
    let n = 0; while (!window.ebProfil && n++ < 60) await new Promise(r => setTimeout(r, 150));
    const P = window.ebProfil; if (!P) { host.classList.add('off'); return; }
    let L; try { L = await P.lib(); } catch (e) { host.classList.add('off'); return; }
    const T = P.demo(); P.prime(T);
    const v = new P.Forest3D(host, L, { trees: T, plot: { w: 20, h: 20 }, mode: 'tex', parts: { crown: true, branches: true, leaves: true, roots: false }, rot: true, rotSpeed: 1.1, nat: true, transparent: true, zoom: false, camK: .6 });
    const loop = () => { requestAnimationFrame(loop); v.vis = v.vis && document.body.classList.contains('landing'); };
    host.classList.add('on');
  }

  function mount() {
    const hero = document.querySelector('#pg-landing .lp-hero'); if (!hero) return setTimeout(mount, 300);
    hero.querySelector('#lp-3d')?.remove();
    if (hero.querySelector('#lp-dash')) return;
    const d = document.createElement('div'); d.id = 'lp-dash'; d.innerHTML = dashHTML();
    const hg = hero.querySelector('.lp-hg') || hero; hg.appendChild(d);
    hero.classList.add('has-dash');
    try { const c = document.createElement('canvas'); if (c.getContext('webgl2') || c.getContext('webgl')) { const go = () => gl3d(d.querySelector('#hd-gl')); 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 400); } } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
