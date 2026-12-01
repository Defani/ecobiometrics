/* Mini WebGIS tanpa pustaka: ubin OpenStreetMap + titik SVG.
   Geser (drag), zoom (roda mouse, dobel klik, tombol +/−), klik titik untuk popup,
   skala, koordinat kursor, dan atribusi OSM. Ubin butuh internet; titik tetap tampil tanpa ubin. */
'use strict';
(function () {
  const TILE = 256, MINZ = 2, MAXZ = 19;
  const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lonX = (lon, z) => (lon + 180) / 360 * TILE * 2 ** z;
  const latY = (lat, z) => { const s = Math.sin(clamp(lat, -85.0511, 85.0511) * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * TILE * 2 ** z };
  const xLon = (x, z) => x / (TILE * 2 ** z) * 360 - 180;
  const yLat = (y, z) => { const n = Math.PI - 2 * Math.PI * y / (TILE * 2 ** z); return 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))) };
  const wrapLon = l => ((l + 180) % 360 + 360) % 360 - 180;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  class MiniMap {
    constructor(el, opt = {}) {
      this.el = el; this.opt = opt;
      this.z = 4; this.c = { lat: -2, lon: 118 };
      this.w = 0; this.h = 0; this.pts = []; this.sel = -1; this.r = 6;
      this.tiles = new Map(); this.ok = 0; this.bad = 0;
      this.labels = { zin: 'Zoom in', zout: 'Zoom out', fit: 'Fit to data', warn: 'Map tiles could not be loaded. Check your internet connection; points are still shown.' };
      el.classList.add('mm');
      el.innerHTML = '<div class="mm-tiles"></div><svg class="mm-pts" xmlns="http://www.w3.org/2000/svg"></svg><div class="mm-pop" hidden></div>' +
        '<div class="mm-ctl"><button type="button" data-a="in"><span class="ms">add</span></button><button type="button" data-a="out"><span class="ms">remove</span></button><button type="button" data-a="fit"><span class="ms">fit_screen</span></button></div>' +
        '<div class="mm-leg" hidden></div><div class="mm-warn" hidden></div>' +
        '<div class="mm-info"><span class="mm-xy"></span><span class="mm-sc"><i></i><b></b></span></div>' +
        '<div class="mm-att"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></div>';
      this.tl = el.querySelector('.mm-tiles'); this.svg = el.querySelector('.mm-pts'); this.pop = el.querySelector('.mm-pop');
      this.leg = el.querySelector('.mm-leg'); this.warn = el.querySelector('.mm-warn');
      this.xy = el.querySelector('.mm-xy'); this.scI = el.querySelector('.mm-sc i'); this.scB = el.querySelector('.mm-sc b');
      this.updateLabels();
      this.bind();
      new ResizeObserver(() => this.resize()).observe(el);
      this.resize();
    }
    updateLabels() {
      const L = this.labels, b = this.el.querySelectorAll('.mm-ctl button');
      b[0].title = L.zin; b[1].title = L.zout; b[2].title = L.fit; this.warn.textContent = L.warn;
    }
    resize() {
      const w = this.el.clientWidth, h = this.el.clientHeight;
      if (w === this.w && h === this.h) return;
      const first = !this.w && w; this.w = w; this.h = h;
      if (first && this._wantFit) { this._wantFit = false; this.fit() } else this.draw();
    }
    /* ---- geometry ---- */
    origin() { const cx = lonX(this.c.lon, this.z), cy = latY(this.c.lat, this.z); return { left: Math.round(cx - this.w / 2), top: Math.round(cy - this.h / 2), cx, cy } }
    setCenterPx(cx, cy, z = this.z) {
      const max = TILE * 2 ** z;
      this.c = { lat: yLat(clamp(cy, 0, max), z), lon: wrapLon(xLon(cx, z)) };
    }
    zoomAt(px, py, nz) {
      nz = clamp(Math.round(nz), MINZ, MAXZ); if (nz === this.z) return;
      const o = this.origin(), lon = xLon(o.left + px, this.z), lat = yLat(o.top + py, this.z);
      const left = lonX(lon, nz) - px, top = latY(lat, nz) - py;
      this.z = nz; this.setCenterPx(left + this.w / 2, top + this.h / 2, nz); this.draw();
    }
    fit(pad = 56) {
      if (!this.w || !this.h) { this._wantFit = true; return }
      const P = this.pts; this.sel = -1;
      if (!P.length) { this.z = 4; this.c = { lat: -2, lon: 118 }; this.draw(); return }
      let a = 90, b = -90, c = 180, d = -180;
      P.forEach(p => { a = Math.min(a, p.lat); b = Math.max(b, p.lat); c = Math.min(c, p.lon); d = Math.max(d, p.lon) });
      let z = 17;
      if (a !== b || c !== d) for (z = 18; z > MINZ; z--) { if (lonX(d, z) - lonX(c, z) <= this.w - 2 * pad && latY(a, z) - latY(b, z) <= this.h - 2 * pad) break }
      this.z = z; this.c = { lat: (a + b) / 2, lon: (c + d) / 2 }; this.draw();
    }
    setPoints(pts, o = {}) {
      this.pts = pts; this.r = o.r || this.r; if (!o.keepSel) this.sel = -1;
      if (o.fit) this.fit(); else this.draw();
    }
    setLegend(html) { this.leg.hidden = !html; this.leg.innerHTML = html || '' }
    /* ---- drawing ---- */
    draw() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = 0; this.paint() }) }
    paint() {
      const { z, w, h } = this; if (!w || !h) return;
      const o = this.origin(), n = 2 ** z, need = new Set();
      const x0 = Math.floor(o.left / TILE), x1 = Math.floor((o.left + w) / TILE), y0 = Math.max(0, Math.floor(o.top / TILE)), y1 = Math.min(n - 1, Math.floor((o.top + h) / TILE));
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
        const k = z + '/' + x + '/' + y; need.add(k);
        let im = this.tiles.get(k);
        if (!im) {
          im = new Image(); im.className = 'mm-tile'; im.alt = ''; im.draggable = false; im.decoding = 'async';
          im.onload = () => { this.ok++; im.classList.add('on'); this.warn.hidden = true };
          im.onerror = () => { this.bad++; if (this.bad >= 3 && !this.ok) this.warn.hidden = false };
          im.src = TILE_URL.replace('{z}', z).replace('{x}', ((x % n) + n) % n).replace('{y}', y);
          this.tl.appendChild(im); this.tiles.set(k, im);
        }
        im.style.transform = `translate(${x * TILE - o.left}px,${y * TILE - o.top}px)`;
      }
      for (const [k, im] of this.tiles) if (!need.has(k)) { im.remove(); this.tiles.delete(k) }
      /* titik */
      const out = [], R = this.r;
      this.pts.forEach((p, i) => {
        const x = lonX(p.lon, z) - o.left, y = latY(p.lat, z) - o.top;
        if (x < -20 || y < -20 || x > w + 20 || y > h + 20) return;
        out.push(`<circle data-i="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === this.sel ? R + 2 : R}" fill="${p.color}" stroke="${i === this.sel ? '#111' : '#fff'}" stroke-width="${i === this.sel ? 2.2 : 1.4}" fill-opacity=".92"/>`);
      });
      this.svg.innerHTML = out.join('');
      this.placePop(o);
      this.scale();
    }
    placePop(o = this.origin()) {
      const p = this.pts[this.sel];
      if (!p || !this.opt.popup) { this.pop.hidden = true; return }
      const x = lonX(p.lon, this.z) - o.left, y = latY(p.lat, this.z) - o.top;
      if (x < 0 || y < 0 || x > this.w || y > this.h) { this.pop.hidden = true; return }
      if (!this._popFor || this._popFor !== this.sel) { this.pop.innerHTML = this.opt.popup(p, this.sel); this._popFor = this.sel }
      this.pop.hidden = false;
      this.pop.style.left = x + 'px'; this.pop.style.top = (y - this.r - 10) + 'px';
    }
    scale() {
      const lat = this.c.lat, mpp = 156543.03392 * Math.cos(lat * Math.PI / 180) / 2 ** this.z;
      const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000, 2000000];
      let m = steps[0]; for (const s of steps) { if (s / mpp <= 110) m = s }
      this.scI.style.width = Math.max(10, m / mpp) + 'px'; this.scB.textContent = m >= 1000 ? (m / 1000) + ' km' : m + ' m';
    }
    select(i) { this.sel = i; this._popFor = null; this.draw() }
    /* ---- interaksi ---- */
    bind() {
      const el = this.el; let drag = null;
      el.addEventListener('pointerdown', e => {
        if (e.button > 0 || e.target.closest('.mm-ctl,.mm-leg,.mm-pop,.mm-att,.mm-warn')) return;
        const o = this.origin(); drag = { x: e.clientX, y: e.clientY, cx: o.cx, cy: o.cy, moved: false, target: e.target };
        el.classList.add('drag');
      });
      window.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
        if (drag) {
          const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
          if (!drag.moved && Math.hypot(dx, dy) > 3) drag.moved = true;
          if (drag.moved) { this.setCenterPx(drag.cx - dx, drag.cy - dy); this.draw() }
        }
        if (px >= 0 && py >= 0 && px <= r.width && py <= r.height) {
          const o = this.origin(), lat = yLat(o.top + py, this.z), lon = wrapLon(xLon(o.left + px, this.z));
          this.xy.textContent = lat.toFixed(5) + ', ' + lon.toFixed(5);
        }
      });
      window.addEventListener('pointerup', () => {
        if (!drag) return; const d = drag; drag = null; el.classList.remove('drag');
        if (d.moved) return;
        const c = d.target.closest && d.target.closest('circle[data-i]');
        if (c) this.select(+c.dataset.i); else if (this.sel >= 0) this.select(-1);
      });
      el.addEventListener('wheel', e => {
        e.preventDefault(); const t = Date.now(); if (t - (this._wt || 0) < 140) return; this._wt = t;
        const r = el.getBoundingClientRect(); this.zoomAt(e.clientX - r.left, e.clientY - r.top, this.z + (e.deltaY < 0 ? 1 : -1));
      }, { passive: false });
      el.addEventListener('dblclick', e => {
        if (e.target.closest('.mm-ctl,.mm-leg,.mm-pop,.mm-att')) return;
        const r = el.getBoundingClientRect(); this.zoomAt(e.clientX - r.left, e.clientY - r.top, this.z + 1);
      });
      el.querySelector('.mm-ctl').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.a === 'in') this.zoomAt(this.w / 2, this.h / 2, this.z + 1);
        else if (b.dataset.a === 'out') this.zoomAt(this.w / 2, this.h / 2, this.z - 1);
        else this.fit();
      });
    }
  }
  window.MiniMap = MiniMap; window.MM_esc = esc;
})();
