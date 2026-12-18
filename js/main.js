/* =========================================================
   Game manager: loop, scenes, transitions, DOM UI wiring
   ========================================================= */
(function () {
  const N = window.N, W = N.W, H = N.H;
  const $ = (s) => document.querySelector(s);

  const canvas = $('#game');
  const ctx = canvas.getContext('2d');
  const stage = $('#stage');
  let pxScale = 1;

  /* ---------- responsive 16:9 stage ---------- */
  function fit() {
    const vw = window.innerWidth, vh = window.innerHeight;
    let w = vw, h = (vw * 9) / 16;
    if (h > vh) { h = vh; w = (vh * 16) / 9; }
    stage.style.width = w + 'px';
    stage.style.height = h + 'px';
    stage.style.fontSize = (w / 960) * 16 + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    pxScale = Math.max(0.5, (w * dpr) / W);
    canvas.width = Math.round(W * pxScale);
    canvas.height = Math.round(H * pxScale);
    document.body.classList.toggle('portrait', vh > vw && N.isTouch);
  }
  N.isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 200));

  /* ---------- UI helpers ---------- */
  const UI = (N.UI = {
    show(id) { $('#' + id).classList.add('show'); },
    hide(id) { $('#' + id).classList.remove('show'); },
    hideAll() { document.querySelectorAll('.screen').forEach((s) => s.classList.remove('show')); },
    setTouch(cfg) {
      const t = $('#touch');
      if (!cfg || !N.isTouch) { t.classList.remove('show'); return; }
      t.classList.add('show');
      t.classList.toggle('full', cfg.dpad === 'full');
      ['a', 'b', 'c'].forEach((k) => {
        const b = $('#tk-' + k);
        if (cfg[k]) { b.style.display = ''; b.textContent = cfg[k]; } else b.style.display = 'none';
      });
    },
    levelIntro(n, data) {
      $('#intro-tag').textContent = 'LEVEL ' + n;
      $('#intro-title').innerHTML = data.title;
      $('#intro-mission').textContent = data.mission;
      $('#intro-story').textContent = data.story;
      $('#intro-controls').innerHTML = data.controls.map(([k, v]) => `<div><kbd>${k}</kbd><span>${v}</span></div>`).join('');
      $('#intro-go').textContent = data.go || "LET'S GO!";
      this.show('scr-intro');
    },
    result(o) {
      const p = $('#result-panel');
      p.className = 'panel ' + (o.kind || '');
      $('#res-tag').textContent = o.tag || '';
      $('#res-title').textContent = o.title || '';
      $('#res-msg').textContent = o.msg || '';
      $('#res-stats').innerHTML = (o.stats || []).map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
      const row = $('#res-btns');
      row.innerHTML = '';
      (o.buttons || []).forEach((b) => {
        const el = document.createElement('button');
        el.className = 'btn' + (b.ghost ? ' ghost' : '');
        el.textContent = b.label;
        el.addEventListener('click', () => { N.Sfx.play('click'); b.fn(); });
        row.appendChild(el);
      });
      this.show('scr-result');
      setTimeout(() => { const f = row.querySelector('button'); if (f) f.focus({ preventScroll: true }); }, 50);
    },
  });

  /* ---------- game / scene manager ---------- */
  const Game = (N.Game = {
    scenes: N.SCENES || (N.SCENES = {}),
    scene: null,
    name: '',
    paused: false,
    shakeT: 0, shakeMag: 0, stopT: 0, slowT: 0, slowK: 1, flashA: 0,
    busy: false,
    register(name, sc) { this.scenes[name] = sc; },
    go(name, params) {
      if (this.busy) return;
      this.busy = true;
      const wipe = $('#wipe');
      wipe.className = 'in';
      setTimeout(() => {
        this.switchTo(name, params);
        wipe.className = 'out';
        setTimeout(() => { wipe.className = ''; this.busy = false; }, 420);
      }, 380);
    },
    switchTo(name, params) {
      if (this.scene && this.scene.exit) this.scene.exit();
      N.FX.reset();
      N.Input.clear();
      UI.hideAll();
      this.name = name;
      this.scene = this.scenes[name];
      this.paused = false;
      this.shakeT = this.stopT = this.slowT = this.flashA = 0;
      document.body.dataset.scene = name;
      $('#btn-pause').style.display = this.scene.isLevel ? '' : 'none';
      UI.setTouch(this.scene.touch || null);
      this.scene.enter(params || {});
    },
    shake(m, t) { this.shakeMag = Math.max(this.shakeMag * (this.shakeT > 0 ? 1 : 0), m); this.shakeT = t || 0.25; },
    hitstop(t) { this.stopT = Math.max(this.stopT, t); },
    slowmo(t, k) { this.slowT = t; this.slowK = k; },
    flash(a) { this.flashA = a || 0.8; },
    pause() {
      if (!this.scene || !this.scene.isLevel || this.paused || !this.scene.canPause || !this.scene.canPause()) return;
      this.paused = true;
      UI.show('scr-pause');
    },
    resume() { this.paused = false; UI.hide('scr-pause'); N.Input.clear(); },
  });

  /* ---------- main loop ---------- */
  let last = performance.now();
  function frame(now) {
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    N.now += dt;
    const sc = Game.scene;
    if (sc) {
      if (N.Input.hit('pause')) { if (Game.paused) Game.resume(); else Game.pause(); }
      if (!Game.paused) {
        if (Game.stopT > 0) { Game.stopT -= dt; dt = 0; }
        if (Game.slowT > 0) { Game.slowT -= dt; dt *= Game.slowK; }
        sc.update(dt);
        N.FX.update(dt);
        if (Game.shakeT > 0) Game.shakeT -= dt;
        if (Game.flashA > 0) Game.flashA = Math.max(0, Game.flashA - dt * 3);
      }
      ctx.setTransform(pxScale, 0, 0, pxScale, 0, 0);
      ctx.save();
      if (Game.shakeT > 0) {
        const m = Game.shakeMag * Math.min(1, Game.shakeT * 4);
        ctx.translate(N.rand(-m, m), N.rand(-m, m));
      }
      sc.draw(ctx);
      N.FX.draw(ctx);
      ctx.restore();
      if (sc.drawHUD) sc.drawHUD(ctx);
      if (Game.flashA > 0) { ctx.fillStyle = `rgba(255,255,255,${Game.flashA})`; ctx.fillRect(0, 0, W, H); }
    }
    N.Input.endFrame();
    requestAnimationFrame(frame);
  }

  /* ---------- DOM actions ---------- */
  const Actions = {
    start() { N.Sfx.init(); N.Sfx.music('menu'); Game.go('story'); },
    'story-next'() { Game.scenes.story.next(); },
    'story-skip'() { Game.go('select'); },
    story() { Game.go('story'); },
    title() { Game.go('title'); },
    begin() { UI.hide('scr-intro'); if (Game.scene.begin) Game.scene.begin(); },
    pause() { Game.pause(); },
    resume() { Game.resume(); },
    restart() { Game.go(Game.name); },
    quit() { Game.go('select'); },
    sound() {
      N.Sfx.init();
      const m = N.Sfx.toggleMute();
      $('#btn-sound').textContent = m ? '🔇' : '🔊';
    },
    reset() {
      if (confirm('Reset all level progress and scores?')) { N.Store.reset(); Game.scenes.select.render(); }
    },
    playagain() { N.Store.reset(); N.Sfx.music('menu'); Game.go('title'); },
    map() { Game.go('select'); },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.disabled) return;
    N.Sfx.play('click');
    const a = Actions[b.dataset.act];
    if (a) a(b);
    b.blur();
  });

  /* ---------- touch controls → virtual keys ---------- */
  document.querySelectorAll('#touch [data-k]').forEach((b) => {
    const k = b.dataset.k;
    const on = (e) => { e.preventDefault(); N.Input.press(k); b.classList.add('on'); };
    const off = (e) => { e.preventDefault(); N.Input.release(k); b.classList.remove('on'); };
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointercancel', off);
    b.addEventListener('pointerleave', off);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  window.addEventListener('touchstart', () => { if (!N.isTouch) { N.isTouch = true; if (Game.scene) UI.setTouch(Game.scene.touch || null); } }, { passive: true });

  /* ---------- boot ---------- */
  function boot() {
    N.Store.load();
    N.loadFaces();
    try { if (localStorage.getItem('darenijat-muted') === '1') { N.Sfx.muted = true; $('#btn-sound').textContent = '🔇'; } } catch (e) { /* ignore */ }
    fit();
    const params = new URLSearchParams(location.search);
    const start = params.get('scene');
    if (params.has('unlock')) N.Store.d.done = [true, true, true];
    Game.switchTo(start && Game.scenes[start] ? start : 'title', start === 'victory' ? { level: +params.get('level') || 1, score: 1234, stats: [] } : {});
    requestAnimationFrame(frame);
    // dev helpers: ?scene=l1&go skips the intro panel, &bot mashes random keys (smoke testing)
    if (params.has('go') && Game.scene.begin) { UI.hide('scr-intro'); Game.scene.begin(); }
    if (params.has('bot')) {
      const keys = ['left', 'right', 'up', 'down', 'a', 'b', 'c'];
      setInterval(() => { keys.forEach((k) => N.Input.release(k)); N.Input.press(N.pick(keys)); if (Math.random() < 0.5) N.Input.press(N.pick(['a', 'c'])); }, 120);
    }
    if (window.__errs) setTimeout(() => { if (!document.title.startsWith('ERR')) document.title = 'OK ' + Game.name; }, 100);
    // Any first interaction unlocks audio
    const unlock = () => { N.Sfx.init(); if (!N.Sfx.current) N.Sfx.music(Game.scene && Game.scene.music ? Game.scene.music : 'menu'); };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  }
  const fontsReady = document.fonts && document.fonts.load ? Promise.race([
    Promise.all([document.fonts.load('40px Bangers'), document.fonts.load('800 20px "Baloo 2"')]),
    new Promise((r) => setTimeout(r, 1500)),
  ]) : Promise.resolve();
  fontsReady.then(boot, boot);
})();
