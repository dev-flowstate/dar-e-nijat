/* =========================================================
   Audio: everything is synthesized with WebAudio (no files needed)
   ========================================================= */
(function () {
  const N = window.N;
  const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  function midi(n) {
    const m = /^([A-G][#b]?)(\d)$/.exec(n);
    return 12 * (+m[2] + 1) + NOTE[m[1]];
  }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // bass from chord roots: one root per bar (8 steps), pattern chars: r=root o=octave f=fifth .=rest
  function bassLine(roots, pat) {
    const out = [];
    roots.forEach((r) => {
      const m = midi(r);
      for (const ch of pat) out.push(ch === 'r' ? m : ch === 'o' ? m + 12 : ch === 'f' ? m + 7 : null);
    });
    return out;
  }
  const L = (arr) => arr.map((n) => (n === '.' ? null : midi(n)));

  const SONGS = {
    menu: {
      bpm: 126,
      lead: L(['C5', '.', 'E5', 'F5', 'G5', '.', 'Ab5', 'G5', 'F5', '.', 'E5', '.', 'Db5', '.', 'C5', '.', 'E5', '.', 'G5', 'Ab5', 'B5', '.', 'C6', '.', 'B5', 'Ab5', 'G5', '.', 'F5', 'E5', 'Db5', 'C5']),
      bass: bassLine(['C3', 'Db3', 'C3', 'G2'], 'r.f.r.f.'),
      drums: 'k.h.s.h.k.k.s.h.',
      wave: 'square',
    },
    fight: {
      bpm: 152,
      lead: L(['C5', '.', 'C5', 'Eb5', '.', 'C5', 'G5', '.', 'F5', 'Eb5', '.', 'D5', '.', 'Eb5', 'C5', '.', 'C5', '.', 'C5', 'Eb5', '.', 'G5', 'Bb5', '.', 'Ab5', 'G5', 'F5', 'Eb5', 'D5', '.', 'B4', '.']),
      bass: bassLine(['C2', 'Ab1', 'F1', 'G1'], 'roroorro'),
      drums: 'k.hsk.hsk.hsk.hs',
      wave: 'square',
    },
    sneak: {
      bpm: 112,
      lead: L(['E4', '.', 'G4', '.', 'A4', '.', 'Bb4', 'A4', '.', '.', 'G4', '.', 'E4', '.', '.', '.', 'E4', '.', 'G4', '.', 'A4', '.', 'C5', 'B4', '.', '.', 'A4', '.', 'G4', '.', 'Eb4', '.']),
      bass: bassLine(['E2', 'E2', 'A1', 'B1'], 'r...r.f.'),
      drums: 'h.h.k.h.h.h.k.hh',
      wave: 'triangle',
    },
    boss: {
      bpm: 164,
      lead: L(['G4', 'G4', 'Bb4', 'G4', 'C5', 'G4', 'Db5', 'C5', 'G4', 'G4', 'Bb4', 'G4', 'F5', 'Eb5', 'Db5', 'C5', 'Ab4', 'Ab4', 'C5', 'Ab4', 'Eb5', 'C5', 'F5', 'Eb5', 'Bb4', 'Bb4', 'D5', 'Bb4', 'F5', 'D5', 'G5', 'F5']),
      bass: bassLine(['C2', 'C2', 'Ab1', 'Bb1'], 'rrorrrof'),
      drums: 'k.dsk.dsk.dsk.ds',
      wave: 'sawtooth',
    },
    ending: {
      bpm: 138,
      lead: L(['G5', '.', 'E5', 'G5', 'A5', 'G5', 'E5', '.', 'D5', 'E5', 'G5', '.', 'E5', 'D5', 'C5', '.', 'G5', '.', 'E5', 'G5', 'A5', 'C6', 'A5', 'G5', 'E5', 'G5', 'D5', 'E5', 'C5', '.', 'C5', '.']),
      bass: bassLine(['C3', 'F2', 'G2', 'C3'], 'r.for.fo'),
      drums: 'k.dkd.s.k.dkd.sd',
      wave: 'square',
    },
  };

  const Sfx = (N.Sfx = {
    ctx: null, master: null, sfxGain: null, musicGain: null, noiseBuf: null,
    muted: false, current: null, step: 0, nextTime: 0,

    init() {
      try { this.muted = localStorage.getItem('darenijat-muted') === '1'; } catch (e) { /* ignore */ }
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = (this.ctx = new AC());
      this.master = c.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      this.master.connect(c.destination);
      this.sfxGain = c.createGain(); this.sfxGain.gain.value = 0.75; this.sfxGain.connect(this.master);
      this.musicGain = c.createGain(); this.musicGain.gain.value = 0.22; this.musicGain.connect(this.master);
      const len = c.sampleRate * 1;
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      setInterval(() => this.tick(), 25);
    },

    toggleMute() {
      this.muted = !this.muted;
      try { localStorage.setItem('darenijat-muted', this.muted ? '1' : '0'); } catch (e) { /* ignore */ }
      if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.8, this.ctx.currentTime, 0.02);
      return this.muted;
    },

    tone(freq, dur, o) {
      const c = this.ctx; if (!c) return;
      o = o || {};
      const t = o.at != null ? o.at : c.currentTime + (o.delay || 0);
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || 'square';
      osc.frequency.setValueAtTime(freq, t);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq * o.slide), t + dur);
      const vol = o.vol != null ? o.vol : 0.25;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + (o.attack || 0.005));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(o.dest || this.sfxGain);
      osc.start(t); osc.stop(t + dur + 0.03);
    },

    noise(dur, o) {
      const c = this.ctx; if (!c) return;
      o = o || {};
      const t = o.at != null ? o.at : c.currentTime + (o.delay || 0);
      const src = c.createBufferSource(); src.buffer = this.noiseBuf;
      const f = c.createBiquadFilter(); f.type = o.type || 'lowpass'; f.frequency.value = o.freq || 1200; f.Q.value = o.q || 1;
      const g = c.createGain();
      const vol = o.vol != null ? o.vol : 0.3;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(o.dest || this.sfxGain);
      src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
    },

    arp(notes, gap, o) { notes.forEach((n, i) => this.tone(n, (o && o.dur) || 0.14, Object.assign({}, o, { delay: i * gap }))); },

    play(name) {
      if (!this.ctx) return;
      switch (name) {
        case 'click': this.tone(660, 0.06, { vol: 0.12 }); this.tone(990, 0.07, { vol: 0.12, delay: 0.05 }); break;
        case 'punch': this.noise(0.12, { freq: 900, vol: 0.5 }); this.tone(150, 0.16, { type: 'sine', slide: 0.35, vol: 0.7 }); break;
        case 'whoosh': this.noise(0.16, { type: 'bandpass', freq: 1600, vol: 0.22, q: 0.7 }); break;
        case 'power': this.tone(180, 0.45, { type: 'sawtooth', slide: 4, vol: 0.25 }); this.noise(0.35, { freq: 600, vol: 0.6, delay: 0.12 }); this.tone(70, 0.4, { type: 'sine', slide: 0.4, vol: 0.8, delay: 0.12 }); break;
        case 'hurt': this.tone(320, 0.22, { slide: 0.5, vol: 0.2 }); this.noise(0.08, { freq: 2000, vol: 0.3 }); break;
        case 'block': this.tone(900, 0.08, { type: 'triangle', vol: 0.25 }); this.noise(0.05, { type: 'highpass', freq: 3000, vol: 0.2 }); break;
        case 'ko': this.tone(500, 0.9, { type: 'sawtooth', slide: 0.12, vol: 0.25 }); this.noise(0.6, { freq: 500, vol: 0.5 }); break;
        case 'pickup': this.arp([784, 988, 1319, 1568], 0.06, { type: 'square', vol: 0.13, dur: 0.12 }); break;
        case 'jewel': this.arp([1047, 1319, 1568, 2093, 2637], 0.05, { type: 'triangle', vol: 0.2, dur: 0.2 }); break;
        case 'alert': this.tone(880, 0.1, { vol: 0.2 }); this.tone(1175, 0.18, { vol: 0.2, delay: 0.1 }); break;
        case 'love': this.arp([523, 659, 784, 1047], 0.08, { type: 'triangle', vol: 0.25, dur: 0.25 }); break;
        case 'caught': this.arp([784, 740, 698, 659, 622], 0.09, { type: 'triangle', vol: 0.25, dur: 0.2 }); this.arp([523, 659, 784], 0.1, { type: 'sine', vol: 0.2, dur: 0.3, delay: 0.5 }); break;
        case 'hide': this.noise(0.25, { type: 'bandpass', freq: 800, vol: 0.2 }); this.tone(300, 0.15, { type: 'sine', slide: 0.6, vol: 0.15 }); break;
        case 'door': this.tone(200, 0.15, { type: 'square', vol: 0.15 }); this.tone(400, 0.25, { type: 'square', vol: 0.15, delay: 0.12 }); break;
        case 'jump': this.tone(260, 0.16, { slide: 2.2, vol: 0.12 }); break;
        case 'boing': this.tone(140, 0.4, { type: 'sine', slide: 3.5, vol: 0.5 }); this.tone(280, 0.3, { type: 'triangle', slide: 2, vol: 0.15, delay: 0.05 }); break;
        case 'bonk': this.noise(0.2, { freq: 700, vol: 0.7 }); this.tone(110, 0.3, { type: 'sine', slide: 0.5, vol: 0.9 }); this.tone(1400, 0.25, { type: 'triangle', slide: 0.7, vol: 0.12, delay: 0.03 }); break;
        case 'chappal': this.noise(0.09, { type: 'highpass', freq: 1800, vol: 0.5 }); this.tone(240, 0.08, { type: 'square', slide: 0.6, vol: 0.15 }); break;
        case 'throw': this.noise(0.2, { type: 'bandpass', freq: 1100, vol: 0.18 }); break;
        case 'stomp': this.tone(60, 0.5, { type: 'sine', slide: 0.5, vol: 0.9 }); this.noise(0.4, { freq: 300, vol: 0.6 }); break;
        case 'heal': this.arp([523, 784, 1047], 0.07, { type: 'sine', vol: 0.25, dur: 0.25 }); break;
        case 'tick': this.tone(1500, 0.04, { vol: 0.08 }); break;
        case 'twinkle': this.arp([2093, 2637, 3136, 4186], 0.07, { type: 'sine', vol: 0.15, dur: 0.3 }); break;
        case 'firework': this.noise(0.5, { freq: 1500, vol: 0.35, delay: 0.05 }); this.tone(1200, 0.25, { type: 'sine', slide: 0.3, vol: 0.06 }); break;
        case 'gasp': this.tone(600, 0.25, { type: 'triangle', slide: 1.6, vol: 0.2 }); break;
        case 'cry': this.tone(700, 0.5, { type: 'sawtooth', slide: 0.6, vol: 0.08 }); this.tone(650, 0.6, { type: 'sawtooth', slide: 0.55, vol: 0.08, delay: 0.45 }); break;
        case 'win':
          [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.52], [1047, 0.64]].forEach(([f, d]) => {
            this.tone(f, 0.22, { type: 'square', vol: 0.15, delay: d });
            this.tone(f / 2, 0.22, { type: 'triangle', vol: 0.2, delay: d });
          });
          this.tone(1319, 0.7, { type: 'square', vol: 0.13, delay: 0.8 });
          this.tone(659, 0.7, { type: 'triangle', vol: 0.2, delay: 0.8 });
          break;
        case 'lose':
          [[392, 0], [370, 0.3], [349, 0.6]].forEach(([f, d]) => this.tone(f, 0.3, { type: 'sawtooth', vol: 0.15, delay: d }));
          this.tone(330, 0.9, { type: 'sawtooth', slide: 0.85, vol: 0.15, delay: 0.9 });
          break;
      }
    },

    music(name) {
      if (this.current === name) return;
      this.current = name;
      this.step = 0;
      if (this.ctx) this.nextTime = this.ctx.currentTime + 0.08;
    },
    stopMusic() { this.current = null; },

    tick() {
      if (!this.ctx || !this.current) return;
      const song = SONGS[this.current];
      if (!song) return;
      const sd = 60 / song.bpm / 2;
      const now = this.ctx.currentTime;
      if (this.nextTime < now - 0.25) this.nextTime = now + 0.02;
      while (this.nextTime < now + 0.12) {
        this.schedule(song, this.step, this.nextTime, sd);
        this.nextTime += sd;
        this.step++;
      }
    },

    schedule(song, step, t, sd) {
      const dest = this.musicGain;
      const ln = song.lead[step % song.lead.length];
      if (ln != null) this.tone(hz(ln), sd * 0.9, { at: t, type: song.wave, vol: song.wave === 'sawtooth' ? 0.07 : 0.11, dest });
      const bn = song.bass[step % song.bass.length];
      if (bn != null) this.tone(hz(bn), sd * 0.95, { at: t, type: 'triangle', vol: 0.32, dest });
      const dr = song.drums[step % song.drums.length];
      if (dr === 'k') this.tone(150, 0.13, { at: t, type: 'sine', slide: 0.3, vol: 0.7, dest });
      else if (dr === 's') this.noise(0.1, { at: t, type: 'bandpass', freq: 1800, vol: 0.35, dest });
      else if (dr === 'h') this.noise(0.03, { at: t, type: 'highpass', freq: 7000, vol: 0.18, dest });
      else if (dr === 'd') { this.tone(110, 0.18, { at: t, type: 'sine', slide: 0.6, vol: 0.55, dest }); this.noise(0.06, { at: t, freq: 500, vol: 0.2, dest }); }
    },
  });
})();
