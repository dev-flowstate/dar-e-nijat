/* =========================================================
   DARE-E-NIJAT — core: namespace, math, input, storage, draw helpers
   ========================================================= */
'use strict';
(function () {
  const N = (window.N = {});
  const W = (N.W = 960), H = (N.H = 540);

  // ?debug in the URL: record runtime errors into the page title (used for automated testing)
  if (/[?&]debug/.test(location.search)) {
    window.__errs = [];
    document.documentElement.classList.add('debug');
    window.addEventListener('error', (e) => { window.__errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); document.title = 'ERR ' + window.__errs.join(' | '); });
  }
  const PI = Math.PI;

  /* ---------- math ---------- */
  N.rand = (a, b) => a + Math.random() * (b - a);
  N.randi = (a, b) => Math.floor(N.rand(a, b + 1));
  N.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  N.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  N.lerp = (a, b, t) => a + (b - a) * t;
  N.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  N.angDiff = (a, b) => {
    let d = a - b;
    while (d > PI) d -= 2 * PI;
    while (d < -PI) d += 2 * PI;
    return d;
  };
  N.ease = {
    outBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    outElastic(t) { if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * PI / 3)) + 1; },
  };
  N.now = 0;

  /* ---------- input (keyboard + virtual touch keys) ---------- */
  const Input = (N.Input = {
    down: new Set(),
    pressed: new Set(),
    map: {
      ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
      ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
      KeyZ: 'a', KeyJ: 'a', KeyX: 'b', KeyK: 'b', Space: 'c', KeyE: 'c', KeyL: 'c',
      KeyP: 'pause', Escape: 'pause', Enter: 'enter',
    },
    press(v) { if (!this.down.has(v)) this.pressed.add(v); this.down.add(v); },
    release(v) { this.down.delete(v); },
    isDown(v) { return this.down.has(v); },
    hit(v) { return this.pressed.has(v); },
    endFrame() { this.pressed.clear(); },
    clear() { this.down.clear(); this.pressed.clear(); },
  });
  addEventListener('keydown', (e) => {
    const v = Input.map[e.code];
    if (!v) return;
    if (['up', 'down', 'left', 'right', 'c'].includes(v)) e.preventDefault();
    if (!e.repeat) Input.press(v);
  });
  addEventListener('keyup', (e) => { const v = Input.map[e.code]; if (v) Input.release(v); });
  addEventListener('blur', () => Input.clear());

  /* ---------- session progress (localStorage keeps it across refresh) ---------- */
  N.Store = {
    key: 'darenijat-progress-v1',
    d: null,
    fresh() { return { done: [false, false, false], score: [0, 0, 0], best: [0, 0, 0] }; },
    load() {
      this.d = this.fresh();
      try {
        const s = JSON.parse(localStorage.getItem(this.key) || 'null');
        if (s && Array.isArray(s.done) && s.done.length === 3) Object.assign(this.d, s);
      } catch (e) { /* storage unavailable: session-only progress */ }
    },
    save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { /* ignore */ } },
    unlocked(i) { return i === 0 || !!this.d.done[i - 1]; },
    complete(i, score) {
      this.d.done[i] = true;
      this.d.score[i] = score;
      this.d.best[i] = Math.max(this.d.best[i] || 0, score);
      this.save();
    },
    total() { return this.d.score.reduce((a, b) => a + b, 0); },
    reset() { this.d = this.fresh(); this.save(); },
  };

  /* ---------- drawing helpers ---------- */
  N.OUT = '#1a1020';
  N.FONT = 'Bangers, "Luckiest Guy", Impact, sans-serif';
  N.FONT2 = '"Baloo 2", "Comic Sans MS", "Trebuchet MS", sans-serif';

  N.makeCanvas = function (w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    if (fn) fn(c.getContext('2d'), c);
    return c;
  };

  N.rr = function (ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  N.circle = function (ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw || 3; ctx.strokeStyle = stroke; ctx.stroke(); }
  };

  N.star = function (ctx, x, y, r1, r2, n, fill, stroke, rot) {
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? r2 : r1;
      const a = (i / (n * 2)) * PI * 2 - PI / 2 + (rot || 0);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = 2.5; ctx.strokeStyle = stroke; ctx.stroke(); }
  };

  N.heart = function (ctx, x, y, s, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.8, y - s * 1.3, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
    ctx.closePath();
    ctx.fillStyle = fill || '#ff2e63'; ctx.fill();
    if (stroke) { ctx.lineWidth = 2; ctx.strokeStyle = stroke; ctx.stroke(); }
  };

  /* comic text with heavy outline + drop shadow */
  N.text = function (ctx, str, x, y, o) {
    o = o || {};
    const size = o.size || 32;
    ctx.save();
    ctx.font = `${o.weight || ''} ${size}px ${o.font || N.FONT}`;
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.base || 'middle';
    if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    ctx.lineJoin = 'round';
    if (o.shadow !== false) {
      ctx.fillStyle = o.shadowColor || '#000';
      ctx.fillText(str, x + size * 0.06, y + size * 0.09);
      if (o.stroke !== 0) { ctx.lineWidth = o.stroke || size * 0.16; ctx.strokeStyle = o.shadowColor || '#000'; ctx.strokeText(str, x + size * 0.06, y + size * 0.09); }
    }
    if (o.stroke !== 0) { ctx.lineWidth = o.stroke || size * 0.16; ctx.strokeStyle = o.strokeColor || '#000'; ctx.strokeText(str, x, y); }
    ctx.fillStyle = o.color || '#fff';
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  /* comic starburst shape */
  N.burst = function (ctx, x, y, rx, ry, spikes, fill, stroke, jitter) {
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * PI * 2;
      const k = i % 2 ? 0.74 : 1 + (jitter ? jitter[i % jitter.length] : 0);
      ctx.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.lineWidth = 4; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
  };

  /* speech bubble; (x,y) is the tip of the tail */
  N.speech = function (ctx, str, x, y, o) {
    o = o || {};
    const size = o.size || 17;
    ctx.save();
    ctx.font = `800 ${size}px ${N.FONT2}`;
    const maxW = o.maxW || 210;
    const words = String(str).split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
    }
    if (cur) lines.push(cur);
    const lh = size * 1.12;
    let tw = 0;
    lines.forEach((l) => (tw = Math.max(tw, ctx.measureText(l).width)));
    const pad = size * 0.65;
    const bw = tw + pad * 2, bh = lines.length * lh + pad * 1.1;
    let bx = x - bw / 2 + (o.dx || 0);
    bx = N.clamp(bx, 6, W - bw - 6);
    let by = y - 18 - bh;
    if (by < 4) by = 4;
    const tipX = N.clamp(x, bx + 14, bx + bw - 14);
    const fill = o.fill || '#fff';
    // tail
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(tipX - 9, by + bh - 2);
    ctx.lineTo(x, y);
    ctx.lineTo(tipX + 9, by + bh - 2);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = N.OUT; ctx.stroke();
    // box
    N.rr(ctx, bx, by, bw, bh, 14);
    ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
    // cover seam
    ctx.fillStyle = fill;
    ctx.fillRect(tipX - 7, by + bh - 4, 14, 4);
    ctx.fillStyle = o.color || '#1a1020';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + pad * 0.6 + lh * (i + 0.5)));
    ctx.restore();
  };

  /* halftone dot overlay (cached pattern) */
  const htCache = {};
  N.halftone = function (ctx, color, alpha, spacing, r) {
    spacing = spacing || 10; r = r || 2;
    const k = color + spacing + r;
    if (!htCache[k]) {
      const c = N.makeCanvas(spacing, spacing, (g) => {
        g.fillStyle = color;
        g.beginPath(); g.arc(spacing / 2, spacing / 2, r, 0, PI * 2); g.fill();
        g.beginPath(); g.arc(0, 0, r * 0.7, 0, PI * 2); g.arc(spacing, 0, r * 0.7, 0, PI * 2); g.arc(0, spacing, r * 0.7, 0, PI * 2); g.arc(spacing, spacing, r * 0.7, 0, PI * 2); g.fill();
      });
      htCache[k] = ctx.createPattern(c, 'repeat');
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = htCache[k];
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  };

  N.sunburst = function (ctx, cx, cy, rays, colA, colB, rot) {
    ctx.save();
    ctx.fillStyle = colA;
    ctx.fillRect(0, 0, W, H);
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    ctx.fillStyle = colB;
    const step = (PI * 2) / rays;
    for (let i = 0; i < rays; i += 2) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 1400, i * step, (i + 1) * step);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  N.bunting = function (ctx, x1, y1, x2, y2, sag, t, colors) {
    colors = colors || ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#ff70a6', '#fb5607'];
    ctx.save();
    ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
    const n = Math.floor(Math.abs(x2 - x1) / 30);
    for (let i = 1; i < n; i++) {
      const u = i / n;
      const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
      const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
      const fl = Math.sin(t * 3 + i * 0.9) * 0.18;
      ctx.save(); ctx.translate(px, py); ctx.rotate(fl);
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(0, 22); ctx.closePath();
      ctx.fillStyle = colors[i % colors.length]; ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  /* comic HUD bar */
  N.bar = function (ctx, x, y, w, h, ratio, color, o) {
    o = o || {};
    ratio = N.clamp(ratio, 0, 1);
    ctx.save();
    N.rr(ctx, x - 3, y - 3, w + 6, h + 6, 6);
    ctx.fillStyle = N.OUT; ctx.fill();
    N.rr(ctx, x, y, w, h, 4);
    ctx.fillStyle = o.back || '#3d2c3e'; ctx.fill();
    if (o.ghost != null && o.ghost > ratio) {
      const gw = w * N.clamp(o.ghost, 0, 1);
      ctx.fillStyle = '#fff';
      if (o.flip) ctx.fillRect(x + w - gw, y, gw, h); else ctx.fillRect(x, y, gw, h);
    }
    const fw = w * ratio;
    if (fw > 0) {
      ctx.fillStyle = color;
      if (o.flip) ctx.fillRect(x + w - fw, y, fw, h); else ctx.fillRect(x, y, fw, h);
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      if (o.flip) ctx.fillRect(x + w - fw, y + 2, fw, h * 0.3); else ctx.fillRect(x, y + 2, fw, h * 0.3);
    }
    if (o.label) N.text(ctx, o.label, o.flip ? x + w - 6 : x + 6, y + h / 2 + 1, { size: h * 0.85, align: o.flip ? 'right' : 'left', stroke: 3, shadow: false });
    ctx.restore();
  };

  N.mark = function (ctx, x, y, ch, color, t) {
    const s = 1 + Math.sin((t || 0) * 14) * 0.08;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    N.burst(ctx, 0, 0, 20, 20, 8, color || '#ffd60a', N.OUT);
    N.text(ctx, ch, 0, 2, { size: 28, color: '#fff', stroke: 5, shadow: false });
    ctx.restore();
  };

  N.banner = function (ctx, str, k, color) {
    // k: 0..1 lifetime progress
    const sc = k < 0.2 ? N.ease.outBack(k / 0.2) : 1;
    const a = k > 0.8 ? (1 - k) / 0.2 : 1;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(W / 2, H / 2 - 20);
    ctx.scale(sc, sc);
    ctx.rotate(-0.05);
    N.burst(ctx, 0, 0, 260, 90, 16, color || '#ffd60a', N.OUT, [0.05, -0.04, 0.08, 0, -0.06]);
    N.text(ctx, str, 0, 4, { size: 84, color: '#fff', stroke: 10 });
    ctx.restore();
  };

  /* small key-cap label for HUD hints */
  N.keycap = function (ctx, label, x, y) {
    ctx.save();
    ctx.font = `800 13px ${N.FONT2}`;
    const w = Math.max(22, ctx.measureText(label).width + 12);
    N.rr(ctx, x, y, w, 20, 5);
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = N.OUT; ctx.stroke();
    ctx.fillStyle = N.OUT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + 11);
    ctx.restore();
    return w;
  };
})();
