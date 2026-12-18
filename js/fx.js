/* =========================================================
   FX: particles, comic pop-ups (POW! BAM!), confetti, fireworks
   ========================================================= */
(function () {
  const N = window.N, PI = Math.PI;
  const CONF = ['#ff006e', '#ffbe0b', '#3a86ff', '#06d6a0', '#fb5607', '#8338ec', '#ffffff'];

  const FX = (N.FX = {
    parts: [],
    pops: [],
    reset() { this.parts.length = 0; this.pops.length = 0; },
    add(p) { p.max = p.life; if (this.parts.length < 900) this.parts.push(p); },

    burst(x, y, n, o) {
      o = o || {};
      const cols = o.colors || ['#ffd60a', '#ffffff', '#ff006e'];
      for (let i = 0; i < n; i++) {
        const a = o.angle != null ? o.angle + N.rand(-o.spread, o.spread) : Math.random() * PI * 2;
        const sp = N.rand(o.min || 120, o.max || 420);
        this.add({
          type: o.type || 'spark', x, y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0),
          g: o.g != null ? o.g : 600, drag: o.drag || 0,
          life: N.rand(0.35, o.life || 0.75), size: N.rand(3, o.size || 7),
          color: N.pick(cols), rot: Math.random() * 6, vr: N.rand(-10, 10),
        });
      }
    },
    stars(x, y, n) { this.burst(x, y, n, { type: 'star', colors: ['#ffd60a', '#fff3b0'], size: 11, min: 100, max: 320, up: 120 }); },
    hearts(x, y, n) {
      for (let i = 0; i < n; i++) this.add({ type: 'heart', x: x + N.rand(-30, 30), y: y + N.rand(-20, 10), vx: N.rand(-70, 70), vy: N.rand(-220, -90), g: -40, life: N.rand(0.9, 1.7), size: N.rand(7, 14), color: N.pick(['#ff2e63', '#ff70a6', '#ff4d6d']), rot: 0, vr: 0 });
    },
    dust(x, y, n, col) {
      for (let i = 0; i < n; i++) this.add({ type: 'dust', x: x + N.rand(-20, 20), y: y + N.rand(-6, 2), vx: N.rand(-90, 90), vy: N.rand(-50, -10), g: 0, drag: 2, life: N.rand(0.4, 0.8), size: N.rand(8, 16), color: col || '#e9d8c4', rot: 0, vr: 0 });
    },
    sparkle(x, y, n) {
      for (let i = 0; i < n; i++) this.add({ type: 'twinkle', x: x + N.rand(-18, 18), y: y + N.rand(-18, 18), vx: N.rand(-30, 30), vy: N.rand(-60, -10), g: 0, life: N.rand(0.4, 0.9), size: N.rand(5, 10), color: N.pick(['#fff', '#ffd60a', '#ffe8a3']), rot: 0, vr: 0 });
    },
    tears(x, y, dir) {
      this.add({ type: 'tear', x, y, vx: dir * N.rand(80, 200), vy: N.rand(-200, -80), g: 700, life: 0.9, size: N.rand(4, 7), color: '#7bdff2', rot: 0, vr: 0 });
    },
    confetti(n, o) {
      o = o || {};
      for (let i = 0; i < n; i++) {
        this.add({
          type: 'confetti', x: o.x != null ? o.x + N.rand(-20, 20) : N.rand(0, N.W), y: o.y != null ? o.y : N.rand(-60, -10),
          vx: o.x != null ? N.rand(-260, 260) : N.rand(-40, 40), vy: o.x != null ? N.rand(-520, -200) : N.rand(60, 180),
          g: o.x != null ? 420 : 40, drag: o.x != null ? 1.2 : 0,
          life: N.rand(2.5, 4.5), size: N.rand(6, 10), color: N.pick(CONF), rot: Math.random() * 6, vr: N.rand(-8, 8), sway: Math.random() * 6,
        });
      }
    },
    firework(x, y, col) {
      const cols = col ? [col, '#fff'] : [N.pick(CONF), N.pick(CONF), '#fff'];
      const n = 46;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2 + N.rand(-0.05, 0.05), sp = N.rand(160, 300);
        this.add({ type: 'fw', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 140, drag: 1.4, life: N.rand(0.9, 1.4), size: N.rand(2.5, 4), color: N.pick(cols), rot: 0, vr: 0 });
      }
      if (N.Sfx) N.Sfx.play('firework');
    },

    pop(text, x, y, o) {
      o = o || {};
      const life = o.life || 0.85;
      this.pops.push({
        text, x, y, life, max: life, size: o.size || 42,
        color: o.color || N.pick(['#ffd60a', '#ff006e', '#00f5d4', '#fb5607', '#8338ec']),
        txt: o.txt || '#fff', rot: o.rot != null ? o.rot : N.rand(-0.25, 0.25),
        burst: o.burst !== false, vy: o.vy != null ? o.vy : -40,
        jit: [0, 0, 0, 0, 0, 0, 0].map(() => N.rand(-0.12, 0.14)),
      });
      if (this.pops.length > 12) this.pops.shift();
    },

    update(dt) {
      const ps = this.parts;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life -= dt;
        if (p.life <= 0) { ps.splice(i, 1); continue; }
        if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; }
        p.vy += p.g * dt;
        p.x += p.vx * dt + (p.sway ? Math.sin(N.now * 3 + p.sway) * 30 * dt : 0);
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
      }
      for (let i = this.pops.length - 1; i >= 0; i--) {
        const p = this.pops[i];
        p.life -= dt; p.y += p.vy * dt;
        if (p.life <= 0) this.pops.splice(i, 1);
      }
    },

    draw(ctx) {
      for (const p of this.parts) {
        const k = p.life / p.max;
        ctx.save();
        ctx.globalAlpha = Math.min(1, k * 2.2);
        switch (p.type) {
          case 'spark': N.circle(ctx, p.x, p.y, p.size * k + 1, p.color); break;
          case 'star': N.star(ctx, p.x, p.y, p.size, p.size * 0.45, 5, p.color, N.OUT, p.rot); break;
          case 'heart': N.heart(ctx, p.x, p.y, p.size, p.color, N.OUT); break;
          case 'dust': ctx.globalAlpha = k * 0.6; N.circle(ctx, p.x, p.y, p.size * (1.8 - k), p.color); break;
          case 'confetti':
            ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.rot * 1.7));
            ctx.fillStyle = p.color; ctx.fillRect(-p.size * 0.8, -p.size * 0.4, p.size * 1.6, p.size * 0.8);
            break;
          case 'fw':
            ctx.globalCompositeOperation = 'lighter';
            N.circle(ctx, p.x, p.y, p.size * 2.2, p.color.length === 7 ? p.color + '55' : p.color);
            N.circle(ctx, p.x, p.y, p.size, p.color);
            break;
          case 'twinkle':
            N.star(ctx, p.x, p.y, p.size * k + 1, (p.size * k + 1) * 0.25, 4, p.color);
            break;
          case 'tear':
            ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 0.7, p.size, 0, 0, PI * 2); ctx.fill();
            break;
        }
        ctx.restore();
      }
      for (const p of this.pops) {
        const k = 1 - p.life / p.max;
        const sc = k < 0.18 ? N.ease.outBack(k / 0.18) : 1 + (k - 0.18) * 0.12;
        const a = p.life < 0.2 ? p.life / 0.2 : 1;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(sc, sc);
        ctx.font = `${p.size}px ${N.FONT}`;
        const w = ctx.measureText(p.text).width;
        if (p.burst) N.burst(ctx, 0, 0, w * 0.62 + p.size * 0.45, p.size * 0.95, 13, p.color, N.OUT, p.jit);
        N.text(ctx, p.text, 0, 3, { size: p.size, color: p.txt, stroke: p.size * 0.18 });
        ctx.restore();
      }
    },
  });
})();
