/* =========================================================
   LEVEL 3 — BELLA vs AMAN GUJJAR & SHADA GUJRI : final boss
   Phase 1: fight Aman (Shada throws chappals). Only ZULEKHA can finish him.
   Phase 2: chase Shada and knock all 6 jewelry pieces loose, then collect them.
   ========================================================= */
(function () {
  const N = window.N, W = N.W, H = N.H, PI = Math.PI;
  const { rand, pick, clamp } = N;
  const S = (N.SCENES = N.SCENES || {});
  const GROUND = 470, GRAV = 1700;
  const PLATS = [{ x: 140, w: 170, y: 340 }, { x: 650, w: 170, y: 340 }];
  const AMAN_MAX = 120;
  const AMAN_LINES = ['Ye haveli meri hai!', 'Zevar bhool jao, Bella!', 'Gujjar se panga?!', 'Ammi! Chappal do!'];
  const SHADA_P1 = ['Le chappal!', 'Zevar to main nahi doongi!', 'Aman, maar isko!', 'Meri bahu banne chali thi!'];
  const SHADA_HIT = ['HAAYE!', 'MERA ZEVAR!', 'Ruk ja, kambakht!', 'Aman ke abba!!', 'Haaye mera sona!'];
  const ZUL_CHEER = ['Bella, maar isko!', 'Main hoon na!', 'Belan tayyar hai!', 'Shabash, Bella!'];
  const PUPS = { chai: { name: 'CHAI BREAK! +HP', col: '#bc6c25' }, mirchi: { name: 'MIRCHI POWER!', col: '#e63946' }, dupatta: { name: 'DUPATTA SHIELD!', col: '#ffd60a' } };

  const INTRO = {
    title: 'BELLA <i>vs</i> AMAN &amp; SHADA',
    mission: 'Mission: Defeat Aman & Reclaim the Jewelry!',
    story: "FINAL BOSS! Aman Gujjar blocks the haveli while his mother Shada Gujri guards Bella's jewelry. Weaken Aman, fill Zulekha's meter and let her BELAN finish him. Then make Shada drop every last piece of jewelry!",
    controls: [['← →', 'Move'], ['↑ / SPACE', 'Jump (dodge charges & shockwaves)'], ['Z / J', 'Purse swing (also swats chappals back!)'], ['X / K', 'CALL ZULEKHA (when her meter is full)'], ['P', 'Pause']],
    go: 'SHOWDOWN!',
  };

  const L = (S.l3 = {
    isLevel: true,
    music: 'boss',
    touch: { dpad: 'h', a: 'SWING', b: 'ZULEKHA', c: 'JUMP' },
    canPause() { return this.state === 'fight' || this.state === 'jewels'; },

    enter() {
      this.t = 0; this.time = 0; this.stT = 0; this.state = 'intro'; this.score = 0; this.done = false; this.shown = false;
      this.b = { x: 200, y: GROUND, vx: 0, vy: 0, face: 1, hp: 100, ghost: 100, st: 'idle', tm: 0, inv: 0, onGround: true, mirchi: 0, shield: 0, swing: 0, bubble: null, bt: 0, flash: 0 };
      this.a = { x: 720, y: GROUND, vx: 0, vy: 0, face: -1, hp: AMAN_MAX, ghost: AMAN_MAX, st: 'idle', tm: 0, cd: 2, bubble: null, bt: 0, flash: 0, lineT: 4, spin: 0, scale: 1, gone: false };
      this.s = { x: 875, y: GROUND, vx: 0, vy: 0, face: -1, st: 'guard', throwT: 3.5, inv: 0, dirT: 2, boost: 0, bubble: null, bt: 0, lineT: 3, flash: 0 };
      this.z = { x: 50, home: 50, st: 'cheer', tm: 0, meter: 0, bubble: null, bt: 0, tossT: 9, swing: 0 };
      this.chappals = []; this.waves = []; this.pups = []; this.jewels = [];
      this.collected = {}; this.pool = N.JEWELS.map((j) => j.id);
      this.hintT = 0;
      this.buildBG();
      N.Sfx.music('boss');
      N.UI.levelIntro(3, INTRO);
    },
    begin() { this.state = 'ready'; this.stT = 0; },
    say(o, txt, d) { o.bubble = txt; o.bt = d || 1.6; },

    buildBG() {
      this.bg = N.makeCanvas(W, H, (g) => {
        const sky = g.createLinearGradient(0, 0, 0, GROUND);
        sky.addColorStop(0, '#240046'); sky.addColorStop(0.6, '#9d0208'); sky.addColorStop(1, '#ff6d00');
        g.fillStyle = sky; g.fillRect(0, 0, W, H);
        g.save(); g.globalAlpha = 0.25; N.circle(g, 520, 128, 52, '#fff3b0'); g.restore(); N.circle(g, 520, 128, 30, '#fff3b0');
        for (let i = 0; i < 40; i++) N.circle(g, (i * 131) % W, (i * 71) % 200, 1.5, 'rgba(255,255,255,.7)');
        // haveli back wall with mughal arches
        g.fillStyle = '#9c4221'; g.fillRect(0, 150, W, GROUND - 150);
        g.fillStyle = '#7b341e'; g.fillRect(0, 150, W, 18);
        g.strokeStyle = N.OUT; g.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const ax = 40 + i * 160, aw = 110, top = 200;
          g.beginPath(); g.moveTo(ax, GROUND - 20); g.lineTo(ax, top + 60);
          g.quadraticCurveTo(ax, top, ax + aw / 2, top - 20); g.quadraticCurveTo(ax + aw, top, ax + aw, top + 60);
          g.lineTo(ax + aw, GROUND - 20); g.closePath();
          g.fillStyle = '#3c1518'; g.fill(); g.stroke();
          g.fillStyle = '#ffd166'; N.circle(g, ax + aw / 2, top + 40, 9, '#ffd166', N.OUT, 2);
          g.fillStyle = 'rgba(255,209,102,.18)'; g.beginPath(); g.arc(ax + aw / 2, top + 40, 40, 0, PI * 2); g.fill();
        }
        g.fillStyle = '#e9c46a'; g.fillRect(0, 150, W, 6);
        // floor
        const fg = g.createLinearGradient(0, GROUND, 0, H);
        fg.addColorStop(0, '#bc6c25'); fg.addColorStop(1, '#6f3b13');
        g.fillStyle = fg; g.fillRect(0, GROUND - 4, W, H);
        g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2;
        for (let y = GROUND + 10; y < H; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        for (let y = GROUND, k = 0; y < H; y += 18, k++) for (let x = (k % 2) * 30; x < W; x += 60) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 18); g.stroke(); }
        g.fillStyle = N.OUT; g.fillRect(0, GROUND - 6, W, 5);
        // balconies (platforms)
        PLATS.forEach((p) => {
          N.rr(g, p.x, p.y, p.w, 16, 4); g.fillStyle = '#7f5539'; g.fill(); g.lineWidth = 3; g.strokeStyle = N.OUT; g.stroke();
          g.fillStyle = '#e9c46a'; g.fillRect(p.x + 4, p.y + 3, p.w - 8, 4);
          for (let x = p.x + 12; x < p.x + p.w - 6; x += 22) { g.fillStyle = '#7f5539'; g.fillRect(x, p.y - 26, 6, 26); g.strokeRect(x, p.y - 26, 6, 26); }
          g.fillRect(p.x + 4, p.y - 30, p.w - 8, 6); g.strokeRect(p.x + 4, p.y - 30, p.w - 8, 6);
          g.beginPath(); g.moveTo(p.x + 20, p.y + 16); g.lineTo(p.x + 40, p.y + 50); g.moveTo(p.x + p.w - 20, p.y + 16); g.lineTo(p.x + p.w - 40, p.y + 50); g.stroke();
        });
        N.halftone(g, '#000', 0.07, 9, 1.6);
      });
    },

    /* ================= UPDATE ================= */
    update(dt) {
      this.t += dt; this.stT += dt; this.hintT -= dt;
      const b = this.b, a = this.a, s = this.s, z = this.z;
      [b, a, s, z].forEach((c) => { if (c.bt > 0) { c.bt -= dt; if (c.bt <= 0) c.bubble = null; } if (c.flash) c.flash = Math.max(0, c.flash - dt * 4); });
      b.ghost = Math.max(b.hp, b.ghost - dt * 30); a.ghost = Math.max(a.hp, a.ghost - dt * 30);
      if (this.state === 'intro') return;
      if (this.state === 'ready') { if (this.stT > 1.7) { this.state = 'fight'; this.stT = 0; this.say(z, 'Bella! Main hoon na! 💪', 2); } return; }
      if (this.state === 'fight' || this.state === 'jewels') this.time += dt;

      this.updateBella(dt);
      if (this.state === 'fight' || this.state === 'cut' || this.state === 'lost') this.updateAman(dt);
      this.updateShada(dt);
      this.updateZulekha(dt);
      this.updateThings(dt);

      if (this.state === 'cut') {
        if (this.stT > 1.3 && !this.cut1) { this.cut1 = true; N.Sfx.play('twinkle'); N.FX.sparkle(860, 60, 20); N.FX.pop('TING!', 860, 70, { size: 34, color: '#fff3b0', vy: 0 }); this.say(s, 'MERA AMAN!! 😱', 2); s.st = 'shock'; N.Sfx.play('gasp'); }
        if (this.stT > 2.9 && !this.cut2) { this.cut2 = true; this.say(s, 'Zevar to main nahi doongi! Bhaago!', 2); s.st = 'run'; s.vx = -200; }
        if (this.stT > 3.6) { this.state = 'jewels'; this.stT = 0; N.Sfx.music('fight'); this.hintT = 4; }
      }
      if (this.state === 'won' && this.stT > 3.2) this.finish();
      if (this.state === 'lost' && this.stT > 1.8 && !this.shown) { this.shown = true; this.lose(); }
    },

    updateBella(dt) {
      const b = this.b, I = N.Input;
      b.tm -= dt; b.inv -= dt; b.shield -= dt;
      const active = this.state === 'fight' || this.state === 'jewels';
      if (b.st === 'swing') { b.swing = Math.min(1, b.swing + dt * 6); if (b.tm <= 0) b.st = 'idle'; }
      if (b.st === 'hurt' && b.tm <= 0) b.st = 'idle';
      if (active && b.st !== 'hurt') {
        const mv = (I.isDown('right') ? 1 : 0) - (I.isDown('left') ? 1 : 0);
        b.vx = mv * 270;
        if (mv) b.face = mv;
        if ((I.hit('up') || I.hit('c')) && b.onGround) { b.vy = -700; b.onGround = false; N.Sfx.play('jump'); N.FX.dust(b.x, b.y, 5); }
        if (I.hit('a') && b.st !== 'swing') this.swing();
        if (I.hit('b')) this.callZulekha();
      } else if (b.st === 'hurt') b.vx *= Math.pow(0.05, dt);
      else b.vx = 0;
      // physics
      const prevY = b.y;
      b.vy += GRAV * dt;
      b.x = clamp(b.x + b.vx * dt, 40, W - 40);
      b.y += b.vy * dt;
      b.onGround = false;
      if (b.y >= GROUND) { b.y = GROUND; b.vy = 0; b.onGround = true; }
      else if (b.vy > 0 && !I.isDown('down')) {
        for (const p of PLATS) if (b.x > p.x && b.x < p.x + p.w && prevY <= p.y && b.y >= p.y) { b.y = p.y; b.vy = 0; b.onGround = true; }
      }
      if (b.st !== 'swing' && b.st !== 'hurt') b.st = !b.onGround ? 'jump' : b.vx ? 'walk' : 'idle';
    },

    swing() {
      const b = this.b, a = this.a, s = this.s;
      b.st = 'swing'; b.tm = 0.26; b.swing = 0;
      N.Sfx.play('whoosh');
      const hx = b.x + b.face * 55, hy = b.y - 70;
      const inBox = (x, y, rw, rh) => Math.abs(x - hx) < rw && Math.abs(y - hy) < rh;
      // swat chappals back!
      for (const c of this.chappals) {
        if (c.owner === 'shada' && inBox(c.x, c.y, 70, 80)) {
          c.owner = 'bella';
          const tx = this.state === 'fight' ? a.x : s.x;
          c.vx = Math.sign(tx - c.x || 1) * 720; c.vy = -260; c.g = 500;
          this.score += 150;
          N.FX.pop('RETURN TO SENDER!', c.x, c.y - 30, { size: 26, color: '#06d6a0' });
          N.Sfx.play('chappal');
        }
      }
      const dmgMul = b.mirchi > 0 ? 2 : 1;
      if (this.state === 'fight' && a.st !== 'ko' && inBox(a.x, a.y - 80, 85, 100)) {
        if (b.mirchi > 0) b.mirchi--;
        const stunned = a.st === 'stunned';
        this.hitAman(4 * dmgMul * (stunned ? 2 : 1), stunned ? 'CRITICAL!' : pick(['THWACK!', 'PURSE ATTACK!', 'SLAP!', 'BAM!', 'DHISHOOM!']), stunned ? 24 : 14);
      } else if (this.state === 'fight' && inBox(s.x, s.y - 80, 70, 100)) {
        this.say(s, 'Pehle Aman ko to sambhalo!', 1.2);
      } else if (this.state === 'jewels' && s.inv <= 0 && inBox(s.x, s.y - 80, 80, 100)) {
        if (b.mirchi > 0) b.mirchi--;
        this.hitShada();
      }
    },

    hitAman(dmg, txt, meter) {
      const a = this.a;
      a.hp = Math.max(1, a.hp - dmg);
      a.flash = 1;
      this.z.meter = Math.min(100, this.z.meter + meter);
      this.score += dmg * 25;
      if (a.st !== 'charge' && a.st !== 'stunned' && a.st !== 'jump') { a.st = 'hurt'; a.tm = 0.22; a.vx = this.b.face * 120; }
      N.FX.pop(txt, a.x + rand(-20, 20), a.y - 190, { size: 36 });
      N.FX.burst(a.x, a.y - 100, 10, { colors: ['#ffd60a', '#fff', '#ff70a6'] });
      N.Game.shake(5, 0.12); N.Game.hitstop(0.04);
      N.Sfx.play('punch');
      if (a.hp <= 1 && this.hintT <= 0) { this.hintT = 3; N.FX.pop('AMAN IS WOBBLY! CALL ZULEKHA!', W / 2, 200, { size: 30, color: '#06d6a0', life: 1.6, vy: 0 }); }
      if (Math.random() < 0.15) this.say(a, pick(['Ouch!', 'Ammi!!', 'Ye purse hai ya eent?!']), 1);
    },

    hitShada() {
      const s = this.s, b = this.b;
      s.inv = 0.9; s.flash = 1; s.boost = 1.3;
      s.face = s.x > b.x ? 1 : -1; s.vx = s.face * 300;
      this.say(s, pick(SHADA_HIT), 1.1);
      N.Sfx.play('punch');
      N.Game.shake(5, 0.12);
      if (this.pool.length) {
        const id = this.pool.splice(Math.floor(Math.random() * this.pool.length), 1)[0];
        this.jewels.push({ id, x: s.x, y: s.y - 110, vx: rand(-260, 260), vy: -620, age: 0, rest: false });
        N.FX.pop('CLINK!', s.x, s.y - 170, { size: 34, color: '#ffd60a' });
        N.FX.sparkle(s.x, s.y - 110, 10);
        this.score += 300;
      }
    },

    callZulekha() {
      const z = this.z;
      if (this.state !== 'fight') return;
      if (z.meter < 100 || z.st !== 'cheer') { N.FX.pop('ZULEKHA NOT READY!', this.b.x, this.b.y - 200, { size: 20, color: '#adb5bd', life: 0.7 }); return; }
      z.meter = 0; z.st = 'dash';
      this.say(z, 'ZULEKHA AA GAYI!', 1.2);
      N.Sfx.play('boing');
      N.Game.flash(0.3);
    },

    updateZulekha(dt) {
      const z = this.z, a = this.a;
      z.tm -= dt; z.tossT -= dt;
      if (z.st === 'cheer') {
        z.x += (z.home - z.x) * Math.min(1, dt * 4);
        if (z.tossT <= 0 && (this.state === 'fight' || this.state === 'jewels')) {
          z.tossT = rand(9, 13);
          const type = this.b.hp < 55 ? 'chai' : pick(['chai', 'mirchi', 'dupatta', 'mirchi']);
          this.pups.push({ type, x: z.x + 20, y: GROUND - 100, vx: rand(200, 420), vy: -520, life: 9, rest: false });
          z.st = 'toss'; z.tm = 0.4; z.swing = 0;
          this.say(z, type === 'chai' ? 'Bella, chai pi lo!' : type === 'mirchi' ? 'Mirchi khao, josh aayega!' : 'Dupatta odh lo!', 1.4);
          N.Sfx.play('throw');
        } else if (Math.random() < dt * 0.08 && !z.bubble && this.state === 'fight') this.say(z, pick(ZUL_CHEER), 1.4);
      } else if (z.st === 'toss') { z.swing = Math.min(1, z.swing + dt * 4); if (z.tm <= 0) z.st = 'cheer'; }
      else if (z.st === 'dash') {
        const tx = a.x - 80;
        z.x += Math.min(Math.abs(tx - z.x), 950 * dt) * Math.sign(tx - z.x);
        N.FX.dust(z.x - 20, GROUND, 1);
        if (Math.abs(tx - z.x) < 6) { z.st = 'smack'; z.tm = 0.55; z.swing = 0; this.zulekhaHit(); }
      } else if (z.st === 'smack') {
        z.swing = Math.min(1, z.swing + dt * 7);
        if (z.tm <= 0) z.st = this.state === 'cut' || this.state === 'won' || this.state === 'jewels' ? 'party' : 'return';
      } else if (z.st === 'return') {
        z.x += Math.max(-700 * dt, z.home - z.x);
        if (Math.abs(z.x - z.home) < 4) z.st = 'cheer';
      } else if (z.st === 'party') {
        z.x += (z.home + 30 - z.x) * Math.min(1, dt * 2);
        if (this.state === 'jewels') z.st = 'cheer';
      }
    },

    zulekhaHit() {
      const a = this.a;
      a.hp = Math.max(0, a.hp - 38);
      a.flash = 1;
      this.score += 1500;
      N.Sfx.play('bonk');
      N.FX.pop('BONK!!', a.x, a.y - 200, { size: 70, color: '#ffd60a', life: 1.1 });
      N.FX.stars(a.x, a.y - 150, 12);
      N.Game.shake(14, 0.35); N.Game.hitstop(0.14);
      if (a.hp <= 0) {
        // Zulekha delivers the final blow: Aman launches into the sky
        a.st = 'ko'; a.vx = 520; a.vy = -1250; a.bubble = null;
        this.state = 'cut'; this.stT = 0;
        N.Game.flash(0.8); N.Game.slowmo(0.6, 0.4);
        N.Sfx.play('ko');
        N.FX.pop('BELAN KI MAAR!', W / 2, 170, { size: 64, color: '#06d6a0', life: 2.2, vy: 0, rot: -0.06 });
        this.say(this.z, 'Ye lo! Belan ki taaqat! 💥', 2.5);
        this.chappals = []; this.waves = [];
      } else {
        a.st = 'stunned'; a.tm = 1.8; a.vx = 260;
        this.say(a, pick(['Ammi!! Zulekha aa gayi!', 'Belan nahi!!', 'Ouuuch!']), 1.2);
      }
    },

    updateAman(dt) {
      const a = this.a, b = this.b;
      a.tm -= dt; a.cd -= dt; a.lineT -= dt;
      const dist = Math.abs(b.x - a.x);
      const rage = a.hp < AMAN_MAX * 0.5 ? 1.35 : 1;
      if (a.st === 'ko') {
        a.vy += 900 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.spin += dt * 16; a.scale = Math.max(0.05, a.scale - dt * 0.6);
        if (a.y < -80 || a.scale <= 0.05) a.gone = true;
        return;
      }
      if (this.state === 'lost') { a.st = 'victory'; return; }
      if (this.z.st === 'dash') { a.st = 'scared'; a.vx = 0; return; }
      if (a.lineT <= 0) { a.lineT = rand(6, 9); this.say(a, pick(AMAN_LINES), 1.5); }
      const onGround = a.y >= GROUND;
      switch (a.st) {
        case 'scared': a.st = 'idle'; break;
        case 'hurt': a.vx *= Math.pow(0.05, dt); if (a.tm <= 0) a.st = 'idle'; break;
        case 'idle': case 'walk':
          if (a.x < b.x) a.face = 1; else a.face = -1;
          if (a.cd <= 0) {
            const r = Math.random();
            if (dist < 160 && r < 0.5) { a.st = 'wSlap'; a.tm = 0.5 / rage; }
            else if (r < 0.78) { a.st = 'wCharge'; a.tm = 0.75 / rage; this.say(a, 'HATO!!', 0.7); N.Sfx.play('alert'); }
            else { a.st = 'wStomp'; a.tm = 0.5; }
            a.vx = 0;
            break;
          }
          if (dist > 120) { a.vx = a.face * 110 * rage; a.st = 'walk'; } else { a.vx = 0; a.st = 'idle'; }
          break;
        case 'wSlap': a.vx = 0; if (a.tm <= 0) { a.st = 'slap'; a.tm = 0.25; if (dist < 135 && Math.abs(b.y - a.y) < 90) this.hurtBella(10, 'THAPPAR!', a.face); } break;
        case 'slap': if (a.tm <= 0) { a.st = 'idle'; a.cd = rand(1, 1.8) / rage; } break;
        case 'wCharge':
          a.vx = 0; if (Math.random() < dt * 20) N.FX.dust(a.x - a.face * 30, GROUND, 1);
          if (a.tm <= 0) { a.st = 'charge'; a.vx = a.face * 560 * rage; }
          break;
        case 'charge':
          N.FX.dust(a.x - a.face * 30, GROUND, 1);
          if (Math.abs(b.x - a.x) < 60 && b.y > GROUND - 90) this.hurtBella(13, 'DHAKKA!', a.face);
          if (a.x < 70 || a.x > W - 70) {
            a.x = clamp(a.x, 70, W - 70); a.st = 'stunned'; a.tm = 1.5; a.vx = 0;
            N.Sfx.play('bonk'); N.Game.shake(10, 0.3);
            N.FX.pop('CLONK!', a.x, a.y - 180, { size: 48, color: '#4cc9f0' });
            N.FX.stars(a.x, a.y - 160, 6);
            this.say(this.z, 'Ab maaro, Bella! Woh chakra gaya!', 1.4);
          }
          break;
        case 'wStomp': if (a.tm <= 0) { a.st = 'jump'; a.vy = -720; N.Sfx.play('jump'); } break;
        case 'jump':
          a.vy += GRAV * dt; a.y += a.vy * dt;
          if (a.y >= GROUND && a.vy > 0) {
            a.y = GROUND; a.vy = 0; a.st = 'idle'; a.cd = rand(1.1, 1.7) / rage;
            this.waves.push({ x: a.x - 40, dir: -1, life: 2.4 }, { x: a.x + 40, dir: 1, life: 2.4 });
            N.Sfx.play('stomp'); N.Game.shake(12, 0.3); N.FX.dust(a.x, GROUND, 14);
            N.FX.pop('BOOM!', a.x, a.y - 60, { size: 46, color: '#fb5607' });
          }
          break;
        case 'stunned': a.vx *= Math.pow(0.02, dt); if (a.tm <= 0) { a.st = 'idle'; a.cd = 0.6; } break;
      }
      if (a.st !== 'jump' && !onGround) a.y = GROUND;
      a.x = clamp(a.x + a.vx * dt, 60, W - 60);
    },

    updateShada(dt) {
      const s = this.s, b = this.b;
      s.throwT -= dt; s.inv -= dt; s.lineT -= dt; s.boost -= dt; s.dirT -= dt;
      if (this.state === 'fight') {
        s.face = b.x < s.x ? -1 : 1;
        if (s.lineT <= 0) { s.lineT = rand(7, 10); this.say(s, pick(SHADA_P1), 1.5); }
        if (s.throwT <= 0) { s.throwT = rand(2.8, 4.2); this.throwChappal(); }
        s.st = s.throwT > 3.6 ? 'throw' : 'guard';
      } else if (this.state === 'jewels') {
        s.st = 'run';
        const sp = s.boost > 0 ? 300 : 175;
        if (s.dirT <= 0) { s.dirT = rand(1.4, 2.8); s.face = Math.random() < 0.6 ? (s.x > b.x ? 1 : -1) : -s.face; }
        if (s.x < 70) s.face = 1; if (s.x > W - 70) s.face = -1;
        s.vx = s.face * sp;
        s.x = clamp(s.x + s.vx * dt, 60, W - 60);
        if (s.throwT <= 0) { s.throwT = rand(2.2, 3.4); this.throwChappal(); }
        if (s.lineT <= 0) { s.lineT = rand(5, 8); this.say(s, pick(['Pakar ke dikhao!', 'Ye zevar mera hai!', 'Haaye meri kamar!', 'Aman kahan hai?!']), 1.4); }
        // Shada re-grabs jewelry lying on the floor!
        for (const j of this.jewels) {
          if (j.rest && j.age > 3.5 && Math.abs(j.x - s.x) < 30 && Math.abs(j.y - s.y) < 40) {
            j.gone = true; this.pool.push(j.id);
            this.say(s, 'Wapas mera! Hehe!', 1.2);
            N.FX.pop('SNATCHED!', s.x, s.y - 160, { size: 28, color: '#ff006e' });
            N.Sfx.play('hurt');
          }
        }
        this.jewels = this.jewels.filter((j) => !j.gone);
      } else if (this.state === 'cut') {
        if (s.st === 'run') s.x = clamp(s.x + s.vx * dt, 60, W - 60);
      }
    },

    throwChappal() {
      const s = this.s, b = this.b;
      const T = 0.95, g = 1200;
      const sx = s.x - 20 * (s.face < 0 ? 1 : -1) * -1, sy = s.y - 110;
      const tx = b.x + b.vx * 0.4, ty = b.y - 60;
      this.chappals.push({ x: sx, y: sy, vx: (tx - sx) / T, vy: (ty - sy - 0.5 * g * T * T) / T, g, rot: 0, owner: 'shada' });
      N.Sfx.play('throw');
      s.st = 'throw';
    },

    hurtBella(d, txt, dir) {
      const b = this.b;
      if (b.inv > 0 || this.state === 'won') return;
      if (b.shield > 0) {
        b.inv = 0.4;
        N.FX.pop('BLOCKED!', b.x, b.y - 170, { size: 28, color: '#ffd60a' });
        N.Sfx.play('block');
        return;
      }
      b.hp = Math.max(0, b.hp - d);
      b.st = 'hurt'; b.tm = 0.35; b.inv = 0.9; b.vx = dir * 300; b.vy = -260; b.flash = 1;
      N.FX.pop(txt, b.x, b.y - 170, { size: 34, color: '#ff006e' });
      N.Game.shake(8, 0.2); N.Sfx.play('hurt');
      if (b.hp <= 0) {
        this.state = 'lost'; this.stT = 0; b.st = 'ko';
        N.Sfx.play('ko'); N.Game.slowmo(0.8, 0.35);
        this.say(this.s, 'Hahaha! Zevar mera hai!', 2);
      }
    },

    updateThings(dt) {
      const b = this.b, a = this.a, s = this.s;
      // chappals
      for (const c of this.chappals) {
        c.vy += c.g * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += dt * 14;
        if (c.owner === 'shada' && Math.abs(c.x - b.x) < 30 && Math.abs(c.y - (b.y - 60)) < 60) { c.dead = true; this.hurtBella(6, 'CHAPPAL!', Math.sign(c.vx)); }
        if (c.owner === 'bella') {
          const tgt = this.state === 'fight' ? a : this.state === 'jewels' ? s : null;
          if (tgt && Math.abs(c.x - tgt.x) < 45 && Math.abs(c.y - (tgt.y - 80)) < 80) {
            c.dead = true;
            if (tgt === a) this.hitAman(6, 'APNI CHAPPAL!', 25);
            else if (s.inv <= 0) this.hitShada();
          }
        }
        if (c.y > GROUND + 10 || c.x < -50 || c.x > W + 50) { c.dead = true; if (c.y > GROUND) N.FX.dust(c.x, GROUND, 3); }
      }
      this.chappals = this.chappals.filter((c) => !c.dead);
      // shockwaves
      for (const w of this.waves) {
        w.x += w.dir * 380 * dt; w.life -= dt;
        if (Math.abs(w.x - b.x) < 30 && b.y > GROUND - 22) this.hurtBella(10, 'SHOCKWAVE!', w.dir);
      }
      this.waves = this.waves.filter((w) => w.life > 0 && w.x > -40 && w.x < W + 40);
      // power-ups
      for (const p of this.pups) {
        p.life -= dt;
        if (!p.rest) { p.vy += GRAV * 0.7 * dt; p.x = clamp(p.x + p.vx * dt, 30, W - 30); p.y += p.vy * dt; if (p.y >= GROUND - 20) { p.y = GROUND - 20; p.rest = true; } }
        if (Math.abs(p.x - b.x) < 40 && Math.abs(p.y - (b.y - 40)) < 60) {
          p.dead = true;
          if (p.type === 'chai') { b.hp = Math.min(100, b.hp + 25); N.Sfx.play('heal'); }
          if (p.type === 'mirchi') { b.mirchi = 8; N.Sfx.play('pickup'); }
          if (p.type === 'dupatta') { b.shield = 6; N.Sfx.play('pickup'); }
          N.FX.pop(PUPS[p.type].name, b.x, b.y - 190, { size: 30, color: PUPS[p.type].col });
          N.FX.sparkle(b.x, b.y - 80, 12);
          this.score += 200;
        }
      }
      this.pups = this.pups.filter((p) => !p.dead && p.life > 0);
      // jewels
      for (const j of this.jewels) {
        j.age += dt;
        if (!j.rest) {
          const py = j.y;
          j.vy += GRAV * 0.8 * dt; j.x += j.vx * dt; j.y += j.vy * dt;
          if (j.x < 30 || j.x > W - 30) { j.vx *= -0.7; j.x = clamp(j.x, 30, W - 30); }
          let floor = GROUND - 16;
          for (const p of PLATS) if (j.x > p.x && j.x < p.x + p.w && py <= p.y - 16 && j.y >= p.y - 16) floor = p.y - 16;
          if (j.y >= floor && j.vy > 0) {
            j.y = floor;
            if (j.vy > 220) { j.vy *= -0.45; j.vx *= 0.7; N.Sfx.play('tick'); } else { j.vy = 0; j.vx = 0; j.rest = true; }
          }
        }
        if (j.age > 0.25 && Math.abs(j.x - b.x) < 42 && Math.abs(j.y - (b.y - 40)) < 64) {
          j.gone = true; this.collected[j.id] = true;
          const name = N.JEWELS.find((q) => q.id === j.id).name;
          N.FX.pop(name + '!', j.x, j.y - 50, { size: 34, color: '#ffd60a' });
          N.FX.sparkle(j.x, j.y, 16);
          N.Sfx.play('jewel');
          this.score += 500;
          if (Object.keys(this.collected).length === N.JEWELS.length) this.win();
        }
      }
      this.jewels = this.jewels.filter((j) => !j.gone);
    },

    win() {
      this.state = 'won'; this.stT = 0;
      const s = this.s;
      s.st = 'faint'; s.vx = 0;
      this.say(s, 'HAAAYE!! Mera sara zevar! 😱', 2.5);
      this.say(this.b, 'MY JEWELRY. MY LIFE. MY NIJAT!', 3);
      this.z.st = 'party';
      N.Sfx.play('win');
      N.FX.confetti(80);
      N.FX.pop('ALL JEWELRY RECOVERED!', W / 2, 160, { size: 50, color: '#ffd60a', life: 2.4, vy: 0 });
      this.chappals = [];
    },

    finish() {
      if (this.done) return;
      this.done = true;
      const hpBonus = Math.round(this.b.hp * 25), timeBonus = Math.max(0, Math.round((180 - this.time) * 15));
      const total = this.score + hpBonus + timeBonus;
      N.Store.complete(2, total);
      N.Game.go('victory', {
        level: 3, score: total,
        stats: [['Jewelry recovered', '6 / 6'], ['Health bonus', '+' + hpBonus], ['Speed bonus', '+' + timeBonus], ['Fight time', Math.round(this.time) + 's']],
      });
    },

    lose() {
      N.Sfx.play('lose');
      N.UI.result({
        kind: 'lose', tag: 'LEVEL 3', title: 'BELLA GOT CHAPPAL-ED!',
        msg: "Zulekha says: 'Dobara try karo, Bella!' Tip: swing at chappals to send them back, and jump over Aman's shockwaves.",
        stats: [['Score', this.score.toLocaleString()], ['Jewelry recovered', Object.keys(this.collected).length + ' / 6']],
        buttons: [{ label: 'TRY AGAIN', fn: () => N.Game.go('l3') }, { label: 'LEVEL MAP', ghost: true, fn: () => N.Game.go('select') }],
      });
    },

    /* ================= DRAW ================= */
    draw(ctx) {
      const t = this.t, b = this.b, a = this.a, s = this.s, z = this.z;
      ctx.drawImage(this.bg, 0, 0);
      // fairy lights
      for (let k = 0; k < 2; k++) {
        const y0 = 160 + k * 14;
        for (let i = 0; i < 30; i++) {
          const x = i * 33 + k * 16, y = y0 + Math.sin(i * 0.9) * 8;
          const on = Math.sin(t * 4 + i * 1.3 + k) > -0.3;
          N.circle(ctx, x, y, on ? 4 : 3, on ? ['#ffd60a', '#ff70a6', '#4cc9f0', '#06d6a0'][i % 4] : '#5a3a2a');
        }
      }
      // jewelry chest (phase 1)
      if (this.state !== 'jewels' && this.state !== 'won' && !this.cut2) {
        N.drawJewelBox(ctx, 925, GROUND - 22, 1.0, true);
        if (Math.random() < 0.08) N.FX.sparkle(925, GROUND - 40, 1);
      }
      // shockwaves
      for (const w of this.waves) {
        ctx.save(); ctx.globalAlpha = Math.min(1, w.life);
        ctx.fillStyle = '#ffba08'; ctx.strokeStyle = N.OUT; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(w.x - 24, GROUND); ctx.quadraticCurveTo(w.x - 6 * w.dir, GROUND - 46, w.x + 20 * w.dir, GROUND); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // power-ups
      for (const p of this.pups) {
        if (p.life < 2 && Math.floor(t * 10) % 2) continue;
        const y = p.y + (p.rest ? Math.sin(t * 4) * 3 : 0);
        ctx.save(); ctx.globalAlpha = 0.4; N.circle(ctx, p.x, y, 22, '#fff'); ctx.restore();
        drawPup(ctx, p.type, p.x, y);
      }
      // jewels on the floor
      for (const j of this.jewels) {
        ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(t * 8) * 0.2; N.circle(ctx, j.x, j.y, 20, '#fff3b0'); ctx.restore();
        N.drawJewel(ctx, j.id, j.x, j.y, 1.1);
      }
      // Zulekha
      const zPose = { cheer: 'cheer', toss: 'throw', dash: 'run', smack: 'swing', return: 'run', party: 'dance' }[z.st];
      N.drawChar(ctx, 'zulekha', z.x, GROUND, { scale: 0.92, facing: z.st === 'return' ? -1 : 1, pose: zPose, swing: z.swing, holding: 'belan', expr: z.st === 'smack' || z.st === 'dash' ? 'angry' : 'happy', t });
      // Shada
      if (s.st !== 'gone') {
        const sPose = { guard: 'cross', throw: 'throw', run: 'run', shock: 'shrug', faint: 'faint' }[s.st] || 'idle';
        const sExpr = s.st === 'faint' ? 'cry' : s.st === 'shock' ? 'shock' : s.flash > 0 ? 'hurt' : this.state === 'jewels' ? 'scared' : 'smug';
        N.drawChar(ctx, 'shada', s.x, s.y, { scale: 0.95, facing: s.face, pose: sPose, expr: sExpr, t, swing: 0.8, holding: this.state === 'jewels' || this.cut2 ? 'jewelbox' : s.st === 'throw' ? 'chappal' : null, tint: s.flash * 0.4 });
        if (this.state === 'jewels' && this.pool.length) N.text(ctx, `💎 x${this.pool.length}`, s.x, s.y - 175, { size: 20, color: '#ffd60a', stroke: 4 });
      }
      // Aman
      if (!a.gone) {
        const aPose = { walk: 'walk', wSlap: 'windup', slap: 'punch', wCharge: 'windup', charge: 'run', wStomp: 'cheer', jump: 'jump', stunned: 'hurt', hurt: 'hurt', ko: 'hurt', scared: 'shrug', victory: 'cheer' }[a.st] || 'cross';
        const aExpr = a.st === 'stunned' || a.st === 'ko' ? 'dizzy' : a.st === 'hurt' ? 'hurt' : a.st === 'scared' ? 'scared' : a.st === 'victory' ? 'happy' : 'angry';
        const jit = a.st === 'wCharge' || a.st === 'hurt' ? rand(-2, 2) : 0;
        N.drawChar(ctx, 'aman', a.x + jit, a.y, { scale: 1.08 * a.scale, facing: a.face, pose: aPose, expr: aExpr, t, rot: a.st === 'ko' ? a.spin : 0, tint: a.flash * 0.35, noShadow: a.st === 'ko' });
        if (a.st === 'wCharge' || a.st === 'wSlap' || a.st === 'wStomp') N.mark(ctx, a.x, a.y - 235, '!', '#ff006e', t);
        if (a.st === 'charge') {
          ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 4;
          for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(a.x - a.face * (50 + i * 8), a.y - 40 - i * 30); ctx.lineTo(a.x - a.face * (110 + i * 12), a.y - 40 - i * 30); ctx.stroke(); }
        }
      }
      // Bella
      const bPose = b.st === 'ko' ? 'ko' : this.state === 'won' ? 'holdUp' : { swing: 'swing', hurt: 'hurt', jump: 'jump', walk: 'walk' }[b.st] || 'idle';
      const bExpr = b.st === 'ko' ? 'dizzy' : b.st === 'hurt' ? 'hurt' : this.state === 'won' ? 'happy' : b.st === 'swing' ? 'angry' : 'determined';
      const blink = b.inv > 0 && b.st !== 'ko' && Math.floor(t * 14) % 2;
      if (b.shield > 0) { ctx.save(); ctx.globalAlpha = 0.3 + Math.sin(t * 8) * 0.1; N.circle(ctx, b.x, b.y - 80, 95, '#ffd60a'); ctx.restore(); N.circle(ctx, b.x, b.y - 80, 95, null, '#ffd60a', 3); }
      if (b.mirchi > 0) { ctx.save(); ctx.globalAlpha = 0.25; N.circle(ctx, b.x, b.y - 80, 80, '#e63946'); ctx.restore(); if (Math.random() < 0.3) N.FX.burst(b.x + rand(-30, 30), b.y - rand(20, 140), 1, { colors: ['#e63946', '#fb5607'], min: 20, max: 60, g: -200, life: 0.5 }); }
      if (!blink) N.drawChar(ctx, 'bella', b.x, b.y, { scale: 0.95, facing: b.face, pose: bPose, expr: bExpr, swing: b.swing, holding: 'purse', t, jewelry: Object.keys(this.collected).length >= 3, tint: b.flash * 0.35 });
      // chappals in the air
      for (const c of this.chappals) {
        N.drawChappal(ctx, c.x, c.y, c.rot, 1.1);
        if (c.owner === 'bella') { ctx.save(); ctx.globalAlpha = 0.4; N.circle(ctx, c.x, c.y, 22, '#06d6a0'); ctx.restore(); }
      }
      // bubbles
      if (z.bubble) N.speech(ctx, z.bubble, z.x + 10, GROUND - 170, { size: 15, maxW: 170 });
      if (s.bubble) N.speech(ctx, s.bubble, s.x, s.y - 180, { size: 15, maxW: 180 });
      if (a.bubble && !a.gone && a.st !== 'ko') N.speech(ctx, a.bubble, a.x, a.y - 215, { size: 15, maxW: 180 });
      if (b.bubble) N.speech(ctx, b.bubble, b.x, b.y - 185, { size: 16, maxW: 220 });
    },

    drawHUD(ctx) {
      const b = this.b, a = this.a, z = this.z, t = this.t;
      ctx.fillStyle = 'rgba(16,0,43,.6)'; ctx.fillRect(0, 0, W, 92);
      // Bella
      N.portrait(ctx, 'bella', 46, 46, 34, { bg: '#c77dff', expr: b.st === 'hurt' ? 'hurt' : 'determined', t });
      N.text(ctx, 'BELLA', 90, 16, { size: 22, align: 'left', color: '#e0aaff', stroke: 4 });
      N.bar(ctx, 90, 30, 250, 18, b.hp / 100, b.hp > 30 ? '#06d6a0' : '#ff006e', { ghost: b.ghost / 100 });
      // Zulekha meter
      const zf = z.meter >= 100;
      N.portrait(ctx, 'zulekha', 104, 70, 13, { bg: '#95d5b2', expr: 'happy', t });
      N.bar(ctx, 122, 63, 160, 13, z.meter / 100, zf ? (Math.sin(t * 12) > 0 ? '#06d6a0' : '#fff') : '#52b788');
      N.text(ctx, zf ? 'ZULEKHA READY!' : 'ZULEKHA', 290, 70, { size: 15, align: 'left', color: zf ? '#06d6a0' : '#ddd', stroke: 3, shadow: false });
      if (zf && this.state === 'fight') N.keycap(ctx, N.isTouch ? 'ZULEKHA' : 'X', 400, 60);
      if (b.mirchi > 0) N.text(ctx, `🌶 x${b.mirchi}`, 350, 38, { size: 18, align: 'left', color: '#ff6b6b', stroke: 3 });
      if (b.shield > 0) N.text(ctx, `🛡 ${Math.ceil(b.shield)}s`, 410, 38, { size: 18, align: 'left', color: '#ffd60a', stroke: 3 });
      // right side: Aman HP or Shada status
      if (this.state === 'fight' || this.state === 'ready' || this.state === 'intro' || (this.state === 'lost' && !this.cut2)) {
        N.portrait(ctx, 'aman', W - 46, 46, 34, { bg: '#ff6b6b', expr: a.st === 'stunned' ? 'dizzy' : 'angry', facing: -1, t });
        N.text(ctx, 'AMAN GUJJAR', W - 90, 16, { size: 22, align: 'right', color: '#ff6b6b', stroke: 4 });
        N.bar(ctx, W - 340, 30, 250, 18, a.hp / AMAN_MAX, '#ff006e', { flip: true, ghost: a.ghost / AMAN_MAX });
        N.text(ctx, 'Only Zulekha can finish him!', W - 90, 64, { size: 15, align: 'right', color: '#fff', stroke: 3, shadow: false });
      } else {
        N.portrait(ctx, 'shada', W - 46, 46, 34, { bg: '#ffba08', expr: this.state === 'won' ? 'cry' : 'scared', facing: -1, t });
        N.text(ctx, 'SHADA GUJRI', W - 90, 16, { size: 22, align: 'right', color: '#ffba08', stroke: 4 });
        N.text(ctx, 'Swing at her to shake the jewelry loose!', W - 90, 44, { size: 15, align: 'right', color: '#fff', stroke: 3, shadow: false });
        if (this.state === 'jewels' && this.hintT > 0) N.banner(ctx, 'GET THE JEWELRY!', 1 - this.hintT / 4, '#ffd60a');
      }
      // jewelry collection counter
      const cx = W / 2 - 3 * 50 + 25;
      N.rr(ctx, cx - 34, H - 62, 6 * 50 + 18, 54, 12); ctx.fillStyle = 'rgba(16,0,43,.75)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffd60a'; ctx.stroke();
      N.JEWELS.forEach((j, i) => {
        const got = !!this.collected[j.id];
        const x = cx + i * 50 - 5;
        N.circle(ctx, x, H - 35, 21, got ? '#5a189a' : '#2b2140', got ? '#ffd60a' : '#4a3a5a', 2.5);
        N.drawJewel(ctx, j.id, x, H - 35, 0.8, !got);
      });
      N.text(ctx, `${Object.keys(this.collected).length}/6`, cx + 6 * 50 - 14, H - 35, { size: 22, color: '#ffd60a', stroke: 4, align: 'left' });
      N.text(ctx, 'SCORE ' + this.score.toLocaleString(), W / 2, 108, { size: 20, color: '#fff', stroke: 4 });
      if (this.state === 'ready') {
        if (this.stT < 0.9) N.banner(ctx, 'FINAL BOSS!', this.stT / 0.9, '#ff006e');
        else N.banner(ctx, 'SHOWDOWN!', (this.stT - 0.9) / 0.8, '#ffd60a');
      }
    },
  });

  function drawPup(ctx, type, x, y) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = N.OUT; ctx.lineWidth = 2.5;
    if (type === 'chai') {
      N.rr(ctx, -11, -10, 22, 20, 4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bc6c25'; ctx.fillRect(-9, -8, 18, 5);
      ctx.beginPath(); ctx.arc(13, 0, 5, -PI / 2, PI / 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.moveTo(-4, -14); ctx.quadraticCurveTo(0, -20, -2, -26); ctx.moveTo(4, -14); ctx.quadraticCurveTo(8, -20, 6, -26); ctx.stroke();
    } else if (type === 'mirchi') {
      ctx.rotate(-0.6);
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(0, -10, 16, -2); ctx.quadraticCurveTo(4, 10, -14, 0); ctx.fillStyle = '#e63946'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2d6a4f'; ctx.fillRect(-18, -3, 6, 5);
    } else {
      ctx.beginPath(); ctx.moveTo(-16, -12); ctx.quadraticCurveTo(0, -4, 16, -12); ctx.lineTo(12, 14); ctx.quadraticCurveTo(0, 6, -12, 14); ctx.closePath();
      ctx.fillStyle = '#ffd60a'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e63946'; for (let i = -1; i <= 1; i++) N.circle(ctx, i * 7, 0, 2.5, '#e63946');
    }
    ctx.restore();
  }
  N.drawPup = drawPup;
})();
