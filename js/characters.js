/* =========================================================
   CHARACTER SYSTEM — big-head chibi cartoon characters
   ---------------------------------------------------------
   Every character is drawn procedurally from the config below.
   To use REAL faces: put a cropped face photo in assets/characters/
   and list it in assets/characters/faces.js. The photo replaces the
   drawn head everywhere (all levels, menus, victory screens).
   Tweak colors/hair/outfits here to match the drama references.
   ========================================================= */
(function () {
  const N = window.N, PI = Math.PI, OUT = N.OUT;

  N.CHARS = {
    zaryab: {
      name: 'Zaryab', g: 'f', skin: '#f0c09a', hair: '#2b1810', style: 'long',
      top: '#e63946', trim: '#ffd166', bottom: '#fff1d6', dupatta: '#ffd166', lip: '#c2185b', lashes: true, phase: 0.3,
    },
    zamil: {
      name: 'Zamil', g: 'm', skin: '#d8a077', hair: '#151515', style: 'short',
      top: '#2a9d8f', trim: '#e9c46a', bottom: '#e9f5f2', stubble: true, brows: 4, phase: 1.1,
    },
    abubakr: {
      name: 'Abubakr', g: 'm', skin: '#e2ae84', hair: '#20150f', style: 'spiky',
      top: '#3a86ff', trim: '#ffbe0b', bottom: '#f1f1f1', stubble: true, phase: 2.2,
    },
    hamna: {
      name: 'Hamna', g: 'f', skin: '#f3c6a5', hair: '#3d2314', style: 'pony',
      top: '#ff4fa3', trim: '#ffe066', bottom: '#ffe3f1', dupatta: '#ffe066', lip: '#e5383b', blush: true, lashes: true, phase: 0.7,
    },
    bella: {
      name: 'Khushbakht (Bella)', g: 'f', skin: '#efbd95', hair: '#5a2e1a', hl: '#b5651d', style: 'wavy',
      top: '#7b2cbf', trim: '#ffd60a', bottom: '#e0aaff', dupatta: '#ffd60a', lip: '#d00000', lashes: true, earrings: true, phase: 1.7,
    },
    aman: {
      name: 'Aman Gujjar', g: 'm', skin: '#c98d5f', hair: '#0f0f0f', style: 'short',
      top: '#f8f9fa', trim: '#adb5bd', vest: '#1d1d1d', bottom: '#f8f9fa', mustache: true, bulky: 1.3, brows: 5, phase: 0.2,
    },
    shada: {
      name: 'Shada Gujri', g: 'f', skin: '#d49a6a', hair: '#6b6b6b', style: 'bun',
      top: '#9d0208', trim: '#ffba08', bottom: '#6a040f', dupatta: '#ffba08', headscarf: true, nosering: true, earrings: true,
      old: true, bulky: 1.18, lip: '#7f1d1d', phase: 2.6,
    },
    zulekha: {
      name: 'Zulekha', g: 'f', skin: '#e0a679', hair: '#1a1a1a', style: 'bun',
      top: '#2d6a4f', trim: '#95d5b2', bottom: '#d8f3dc', dupatta: '#95d5b2', headscarf: true, lip: '#a4133c', phase: 3.1,
    },
  };

  /* ---------- optional photo faces ---------- */
  N.Faces = {};
  N.loadFaces = function () {
    const m = window.FACE_FILES || {};
    Object.keys(m).forEach((id) => {
      if (!m[id]) return;
      const img = new Image();
      img.onload = () => { N.Faces[id] = img; };
      img.onerror = () => console.warn('[Dare-e-Nijat] Could not load face for', id, '->', m[id]);
      img.src = 'assets/characters/' + m[id];
    });
  };

  /* ---------- arm poses: [leftAngle, rightAngle, leftLen, rightLen] (0 = forward, PI/2 = down) ---------- */
  function armAngles(pose, t, o) {
    const w = Math.sin(t * 12);
    switch (pose) {
      case 'walk': case 'sneak2': return [PI / 2 + 0.25 + w * 0.45, PI / 2 - 0.25 - w * 0.45, 26, 26];
      case 'run': return [PI / 2 + 0.1 + w * 0.9, PI / 2 - 0.4 - w * 0.9, 26, 26];
      case 'punch': return [PI / 2 + 0.9, -0.08, 22, 46];
      case 'windup': return [-PI / 2 - 0.6, PI / 2 + 1.2, 26, 24];
      case 'power': return [PI / 2 + 0.8, -PI / 2 + 0.25, 24, 48];
      case 'block': return [-0.45, -0.85, 22, 22];
      case 'hurt': return [-PI / 2 - 0.7 + Math.sin(t * 30) * 0.2, -PI / 2 + 0.7 - Math.sin(t * 30) * 0.2, 26, 26];
      case 'victory': case 'cheer': return [-PI / 2 - 0.5 + Math.sin(t * 10) * 0.25, -PI / 2 + 0.5 - Math.sin(t * 10) * 0.25, 28, 28];
      case 'dance': { const d = Math.sin(t * 7) > 0; return d ? [-PI / 2 - 0.35, PI / 2 - 0.5, 30, 24] : [PI / 2 + 0.5, -PI / 2 + 0.35, 24, 30]; }
      case 'hold': return [PI / 2 + 0.35, 0.3, 26, 30];
      case 'holdUp': return [-PI / 2 - 0.45 + Math.sin(t * 9) * 0.15, -PI / 2 + 0.2, 28, 34];
      case 'swing': case 'throw': { const s = o.swing || 0; return [PI / 2 + 0.5, N.lerp(-PI / 2 - 0.7, 0.75, s), 24, 36]; }
      case 'hug': return [-0.1, 0.1, 36, 36];
      case 'sneak': return [PI / 2 + 1.5, -0.25, 20, 22];
      case 'cry': return [-1.13, -1.63, 36, 34];
      case 'faint': return [PI / 2 + 0.7, -PI / 2 - 0.15, 26, 36];
      case 'shrug': return [-PI / 2 - 1.2, -PI / 2 + 1.2, 26, 26];
      case 'ko': return [PI / 2 + 1.1, PI / 2 - 1.1, 26, 26];
      case 'jump': case 'fly': return [-PI * 0.8, -PI * 0.2, 26, 26];
      case 'point': return [PI / 2 + 0.35, -0.35, 26, 38];
      case 'cross': return [0.25, PI - 0.25, 16, 16];
      default: return [PI / 2 + 0.3 + Math.sin(t * 3) * 0.06, PI / 2 - 0.3 - Math.sin(t * 3) * 0.06, 26, 26];
    }
  }

  /* ---------- main draw ---------- */
  N.drawChar = function (ctx, id, x, y, o) {
    o = o || {};
    const c = N.CHARS[id];
    if (!c) return;
    const s = o.scale || 1, f = o.facing || 1;
    const t = (o.t != null ? o.t : N.now) + (c.phase || 0);
    const pose = o.pose || 'idle';
    const expr = o.expr || 'normal';
    const bulk = c.bulky || 1;
    o.pose = pose;
    ctx.save();
    ctx.translate(x, y);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if (!o.noShadow) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, (o.lift ? o.lift : 0) * 0 + 0, 30 * s * bulk * (pose === 'ko' ? 2.2 : 1) * (o.lift ? Math.max(0.4, 1 - o.lift / 300) : 1), 7 * s, 0, 0, PI * 2);
      ctx.fill();
    }
    if (o.lift) ctx.translate(0, -o.lift);
    ctx.scale(s * f * (o.sx || 1), s * (o.sy || 1));
    if (o.rot) { ctx.translate(0, -70); ctx.rotate(o.rot); ctx.translate(0, 70); }
    if (pose === 'ko') { ctx.translate(0, -30 * bulk); ctx.rotate(-PI / 2); }
    if (pose === 'faint') { ctx.translate(0, -6); ctx.rotate(-0.22); }

    const legH = 22, bodyH = 46 * Math.min(bulk, 1.12);
    const shY = -legH - bodyH;
    const R = 40 * (c.head || 1);
    let bob = 0;
    if (pose === 'idle' || pose === 'cross') bob = Math.sin(t * 4) * 2;
    else if (pose === 'cheer' || pose === 'victory' || pose === 'dance' || pose === 'holdUp') bob = -Math.abs(Math.sin(t * 7)) * 6;
    else if (pose === 'walk' || pose === 'run' || pose === 'sneak') bob = -Math.abs(Math.sin(t * 12)) * 3;

    drawLegs(ctx, c, pose, t, legH, bulk);
    ctx.translate(0, bob);
    const hcx = 0, hcy = shY - R + 10;
    if (c.dupatta) drawDupattaTail(ctx, c, shY, t, bulk, pose);
    drawHairBack(ctx, c, hcx, hcy, R, t);
    drawBody(ctx, c, shY, bodyH, legH, bulk, o);
    const A = armAngles(pose, t, o);
    const sL = [-17 * bulk, shY + 8], sR = [17 * bulk, shY + 8];
    const armsOver = pose === 'cry' || pose === 'faint';
    if (!armsOver) drawArm(ctx, c, sL, A[0], A[2], o, false);
    drawHead(ctx, c, id, hcx, hcy, R, expr, t, o);
    if (armsOver) drawArm(ctx, c, sL, A[0], A[2], o, false);
    drawArm(ctx, c, sR, A[1], A[3], o, true);
    if (o.tint) {
      // flash (e.g. hit) — draw a translucent circle over the character
      ctx.globalAlpha = o.tint;
      N.circle(ctx, 0, hcy + 30, 80, '#fff');
    }
    ctx.restore();
  };

  function drawLegs(ctx, c, pose, t, legH, bulk) {
    const walk = pose === 'walk' || pose === 'run' || pose === 'sneak';
    const sp = pose === 'run' ? 18 : 12;
    const ph = Math.sin(t * sp);
    for (const side of [-1, 1]) {
      let lx = side * 9 * bulk, ly = 0;
      if (walk) { lx += ph * side * (pose === 'run' ? 11 : 8); ly = -Math.max(0, ph * side) * 7; }
      if (pose === 'jump' || pose === 'fly') { ly = -8; lx = side * 7; }
      if (pose === 'dance') ly = -Math.max(0, Math.sin(t * 7) * side) * 12;
      if (pose === 'cheer' || pose === 'victory' || pose === 'holdUp') ly = 0;
      ctx.fillStyle = c.bottom; ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      N.rr(ctx, lx - 6.5, -legH + ly - 2, 13, legH, 4);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.shoe || (c.g === 'f' ? '#c9184a' : '#3d2b1f');
      ctx.beginPath(); ctx.ellipse(lx + 4, -4 + ly, 10, 5.5, 0, 0, PI * 2); ctx.fill(); ctx.stroke();
      if (c.g === 'f') { ctx.fillStyle = '#ffd60a'; ctx.fillRect(lx + 1, -7 + ly, 6, 2); }
    }
  }

  function drawDupattaTail(ctx, c, shY, t, bulk, pose) {
    const fl = Math.sin(t * 5) * 6 + (pose === 'run' || pose === 'walk' ? 10 : 0);
    ctx.beginPath();
    ctx.moveTo(-16 * bulk, shY + 2);
    ctx.quadraticCurveTo(-34 * bulk - fl, shY + 30, -30 * bulk - fl * 1.6, shY + 58);
    ctx.lineTo(-18 * bulk - fl, shY + 62);
    ctx.quadraticCurveTo(-20 * bulk, shY + 30, -6, shY + 4);
    ctx.closePath();
    ctx.fillStyle = c.dupatta; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
  }

  function drawBody(ctx, c, shY, bodyH, legH, bulk, o) {
    const tw = 21 * bulk, bw = 28 * bulk, by = -legH + 8;
    ctx.beginPath();
    ctx.moveTo(-tw, shY + 6);
    ctx.quadraticCurveTo(-tw, shY - 2, -tw + 9, shY - 2);
    ctx.lineTo(tw - 9, shY - 2);
    ctx.quadraticCurveTo(tw, shY - 2, tw, shY + 6);
    ctx.lineTo(bw, by);
    ctx.quadraticCurveTo(0, by + 6, -bw, by);
    ctx.closePath();
    ctx.fillStyle = c.top; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = c.trim; ctx.fillRect(-bw - 2, by - 8, bw * 2 + 4, 14);
    if (c.g === 'f') {
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      for (let i = -2; i <= 2; i++) N.circle(ctx, i * 9, by - 17, 2.2, 'rgba(255,255,255,.45)');
    }
    if (c.vest) {
      ctx.fillStyle = c.vest;
      ctx.beginPath(); ctx.moveTo(-tw - 2, shY - 3); ctx.lineTo(-5, shY - 3); ctx.lineTo(-6, by - 10); ctx.lineTo(-bw - 3, by - 10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(tw + 2, shY - 3); ctx.lineTo(5, shY - 3); ctx.lineTo(6, by - 10); ctx.lineTo(bw + 3, by - 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd60a';
      N.circle(ctx, -9, shY + 14, 2.2, '#ffd60a'); N.circle(ctx, -9, shY + 26, 2.2, '#ffd60a');
    }
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
    // neckline
    ctx.beginPath(); ctx.moveTo(-7, shY - 1); ctx.lineTo(0, shY + 10); ctx.lineTo(7, shY - 1);
    ctx.strokeStyle = c.g === 'm' && !c.vest ? c.trim : c.trim; ctx.lineWidth = 3; ctx.stroke();
    if (c.g === 'm' && !c.vest) { for (let i = 0; i < 3; i++) N.circle(ctx, 1, shY + 15 + i * 7, 1.8, c.trim); }
    // dupatta sash across chest
    if (c.dupatta) {
      ctx.beginPath();
      ctx.moveTo(-tw + 1, shY + 1); ctx.lineTo(-tw + 15, shY - 2);
      ctx.lineTo(bw - 1, by - 14); ctx.lineTo(bw - 6, by - 2);
      ctx.closePath();
      ctx.fillStyle = c.dupatta; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
    }
    if (o.jewelry) {
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, shY - 4, 15, 0.25 * PI, 0.75 * PI); ctx.stroke();
      for (let i = 0; i < 5; i++) { const a = 0.3 * PI + i * 0.1 * PI; N.circle(ctx, Math.cos(a) * 15, shY - 4 + Math.sin(a) * 15, 3, i % 2 ? '#e63946' : '#06d6a0', OUT, 1.2); }
      N.circle(ctx, 0, shY + 14, 5, '#e63946', '#ffd60a', 2);
    }
  }

  function drawArm(ctx, c, sh, ang, len, o, isRight) {
    const hx = sh[0] + Math.cos(ang) * len, hy = sh[1] + Math.sin(ang) * len;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(hx, hy);
    ctx.strokeStyle = OUT; ctx.lineWidth = 13; ctx.stroke();
    ctx.strokeStyle = c.top; ctx.lineWidth = 8; ctx.stroke();
    const fist = isRight && (o.pose === 'punch' || o.pose === 'power');
    if (o.jewelry) {
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2.5;
      const bx = sh[0] + Math.cos(ang) * (len - 7), by = sh[1] + Math.sin(ang) * (len - 7);
      ctx.beginPath(); ctx.ellipse(bx, by, 6, 3, ang + PI / 2, 0, PI * 2); ctx.stroke();
    }
    N.circle(ctx, hx, hy, fist ? 9.5 : 6.5, c.skin, OUT, 2.5);
    if (fist) { ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(hx + 2, hy - 5); ctx.lineTo(hx + 2, hy + 5); ctx.stroke(); }
    if (isRight && o.holding) N.drawItem(ctx, o.holding, hx, hy, ang, o);
    if (!isRight && o.holdingL) N.drawItem(ctx, o.holdingL, hx, hy, ang, o);
  }

  function drawHairBack(ctx, c, x, y, R, t) {
    ctx.lineWidth = 3; ctx.strokeStyle = OUT;
    if (c.headscarf) {
      if (c.style === 'bun') N.circle(ctx, x - R * 0.55, y - R * 0.82, 17, c.dupatta, OUT, 3);
      ctx.beginPath();
      ctx.moveTo(-R - 10, y);
      ctx.arc(x, y, R + 10, PI, 0);
      ctx.lineTo(R + 13, y + R + 14);
      ctx.quadraticCurveTo(0, y + R + 30, -R - 16, y + R + 18);
      ctx.closePath();
      ctx.fillStyle = c.dupatta; ctx.fill(); ctx.stroke();
      return;
    }
    ctx.fillStyle = c.hair;
    if (c.style === 'long' || c.style === 'wavy') {
      ctx.beginPath();
      ctx.moveTo(-R - 5, y);
      ctx.arc(x, y, R + 5, PI, 0);
      ctx.lineTo(R + 3, y + R + 26);
      if (c.style === 'wavy') {
        const n = 5, x0 = R + 3, x1 = -R - 7;
        for (let i = 0; i < n; i++) {
          const a = x0 + ((x1 - x0) * (i + 1)) / n, m = x0 + ((x1 - x0) * (i + 0.5)) / n;
          ctx.quadraticCurveTo(m, y + R + 42 + Math.sin(t * 3 + i) * 3, a, y + R + 26);
        }
      } else {
        ctx.quadraticCurveTo(0, y + R + 40, -R - 7, y + R + 28);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (c.hl) {
        ctx.strokeStyle = c.hl; ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-R + 4 + i * 8, y + 10); ctx.quadraticCurveTo(-R - 4 + i * 8, y + R, -R + 2 + i * 9, y + R + 20); ctx.stroke(); }
      }
    } else if (c.style === 'pony') {
      const sw = Math.sin(t * 5) * 6;
      ctx.beginPath();
      ctx.moveTo(-R * 0.55, y - R * 0.75);
      ctx.quadraticCurveTo(-R - 40, y - R * 0.5 + sw, -R - 20 + sw, y + R * 0.95);
      ctx.quadraticCurveTo(-R - 2, y + R * 0.2, -R * 0.8, y - R * 0.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      N.circle(ctx, -R * 0.78, y - R * 0.55, 6, c.trim || '#ff006e', OUT, 2);
    } else if (c.style === 'bun') {
      N.circle(ctx, x - R * 0.55, y - R * 0.85, 16, c.hair, OUT, 3);
    }
  }

  function drawHead(ctx, c, id, x, y, R, expr, t, o) {
    const img = N.Faces[id];
    if (img && !o.noPhoto) {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, R + 5, 0, PI * 2); ctx.clip();
      ctx.fillStyle = c.skin; ctx.fillRect(x - R - 6, y - R - 6, 2 * R + 12, 2 * R + 12);
      const sc = Math.max((2 * R + 10) / img.width, (2 * R + 10) / img.height);
      const iw = img.width * sc, ih = img.height * sc;
      ctx.drawImage(img, x - iw / 2, y - ih / 2, iw, ih);
      if (expr === 'hurt' || expr === 'angry') { ctx.fillStyle = 'rgba(255,40,40,.22)'; ctx.fillRect(x - R - 6, y - R - 6, 2 * R + 12, 2 * R + 12); }
      ctx.restore();
      N.circle(ctx, x, y, R + 5, null, OUT, 4);
    } else {
      // ear
      if (!c.headscarf) N.circle(ctx, x - R + 3, y + 6, 10, c.skin, OUT, 3);
      N.circle(ctx, x, y, R, c.skin, OUT, 3);
      drawFace(ctx, c, x, y, R, expr, t);
      drawHairFront(ctx, c, x, y, R);
      if (c.earrings || o.jewelry) jhumka(ctx, x - R + 6, y + 14, t);
      if (c.nosering) {
        ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(x + 17, y + 13, 6, 0, PI * 2); ctx.stroke();
        ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 12, y + 16); ctx.quadraticCurveTo(x - 4, y + 30, x - R + 8, y + 16); ctx.stroke();
      }
    }
    if (o.jewelry && c.g === 'f') {
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 3, y - R + 2); ctx.lineTo(x + 6, y - R * 0.5); ctx.stroke();
      N.circle(ctx, x + 6, y - R * 0.45, 5.5, '#e63946', '#ffd60a', 2.2);
    }
    if (o.shades) {
      const fx = x + 7;
      ctx.fillStyle = '#111';
      N.rr(ctx, fx - 25, y - 6, 21, 14, 5); ctx.fill();
      N.rr(ctx, fx + 3, y - 6, 21, 14, 5); ctx.fill();
      ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx - 5, y - 2); ctx.lineTo(fx + 4, y - 2); ctx.moveTo(fx - 25, y - 3); ctx.lineTo(x - R + 4, y - 6); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(fx - 21, y - 3); ctx.lineTo(fx - 15, y + 4); ctx.moveTo(fx + 7, y - 3); ctx.lineTo(fx + 13, y + 4); ctx.stroke();
    }
    if (o.hat === 'grad') {
      const hy = y - R + 4;
      ctx.fillStyle = '#111'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.5;
      N.rr(ctx, x - 20, hy - 6, 40, 14, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 40, hy - 6); ctx.lineTo(x, hy - 20); ctx.lineTo(x + 40, hy - 6); ctx.lineTo(x, hy + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      const sw = Math.sin(t * 6) * 4;
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x, hy - 7); ctx.lineTo(x + 30, hy - 4); ctx.lineTo(x + 31 + sw, hy + 16); ctx.stroke();
      N.circle(ctx, x + 31 + sw, hy + 18, 4, '#ffd60a');
    }
    overlays(ctx, x, y, R, expr, t);
  }

  function jhumka(ctx, x, y, t) {
    const sw = Math.sin(t * 4) * 0.2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw);
    N.circle(ctx, 0, 0, 3, '#ffd60a', OUT, 1.5);
    ctx.beginPath(); ctx.moveTo(-7, 13); ctx.quadraticCurveTo(0, -2, 7, 13); ctx.closePath();
    ctx.fillStyle = '#ffd60a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
    for (let i = -1; i <= 1; i++) N.circle(ctx, i * 4.5, 16, 2, '#fff', OUT, 1);
    ctx.restore();
  }

  function drawHairFront(ctx, c, x, y, R) {
    ctx.fillStyle = c.hair; ctx.strokeStyle = OUT; ctx.lineWidth = 3;
    if (c.style === 'spiky') {
      for (let i = 0; i < 7; i++) {
        const a = PI * 1.08 + (i * PI * 0.84) / 6;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a - 0.13) * (R - 2), y + Math.sin(a - 0.13) * (R - 2));
        ctx.lineTo(x + Math.cos(a) * (R + 17), y + Math.sin(a) * (R + 17));
        ctx.lineTo(x + Math.cos(a + 0.13) * (R - 2), y + Math.sin(a + 0.13) * (R - 2));
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    ctx.beginPath();
    if (c.style === 'short' || c.style === 'spiky') {
      ctx.arc(x, y, R + 2, PI * 1.02, PI * 1.98);
      ctx.quadraticCurveTo(x + R * 0.75, y - R * 0.6, x + R * 0.15, y - R * 0.64);
      ctx.quadraticCurveTo(x - R * 0.5, y - R * 0.55, x - R * 0.98, y - R * 0.02);
    } else if (c.style === 'long' || c.style === 'wavy') {
      ctx.arc(x, y, R + 4, PI * 0.98, PI * 2.02);
      ctx.quadraticCurveTo(x + R * 0.85, y - R * 0.15, x + R * 0.45, y - R * 0.5);
      ctx.quadraticCurveTo(x + R * 0.05, y - R * 0.28, x - R * 0.35, y - R * 0.42);
      ctx.quadraticCurveTo(x - R * 0.8, y - R * 0.1, x - R - 3, y + R * 0.55);
    } else {
      ctx.arc(x, y, R + 3, PI * 1.0, PI * 2.0);
      ctx.quadraticCurveTo(x + R * 0.85, y - R * 0.45, x + R * 0.12, y - R * 0.62);
      ctx.quadraticCurveTo(x - R * 0.6, y - R * 0.5, x - R - 3, y + R * 0.05);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (c.old) {
      ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - R * 0.2, y - R * 0.95); ctx.quadraticCurveTo(x + R * 0.3, y - R * 0.8, x + R * 0.6, y - R * 0.55); ctx.stroke();
    }
    if (c.headscarf) {
      ctx.beginPath();
      ctx.arc(x, y, R + 10, PI * 0.94, PI * 2.06);
      ctx.arc(x, y + 4, R - 4, PI * 2.0, PI * 1.0, true);
      ctx.closePath();
      ctx.fillStyle = c.dupatta; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = c.trim === c.dupatta ? '#fff' : c.trim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y + 4, R + 1, PI * 1.05, PI * 1.95); ctx.stroke();
    }
  }

  function drawFace(ctx, c, x, y, R, expr, t) {
    const fx = x + 7, ey = y + 2;
    const eL = fx - 13, eR = fx + 13;
    const blink = (t % 3.7) < 0.12;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // blush
    if (c.blush || expr === 'love' || expr === 'happy') {
      ctx.fillStyle = 'rgba(255,90,120,.35)';
      ctx.beginPath(); ctx.ellipse(fx - 22, y + 16, 7, 4, 0, 0, PI * 2); ctx.ellipse(fx + 22, y + 16, 7, 4, 0, 0, PI * 2); ctx.fill();
    }
    if (c.stubble) {
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, R - 1.5, 0.12 * PI, 0.88 * PI); ctx.closePath();
      ctx.fillStyle = 'rgba(40,20,10,.13)'; ctx.fill(); ctx.restore();
    }
    if (c.old) {
      ctx.strokeStyle = 'rgba(80,40,20,.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(eR + 10, ey - 2); ctx.lineTo(eR + 14, ey - 4); ctx.moveTo(eR + 10, ey + 2); ctx.lineTo(eR + 14, ey + 3); ctx.stroke();
    }
    const browW = c.brows || 3;
    ctx.strokeStyle = OUT; ctx.fillStyle = OUT; ctx.lineWidth = 2.5;

    function eyeWhite(ex, rx, ry) { ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); }
    function pupil(ex, r, dx, dy) { N.circle(ctx, ex + (dx || 1.5), ey + (dy || 0.5), r, '#1a1020'); N.circle(ctx, ex + (dx || 1.5) + r * 0.35, ey - r * 0.35, r * 0.35, '#fff'); }
    function brow(ex, tilt, lift) {
      ctx.lineWidth = browW; ctx.strokeStyle = c.hair === '#6b6b6b' ? '#4a4a4a' : OUT;
      ctx.beginPath(); ctx.moveTo(ex - 8, ey - 13 - (lift || 0) - tilt); ctx.lineTo(ex + 8, ey - 13 - (lift || 0) + tilt); ctx.stroke();
    }
    function lash(ex) { if (!c.lashes) return; ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.moveTo(ex + 6, ey - 7); ctx.lineTo(ex + 10, ey - 11); ctx.moveTo(ex + 3, ey - 9); ctx.lineTo(ex + 5, ey - 13); ctx.stroke(); }

    switch (expr) {
      case 'happy': case 'victory':
        ctx.lineWidth = 3; ctx.strokeStyle = OUT;
        ctx.beginPath(); ctx.arc(eL, ey + 3, 6, PI * 1.1, PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(eR, ey + 3, 6, PI * 1.1, PI * 1.9); ctx.stroke();
        brow(eL, 0, 4); brow(eR, 0, 4); lash(eL); lash(eR);
        break;
      case 'angry': case 'determined':
        eyeWhite(eL, 6.5, 7); eyeWhite(eR, 6.5, 7); pupil(eL, 3.5); pupil(eR, 3.5);
        brow(eL, -4, -1); brow(eR, 4, -1);
        break;
      case 'shock': case 'scared':
        eyeWhite(eL, 8.5, 10); eyeWhite(eR, 8.5, 10); pupil(eL, 2.5, 0, 0); pupil(eR, 2.5, 0, 0);
        brow(eL, 2, 7); brow(eR, -2, 7); lash(eL); lash(eR);
        break;
      case 'hurt':
        ctx.lineWidth = 3; ctx.strokeStyle = OUT;
        ctx.beginPath(); ctx.moveTo(eL - 6, ey - 5); ctx.lineTo(eL + 5, ey); ctx.lineTo(eL - 6, ey + 5);
        ctx.moveTo(eR + 6, ey - 5); ctx.lineTo(eR - 5, ey); ctx.lineTo(eR + 6, ey + 5); ctx.stroke();
        break;
      case 'dizzy':
        ctx.lineWidth = 2; ctx.strokeStyle = OUT;
        [eL, eR].forEach((ex) => { ctx.beginPath(); for (let a = 0; a < PI * 5; a += 0.3) ctx.lineTo(ex + Math.cos(a + t * 8) * a * 0.55, ey + Math.sin(a + t * 8) * a * 0.55); ctx.stroke(); });
        break;
      case 'love':
        N.heart(ctx, eL, ey + 1, 6.5, '#ff2e63', OUT); N.heart(ctx, eR, ey + 1, 6.5, '#ff2e63', OUT);
        brow(eL, 0, 5); brow(eR, 0, 5);
        break;
      case 'smug':
        eyeWhite(eL, 6.5, 6); eyeWhite(eR, 6.5, 6); pupil(eL, 3.2, 2, 1.5); pupil(eR, 3.2, 2, 1.5);
        ctx.fillStyle = c.skin; ctx.fillRect(eL - 8, ey - 8, 16, 7); ctx.fillRect(eR - 8, ey - 8, 16, 7);
        ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.moveTo(eL - 7, ey - 1); ctx.lineTo(eL + 7, ey - 1); ctx.moveTo(eR - 7, ey - 1); ctx.lineTo(eR + 7, ey - 1); ctx.stroke();
        brow(eL, 0, 0); brow(eR, -3, 3);
        break;
      case 'cry':
        ctx.lineWidth = 3; ctx.strokeStyle = OUT;
        ctx.beginPath(); ctx.arc(eL, ey - 2, 6, PI * 0.1, PI * 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(eR, ey - 2, 6, PI * 0.1, PI * 0.9); ctx.stroke();
        brow(eL, 3, 3); brow(eR, -3, 3);
        ctx.fillStyle = 'rgba(123,223,242,.85)';
        ctx.fillRect(eL - 3, ey + 4, 6, 22 + Math.sin(t * 20) * 3); ctx.fillRect(eR - 3, ey + 4, 6, 22 + Math.cos(t * 20) * 3);
        break;
      case 'sleep':
        ctx.lineWidth = 3; ctx.strokeStyle = OUT;
        ctx.beginPath(); ctx.moveTo(eL - 6, ey); ctx.lineTo(eL + 6, ey); ctx.moveTo(eR - 6, ey); ctx.lineTo(eR + 6, ey); ctx.stroke();
        break;
      default:
        if (blink) {
          ctx.lineWidth = 3; ctx.strokeStyle = OUT;
          ctx.beginPath(); ctx.moveTo(eL - 6, ey); ctx.lineTo(eL + 6, ey); ctx.moveTo(eR - 6, ey); ctx.lineTo(eR + 6, ey); ctx.stroke();
        } else {
          eyeWhite(eL, 6.5, 8); eyeWhite(eR, 6.5, 8); pupil(eL, 3.8); pupil(eR, 3.8);
        }
        brow(eL, 0, 1); brow(eR, 0, 1); lash(eL); lash(eR);
    }

    // nose
    ctx.strokeStyle = 'rgba(80,30,10,.6)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(fx + 4, y + 6); ctx.quadraticCurveTo(fx + 9, y + 12, fx + 3, y + 14); ctx.stroke();

    // mouth
    const mx = fx + 2, my = y + 23;
    ctx.lineWidth = 3; ctx.strokeStyle = OUT;
    switch (expr) {
      case 'happy': case 'victory': case 'love':
        ctx.beginPath(); ctx.arc(mx, my - 4, 10, 0.05 * PI, 0.95 * PI); ctx.closePath();
        ctx.fillStyle = '#7a1022'; ctx.fill(); ctx.stroke();
        ctx.save(); ctx.clip(); N.circle(ctx, mx, my + 8, 6, '#ff6b81'); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 9, my - 5, 18, 3); ctx.restore();
        break;
      case 'angry':
        N.rr(ctx, mx - 10, my - 5, 20, 9, 3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
        ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx - 10, my - 0.5); ctx.lineTo(mx + 10, my - 0.5);
        for (let i = -5; i <= 5; i += 5) { ctx.moveTo(mx + i, my - 5); ctx.lineTo(mx + i, my + 4); }
        ctx.stroke();
        break;
      case 'determined':
        ctx.beginPath(); ctx.moveTo(mx - 8, my); ctx.lineTo(mx + 9, my - 2); ctx.stroke();
        break;
      case 'shock': case 'scared':
        ctx.beginPath(); ctx.ellipse(mx, my, 6, 9, 0, 0, PI * 2); ctx.fillStyle = '#3a0a14'; ctx.fill(); ctx.stroke();
        break;
      case 'hurt': case 'dizzy':
        ctx.beginPath(); ctx.moveTo(mx - 10, my); for (let i = 0; i <= 4; i++) ctx.lineTo(mx - 10 + i * 5, my + (i % 2 ? -3 : 3)); ctx.stroke();
        break;
      case 'smug':
        ctx.beginPath(); ctx.moveTo(mx - 7, my); ctx.quadraticCurveTo(mx + 3, my + 4, mx + 10, my - 5); ctx.stroke();
        break;
      case 'cry':
        ctx.beginPath(); ctx.moveTo(mx - 9, my + 4); ctx.quadraticCurveTo(mx, my - 10, mx + 9, my + 4); ctx.closePath();
        ctx.fillStyle = '#3a0a14'; ctx.fill(); ctx.stroke();
        break;
      case 'sleep':
        N.circle(ctx, mx, my, 3.5, '#3a0a14', OUT, 2);
        break;
      default:
        ctx.beginPath(); ctx.arc(mx, my - 6, 8, 0.2 * PI, 0.8 * PI); ctx.stroke();
    }
    if (c.lip && (expr === 'normal' || expr === 'smug' || expr === 'determined')) {
      ctx.strokeStyle = c.lip; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(mx, my - 6, 8, 0.25 * PI, 0.75 * PI); ctx.stroke();
    }
    if (c.mustache) {
      ctx.fillStyle = '#111'; ctx.strokeStyle = OUT; ctx.lineWidth = 1.5;
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(mx, y + 15);
        ctx.quadraticCurveTo(mx + sd * 14, y + 11, mx + sd * 22, y + 18);
        ctx.quadraticCurveTo(mx + sd * 30, y + 16, mx + sd * 29, y + 6);
        ctx.quadraticCurveTo(mx + sd * 35, y + 22, mx + sd * 20, y + 23);
        ctx.quadraticCurveTo(mx + sd * 10, y + 22, mx, y + 20);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
  }

  function overlays(ctx, x, y, R, expr, t) {
    if (expr === 'dizzy') {
      for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.09; N.star(ctx, x + Math.cos(a) * R * 0.95, y - R - 8 + Math.sin(a) * 8, 9, 4, 5, '#ffd60a', OUT); }
    } else if (expr === 'love') {
      for (let i = 0; i < 3; i++) N.heart(ctx, x + (i - 1) * 26, y - R - 12 - ((t * 25 + i * 9) % 18), 7, '#ff2e63', OUT);
    } else if (expr === 'angry') {
      const vx = x + R * 0.62, vy = y - R * 0.62;
      ctx.strokeStyle = '#e63946'; ctx.lineWidth = 3.5;
      for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + PI / 4; ctx.beginPath(); ctx.arc(vx + Math.cos(a) * 7, vy + Math.sin(a) * 7, 5, a + PI * 0.6, a + PI * 1.4); ctx.stroke(); }
    } else if (expr === 'shock' || expr === 'scared') {
      const dx = x - R * 0.8, dy = y - R * 0.35 + ((t * 20) % 6);
      ctx.beginPath(); ctx.moveTo(dx, dy - 10); ctx.quadraticCurveTo(dx + 8, dy + 2, dx, dy + 6); ctx.quadraticCurveTo(dx - 8, dy + 2, dx, dy - 10);
      ctx.fillStyle = '#a9def9'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    }
  }

  /* ---------- held items ---------- */
  N.drawItem = function (ctx, item, x, y, ang, o) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    switch (item) {
      case 'degree':
        ctx.rotate(-0.5);
        N.rr(ctx, -7, -24, 14, 44, 5); ctx.fillStyle = '#fff8e1'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c1121f'; ctx.fillRect(-7, -4, 14, 6); ctx.strokeRect(-7, -4, 14, 6);
        N.circle(ctx, 9, 0, 6, '#ffd60a', OUT, 2);
        break;
      case 'belan':
        ctx.rotate(ang + PI / 2);
        N.rr(ctx, -3.5, -44, 7, 16, 3); ctx.fillStyle = '#7f4f24'; ctx.fill(); ctx.stroke();
        N.rr(ctx, -3.5, 26, 7, 16, 3); ctx.fill(); ctx.stroke();
        N.rr(ctx, -8, -30, 16, 58, 7); ctx.fillStyle = '#d4a373'; ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(-3, -24); ctx.lineTo(-3, 22); ctx.stroke();
        break;
      case 'purse':
        ctx.rotate(ang * 0.5);
        ctx.beginPath(); ctx.arc(0, 8, 10, PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-15, 8); ctx.lineTo(15, 8); ctx.lineTo(19, 32); ctx.lineTo(-19, 32); ctx.closePath();
        ctx.fillStyle = '#ff4d6d'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd60a'; ctx.fillRect(-4, 12, 8, 6); ctx.strokeRect(-4, 12, 8, 6);
        break;
      case 'key':
        N.drawKey(ctx, 6, 0, 0.8);
        break;
      case 'chappal':
        ctx.rotate(ang);
        N.drawChappal(ctx, 12, 0, 0, 0.9);
        break;
      case 'jewelbox':
        N.drawJewelBox(ctx, 10, -6, 0.8);
        break;
      case 'book':
        ctx.rotate(-0.2);
        N.rr(ctx, -4, -16, 24, 30, 3); ctx.fillStyle = '#3a86ff'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(16, -14, 3, 26);
        break;
    }
    ctx.restore();
  };

  N.drawKey = function (ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = N.OUT; ctx.lineWidth = 2.5;
    N.circle(ctx, -10, 0, 9, '#ffd60a', N.OUT, 2.5); N.circle(ctx, -10, 0, 3.5, '#b8860b');
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.rect(-2, -3, 22, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(12, 3, 4, 6); ctx.rect(17, 3, 3, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  N.drawChappal = function (ctx, x, y, rot, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, PI * 2);
    ctx.fillStyle = '#8b5a2b'; ctx.fill(); ctx.strokeStyle = N.OUT; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(2, -14, 10, -2);
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  };

  N.drawJewelBox = function (ctx, x, y, s, open) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = N.OUT; ctx.lineWidth = 3;
    if (open) {
      ctx.beginPath(); ctx.moveTo(-26, -10); ctx.lineTo(-22, -34); ctx.lineTo(22, -34); ctx.lineTo(26, -10); ctx.closePath();
      ctx.fillStyle = '#5a189a'; ctx.fill(); ctx.stroke();
      for (let i = 0; i < 6; i++) N.circle(ctx, -18 + i * 7.2, -12 - (i % 2) * 4, 4, ['#ffd60a', '#e63946', '#06d6a0', '#fff'][i % 4], N.OUT, 1.2);
    }
    N.rr(ctx, -26, -12, 52, 32, 5); ctx.fillStyle = '#3c096c'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd60a'; ctx.fillRect(-26, -2, 52, 5); ctx.strokeRect(-26, -2, 52, 5);
    N.circle(ctx, 0, 8, 5, '#e63946', '#ffd60a', 2.5);
    if (!open) { ctx.beginPath(); ctx.moveTo(-28, -12); ctx.quadraticCurveTo(0, -28, 28, -12); ctx.closePath(); ctx.fillStyle = '#5a189a'; ctx.fill(); ctx.stroke(); }
    ctx.restore();
  };

  /* ---------- jewelry icons (Level 3) ---------- */
  N.JEWELS = [
    { id: 'haar', name: 'HAAR' },
    { id: 'jhumka', name: 'JHUMKAY' },
    { id: 'kangan', name: 'KANGAN' },
    { id: 'tikka', name: 'MAANG TIKKA' },
    { id: 'nath', name: 'NATH' },
    { id: 'anguthi', name: 'ANGOOTHI' },
  ];
  N.drawJewel = function (ctx, type, x, y, s, grey) {
    const G = grey ? '#6c6c7a' : '#ffd60a', RED = grey ? '#4b4b57' : '#e63946', GRN = grey ? '#585866' : '#06d6a0', W2 = grey ? '#7c7c88' : '#fff';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = N.OUT; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    switch (type) {
      case 'haar':
        ctx.lineWidth = 5; ctx.strokeStyle = N.OUT; ctx.beginPath(); ctx.arc(0, -6, 15, 0.1 * PI, 0.9 * PI); ctx.stroke();
        ctx.lineWidth = 3; ctx.strokeStyle = G; ctx.stroke();
        for (let i = 0; i < 5; i++) { const a = 0.2 * PI + i * 0.15 * PI; N.circle(ctx, Math.cos(a) * 15, -6 + Math.sin(a) * 15, 3.2, i % 2 ? RED : GRN, N.OUT, 1.2); }
        ctx.beginPath(); ctx.moveTo(-6, 9); ctx.lineTo(6, 9); ctx.lineTo(0, 19); ctx.closePath(); ctx.fillStyle = RED; ctx.fill(); ctx.strokeStyle = G; ctx.lineWidth = 2; ctx.stroke();
        break;
      case 'jhumka':
        for (const sx of [-8, 8]) {
          N.circle(ctx, sx, -12, 3, G, N.OUT, 1.5);
          ctx.beginPath(); ctx.moveTo(sx - 7, 6); ctx.quadraticCurveTo(sx, -12, sx + 7, 6); ctx.closePath(); ctx.fillStyle = G; ctx.fill(); ctx.strokeStyle = N.OUT; ctx.stroke();
          for (let i = -1; i <= 1; i++) N.circle(ctx, sx + i * 4.5, 9, 2, W2, N.OUT, 1);
        }
        break;
      case 'kangan':
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.ellipse(0, -6 + i * 7, 14, 6, 0, 0, PI * 2);
          ctx.lineWidth = 6; ctx.strokeStyle = N.OUT; ctx.stroke();
          ctx.lineWidth = 3.5; ctx.strokeStyle = i === 1 ? RED : G; ctx.stroke();
        }
        break;
      case 'tikka':
        ctx.lineWidth = 2; ctx.strokeStyle = G; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -2); ctx.stroke();
        N.circle(ctx, 0, -18, 3, G, N.OUT, 1.2);
        N.circle(ctx, 0, 6, 9, G, N.OUT, 2); N.circle(ctx, 0, 6, 5, RED, N.OUT, 1.2);
        for (let i = -1; i <= 1; i++) N.circle(ctx, i * 5, 18, 2, W2, N.OUT, 1);
        break;
      case 'nath':
        ctx.lineWidth = 6; ctx.strokeStyle = N.OUT; ctx.beginPath(); ctx.arc(0, 0, 13, 0, PI * 2); ctx.stroke();
        ctx.lineWidth = 3.5; ctx.strokeStyle = G; ctx.stroke();
        N.circle(ctx, 0, 13, 4, RED, N.OUT, 1.5); N.circle(ctx, -9, 9, 2.4, W2, N.OUT, 1); N.circle(ctx, 9, 9, 2.4, W2, N.OUT, 1);
        break;
      case 'anguthi':
        ctx.lineWidth = 6; ctx.strokeStyle = N.OUT; ctx.beginPath(); ctx.ellipse(0, 6, 11, 9, 0, 0, PI * 2); ctx.stroke();
        ctx.lineWidth = 3.5; ctx.strokeStyle = G; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(9, -6); ctx.lineTo(0, 2); ctx.lineTo(-9, -6); ctx.closePath();
        ctx.fillStyle = grey ? '#59596a' : '#4cc9f0'; ctx.fill(); ctx.strokeStyle = N.OUT; ctx.lineWidth = 2; ctx.stroke();
        break;
    }
    ctx.restore();
  };

  /* ---------- round portrait for HUDs and cards ---------- */
  N.portrait = function (ctx, id, x, y, r, o) {
    o = o || {};
    const k = (r * 0.82) / 40;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2);
    ctx.fillStyle = o.bg || '#ffd60a'; ctx.fill();
    ctx.clip();
    N.halftone(ctx, 'rgba(0,0,0,.6)', 0.12, 7, 1.4);
    const c = N.CHARS[id];
    const bodyH = 46 * Math.min(c.bulky || 1, 1.12);
    N.drawChar(ctx, id, x - 4 * k, y + (22 + bodyH + 30) * k + r * 0.08, { scale: k, noShadow: true, expr: o.expr || 'normal', facing: o.facing || 1, t: o.t, jewelry: o.jewelry, shades: o.shades, hat: o.hat });
    ctx.restore();
    N.circle(ctx, x, y, r, null, N.OUT, 4);
    if (o.ring) N.circle(ctx, x, y, r + 3, null, o.ring, 3);
  };
})();
