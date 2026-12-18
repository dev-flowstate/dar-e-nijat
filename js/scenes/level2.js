/* =========================================================
   LEVEL 2 — ABUBAKR vs HAMNA : top-down stealth escape
   ========================================================= */
(function () {
  const N = window.N, W = N.W, H = N.H, PI = Math.PI;
  const { rand, pick, clamp } = N;
  const S = (N.SCENES = N.SCENES || {});
  const TS = 40, OY = 60, COLS = 24, ROWS = 12;
  const MAP = [
    '########################',
    '#P.....#C....BBB.#C....#',
    '#......#.....BBB.#.....#',
    '#.TT...#.........#..TT.#',
    '#.TT...#K.W......#..TT.#',
    '#......................D',
    '#....p.................D',
    '#SSS...#....K....#..C..#',
    '####.###.........###.###',
    '#C.......K.......#....C#',
    '#.K.TTT......W..H......#',
    '########################',
  ];
  const SOLID = '#STB';
  const HIDE = 'CWp';
  const WAYPOINTS = [[3, 5], [4, 2], [11, 3], [14, 6], [20, 2], [20, 6], [4, 9], [12, 10], [20, 10], [10, 6], [6, 10]];
  const P_SPEED = 150, H_PATROL = 82, H_CHASE = 132, VR = 210, HALF = 0.56;
  const HAMNA_LINES = ['Abubakr? Chai pi lo!', 'Jaanu, kahan ho?', 'Main ne biryani banayi hai!', 'Abubakr... hide and seek? 😍', 'Mujhe pata hai tum yahin ho!'];
  const CAUGHT_LINES = ['Mil gaye! Ab kahin nahi jaane doongi! 💕', 'Pakar liya! Shaadi kab karni hai? 💍', 'Itni jaldi kya hai, jaan? 💕'];

  const INTRO = {
    title: 'ABUBAKR <i>vs</i> HAMNA',
    mission: 'Mission: Escape Without Getting Caught!',
    story: 'Abubakr needs to get OUT. Hamna loves him and is searching every room. Find the key, stay out of her pink vision cone, and reach the EXIT before time runs out!',
    controls: [['← ↑ → ↓', 'Sneak around'], ['SPACE / Z', 'Hide (curtains, wardrobes, plants)'], ['🔑', 'Grab the key to unlock the exit'], ['P', 'Pause']],
    go: 'SNEAK!',
  };

  const L = (S.l2 = {
    isLevel: true,
    music: 'sneak',
    touch: { dpad: 'full', a: 'HIDE', b: null, c: null },
    canPause() { return this.state === 'play'; },

    enter() {
      this.parse();
      this.lives = 3; this.time = 80; this.score = 0; this.spotted = 0; this.hasKey = false; this.t = 0;
      const ks = this.keyCands;
      this.key = ks[Math.floor(Math.random() * ks.length)];
      this.state = 'intro'; this.stT = 0;
      this.resetPositions();
      this.buildBG();
      N.Sfx.music('sneak');
      N.UI.levelIntro(2, INTRO);
    },
    begin() { this.state = 'ready'; this.stT = 0; },

    parse() {
      this.grid = MAP.map((row) => row.split(''));
      this.keyCands = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const ch = this.grid[r][c];
        if (ch === 'P') { this.pStart = [c, r]; this.grid[r][c] = '.'; }
        if (ch === 'H') { this.hStart = [c, r]; this.grid[r][c] = '.'; }
        if (ch === 'K') { this.keyCands.push([c, r]); this.grid[r][c] = '.'; }
      }
      // furniture groups for nicer drawing
      const seen = {};
      this.furn = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const ch = this.grid[r][c];
        if (!'STBWCp'.includes(ch) || seen[r + ',' + c]) continue;
        let c2 = c, r2 = r;
        while (c2 + 1 < COLS && this.grid[r][c2 + 1] === ch) c2++;
        while (r2 + 1 < ROWS && this.grid[r2 + 1][c] === ch) r2++;
        for (let rr = r; rr <= r2; rr++) for (let cc = c; cc <= c2; cc++) seen[rr + ',' + cc] = 1;
        this.furn.push({ ch, c, r, w: c2 - c + 1, h: r2 - r + 1 });
      }
    },
    tile(c, r) { if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return '#'; return this.grid[r][c]; },
    tileAt(x, y) { return this.tile(Math.floor(x / TS), Math.floor((y - OY) / TS)); },
    solidFor(ch, who) {
      if (SOLID.includes(ch)) return true;
      if (ch === 'D') return who === 'h' || !this.hasKey;
      return false;
    },
    center(c, r) { return [c * TS + TS / 2, OY + r * TS + TS / 2]; },

    resetPositions() {
      const [px, py] = this.center(...this.pStart);
      const [hx, hy] = this.center(...this.hStart);
      this.p = { x: px, y: py, face: 1, moving: false, hidden: false, inv: 1.5, bubble: null, bt: 0, hideSaid: false };
      this.h = { x: hx, y: hy, ang: PI, mode: 'look', lookT: 0, lookDur: 1.5, base: PI, path: [], sus: 0, repath: 0, lostT: 0, lastSeen: null, bubble: null, bt: 0, lineT: rand(3, 6), face: -1 };
    },

    /* ---------- BFS pathfinding on the tile grid ---------- */
    bfs(from, to) {
      const key = (c, r) => r * COLS + c;
      const prev = new Map();
      const q = [from];
      prev.set(key(...from), null);
      while (q.length) {
        const [c, r] = q.shift();
        if (c === to[0] && r === to[1]) {
          const path = [];
          let k = key(c, r);
          while (k != null) { path.unshift([k % COLS, Math.floor(k / COLS)]); k = prev.get(k); }
          path.shift();
          return path;
        }
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nc = c + dc, nr = r + dr, k = key(nc, nr);
          if (prev.has(k) || this.solidFor(this.tile(nc, nr), 'h')) continue;
          prev.set(k, key(c, r));
          q.push([nc, nr]);
        }
      }
      return [];
    },
    cellOf(o) { return [Math.floor(o.x / TS), Math.floor((o.y - OY) / TS)]; },

    los(x1, y1, x2, y2) {
      const d = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(d / 8);
      for (let i = 1; i < n; i++) {
        const x = x1 + ((x2 - x1) * i) / n, y = y1 + ((y2 - y1) * i) / n;
        if (this.tileAt(x, y) === '#') return false;
      }
      return true;
    },

    /* ---------- update ---------- */
    update(dt) {
      this.t += dt; this.stT += dt;
      const p = this.p, h = this.h;
      [p, h].forEach((c) => { if (c.bt > 0) { c.bt -= dt; if (c.bt <= 0) c.bubble = null; } });
      if (this.state === 'intro') return;
      if (this.state === 'ready') { if (this.stT > 1.6) { this.state = 'play'; this.stT = 0; } return; }
      if (this.state === 'caught') {
        if (this.stT > 2.2) {
          this.lives--;
          if (this.lives <= 0) { this.state = 'lost'; this.stT = 0; this.lose('caught'); }
          else { this.resetPositions(); this.state = 'play'; this.stT = 0; N.FX.pop('LIVES LEFT: ' + this.lives, W / 2, H / 2, { size: 44, color: '#ff4fa3', life: 1.2, vy: 0 }); }
        }
        return;
      }
      if (this.state === 'escaped') { p.x += 260 * dt; if (this.stT > 1.3) this.finish(); return; }
      if (this.state !== 'play') return;

      // timer
      const before = Math.ceil(this.time);
      this.time -= dt;
      if (Math.ceil(this.time) !== before && this.time <= 10 && this.time > 0) N.Sfx.play('tick');
      if (this.time <= 0) { this.time = 0; this.state = 'lost'; this.stT = 0; this.lose('time'); return; }

      this.updatePlayer(dt);
      this.updateHamna(dt);
    },

    updatePlayer(dt) {
      const p = this.p, I = N.Input;
      p.inv -= dt;
      let mx = (I.isDown('right') ? 1 : 0) - (I.isDown('left') ? 1 : 0);
      let my = (I.isDown('down') ? 1 : 0) - (I.isDown('up') ? 1 : 0);
      const under = this.tileAt(p.x, p.y);
      if (I.hit('a') || I.hit('c')) {
        if (p.hidden) { p.hidden = false; N.Sfx.play('hide'); }
        else if (HIDE.includes(under)) {
          const h = this.h;
          const seenNow = h.mode === 'chase' && Math.hypot(h.x - p.x, h.y - p.y) < 130 && this.los(h.x, h.y, p.x, p.y);
          if (seenNow) { p.bubble = 'Uh oh... she SAW me!'; p.bt = 1.2; N.Sfx.play('hurt'); }
          else {
            p.hidden = true; p.hideSaid = false;
            const c = Math.floor(p.x / TS), r = Math.floor((p.y - OY) / TS);
            [p.x, p.y] = this.center(c, r);
            N.Sfx.play('hide');
            N.FX.dust(p.x, p.y + 10, 6, '#f8edeb');
            p.bubble = pick(['Shhh...', 'Main yahan nahi hoon...', 'Saans mat lo, Abubakr...']); p.bt = 1.3;
          }
        } else { p.bubble = 'No hiding spot here!'; p.bt = 0.8; }
      }
      if (p.hidden) { if (mx || my) { p.hidden = false; } else return; }
      if (mx && my) { mx *= 0.7071; my *= 0.7071; }
      p.moving = !!(mx || my);
      if (mx) p.face = mx > 0 ? 1 : -1;
      const r = 12;
      const blocked = (x, y) => [[-r, -r], [r, -r], [-r, r], [r, r]].some(([ox, oy]) => this.solidFor(this.tileAt(x + ox, y + oy), 'p'));
      const nx = p.x + mx * P_SPEED * dt;
      if (!blocked(nx, p.y)) p.x = nx;
      const ny = p.y + my * P_SPEED * dt;
      if (!blocked(p.x, ny)) p.y = ny;

      // key
      if (!this.hasKey) {
        const [kx, ky] = this.center(...this.key);
        if (Math.hypot(kx - p.x, ky - p.y) < 28) {
          this.hasKey = true; this.score += 500;
          N.Sfx.play('pickup'); N.Sfx.play('door');
          N.FX.pop('KEY!', kx, ky - 30, { size: 44, color: '#ffd60a' });
          N.FX.sparkle(kx, ky, 14);
          p.bubble = 'Chaabi mil gayi! Ab bhaago!'; p.bt = 1.6;
        }
        // bumping into the locked door
        if (p.x > 21.5 * TS && p.y > OY + 4.5 * TS && p.y < OY + 7.5 * TS && p.bt <= 0) { p.bubble = 'Locked! Find the key 🔑'; p.bt = 1.4; }
      }
      // exit
      if (this.hasKey && p.x > 22.8 * TS) {
        this.state = 'escaped'; this.stT = 0;
        N.Sfx.play('win');
        N.FX.pop('ESCAPED!', W - 160, H / 2, { size: 60, color: '#06d6a0', life: 1.5, vy: 0 });
      }
    },

    updateHamna(dt) {
      const h = this.h, p = this.p;
      h.lineT -= dt;
      if (h.lineT <= 0 && h.mode !== 'chase') { h.lineT = rand(6, 10); h.bubble = pick(HAMNA_LINES); h.bt = 1.8; }

      // perception
      const dx = p.x - h.x, dy = p.y - h.y, d = Math.hypot(dx, dy);
      let sees = false;
      if (!p.hidden && p.inv <= 0) {
        const inCone = d < VR && Math.abs(N.angDiff(Math.atan2(dy, dx), h.ang)) < HALF;
        const near = d < 52;
        if ((inCone || near) && this.los(h.x, h.y, p.x, p.y)) sees = true;
      }
      if (sees) {
        h.sus = Math.min(1, h.sus + dt * (d < 90 ? 3.2 : 1.7));
        h.lastSeen = { x: p.x, y: p.y }; h.lostT = 0;
      } else {
        h.sus = Math.max(0, h.sus - dt * (h.mode === 'chase' ? 0.15 : 0.45));
        h.lostT += dt;
      }
      if (h.sus >= 1 && h.mode !== 'chase') {
        h.mode = 'chase'; h.repath = 0; this.spotted++;
        N.Sfx.play('alert'); N.Sfx.play('love');
        h.bubble = pick(['ABUBAKR!! 💕', 'Ruko na, jaan!', 'Wahan ho tum! 😍']); h.bt = 1.5;
        N.FX.hearts(h.x, h.y - 50, 5);
      }
      if (h.mode === 'chase' && (p.hidden || h.lostT > 2.2)) {
        h.mode = 'search';
        h.path = h.lastSeen ? this.bfs(this.cellOf(h), this.cellOf(h.lastSeen)) : [];
        h.bubble = p.hidden ? 'Kahan gaye?!' : 'Arey, kidhar gaye?'; h.bt = 1.4;
      }

      // movement / modes
      let speed = H_PATROL;
      if (h.mode === 'chase') {
        speed = H_CHASE;
        h.repath -= dt;
        if (h.repath <= 0) { h.repath = 0.3; h.path = this.bfs(this.cellOf(h), this.cellOf(p)); }
        if (h.path.length <= 1 && sees) { // final approach straight at him
          h.path = [];
          const a = Math.atan2(dy, dx);
          h.x += Math.cos(a) * speed * dt; h.y += Math.sin(a) * speed * dt;
          h.ang = a;
        }
      } else if (h.mode === 'look') {
        h.lookT += dt;
        h.ang = h.base + Math.sin(h.lookT * 2.4) * 1.15;
        if (h.lookT > h.lookDur) {
          const here = this.cellOf(h);
          const opts = WAYPOINTS.filter(([c, r]) => Math.abs(c - here[0]) + Math.abs(r - here[1]) > 4);
          h.path = this.bfs(here, pick(opts));
          h.mode = 'patrol';
        }
      } else if (h.mode === 'confused') {
        h.lookT += dt;
        h.ang = h.base + Math.sin(h.lookT * 5) * 1.4;
        if (h.lookT > 2.2) { h.mode = 'look'; h.lookT = 0; h.lookDur = 0.4; h.sus = 0.3; }
      }
      if (h.path.length && (h.mode === 'patrol' || h.mode === 'chase' || h.mode === 'search')) {
        const [tx, ty] = this.center(...h.path[0]);
        const a = Math.atan2(ty - h.y, tx - h.x), dd = Math.hypot(tx - h.x, ty - h.y);
        const step = speed * dt;
        if (dd <= step) { h.x = tx; h.y = ty; h.path.shift(); } else { h.x += Math.cos(a) * step; h.y += Math.sin(a) * step; }
        h.ang += N.angDiff(a, h.ang) * Math.min(1, dt * 9);
      } else if (h.mode === 'patrol') { h.mode = 'look'; h.lookT = 0; h.lookDur = rand(1.2, 2.2); h.base = h.ang; }
      else if (h.mode === 'search') { h.mode = 'confused'; h.lookT = 0; h.base = h.ang; N.FX.pop('?', h.x, h.y - 60, { size: 40, color: '#ffd60a', burst: false }); }
      h.face = Math.cos(h.ang) >= 0 ? 1 : -1;

      // funny moment: walks right past the hidden player
      if (p.hidden && d < 46 && !p.hideSaid) { p.hideSaid = true; h.bubble = 'Hmm... yahan kisi ki khushboo hai...'; h.bt = 1.8; this.score += 300; N.FX.pop('CLOSE ONE! +300', p.x, p.y - 50, { size: 24, color: '#06d6a0' }); }

      // caught
      if (!p.hidden && p.inv <= 0 && d < 28) {
        this.state = 'caught'; this.stT = 0;
        h.bubble = pick(CAUGHT_LINES); h.bt = 2.2;
        p.bubble = 'NAHIIIN!'; p.bt = 2;
        N.Sfx.play('caught');
        N.FX.hearts((h.x + p.x) / 2, (h.y + p.y) / 2 - 40, 18);
        N.FX.pop('CAUGHT!', (h.x + p.x) / 2, (h.y + p.y) / 2 - 90, { size: 56, color: '#ff4fa3', life: 1.5 });
        N.Game.shake(6, 0.3);
      }
    },

    finish() {
      if (this.done) return;
      this.done = true;
      const timeBonus = Math.round(this.time * 25), lifeBonus = this.lives * 400, stealth = this.spotted === 0 ? 1000 : 0;
      const total = this.score + timeBonus + lifeBonus + stealth;
      N.Store.complete(1, total);
      N.Game.go('victory', {
        level: 2, score: total,
        stats: [['Time left', Math.ceil(this.time) + 's'], ['Lives left', this.lives], ['Times spotted', this.spotted], ['Ninja bonus', stealth ? '+1000' : '—']],
      });
    },

    lose(why) {
      N.Sfx.play('lose');
      N.UI.result({
        kind: 'lose', tag: 'LEVEL 2',
        title: why === 'time' ? "TIME'S UP!" : 'CAUGHT BY LOVE!',
        msg: why === 'time' ? 'Hamna found you... and already called the qazi. 💍 Try again — and move faster!' : 'Hamna caught Abubakr one too many times. Tip: watch her pink vision cone and hide when she turns!',
        stats: [['Score', this.score.toLocaleString()], ['Key found', this.hasKey ? 'Yes' : 'No']],
        buttons: [{ label: 'TRY AGAIN', fn: () => N.Game.go('l2') }, { label: 'LEVEL MAP', ghost: true, fn: () => N.Game.go('select') }],
      });
    },

    /* ---------- drawing ---------- */
    buildBG() {
      this.bg = N.makeCanvas(W, H, (g) => {
        g.fillStyle = '#240046'; g.fillRect(0, 0, W, H);
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const x = c * TS, y = OY + r * TS, ch = this.grid[r][c];
          if (ch === '#') continue;
          // floors per room
          let a, b;
          if (r >= 9) { a = '#e0fbfc'; b = '#98c1d9'; }         // kitchen checker
          else if (c <= 7) { a = '#f4d8a8'; b = '#ecc78f'; }    // living room
          else if (c <= 16) { a = '#ffd6e0'; b = '#ffc2d1'; }   // bedroom
          else { a = '#d8e2dc'; b = '#c5d3cc'; }                 // lobby
          g.fillStyle = (r + c) % 2 ? a : b; g.fillRect(x, y, TS, TS);
        }
        // rug in living room
        g.save(); g.translate(1.5 * TS, OY + 5 * TS); N.rr(g, 0, 0, 5 * TS, 1.8 * TS, 6);
        g.fillStyle = '#9d0208'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffba08'; g.stroke();
        g.strokeStyle = '#ffba08'; g.lineWidth = 2; g.strokeRect(14, 12, 5 * TS - 28, 1.8 * TS - 24);
        for (let i = 0; i < 5; i++) N.star(g, 30 + i * 35, 0.9 * TS, 7, 3, 4, '#ffba08');
        g.restore();
        // walls
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          if (this.grid[r][c] !== '#') continue;
          const x = c * TS, y = OY + r * TS;
          g.fillStyle = '#5a189a'; g.fillRect(x, y, TS, TS);
          g.fillStyle = '#7b2cbf'; g.fillRect(x, y, TS, 8);
          g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, TS - 1, TS - 1);
        }
        N.halftone(g, '#000', 0.05, 8, 1.4);
        // furniture
        this.furn.forEach((f) => this.drawFurn(g, f));
        // room labels
        [['LIVING ROOM', 4, 1.2], ['BEDROOM', 12.5, 0.9], ['LOBBY', 20.5, 7.6], ['KITCHEN', 12, 9.3]].forEach(([s, c, r]) => N.text(g, s, c * TS, OY + r * TS, { size: 15, color: 'rgba(255,255,255,.75)', stroke: 3, shadow: false }));
      });
    },

    drawFurn(g, f) {
      const x = f.c * TS, y = OY + f.r * TS, w = f.w * TS, h = f.h * TS;
      g.save(); g.lineWidth = 3; g.strokeStyle = N.OUT;
      switch (f.ch) {
        case 'S': // sofa
          N.rr(g, x + 3, y + 4, w - 6, h - 8, 10); g.fillStyle = '#c1121f'; g.fill(); g.stroke();
          N.rr(g, x + 3, y + 4, w - 6, 12, 6); g.fillStyle = '#780000'; g.fill(); g.stroke();
          for (let i = 0; i < f.w; i++) { N.rr(g, x + 8 + i * TS, y + 18, TS - 10, h - 26, 6); g.fillStyle = '#e63946'; g.fill(); g.stroke(); }
          break;
        case 'T': // table with chai
          N.rr(g, x + 4, y + 4, w - 8, h - 8, 8); g.fillStyle = '#9c6644'; g.fill(); g.stroke();
          N.rr(g, x + 10, y + 10, w - 20, h - 20, 6); g.fillStyle = '#fefae0'; g.fill();
          N.circle(g, x + w / 2 - 10, y + h / 2, 7, '#fff', N.OUT, 2); N.circle(g, x + w / 2 - 10, y + h / 2, 4, '#a0522d');
          N.circle(g, x + w / 2 + 12, y + h / 2 - 4, 9, '#e9c46a', N.OUT, 2);
          break;
        case 'B': // bed
          N.rr(g, x + 2, y + 2, w - 4, h - 4, 8); g.fillStyle = '#6a040f'; g.fill(); g.stroke();
          N.rr(g, x + 8, y + 26, w - 16, h - 32, 6); g.fillStyle = '#ff8fab'; g.fill(); g.stroke();
          for (let i = 0; i < 6; i++) N.circle(g, x + 20 + (i % 3) * 35, y + 45 + Math.floor(i / 3) * 18, 5, '#ffe5ec');
          N.rr(g, x + 12, y + 7, w / 2 - 16, 16, 6); g.fillStyle = '#fff'; g.fill(); g.stroke();
          N.rr(g, x + w / 2 + 4, y + 7, w / 2 - 16, 16, 6); g.fill(); g.stroke();
          break;
        case 'W': // wardrobe (hide)
          N.rr(g, x + 3, y + 2, w - 6, h - 4, 4); g.fillStyle = '#7f5539'; g.fill(); g.stroke();
          g.beginPath(); g.moveTo(x + w / 2, y + 4); g.lineTo(x + w / 2, y + h - 4); g.stroke();
          N.circle(g, x + w / 2 - 5, y + h / 2, 2.5, '#ffd60a'); N.circle(g, x + w / 2 + 5, y + h / 2, 2.5, '#ffd60a');
          break;
        case 'C': // curtain (hide)
          g.fillStyle = '#b5179e';
          for (let i = 0; i < 4; i++) { N.rr(g, x + 3 + i * 9, y + 2, 10, h - 4, 4); g.fill(); g.stroke(); }
          g.fillStyle = '#ffd60a'; g.fillRect(x + 2, y + 2, w - 4, 5);
          break;
        case 'p': // big plant (hide)
          N.circle(g, x + w / 2, y + h / 2 + 4, 13, '#bc6c25', N.OUT, 3);
          g.fillStyle = '#2d6a4f';
          for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2; g.beginPath(); g.ellipse(x + w / 2 + Math.cos(a) * 12, y + h / 2 + Math.sin(a) * 12, 13, 6, a, 0, PI * 2); g.fill(); g.stroke(); }
          N.circle(g, x + w / 2, y + h / 2, 7, '#52b788', N.OUT, 2);
          break;
      }
      g.restore();
    },

    draw(ctx) {
      const t = this.t, p = this.p, h = this.h;
      ctx.drawImage(this.bg, 0, 0);
      // door
      const dx = 23 * TS, dy = OY + 5 * TS;
      if (this.hasKey) {
        ctx.save(); ctx.globalAlpha = 0.45 + Math.sin(t * 6) * 0.25; ctx.fillStyle = '#06d6a0'; ctx.fillRect(dx - 30, dy, 70, 2 * TS); ctx.restore();
        ctx.fillStyle = '#d8f3dc'; ctx.fillRect(dx, dy, TS, 2 * TS);
        N.text(ctx, 'EXIT', dx - 26, dy - 14, { size: 22, color: '#06d6a0', rot: -0.1 });
        N.text(ctx, '➜', dx + 18 + Math.sin(t * 8) * 4, dy + TS, { size: 30, color: '#06d6a0', stroke: 4 });
      } else {
        ctx.fillStyle = '#7f4f24'; ctx.fillRect(dx, dy, TS, 2 * TS);
        ctx.strokeStyle = N.OUT; ctx.lineWidth = 3; ctx.strokeRect(dx + 2, dy + 2, TS - 4, 2 * TS - 4);
        N.rr(ctx, dx + 8, dy + TS - 10, 22, 20, 4); ctx.fillStyle = '#adb5bd'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(dx + 19, dy + TS - 10, 7, PI, 0); ctx.stroke();
        N.text(ctx, 'EXIT', dx - 6, dy - 14, { size: 18, color: '#adb5bd', rot: -0.1 });
      }
      // key
      if (!this.hasKey) {
        const [kx, ky] = this.center(...this.key);
        ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(t * 5) * 0.2; N.circle(ctx, kx, ky, 20, '#fff3b0'); ctx.restore();
        N.drawKey(ctx, kx + 3, ky + Math.sin(t * 4) * 3, 1.1);
        if (Math.random() < 0.1) N.FX.sparkle(kx, ky, 1);
      }
      // vision cone
      this.drawCone(ctx);
      // hide hint
      if (this.state === 'play' && !p.hidden && HIDE.includes(this.tileAt(p.x, p.y))) {
        const w = N.keycap(ctx, N.isTouch ? 'HIDE' : 'SPACE', p.x - 40, p.y - 92);
        N.text(ctx, 'HIDE', p.x - 32 + w, p.y - 81, { size: 16, align: 'left', color: '#fff', stroke: 3, shadow: false });
      }
      // characters (y-sorted)
      const caught = this.state === 'caught';
      const list = [
        { y: p.y, fn: () => this.drawPlayer(ctx, caught) },
        { y: h.y, fn: () => this.drawHamna(ctx, caught) },
      ].sort((a, b) => a.y - b.y);
      list.forEach((o) => o.fn());
      if (h.bubble) N.speech(ctx, h.bubble, h.x, h.y - 52, { size: 14, maxW: 170 });
      if (p.bubble) N.speech(ctx, p.bubble, p.x, p.y - (p.hidden ? 24 : 52), { size: 14, maxW: 160 });
    },

    drawCone(ctx) {
      const h = this.h;
      const chase = h.mode === 'chase';
      const n = 28;
      ctx.save();
      ctx.beginPath(); ctx.moveTo(h.x, h.y);
      for (let i = 0; i <= n; i++) {
        const a = h.ang - HALF + (2 * HALF * i) / n;
        let len = 0;
        while (len < VR) { len += 8; if (this.tileAt(h.x + Math.cos(a) * len, h.y + Math.sin(a) * len) === '#') break; }
        ctx.lineTo(h.x + Math.cos(a) * len, h.y + Math.sin(a) * len);
      }
      ctx.closePath();
      const g = ctx.createRadialGradient(h.x, h.y, 10, h.x, h.y, VR);
      const col = chase ? '255,0,80' : h.sus > 0.05 ? '255,170,0' : '255,79,163';
      g.addColorStop(0, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},.08)`);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = `rgba(${col},.7)`; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.25; N.circle(ctx, h.x, h.y, 52, null, '#ff4fa3', 2); ctx.restore();
    },

    drawPlayer(ctx, caught) {
      const p = this.p, t = this.t;
      if (this.state === 'escaped') { N.drawChar(ctx, 'abubakr', p.x, p.y + 16, { scale: 0.46, pose: 'run', expr: 'happy', t, facing: 1 }); return; }
      if (p.hidden) {
        // peeking eyes
        const bl = (t % 2.5) < 0.12;
        ctx.save();
        ctx.globalAlpha = 0.95;
        [[-6, 0], [6, 0]].forEach(([ox]) => {
          ctx.beginPath(); ctx.ellipse(p.x + ox, p.y - 4, 5, bl ? 1 : 6, 0, 0, PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = N.OUT; ctx.stroke();
          if (!bl) N.circle(ctx, p.x + ox + Math.sin(t * 2) * 2, p.y - 4, 2.5, N.OUT);
        });
        ctx.restore();
        return;
      }
      const blink = this.state === 'play' && p.inv > 0 && Math.floor(t * 12) % 2;
      if (blink) return;
      N.drawChar(ctx, 'abubakr', p.x, p.y + 16, {
        scale: 0.46, facing: p.face, t,
        pose: caught ? 'hurt' : p.moving ? 'sneak' : 'idle',
        expr: caught ? 'shock' : this.h.mode === 'chase' ? 'scared' : 'normal',
      });
    },

    drawHamna(ctx, caught) {
      const h = this.h, t = this.t;
      const moving = h.path.length > 0 || h.mode === 'chase';
      N.drawChar(ctx, 'hamna', h.x, h.y + 16, {
        scale: 0.46, facing: h.face, t,
        pose: caught ? 'hug' : h.mode === 'chase' ? 'run' : h.mode === 'confused' ? 'shrug' : moving ? 'walk' : 'idle',
        expr: caught || h.mode === 'chase' ? 'love' : h.mode === 'confused' || h.mode === 'search' ? 'shock' : 'normal',
      });
      if (this.state !== 'play') return;
      if (h.mode === 'chase') N.mark(ctx, h.x, h.y - 78, '!', '#ff006e', t);
      else if (h.sus > 0.05) {
        N.bar(ctx, h.x - 22, h.y - 80, 44, 7, h.sus, h.sus > 0.6 ? '#ff006e' : '#ffbe0b');
        N.text(ctx, '?', h.x, h.y - 94, { size: 22, color: '#ffd60a', stroke: 4 });
      }
    },

    drawHUD(ctx) {
      const t = this.t;
      ctx.fillStyle = '#10002b'; ctx.fillRect(0, 0, W, OY);
      ctx.fillStyle = '#ff4fa3'; ctx.fillRect(0, OY - 4, W, 4);
      N.portrait(ctx, 'abubakr', 34, 30, 24, { bg: '#4cc9f0', expr: this.h.mode === 'chase' ? 'scared' : 'normal', t });
      N.text(ctx, 'ABUBAKR', 66, 18, { size: 20, align: 'left', color: '#4cc9f0', stroke: 4 });
      for (let i = 0; i < 3; i++) N.heart(ctx, 76 + i * 26, 42, 9, i < this.lives ? '#ff2e63' : '#4a3a55', N.OUT);
      // key slot
      N.rr(ctx, 170, 12, 120, 36, 8); ctx.fillStyle = this.hasKey ? '#06d6a0' : '#3c096c'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = N.OUT; ctx.stroke();
      ctx.save(); if (!this.hasKey) ctx.globalAlpha = 0.35; N.drawKey(ctx, 196, 30, 0.9); ctx.restore();
      N.text(ctx, this.hasKey ? 'GOT IT!' : 'KEY', 246, 31, { size: 18, color: '#fff', stroke: 3, shadow: false });
      // timer
      const low = this.time <= 10;
      ctx.save(); ctx.translate(W / 2, 30); if (low) ctx.scale(1 + Math.sin(t * 14) * 0.06, 1 + Math.sin(t * 14) * 0.06);
      N.burst(ctx, 0, 0, 62, 28, 12, low ? '#ff006e' : '#ffd60a', N.OUT);
      const s = Math.max(0, Math.ceil(this.time));
      N.text(ctx, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 0, 2, { size: 30, color: '#fff', stroke: 5 });
      ctx.restore();
      // objective + score
      const obj = this.hasKey ? 'RUN TO THE EXIT ➜' : 'FIND THE KEY 🔑';
      N.text(ctx, obj, 560, 30, { size: 22, color: this.hasKey ? '#06d6a0' : '#fff', stroke: 4, align: 'left' });
      N.text(ctx, 'SCORE ' + this.score.toLocaleString(), W - 16, 30, { size: 22, align: 'right', color: '#ffd60a', stroke: 4 });
      N.portrait(ctx, 'hamna', W - 196, 30, 22, { bg: '#ff4fa3', expr: this.h.mode === 'chase' ? 'love' : 'normal', facing: -1, t });

      if (this.state === 'ready') {
        if (this.stT < 0.9) N.banner(ctx, 'SHHH...', this.stT / 0.9, '#ff4fa3');
        else N.banner(ctx, 'SNEAK!', (this.stT - 0.9) / 0.7, '#06d6a0');
      }
    },
  });
})();
