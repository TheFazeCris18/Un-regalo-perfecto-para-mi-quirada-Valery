/* Efectos especiales de las escenas (Entrega 12).
 * Corazón cohete, mariposa con brillo, lluvia de meteoritos, y accesos a la rosa 3D y a Jax 3D.
 * Los textos se editan en content.js (día 2, propiedad "effects"). */
(function () {
  "use strict";
  const FX = {};
  window.ValeryFX = FX;

  let canvas = null, ctx = null, W = 0, H = 0, DPR = 1, raf = 0, last = 0;
  const actors = new Set();
  const phraseEls = new Set();
  const timers = new Set();
  let busy = false;
  let scene3dPromise = null;

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };

  /* ---------- sonido muy sencillo (Web Audio) ---------- */
  let audioCtx = null;
  function tone(freq, start, dur, type, vol, freqEnd) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = audioCtx.currentTime + start;
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, t0);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    } catch (e) { /* sin audio: no pasa nada */ }
  }
  function boom() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const len = audioCtx.sampleRate * 0.5, buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = audioCtx.createBufferSource(), f = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
      src.buffer = buf; f.type = "lowpass"; f.frequency.value = 900; g.gain.value = 0.22;
      src.connect(f); f.connect(g); g.connect(audioCtx.destination); src.start();
    } catch (e) { /* ignorar */ }
  }
  function chime() { [660, 880, 1175, 1568].forEach((f, i) => tone(f, i * 0.14, 0.9, "sine", 0.05)); }

  /* ---------- lienzo compartido ---------- */
  function ensureCanvas() {
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "fx-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
      ctx = canvas.getContext("2d");
      window.addEventListener("resize", resize);
    }
    resize();
  }
  function resize() {
    if (!canvas) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    ctx.clearRect(0, 0, W, H);
    actors.forEach((a) => {
      if (a.update(dt) === false) { actors.delete(a); return; }
      a.draw(ctx);
    });
    if (actors.size) raf = requestAnimationFrame(loop);
    else { raf = 0; ctx.clearRect(0, 0, W, H); busy = false; }
  }
  function addActor(actor) {
    ensureCanvas();
    actors.add(actor);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  function originOf(el) {
    if (el && el.getBoundingClientRect) {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { x: window.innerWidth / 2, y: window.innerHeight * 0.8 };
  }

  /* ---------- frases HTML que se desvanecen ---------- */
  function showPhrase(text, opts) {
    const o = Object.assign({ hold: 4200, fade: 3200, cls: "" }, opts || {});
    const el = document.createElement("div");
    el.className = "fx-phrase " + o.cls;
    el.textContent = text;
    document.body.appendChild(el);
    phraseEls.add(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
    later(() => {
      el.style.transition = `opacity ${o.fade}ms ease, transform ${o.fade}ms ease`;
      el.classList.remove("is-in"); el.classList.add("is-out");
    }, o.hold);
    later(() => { el.remove(); phraseEls.delete(el); }, o.hold + o.fade + 300);
  }

  /* ---------- dibujo ---------- */
  function drawHeart(c, x, y, s, color, rot) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot);
    c.beginPath();
    c.moveTo(0, s * 0.35);
    c.bezierCurveTo(-s * 1.1, -s * 0.3, -s * 0.55, -s * 1.0, 0, -s * 0.45);
    c.bezierCurveTo(s * 0.55, -s * 1.0, s * 1.1, -s * 0.3, 0, s * 0.35);
    c.closePath(); c.fillStyle = color; c.fill(); c.restore();
  }
  function drawStar(c, x, y, r, color) {
    c.save(); c.translate(x, y); c.fillStyle = color; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.28 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fill(); c.restore();
  }
  function drawButterfly(c, x, y, ang, flap, size, alpha) {
    c.save(); c.translate(x, y); c.rotate(ang + Math.PI / 2); c.globalAlpha = alpha;
    const fl = 0.22 + 0.78 * Math.abs(Math.cos(flap));
    c.shadowColor = "#ff9be0"; c.shadowBlur = 22;
    for (const side of [1, -1]) {
      c.save(); c.scale(side * fl, 1);
      const g = c.createRadialGradient(size * 0.3, -size * 0.4, 2, size * 0.3, -size * 0.4, size * 1.4);
      g.addColorStop(0, "#ffe0f6"); g.addColorStop(0.45, "#ff7ac8"); g.addColorStop(1, "#7a5cff");
      c.fillStyle = g; c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(0, -2);
      c.bezierCurveTo(size * 0.2, -size * 1.35, size * 1.3, -size * 1.2, size * 1.08, -size * 0.15);
      c.bezierCurveTo(size * 0.9, size * 0.2, size * 0.3, size * 0.1, 0, 0); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(size * 0.5, size * 0.1, size * 1.0, size * 0.35, size * 0.8, size * 0.85);
      c.bezierCurveTo(size * 0.55, size * 1.2, size * 0.15, size * 0.8, 0, size * 0.1); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,.55)";
      c.beginPath(); c.arc(size * 0.62, -size * 0.5, size * 0.12, 0, 7); c.fill();
      c.restore();
    }
    c.shadowBlur = 0;
    c.fillStyle = "#3a2147"; c.beginPath(); c.ellipse(0, 0, 2.6, size * 0.55, 0, 0, 7); c.fill();
    c.strokeStyle = "#3a2147"; c.lineWidth = 1.2; c.beginPath();
    c.moveTo(0, -size * 0.5); c.quadraticCurveTo(-size * 0.25, -size * 0.95, -size * 0.4, -size * 0.9);
    c.moveTo(0, -size * 0.5); c.quadraticCurveTo(size * 0.25, -size * 0.95, size * 0.4, -size * 0.9); c.stroke();
    c.restore();
  }

  /* =========================================================
   * 1) CORAZÓN COHETE
   * ========================================================= */
  FX.heart = function (fx, originEl) {
    if (busy) return; busy = true;
    const phrase = (fx && fx.heartPhrase) || "Eres la razón de muchas de mis sonrisas, Valery.";
    const o = originOf(originEl);
    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.4 };
    const parts = [];
    let t = 0, phase = "fly", ring = 0;
    const dur = 1.7;
    const colors = ["#ff4d7d", "#ff8fb3", "#ffd166", "#ff6b6b", "#fff1c9", "#ff9ee0"];
    tone(180, 0, dur, "sawtooth", 0.035, 900);
    const a = {
      x: o.x, y: o.y, size: 12,
      update(dt) {
        t += dt;
        if (phase === "fly") {
          const k = clamp(t / dur, 0, 1), e = k * k * (1.4 - 0.4 * k);
          this.x = o.x + (target.x - o.x) * e + Math.sin(k * 11) * 16 * (1 - k);
          this.y = o.y + (target.y - o.y) * e;
          this.size = 12 + 14 * k;
          for (let i = 0; i < 3; i++) {
            parts.push({ x: this.x + rand(-5, 5), y: this.y + this.size * 0.4, vx: rand(-25, 25), vy: rand(30, 110),
              life: 0, max: rand(0.45, 0.9), size: rand(1.6, 4.2), color: colors[(Math.random() * 4) | 0], kind: "dot", g: 0 });
          }
          if (k >= 1) {
            phase = "boom"; t = 0; boom();
            for (let i = 0; i < 170; i++) {
              const ang = Math.random() * Math.PI * 2, sp = rand(60, 360);
              parts.push({ x: target.x, y: target.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: rand(1.1, 2),
                size: rand(1.6, 4), color: colors[(Math.random() * colors.length) | 0], kind: i % 6 === 0 ? "heart" : (i % 9 === 0 ? "star" : "dot"), g: 130 });
            }
            showPhrase(phrase, { hold: 3600, fade: 3400 });
            later(() => tone(784, 0, 0.8, "sine", 0.04), 250);
          }
        } else {
          ring += dt;
          if (t > 4.2 && !parts.length) return false;
        }
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.life += dt;
          if (p.life >= p.max) { parts.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt;
          const drag = Math.pow(0.35, dt); p.vx *= drag; if (p.g) p.vy *= drag;
        }
        if (phase === "boom" && t > 4.2 && !parts.length) return false;
        return true;
      },
      draw(c) {
        c.globalCompositeOperation = "lighter";
        parts.forEach((p) => {
          const al = 1 - p.life / p.max; c.globalAlpha = al * al + 0.05;
          if (p.kind === "heart") drawHeart(c, p.x, p.y, p.size * 2.2, p.color);
          else if (p.kind === "star") drawStar(c, p.x, p.y, p.size * 2.6, p.color);
          else { c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.fill(); }
        });
        c.globalAlpha = 1;
        if (phase === "boom" && ring < 0.7) {
          c.globalAlpha = 1 - ring / 0.7; c.strokeStyle = "#ffd6e8"; c.lineWidth = 3;
          c.beginPath(); c.arc(target.x, target.y, ring * 380, 0, 7); c.stroke(); c.globalAlpha = 1;
        }
        c.globalCompositeOperation = "source-over";
        if (phase === "fly") {
          c.shadowColor = "#ff4d7d"; c.shadowBlur = 24;
          drawHeart(c, this.x, this.y, this.size, "#ff3d71", Math.sin(t * 14) * 0.12);
          c.shadowBlur = 0;
          drawHeart(c, this.x - this.size * 0.25, this.y - this.size * 0.3, this.size * 0.3, "rgba(255,255,255,.55)");
        }
      }
    };
    addActor(a);
  };

  /* =========================================================
   * 2) MARIPOSA QUE VUELA Y ESCRIBE CON BRILLO
   * ========================================================= */
  function sampleText(text) {
    const off = document.createElement("canvas"); off.width = W; off.height = H;
    const oc = off.getContext("2d");
    const maxW = Math.min(W * 0.84, 680);
    const size = clamp(W * 0.056, 24, 44);
    oc.font = `italic 600 ${size}px "Cormorant Garamond", Georgia, serif`;
    const words = text.split(/\s+/), lines = []; let line = "";
    words.forEach((w) => { const test = line ? line + " " + w : w; if (oc.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; });
    if (line) lines.push(line);
    const lh = size * 1.32, cy = H * 0.54 - ((lines.length - 1) * lh) / 2;
    oc.fillStyle = "#fff"; oc.textAlign = "center"; oc.textBaseline = "middle";
    lines.forEach((l, i) => oc.fillText(l, W / 2, cy + i * lh));
    const data = oc.getImageData(0, 0, W, H).data;
    let step = 3, pts = [];
    for (;;) {
      pts = [];
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 140) pts.push([x, y]);
      if (pts.length <= 2600 || step > 9) break;
      step++;
    }
    return { pts, top: cy - lh / 2 };
  }

  FX.butterfly = function (fx, originEl) {
    if (busy) return; busy = true;
    const phrase = (fx && fx.butterflyPhrase) || "Contigo, hasta los días más simples vuelan bonito.";
    const o = originOf(originEl);
    const Wd = window.innerWidth, Hd = window.innerHeight;
    const J = () => rand(-0.04, 0.04);
    const way = [
      { x: o.x, y: o.y }, { x: Wd * (0.2 + J()), y: Hd * 0.3 }, { x: Wd * (0.82 + J()), y: Hd * 0.16 },
      { x: Wd * (0.86 + J()), y: Hd * 0.68 }, { x: Wd * (0.14 + J()), y: Hd * 0.74 }, { x: Wd * (0.5 + J()), y: Hd * 0.1 },
      { x: Wd * (0.9 + J()), y: Hd * 0.42 }, { x: Wd * 0.5, y: Hd * 0.3 }
    ];
    const N = way.length - 1;
    const pt = (s) => {
      const i = clamp(Math.floor(s), 0, N - 1), u = s - i;
      const p0 = way[Math.max(0, i - 1)], p1 = way[i], p2 = way[i + 1], p3 = way[Math.min(N, i + 2)];
      const f = (a, b, c2, d) => 0.5 * ((2 * b) + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u);
      return { x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) };
    };
    const sparks = [], glyphs = [];
    const dur = 10;
    let t = 0, phase = "fly", wt = 0, x = o.x, y = o.y, ang = -Math.PI / 2, flap = 0, alpha = 1, textPts = null, emitAcc = 0, glyphT = 0;
    const tint = ["#ffd1f0", "#ff9be0", "#ffe59a", "#ffffff", "#c9b8ff"];
    const emit = (n, px, py, spread) => {
      for (let i = 0; i < n; i++) sparks.push({ x: px + rand(-spread, spread), y: py + rand(-spread, spread), vx: rand(-22, 22), vy: rand(-10, 34),
        life: 0, max: rand(0.9, 1.7), size: rand(1, 3), color: tint[(Math.random() * tint.length) | 0], star: Math.random() < 0.22 });
    };
    const a = {
      update(dt) {
        t += dt; flap += dt * (phase === "leave" ? 16 : 19);
        if (phase === "fly") {
          const k = clamp(t / dur, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          const s = 0.001 + e * (N - 0.001);
          const p = pt(s), q = pt(Math.min(N, s + 0.03));
          const wob = Math.sin(t * 5) * 7;
          const nx = p.x + wob, ny = p.y + Math.cos(t * 6) * 5;
          if (q.x !== p.x || q.y !== p.y) {
            let d = Math.atan2(q.y - p.y, q.x - p.x) - ang;
            while (d > Math.PI) d -= Math.PI * 2;
            while (d < -Math.PI) d += Math.PI * 2;
            ang += d * Math.min(1, dt * 6);
          }
          x = nx; y = ny;
          emitAcc += dt * 70; const n = emitAcc | 0; emitAcc -= n; emit(n, x, y, 9);
          if (Math.abs(Math.cos(flap)) < 0.12) emit(3, x, y, 14);
          if (k >= 1) {
            phase = "write"; wt = 0;
            const r = sampleText(phrase); textPts = r.pts; glyphT = 0;
            for (let i = textPts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const tmp = textPts[i]; textPts[i] = textPts[j]; textPts[j] = tmp; }
            textPts.forEach((tp, i) => glyphs.push({ x: x + rand(-8, 8), y: y + rand(-8, 8), tx: tp[0], ty: tp[1], delay: (i / textPts.length) * 2.2 + rand(0, 0.25),
              size: rand(0.9, 1.9), ph: rand(0, 6.28), color: tint[(Math.random() * tint.length) | 0], on: false, settle: 0 }));
            chime();
          }
        } else if (phase === "write") {
          wt += dt;
          x += (Wd / 2 + Math.sin(wt * 2.4) * 70 - x) * Math.min(1, dt * 3);
          y += (Hd * 0.27 + Math.cos(wt * 3.1) * 14 - y) * Math.min(1, dt * 3);
          ang += (-Math.PI / 2 - ang) * Math.min(1, dt * 3);
          emitAcc += dt * 40; const n = emitAcc | 0; emitAcc -= n; emit(n, x, y, 10);
          if (wt > 2.6) { phase = "leave"; wt = 0; }
        } else if (phase === "leave") {
          wt += dt; x += 150 * dt; y -= 210 * dt; ang = -Math.PI / 3; alpha = clamp(1 - wt / 1.6, 0, 1);
          emitAcc += dt * 30; const n = emitAcc | 0; emitAcc -= n; emit(n, x, y, 8);
          if (wt > 1.6) phase = "done";
        }
        for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.life += dt; if (p.life >= p.max) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; }
        if (glyphs.length) {
          glyphT += dt;
          const holdStart = 2.4 + 3.2, fadeDur = 2.6;
          for (let i = 0; i < glyphs.length; i++) {
            const g = glyphs[i];
            if (!g.on && glyphT >= g.delay) g.on = true;
            if (g.on) {
              const k = Math.min(1, dt * (glyphT < holdStart ? 5.5 : 0.6));
              if (glyphT < holdStart) { g.x += (g.tx - g.x) * k; g.y += (g.ty - g.y) * k; }
              else { g.y -= 10 * dt; g.x += Math.sin(glyphT * 2 + g.ph) * 6 * dt; }
            }
          }
          if (glyphT > holdStart + fadeDur) glyphs.length = 0;
          this.fade = glyphT > holdStart ? clamp(1 - (glyphT - holdStart) / fadeDur, 0, 1) : 1;
        }
        if (phase === "done" && !sparks.length && !glyphs.length) return false;
        return true;
      },
      fade: 1,
      draw(c) {
        c.globalCompositeOperation = "lighter";
        sparks.forEach((p) => {
          const al = 1 - p.life / p.max; c.globalAlpha = al;
          if (p.star) drawStar(c, p.x, p.y, p.size * 2.4, p.color);
          else { c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.fill(); }
        });
        glyphs.forEach((g) => {
          if (!g.on) return;
          const tw = 0.62 + 0.38 * Math.sin(glyphT * 6 + g.ph);
          c.globalAlpha = clamp(tw * this.fade, 0, 1);
          c.fillStyle = g.color; c.beginPath(); c.arc(g.x, g.y, g.size, 0, 7); c.fill();
        });
        c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
        if (phase !== "done") drawButterfly(c, x, y, ang, flap, 26, alpha);
      }
    };
    addActor(a);
  };

  /* =========================================================
   * 3) LLUVIA DE METEORITOS (de arriba-derecha a abajo-izquierda)
   * ========================================================= */
  FX.meteors = function (fx) {
    if (busy) return; busy = true;
    const message = (fx && fx.meteorMessage) || "Que todos tus sueños se cumplan.\nPásala muy bien el día de hoy, éxitos en tu exposición, sé que lo harás muy bien.\nBeshitos y abrazos.";
    const meteors = [], stars = [];
    const total = 7;
    let t = 0, acc = 0, messaged = false;
    for (let i = 0; i < 38; i++) stars.push({ x: Math.random(), y: Math.random(), r: rand(0.5, 1.5), ph: rand(0, 6.28) });
    const spawn = () => {
      const Wd = window.innerWidth, Hd = window.innerHeight;
      const fromTop = Math.random() < 0.6;
      const x = fromTop ? rand(Wd * 0.3, Wd * 1.05) : Wd + 30;
      const y = fromTop ? -30 : rand(-30, Hd * 0.5);
      const dir = { x: -1 + rand(-0.12, 0.12), y: 0.82 + rand(-0.1, 0.1) };
      const m = Math.hypot(dir.x, dir.y); dir.x /= m; dir.y /= m;
      const far = Math.random();
      meteors.push({ x, y, dx: dir.x, dy: dir.y, sp: rand(330, 640) * (0.7 + far * 0.5), len: rand(50, 150), lw: rand(0.8, 2) * (0.6 + far * 0.6),
        al: rand(0.35, 0.9), hue: Math.random() < 0.7 ? "255,255,255" : (Math.random() < 0.5 ? "190,215,255" : "255,226,170") });
    };
    tone(1400, 0, 1.2, "sine", 0.012, 300);
    const a = {
      update(dt) {
        t += dt;
        if (t < total) {
          const rate = 3 + 10 * Math.sin((Math.PI * t) / total);
          acc += dt * rate; while (acc >= 1) { acc -= 1; spawn(); }
        }
        const Wd = window.innerWidth, Hd = window.innerHeight;
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i]; m.x += m.dx * m.sp * dt; m.y += m.dy * m.sp * dt;
          if (m.x < -200 || m.y > Hd + 200) meteors.splice(i, 1);
        }
        if (t >= total && !messaged) {
          messaged = true; chime();
          showPhrase(message, { hold: 9500, fade: 3200, cls: "fx-message" });
        }
        return !(t >= total && !meteors.length);
      },
      draw(c) {
        const k = clamp(Math.min(t / 0.8, (total + 1 - t) / 1.2), 0, 1);
        c.globalCompositeOperation = "lighter";
        stars.forEach((s) => { c.globalAlpha = k * (0.25 + 0.2 * Math.sin(t * 2 + s.ph)); c.fillStyle = "#fff"; c.beginPath(); c.arc(s.x * W, s.y * H * 0.8, s.r, 0, 7); c.fill(); });
        meteors.forEach((m) => {
          const tx = m.x - m.dx * m.len, ty = m.y - m.dy * m.len;
          const g = c.createLinearGradient(m.x, m.y, tx, ty);
          g.addColorStop(0, `rgba(${m.hue},${m.al})`); g.addColorStop(1, `rgba(${m.hue},0)`);
          c.globalAlpha = 1; c.strokeStyle = g; c.lineWidth = m.lw; c.lineCap = "round";
          c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(tx, ty); c.stroke();
          c.fillStyle = `rgba(${m.hue},${m.al})`; c.beginPath(); c.arc(m.x, m.y, m.lw * 1.2, 0, 7); c.fill();
        });
        c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      }
    };
    addActor(a);
  };

  /* =========================================================
   * 4) ROSA 3D y 5) JAX 3D (módulo con Three.js, se carga al hacer clic)
   * ========================================================= */
  function load3d() {
    if (!scene3dPromise) scene3dPromise = import("./scene-3d.js");
    return scene3dPromise;
  }
  FX.rose = function (fx) {
    if (busy) return; busy = true;
    load3d().then((m) => m.showRose({ letter: fx && fx.roseLetter, onClose: () => { busy = false; } }))
      .catch((e) => { console.error(e); busy = false; });
  };
  FX.jax = function (fx) {
    if (busy) return; busy = true;
    load3d().then((m) => m.showJax({ lines: fx && fx.jaxSpeech, onClose: () => { busy = false; } }))
      .catch((e) => { console.error(e); busy = false; });
  };

  FX.stopAll = function () {
    actors.clear();
    timers.forEach((id) => clearTimeout(id)); timers.clear();
    phraseEls.forEach((el) => el.remove()); phraseEls.clear();
    if (canvas && ctx) ctx.clearRect(0, 0, W, H);
    if (scene3dPromise) scene3dPromise.then((m) => m.closeAll && m.closeAll()).catch(() => {});
    busy = false;
  };
})();
