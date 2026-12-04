/*
 * DÍA 4 · Una visita del circo  (versión base: solo animaciones, el contraste se afina después)
 *
 * Se añade a window.ValeryFX (creado por effects.js), igual que los efectos de los días 2 y 3:
 *   coreEffect  "circus"     → 🎪 carpa de circo que se levanta + desfile del elenco que elogia a Valery (final de Kinger)
 *   propEffects "balloons"   → 🎈 globos que suben y se revientan al tocarlos
 *               "masks"      → 🎭 telón que se abre y máscaras que se balancean
 *               "bell"       → 🔔 campana que repica con ondas de luz y notas
 *               "spotlight"  → 🌟 reflectores que convergen en una estrella
 *   guestEffect "gangle"     → conversación: saludo, 3 preguntas y reacción a cada respuesta
 *
 * Todos los textos se editan en content.js, día 4, propiedad "effects".
 * Este archivo no depende de Three.js: todo es lienzo 2D + DOM, así que funciona sin conexión.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const TAU = Math.PI * 2;
  const REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const easeInOut = (x) => { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeBack = (x) => { x = clamp(x, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

  const CONFETTI = ["#ff5d8f", "#ffd166", "#7ae7c7", "#8ecbff", "#c3a6ff", "#ff9f68", "#ffffff"];

  /* ---------------------------------------------------------------- sonido (Web Audio) */
  let ac = null;
  function audio() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
    } catch (e) { ac = null; }
    return ac;
  }
  function tone(freq, start, dur, type, vol, freqEnd) {
    const a = audio(); if (!a) return;
    try {
      const t0 = a.currentTime + start, osc = a.createOscillator(), g = a.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, t0);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(a.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    } catch (e) { /* sin audio */ }
  }
  function noise(dur, vol, hp) {
    const a = audio(); if (!a) return;
    try {
      const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; f.type = "highpass"; f.frequency.value = hp || 800; g.gain.value = vol || 0.2;
      src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) { /* ignorar */ }
  }
  const popSound = () => { noise(0.14, 0.22, 900); tone(rand(500, 800), 0, 0.09, "square", 0.025, 160); };
  const cannonSound = () => { noise(0.35, 0.28, 300); tone(150, 0, 0.25, "sine", 0.1, 50); };
  const chime = (base) => [1, 1.26, 1.5, 2].forEach((m, i) => tone((base || 660) * m, i * 0.13, 0.9, "sine", 0.045));
  const bellSound = () => { [523, 1047, 1568, 2093].forEach((f, i) => tone(f, 0, 2.2 - i * 0.35, "sine", 0.07 / (i * 0.8 + 1))); };

  /* ---------------------------------------------------------------- dibujo básico */
  const rgbOf = (h) => parseInt(h.slice(1, 3), 16) + "," + parseInt(h.slice(3, 5), 16) + "," + parseInt(h.slice(5, 7), 16);
  function heartPath(c, s) {
    c.beginPath(); c.moveTo(0, s * 0.35);
    c.bezierCurveTo(-s * 1.1, -s * 0.3, -s * 0.55, -s * 1.0, 0, -s * 0.45);
    c.bezierCurveTo(s * 0.55, -s * 1.0, s * 1.1, -s * 0.3, 0, s * 0.35); c.closePath();
  }
  function starPath(c, r, points) {
    const n = points || 5; c.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r * 0.45 : r; i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath();
  }
  function glow(c, x, y, r, rgb, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function vgrad(c, H, stops) {
    const g = c.createLinearGradient(0, 0, 0, H);
    stops.forEach(([p, col]) => g.addColorStop(p, col)); return g;
  }
  function starField(n, maxY) {
    return Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random() * maxY, r: rand(0.6, 1.8), p: rand(0, TAU) }));
  }
  function drawStarField(c, S, list, t, a) {
    c.fillStyle = "#fff";
    list.forEach((s) => {
      c.globalAlpha = (a == null ? 1 : a) * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + s.p)));
      c.beginPath(); c.arc(s.x * S.W, s.y * S.H, s.r, 0, TAU); c.fill();
    });
    c.globalAlpha = 1;
  }
  function beam(c, x, y, ang, len, spread, rgb, a) {
    c.save(); c.globalCompositeOperation = "lighter";
    const g = c.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y);
    c.lineTo(x + Math.cos(ang - spread) * len, y + Math.sin(ang - spread) * len);
    c.lineTo(x + Math.cos(ang + spread) * len, y + Math.sin(ang + spread) * len);
    c.closePath(); c.fill(); c.restore();
  }
  function drawCurtain(c, S, x0, w, side, t) {
    if (w < 2) return;
    const step = 7;
    for (let x = 0; x < w; x += step) {
      const s = Math.sin((x / 70) + side * 1.7 + Math.sin(t * 0.6) * 0.2);
      c.fillStyle = `rgb(${Math.round(125 + 45 * s)},${Math.round(14 + 6 * s)},${Math.round(42 + 10 * s)})`;
      c.fillRect(x0 + x, 0, step + 1, S.H);
    }
    const g = c.createLinearGradient(0, 0, 0, S.H);
    g.addColorStop(0, "rgba(0,0,0,.35)"); g.addColorStop(0.25, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.4)");
    c.fillStyle = g; c.fillRect(x0, 0, w, S.H);
  }
  function drawValance(c, S) {
    const h = Math.max(46, S.H * 0.075);
    c.fillStyle = "#7d0f2b"; c.fillRect(0, 0, S.W, h);
    const n = Math.ceil(S.W / 54);
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * (S.W / n), r = S.W / n / 2;
      c.fillStyle = i % 2 ? "#a3163b" : "#8d1130"; c.beginPath(); c.arc(cx, h, r, 0, Math.PI); c.fill();
      c.fillStyle = "#f1c35f"; c.beginPath(); c.arc(cx, h + r - 3, 3.2, 0, TAU); c.fill();
    }
    c.fillStyle = "#f1c35f"; c.fillRect(0, h - 4, S.W, 4);
  }
  function drawMask(c, kind, s) {
    const comedy = kind === "comedy", col = comedy ? "#ffd166" : "#8ecbff", dark = "#2a1636";
    const g = c.createRadialGradient(-s * 0.2, -s * 0.3, s * 0.1, 0, 0, s * 1.1);
    g.addColorStop(0, "#fff7d6"); g.addColorStop(0.35, col); g.addColorStop(1, comedy ? "#c98a2c" : "#4f77c7");
    c.fillStyle = g; c.shadowColor = col; c.shadowBlur = 24;
    c.beginPath(); c.moveTo(-s * 0.8, -s * 0.55);
    c.bezierCurveTo(-s * 0.8, s * 0.7, -s * 0.3, s * 1.05, 0, s * 1.05);
    c.bezierCurveTo(s * 0.3, s * 1.05, s * 0.8, s * 0.7, s * 0.8, -s * 0.55);
    c.bezierCurveTo(s * 0.5, -s * 0.85, -s * 0.5, -s * 0.85, -s * 0.8, -s * 0.55); c.closePath(); c.fill();
    c.shadowBlur = 0; c.fillStyle = dark;
    [-1, 1].forEach((d) => { c.save(); c.translate(d * s * 0.36, -s * 0.18); c.rotate(d * (comedy ? -0.28 : 0.28)); c.beginPath(); c.ellipse(0, 0, s * 0.2, s * 0.115, 0, 0, TAU); c.fill(); c.restore(); });
    c.strokeStyle = dark; c.lineWidth = s * 0.07; c.lineCap = "round";
    if (comedy) { c.beginPath(); c.arc(0, s * 0.18, s * 0.46, Math.PI * 0.06, Math.PI * 0.94); c.closePath(); c.fillStyle = dark; c.fill(); }
    else { c.beginPath(); c.arc(0, s * 0.78, s * 0.38, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.ellipse(-s * 0.38, -s * 0.52, s * 0.18, s * 0.08, -0.5, 0, TAU); c.fill();
  }
  function drawBalloon(c, b, x, y, sway) {
    const rx = b.r * 0.84, ry = b.r;
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.4; c.beginPath();
    c.moveTo(x, y + ry + 5); c.quadraticCurveTo(x + sway * 0.8, y + ry + 38, x - sway * 0.4, y + ry + 78); c.stroke();
    c.fillStyle = b.col; c.beginPath(); c.moveTo(x, y + ry + 1); c.lineTo(x - 5, y + ry + 9); c.lineTo(x + 5, y + ry + 9); c.closePath(); c.fill();
    const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.4, ry * 0.05, x, y, ry * 1.1);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.18, b.col); g.addColorStop(1, b.dark);
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(x - rx * 0.42, y - ry * 0.42, rx * 0.16, ry * 0.26, -0.5, 0, TAU); c.fill();
  }
  function drawBell(c, s, clapper) {
    const g = c.createLinearGradient(-s * 0.5, 0, s * 0.5, 0);
    g.addColorStop(0, "#a8701e"); g.addColorStop(0.3, "#ffe08a"); g.addColorStop(0.55, "#f1b940"); g.addColorStop(1, "#8f5a14");
    c.shadowColor = "rgba(255,210,110,.7)"; c.shadowBlur = 28; c.fillStyle = g;
    c.beginPath(); c.moveTo(0, s * 0.1);
    c.bezierCurveTo(s * 0.28, s * 0.1, s * 0.2, s * 0.5, s * 0.34, s * 0.78);
    c.quadraticCurveTo(s * 0.4, s * 0.86, s * 0.52, s * 0.92); c.lineTo(-s * 0.52, s * 0.92);
    c.quadraticCurveTo(-s * 0.4, s * 0.86, -s * 0.34, s * 0.78);
    c.bezierCurveTo(-s * 0.2, s * 0.5, -s * 0.28, s * 0.1, 0, s * 0.1); c.closePath(); c.fill();
    c.shadowBlur = 0; c.fillStyle = "#7a4a10"; c.beginPath(); c.ellipse(0, s * 0.92, s * 0.52, s * 0.06, 0, 0, TAU); c.fill();
    c.fillStyle = "#ffe08a"; c.beginPath(); c.arc(0, s * 0.08, s * 0.07, 0, TAU); c.fill();
    c.fillStyle = "#6b3f0c"; c.beginPath(); c.arc(clapper * s * 0.12, s * 0.99, s * 0.085, 0, TAU); c.fill();
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(-s * 0.16, s * 0.42, s * 0.04, s * 0.2, 0.12, 0, TAU); c.fill();
  }

  /* ---------------------------------------------------------------- motor de escenas */
  let cur = null, prevStop = null;
  const closeCurrent = () => { if (cur) cur.close(); };

  function launch(build, o) {
    o = Object.assign({ duration: 9, phrase: "", phraseAt: 1.2, phraseHold: 4.6, phraseY: 0.4, label: "Escena del circo", cls: "", dom: null }, o || {});
    closeCurrent();
    if (prevStop) prevStop();                      // detiene efectos de otros días si siguen activos
    if (window.cancionDia4 && window.cancionDia4.sonando) window.cancionDia4.pause();   // la canción no compite con las voces de la escena

    const opener = document.activeElement;
    const el = document.createElement("div");
    el.className = "d4-fx " + o.cls;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", o.label);
    const cv = document.createElement("canvas"); cv.className = "d4-canvas"; cv.setAttribute("aria-hidden", "true");
    const closeBtn = document.createElement("button"); closeBtn.type = "button"; closeBtn.className = "d4-close"; closeBtn.textContent = "✕ Cerrar";
    el.append(cv, closeBtn); document.body.appendChild(el);
    const c = cv.getContext("2d");

    const parts = [], timers = [];
    const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
    let raf = 0, last = performance.now(), t = 0, ending = false, dead = false, domCleanup = null;

    const S = { W: 0, H: 0 };
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      S.W = window.innerWidth; S.H = window.innerHeight;
      cv.width = Math.floor(S.W * dpr); cv.height = Math.floor(S.H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    /* partículas compartidas: confeti, corazones, estrellas, chispas y símbolos */
    S.burst = (x, y, n, kind, opt) => {
      opt = opt || {};
      for (let i = 0; i < n && parts.length < 520; i++) {
        const a = rand(0, TAU), sp = rand(opt.min || 80, opt.max || 420);
        parts.push({ kind: kind || "confetti", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opt.lift || 0), g: opt.g == null ? 420 : opt.g,
          life: 0, max: rand(1.6, 3.2), rot: rand(0, TAU), vr: rand(-8, 8), size: rand(opt.sMin || 6, opt.sMax || 12),
          col: pick(opt.colors || CONFETTI), glyph: opt.glyph ? pick(opt.glyph) : "", flip: rand(0, TAU) });
      }
    };
    S.shoot = (x, y, ang, n, spread, speed, kind, opt) => {
      for (let i = 0; i < n && parts.length < 520; i++) {
        const a = ang + rand(-spread, spread), sp = rand(speed * 0.55, speed);
        parts.push(Object.assign({ kind: kind || "confetti", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 520, life: 0, max: rand(2.2, 3.8),
          rot: rand(0, TAU), vr: rand(-9, 9), size: rand(6, 12), col: pick((opt && opt.colors) || CONFETTI), glyph: opt && opt.glyph ? pick(opt.glyph) : "", flip: rand(0, TAU) }, {}));
      }
    };
    S.rain = (n, kind, opt) => {
      opt = opt || {};
      for (let i = 0; i < n && parts.length < 520; i++)
        parts.push({ kind, x: rand(0, S.W), y: rand(-S.H * 0.5, -10), vx: rand(-25, 25), vy: rand(90, 220), g: 30, life: 0, max: rand(5, 8),
          rot: rand(-0.4, 0.4), vr: rand(-1.2, 1.2), size: rand(opt.sMin || 10, opt.sMax || 22), col: pick(opt.colors || CONFETTI), glyph: opt.glyph ? pick(opt.glyph) : "", flip: rand(0, TAU) });
    };
    S.rise = (n, kind, opt) => {
      opt = opt || {};
      for (let i = 0; i < n && parts.length < 520; i++)
        parts.push({ kind, x: rand(0, S.W), y: S.H + 20, vx: rand(-20, 20), vy: -rand(70, 170), g: -10, life: 0, max: rand(5, 8),
          rot: 0, vr: rand(-0.6, 0.6), size: rand(opt.sMin || 8, opt.sMax || 18), col: pick(opt.colors || CONFETTI), glyph: opt.glyph ? pick(opt.glyph) : "", flip: rand(0, TAU) });
    };
    S.later = later;
    S.say = (text, hold) => phrase(text, hold || 4400);

    function phrase(text, hold) {
      if (!text || dead) return;
      const p = document.createElement("div"); p.className = "d4-phrase"; p.textContent = text; p.style.top = (o.phraseY * 100) + "%"; el.appendChild(p);
      requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add("is-in")));
      later(() => p.classList.remove("is-in"), hold);
      later(() => p.remove(), hold + 1400);
    }

    function stepParts(dt) {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life += dt;
        if (p.life > p.max || p.y > S.H + 60 || p.y < -80) { parts.splice(i, 1); continue; }
        p.vy += p.g * dt; p.vx *= p.g > 0 && p.kind === "confetti" ? 0.992 : 1; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.flip += dt * 9;
      }
    }
    function drawParts() {
      parts.forEach((p) => {
        const k = clamp(1 - Math.max(0, p.life - (p.max - 0.8)) / 0.8, 0, 1);
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = k;
        if (p.kind === "confetti") { c.fillStyle = p.col; c.scale(1, Math.cos(p.flip)); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); }
        else if (p.kind === "heart") { c.fillStyle = p.col; c.shadowColor = p.col; c.shadowBlur = 12; heartPath(c, p.size); c.fill(); }
        else if (p.kind === "star") { c.fillStyle = p.col; c.shadowColor = p.col; c.shadowBlur = 14; starPath(c, p.size, 5); c.fill(); }
        else if (p.kind === "spark") { c.fillStyle = p.col; c.shadowColor = p.col; c.shadowBlur = 10; c.beginPath(); c.arc(0, 0, p.size * 0.28, 0, TAU); c.fill(); }
        else if (p.kind === "glyph") { c.fillStyle = p.col; c.shadowColor = p.col; c.shadowBlur = 14; c.font = `${p.size * 1.6}px serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(p.glyph, 0, 0); }
        c.restore();
      });
    }

    const scene = build(S, o.fx) || {};
    function frame(ts) {
      if (dead) return;
      const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; t += dt;
      scene.update && scene.update(dt, t);
      stepParts(dt);
      c.clearRect(0, 0, S.W, S.H);
      scene.draw && scene.draw(c, t);
      drawParts();
      if (!ending && ((o.duration && t > o.duration) || (scene.done && scene.done(t)))) finish();
      raf = requestAnimationFrame(frame);
    }
    function finish() {
      if (ending || dead) return; ending = true;
      el.classList.remove("is-in"); later(close, 750);
    }
    function close() {
      if (dead) return; dead = true;
      cancelAnimationFrame(raf); timers.forEach(clearTimeout);
      window.removeEventListener("resize", resize); window.removeEventListener("keydown", onKey, true);
      if (domCleanup) domCleanup();
      el.remove(); if (cur === handle) cur = null;
      if (opener && opener.focus && document.contains(opener)) { try { opener.focus({ preventScroll: true }); } catch (e) {} }
    }
    function onKey(e) { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); finish(); } }
    const handle = { close };
    cur = handle;

    window.addEventListener("resize", resize);
    window.addEventListener("keydown", onKey, true);
    closeBtn.addEventListener("click", finish);
    el.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, .d4-gangle")) return;
      if (scene.tap) scene.tap(e.clientX, e.clientY, t);
      else { S.burst(e.clientX, e.clientY, 14, "spark", { min: 40, max: 200, g: 60, colors: ["#ffe08a", "#ffffff", "#ffb3d1"] }); tone(rand(900, 1500), 0, 0.25, "sine", 0.03); }
    });
    if (o.dom) domCleanup = o.dom(el, S, { finish, later, isDead: () => dead });
    if (o.phrase) later(() => phrase(o.phrase, o.phraseHold * 1000), o.phraseAt * 1000);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
    raf = requestAnimationFrame(frame);
    closeBtn.focus({ preventScroll: true });
    return handle;
  }

  /* ================================================================ 🎪 CARPA DE CIRCO */
  function sceneCircus(S) {
    const sf = starField(90, 0.6), fired = [false, false, false];
    const bulbCols = ["#ff5d8f", "#ffd166", "#7ae7c7", "#8ecbff"];
    function volley(big) {
      cannonSound(); chime(big ? 784 : 660);
      S.shoot(S.W * 0.06, S.H * 0.95, -1.15, big ? 90 : 60, 0.45, 760);
      S.shoot(S.W * 0.94, S.H * 0.95, -Math.PI + 1.15, big ? 90 : 60, 0.45, 760);
      if (big) S.shoot(S.W * 0.5, S.H * 0.55, -Math.PI / 2, 40, 1.2, 420, "star", { colors: ["#ffe08a", "#fff"] });
    }
    function tent(c, t) {
      const W = S.W, H = S.H, w = Math.min(W * 0.8, H * 0.78, 540), cx = W / 2, base = H * 0.8;
      const u = REDUCED ? 1 : easeBack((t - 0.1) / 1.4);
      c.save(); c.translate(cx, base); c.scale(u, u); c.translate(-cx, -base);
      const h1 = w * 0.34, h2 = w * 0.44, half = w / 2, rb = half * 1.1, yb = base - h1, apex = yb - h2;
      const n = 10, sw = w / n;
      for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? "#fff1ec" : "#e8456f"; c.fillRect(cx - half + i * sw, yb, sw + 0.6, h1); }
      let g = c.createLinearGradient(cx - half, 0, cx + half, 0);
      g.addColorStop(0, "rgba(20,0,30,.45)"); g.addColorStop(0.25, "rgba(20,0,30,0)"); g.addColorStop(0.75, "rgba(20,0,30,0)"); g.addColorStop(1, "rgba(20,0,30,.45)");
      c.fillStyle = g; c.fillRect(cx - half, yb, w, h1);
      const m = 12;
      for (let i = 0; i < m; i++) {
        const x0 = cx - rb + (2 * rb / m) * i, x1 = x0 + (2 * rb) / m;
        c.fillStyle = i % 2 ? "#fff1ec" : "#e8456f"; c.beginPath(); c.moveTo(cx, apex); c.lineTo(x0, yb); c.lineTo(x1, yb); c.closePath(); c.fill();
      }
      g = c.createLinearGradient(cx - rb, 0, cx + rb, 0);
      g.addColorStop(0, "rgba(20,0,30,.5)"); g.addColorStop(0.3, "rgba(20,0,30,0)"); g.addColorStop(0.7, "rgba(20,0,30,0)"); g.addColorStop(1, "rgba(20,0,30,.5)");
      c.fillStyle = g; c.beginPath(); c.moveTo(cx, apex); c.lineTo(cx - rb, yb); c.lineTo(cx + rb, yb); c.closePath(); c.fill();
      for (let i = 0; i < m; i++) { c.fillStyle = i % 2 ? "#e8456f" : "#fff1ec"; c.beginPath(); c.arc(cx - rb + (2 * rb / m) * (i + 0.5), yb, rb / m, 0, Math.PI); c.fill(); }
      const dw = w * 0.2, dh = h1 * 0.8, flick = 0.85 + 0.15 * Math.sin(t * 9);
      g = c.createLinearGradient(0, base - dh, 0, base); g.addColorStop(0, `rgba(255,236,170,${flick})`); g.addColorStop(1, `rgba(255,140,90,${flick})`);
      c.fillStyle = g; c.beginPath(); c.moveTo(cx - dw / 2, base); c.lineTo(cx - dw / 2, base - dh + dw / 2); c.arc(cx, base - dh + dw / 2, dw / 2, Math.PI, 0); c.lineTo(cx + dw / 2, base); c.closePath(); c.fill();
      c.fillStyle = "#ffd166"; c.fillRect(cx - 1.5, apex - w * 0.16, 3, w * 0.16);
      const fx0 = cx + 1.5, fy0 = apex - w * 0.16, fl = w * 0.15;
      c.fillStyle = "#ffd166"; c.beginPath(); c.moveTo(fx0, fy0);
      for (let i = 1; i <= 8; i++) c.lineTo(fx0 + (fl * i) / 8, fy0 + 4 + Math.sin(t * 5 + i * 0.8) * 4 * (i / 8));
      for (let i = 8; i >= 1; i--) c.lineTo(fx0 + (fl * i) / 8 * 0.96, fy0 + fl * 0.34 * (1 - i / 14) + Math.sin(t * 5 + i * 0.8) * 4 * (i / 8));
      c.closePath(); c.fill();
      c.restore();
    }
    return {
      update(dt, t) {
        [1.2, 3.6, 6.0].forEach((ts, i) => { if (!fired[i] && t > ts) { fired[i] = true; volley(i === 2); } });
      },
      draw(c, t) {
        c.fillStyle = vgrad(c, S.H, [[0, "#0b0620"], [0.55, "#2a1245"], [1, "#4a1d55"]]); c.fillRect(0, 0, S.W, S.H);
        drawStarField(c, S, sf, t);
        glow(c, S.W * 0.5, S.H * 0.55, S.H * 0.7, "255,140,160", 0.18 * easeOut(t / 2));
        c.fillStyle = vgrad(c, S.H, [[0, "#1b0f2b"], [1, "#0c0716"]]); c.fillRect(0, S.H * 0.8, S.W, S.H * 0.2);
        beam(c, S.W * 0.12, S.H * 0.82, -Math.PI / 2 + Math.sin(t * 0.9) * 0.55 + 0.25, S.H * 1.1, 0.07, "255,240,200", 0.55);
        beam(c, S.W * 0.88, S.H * 0.82, -Math.PI / 2 + Math.sin(t * 0.8 + 2) * 0.55 - 0.25, S.H * 1.1, 0.07, "200,220,255", 0.5);
        tent(c, t);
        const y0 = S.H * 0.05, N = 18;
        c.strokeStyle = "rgba(255,230,190,.55)"; c.lineWidth = 2; c.beginPath();
        for (let i = 0; i <= N; i++) { const x = (S.W * i) / N, y = y0 + Math.sin((i / N) * Math.PI) * S.H * 0.04; i ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
        for (let i = 0; i <= N; i++) {
          const x = (S.W * i) / N, y = y0 + Math.sin((i / N) * Math.PI) * S.H * 0.04 + 7, a = 0.55 + 0.45 * Math.sin(t * 4 + i * 1.3);
          glow(c, x, y, 17, rgbOf(bulbCols[i % 4]), 0.7 * a);
          c.fillStyle = bulbCols[i % 4]; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill();
        }
      },
      tap(x, y) { popSound(); S.burst(x, y, 36, "confetti", { lift: 160 }); }
    };
  }
  /* ---- Desfile del elenco: todos entran, elogian a Valery y Kinger cierra la escena ----
   * Los textos viven en content.js > día 4 > effects.circusCast (el ÚLTIMO elemento es el final, el de Kinger).
   * Cada personaje: name, image, pitch, rate, lines[] y, opcional, audio (ruta a un mp3/m4a propio). */
  const CAST_BASE = "media/personajes/cameos/";
  const CAST_FALLBACK = [
    { name: "Caine", image: CAST_BASE + "caine.svg", pitch: 1.1, rate: 1.08, audio: "", lines: ["¡Bienvenida al circo, Valery! Esta función es solo para ti."] },
    { name: "Kinger", image: CAST_BASE + "kinger.svg", pitch: 0.7, rate: 0.9, audio: "", lines: ["Mi hermosa y bella niña, te quiero muchísimo, mi queridísima Valery."] }
  ];
  const HEARTS = ["#ff5d8f", "#ff8fb3", "#ffd1e1", "#ffe08a"];

  FX.circus = function (fx) {
    const cast = Array.isArray(fx && fx.circusCast) && fx.circusCast.length ? fx.circusCast : CAST_FALLBACK;
    launch((S) => sceneCircus(S), {
      duration: 0, cls: "d4-circus", label: "La carpa del circo: el elenco te saluda",
      dom(root, S, api) {
        let alive = true, token = 0, speakOn = true, skipFn = null, curMsg = "", curAudio = null;
        const hasSpeech = "speechSynthesis" in window;
        const wait = (ms) => new Promise((r) => api.later(r, ms));

        const layer = document.createElement("div"); layer.className = "d4-cast"; layer.setAttribute("aria-hidden", "true");
        const panel = document.createElement("div"); panel.className = "d4c-panel";
        panel.innerHTML = `<div class="d4c-bubble"><p class="d4c-who"></p><p class="d4c-text" aria-live="polite"></p><div class="d4c-actions"></div></div>`;
        const voiceBtn = document.createElement("button"); voiceBtn.type = "button"; voiceBtn.className = "d4-g-voice d4c-voice"; voiceBtn.textContent = "🔊";
        voiceBtn.setAttribute("aria-pressed", "true"); voiceBtn.setAttribute("aria-label", "Voz activada. Pulsa para silenciar");
        root.append(layer, panel, voiceBtn);
        const whoEl = panel.querySelector(".d4c-who"), textEl = panel.querySelector(".d4c-text"), actions = panel.querySelector(".d4c-actions");
        const skipBtn = document.createElement("button"); skipBtn.type = "button"; skipBtn.className = "d4c-skip"; skipBtn.textContent = "Saltar ▸";
        actions.appendChild(skipBtn);

        /* ---------- voz: archivo propio si lo hay; si no, la voz del navegador ---------- */
        function stopVoice() {
          if (hasSpeech) { try { window.speechSynthesis.cancel(); } catch (e) {} }
          if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; }
        }
        function pickVoice() {
          if (!hasSpeech) return null;
          const vs = window.speechSynthesis.getVoices() || [];
          return vs.find((v) => /^es[-_]PE/i.test(v.lang)) || vs.find((v) => /^es[-_](MX|US|419)/i.test(v.lang)) || vs.find((v) => /^es/i.test(v.lang)) || null;
        }
        function speakLine(msg, m) {
          return new Promise((res) => {
            if (!speakOn) { res(); return; }
            const synth = () => {
              if (!hasSpeech) { res(); return; }
              try {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(msg); u.lang = "es-PE"; u.rate = m.rate || 1; u.pitch = m.pitch || 1;
                const v = pickVoice(); if (v) u.voice = v;
                u.onend = () => res(); u.onerror = () => res();
                api.later(res, msg.length * 95 + 2500);              // por si el navegador nunca avisa del final
                window.speechSynthesis.speak(u);
              } catch (e) { res(); }
            };
            if (m.audio) {
              try {
                const a = new Audio(m.audio); curAudio = a; a.onended = () => res();
                a.onerror = () => { curAudio = null; synth(); };
                const p = a.play(); if (p && p.catch) p.catch(() => { curAudio = null; synth(); });
                return;
              } catch (e) { /* cae a la voz del navegador */ }
            }
            synth();
          });
        }
        voiceBtn.addEventListener("click", () => {
          speakOn = !speakOn; voiceBtn.textContent = speakOn ? "🔊" : "🔇"; voiceBtn.setAttribute("aria-pressed", String(speakOn));
          voiceBtn.setAttribute("aria-label", speakOn ? "Voz activada. Pulsa para silenciar" : "Voz silenciada. Pulsa para activar");
          if (!speakOn) stopVoice();
        });

        /* ---------- texto que se escribe solo ---------- */
        function type(msg, my) {
          return new Promise((res) => {
            textEl.textContent = "";
            if (REDUCED) { textEl.textContent = msg; res(true); return; }
            const per = speakOn && hasSpeech ? 55 : 32; let i = 0;
            (function step() {
              if (!alive || my !== token) { res(false); return; }
              i += 1; textEl.textContent = msg.slice(0, i);
              if (i < msg.length) api.later(step, per); else res(true);
            })();
          });
        }
        function say(msg, m) {
          const my = ++token; curMsg = msg;
          const done = Promise.all([type(msg, my), speakLine(msg, m)]);
          return Promise.race([done, new Promise((r) => { skipFn = r; })]).then(() => { skipFn = null; });
        }
        skipBtn.addEventListener("click", () => {
          if (!skipFn) return;
          token++; textEl.textContent = curMsg; stopVoice();
          const f = skipFn; skipFn = null; f();
        });

        /* ---------- posiciones ---------- */
        const chars = [];
        function dims() {
          const W = S.W, H = S.H;
          return { stageW: clamp(Math.min(W * 0.34, H * 0.26), 96, 200), slotW: clamp(W * 0.095, 38, 76), stageB: H * 0.2 };
        }
        function place(ch, mode) {
          ch.mode = mode; const d = dims(), others = cast.length - 1, st = Math.min(0.13, 0.88 / Math.max(1, others));
          let x, b, w;
          if (mode === "stage") { x = S.W / 2; b = d.stageB; w = d.stageW; }
          else if (mode === "slot") { x = S.W * (0.5 + (ch.i - (others - 1) / 2) * st); w = d.slotW; b = S.H * 0.025 + (ch.i % 2 ? w * 0.42 : 0); }
          else { x = ch.side === "l" ? -S.W * 0.2 : S.W * 1.2; b = d.stageB; w = d.stageW; }
          ch.el.style.left = x + "px"; ch.el.style.bottom = b + "px"; ch.el.style.width = w + "px";
        }
        const onResize = () => chars.forEach((ch) => { const keep = ch.el.style.transitionDuration; ch.el.style.transitionDuration = "0s"; place(ch, ch.mode); void ch.el.offsetWidth; ch.el.style.transitionDuration = keep; });
        window.addEventListener("resize", onResize);

        function makeChar(m, i, side) {
          const el = document.createElement("div"); el.className = "d4c-char";
          const img = document.createElement("img"); img.alt = ""; img.src = m.image || CAST_BASE + "circus-guest.svg"; img.draggable = false;
          img.onerror = () => { const f = document.createElement("span"); f.className = "d4c-fallback"; f.textContent = "🎪"; img.replaceWith(f); };
          el.style.setProperty("--bd", (i * -0.37).toFixed(2) + "s"); el.appendChild(img);
          const ch = { el, i, side, mode: "off" }; chars.push(ch); layer.appendChild(el); place(ch, "off"); void el.offsetWidth; return ch;
        }
        function entranceFX(side) {
          const x = side === "l" ? S.W * 0.06 : S.W * 0.94, ang = side === "l" ? -1.15 : -Math.PI + 1.15;
          [523, 659, 784, 1047].forEach((f, k) => tone(f, k * 0.08, 0.28, "triangle", 0.05));
          S.shoot(x, S.H * 0.95, ang, 26, 0.4, 640);
        }
        function hearts(n) { S.burst(S.W / 2, S.H * 0.5, n, "heart", { min: 90, max: 460, g: 140, lift: 180, colors: HEARTS, sMin: 9, sMax: 20 }); }
        function heartLoop() {
          if (!alive) return;
          S.rise(5, "heart", { colors: HEARTS, sMin: 10, sMax: 22 }); api.later(heartLoop, 1100);
        }

        /* ---------- guion ---------- */
        async function run() {
          await wait(2000); if (!alive) return;
          for (let k = 0; k < cast.length; k++) {
            const m = cast[k], last = k === cast.length - 1, side = k % 2 ? "r" : "l", ch = makeChar(m, k, side);
            if (last) { ch.side = "r"; ch.el.style.transitionDuration = "2.6s"; }   // Kinger camina despacio hacia el centro
            panel.classList.remove("is-on"); whoEl.textContent = ""; textEl.textContent = "";
            ch.el.classList.add("is-walking"); place(ch, "stage"); entranceFX(last ? "r" : side);
            await wait(last ? 2700 : 1150); if (!alive) return;
            ch.el.classList.remove("is-walking"); ch.el.style.transitionDuration = "";
            whoEl.textContent = m.name || ""; panel.classList.add("is-on"); ch.el.classList.add("is-speaking");
            const lines = m.lines && m.lines.length ? m.lines : [""];
            for (let j = 0; j < lines.length; j++) {
              const msg = lines[j]; if (!msg) continue;
              ch.el.classList.add("is-talking"); skipBtn.hidden = last && j === lines.length - 1;
              if (last) { if (/quiero/i.test(msg)) { chime(880); hearts(70); heartLoop(); } else hearts(18); }
              await say(msg, m); if (!alive) return;
              ch.el.classList.remove("is-talking");
              await wait(last ? 1400 : 700); if (!alive) return;
            }
            if (!last) { ch.el.classList.remove("is-speaking"); place(ch, "slot"); await wait(950); if (!alive) return; }
          }
          /* final: todos celebran alrededor de Kinger */
          chars.forEach((ch, i) => { if (ch.i !== cast.length - 1) ch.el.style.setProperty("--jd", (i * 0.12).toFixed(2) + "s"), ch.el.classList.add("is-joy"); });
          cannonSound(); S.shoot(S.W * 0.5, S.H * 0.9, -Math.PI / 2, 90, 0.9, 860);
          const end = document.createElement("button"); end.type = "button"; end.className = "d4-g-next d4c-end"; end.textContent = "Hasta más tarde ♥";
          end.addEventListener("click", () => api.finish()); skipBtn.hidden = true; actions.appendChild(end); end.focus({ preventScroll: true });
        }
        run();
        return () => { alive = false; token++; window.removeEventListener("resize", onResize); stopVoice(); };
      }
    });
  };

  /* ================================================================ 🎈 GLOBOS */
  FX.balloons = function (fx) {
    const COLS = [["#ff5d8f", "#a81f4f"], ["#ffd166", "#b9801c"], ["#7ae7c7", "#2a8f78"], ["#8ecbff", "#2e6fb0"], ["#c3a6ff", "#6a4cb8"], ["#ff9f68", "#b8501c"]];
    launch((S) => {
      const list = Array.from({ length: 18 }, (_, i) => { const cc = pick(COLS); return { fx: rand(0.08, 0.92), delay: i * 0.42 + rand(0, 0.3), r: rand(32, 48), col: cc[0], dark: cc[1], vy: rand(60, 100), p: rand(0, TAU), born: false, popped: false, gone: false, x: 0, y: 0 }; });
      const clouds = Array.from({ length: 5 }, () => ({ x: rand(0, 1), y: rand(0.08, 0.5), s: rand(0.7, 1.4), v: rand(4, 10) }));
      let finishAt = 0, said = false;
      return {
        update(dt, t) {
          list.forEach((b) => {
            if (!b.born && t >= b.delay) { b.born = true; b.x0 = b.fx * S.W; b.y = S.H + b.r * 2; }
            if (b.born && !b.popped && !b.gone) { b.y -= b.vy * dt; b.x = b.x0 + Math.sin(t * 1.3 + b.p) * 18; if (b.y < -b.r * 3) b.gone = true; }
          });
          if (!said && t > 2 && list.every((b) => b.popped || b.gone)) { said = true; finishAt = t + 5; S.say((fx && fx.balloonsPhrase) || "Cada globo guardaba un abrazo para ti, Valery.", 4200); chime(784); }
        },
        done(t) { return finishAt && t > finishAt; },
        draw(c, t) {
          c.fillStyle = vgrad(c, S.H, [[0, "#3b2468"], [0.55, "#c4558a"], [1, "#ffb77a"]]); c.fillRect(0, 0, S.W, S.H);
          clouds.forEach((cl) => {
            cl.x += cl.v / S.W * 0.016; if (cl.x > 1.2) cl.x = -0.2;
            c.fillStyle = "rgba(255,255,255,.16)";
            [[0, 0, 46], [44, 6, 36], [-44, 8, 34], [20, -16, 30]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(cl.x * S.W + dx * cl.s, cl.y * S.H + dy * cl.s, r * cl.s, 0, TAU); c.fill(); });
          });
          list.forEach((b) => { if (b.born && !b.popped && !b.gone) drawBalloon(c, b, b.x, b.y, Math.sin(t * 1.3 + b.p) * 10); });
        },
        tap(x, y) {
          for (let i = list.length - 1; i >= 0; i--) {
            const b = list[i]; if (!b.born || b.popped || b.gone) continue;
            const dx = (x - b.x) / (b.r * 0.84), dy = (y - b.y) / b.r;
            if (dx * dx + dy * dy <= 1.35) { b.popped = true; popSound(); S.burst(b.x, b.y, 30, "confetti", { colors: [b.col, "#ffffff", b.dark], max: 380 }); return; }
          }
          S.burst(x, y, 8, "spark", { min: 30, max: 120, g: 40 });
        }
      };
    }, { duration: 40, label: "Globos para reventar", phrase: (fx && fx.balloonsStart) || "Toca los globos para reventarlos.", phraseAt: 0.6, phraseHold: 3 });
  };

  /* ================================================================ 🎭 MÁSCARAS Y TELÓN */
  FX.masks = function (fx) {
    launch((S) => {
      let spinAt = -9;
      return {
        update(dt, t) { if (Math.abs(t - 1.7) < dt) { chime(587); } },
        draw(c, t) {
          const W = S.W, H = S.H;
          c.fillStyle = vgrad(c, H, [[0, "#1a0e2c"], [1, "#3a1b44"]]); c.fillRect(0, 0, W, H);
          glow(c, W / 2, H * 0.42, H * 0.7, "255,210,150", 0.2);
          const fy = H * 0.74;
          c.fillStyle = vgrad(c, H, [[0, "#5a3319"], [1, "#2a1609"]]); c.fillRect(0, fy, W, H - fy);
          c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 1;
          for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(0, fy + (H - fy) * (i / 9)); c.lineTo(W, fy + (H - fy) * (i / 9)); c.stroke(); }
          beam(c, W / 2, 0, Math.PI / 2, H * 1.0, 0.24, "255,236,190", 0.34);
          const k = easeBack((t - 1.5) / 1.2), size = Math.min(W * 0.2, H * 0.17, 120);
          [["comedy", -0.5], ["tragedy", 0.5]].forEach(([kind, side], idx) => {
            if (t < 1.5) return;
            const ax = W / 2 + side * Math.min(W * 0.28, 240), ay = lerp(-H * 0.2, H * 0.12, easeOut((t - 1.5) / 1.0)), len = lerp(H * 0.05, H * 0.24, k);
            const swing = Math.sin(t * 1.5 + idx * 1.2) * 0.1, spin = spinAt > 0 ? easeInOut((t - spinAt) / 0.9) * TAU * (idx ? -1 : 1) : 0;
            c.save(); c.translate(ax, ay);
            c.strokeStyle = "#e8456f"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -ay); c.lineTo(0, 0); c.stroke();
            c.rotate(swing); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len); c.stroke();
            c.translate(0, len); c.rotate(spin);
            drawMask(c, kind, size); c.restore();
          });
          const open = REDUCED ? 0.93 : easeInOut((t - 0.3) / 2.1), hw = (W / 2) * (1 - open * 0.93), sway = Math.sin(t * 0.8) * 4;
          drawCurtain(c, S, 0, hw + sway, 0, t); drawCurtain(c, S, W - hw + sway, hw - sway, 1, t);
          drawValance(c, S);
        },
        tap(x, y, t) { spinAt = t; popSound(); chime(698); S.burst(x, y, 28, "confetti", { lift: 180 }); S.burst(x, y, 10, "star", { colors: ["#ffe08a"], max: 220 }); }
      };
    }, { duration: 11, label: "Máscaras de teatro", phrase: (fx && fx.masksPhrase) || "Hoy el escenario se viste de gala para ti.", phraseAt: 3, phraseHold: 4.6, phraseY: 0.87 });
  };

  /* ================================================================ 🔔 CAMPANA */
  FX.bell = function (fx) {
    launch((S) => {
      let ringT = 0, amp = 0, lastPh = -1;
      const rings = [], bokeh = Array.from({ length: 28 }, () => ({ x: rand(0, 1), y: rand(0, 1), r: rand(6, 26), v: rand(6, 20), p: rand(0, TAU) }));
      const ring = (t) => { ringT = t; amp = 0.55; lastPh = -1; bellSound(); };
      let started = false;
      function geometry(t) {
        const s = Math.min(S.W * 0.5, S.H * 0.36), px = S.W / 2, py = S.H * 0.13, tau = Math.max(0, t - ringT);
        const w = 4.3, dec = Math.exp(-tau / 3.4), ang = amp * Math.cos(w * tau) * dec;
        return { s, px, py, tau, w, ang, dec };
      }
      return {
        update(dt, t) {
          if (!started && t > 0.35) { started = true; ring(t); }
          if (!started) return;
          const g = geometry(t), ph = Math.floor((g.w * g.tau) / Math.PI);
          if (ph !== lastPh && g.dec > 0.12) {
            lastPh = ph;
            const mx = g.px + Math.sin(-g.ang) * g.s * 0.95, my = g.py + Math.cos(g.ang) * g.s * 0.95;
            rings.push({ t0: t, x: mx, y: my });
            tone(1047 + (ph % 2) * 262, 0, 0.8, "sine", 0.04 * g.dec);
            S.burst(mx, my, 3, "glyph", { glyph: ["♪", "♫", "♬"], colors: ["#ffe08a", "#ffd0e4", "#cfe0ff"], min: 40, max: 160, g: -80, lift: 90, sMin: 14, sMax: 24 });
          }
          bokeh.forEach((b) => { b.y -= (b.v * dt) / S.H; if (b.y < -0.05) b.y = 1.05; });
        },
        draw(c, t) {
          const W = S.W, H = S.H;
          c.fillStyle = vgrad(c, H, [[0, "#0d1330"], [0.6, "#2a1b4d"], [1, "#4a2650"]]); c.fillRect(0, 0, W, H);
          bokeh.forEach((b) => glow(c, b.x * W, b.y * H, b.r * 2.4, "255,220,150", 0.16 + 0.1 * Math.sin(t * 1.5 + b.p)));
          rings.forEach((r) => {
            const a = (t - r.t0) / 1.6; if (a >= 1) return;
            c.strokeStyle = `rgba(255,224,150,${(1 - a) * 0.8})`; c.lineWidth = 3 * (1 - a) + 1; c.beginPath(); c.arc(r.x, r.y, a * H * 0.5, 0, TAU); c.stroke();
          });
          while (rings.length && t - rings[0].t0 > 1.7) rings.shift();
          const g = geometry(t);
          c.strokeStyle = "#e8456f"; c.lineWidth = 6; c.beginPath(); c.moveTo(g.px, 0); c.lineTo(g.px, g.py); c.stroke();
          c.save(); c.translate(g.px, g.py); c.rotate(g.ang);
          glow(c, 0, g.s * 0.6, g.s * 0.8, "255,210,120", 0.14 + 0.1 * Math.abs(Math.sin(g.w * g.tau)) * g.dec);
          drawBell(c, g.s, clamp(-g.ang * 3.2, -1, 1));
          c.fillStyle = "#e8456f"; c.beginPath(); c.moveTo(0, g.s * 0.1); c.lineTo(-g.s * 0.2, g.s * 0.02); c.lineTo(-g.s * 0.14, g.s * 0.16); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(0, g.s * 0.1); c.lineTo(g.s * 0.2, g.s * 0.02); c.lineTo(g.s * 0.14, g.s * 0.16); c.closePath(); c.fill();
          c.restore();
        },
        tap(x, y, t) { ring(t); S.burst(x, y, 10, "spark", { colors: ["#ffe08a", "#fff"], g: 40 }); }
      };
    }, { duration: 10.5, label: "La campana", phrase: (fx && fx.bellPhrase) || "Que cada campanada te traiga algo bonito, Valery.", phraseAt: 2.4, phraseHold: 5, phraseY: 0.8 });
  };

  /* ================================================================ 🌟 REFLECTORES Y ESTRELLA */
  FX.spotlight = function (fx) {
    launch((S) => {
      const sf = starField(110, 0.85), shoots = []; let nextShoot = 1.2, burst = false;
      return {
        update(dt, t) {
          if (t > nextShoot) { nextShoot = t + rand(0.9, 1.8); shoots.push({ x: rand(S.W * 0.4, S.W * 1.05), y: rand(0, S.H * 0.3), t0: t, v: rand(520, 760) }); }
          if (!burst && t > 3.3) {
            burst = true; chime(880); S.burst(S.W / 2, S.H * 0.42, 70, "star", { colors: ["#ffe08a", "#fff", "#ffd0e4"], max: 520, g: 120 });
          }
        },
        draw(c, t) {
          const W = S.W, H = S.H;
          c.fillStyle = vgrad(c, H, [[0, "#070514"], [0.7, "#1d1236"], [1, "#2c1a44"]]); c.fillRect(0, 0, W, H);
          drawStarField(c, S, sf, t, 0.8);
          const conv = easeInOut((t - 1.2) / 2.2), tx = W / 2, ty = H * 0.46;
          [[0.18, "255,236,190"], [0.5, "255,255,255"], [0.82, "255,190,220"]].forEach(([fx0, rgb], i) => {
            const sx = W * fx0, wander = W * 0.5 + Math.sin(t * 1.1 + i * 2.1) * W * 0.35, x = lerp(wander, tx, conv);
            const ang = Math.atan2(ty + H * 0.12 - 0, x - sx);
            beam(c, sx, 0, ang, H * 1.15, 0.1, rgb, 0.4);
          });
          c.fillStyle = "rgba(255,240,200,.1)"; c.beginPath(); c.ellipse(tx, H * 0.84, W * 0.34 * conv + 30, H * 0.05, 0, 0, TAU); c.fill();
          if (t > 2.6) {
            const k = easeBack((t - 2.6) / 1.0), r = Math.min(W, H) * 0.14 * k * (1 + 0.06 * Math.sin(t * 4));
            glow(c, tx, ty, r * 3.4, "255,224,140", 0.5);
            c.save(); c.translate(tx, ty); c.rotate(Math.sin(t * 0.9) * 0.12);
            c.shadowColor = "#ffe08a"; c.shadowBlur = 36; c.fillStyle = "#ffe08a"; starPath(c, r, 5); c.fill();
            c.shadowBlur = 0; c.fillStyle = "#fff6d0"; starPath(c, r * 0.55, 5); c.fill(); c.restore();
          }
          shoots.forEach((s) => {
            const a = t - s.t0; if (a > 1.4) return;
            const x = s.x - a * s.v, y = s.y + a * s.v * 0.5, al = 1 - a / 1.4;
            const g = c.createLinearGradient(x, y, x + 110, y - 55); g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(1, "rgba(255,255,255,0)");
            c.strokeStyle = g; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 110, y - 55); c.stroke();
          });
        },
        tap(x, y) { chime(988); S.burst(x, y, 22, "star", { colors: ["#ffe08a", "#fff"], max: 300, g: 150 }); }
      };
    }, { duration: 10, label: "Reflectores y estrella", phrase: (fx && fx.spotlightPhrase) || "En este escenario, la estrella eres tú, Valery.", phraseAt: 3.8, phraseHold: 4.6, phraseY: 0.86 });
  };

  /* ================================================================ 🎭 GANGLE · saludo, pregunta y reacción */
  const GANGLE_DEFAULT = {
    greeting: "¡Hola, Valery! Soy Gangle. Hoy el circo trae una función chiquita solo para ti. ¿Me dejas hacerte tres preguntas?",
    questions: [
      { ask: "Primera pregunta: ¿cómo te sientes hoy?", options: [
        { label: "¡Con muchas ganas!", mood: "happy", reply: "¡Esa energía se contagia! Ojalá te dure todo el día, Valery." },
        { label: "Tranquila, con calma", mood: "calm", reply: "Qué bonito. Los días suaves también son un regalo. Respira hondo y disfrútalo." },
        { label: "Con un poquito de sueño", mood: "silly", reply: "Entonces te mereces un descanso… y algo dulce. ¡Cuídate mucho, shi!" }
      ] },
      { ask: "Segunda: ¿qué te gustaría ver aparecer en el escenario?", options: [
        { label: "Corazones", mood: "love", reply: "¡Aquí van! Corazones para quien más sonrisas se merece." },
        { label: "Estrellas", mood: "calm", reply: "Las estrellas siempre aparecen cuando alguien brillante entra al escenario." },
        { label: "Confeti y globos", mood: "silly", reply: "¡Fiesta! Ningún día es pequeño si trae confeti." }
      ] },
      { ask: "Última: ¿qué le diría el circo a tu día de hoy?", options: [
        { label: "¡Bravo!", mood: "happy", reply: "¡Bravo, bravísimo! Aplausos de pie para ti." },
        { label: "Gracias por venir", mood: "love", reply: "Gracias a ti, Valery, por abrir esta casillita y regalarnos un ratito de tu día." },
        { label: "Hasta mañana", mood: "calm", reply: "¡Hasta mañana! El circo seguirá preparando sorpresas para ti." }
      ] }
    ],
    farewell: "Fue un placer, Valery. Vuelve cuando quieras: el telón siempre queda entreabierto para ti. ¡Un abrazo enorme de parte de todo el circo!"
  };

  function sceneTheater(S) {
    const dust = Array.from({ length: 36 }, () => ({ x: rand(0, 1), y: rand(0, 1), r: rand(1, 2.6), v: rand(4, 14), p: rand(0, TAU) }));
    return {
      update(dt) { dust.forEach((d) => { d.y -= (d.v * dt) / S.H; if (d.y < -0.02) d.y = 1.02; }); },
      draw(c, t) {
        const W = S.W, H = S.H;
        c.fillStyle = vgrad(c, H, [[0, "#1a0e2c"], [1, "#331a44"]]); c.fillRect(0, 0, W, H);
        glow(c, W / 2, H * 0.4, H * 0.75, "255,214,160", 0.2);
        const fy = H * 0.78; c.fillStyle = vgrad(c, H, [[0, "#4a2a16"], [1, "#22110a"]]); c.fillRect(0, fy, W, H - fy);
        beam(c, W / 2, 0, Math.PI / 2, H * 1.05, 0.26, "255,236,190", 0.28);
        dust.forEach((d) => { c.fillStyle = `rgba(255,236,190,${0.25 + 0.25 * Math.sin(t + d.p)})`; c.beginPath(); c.arc(d.x * W + Math.sin(t * 0.6 + d.p) * 10, d.y * H, d.r, 0, TAU); c.fill(); });
        const cw = Math.max(46, W * 0.07);
        drawCurtain(c, S, 0, cw, 0, t); drawCurtain(c, S, W - cw, cw, 1, t); drawValance(c, S);
      }
    };
  }

  const MOODS = {
    happy: { anim: "d4-jump", mask: "😄", run(S) { cannonSound(); chime(740); S.shoot(S.W * 0.08, S.H * 0.95, -1.15, 60, 0.45, 760); S.shoot(S.W * 0.92, S.H * 0.95, -Math.PI + 1.15, 60, 0.45, 760); } },
    calm: { anim: "d4-sway", mask: "🌙", run(S) { chime(523); S.rise(26, "star", { colors: ["#ffe08a", "#fff", "#cfe0ff"], sMin: 8, sMax: 16 }); S.rise(18, "spark", { colors: ["#ffe08a", "#fff"] }); } },
    love: { anim: "d4-pulse", mask: "💖", run(S) { chime(587); tone(880, 0.3, 0.6, "sine", 0.04); S.rain(34, "heart", { colors: ["#ff5d8f", "#ff8fb3", "#ffb3d1", "#ff3d6e"], sMin: 9, sMax: 20 }); } },
    silly: { anim: "d4-spin", mask: "🤪", run(S) { popSound(); setTimeout(popSound, 180); setTimeout(popSound, 380); S.rain(26, "glyph", { glyph: ["🎈", "🎉", "🍭", "🤡", "🎊"], sMin: 14, sMax: 24 }); S.shoot(S.W * 0.5, S.H * 0.5, -Math.PI / 2, 50, 1.4, 520); } }
  };

  FX.gangle = function (fx) {
    const cfg = Object.assign({}, GANGLE_DEFAULT, (fx && fx.gangle) || {});
    const questions = (cfg.questions && cfg.questions.length ? cfg.questions : GANGLE_DEFAULT.questions);
    launch((S) => sceneTheater(S), {
      duration: 0, cls: "d4-theater", label: "Gangle te saluda",
      dom(root, S, api) {
        let alive = true, token = 0, speakOn = true, locked = false;
        const wrap = document.createElement("div"); wrap.className = "d4-gangle";
        wrap.innerHTML = `
          <div class="d4-g-top"><span class="d4-g-dots" aria-hidden="true"></span><button type="button" class="d4-g-voice" aria-pressed="true" aria-label="Voz activada. Pulsa para silenciar">🔊</button></div>
          <div class="d4-g-stage"><img class="d4-g-avatar" alt="Gangle" src="media/personajes/cameos/gangle.svg"><span class="d4-g-mask" aria-hidden="true">🎭</span></div>
          <p class="d4-g-name">Gangle</p>
          <div class="d4-g-bubble" aria-live="polite"><p class="d4-g-text"></p></div>
          <div class="d4-g-options" role="group" aria-label="Respuestas"></div>`;
        root.appendChild(wrap);
        const $ = (s) => wrap.querySelector(s);
        const text = $(".d4-g-text"), opts = $(".d4-g-options"), avatar = $(".d4-g-avatar"), maskEl = $(".d4-g-mask"), dots = $(".d4-g-dots"), voiceBtn = $(".d4-g-voice");
        avatar.onerror = () => { avatar.replaceWith(Object.assign(document.createElement("span"), { className: "d4-g-avatar d4-g-fallback", textContent: "🎭" })); };
        dots.innerHTML = questions.map(() => "<i></i>").join("");
        const setDots = (n) => [...dots.children].forEach((d, i) => d.classList.toggle("on", i < n));
        const wait = (ms) => new Promise((r) => api.later(r, ms));

        voiceBtn.addEventListener("click", () => {
          speakOn = !speakOn; voiceBtn.textContent = speakOn ? "🔊" : "🔇"; voiceBtn.setAttribute("aria-pressed", String(speakOn));
          voiceBtn.setAttribute("aria-label", speakOn ? "Voz activada. Pulsa para silenciar" : "Voz silenciada. Pulsa para activar");
          if (!speakOn && "speechSynthesis" in window) window.speechSynthesis.cancel();
        });
        function speak(msg) {
          if (!speakOn || !("speechSynthesis" in window)) return;
          try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(msg); u.lang = "es-PE"; u.rate = 0.98; u.pitch = 1.25; window.speechSynthesis.speak(u); } catch (e) { /* sin voz */ }
        }
        function say(msg) {
          const my = ++token; text.textContent = ""; speak(msg); wrap.classList.add("is-talking");
          return new Promise((res) => {
            if (REDUCED) { text.textContent = msg; wrap.classList.remove("is-talking"); res(true); return; }
            let i = 0;
            (function step() {
              if (!alive || my !== token) { res(false); return; }
              i += 1; text.textContent = msg.slice(0, i);
              if (i < msg.length) api.later(step, 22); else { wrap.classList.remove("is-talking"); res(true); }
            })();
          });
        }
        function react(mood) {
          const m = MOODS[mood] || MOODS.happy;
          avatar.classList.remove("d4-jump", "d4-sway", "d4-pulse", "d4-spin"); void avatar.offsetWidth; avatar.classList.add(m.anim);
          maskEl.textContent = m.mask; maskEl.classList.remove("pop"); void maskEl.offsetWidth; maskEl.classList.add("pop");
          m.run(S);
        }
        function button(label, cls, fn) {
          const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = label; b.addEventListener("click", fn); return b;
        }
        async function ask(i) {
          locked = false; opts.innerHTML = ""; setDots(i);
          const q = questions[i]; await say(q.ask); if (!alive) return;
          q.options.forEach((o) => {
            const b = button(o.label, "d4-g-opt", () => choose(i, o, b)); opts.appendChild(b);
          });
          const first = opts.querySelector("button"); if (first) first.focus({ preventScroll: true });
        }
        async function choose(i, o, btn) {
          if (locked) return; locked = true;
          [...opts.children].forEach((b) => { b.disabled = true; b.classList.toggle("is-chosen", b === btn); });
          react(o.mood);
          await wait(500); if (!alive) return;
          await say(o.reply); if (!alive) return;
          await wait(500); if (!alive) return;
          const last = i >= questions.length - 1;
          opts.innerHTML = "";
          const next = button(last ? "Despedirme ✦" : "Siguiente ▸", "d4-g-next", () => (last ? bye() : ask(i + 1)));
          opts.appendChild(next); next.focus({ preventScroll: true });
        }
        async function bye() {
          opts.innerHTML = ""; setDots(questions.length); react("love");
          await say(cfg.farewell); if (!alive) return;
          S.shoot(S.W * 0.5, S.H * 0.9, -Math.PI / 2, 80, 0.9, 820);
          const end = button("Cerrar el telón ✕", "d4-g-next", () => api.finish()); opts.appendChild(end); end.focus({ preventScroll: true });
        }
        (async () => { await wait(700); if (!alive) return; react("happy"); await say(cfg.greeting); if (!alive) return; await wait(450); ask(0); })();
        return () => { alive = false; token++; if ("speechSynthesis" in window) window.speechSynthesis.cancel(); };
      }
    });
  };


  /* ================================================================ 🎵 CANCIÓN DEL DÍA 4 (cuadro de música al final de la casilla) */
  /* Datos en content.js > día 4 > musicPlayer { src, titulo, frases[], final, finalAntes }. app.js crea la caja y llama a esta función.
   * Las frases aparecen según el segundo de la canción (t negativo = segundos antes del final); "final" es la frase grande de cierre. */
  const CANCION_RESPALDO = { src: "media/musica/enamorado-dia4.mp3", titulo: "Until I Found You (Español) · Stephen Sanchez", frases: [], final: "", finalAntes: 3.5 };
  const cancion = {
    audio: null, cfg: null, ui: null, pausoFondo: "", vuelta: 0,
    get reps() { return Math.max(1, (this.cfg && this.cfg.repeticiones) | 0 || 1); },
    get sonando() { return !!this.audio && !this.audio.paused; },
    silenciarFondo() {                                   // la música de fondo se pausa mientras suena la canción
      const fondo = document.getElementById("backgroundMusicPlayer");
      if (fondo && !fondo.paused) { fondo.pause(); this.pausoFondo = "audio"; return; }
      const frame = document.querySelector("#youtubePlayerSlot iframe");
      if (frame && frame.contentWindow) { frame.contentWindow.postMessage(JSON.stringify({ event: "command", func: "pauseVideo", args: "" }), "*"); this.pausoFondo = "youtube"; }
    },
    reanudarFondo() {
      if (this.pausoFondo === "audio") { const f = document.getElementById("backgroundMusicPlayer"); if (f) f.play().catch(() => {}); }
      else if (this.pausoFondo === "youtube") { const fr = document.querySelector("#youtubePlayerSlot iframe"); if (fr && fr.contentWindow) fr.contentWindow.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: "" }), "*"); }
      this.pausoFondo = "";
    },
    obtener(cfg) {                                       // se crea al primer play: no descarga la canción al abrir la página
      if (!this.audio || this.cfg.src !== cfg.src) {
        if (this.audio) this.audio.pause();
        this.cfg = cfg; this.audio = new Audio(cfg.src); this.audio.preload = "auto";
        ["timeupdate", "loadedmetadata", "durationchange", "seeked"].forEach((ev) => this.audio.addEventListener(ev, () => this.pintar()));
        // Al terminar NO vuelve la música de fondo: se queda en silencio con la pregunta final en pantalla.
        // Si la carta necesita más tiempo, la canción se repite (cfg.repeticiones) y las frases siguen una sola línea de tiempo.
        this.audio.addEventListener("ended", () => {
          if (this.vuelta < this.reps - 1) { this.vuelta++; this.audio.currentTime = 0; this.audio.play().catch(() => this.pintar("error")); this.pintar(); }
          else this.pintar("fin");
        });
        this.audio.addEventListener("error", () => this.pintar("error"));
      }
      return this.audio;
    },
    async play(cfg) {
      const a = this.obtener(cfg); this.pintar("carga");
      if (this.vuelta >= this.reps - 1 && (a.ended || (isFinite(a.duration) && a.currentTime >= a.duration - 0.2))) { a.currentTime = 0; this.vuelta = 0; }
      try { await a.play(); } catch (e) { this.pintar("error"); return; }
      this.silenciarFondo(); this.pintar();
    },
    pause() { if (this.audio) this.audio.pause(); this.reanudarFondo(); this.pintar(); },
    cerrar() { if (this.audio) this.audio.pause(); this.reanudarFondo(); },   // al cerrar la casilla
    pintar(modo) { if (this.ui) this.ui(modo); }
  };
  window.cancionDia4 = cancion;

  window.activarReproductorCancion = function (box, datos) {
    if (!box) return;
    const cfg = Object.assign({}, CANCION_RESPALDO, datos || {});
    cancion.vuelta = 0; cfg.repeticiones = Math.max(1, Number(cfg.repeticiones) || 1);
    if (cancion.audio) { cancion.audio.pause(); cancion.audio.currentTime = 0; }   // al reabrir la casilla empieza de cero
    box.innerHTML = `
      <div class="d4m-foto" aria-hidden="true"></div>
      <div class="d4m-escenario" aria-live="polite"><span class="d4m-nota" aria-hidden="true">♪</span><p class="d4m-frase"></p><div class="d4m-corazones" aria-hidden="true"></div></div>
      <p class="d4m-label">♫ MÚSICA PARA ESTE DÍA ♫</p>
      <p class="d4m-title"></p>
      <div class="d4m-row">
        <button type="button" class="d4m-btn" aria-pressed="false" aria-label="Reproducir la canción">▶</button>
        <input type="range" class="d4m-seek" min="0" max="1000" value="0" step="1" aria-label="Posición de la canción" disabled>
        <span class="d4m-time">0:00 / 0:00</span>
      </div>
      <p class="d4m-status" role="status" aria-live="polite">Pulsa ▶ para escuchar la canción.</p>`;
    const $ = (q) => box.querySelector(q);
    const btn = $(".d4m-btn"), seek = $(".d4m-seek"), time = $(".d4m-time"), status = $(".d4m-status");
    const escenario = $(".d4m-escenario"), fraseEl = $(".d4m-frase"), corazones = $(".d4m-corazones");
    $(".d4m-title").textContent = cfg.titulo;
    const fotoEl = $(".d4m-foto"); if (cfg.foto && cfg.foto.src) fotoEl.style.backgroundImage = `url("${cfg.foto.src}")`;   // foto que aparece suavemente desde cfg.foto.desde (segundo de la línea de tiempo)
    for (let i = 0; i < 14; i++) {                          // corazones que suben detrás de la pregunta final
      const h = document.createElement("i"); h.textContent = i % 3 ? "♥" : "♡";
      h.style.cssText = `left:${6 + Math.random() * 88}%;font-size:${14 + Math.random() * 20}px;animation-delay:${(Math.random() * 5).toFixed(2)}s;animation-duration:${(4.5 + Math.random() * 3.5).toFixed(2)}s`;
      corazones.appendChild(h);
    }
    const fmt = (v) => { v = isFinite(v) ? Math.max(0, Math.floor(v)) : 0; return Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0"); };

    /* Qué frase toca según el segundo actual (se calcula siempre desde el tiempo, así también funciona al adelantar o retroceder). */
    let clave = "";
    const mostrar = (k, texto, tipo) => {
      if (k === clave) return; clave = k;
      if (!texto) { escenario.classList.remove("is-in"); box.classList.remove("is-final"); return; }
      escenario.dataset.tipo = tipo; box.classList.toggle("is-final", tipo === "final");
      fraseEl.textContent = "";
      texto.split(" ").forEach((p, i) => {
        const w = document.createElement("span"); w.className = "d4m-w"; w.textContent = p; w.style.transitionDelay = (i * (tipo === "s" ? 0.2 : tipo === "c" ? 0.07 : 0.14)) + "s";
        fraseEl.append(w, document.createTextNode(" "));
      });
      escenario.classList.remove("is-in"); void escenario.offsetWidth; escenario.classList.add("is-in");
    };
    const elegirFrase = (cur, dur) => {
      if (dur && cfg.final && cur >= dur - (cfg.finalAntes == null ? 3.5 : cfg.finalAntes)) return mostrar("final", cfg.final, "final");
      const lista = cfg.frases || []; let idx = -1;
      lista.forEach((f, i) => { const at = f.t < 0 ? dur + f.t : f.t; if ((f.t >= 0 || dur) && at <= cur && (idx < 0 || at >= (lista[idx].t < 0 ? dur + lista[idx].t : lista[idx].t))) idx = i; });
      if (idx >= 0) {
        const f = lista[idx], at = f.t < 0 ? dur + f.t : f.t;
        if (f.fija || cur - at < (f.dur || (f.tipo === "g" ? 6.5 : 3.6))) return mostrar("f" + idx, f.texto, f.tipo === "g" ? "g" : f.tipo === "c" ? "c" : "s");
      }
      mostrar("", "");
    };

    let dragging = false;
    cancion.ui = (modo) => {
      const a = cancion.audio, mine = a && cancion.cfg && cancion.cfg.src === cfg.src;
      const una = mine && isFinite(a.duration) ? a.duration : 0, reps = cancion.reps;
      const dur = una * reps, cur = mine ? Math.min(dur, cancion.vuelta * una + a.currentTime) : 0, on = !!mine && !a.paused;
      btn.textContent = on ? "❚❚" : "▶"; btn.setAttribute("aria-pressed", String(on)); btn.setAttribute("aria-label", on ? "Pausar la canción" : "Reproducir la canción");
      box.classList.toggle("is-playing", on);
      box.classList.toggle("has-foto", !!(cfg.foto && cfg.foto.src) && mine && (on || cur > 0) && cur >= (cfg.foto.desde || 0));
      seek.disabled = !dur; if (!dragging) seek.value = dur ? String(Math.round((cur / dur) * 1000)) : "0";
      time.textContent = fmt(cur) + " / " + fmt(dur);
      if (mine && (on || cur > 0)) elegirFrase(modo === "fin" && dur ? dur : cur, dur); else mostrar("", "");
      status.textContent = modo === "error" ? "No se pudo reproducir el audio. Revisa que exista " + cfg.src + "."
        : modo === "carga" ? "Cargando la canción…"
        : modo === "fin" || (dur && cur >= dur - 0.2) ? "Terminó. Pulsa ▶ para volver a escucharla."
        : on ? "Sonando… disfrútala con calma." : cur > 0 ? "En pausa. Pulsa ▶ para continuar." : "Pulsa ▶ para escuchar la canción.";
    };
    btn.addEventListener("click", () => { if (cancion.sonando && cancion.cfg.src === cfg.src) cancion.pause(); else cancion.play(cfg); });
    seek.addEventListener("pointerdown", () => { dragging = true; });
    seek.addEventListener("input", () => {
      const a = cancion.audio; if (!a || !isFinite(a.duration)) return;
      const total = a.duration * cancion.reps, t = (Number(seek.value) / 1000) * total;
      cancion.vuelta = Math.min(cancion.reps - 1, Math.floor(t / a.duration)); a.currentTime = Math.min(a.duration, t - cancion.vuelta * a.duration);
      time.textContent = fmt(t) + " / " + fmt(total);
    });
    seek.addEventListener("change", () => { dragging = false; });
    cancion.ui();
  };

  /* ================================================================ escena de la casilla (animaciones en reposo) */
  /* app.js llama a esta función al crear la escena del día 4. Solo añade marcas y confeti ambiental. */
  window.decorarEscenaDia4 = function (stage) {
    if (!stage) return;
    const core = stage.querySelector(".diorama-core"); if (core) core.dataset.dia4 = "carpa";
    ["globo", "mascaras", "campana", "estrella"].forEach((name, i) => { const p = stage.querySelector(".scene-prop-" + (i + 1)); if (p) p.dataset.dia4 = name; });
    const guest = stage.querySelector(".scene-guest"); if (guest) guest.dataset.dia4 = "gangle";
    if (REDUCED) return;
    const layer = document.createElement("div"); layer.className = "d4-ambient"; layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 16; i++) {
      const s = document.createElement("i");
      s.style.cssText = `left:${rand(4, 96).toFixed(1)}%;--d:${rand(6, 12).toFixed(1)}s;--w:${rand(0, 8).toFixed(1)}s;--c:${pick(CONFETTI)};--sz:${rand(4, 8).toFixed(0)}px;--dx:${rand(-26, 26).toFixed(0)}px`;
      layer.appendChild(s);
    }
    stage.appendChild(layer);
  };

  /* Que "Cerrar" de effects.js (y cerrar la casilla) también cierre las escenas del día 4 */
  prevStop = FX.stopAll || null;
  FX.stopAll = function () { closeCurrent(); if (prevStop) prevStop(); };
})();
