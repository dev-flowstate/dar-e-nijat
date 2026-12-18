/* =========================================================
   LEVEL 1 — ZARYAB vs ZAMIL : arcade punch fight
   ========================================================= */
(function () {
  const N = window.N, W = N.W, H = N.H, PI = Math.PI;
  const { rand, pick, clamp } = N;
  const S = (N.SCENES = N.SCENES || {});
  const GROUND = 462;
  const HITS = ['POW!', 'BAM!', 'WHACK!', 'DHISH!', 'KAPOW!', 'THWACK!', 'BOOF!'];
  const TAUNTS = ['Harvard? Pehle chai to bana do!', 'Degree se kya hoga?', 'Harvard bohat door hai!', 'Main nahi jaane doonga!', 'Books band karo!', 'Ghar baitho, Zaryab!'];
  const OUCH = ['Ouch! Meri naak!', 'Ammi!!', 'Bas karo!', 'Ye Harvard wali ladki!', 'Theek hai, theek hai!'];
  const ZLINES = ['Mera khwab, meri marzi!', 'Harvard bulaa raha hai!', 'Hatt jao, Zamil!', 'Ek aur? Lo!'];

  const INTRO = {
    title: 'ZARYAB <i>vs</i> ZAMIL',
    mission: 'Mission: Get That Harvard Degree!',
    story: 'Zaryab has an acceptance letter and a dream. Zamil has opinions. Punch your way past him and grab that degree!',
    controls: [['← →', 'Move'], ['Z / J', 'Punch (spam it for combos!)'], ['X / K', 'DEGREE DROP super (when meter is full)'], ['↓ / SPACE', 'Block (hold)'], ['P', 'Pause']],
    go: 'FIGHT!',
  };

  function ent(x, face) { return { x, vx: 0, y: 0, vy: 0, face, hp: 100, ghost: 100, st: 'idle', tm: 0, bubble: null, bt: 0, flash: 0 }; }
  function say(e, text, d) { e.bubble = text; e.bt = d || 1.4; }

  const L = (S.l1 = {
    isLevel: true,
    music: 'fight',
    touch: { dpad: 'h', a: 'PUNCH', b: 'POWER', c: 'BLOCK' },
    canPause() { return this.state === 'fight'; },

    enter() {
      this.reset();
      N.Sfx.music('fight');
      this.buildBG();
      N.UI.levelIntro(1, INTRO);
    },
    reset() {
      this.t = 0; this.time = 0; this.state = 'intro'; this.stT = 0;
      this.score = 0; this.hits = 0; this.maxCombo = 0;
      this.p = Object.assign(ent(260, 1), { meter: 0, combo: 0, ctm: 0, inv: 0, arm: false });
      this.e = Object.assign(ent(700, -1), { cd: 1.4, streak: 0, streakT: 0, spin: 0, taunt: 4 });
      this.proj = [];
    },
    begin() { this.state = 'ready'; this.stT = 0; N.Sfx.play('alert'); },

    /* ---------- background (static parts cached) ---------- */
    buildBG() {
      this.bg = N.makeCanvas(W, H, (g) => {
        // distant Harvard + rooftops of Lahore
        N.drawHarvard(g, W / 2, 230, 0.62);
        g.fillStyle = '#5c1a33';
        const roofs = [[0, 300, 120], [110, 270, 90], [190, 320, 140], [700, 290, 110], [800, 260, 90], [880, 310, 120]];
        roofs.forEach(([x, y, w]) => {
          g.fillRect(x, y, w, H - y);
          g.fillStyle = '#7a2346'; g.fillRect(x + 10, y - 18, 30, 18);
          g.fillStyle = '#ffd166';
          for (let r = y + 20; r < GROUND - 30; r += 34) for (let c = x + 12; c < x + w - 16; c += 28) if ((r + c) % 3) g.fillRect(c, r, 12, 16);
          g.fillStyle = '#5c1a33';
        });
        // road sign
        g.save(); g.translate(120, 380);
        g.fillStyle = '#6b4226'; g.fillRect(-4, -40, 8, 90);
        N.rr(g, -70, -80, 150, 44, 6); g.fillStyle = '#2b9348'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
        N.text(g, 'HARVARD → 11,000 KM', 5, -57, { size: 17, color: '#fff', stroke: 0, shadow: false });
        g.restore();
        // rooftop floor
        const fg = g.createLinearGradient(0, GROUND - 20, 0, H);
        fg.addColorStop(0, '#c8553d'); fg.addColorStop(1, '#7f2b1f');
        g.fillStyle = fg; g.fillRect(0, GROUND - 22, W, H);
        g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2;
        for (let i = -10; i < 30; i++) { g.beginPath(); g.moveTo(W / 2 + (i - 10) * 30, GROUND - 22); g.lineTo(W / 2 + (i - 10) * 90, H); g.stroke(); }
        for (let y = GROUND; y < H; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        g.fillStyle = '#3b1f2b'; g.fillRect(0, GROUND - 26, W, 6);
        // railing
        g.fillStyle = '#efe0c8'; g.strokeStyle = N.OUT; g.lineWidth = 2;
        for (let x = 0; x < W; x += 48) { g.fillRect(x + 4, GROUND - 70, 12, 46); g.strokeRect(x + 4, GROUND - 70, 12, 46); }
        g.fillRect(0, GROUND - 78, W, 10); g.strokeRect(-2, GROUND - 78, W + 4, 10);
      });
    },

    /* ---------- update ---------- */
    update(dt) {
      this.t += dt; this.stT += dt;
      const p = this.p, e = this.e;
      [p, e].forEach((c) => { if (c.bt > 0) { c.bt -= dt; if (c.bt <= 0) c.bubble = null; } c.flash = Math.max(0, c.flash - dt * 4); c.ghost = Math.max(c.hp, c.ghost - dt * 30); });
      if (this.state === 'intro') return;
      if (this.state === 'ready') { if (this.stT > 1.7) { this.state = 'fight'; this.stT = 0; } return; }
      if (this.state === 'fight') this.time += dt;

      this.updatePlayer(dt);
      this.updateEnemy(dt);
      this.updateProj(dt);

      // keep fighters apart
      if (e.st !== 'ko') {
        const gap = e.x - p.x, minGap = 74;
        if (Math.abs(gap) < minGap) { const push = (minGap - Math.abs(gap)) / 2 * Math.sign(gap || 1); p.x -= push; e.x += push; }
      }
      p.x = clamp(p.x, 50, W - 50);
      if (e.st !== 'ko') e.x = clamp(e.x, 50, W - 50);

      if (this.state === 'won' && this.stT > 2.6) this.finish();
      if (this.state === 'lost' && this.stT > 1.8 && !this.shown) { this.shown = true; this.lose(); }
    },

    updatePlayer(dt) {
      const p = this.p, e = this.e, I = N.Input;
      p.tm -= dt; p.inv -= dt; p.ctm -= dt;
      if (p.ctm <= 0) p.combo = 0;
      if ((p.st === 'punch' || p.st === 'power' || p.st === 'hurt') && p.tm <= 0) p.st = 'idle';
      if (this.state === 'fight') {
        if (p.st === 'idle' || p.st === 'walk' || p.st === 'block') {
          const blocking = I.isDown('down') || I.isDown('c');
          if (blocking) { p.st = 'block'; p.vx = 0; }
          else {
            const mv = (I.isDown('right') ? 1 : 0) - (I.isDown('left') ? 1 : 0);
            p.vx = mv * 240; p.st = mv ? 'walk' : 'idle';
          }
          if (I.hit('a')) this.punch();
          else if (I.hit('b')) {
            if (p.meter >= 100) this.power();
            else N.FX.pop('NOT READY!', p.x, GROUND - 190, { size: 22, color: '#adb5bd', life: 0.6 });
          }
        }
      } else if (p.st !== 'hurt') p.vx = 0;
      if (p.st === 'hurt') p.vx *= Math.pow(0.02, dt);
      p.face = e.x >= p.x ? 1 : -1;
      p.x += p.vx * dt;
    },

    punch() {
      const p = this.p, e = this.e;
      p.st = 'punch'; p.tm = 0.18; p.arm = !p.arm;
      N.Sfx.play('whoosh');
      // smash projectiles first
      for (const pr of this.proj) {
        if (!pr.dead && Math.abs(pr.x - (p.x + 70 * p.face)) < 60) {
          pr.dead = true; this.score += 50;
          N.FX.pop('SHRED!', pr.x, pr.y - 20, { color: '#06d6a0', size: 34 });
          N.FX.burst(pr.x, pr.y, 16, { colors: ['#fff', '#ffd166', '#ff70a6'] });
          N.Sfx.play('punch');
          return;
        }
      }
      const dx = (e.x - p.x) * p.face;
      if (e.st === 'ko' || dx <= 0 || dx > 125) return;
      if (e.st === 'guard') {
        e.hp = Math.max(1, e.hp - 1);
        N.FX.pop('BLOCKED!', e.x, GROUND - 170, { size: 26, color: '#4cc9f0' });
        N.Sfx.play('block'); p.combo = 0;
        return;
      }
      const counter = e.st === 'windup';
      p.combo++; p.ctm = 1.0;
      this.maxCombo = Math.max(this.maxCombo, p.combo);
      const dmg = 4 + Math.min(4, Math.floor(p.combo / 3)) + (counter ? 4 : 0);
      this.score += Math.round((100 + p.combo * 20) * (counter ? 2 : 1));
      p.meter = Math.min(100, p.meter + (counter ? 22 : 11));
      this.hurtEnemy(dmg, counter ? 'COUNTER!' : pick(HITS), false);
      if (p.combo % 5 === 0) say(p, pick(ZLINES), 1.2);
    },

    power() {
      const p = this.p, e = this.e;
      p.st = 'power'; p.tm = 0.55; p.meter = 0;
      N.Game.flash(0.5);
      N.FX.pop('DEGREE DROP!', p.x + p.face * 40, GROUND - 220, { size: 46, color: '#ffd60a', life: 1.1 });
      const dx = (e.x - p.x) * p.face;
      if (e.st !== 'ko' && dx > 0 && dx < 170) {
        this.score += 1000;
        this.hurtEnemy(22, 'KA-BOOM!', true);
      } else N.Sfx.play('whoosh');
    },

    hurtEnemy(dmg, text, big) {
      const e = this.e, p = this.p;
      e.hp = Math.max(0, e.hp - dmg);
      this.hits++;
      e.st = 'hurt'; e.tm = big ? 0.75 : 0.28; e.vx = p.face * (big ? 480 : 170); e.flash = 1;
      if (big) e.vy = -380;
      const hx = e.x - e.face * 10, hy = GROUND - 120;
      N.FX.pop(text, hx + rand(-25, 25), GROUND - 175 + rand(-20, 10), { size: big ? 62 : 40 });
      N.FX.burst(hx, hy, big ? 34 : 12, { colors: ['#ffd60a', '#fff', '#ff006e'] });
      if (big) N.FX.stars(hx, hy - 30, 8);
      N.Game.shake(big ? 14 : 6, big ? 0.4 : 0.15);
      N.Game.hitstop(big ? 0.12 : 0.045);
      N.Sfx.play(big ? 'power' : 'punch');
      e.streak++; e.streakT = 1.2;
      if (e.hp <= 0) this.ko();
      else if (Math.random() < 0.22) say(e, pick(OUCH), 1);
    },

    updateEnemy(dt) {
      const e = this.e, p = this.p;
      e.tm -= dt; e.cd -= dt; e.streakT -= dt; e.taunt -= dt;
      if (e.streakT <= 0) e.streak = 0;
      const dist = Math.abs(p.x - e.x);
      const rage = 1 + ((100 - e.hp) / 100) * 0.8;
      if (e.st !== 'ko' && e.st !== 'hurt') e.face = p.x < e.x ? -1 : 1;
      if (this.state !== 'fight' && e.st !== 'ko' && e.st !== 'hurt') { e.st = this.state === 'lost' ? 'victory' : 'idle'; e.vx = 0; }

      switch (e.st) {
        case 'hurt':
          e.vx *= Math.pow(0.03, dt);
          if (e.y < 0 || e.vy < 0) { e.vy += 1500 * dt; e.y += e.vy * dt; if (e.y >= 0) { e.y = 0; e.vy = 0; N.FX.dust(e.x, GROUND, 6); } }
          if (e.tm <= 0) {
            if (e.streak >= 5 && Math.random() < 0.55) { e.st = 'guard'; e.tm = 1.1; e.streak = 0; say(e, pick(['Ab nahi!', 'Defense mode!', 'Haath pao mat chalao!']), 1); }
            else { e.st = 'idle'; e.cd = Math.min(e.cd, 0.45); }
          }
          break;
        case 'guard': e.vx = 0; if (e.tm <= 0) { e.st = 'idle'; e.cd = 0.15; } break;
        case 'idle': case 'walk':
          if (this.state !== 'fight') break;
          if (e.taunt <= 0) { e.taunt = rand(5, 8); say(e, pick(TAUNTS), 1.6); }
          if (e.cd <= 0) {
            if (dist < 150) { e.st = 'windup'; e.tm = 0.62 / rage + 0.12; N.Sfx.play('alert'); break; }
            if (dist > 280 && e.hp < 80 && Math.random() < 0.55) { e.st = 'throw'; e.tm = 0.45; break; }
            e.cd = rand(0.3, 0.6);
          }
          if (dist > 112) { e.vx = e.face * 135 * rage; e.st = 'walk'; } else { e.vx = 0; e.st = 'idle'; }
          break;
        case 'windup': e.vx = 0; if (e.tm <= 0) { e.st = 'attack'; e.tm = 0.25; this.enemyStrike(); } break;
        case 'attack': e.vx = 0; if (e.tm <= 0) { e.st = 'idle'; e.cd = rand(0.8, 1.5) / rage; } break;
        case 'throw':
          e.vx = 0;
          if (e.tm <= 0) {
            this.proj.push({ x: e.x + e.face * 40, y: GROUND - 95, vx: e.face * 340, rot: 0 });
            e.st = 'idle'; e.cd = rand(1, 1.6) / rage;
            N.Sfx.play('throw');
            say(e, pick(['Ye lo RISHTA!', 'Shaadi karo, Harvard chhoro!', 'Catch!']), 1);
          }
          break;
        case 'ko':
          e.vy += 1500 * dt; e.y += e.vy * dt; e.x += e.vx * dt; e.spin += dt * 14 * Math.sign(e.vx || 1);
          if (e.y >= 0) {
            e.y = 0;
            if (Math.abs(e.vy) > 160) { e.vy *= -0.35; e.vx *= 0.5; N.FX.dust(e.x, GROUND, 8); N.Game.shake(8); N.Sfx.play('stomp'); }
            else { e.vy = 0; e.vx = 0; e.landed = true; }
          }
          e.x = clamp(e.x, 60, W - 60);
          return;
      }
      e.x += e.vx * dt;
    },

    enemyStrike() {
      const p = this.p, e = this.e;
      const dist = Math.abs(p.x - e.x);
      if (dist > 140 || p.inv > 0) { say(e, 'Arey! Kahan gayi?', 0.7); return; }
      if (p.st === 'block') {
        p.hp = Math.max(0, p.hp - 1.5); p.vx = e.face * 120; p.meter = Math.min(100, p.meter + 8);
        N.FX.pop('BLOCKED!', p.x, GROUND - 170, { size: 28, color: '#4cc9f0' });
        N.Sfx.play('block');
        this.score += 50;
      } else {
        this.hurtPlayer(9, pick(['SLAP!', 'THAPPAR!', 'OOF!']));
      }
    },

    hurtPlayer(d, txt) {
      const p = this.p, e = this.e;
      p.hp = Math.max(0, p.hp - d);
      p.st = 'hurt'; p.tm = 0.35; p.vx = e.face * 280; p.inv = 0.45; p.combo = 0; p.flash = 1;
      N.FX.pop(txt, p.x, GROUND - 170, { size: 36, color: '#ff006e' });
      N.FX.burst(p.x, GROUND - 110, 10, { colors: ['#fff', '#ff70a6'] });
      N.Game.shake(8, 0.2);
      N.Sfx.play('hurt');
      if (p.hp <= 0) {
        this.state = 'lost'; this.stT = 0; p.st = 'ko';
        N.Sfx.play('ko'); N.Game.slowmo(0.8, 0.35);
        say(e, 'Ha! Ab chai banao!', 2);
      }
    },

    updateProj(dt) {
      const p = this.p;
      for (const pr of this.proj) {
        if (pr.dead) continue;
        pr.x += pr.vx * dt; pr.rot += dt * 9;
        if (pr.x < -40 || pr.x > W + 40) pr.dead = true;
        if (this.state === 'fight' && Math.abs(pr.x - p.x) < 34 && p.inv <= 0) {
          pr.dead = true;
          if (p.st === 'block') { N.FX.pop('BLOCKED!', p.x, GROUND - 170, { size: 26, color: '#4cc9f0' }); N.Sfx.play('block'); this.score += 50; }
          else this.hurtPlayer(7, 'NO RISHTA!');
        }
      }
      this.proj = this.proj.filter((q) => !q.dead);
    },

    ko() {
      const e = this.e, p = this.p;
      e.st = 'ko'; e.vy = -620; e.vx = p.face * 320; e.y = 0; e.bubble = null;
      this.state = 'won'; this.stT = 0;
      N.Game.slowmo(1.0, 0.3); N.Game.flash(0.7); N.Game.shake(16, 0.5);
      N.FX.pop('K.O.!', W / 2, H / 2 - 60, { size: 110, color: '#ffd60a', life: 2, rot: -0.08, vy: 0 });
      N.FX.stars(e.x, GROUND - 120, 14);
      N.Sfx.play('ko');
      say(p, 'Harvard, HERE I COME!', 2.5);
    },

    finish() {
      if (this.done) return;
      this.done = true;
      const hpBonus = Math.round(this.p.hp * 20);
      const timeBonus = Math.max(0, Math.round((90 - this.time) * 25));
      const total = this.score + hpBonus + timeBonus;
      N.Store.complete(0, total);
      N.Game.go('victory', {
        level: 1, score: total,
        stats: [['Hits landed', this.hits], ['Best combo', 'x' + this.maxCombo], ['Health bonus', '+' + hpBonus], ['Speed bonus', '+' + timeBonus]],
      });
    },

    lose() {
      N.Sfx.play('lose');
      N.UI.result({
        kind: 'lose', tag: 'LEVEL 1', title: 'K.O.! ZAMIL WINS... FOR NOW',
        msg: 'Harvard can wait — but not for long. Tip: block his slaps (↓) and punch when he winds up for a COUNTER!',
        stats: [['Score', this.score.toLocaleString()], ['Zamil health left', Math.ceil(this.e.hp) + '%']],
        buttons: [{ label: 'TRY AGAIN', fn: () => N.Game.go('l1') }, { label: 'LEVEL MAP', ghost: true, fn: () => N.Game.go('select') }],
      });
    },

    /* ---------- draw ---------- */
    draw(ctx) {
      const t = this.t;
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#ffb703'); sky.addColorStop(0.55, '#fb8500'); sky.addColorStop(1, '#e63946');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = 0.35; N.sunburst(ctx, W / 2, 170, 26, 'rgba(0,0,0,0)', '#ffd60a', t * 0.06); ctx.restore();
      N.circle(ctx, W / 2, 170, 70, '#fff3b0');
      ctx.drawImage(this.bg, 0, 0);
      N.bunting(ctx, -10, 40, W / 2, 70, 40, t);
      N.bunting(ctx, W / 2, 70, W + 10, 30, 40, t + 1);
      N.halftone(ctx, '#7a1c1c', 0.1, 9, 1.8);

      const p = this.p, e = this.e;
      // projectiles (rishta cards)
      for (const pr of this.proj) {
        ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(Math.sin(pr.rot) * 0.4);
        N.rr(ctx, -26, -17, 52, 34, 4); ctx.fillStyle = '#ff70a6'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = N.OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-26, -17); ctx.lineTo(0, 4); ctx.lineTo(26, -17); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        N.heart(ctx, 0, 6, 6, '#e63946');
        ctx.restore();
        N.text(ctx, 'RISHTA', pr.x, pr.y - 28, { size: 16, color: '#fff', stroke: 4, shadow: false });
      }
      // Zamil
      const eExpr = e.st === 'hurt' ? 'hurt' : e.st === 'ko' ? 'dizzy' : e.st === 'windup' || e.st === 'attack' ? 'angry' : e.st === 'guard' ? 'scared' : e.st === 'victory' ? 'happy' : 'smug';
      const ePose = { hurt: 'hurt', ko: e.landed ? 'ko' : 'hurt', windup: 'windup', attack: 'punch', guard: 'block', walk: 'walk', throw: 'throw', victory: 'cheer' }[e.st] || 'cross';
      const jit = e.st === 'hurt' ? rand(-3, 3) : 0;
      N.drawChar(ctx, 'zamil', e.x + jit, GROUND + e.y, { facing: e.face, pose: ePose, expr: eExpr, t, swing: e.st === 'throw' ? 1 - e.tm / 0.45 : 0, rot: e.st === 'ko' && !e.landed ? e.spin : 0, tint: e.flash * 0.35 });
      if (e.st === 'windup') N.mark(ctx, e.x, GROUND - 215, '!', '#ff006e', t);
      // Zaryab
      const pExpr = p.st === 'hurt' ? 'hurt' : p.st === 'ko' ? 'dizzy' : this.state === 'won' ? 'happy' : p.st === 'punch' || p.st === 'power' ? 'angry' : p.st === 'block' ? 'determined' : 'determined';
      const pPose = this.state === 'won' ? 'victory' : { punch: 'punch', power: 'power', hurt: 'hurt', block: 'block', walk: 'walk', ko: 'ko' }[p.st] || 'idle';
      N.drawChar(ctx, 'zaryab', p.x, GROUND, { facing: p.face, pose: pPose, expr: pExpr, t, tint: p.flash * 0.35, sx: p.st === 'punch' ? 1.06 : 1 });
      if (p.st === 'punch') { // speed lines
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(p.x + p.face * 30, GROUND - 92 + i * 9); ctx.lineTo(p.x + p.face * 70, GROUND - 92 + i * 9); ctx.stroke(); }
      }
      if (p.meter >= 100 && this.state === 'fight') {
        ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(t * 10) * 0.2;
        N.circle(ctx, p.x, GROUND - 80, 90, '#ffd60a'); ctx.restore();
      }
      if (p.bubble) N.speech(ctx, p.bubble, p.x + p.face * 10, GROUND - 190);
      if (e.bubble) N.speech(ctx, e.bubble, e.x, GROUND - 195 + e.y);
    },

    drawHUD(ctx) {
      const p = this.p, e = this.e, t = this.t;
      // panel strip
      ctx.fillStyle = 'rgba(26,16,32,.55)'; ctx.fillRect(0, 0, W, 86);
      N.portrait(ctx, 'zaryab', 50, 46, 34, { bg: '#ffd60a', expr: p.st === 'hurt' ? 'hurt' : 'determined', t });
      N.text(ctx, 'ZARYAB', 94, 18, { size: 22, align: 'left', color: '#ffd60a', stroke: 4 });
      N.bar(ctx, 94, 32, 300, 20, p.hp / 100, p.hp > 30 ? '#06d6a0' : '#ff006e', { ghost: p.ghost / 100 });
      const full = p.meter >= 100;
      N.bar(ctx, 94, 60, 200, 12, p.meter / 100, full ? (Math.sin(t * 12) > 0 ? '#ffd60a' : '#fff') : '#ffbe0b');
      N.text(ctx, full ? 'POWER READY!' : 'POWER', 300, 66, { size: 15, align: 'left', color: full ? '#ffd60a' : '#ddd', stroke: 3, shadow: false });
      if (full) N.keycap(ctx, 'X', 384, 56);

      N.portrait(ctx, 'zamil', W - 50, 46, 34, { bg: '#4cc9f0', expr: e.st === 'hurt' ? 'hurt' : e.st === 'ko' ? 'dizzy' : 'smug', facing: -1, t });
      N.text(ctx, 'ZAMIL', W - 94, 18, { size: 22, align: 'right', color: '#4cc9f0', stroke: 4 });
      N.bar(ctx, W - 394, 32, 300, 20, e.hp / 100, '#ff006e', { flip: true, ghost: e.ghost / 100 });

      ctx.save(); ctx.translate(W / 2, 40);
      N.burst(ctx, 0, 0, 52, 34, 10, '#ffd60a', N.OUT);
      N.text(ctx, Math.floor(this.time) + 's', 0, 2, { size: 30, color: '#fff', stroke: 5 });
      ctx.restore();
      N.text(ctx, 'SCORE ' + this.score.toLocaleString(), W / 2, 90, { size: 22, color: '#fff', stroke: 4 });
      if (p.combo >= 3 && this.state === 'fight') N.text(ctx, `x${p.combo} COMBO!`, 70, 140, { size: 34 + Math.min(16, p.combo), color: '#ffd60a', rot: -0.12, align: 'left' });

      if (this.state === 'ready') {
        const k = this.stT;
        if (k < 0.9) N.banner(ctx, 'READY?', k / 0.9, '#4cc9f0');
        else N.banner(ctx, 'FIGHT!', (k - 0.9) / 0.8, '#ffd60a');
      }
    },
  });
})();
