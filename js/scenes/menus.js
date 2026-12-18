/* =========================================================
   Title screen, story intro (comic panels), level select
   ========================================================= */
(function () {
  const N = window.N, W = N.W, H = N.H, PI = Math.PI;
  const S = (N.SCENES = N.SCENES || {});

  /* ---------------- TITLE ---------------- */
  S.title = {
    music: 'menu',
    enter() { this.t = 0; N.UI.show('scr-title'); if (N.Sfx.ctx) N.Sfx.music('menu'); },
    update(dt) {
      this.t += dt;
      if (Math.random() < dt * 2.5) N.FX.confetti(1);
      if (N.Input.hit('enter') && !N.Game.busy) { N.Sfx.init(); N.Sfx.music('menu'); N.Game.go('story'); }
    },
    draw(ctx) {
      const t = this.t;
      N.sunburst(ctx, W / 2, 210, 28, '#e63946', '#ff5c69', t * 0.08);
      const g = ctx.createRadialGradient(W / 2, 210, 40, W / 2, 210, 600);
      g.addColorStop(0, 'rgba(255,214,10,.55)'); g.addColorStop(1, 'rgba(120,0,40,.55)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      N.halftone(ctx, '#fff', 0.1, 12, 2.2);
      // stage floor
      ctx.fillStyle = '#2b0f2e'; ctx.fillRect(0, 440, W, 100);
      ctx.fillStyle = '#ffd60a'; ctx.fillRect(0, 440, W, 6);
      for (let i = 0; i < 24; i++) { ctx.fillStyle = i % 2 ? '#3c1642' : '#2b0f2e'; ctx.fillRect(i * 40, 446, 40, 94); }
      N.bunting(ctx, -10, 20, W + 10, 20, 50, t);
      // characters lineup
      const heroes = [['zaryab', 90, 'happy'], ['abubakr', 190, 'normal'], ['bella', 290, 'smug'], ['zulekha', 385, 'determined']];
      const foes = [['hamna', 575, 'love'], ['zamil', 670, 'smug'], ['shada', 770, 'angry'], ['aman', 875, 'angry']];
      heroes.forEach(([id, x, e], i) => N.drawChar(ctx, id, x, 500, { scale: 0.85, facing: 1, expr: e, pose: i === 0 ? 'holdUp' : 'idle', holding: i === 0 ? 'book' : i === 3 ? 'belan' : i === 2 ? 'purse' : null, t: t + i }));
      foes.forEach(([id, x, e], i) => N.drawChar(ctx, id, x, 500, { scale: 0.85, facing: -1, expr: e, pose: i === 2 ? 'hold' : i === 3 ? 'cross' : 'idle', holding: i === 2 ? 'jewelbox' : null, t: t + i * 1.3 }));
      ctx.save(); ctx.translate(W / 2 + 0, 440); ctx.rotate(Math.sin(t * 3) * 0.06);
      N.burst(ctx, 0, 0, 46, 38, 10, '#ffd60a', N.OUT);
      N.text(ctx, 'VS', 0, 3, { size: 44, color: '#e63946', stroke: 7 });
      ctx.restore();
    },
  };

  /* ---------------- STORY ---------------- */
  const PANELS = [
    { bg: ['#3a0ca3', '#7209b7'], cap: 'Once upon a drama... one family had THREE HUGE problems and ZERO peace.' },
    { bg: ['#d62828', '#f77f00'], cap: 'ZARYAB dreams of a Harvard degree. But ZAMIL is standing right in her way!' },
    { bg: ['#ff4fa3', '#ffafcc'], cap: 'ABUBAKR just wants to escape the house. HAMNA just wants... ABUBAKR. 💕' },
    { bg: ['#1b4332', '#40916c'], cap: "SHADA GUJRI and her son AMAN GUJJAR have BELLA's jewelry. Luckily, ZULEKHA has a belan." },
    { bg: ['#ffbe0b', '#fb5607'], cap: 'Three battles. One family. Can they finally get... NIJAT?' },
  ];
  S.story = {
    music: 'menu',
    enter() { this.i = 0; this.t = 0; this.k = 0; N.UI.show('scr-story'); this.setCap(); },
    setCap() {
      const cap = document.querySelector('#story-cap');
      cap.textContent = PANELS[this.i].cap;
      cap.classList.remove('pop'); void cap.offsetWidth; cap.classList.add('pop');
      document.querySelector('#story-next').textContent = this.i === PANELS.length - 1 ? 'TO THE BATTLES! ▶' : 'NEXT ▶';
      document.querySelector('#story-dots').innerHTML = PANELS.map((_, j) => `<i class="${j === this.i ? 'on' : ''}"></i>`).join('');
    },
    next() {
      if (this.i >= PANELS.length - 1) { N.Game.go('select'); return; }
      this.i++; this.k = 0; this.setCap(); N.Sfx.play('whoosh');
    },
    update(dt) {
      this.t += dt; this.k = Math.min(1, this.k + dt * 2.6);
      if ((N.Input.hit('enter') || N.Input.hit('right') || N.Input.hit('c')) && !N.Game.busy) this.next();
    },
    draw(ctx) {
      const t = this.t, p = PANELS[this.i];
      ctx.fillStyle = '#120914'; ctx.fillRect(0, 0, W, H);
      N.halftone(ctx, '#ff006e', 0.18, 14, 3);
      const off = (1 - N.ease.outCubic(this.k)) * 400;
      ctx.save();
      ctx.translate(off, 0);
      ctx.rotate((1 - this.k) * 0.05);
      // panel frame
      const px = 70, py = 30, pw = 820, ph = 360;
      ctx.fillStyle = '#000'; ctx.fillRect(px + 10, py + 10, pw, ph);
      ctx.save();
      ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
      N.sunburst(ctx, px + pw / 2, py + ph * 0.55, 22, p.bg[0], p.bg[1], t * 0.1);
      N.halftone(ctx, '#000', 0.13, 9, 1.8);
      this.drawPanel(ctx, this.i, px, py, pw, ph, t);
      ctx.restore();
      ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.strokeRect(px, py, pw, ph);
      ctx.lineWidth = 3; ctx.strokeStyle = N.OUT; ctx.strokeRect(px - 3.5, py - 3.5, pw + 7, ph + 7);
      // panel number tab
      N.rr(ctx, px + 14, py + 12, 92, 34, 6); ctx.fillStyle = '#ffd60a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = N.OUT; ctx.stroke();
      N.text(ctx, `PART ${this.i + 1}/${PANELS.length}`, px + 60, py + 30, { size: 20, color: N.OUT, stroke: 0, shadow: false });
      ctx.restore();
    },
    drawPanel(ctx, i, px, py, pw, ph, t) {
      const gy = py + ph - 18, cx = px + pw / 2;
      if (i === 0) {
        N.drawChar(ctx, 'zaryab', cx - 200, gy, { scale: 1.05, expr: 'scared', pose: 'cry', t });
        N.drawChar(ctx, 'abubakr', cx, gy, { scale: 1.05, expr: 'shock', pose: 'hurt', t });
        N.drawChar(ctx, 'bella', cx + 200, gy, { scale: 1.05, expr: 'angry', pose: 'shrug', t, facing: -1 });
        ['DRAMA!', 'TENSION!', 'RONA DHONA!'].forEach((s, j) => N.text(ctx, s, cx - 250 + j * 250, py + 70 + Math.sin(t * 4 + j) * 6, { size: 40, color: ['#ffd60a', '#ff70a6', '#00f5d4'][j], rot: (j - 1) * 0.12 }));
      } else if (i === 1) {
        // little Harvard building in the distance
        drawHarvard(ctx, cx, gy - 160, 0.55);
        N.drawChar(ctx, 'zaryab', cx - 170, gy, { scale: 1.15, expr: 'determined', pose: 'holdUp', holding: 'book', t });
        N.drawChar(ctx, 'zamil', cx + 180, gy, { scale: 1.15, expr: 'smug', pose: 'cross', facing: -1, t });
        N.speech(ctx, 'Harvard? Pehle chai to bana do!', cx + 180, gy - 175, { maxW: 200 });
        N.speech(ctx, 'Mera khwab, meri marzi!', cx - 170, gy - 190, { maxW: 180 });
      } else if (i === 2) {
        N.drawChar(ctx, 'abubakr', cx - 170 + Math.sin(t * 2) * 30, gy, { scale: 1.1, expr: 'scared', pose: 'sneak', t });
        N.drawChar(ctx, 'hamna', cx + 170, gy, { scale: 1.1, expr: 'love', pose: 'hug', facing: -1, t });
        for (let j = 0; j < 6; j++) N.heart(ctx, cx + 60 + Math.sin(t * 2 + j) * 120, py + 60 + ((t * 40 + j * 50) % 200), 12, '#ff2e63', N.OUT);
        N.speech(ctx, 'Abubakr jaan! Kahan ja rahe ho? 💕', cx + 170, gy - 180, { maxW: 200 });
      } else if (i === 3) {
        N.drawChar(ctx, 'bella', cx - 290, gy, { scale: 1.0, expr: 'angry', pose: 'point', t });
        N.drawChar(ctx, 'zulekha', cx - 150, gy, { scale: 1.0, expr: 'determined', pose: 'holdUp', holding: 'belan', t });
        N.drawChar(ctx, 'shada', cx + 140, gy, { scale: 1.0, expr: 'smug', pose: 'hold', holding: 'jewelbox', facing: -1, t });
        N.drawChar(ctx, 'aman', cx + 290, gy, { scale: 1.0, expr: 'angry', pose: 'cross', facing: -1, t });
        N.speech(ctx, 'Zevar to main nahi doongi!', cx + 140, gy - 160, { maxW: 170 });
      } else {
        ['zaryab', 'abubakr', 'bella', 'zulekha'].forEach((id, j) => N.drawChar(ctx, id, cx - 270 + j * 180, gy, { scale: 1.0, expr: j % 2 ? 'shock' : 'determined', pose: 'cheer', t: t + j }));
        N.text(ctx, '???', cx, py + 70, { size: 70, color: '#fff', rot: Math.sin(t * 3) * 0.08 });
      }
    },
  };

  function drawHarvard(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#9b2226'; ctx.strokeStyle = N.OUT; ctx.lineWidth = 4;
    ctx.fillRect(-220, 0, 440, 200); ctx.strokeRect(-220, 0, 440, 200);
    ctx.beginPath(); ctx.moveTo(-240, 0); ctx.lineTo(0, -80); ctx.lineTo(240, 0); ctx.closePath(); ctx.fillStyle = '#e9d8a6'; ctx.fill(); ctx.stroke();
    ctx.fillRect(-40, -170, 80, 100); ctx.strokeRect(-40, -170, 80, 100);
    ctx.fillStyle = '#9b2226'; ctx.fillRect(-40, -170, 80, 100); ctx.strokeRect(-40, -170, 80, 100);
    ctx.beginPath(); ctx.moveTo(-50, -170); ctx.lineTo(0, -240); ctx.lineTo(50, -170); ctx.closePath(); ctx.fillStyle = '#e9d8a6'; ctx.fill(); ctx.stroke();
    N.circle(ctx, 0, -125, 24, '#fff', N.OUT, 4);
    ctx.beginPath(); ctx.moveTo(0, -125); ctx.lineTo(0, -140); ctx.moveTo(0, -125); ctx.lineTo(12, -125); ctx.stroke();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 6; i++) { ctx.fillRect(-180 + i * 66, 30, 22, 150); ctx.strokeRect(-180 + i * 66, 30, 22, 150); }
    N.rr(ctx, -120, 210, 240, 40, 6); ctx.fillStyle = '#ffd60a'; ctx.fill(); ctx.stroke();
    N.text(ctx, 'HARVARD', 0, 232, { size: 36, color: '#9b2226', stroke: 0, shadow: false });
    ctx.restore();
  }
  N.drawHarvard = drawHarvard;

  /* ---------------- LEVEL SELECT ---------------- */
  const CARDS = [
    { lvl: 'LEVEL 1', title: 'ZARYAB <i>vs</i> ZAMIL', mission: 'Get That Harvard Degree!', a: 'zaryab', b: 'zamil', bg: ['#d62828', '#f77f00'], scene: 'l1', ea: 'determined', eb: 'smug' },
    { lvl: 'LEVEL 2', title: 'ABUBAKR <i>vs</i> HAMNA', mission: 'Escape Without Getting Caught!', a: 'abubakr', b: 'hamna', bg: ['#c9184a', '#ff8fab'], scene: 'l2', ea: 'scared', eb: 'love' },
    { lvl: 'LEVEL 3', title: 'BELLA <i>vs</i> AMAN &amp; SHADA', mission: 'Defeat Aman & Reclaim the Jewelry!', a: 'bella', b: 'aman', c: 'shada', bg: ['#1b4332', '#52b788'], scene: 'l3', ea: 'angry', eb: 'angry' },
    { lvl: 'FINALE', title: 'WE GOT <i>NIJAT!</i>', mission: 'The happy family ending.', bg: ['#7209b7', '#f72585'], scene: 'ending', finale: true },
  ];
  S.select = {
    music: 'menu',
    enter() { this.t = 0; N.Sfx.music('menu'); this.render(); N.UI.show('scr-select'); },
    render() {
      const wrap = document.querySelector('#cards');
      wrap.innerHTML = '';
      const st = N.Store.d;
      CARDS.forEach((c, i) => {
        const unlocked = N.Store.unlocked(i);
        const done = !c.finale && st.done[i];
        const el = document.createElement('button');
        el.className = 'card' + (unlocked ? '' : ' locked') + (done ? ' done' : '') + (c.finale ? ' finale' : '');
        el.disabled = !unlocked;
        const status = !unlocked ? '🔒 LOCKED' : done ? `✔ CLEARED · ${st.best[i].toLocaleString()} pts` : c.finale ? '★ UNLOCKED!' : '▶ PLAY';
        el.innerHTML = `<canvas width="420" height="240"></canvas>
          <div class="card-body"><div class="lvl">${c.lvl}</div><h3>${c.title}</h3><p>${c.mission}</p><div class="status">${status}</div></div>
          ${done ? '<div class="stamp">CLEARED!</div>' : ''}${!unlocked ? '<div class="lock">🔒</div>' : ''}`;
        el.addEventListener('click', () => {
          if (!unlocked) { N.Sfx.play('hurt'); return; }
          N.Sfx.play('click');
          N.Game.go(c.scene);
        });
        wrap.appendChild(el);
        this.thumb(el.querySelector('canvas').getContext('2d'), c, i);
      });
      document.querySelector('#total-score').textContent = 'TOTAL SCORE: ' + N.Store.total().toLocaleString();
    },
    thumb(g, c, i) {
      g.save();
      g.scale(420 / W, 240 / (W * 240 / 420));
      g.restore();
      g.save();
      g.scale(420 / 420, 1);
      // draw in thumb's own pixel space
      const tw = 420, th = 240;
      g.fillStyle = c.bg[0]; g.fillRect(0, 0, tw, th);
      g.save(); g.translate(tw / 2, th * 0.6); g.fillStyle = c.bg[1];
      for (let k = 0; k < 20; k += 2) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 500, (k * PI) / 10, ((k + 1) * PI) / 10); g.closePath(); g.fill(); }
      g.restore();
      if (c.finale) {
        ['zaryab', 'abubakr', 'bella', 'zulekha'].forEach((id, j) => N.drawChar(g, id, 70 + j * 92, 228, { scale: 0.72, expr: 'happy', pose: 'cheer', t: j * 0.7, hat: id === 'zaryab' ? 'grad' : null, jewelry: id === 'bella' }));
        for (let j = 0; j < 14; j++) { g.fillStyle = ['#ffd60a', '#06d6a0', '#fff', '#3a86ff'][j % 4]; g.fillRect((j * 67) % tw, (j * 41) % 110, 8, 5); }
      } else {
        const ex = c.c ? 270 : 300;
        N.drawChar(g, c.a, 105, 232, { scale: 0.95, expr: c.ea, pose: i === 0 ? 'punch' : i === 1 ? 'sneak' : 'swing', swing: 0.2, holding: i === 2 ? 'purse' : null, t: 1 });
        N.drawChar(g, c.b, ex, 232, { scale: 0.95, expr: c.eb, facing: -1, pose: i === 1 ? 'hug' : 'idle', t: 2 });
        if (c.c) N.drawChar(g, c.c, 370, 232, { scale: 0.8, expr: 'smug', facing: -1, pose: 'hold', holding: 'jewelbox', t: 3 });
        g.save(); g.translate(205, 80); g.rotate(-0.1);
        N.burst(g, 0, 0, 40, 32, 10, '#ffd60a', N.OUT);
        N.text(g, 'VS', 0, 3, { size: 38, color: '#e63946', stroke: 6 });
        g.restore();
      }
      g.restore();
    },
    update(dt) { this.t += dt; if (Math.random() < dt * 1.5) N.FX.confetti(1); },
    draw(ctx) {
      N.sunburst(ctx, W / 2, H / 2, 30, '#240046', '#3c096c', this.t * 0.05);
      N.halftone(ctx, '#ff4fa3', 0.12, 12, 2.4);
      N.bunting(ctx, -10, 10, W + 10, 10, 40, this.t);
    },
  };
})();
