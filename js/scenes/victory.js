/* =========================================================
   Victory celebrations (one per level) + FINAL ENDING
   ========================================================= */
(function () {
  const N = window.N, W = N.W, H = N.H, PI = Math.PI;
  const S = (N.SCENES = N.SCENES || {});
  const GY = 372; // ground line for celebration scenes (bottom area hosts the result panel)

  const MSG = {
    1: { title: 'HARVARD, HERE I COME!', bg: ['#f77f00', '#fcbf49'], tag: 'LEVEL 1 COMPLETE' },
    2: { title: 'MISSION ESCAPE: SUCCESS!', bg: ['#3a86ff', '#8ecae6'], tag: 'LEVEL 2 COMPLETE' },
    3: { title: 'MY JEWELRY. MY LIFE. MY NIJAT!', bg: ['#7209b7', '#f72585'], tag: 'LEVEL 3 COMPLETE' },
  };

  function drawCertificate(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2) * 0.03);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-118, -72, 246, 158);
    N.rr(ctx, -125, -80, 250, 160, 6); ctx.fillStyle = '#fff8e1'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = N.OUT; ctx.stroke();
    ctx.strokeStyle = '#a4161a'; ctx.lineWidth = 3; ctx.strokeRect(-113, -68, 226, 136);
    N.text(ctx, 'HARVARD UNIVERSITY', 0, -46, { size: 22, color: '#a4161a', stroke: 0, shadow: false });
    ctx.fillStyle = '#5c4033'; ctx.font = `700 12px ${N.FONT2}`; ctx.textAlign = 'center';
    ctx.fillText('This degree is proudly awarded to', 0, -20);
    N.text(ctx, 'ZARYAB', 0, 4, { size: 30, color: N.OUT, stroke: 0, shadow: false });
    ctx.fillStyle = '#5c4033'; ctx.fillText('for defeating every obstacle (incl. Zamil)', 0, 30);
    ctx.strokeStyle = N.OUT; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-90, 55); ctx.bezierCurveTo(-70, 40, -60, 65, -40, 50); ctx.stroke();
    N.star(ctx, 85, 48, 22, 15, 12, '#e63946', N.OUT);
    N.circle(ctx, 85, 48, 10, '#ffd60a', N.OUT, 2);
    ctx.restore();
  }
  N.drawCertificate = drawCertificate;

  /* ---------------- LEVEL VICTORY ---------------- */
  S.victory = {
    enter(p) {
      this.lv = p.level || 1; this.score = p.score || 0; this.stats = p.stats || [];
      this.t = 0; this.shown = false;
      N.Sfx.music(null);
      N.Sfx.stopMusic();
      N.Sfx.play('win');
      N.FX.confetti(60);
    },
    showPanel() {
      this.shown = true;
      const lv = this.lv;
      const btns = [];
      if (lv < 3) btns.push({ label: `NEXT: LEVEL ${lv + 1} ▶`, fn: () => N.Game.go('l' + (lv + 1)) });
      else btns.push({ label: 'THE FINALE ▶', fn: () => N.Game.go('ending') });
      btns.push({ label: 'REPLAY', ghost: true, fn: () => N.Game.go('l' + lv) });
      btns.push({ label: 'LEVEL MAP', ghost: true, fn: () => N.Game.go('select') });
      N.UI.result({
        kind: 'win', tag: MSG[lv].tag, title: 'SCORE: ' + this.score.toLocaleString(), msg: '',
        stats: this.stats, buttons: btns,
      });
      N.Sfx.music('ending');
    },
    update(dt) {
      this.t += dt;
      if (!this.shown && this.t > 3.2) this.showPanel();
      if (Math.random() < dt * 4) N.FX.confetti(2);
      if (this.lv === 3 && Math.random() < dt * 3) N.FX.sparkle(N.rand(80, W - 80), N.rand(120, 330), 2);
      if (this.lv === 2 && this.t > 1.6 && this.t < 6 && Math.random() < dt * 6) N.FX.tears(330, GY - 112, Math.random() < 0.5 ? -1 : 1);
    },
    draw(ctx) {
      const t = this.t, lv = this.lv, m = MSG[lv];
      N.sunburst(ctx, W / 2, GY - 120, 26, m.bg[0], m.bg[1], t * 0.12);
      N.halftone(ctx, '#fff', 0.1, 12, 2.2);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, GY, W, H - GY);
      if (lv === 1) this.draw1(ctx, t); else if (lv === 2) this.draw2(ctx, t); else this.draw3(ctx, t);
      // big headline
      const k = Math.min(1, t / 0.6);
      ctx.save(); ctx.translate(W / 2, 62); ctx.scale(N.ease.outBack(k), N.ease.outBack(k)); ctx.rotate(-0.03 + Math.sin(t * 2) * 0.01);
      ctx.font = `60px ${N.FONT}`;
      const w = ctx.measureText(m.title).width;
      N.burst(ctx, 0, 0, w * 0.6 + 40, 54, 18, '#ffd60a', N.OUT, [0.04, -0.03, 0.06, 0]);
      N.text(ctx, m.title, 0, 4, { size: lv === 3 ? 50 : 60, color: '#fff', stroke: 8 });
      ctx.restore();
    },
    draw1(ctx, t) {
      // Zamil knocked out in the corner, degree descends, Zaryab celebrates
      N.drawChar(ctx, 'zamil', 770, GY, { pose: 'ko', expr: 'dizzy', t, facing: -1, scale: 0.95 });
      const d = Math.min(1, Math.max(0, (t - 0.4) / 1.2));
      const cy = N.lerp(-120, 175, N.ease.outCubic(d));
      if (t < 2.6) {
        ctx.save(); ctx.globalAlpha = 0.35; N.sunburst(ctx, W / 2, cy, 16, 'rgba(0,0,0,0)', '#fff', t); ctx.restore();
        drawCertificate(ctx, W / 2 + 40, cy, 0.9, t);
      }
      const got = t >= 2.6;
      if (got && !this.fx1) { this.fx1 = true; N.FX.burst(380, GY - 180, 30, { colors: ['#ffd60a', '#fff'] }); N.Sfx.play('pickup'); }
      N.drawChar(ctx, 'zaryab', 380, GY, { pose: got ? 'holdUp' : 'cheer', holding: got ? 'degree' : null, expr: 'happy', hat: got ? 'grad' : null, t, scale: 1.15 });
      if (got) N.speech(ctx, 'Harvard, HERE I COME!', 380, GY - 215, { size: 18 });
      else N.speech(ctx, 'Zzz... Harvard... wins...', 700, GY - 90, { size: 14 });
    },
    draw2(ctx, t) {
      // house door on the left, Abubakr runs off right, Hamna realizes he's gone
      ctx.fillStyle = '#5a189a'; ctx.fillRect(150, GY - 230, 300, 230);
      ctx.fillStyle = '#7b2cbf'; ctx.fillRect(150, GY - 240, 300, 16);
      ctx.strokeStyle = N.OUT; ctx.lineWidth = 4; ctx.strokeRect(150, GY - 230, 300, 230);
      ctx.fillStyle = '#d8f3dc'; ctx.fillRect(260, GY - 150, 80, 150); ctx.strokeRect(260, GY - 150, 80, 150);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(180, GY - 200, 50, 50); ctx.strokeRect(180, GY - 200, 50, 50); ctx.fillRect(370, GY - 200, 50, 50); ctx.strokeRect(370, GY - 200, 50, 50);
      const ax = Math.min(760, 330 + t * 380);
      const arrived = ax >= 760;
      if (!arrived && Math.random() < 0.5) N.FX.dust(ax - 30, GY, 1);
      N.drawChar(ctx, 'abubakr', ax, GY, { pose: arrived ? 'dance' : 'run', expr: 'happy', t, scale: 1.1 });
      if (!arrived) N.text(ctx, 'ZOOOOM!', ax - 120, GY - 60, { size: 36, color: '#fff', rot: -0.1 });
      if (t > 1.2) {
        N.drawChar(ctx, 'hamna', 300, GY, { pose: t > 2 ? 'cry' : 'shrug', expr: t > 2 ? 'cry' : 'shock', t, scale: 1.1 });
        if (!this.fx2 && t > 2) { this.fx2 = true; N.Sfx.play('cry'); }
        N.speech(ctx, t > 2 ? 'ABUBAKR?! Kahan gaye?! 😭' : '...Abubakr?', 300, GY - 200, { size: 16, maxW: 190 });
      }
      if (arrived) N.speech(ctx, 'AZAADI!! Free at last!', 760, GY - 200, { size: 18 });
    },
    draw3(ctx, t) {
      // Aman as a twinkle in the sky
      const tw = 1 + Math.sin(t * 10) * 0.3;
      N.star(ctx, 660, 150, 16 * tw, 5, 4, '#fff3b0');
      N.text(ctx, 'bye bye, Aman!', 660, 182, { size: 18, color: '#fff', stroke: 3 });
      N.drawChar(ctx, 'shada', 790, GY, { pose: 'faint', expr: 'cry', t, facing: -1, scale: 1.0 });
      N.speech(ctx, 'Haaye mera sona!! 😱', 790, GY - 175, { size: 15 });
      N.drawChar(ctx, 'zulekha', 230, GY, { pose: 'dance', holding: 'belan', expr: 'happy', t, scale: 1.0 });
      N.drawChar(ctx, 'bella', 480, GY, { pose: 'holdUp', expr: 'happy', jewelry: true, shades: true, t, scale: 1.15 });
      // jewelry halo around Bella
      N.JEWELS.forEach((j, i) => { const a = t * 1.5 + (i / 6) * PI * 2; N.drawJewel(ctx, j.id, 480 + Math.cos(a) * 130, GY - 120 + Math.sin(a) * 50, 1.1); });
      if (t > 1.5) N.speech(ctx, 'MY JEWELRY. MY LIFE. MY NIJAT!', 480, GY - 230, { size: 17, maxW: 260 });
      N.speech(ctx, 'Zulekha zindabad!', 230, GY - 175, { size: 15 });
    },
    exit() { this.fx1 = this.fx2 = false; },
  };

  /* ---------------- FINAL ENDING ---------------- */
  S.ending = {
    music: 'ending',
    enter() {
      if (!N.Store.d.done[2]) { setTimeout(() => N.Game.go('select'), 0); this.t = 0; return; }
      this.t = 0; this.fwT = 0.5; this.flash = false;
      N.Sfx.music('ending');
      N.Sfx.play('win');
      N.FX.confetti(80);
      document.querySelector('#end-score').textContent = 'FAMILY SCORE: ' + N.Store.total().toLocaleString();
      N.UI.show('scr-ending');
    },
    update(dt) {
      this.t += dt;
      this.fwT -= dt;
      if (this.fwT <= 0) { this.fwT = N.rand(0.5, 1.1); N.FX.firework(N.rand(100, W - 100), N.rand(60, 220)); }
      if (Math.random() < dt * 5) N.FX.confetti(2);
      if (!this.flash && this.t > 4) { this.flash = true; N.Game.flash(0.9); N.Sfx.play('pickup'); N.FX.pop('SAY NIJAT! 📸', W / 2, 250, { size: 50, color: '#ff006e', life: 1.6, vy: 0 }); }
    },
    draw(ctx) {
      const t = this.t;
      N.sunburst(ctx, W / 2, 330, 32, '#ff006e', '#ffbe0b', t * 0.1);
      const g = ctx.createRadialGradient(W / 2, 330, 60, W / 2, 330, 640);
      g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(60,0,80,.55)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      N.halftone(ctx, '#fff', 0.1, 12, 2.2);
      N.bunting(ctx, -10, 8, W / 2, 30, 40, t);
      N.bunting(ctx, W / 2, 30, W + 10, 8, 40, t + 2);
      // stage
      ctx.fillStyle = '#3c096c'; ctx.fillRect(0, 470, W, 70);
      ctx.fillStyle = '#ffd60a'; ctx.fillRect(0, 466, W, 6);
      // family photo frame behind the gang
      ctx.save(); ctx.translate(W / 2, 360); ctx.rotate(-0.015);
      N.rr(ctx, -360, -150, 720, 260, 14); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
      ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      const gy = 490;
      const lines = ['Harvard degree? CHECK!', 'Free at last!', 'Zevar? WAPAS!', 'Sab ka shukriya!'];
      const cast = [
        ['zaryab', 210, { pose: 'holdUp', holding: 'degree', hat: 'grad', expr: 'happy' }],
        ['abubakr', 390, { pose: 'dance', expr: 'happy' }],
        ['bella', 575, { pose: 'cheer', jewelry: true, shades: true, expr: 'happy' }],
        ['zulekha', 750, { pose: 'dance', holding: 'belan', expr: 'happy' }],
      ];
      cast.forEach(([id, x, o], i) => {
        const jump = Math.max(0, Math.sin(t * 5 + i * 1.4)) * 16;
        N.drawChar(ctx, id, x, gy, Object.assign({ t: t + i * 0.4, scale: 1.12, lift: jump }, o));
      });
      // rotating speech bubbles
      const i = Math.floor(t / 1.6) % 4;
      N.speech(ctx, lines[i], cast[i][1], gy - 205, { size: 16 });
      N.text(ctx, 'ZARYAB', 210, 528, { size: 20, color: '#ffd60a', stroke: 4 });
      N.text(ctx, 'ABUBAKR', 390, 528, { size: 20, color: '#4cc9f0', stroke: 4 });
      N.text(ctx, 'BELLA', 575, 528, { size: 20, color: '#e0aaff', stroke: 4 });
      N.text(ctx, 'ZULEKHA', 750, 528, { size: 20, color: '#95d5b2', stroke: 4 });
    },
  };
})();
