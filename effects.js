/* Efectos especiales de las escenas (Entrega 13).
 * Cada efecto tiene su propio ambiente:
 *   ❤️ corazón cohete  -> pueblo nevado de noche con fuegos artificiales lejanos
 *   🦋 mariposa        -> jardín encantado al atardecer con luciérnagas
 *   💫 meteoritos      -> montañas nevadas bajo la Vía Láctea (como la portada)
 *   🌼 flor            -> floripondio en un árbol tropical (escena 3D)
 *   Jax                -> escenario de circo (escena 3D)
 * Los textos se editan en content.js (día 2, propiedad "effects"). */
(function () {
  "use strict";
  const FX = {};
  window.ValeryFX = FX;

  let canvas = null, ctx = null, W = 0, H = 0, DPR = 1, raf = 0, last = 0, skipBtn = null;
  const actors = new Set();
  const phraseEls = new Set();
  const timers = new Set();
  let busy = false;
  let scene3dPromise = null;

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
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
    } catch (e) { /* sin audio */ }
  }
  function boom() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const len = audioCtx.sampleRate * 0.6, buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = audioCtx.createBufferSource(), f = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
      src.buffer = buf; f.type = "lowpass"; f.frequency.value = 900; g.gain.value = 0.25;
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
      skipBtn = document.createElement("button");
      skipBtn.type = "button"; skipBtn.className = "fx-skip"; skipBtn.textContent = "✕ Cerrar";
      skipBtn.addEventListener("click", () => FX.stopAll());
      document.body.appendChild(skipBtn);
      window.addEventListener("resize", resize);
    }
    resize();
  }
  function setSkip(on) { if (skipBtn) skipBtn.classList.toggle("is-on", !!on); }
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
    else { raf = 0; ctx.clearRect(0, 0, W, H); busy = false; setSkip(false); }
  }
  function begin() { busy = true; ensureCanvas(); setSkip(true); }
  function addActor(actor) {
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
    const o = Object.assign({ hold: 4600, fade: 3200, cls: "" }, opts || {});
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

  /* ---------- dibujo básico ---------- */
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
  function glowDot(c, x, y, r, rgb, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.4, `rgba(${rgb},${a * 0.35})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  function drawButterfly(c, x, y, ang, flap, size, alpha) {
    c.save(); c.translate(x, y); c.rotate(ang + Math.PI / 2); c.globalAlpha = alpha;
    const fl = 0.2 + 0.8 * Math.abs(Math.cos(flap));
    c.shadowColor = "#ff9be0"; c.shadowBlur = 30;
    for (const side of [1, -1]) {
      c.save(); c.scale(side * fl, 1);
      const g = c.createRadialGradient(size * 0.3, -size * 0.4, 2, size * 0.3, -size * 0.4, size * 1.4);
      g.addColorStop(0, "#fff0fb"); g.addColorStop(0.35, "#ff8ed0"); g.addColorStop(0.75, "#9a6bff"); g.addColorStop(1, "#4b36c9");
      c.fillStyle = g; c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, -2);
      c.bezierCurveTo(size * 0.2, -size * 1.35, size * 1.3, -size * 1.2, size * 1.08, -size * 0.15);
      c.bezierCurveTo(size * 0.9, size * 0.2, size * 0.3, size * 0.1, 0, 0); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(size * 0.5, size * 0.1, size * 1.0, size * 0.35, size * 0.8, size * 0.85);
      c.bezierCurveTo(size * 0.55, size * 1.2, size * 0.15, size * 0.8, 0, size * 0.1); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,.6)";
      c.beginPath(); c.arc(size * 0.62, -size * 0.5, size * 0.13, 0, 7); c.fill();
      c.beginPath(); c.arc(size * 0.5, size * 0.5, size * 0.08, 0, 7); c.fill();
      c.restore();
    }
    c.shadowBlur = 0;
    c.fillStyle = "#2b1838"; c.beginPath(); c.ellipse(0, 0, 3.4, size * 0.58, 0, 0, 7); c.fill();
    c.strokeStyle = "#2b1838"; c.lineWidth = 1.6; c.beginPath();
    c.moveTo(0, -size * 0.52); c.quadraticCurveTo(-size * 0.25, -size * 0.98, -size * 0.42, -size * 0.92);
    c.moveTo(0, -size * 0.52); c.quadraticCurveTo(size * 0.25, -size * 0.98, size * 0.42, -size * 0.92); c.stroke();
    c.restore();
  }

  /* =========================================================
   * FONDOS AMBIENTALES (se dibujan una vez y luego se animan)
   * ========================================================= */
  function newLayer() {
    const off = document.createElement("canvas");
    off.width = Math.floor(W * DPR); off.height = Math.floor(H * DPR);
    const c = off.getContext("2d");
    c.scale(DPR, DPR);
    return { off, c };
  }
  function makeSnow(n, speed) {
    const f = [];
    for (let i = 0; i < n; i++) f.push({ x: rand(0, W), y: rand(0, H), r: rand(0.8, 3.2), vy: rand(28, 78) * speed, vx: rand(-12, 12), ph: rand(0, 6.28) });
    return f;
  }
  function stepSnow(f, dt, t) {
    f.forEach((p) => {
      p.y += p.vy * dt; p.x += (p.vx + Math.sin(t * 1.2 + p.ph) * 16) * dt;
      if (p.y > H + 6) { p.y = -6; p.x = rand(0, W); }
      if (p.x < -6) p.x = W + 6; if (p.x > W + 6) p.x = -6;
    });
  }
  function drawSnow(c, f, k) {
    c.fillStyle = "#fff";
    f.forEach((p) => { c.globalAlpha = k * (0.4 + 0.5 * (p.r / 3.2)); c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); });
    c.globalAlpha = 1;
  }
  function skyGradient(c, stops) {
    const g = c.createLinearGradient(0, 0, 0, H);
    stops.forEach(([p, col]) => g.addColorStop(p, col));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function scatterStars(c, n, maxY, minA) {
    for (let i = 0; i < n; i++) {
      c.globalAlpha = rand(minA || 0.35, 1); c.fillStyle = Math.random() < 0.15 ? "#ffe9c8" : "#ffffff";
      c.beginPath(); c.arc(rand(0, W), rand(0, maxY), rand(0.4, 1.5), 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  }
  function pineTree(c, x, base, h, body, snow) {
    const w = h * 0.42;
    for (let i = 0; i < 4; i++) {
      const y0 = base - h * (0.18 + i * 0.22), ww = w * (1 - i * 0.2), hh = h * 0.34;
      c.fillStyle = body; c.beginPath(); c.moveTo(x - ww, y0); c.lineTo(x, y0 - hh); c.lineTo(x + ww, y0); c.closePath(); c.fill();
      c.fillStyle = snow; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(x - ww * 0.55, y0 - hh * 0.45); c.lineTo(x, y0 - hh); c.lineTo(x + ww * 0.55, y0 - hh * 0.45);
      c.quadraticCurveTo(x, y0 - hh * 0.3, x - ww * 0.55, y0 - hh * 0.45); c.fill(); c.globalAlpha = 1;
    }
    c.fillStyle = "#1b1020"; c.fillRect(x - w * 0.07, base - h * 0.1, w * 0.14, h * 0.12);
  }

  /* --- Pueblo nevado de noche (corazón cohete) --- */
  function townBackdrop() {
    const s = clamp(H / 700, 0.7, 1.6);
    const { off, c } = newLayer();
    skyGradient(c, [[0, "#060416"], [0.4, "#1a0c34"], [0.72, "#55204f"], [1, "#c25f5d"]]);
    scatterStars(c, 150, H * 0.6, 0.35);
    const mx = W * 0.82, my = H * 0.17;
    glowDot(c, mx, my, 150 * s, "255,236,200", 0.5);
    c.fillStyle = "#fff3d6"; c.beginPath(); c.arc(mx, my, 24 * s, 0, 7); c.fill();
    c.fillStyle = "rgba(255,224,170,.5)"; c.beginPath(); c.arc(mx - 8 * s, my - 4 * s, 6 * s, 0, 7); c.fill();
    c.fillStyle = "#26123f"; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 14) c.lineTo(x, H * 0.7 - 46 * s * (0.5 + 0.5 * Math.sin(x * 0.006 + 1)) - 22 * s * Math.sin(x * 0.017));
    c.lineTo(W, H); c.closePath(); c.fill();
    const base = H * 0.86, lit = [];
    let x = -12; const cols = ["#150a26", "#1b0e2e", "#120820", "#1f1032"];
    while (x < W + 20) {
      const bw = rand(48, 96) * s, bh = rand(64, 160) * s, col = pick(cols), roof = rand(22, 46) * s;
      c.fillStyle = col; c.fillRect(x, base - bh, bw, bh);
      c.beginPath(); c.moveTo(x - 5, base - bh); c.lineTo(x + bw / 2, base - bh - roof); c.lineTo(x + bw + 5, base - bh); c.closePath(); c.fill();
      c.strokeStyle = "#dfe6ff"; c.lineWidth = 4 * s; c.lineJoin = "round";
      c.beginPath(); c.moveTo(x - 5, base - bh); c.lineTo(x + bw / 2, base - bh - roof); c.lineTo(x + bw + 5, base - bh); c.stroke();
      c.fillStyle = col; c.fillRect(x + bw * 0.7, base - bh - roof * 0.9, 8 * s, roof * 0.7);
      const ww = 9 * s, wh = 12 * s;
      for (let wy = base - bh + 14 * s; wy < base - 20 * s; wy += 26 * s) for (let wx = x + 10 * s; wx < x + bw - ww - 4 * s; wx += 22 * s) {
        const on = Math.random() < 0.55;
        c.fillStyle = on ? "#ffd27a" : "#2b1d3d"; c.fillRect(wx, wy, ww, wh);
        if (on) lit.push({ x: wx + ww / 2, y: wy + wh / 2, ph: rand(0, 6.28) });
      }
      x += bw + rand(2, 10) * s;
    }
    const g2 = c.createLinearGradient(0, base, 0, H); g2.addColorStop(0, "#4a3d6e"); g2.addColorStop(1, "#150d28");
    c.fillStyle = g2; c.fillRect(0, base, W, H - base);
    for (let i = 0; i < 14; i++) { c.fillStyle = "rgba(230,236,255,.2)"; c.beginPath(); c.ellipse(rand(0, W), base + rand(4, H - base), rand(60, 160) * s, rand(5, 12) * s, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 9; i++) pineTree(c, rand(0, W), H + 8 * s, rand(120, 230) * s, "#0b2a2d", "#e8eeff");
    const bulbs = [], y0 = H * 0.09, sag = 44 * s, step = 40 * s, bc = ["255,80,110", "255,210,90", "110,220,255", "170,255,150", "255,150,230"];
    c.strokeStyle = "#0a0614"; c.lineWidth = 2; c.beginPath();
    for (let xx = 0; xx <= W; xx += 8) { const yy = y0 + sag * Math.sin((Math.PI * xx) / W); xx === 0 ? c.moveTo(xx, yy) : c.lineTo(xx, yy); }
    c.stroke();
    for (let xx = step / 2, i = 0; xx < W; xx += step, i++) bulbs.push({ x: xx, y: y0 + sag * Math.sin((Math.PI * xx) / W) + 6, rgb: bc[i % bc.length], ph: rand(0, 6.28) });
    const snow = makeSnow(Math.min(120, Math.floor(W / 9)), 1), bursts = [];
    let t = 0, nextBurst = 0.5, flash = 0;
    return {
      flash(v) { flash = v; },
      update(dt) {
        t += dt; stepSnow(snow, dt, t);
        nextBurst -= dt;
        if (nextBurst <= 0) {
          nextBurst = rand(0.9, 1.9);
          const n = 36, rgb = pick(bc), cx = rand(W * 0.1, W * 0.9), cy = rand(H * 0.18, H * 0.5), sp = rand(40, 85) * s;
          bursts.push({ cx, cy, age: 0, max: 1.6, rgb, pts: Array.from({ length: n }, (_, i) => ({ a: (i / n) * 6.283 + rand(-0.1, 0.1), v: sp * rand(0.7, 1.1) })) });
        }
        for (let i = bursts.length - 1; i >= 0; i--) { bursts[i].age += dt; if (bursts[i].age > bursts[i].max) bursts.splice(i, 1); }
      },
      draw(cx, k) {
        cx.globalAlpha = k; cx.drawImage(off, 0, 0, W, H); cx.globalAlpha = 1;
        cx.globalCompositeOperation = "lighter";
        lit.forEach((w) => { cx.globalAlpha = k * (0.12 + 0.1 * Math.sin(t * 2 + w.ph)); glowDot(cx, w.x, w.y, 14 * s, "255,200,120", 0.5); });
        bulbs.forEach((b) => { glowDot(cx, b.x, b.y, 11 * s, b.rgb, k * (0.55 + 0.45 * Math.sin(t * 3 + b.ph))); });
        bursts.forEach((b) => {
          const u = b.age / b.max, al = k * (1 - u) * 0.9;
          b.pts.forEach((p) => { cx.fillStyle = `rgba(${b.rgb},${al})`; cx.beginPath(); cx.arc(b.cx + Math.cos(p.a) * p.v * b.age * 2.2, b.cy + Math.sin(p.a) * p.v * b.age * 2.2 + 30 * b.age * b.age, 1.6, 0, 7); cx.fill(); });
        });
        if (flash > 0.01) { cx.globalAlpha = flash * k; cx.fillStyle = "rgba(255,190,225,.55)"; cx.fillRect(0, 0, W, H); }
        cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
        drawSnow(cx, snow, k);
      }
    };
  }

  /* --- Jardín encantado al atardecer (mariposa) --- */
  function gardenBackdrop() {
    const s = clamp(H / 700, 0.7, 1.6);
    const { off, c } = newLayer();
    skyGradient(c, [[0, "#070a22"], [0.3, "#171d54"], [0.55, "#4f3a82"], [0.76, "#c9809f"], [1, "#f1b28f"]]);
    scatterStars(c, 90, H * 0.45, 0.3);
    glowDot(c, W * 0.2, H * 0.2, 170 * s, "255,240,215", 0.55);
    c.fillStyle = "#fff6e2"; c.beginPath(); c.arc(W * 0.2, H * 0.2, 30 * s, 0, 7); c.fill();
    const hills = [["#2f2f6a", 0.58, 38], ["#1f3566", 0.66, 34], ["#10303f", 0.74, 30]];
    hills.forEach(([col, yy, amp], i) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W; x += 12) c.lineTo(x, H * yy - amp * s * (0.5 + 0.5 * Math.sin(x * (0.004 + i * 0.002) + i * 2)) - 14 * s * Math.sin(x * 0.015 + i));
      c.lineTo(W, H); c.closePath(); c.fill();
    });
    const g2 = c.createLinearGradient(0, H * 0.72, 0, H); g2.addColorStop(0, "#0e3a38"); g2.addColorStop(1, "#04161a");
    c.fillStyle = g2; c.fillRect(0, H * 0.74, W, H * 0.26);
    c.lineCap = "round";
    for (let i = 0; i < 900; i++) {
      const x = rand(0, W), y = rand(H * 0.74, H), hgt = rand(26, 110) * s * (0.5 + (y / H) * 0.9), bend = rand(-18, 18) * s;
      c.strokeStyle = `rgba(${(20 + Math.random() * 30) | 0},${(90 + Math.random() * 90) | 0},${(70 + Math.random() * 50) | 0},${rand(0.5, 0.95)})`;
      c.lineWidth = rand(1, 2.4);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + bend * 0.3, y - hgt * 0.6, x + bend, y - hgt); c.stroke();
    }
    const pal = ["255,143,196", "201,160,255", "255,226,122", "159,227,255", "255,154,122"], glowers = [];
    for (let i = 0; i < 60; i++) {
      const y = rand(H * 0.76, H * 0.98), sc = (0.55 + (y / H) * 0.9) * s, x = rand(0, W), rgb = pick(pal), stem = rand(30, 90) * sc;
      c.strokeStyle = "#0f5a40"; c.lineWidth = 2.2 * sc; c.beginPath(); c.moveTo(x, y + stem); c.quadraticCurveTo(x + rand(-10, 10) * sc, y + stem * 0.5, x, y); c.stroke();
      glowDot(c, x, y, 30 * sc, rgb, 0.35);
      c.fillStyle = `rgba(${rgb},.95)`;
      for (let p = 0; p < 6; p++) { c.save(); c.translate(x, y); c.rotate((p / 6) * 6.283); c.beginPath(); c.ellipse(0, -9 * sc, 4.6 * sc, 10 * sc, 0, 0, 7); c.fill(); c.restore(); }
      c.fillStyle = "#fff2b0"; c.beginPath(); c.arc(x, y, 3.8 * sc, 0, 7); c.fill();
      if (i % 3 === 0) glowers.push({ x, y, sc, rgb, ph: rand(0, 6.28) });
    }
    const flies = Array.from({ length: 55 }, () => ({ x: rand(0, W), y: rand(H * 0.3, H * 0.95), ph: rand(0, 6.28), sp: rand(0.2, 0.7), r: rand(2, 4.2) }));
    const petals = Array.from({ length: 16 }, () => ({ x: rand(0, W), y: rand(-H * 0.2, H), ph: rand(0, 6.28), vy: rand(14, 34), rot: rand(0, 6.28) }));
    let t = 0;
    return {
      flash() {},
      update(dt) {
        t += dt;
        flies.forEach((f) => { f.x += Math.cos(t * f.sp + f.ph) * 18 * dt; f.y += Math.sin(t * f.sp * 1.3 + f.ph) * 14 * dt; if (f.x < -20) f.x = W + 20; if (f.x > W + 20) f.x = -20; });
        petals.forEach((p) => { p.y += p.vy * dt; p.x += Math.sin(t + p.ph) * 22 * dt; p.rot += dt; if (p.y > H + 20) { p.y = -20; p.x = rand(0, W); } });
      },
      draw(cx, k) {
        cx.globalAlpha = k; cx.drawImage(off, 0, 0, W, H); cx.globalAlpha = 1;
        cx.globalCompositeOperation = "lighter";
        glowers.forEach((g) => glowDot(cx, g.x, g.y, 46 * g.sc, g.rgb, k * (0.22 + 0.16 * Math.sin(t * 1.6 + g.ph))));
        flies.forEach((f) => { glowDot(cx, f.x, f.y, f.r * 7, "255,244,150", k * (0.45 + 0.45 * Math.sin(t * 2.4 + f.ph))); });
        cx.globalCompositeOperation = "source-over";
        petals.forEach((p) => { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = k * 0.75; cx.fillStyle = "#ffb8d8"; cx.beginPath(); cx.ellipse(0, 0, 4, 8, 0, 0, 7); cx.fill(); cx.restore(); });
        cx.globalAlpha = 1;
      }
    };
  }

  /* --- Montañas nevadas bajo la Vía Láctea (meteoritos, como la portada) --- */
  function mountainsBackdrop() {
    const s = clamp(H / 700, 0.7, 1.6);
    const { off, c } = newLayer();
    skyGradient(c, [[0, "#01020b"], [0.45, "#060c2a"], [0.78, "#14214f"], [1, "#2b3f7a"]]);
    const ang = -0.5;
    for (let i = 0; i < 50; i++) {
      const u = i / 49, cx0 = W * (0.05 + 0.9 * u), cy0 = H * (0.78 - 0.7 * u);
      glowDot(c, cx0 + rand(-30, 30), cy0 + rand(-30, 30), rand(70, 190) * s, pick(["150,175,255", "225,205,255", "180,210,255"]), rand(0.035, 0.07));
    }
    scatterStars(c, 260, H * 0.75, 0.25);
    for (let i = 0; i < 520; i++) {
      const u = Math.random(), x = W * (0.05 + 0.9 * u) + (Math.random() + Math.random() - 1) * 140 * s, y = H * (0.78 - 0.7 * u) + (Math.random() + Math.random() - 1) * 120 * s;
      c.globalAlpha = rand(0.25, 0.9); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, rand(0.3, 1.1), 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    const bright = [];
    for (let i = 0; i < 12; i++) { const b = { x: rand(0, W), y: rand(0, H * 0.5), r: rand(1.4, 2.6), ph: rand(0, 6.28) }; bright.push(b); }
    const ridge = (baseY, amp, f1, f2, seed, col, snowCol, snowThr) => {
      const pts = [];
      for (let x = -10; x <= W + 10; x += 8) {
        const y = baseY - amp * (0.52 * Math.abs(Math.sin(x * f1 + seed)) + 0.3 * Math.abs(Math.sin(x * f2 + seed * 2.1)) + 0.12 * Math.sin(x * 0.09 + seed * 5) + 0.06 * Math.random());
        pts.push([x, y]);
      }
      c.beginPath(); c.moveTo(-10, H); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(W + 10, H); c.closePath(); c.fillStyle = col; c.fill();
      if (snowCol) {
        c.save(); c.clip();
        c.beginPath(); c.moveTo(-10, 0); c.lineTo(W + 10, 0);
        for (let x = W + 10; x >= -10; x -= 8) c.lineTo(x, baseY - amp * snowThr + 10 * s * Math.sin(x * 0.06 + seed) + 7 * s * Math.sin(x * 0.19));
        c.closePath(); c.fillStyle = snowCol; c.fill(); c.restore();
      }
    };
    ridge(H * 0.76, 330 * s, 0.0042, 0.0095, 1.3, "#1c2a58", "rgba(214,228,255,.9)", 0.56);
    ridge(H * 0.84, 250 * s, 0.0058, 0.012, 4.1, "#0f1a3b", "rgba(180,200,245,.8)", 0.62);
    ridge(H * 0.92, 160 * s, 0.008, 0.017, 7.7, "#070d22", null, 0);
    for (let i = 0; i < 16; i++) pineTree(c, rand(0, W), H + 6 * s, rand(110, 250) * s, "#040c18", "#dbe6ff");
    const snow = makeSnow(Math.min(170, Math.floor(W / 7)), 1.1);
    let t = 0;
    return {
      flash() {},
      update(dt) { t += dt; stepSnow(snow, dt, t); },
      draw(cx, k) {
        cx.globalAlpha = k; cx.drawImage(off, 0, 0, W, H); cx.globalAlpha = 1;
        cx.globalCompositeOperation = "lighter";
        for (let b = 0; b < 3; b++) {
          cx.beginPath(); cx.moveTo(0, H * (0.2 + b * 0.05));
          for (let x = 0; x <= W; x += 16) cx.lineTo(x, H * (0.2 + b * 0.05) + Math.sin(x * 0.006 + t * (0.35 + b * 0.1) + b) * 34 * s + Math.sin(x * 0.015 + t * 0.6) * 12 * s);
          cx.lineTo(W, H * 0.5); cx.lineTo(0, H * 0.5); cx.closePath();
          const g = cx.createLinearGradient(0, H * 0.15, 0, H * 0.5); g.addColorStop(0, `rgba(${b === 1 ? "170,120,255" : "110,255,200"},${0.1 * k})`); g.addColorStop(1, "rgba(60,120,255,0)");
          cx.fillStyle = g; cx.fill();
        }
        bright.forEach((b) => { const a = k * (0.55 + 0.45 * Math.sin(t * 2 + b.ph)); glowDot(cx, b.x, b.y, b.r * 7, "210,225,255", a); });
        cx.globalCompositeOperation = "source-over";
        drawSnow(cx, snow, k);
      }
    };
  }

  /* =========================================================
   * 1) CORAZÓN COHETE
   * ========================================================= */
  FX.heart = function (fx, originEl) {
    if (busy) return; begin();
    const phrase = (fx && fx.heartPhrase) || "Eres la razón de muchas de mis sonrisas, Valery.";
    const o = originOf(originEl);
    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.42 };
    const u = clamp(Math.min(W, H) / 640, 0.85, 1.7);
    const bd = townBackdrop();
    const parts = [];
    let t = 0, tB = 0, phase = "fly", ring = 0, shown = false;
    const dur = 2.1, endAfter = 8.6, fadeOutLen = 2.2;
    const colors = ["#ff4d7d", "#ff8fb3", "#ffd166", "#ff6b6b", "#fff1c9", "#ff9ee0"];
    const extra = [{ at: 0.5, dx: -0.28, dy: -0.1 }, { at: 0.95, dx: 0.3, dy: 0.06 }, { at: 1.45, dx: -0.15, dy: 0.18 }, { at: 1.9, dx: 0.2, dy: -0.2 }];
    const burst = (x, y, n, spd, size) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = rand(0.25, 1) * spd;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: rand(1.2, 2.3), size: rand(1.6, 4.2) * size * u,
          color: pick(colors), kind: i % 6 === 0 ? "heart" : (i % 9 === 0 ? "star" : "dot"), g: 140 });
      }
    };
    tone(180, 0, dur, "sawtooth", 0.035, 900);
    const a = {
      x: o.x, y: o.y, size: 20 * u,
      update(dt) {
        t += dt; bd.update(dt);
        if (phase === "fly") {
          const k = clamp(t / dur, 0, 1), e = k * k * (1.4 - 0.4 * k);
          this.x = o.x + (target.x - o.x) * e + Math.sin(k * 11) * 20 * u * (1 - k);
          this.y = o.y + (target.y - o.y) * e;
          this.size = (20 + 26 * k) * u;
          for (let i = 0; i < 4; i++) {
            parts.push({ x: this.x + rand(-6, 6) * u, y: this.y + this.size * 0.45, vx: rand(-30, 30), vy: rand(40, 150), life: 0, max: rand(0.5, 1.1),
              size: rand(2, 5.5) * u, color: pick(colors.slice(0, 4)), kind: "dot", g: 0 });
          }
          if (k >= 1) {
            phase = "boom"; tB = 0; boom(); bd.flash(1);
            burst(target.x, target.y, 300, 560 * u, 1.2);
            showPhrase(phrase, { hold: 5200, fade: 3200 });
            later(() => tone(784, 0, 0.9, "sine", 0.04), 250);
          }
        } else {
          tB += dt; ring += dt;
          extra.forEach((e) => { if (!e.done && tB >= e.at) { e.done = true; boom(); burst(target.x + e.dx * W, target.y + e.dy * H, 110, 380 * u, 0.9); bd.flash(0.5); } });
          if (tB > endAfter) return false;
        }
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.life += dt;
          if (p.life >= p.max) { parts.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt;
          const drag = Math.pow(0.35, dt); p.vx *= drag; if (p.g) p.vy *= drag;
        }
        return true;
      },
      draw(c) {
        const k = Math.min(1, t / 0.9) * (phase === "boom" ? clamp((endAfter - tB) / fadeOutLen, 0, 1) : 1);
        const fl = phase === "boom" ? Math.max(0, 1 - tB * 1.8) : 0;
        if (fl > 0) bd.flash(fl); else bd.flash(0);
        bd.draw(c, k);
        c.globalCompositeOperation = "lighter";
        parts.forEach((p) => {
          const al = (1 - p.life / p.max) * k; c.globalAlpha = al * al + 0.04;
          if (p.kind === "heart") drawHeart(c, p.x, p.y, p.size * 2.4, p.color);
          else if (p.kind === "star") drawStar(c, p.x, p.y, p.size * 2.8, p.color);
          else { c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.fill(); }
        });
        c.globalAlpha = 1;
        if (phase === "boom" && ring < 0.9) {
          c.globalAlpha = 1 - ring / 0.9; c.strokeStyle = "#ffd6e8"; c.lineWidth = 4 * u;
          c.beginPath(); c.arc(target.x, target.y, ring * 560 * u, 0, 7); c.stroke(); c.globalAlpha = 1;
          glowDot(c, target.x, target.y, 260 * u * (1 - ring / 0.9), "255,170,210", 0.8 * (1 - ring / 0.9));
        }
        c.globalCompositeOperation = "source-over";
        if (phase === "fly") {
          c.shadowColor = "#ff4d7d"; c.shadowBlur = 36;
          drawHeart(c, this.x, this.y, this.size, "#ff3d71", Math.sin(t * 14) * 0.12);
          c.shadowBlur = 0;
          drawHeart(c, this.x - this.size * 0.28, this.y - this.size * 0.32, this.size * 0.3, "rgba(255,255,255,.6)");
        }
      }
    };
    addActor(a);
  };

  /* =========================================================
   * 2) MARIPOSA QUE VUELA Y ESCRIBE CON BRILLO
   * ========================================================= */
  function layoutText(text) {
    const off = document.createElement("canvas"); off.width = W; off.height = H;
    const oc = off.getContext("2d");
    const maxW = Math.min(W * 0.9, 760);
    const size = clamp(W * 0.075, 30, 62);
    const font = `italic 700 ${size}px "Cormorant Garamond", Georgia, serif`;
    oc.font = font;
    const words = text.split(/\s+/), lines = []; let line = "";
    words.forEach((w) => { const test = line ? line + " " + w : w; if (oc.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; });
    if (line) lines.push(line);
    const lh = size * 1.3, cy = H * 0.54 - ((lines.length - 1) * lh) / 2;
    oc.fillStyle = "#fff"; oc.textAlign = "center"; oc.textBaseline = "middle";
    lines.forEach((l, i) => oc.fillText(l, W / 2, cy + i * lh));
    const data = oc.getImageData(0, 0, W, H).data;
    let step = 3, pts = [];
    for (;;) {
      pts = [];
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 140) pts.push([x, y]);
      if (pts.length <= 4200 || step > 9) break;
      step++;
    }
    return { pts, lines, font, lh, cy, size };
  }

  FX.butterfly = function (fx, originEl) {
    if (busy) return; begin();
    const phrase = (fx && fx.butterflyPhrase) || "Contigo, hasta los días más simples vuelan bonito.";
    const o = originOf(originEl);
    const Wd = window.innerWidth, Hd = window.innerHeight;
    const u = clamp(Math.min(Wd, Hd) / 640, 0.9, 1.6);
    const bd = gardenBackdrop();
    const J = () => rand(-0.04, 0.04);
    const way = [
      { x: o.x, y: o.y }, { x: Wd * (0.2 + J()), y: Hd * 0.32 }, { x: Wd * (0.82 + J()), y: Hd * 0.18 },
      { x: Wd * (0.86 + J()), y: Hd * 0.66 }, { x: Wd * (0.14 + J()), y: Hd * 0.72 }, { x: Wd * (0.5 + J()), y: Hd * 0.12 },
      { x: Wd * (0.9 + J()), y: Hd * 0.42 }, { x: Wd * 0.5, y: Hd * 0.26 }
    ];
    const N = way.length - 1;
    const pt = (s) => {
      const i = clamp(Math.floor(s), 0, N - 1), uu = s - i;
      const p0 = way[Math.max(0, i - 1)], p1 = way[i], p2 = way[i + 1], p3 = way[Math.min(N, i + 2)];
      const f = (a, b, c2, d) => 0.5 * ((2 * b) + (-a + c2) * uu + (2 * a - 5 * b + 4 * c2 - d) * uu * uu + (-a + 3 * b - 3 * c2 + d) * uu * uu * uu);
      return { x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) };
    };
    const sparks = [], glyphs = [];
    const dur = 11;
    let t = 0, phase = "fly", wt = 0, x = o.x, y = o.y, ang = -Math.PI / 2, flap = 0, alpha = 1, glyphT = 0, emitAcc = 0, layout = null;
    const tint = ["#ffd1f0", "#ff9be0", "#ffe59a", "#ffffff", "#c9b8ff"];
    const emit = (n, px, py, spread) => {
      for (let i = 0; i < n; i++) sparks.push({ x: px + rand(-spread, spread), y: py + rand(-spread, spread), vx: rand(-26, 26), vy: rand(-12, 40),
        life: 0, max: rand(1, 1.9), size: rand(1.2, 3.4) * u, color: pick(tint), star: Math.random() < 0.25 });
    };
    const HOLD = 2.6 + 4.6, FADE = 2.6;
    const a = {
      fade: 1,
      update(dt) {
        t += dt; flap += dt * (phase === "leave" ? 16 : 19); bd.update(dt);
        if (phase === "fly") {
          const k = clamp(t / dur, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          const s = 0.001 + e * (N - 0.001);
          const p = pt(s), q = pt(Math.min(N, s + 0.03));
          if (q.x !== p.x || q.y !== p.y) {
            let d = Math.atan2(q.y - p.y, q.x - p.x) - ang;
            while (d > Math.PI) d -= Math.PI * 2;
            while (d < -Math.PI) d += Math.PI * 2;
            ang += d * Math.min(1, dt * 6);
          }
          x = p.x + Math.sin(t * 5) * 9 * u; y = p.y + Math.cos(t * 6) * 6 * u;
          emitAcc += dt * 80; const n = emitAcc | 0; emitAcc -= n; emit(n, x, y, 12 * u);
          if (Math.abs(Math.cos(flap)) < 0.12) emit(4, x, y, 18 * u);
          if (k >= 1) {
            phase = "write"; wt = 0; layout = layoutText(phrase); glyphT = 0;
            const pts = layout.pts;
            for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const tmp = pts[i]; pts[i] = pts[j]; pts[j] = tmp; }
            pts.forEach((tp, i) => glyphs.push({ x: x + rand(-8, 8), y: y + rand(-8, 8), tx: tp[0], ty: tp[1], delay: (i / pts.length) * 2.4 + rand(0, 0.25),
              size: rand(1.1, 2.3), ph: rand(0, 6.28), color: pick(tint), on: false }));
            chime();
          }
        } else if (phase === "write") {
          wt += dt;
          x += (Wd / 2 + Math.sin(wt * 2.4) * 90 - x) * Math.min(1, dt * 3);
          y += (Hd * 0.22 + Math.cos(wt * 3.1) * 16 - y) * Math.min(1, dt * 3);
          ang += (-Math.PI / 2 - ang) * Math.min(1, dt * 3);
          emitAcc += dt * 50; const n = emitAcc | 0; emitAcc -= n; emit(n, x, y, 12 * u);
          if (wt > 2.8) { phase = "leave"; wt = 0; }
        } else if (phase === "leave") {
          wt += dt; x += 170 * dt; y -= 230 * dt; ang = -Math.PI / 3; alpha = clamp(1 - wt / 1.6, 0, 1);
          emitAcc += dt * 34; const n = emitAcc | 0; emitAcc -= n; emit(n, x, y, 10 * u);
          if (wt > 1.6) phase = "done";
        }
        for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.life += dt; if (p.life >= p.max) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; }
        if (glyphs.length) {
          glyphT += dt;
          for (let i = 0; i < glyphs.length; i++) {
            const g = glyphs[i];
            if (!g.on && glyphT >= g.delay) g.on = true;
            if (g.on) {
              if (glyphT < HOLD) { const k = Math.min(1, dt * 5.5); g.x += (g.tx - g.x) * k; g.y += (g.ty - g.y) * k; }
              else { g.y -= 10 * dt; g.x += Math.sin(glyphT * 2 + g.ph) * 6 * dt; }
            }
          }
          this.fade = glyphT > HOLD ? clamp(1 - (glyphT - HOLD) / FADE, 0, 1) : 1;
          if (glyphT > HOLD + FADE) glyphs.length = 0;
        }
        return !(phase === "done" && !sparks.length && !glyphs.length);
      },
      draw(c) {
        const k = Math.min(1, t / 1) * (glyphs.length || phase === "done" ? this.fade : 1);
        bd.draw(c, k);
        c.globalCompositeOperation = "lighter";
        sparks.forEach((p) => {
          c.globalAlpha = (1 - p.life / p.max) * Math.max(k, 0.0);
          if (p.star) drawStar(c, p.x, p.y, p.size * 2.6, p.color);
          else { c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.fill(); }
        });
        glyphs.forEach((g) => {
          if (!g.on) return;
          c.globalAlpha = clamp((0.7 + 0.3 * Math.sin(glyphT * 6 + g.ph)) * this.fade, 0, 1);
          c.fillStyle = g.color; c.beginPath(); c.arc(g.x, g.y, g.size, 0, 7); c.fill();
        });
        c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
        /* texto nítido que aparece sobre el brillo para poder leerlo con comodidad */
        if (layout && glyphs.length) {
          const ca = clamp((glyphT - 2.0) / 1.3, 0, 1) * this.fade;
          if (ca > 0.01) {
            const hgt = layout.lines.length * layout.lh + layout.size;
            const pg = c.createRadialGradient(W / 2, layout.cy + (layout.lines.length - 1) * layout.lh / 2, 10, W / 2, layout.cy + (layout.lines.length - 1) * layout.lh / 2, Math.max(W * 0.5, hgt));
            pg.addColorStop(0, `rgba(8,6,28,${0.55 * ca})`); pg.addColorStop(1, "rgba(8,6,28,0)");
            c.fillStyle = pg; c.fillRect(0, 0, W, H);
            c.font = layout.font; c.textAlign = "center"; c.textBaseline = "middle";
            c.shadowColor = `rgba(255,140,220,${0.9 * ca})`; c.shadowBlur = 16;
            c.fillStyle = `rgba(255,248,228,${ca})`;
            layout.lines.forEach((l, i) => c.fillText(l, W / 2, layout.cy + i * layout.lh));
            c.shadowBlur = 0;
          }
        }
        if (phase !== "done") drawButterfly(c, x, y, ang, flap, 44 * u, alpha);
      }
    };
    addActor(a);
  };

  /* =========================================================
   * 3) LLUVIA DE METEORITOS (de arriba-derecha a abajo-izquierda)
   * ========================================================= */
  FX.meteors = function (fx) {
    if (busy) return; begin();
    const message = (fx && fx.meteorMessage) || "Que todos tus sueños se cumplan.\nPásala muy bien el día de hoy, éxitos en tu exposición, sé que lo harás muy bien.\nBeshitos y abrazos.";
    const bd = mountainsBackdrop();
    const u = clamp(Math.min(W, H) / 640, 0.9, 1.5);
    const meteors = [];
    const total = 8, HOLD = 8200, FADEMS = 3200;
    let t = 0, acc = 0, messaged = false, bolide = 1.4;
    const spawn = (big) => {
      const Wd = window.innerWidth, Hd = window.innerHeight;
      const fromTop = Math.random() < 0.6;
      const x = fromTop ? rand(Wd * 0.3, Wd * 1.05) : Wd + 30;
      const y = fromTop ? -30 : rand(-30, Hd * 0.45);
      const dir = { x: -1 + rand(-0.1, 0.1), y: 0.78 + rand(-0.08, 0.08) };
      const m = Math.hypot(dir.x, dir.y); dir.x /= m; dir.y /= m;
      const far = Math.random();
      meteors.push(big
        ? { x, y, dx: dir.x, dy: dir.y, sp: rand(520, 700), len: rand(220, 320) * u, lw: 2.8 * u, al: 1, hue: "255,236,200", big: true }
        : { x, y, dx: dir.x, dy: dir.y, sp: rand(330, 640) * (0.7 + far * 0.5), len: rand(70, 190) * u, lw: rand(1, 2.4) * u * (0.6 + far * 0.6),
            al: rand(0.4, 0.95), hue: Math.random() < 0.7 ? "255,255,255" : (Math.random() < 0.5 ? "190,215,255" : "255,226,170") });
    };
    tone(1400, 0, 1.4, "sine", 0.012, 300);
    const a = {
      update(dt) {
        t += dt; bd.update(dt);
        if (t < total) {
          const rate = 3.5 + 11 * Math.sin((Math.PI * t) / total);
          acc += dt * rate; while (acc >= 1) { acc -= 1; spawn(false); }
          bolide -= dt; if (bolide <= 0) { bolide = rand(1.6, 2.6); spawn(true); }
        }
        const Hd = window.innerHeight;
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i]; m.x += m.dx * m.sp * dt; m.y += m.dy * m.sp * dt;
          if (m.x < -300 || m.y > Hd + 300) meteors.splice(i, 1);
        }
        if (t >= total && !messaged) { messaged = true; chime(); showPhrase(message, { hold: HOLD, fade: FADEMS, cls: "fx-message" }); }
        return !(messaged && t > total + (HOLD + FADEMS) / 1000 + 0.3);
      },
      draw(c) {
        const endT = total + (HOLD + FADEMS) / 1000;
        const k = clamp(Math.min(t / 1.2, (endT - t) / (FADEMS / 1000)), 0, 1);
        bd.draw(c, k);
        c.globalCompositeOperation = "lighter";
        meteors.forEach((m) => {
          const tx = m.x - m.dx * m.len, ty = m.y - m.dy * m.len;
          const g = c.createLinearGradient(m.x, m.y, tx, ty);
          g.addColorStop(0, `rgba(${m.hue},${m.al})`); g.addColorStop(1, `rgba(${m.hue},0)`);
          c.globalAlpha = 1; c.strokeStyle = g; c.lineWidth = m.lw; c.lineCap = "round";
          c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(tx, ty); c.stroke();
          if (m.big) glowDot(c, m.x, m.y, 22 * u, "255,230,180", 0.7);
          c.fillStyle = `rgba(${m.hue},${m.al})`; c.beginPath(); c.arc(m.x, m.y, m.lw * 1.3, 0, 7); c.fill();
        });
        c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      }
    };
    addActor(a);
  };

  /* =========================================================
   * 4) FLOR 3D (floripondio) y 5) JAX 3D (módulo con Three.js)
   * ========================================================= */
  function load3d() {
    if (!scene3dPromise) scene3dPromise = import("./scene-3d.js");
    return scene3dPromise;
  }
  FX.flower = function (fx) {
    if (busy) return; busy = true;
    load3d().then((m) => m.showFlower({ letter: fx && (fx.flowerLetter || fx.roseLetter), onClose: () => { busy = false; } }))
      .catch((e) => { console.error(e); busy = false; });
  };
  FX.rose = FX.flower;
  FX.ragatha = function (fx) {
    if (busy) return; busy = true;
    load3d().then((m) => m.showRagatha({ lines: fx && fx.ragathaSpeech, audio: fx && fx.ragathaAudio, onClose: () => { busy = false; } }))
      .catch((e) => { console.error(e); busy = false; });
  };
  FX.jax = function (fx) {
    if (busy) return; busy = true;
    load3d().then((m) => m.showJax({ lines: fx && fx.jaxSpeech, audio: fx && fx.jaxAudio, onClose: () => { busy = false; } }))
      .catch((e) => { console.error(e); busy = false; });
  };

  /* =========================================================
   * 6) CÁMARA: visor, enfoque automático, flash y foto instantánea con frase
   * ========================================================= */
  let camEl = null, camIndex = 0;
  function shutterSound() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.09].forEach((d, k) => {
        const len = Math.floor(audioCtx.sampleRate * 0.05), buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate), data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
        const src = audioCtx.createBufferSource(), f = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
        src.buffer = buf; f.type = "highpass"; f.frequency.value = k ? 1200 : 2200; g.gain.value = 0.4;
        src.connect(f); f.connect(g); g.connect(audioCtx.destination); src.start(audioCtx.currentTime + d);
      });
      tone(160, 0, 0.12, "square", 0.05, 70);
    } catch (e) { /* sin audio */ }
  }
  function closeCamera() {
    timers.forEach((id) => clearTimeout(id)); timers.clear();
    if (camEl) { const el = camEl; camEl = null; el.classList.remove("is-in"); setTimeout(() => el.remove(), 350); }
    busy = false;
  }
  FX.camera = function (fx, originEl, gift) {
    if (busy) return;
    const shots = ((fx && fx.cameraShots && fx.cameraShots.length ? fx.cameraShots : (gift && gift.photos)) || []).filter((s) => s && s.src);
    if (!shots.length) return;
    busy = true;
    const el = document.createElement("div");
    el.className = "fx-cam";
    el.innerHTML = '<div class="cam-bokeh"></div>' +
      '<div class="cam-polaroid"><div class="cam-imgwrap"><img class="cam-photo" alt="Recuerdo de Valery" draggable="false">' +
      '<div class="cam-hud"><i class="cam-c tl"></i><i class="cam-c tr"></i><i class="cam-c bl"></i><i class="cam-c br"></i>' +
      '<div class="cam-grid"></div><div class="cam-focus"></div><span class="cam-info">1/125 · F2.8 · ISO 100</span><span class="cam-af">AF</span></div></div>' +
      '<p class="cam-caption"></p></div>' +
      '<div class="cam-flash"></div>' +
      '<div class="cam-actions"><button type="button" class="cam-again" hidden>📷 Otra foto</button><button type="button" class="cam-close">✕ Cerrar</button></div>';
    document.body.appendChild(el);
    camEl = el;
    const poly = el.querySelector(".cam-polaroid"), img = el.querySelector(".cam-photo"), cap = el.querySelector(".cam-caption");
    const again = el.querySelector(".cam-again"), flash = el.querySelector(".cam-flash");
    el.querySelector(".cam-close").addEventListener("click", closeCamera);
    let typer = 0;
    function shoot() {
      const shot = shots[camIndex % shots.length]; camIndex++;
      timers.forEach((id) => clearTimeout(id)); timers.clear(); clearInterval(typer);
      poly.className = "cam-polaroid phase-aim"; cap.textContent = ""; again.hidden = true; img.style.filter = "";
      let started = false;
      const go = () => {
        if (started) return; started = true;
        requestAnimationFrame(() => el.classList.add("is-in"));
        later(() => tone(1300, 0, 0.09, "sine", 0.05), 350);
        later(() => { poly.classList.remove("phase-aim"); poly.classList.add("phase-focus"); tone(1500, 0, 0.08, "sine", 0.05); tone(1500, 0.16, 0.08, "sine", 0.05); }, 1000);
        later(() => {
          shutterSound(); flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
          poly.classList.add("phase-shot");
        }, 2500);
        later(() => {
          poly.classList.remove("phase-focus"); poly.classList.add("is-card");
          img.style.filter = "sepia(1) brightness(1.7) saturate(0) blur(5px)";
          requestAnimationFrame(() => requestAnimationFrame(() => { img.style.transition = "filter 3.6s ease"; img.style.filter = "none"; }));
          later(() => { img.style.transition = ""; }, 3800);
        }, 2650);
        later(() => {
          const text = shot.caption || "";
          let i = 0; cap.textContent = "";
          typer = setInterval(() => { i++; cap.textContent = text.slice(0, i); if (i >= text.length) clearInterval(typer); }, 42);
          tone(880, 0, 0.5, "sine", 0.03); tone(1320, 0.12, 0.6, "sine", 0.025);
        }, 3600);
        later(() => { again.hidden = shots.length < 2; }, 4600);
      };
      img.onload = go; img.onerror = go;
      img.src = shot.src;
      if (img.complete) go();
    }
    again.addEventListener("click", shoot);
    shoot();
  };

  /* =========================================================
   * DÍA 3 · EL RINCÓN MUSICAL
   *   🎵 rhythm -> ritmo del corazón (toques al compás + fuegos artificiales)
   *   🎹 piano  -> teclas que suenan y sueltan corazones
   *   🎼 notes  -> lluvia de notas sobre un pentagrama
   *   ⭐ stars  -> lluvia de estrellas con arpegio
   * Los textos y el tempo se editan en content.js (día 3, "effects").
   * ========================================================= */
  const NOTE_HZ = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5, 1174.66];
  const PAL = ["#ff5fa2", "#ff9bd2", "#c58bff", "#ffd166", "#9fb8ff", "#fff1c9"];
  let rhClose = null, pnClose = null;

  function musicAnalyser() {
    // Si suena el piano del día 3 (dia3-musica.js), el ritmo se toma de ese audio.
    const d3 = window.ritmoDia3 && window.ritmoDia3.sonando ? window.ritmoDia3.audio : null;
    const a = d3 || document.getElementById("backgroundMusicPlayer");
    if (!a || a.paused || location.protocol === "file:") return null;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      if (!a._an) { const s = audioCtx.createMediaElementSource(a), an = audioCtx.createAnalyser(); an.fftSize = 256; s.connect(an); an.connect(audioCtx.destination); a._an = an; }
      return a._an;
    } catch (e) { return null; }
  }

  /* ---------- FONDOS DEL DÍA 3 (cada animación con su propio paisaje) ---------- */
  function L3(w, h) {
    const d = Math.min(window.devicePixelRatio || 1, 2), off = document.createElement("canvas");
    off.width = Math.floor(w * d); off.height = Math.floor(h * d);
    const c = off.getContext("2d"); c.scale(d, d); return { off, c };
  }
  function skyG(c, w, h, stops) {
    const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([p, col]) => g.addColorStop(p, col));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  function dotStars(c, w, maxY, n) {
    for (let i = 0; i < n; i++) { c.globalAlpha = rand(0.3, 1); c.fillStyle = Math.random() < 0.15 ? "#ffe9c8" : "#fff"; c.beginPath(); c.arc(rand(0, w), rand(0, maxY), rand(0.4, 1.5), 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  function hillsG(c, w, h, list, s) {
    list.forEach(([col, yy, amp], i) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) c.lineTo(x, h * yy - amp * s * (0.5 + 0.5 * Math.sin(x * (0.004 + i * 0.002) + i * 2)) - 12 * s * Math.sin(x * 0.015 + i));
      c.lineTo(w, h); c.closePath(); c.fill();
    });
  }
  function moonG(c, x, y, r, rgb) { glowDot(c, x, y, r * 5.5, rgb, 0.45); c.fillStyle = "#fff6e0"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = "rgba(255,225,170,.45)"; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.15, r * 0.25, 0, 7); c.fill(); }
  function shootStar(list, w, h) { list.push({ x: rand(w * 0.1, w * 0.9), y: rand(0, h * 0.35), vx: rand(380, 620), vy: rand(150, 260), life: 0, max: rand(0.7, 1.1) }); }
  function drawShoot(c, list, dt, k) {
    for (let i = list.length - 1; i >= 0; i--) {
      const m = list[i]; m.life += dt; if (m.life > m.max) { list.splice(i, 1); continue; }
      m.x += m.vx * dt; m.y += m.vy * dt;
      const a = (1 - m.life / m.max) * k, g = c.createLinearGradient(m.x, m.y, m.x - m.vx * 0.14, m.y - m.vy * 0.14);
      g.addColorStop(0, `rgba(255,250,230,${a})`); g.addColorStop(1, "rgba(255,250,230,0)");
      c.strokeStyle = g; c.lineWidth = 2.2; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x - m.vx * 0.14, m.y - m.vy * 0.14); c.stroke();
    }
  }

  /* 🎹 Cielo nocturno con árboles cubiertos de lucecitas */
  function nightForest(w, h) {
    const s = clamp(h / 700, 0.7, 1.6), { off, c } = L3(w, h), bulbs = [], bc = ["255,226,150", "255,170,200", "190,170,255", "160,225,255", "255,200,120"];
    skyG(c, w, h, [[0, "#040214"], [0.42, "#130a38"], [0.74, "#3a1b66"], [1, "#8c3f78"]]);
    dotStars(c, w, h * 0.62, 190);
    moonG(c, w * 0.5, h * 0.19, 30 * s, "255,238,205");
    hillsG(c, w, h, [["#1b1146", 0.66, 40], ["#120d34", 0.74, 34]], s);
    const gg = c.createLinearGradient(0, h * 0.8, 0, h); gg.addColorStop(0, "#0d1b2e"); gg.addColorStop(1, "#04070f"); c.fillStyle = gg; c.fillRect(0, h * 0.8, w, h * 0.2);
    function tree(x, base, ht, col) {
      c.fillStyle = col; c.fillRect(x - ht * 0.025, base - ht * 0.5, ht * 0.05, ht * 0.5);
      const cy = base - ht * 0.68, R = ht * 0.26;
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; c.beginPath(); c.arc(x + Math.cos(a) * R * 0.6, cy + Math.sin(a) * R * 0.5, R * rand(0.5, 0.68), 0, 7); c.fill(); }
      c.beginPath(); c.arc(x, cy, R * 0.8, 0, 7); c.fill();
      for (let i = 0; i < 24; i++) { const a = rand(0, 6.283), r = Math.sqrt(Math.random()) * R * 1.05; bulbs.push({ x: x + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.85, rgb: pick(bc), ph: rand(0, 6.28), r: rand(7, 12) * s }); }
    }
    [[-0.01, 1.0, "#06101c"], [0.1, 0.78, "#081624"], [0.2, 0.6, "#0a1a2a"]].forEach(([fx, k, col]) => { tree(w * fx, h * 0.97, h * 0.95 * k, col); tree(w * (1 - fx), h * 0.97, h * 0.95 * k, col); });
    [[0.03, 0.1, 0.1], [0.14, 0.3, 0.07]].forEach(([x0, yy, sag]) => {
      c.strokeStyle = "rgba(10,6,20,.8)"; c.lineWidth = 1.6; c.beginPath();
      for (let x = w * x0; x <= w * (1 - x0); x += 8) { const t = (x - w * x0) / (w * (1 - 2 * x0)), y = h * yy + h * sag * Math.sin(Math.PI * t); x === w * x0 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke();
      for (let x = w * x0, i = 0; x <= w * (1 - x0); x += 34 * s, i++) { const t = (x - w * x0) / (w * (1 - 2 * x0)); bulbs.push({ x, y: h * yy + h * sag * Math.sin(Math.PI * t) + 5, rgb: bc[i % bc.length], ph: rand(0, 6.28), r: 12 * s }); }
    });
    const flies = Array.from({ length: 30 }, () => ({ x: rand(0, w), y: rand(h * 0.4, h * 0.95), ph: rand(0, 6.28), sp: rand(0.2, 0.7) })), shoots = [];
    let t = 0, nxt = 2;
    return {
      update(dt) { t += dt; nxt -= dt; if (nxt < 0) { nxt = rand(3, 6); shootStar(shoots, w, h); } flies.forEach((f) => { f.x += Math.cos(t * f.sp + f.ph) * 16 * dt; f.y += Math.sin(t * f.sp * 1.3 + f.ph) * 12 * dt; }); },
      draw(cx, k, pulse) {
        cx.globalAlpha = k; cx.drawImage(off, 0, 0, w, h); cx.globalAlpha = 1;
        cx.globalCompositeOperation = "lighter";
        bulbs.forEach((b) => glowDot(cx, b.x, b.y, b.r * (1 + (pulse || 0) * 0.3), b.rgb, k * (0.4 + 0.5 * Math.sin(t * 2.4 + b.ph) * Math.sin(t * 2.4 + b.ph) + (pulse || 0) * 0.3)));
        flies.forEach((f) => glowDot(cx, f.x, f.y, 9 * s, "230,255,160", k * (0.35 + 0.4 * Math.sin(t * 3 + f.ph))));
        drawShoot(cx, shoots, 0.016, k);
        cx.globalCompositeOperation = "source-over";
      }
    };
  }

  /* ❤️ Anochecer rosado con farolitos de corazón y globos de luz */
  function heartDusk(w, h) {
    const s = clamp(h / 700, 0.7, 1.6), { off, c } = L3(w, h);
    skyG(c, w, h, [[0, "#0a0320"], [0.5, "#2a0e4c"], [0.8, "#8a2c6c"], [1, "#e0668a"]]);
    dotStars(c, w, h * 0.55, 130);
    glowDot(c, w * 0.78, h * 0.72, 260 * s, "255,150,190", 0.4);
    hillsG(c, w, h, [["#3a1460", 0.68, 42], ["#2a0f4c", 0.76, 34], ["#1a0838", 0.84, 28]], s);
    for (let i = 0; i < 9; i++) pineTree(c, rand(0, w), h + 6 * s, rand(110, 230) * s, i % 2 ? "#12062a" : "#0c041f", "#c9a2e8");
    const hearts = [], lan = Array.from({ length: 14 }, () => ({ x: rand(0, w), y: rand(h * 0.3, h * 1.1), v: rand(14, 34), ph: rand(0, 6.28), sz: rand(10, 18) * s }));
    [[0.02, 0.12, 0.08], [0.1, 0.27, 0.06]].forEach(([x0, yy, sag]) => {
      for (let x = w * x0, i = 0; x <= w * (1 - x0); x += 50 * s, i++) { const t = (x - w * x0) / (w * (1 - 2 * x0)); hearts.push({ x, y: h * yy + h * sag * Math.sin(Math.PI * t), ph: rand(0, 6.28), i }); }
    });
    let t = 0;
    return {
      update(dt) { t += dt; lan.forEach((l) => { l.y -= l.v * dt; l.x += Math.sin(t * 0.6 + l.ph) * 10 * dt; if (l.y < -40) { l.y = h + 30; l.x = rand(0, w); } }); },
      draw(cx, pulse) {
        cx.drawImage(off, 0, 0, w, h);
        cx.globalCompositeOperation = "lighter";
        hearts.forEach((o) => { const a = 0.5 + 0.4 * Math.sin(t * 2.2 + o.ph) + (pulse || 0) * 0.3; glowDot(cx, o.x, o.y + 8 * s, 26 * s, "255,120,170", a * 0.6); cx.globalAlpha = Math.min(1, a); drawHeart(cx, o.x, o.y + 8 * s, 9 * s, o.i % 2 ? "#ff7fb0" : "#ffd27a"); cx.globalAlpha = 1; });
        lan.forEach((l) => { glowDot(cx, l.x, l.y, l.sz * 3.2, "255,190,110", 0.5); cx.fillStyle = "rgba(255,225,170,.85)"; cx.beginPath(); cx.ellipse(l.x, l.y, l.sz * 0.42, l.sz * 0.58, 0, 0, 7); cx.fill(); });
        cx.globalCompositeOperation = "source-over";
      }
    };
  }

  /* 🎼 Aurora boreal sobre un pinar */
  function notesSky(w, h) {
    const s = clamp(h / 700, 0.7, 1.6), { off, c } = L3(w, h);
    skyG(c, w, h, [[0, "#03041a"], [0.5, "#0d1d48"], [1, "#2a1650"]]);
    dotStars(c, w, h * 0.7, 160);
    hillsG(c, w, h, [["#0d1a3c", 0.7, 36], ["#08122c", 0.8, 30]], s);
    for (let i = 0; i < 14; i++) pineTree(c, rand(0, w), h + 6 * s, rand(120, 260) * s, i % 2 ? "#050c1e" : "#07122a", "#9fb8ff");
    const rib = [["120,255,200", 0.14], ["170,130,255", 0.22], ["255,140,210", 0.3]], bok = Array.from({ length: 22 }, () => ({ x: rand(0, w), y: rand(0, h), r: rand(10, 34) * s, ph: rand(0, 6.28), v: rand(6, 16) }));
    let t = 0;
    return {
      update(dt) { t += dt; bok.forEach((b) => { b.y -= b.v * dt; if (b.y < -40) { b.y = h + 30; b.x = rand(0, w); } }); },
      draw(cx, k) {
        cx.globalAlpha = k; cx.drawImage(off, 0, 0, w, h); cx.globalCompositeOperation = "lighter";
        rib.forEach(([rgb, yy], i) => {
          const g = cx.createLinearGradient(0, h * yy, 0, h * (yy + 0.42)); g.addColorStop(0, `rgba(${rgb},${0.34 * k})`); g.addColorStop(1, `rgba(${rgb},0)`);
          cx.fillStyle = g; cx.beginPath(); const top = (x) => h * yy + Math.sin(x * 0.0045 + t * 0.55 + i * 2) * h * 0.07 + Math.sin(x * 0.011 - t * 0.8) * h * 0.02;
          cx.moveTo(0, top(0)); for (let x = 0; x <= w; x += 14) cx.lineTo(x, top(x));
          for (let x = w; x >= 0; x -= 14) cx.lineTo(x, top(x) + h * (0.26 + 0.05 * Math.sin(x * 0.01 + t + i)));
          cx.closePath(); cx.fill();
        });
        bok.forEach((b) => glowDot(cx, b.x, b.y, b.r, "200,190,255", k * (0.14 + 0.1 * Math.sin(t + b.ph))));
        cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;
      }
    };
  }

  /* ⭐ Lago de los deseos: Vía Láctea, luna creciente y estrellas fugaces */
  function starsSky(w, h) {
    const s = clamp(h / 700, 0.7, 1.6), { off, c } = L3(w, h), hz = h * 0.72;
    skyG(c, w, h, [[0, "#03051a"], [0.4, "#101650"], [0.62, "#4a2f78"], [0.72, "#f0a878"], [0.721, "#0d1330"], [1, "#04061a"]]);
    dotStars(c, w, hz, 150);
    glowDot(c, w * 0.5, hz * 0.45, Math.max(w, h) * 0.5, "150,140,255", 0.14);
    for (let i = 0; i < 700; i++) { const u = rand(-1, 1), a = -0.45, px = w * (0.5 + u * 0.62), py = hz * (0.45 - u * 0.5 * Math.tan(-a)) + rand(-1, 1) * hz * 0.12 * Math.random(); c.globalAlpha = rand(0.2, 0.8); c.fillStyle = "#fff"; c.beginPath(); c.arc(px, py, rand(0.3, 1.1), 0, 7); c.fill(); }
    c.globalAlpha = 1;
    const mx = w * 0.82, my = h * 0.16, r = 28 * s; glowDot(c, mx, my, r * 5, "255,235,190", 0.4);
    c.fillStyle = "#fff3d2"; c.beginPath(); c.arc(mx, my, r, 0, 7); c.fill(); c.fillStyle = "#080d34"; c.beginPath(); c.arc(mx + r * 0.42, my - r * 0.1, r * 0.95, 0, 7); c.fill();
    c.fillStyle = "#12102e"; c.beginPath(); c.moveTo(0, hz);
    for (let x = 0; x <= w; x += 10) c.lineTo(x, hz - 70 * s * (0.5 + 0.5 * Math.sin(x * 0.005 + 2)) - 26 * s * Math.sin(x * 0.016) - 10 * s);
    c.lineTo(w, hz); c.closePath(); c.fill();
    for (let i = 0; i < 12; i++) pineTree(c, rand(0, w), hz + 4, rand(70, 150) * s, "#07091c", "#7e86c9");
    const refl = Array.from({ length: 90 }, () => ({ x: rand(0, w), y: rand(hz + 6, h), ph: rand(0, 6.28), r: rand(0.6, 1.8) })), shoots = [];
    let t = 0, nxt = 0.8;
    return {
      update(dt) { t += dt; nxt -= dt; if (nxt < 0) { nxt = rand(0.8, 1.8); shootStar(shoots, w, hz); } },
      draw(cx, k) {
        cx.globalAlpha = k; cx.drawImage(off, 0, 0, w, h); cx.globalCompositeOperation = "lighter";
        refl.forEach((p) => { cx.globalAlpha = k * (0.15 + 0.35 * Math.abs(Math.sin(t * 1.4 + p.ph))); cx.fillStyle = "#cfd6ff"; cx.fillRect(p.x, p.y, p.r * 6, 1.2); });
        cx.globalAlpha = 1; drawShoot(cx, shoots, 0.016, k);
        cx.globalCompositeOperation = "source-over";
      }
    };
  }

  FX.rhythm = function (fx) {
    if (busy) return; busy = true; fx = fx || {};
    const el = document.createElement("div"); el.className = "fx-rhythm";
    el.innerHTML = '<canvas></canvas><div class="rh-combo"></div><p class="rh-hint">Toca la pantalla al ritmo de la música ♥</p><button type="button" class="rh-close">✕ Cerrar</button>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add("is-in"));
    const cv = el.querySelector("canvas"), g = cv.getContext("2d"), comboEl = el.querySelector(".rh-combo"), hint = el.querySelector(".rh-hint");
    let w = 0, h = 0, raf2 = 0, prev = performance.now(), now = 0, lastBeat = 0, interval = 60 / (fx.rhythmBpm || 72), nextBeat = interval;
    let pulse = 0, beats = 0, combo = 0, clicks = 0, avgE = 0, taps = [];
    const parts = [], rockets = [], rings = [], labels = [], motes = [];
    const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: rand(0.5, 1.8), p: rand(0, 6.3) }));
    let bgR = null;
    const size = () => { const d = Math.min(window.devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); bgR = heartDusk(w, h); };
    size(); window.addEventListener("resize", size);
    const cx = () => w / 2, cy = () => h * 0.44, S = () => Math.min(w, h);

    function burst(x, y, k, q) {
      const sc = S() / 640 * (1 + q * 0.25), col = () => pick(PAL), n = 46 + q * 14;
      if (k === 0) { // corazón de luz
        for (let i = 0; i < 70; i++) { const t = i / 70 * 6.283, s = 7 * sc; parts.push({ x, y, vx: 16 * Math.pow(Math.sin(t), 3) * s, vy: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s, life: 0, max: rand(1.4, 2), size: 3 * sc + 1, color: i % 2 ? "#ff5fa2" : "#ffd1e8", kind: "dot", g: 40 }); }
      } else {
        for (let i = 0; i < n; i++) {
          const a = k === 3 ? i * 0.5 : Math.random() * 6.283, sp = (k === 3 ? 40 + i * 6 : rand(0.3, 1) * 360) * sc;
          parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: rand(1.3, 2.3), size: rand(7, 16) * sc + 5, color: col(), g: 90,
            kind: k === 1 ? "note" : k === 2 ? (i % 2 ? "star" : "dot") : (i % 5 === 0 ? "heart" : "dot") });
        }
      }
      rings.push({ x, y, r: 0, a: 0.8, max: 150 * sc + 60 });
    }
    function launch(x, y, k, q) { rockets.push({ x0: x + rand(-60, 60), x, y, t: 0, T: 0.38, k, q }); tone(300, 0, 0.35, "sine", 0.03, 900); }
    function beat() {
      lastBeat = now; pulse = 1; rings.push({ x: cx(), y: cy(), r: 40, a: 0.5, max: S() * 0.5 });
      if (beats++ % 4 === 0) launch(rand(w * 0.2, w * 0.8), rand(h * 0.12, h * 0.3), 2, 0);
    }
    function tap(e) {
      if (e.target.closest(".rh-close")) return;
      try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch (er) {}
      const d = (now - lastBeat) % interval, err = Math.min(d, interval - d) / interval, q = err < 0.14 ? 2 : err < 0.28 ? 1 : 0;
      combo = q ? combo + 1 : 0; const k = clicks++ % 5;
      launch(e.clientX, e.clientY, k, q);
      tone(NOTE_HZ[(combo + clicks) % 8], 0, 0.7, "triangle", 0.05); tone(NOTE_HZ[(combo + clicks) % 8] * 2, 0, 0.5, "sine", 0.02);
      if (q === 2) tone(120, 0, 0.25, "sine", 0.06, 50);
      labels.push({ x: e.clientX, y: e.clientY - 30, t: 0, txt: ["¡Bonito!", "¡Bien!", "¡Perfecto!"][q], c: ["#d9c2ff", "#ffd1e8", "#ffe08a"][q] });
      hint.style.opacity = 0;
      comboEl.textContent = combo >= 2 ? "Combo ×" + combo : "";
      comboEl.classList.remove("pop"); void comboEl.offsetWidth; comboEl.classList.add("pop");
      if (combo && combo % 8 === 0) { // gran final
        for (let i = 0; i < 6; i++) setTimeout(() => launch(rand(w * 0.15, w * 0.85), rand(h * 0.15, h * 0.5), i % 5, 2), i * 170);
        showPhrase(fx.rhythmPhrase || "Cada latido de esta canción lleva tu nombre, Valery.", { hold: 3600, fade: 2200, cls: "fx-message" });
      }
      // calibra el compás con tus toques si siguen un ritmo constante
      if (!musicAnalyser()) {
        taps.push(now); taps = taps.slice(-6);
        if (taps.length >= 4) {
          const iv = taps.slice(1).map((t, i) => t - taps[i]), med = iv.slice().sort()[iv.length >> 1];
          if (med > 0.33 && med < 1.3 && iv.every((v) => Math.abs(v - med) < med * 0.2)) { interval = med; lastBeat = now; nextBeat = now + interval; }
        }
      }
    }
    el.addEventListener("pointerdown", tap);

    function frame(ts) {
      const dt = Math.min(0.05, (ts - prev) / 1000 || 0.016); prev = ts; now += dt;
      const an = musicAnalyser();
      if (an) {
        const bins = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(bins);
        let e = 0; for (let i = 1; i < 7; i++) e += bins[i]; e /= 6; avgE = avgE * 0.96 + e * 0.04;
        if (e > avgE * 1.2 && e > 90 && now - lastBeat > 0.3) { interval = clamp(now - lastBeat, 0.3, 1.2); beat(); }
      } else if (now >= nextBeat) { beat(); nextBeat += interval; }
      pulse = Math.max(0, pulse - dt * 2.6);
      if (Math.random() < dt * 3) motes.push({ x: rand(0, w), y: h + 20, v: rand(20, 50), s: rand(14, 30), p: rand(0, 6), ch: pick(["♪", "♫", "♬", "♩"]), c: pick(PAL) });
      for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.t += dt; const u = Math.min(1, r.t / r.T);
        r.cx = r.x0 + (r.x - r.x0) * u; r.cy = h + (r.y - h) * (1 - Math.pow(1 - u, 2));
        parts.push({ x: r.cx, y: r.cy, vx: rand(-15, 15), vy: rand(10, 40), life: 0, max: 0.5, size: 2.4, color: "#ffe9b0", kind: "dot", g: 0 });
        if (u >= 1) { burst(r.x, r.y, r.k, r.q); rockets.splice(i, 1); } }
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; }
        p.vy += p.g * dt; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; }
      // ---- dibujo
      bgR.update(dt); bgR.draw(g, pulse); g.globalAlpha = 1;
      glowDot(g, cx(), cy(), S() * (0.42 + pulse * 0.12), "255,80,160", 0.22 + pulse * 0.22);
      const hs = S() / 38 * (1 + pulse * 0.07);
      for (let i = 0; i < 150; i++) { const t = i / 150 * 6.283, x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        g.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(now * 2 + i * 0.3)); g.fillStyle = i % 3 ? "#ff8cc4" : "#d9b3ff"; g.beginPath(); g.arc(cx() + x * hs, cy() + y * hs, 2.2 + pulse * 1.6, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      const prog = clamp((now - lastBeat) / interval, 0, 1), hr = 34 * (1 + pulse * 0.25);
      g.strokeStyle = "rgba(255,255,255," + (0.15 + prog * 0.5) + ")"; g.lineWidth = 2; g.beginPath(); g.arc(cx(), cy(), hr + (1 - prog) * 90, 0, 7); g.stroke(); // aro guía
      drawHeart(g, cx(), cy(), hr, "#ff4d8d"); drawHeart(g, cx() - hr * 0.28, cy() - hr * 0.32, hr * 0.3, "rgba(255,255,255,.55)");
      g.textAlign = "center"; g.textBaseline = "middle";
      for (let i = motes.length - 1; i >= 0; i--) { const m = motes[i]; m.y -= m.v * dt; if (m.y < -30) { motes.splice(i, 1); continue; }
        g.globalAlpha = 0.35; g.fillStyle = m.c; g.font = m.s + "px serif"; g.fillText(m.ch, m.x + Math.sin(now + m.p) * 18, m.y); }
      g.globalAlpha = 1; g.globalCompositeOperation = "lighter";
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.r += (r.max - r.r) * dt * 2.6 + dt * 30; r.a -= dt * 0.9; if (r.a <= 0) { rings.splice(i, 1); continue; }
        g.strokeStyle = "rgba(255,170,220," + r.a + ")"; g.lineWidth = 3; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 7); g.stroke(); }
      parts.forEach((p) => { const a = 1 - p.life / p.max; g.globalAlpha = a;
        if (p.kind === "heart") drawHeart(g, p.x, p.y, p.size, p.color);
        else if (p.kind === "star") drawStar(g, p.x, p.y, p.size, p.color);
        else if (p.kind === "note") { g.fillStyle = p.color; g.font = p.size * 2 + "px serif"; g.fillText("♪", p.x, p.y); }
        else glowDot(g, p.x, p.y, p.size * 2.4, "255,215,235", a); });
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      for (let i = labels.length - 1; i >= 0; i--) { const l = labels[i]; l.t += dt; if (l.t > 1) { labels.splice(i, 1); continue; }
        g.globalAlpha = 1 - l.t; g.fillStyle = l.c; g.font = "700 22px system-ui, sans-serif"; g.fillText(l.txt, l.x, l.y - l.t * 40); }
      g.globalAlpha = 1; raf2 = requestAnimationFrame(frame);
    }
    raf2 = requestAnimationFrame(frame);
    rhClose = function () { cancelAnimationFrame(raf2); window.removeEventListener("resize", size); el.classList.remove("is-in"); setTimeout(() => el.remove(), 350); rhClose = null; busy = false; };
    el.querySelector(".rh-close").addEventListener("click", rhClose);
  };

  FX.piano = function (fx) {
    if (busy) return; busy = true; fx = fx || {};
    const seg = fx.pianoSegment || null;
    const finalPhrase = fx.pianoFinalPhrase || "Eres la melodía más hermosa que mi corazón aprendió a tocar, Valery.";
    const NAMES = fx.pianoNotation === "solfeo" ? ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"] : ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const WHITE_PC = [0, 2, 4, 5, 7, 9, 11], isW = (m) => WHITE_PC.indexOf(((m % 12) + 12) % 12) >= 0, hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const LEAD = (seg && seg.lead) || 2.6, start = (seg && seg.start) || 0, end = (seg && seg.end) || 20;
    // notas: [inicio_s, duración_s, midi]
    const notes = ((seg && seg.notes) || []).map((n) => ({ t: n[0], d: Math.max(0.12, n[1]), m: n[2], k: n[2] })).sort((a, b) => a.t - b.t);

    const el = document.createElement("div"); el.className = "fx-piano";
    el.innerHTML = '<canvas class="pn-bg"></canvas><div class="pn-box"><p class="pn-title"></p><p class="pn-line"></p><div class="pn-actions"><button type="button" class="pn-play">▶ Escuchar una melodía</button></div></div><button type="button" class="pn-close">✕ Cerrar</button><p class="pn-finale"></p>';
    el.querySelector(".pn-title").textContent = fx.pianoTitle || "El piano que va al ritmo de las notas de tu corazón";
    el.querySelector(".pn-line").textContent = fx.pianoLine || "Toca las teclas: cada nota deja una pequeña sorpresa.";
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add("is-in"));
    const playBtn = el.querySelector(".pn-play"), fin = el.querySelector(".pn-finale"), cv = el.querySelector(".pn-bg"), g = cv.getContext("2d");
    // la frase final se escribe palabra por palabra mientras suenan las últimas notas
    const REVEAL = (seg && seg.reveal) || 11, wspans = finalPhrase.split(" ").map((t) => { const s = document.createElement("span"); s.className = "pn-w"; s.textContent = t; fin.appendChild(s); fin.appendChild(document.createTextNode(" ")); return s; });

    /* ---- estado ---- */
    let w = 0, h = 0, bd = null, raf3 = 0, prev = performance.now(), now = 0, pulse = 0, tFin = 0;
    let phase = "idle", T = 0, ni = 0, au = null, auReady = false, unlocked = false, synth = false, waited = 0, resumeBg = false;
    let kh = 0, landY = 0, speed = 300, whites = [], blacks = [], keyOf = {}, bh = 0;
    const lvl = {}, held = {}, tapUntil = {}, sparks = [], parts = [], rockets = [], rings = [], letters = [], timersP = [];
    const after = (fn, ms) => { const id = setTimeout(fn, ms); timersP.push(id); return id; };

    function rr(c, x, y, ww, hh, r) {
      c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + ww - r, y); c.arcTo(x + ww, y, x + ww, y + r, r); c.lineTo(x + ww, y + hh - r); c.arcTo(x + ww, y + hh, x + ww - r, y + hh, r);
      c.lineTo(x + r, y + hh); c.arcTo(x, y + hh, x, y + hh - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath();
    }

    /* ---- teclado grande: se adapta al ancho de la pantalla ---- */
    function layout() {
      const d = Math.min(window.devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
      cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); bd = nightForest(w, h);
      const nW = clamp(Math.round(w / 64), 9, 28), ww = w / nW;
      kh = clamp(h * 0.27, 150, 270); landY = h - kh; bh = kh * 0.62; speed = (landY + 30) / LEAD;
      const first = Math.round((72 - (nW * 12 / 7) / 2) / 12) * 12;
      whites = []; blacks = []; keyOf = {};
      let m = first;
      for (let i = 0; i < nW; i++) { while (!isW(m)) m++; const k = { m, x: i * ww, w: ww, black: false }; whites.push(k); keyOf[m] = k; m++; }
      const bw = ww * 0.58;
      for (let i = 0; i < nW - 1; i++) if (whites[i + 1].m - whites[i].m === 2) { const k = { m: whites[i].m + 1, x: (i + 1) * ww - bw / 2, w: bw, black: true }; blacks.push(k); keyOf[k.m] = k; }
      notes.forEach((n) => { // las notas fuera del teclado se pliegan por octavas
        for (const dlt of [0, -12, 12, -24, 24, -36, 36]) { const c = n.m + dlt; if (keyOf[c]) { n.k = c; break; } }
      });
    }
    layout();
    const onResize = () => layout(); window.addEventListener("resize", onResize);
    const colorOf = (k) => (k < 66 ? ["#d9ccff", "#8d70ff"] : ["#ffc2de", "#ff4f9a"]);

    /* ---- sorpresas: chispitas, corazones y la letra de la nota ---- */
    function sparkle(k, big) {
      const kk = keyOf[k]; if (!kk) return; const cx = kk.x + kk.w / 2, c = colorOf(k)[1];
      for (let i = 0; i < (big ? 6 : 4); i++) sparks.push({ x: cx + rand(-kk.w * 0.3, kk.w * 0.3), y: landY - 6, vx: rand(-34, 34), vy: rand(-150, -70), life: 0, max: rand(0.9, 1.7), ch: pick(["♪", "♡", "✦", "♫", "♥"]), c: pick([c, "#fff1c9", "#ffffff"]), s: rand(16, 26) });
      if (big) sparks.push({ x: cx, y: landY - 30, vx: 0, vy: -90, life: 0, max: 1.4, ch: NAMES[k % 12], c: "#ffffff", s: 34, name: true });
      pulse = Math.max(pulse, big ? 0.55 : 0.3);
    }
    function press(k) { // tecla tocada con el dedo
      const kk = keyOf[k]; if (!kk) return;
      tapUntil[k] = now + 0.28; sparkle(k, true);
      tone(hz(k), 0, 1.3, "triangle", 0.07); tone(hz(k) * 2, 0, 0.8, "sine", 0.02);
    }
    function keyAt(x, y) {
      if (y < landY) return null;
      if (y < landY + bh) for (const b of blacks) if (x >= b.x && x <= b.x + b.w) return b.m;
      for (const k of whites) if (x >= k.x && x < k.x + k.w) return k.m;
      return null;
    }
    let down = false, lastKey = null;
    cv.addEventListener("pointerdown", (e) => { down = true; lastKey = keyAt(e.clientX, e.clientY); if (lastKey != null) press(lastKey); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* ok */ } });
    cv.addEventListener("pointermove", (e) => { if (!down) return; const k = keyAt(e.clientX, e.clientY); if (k != null && k !== lastKey) { lastKey = k; press(k); } });
    const up = () => { down = false; lastKey = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);

    /* ---- fuegos artificiales del final ---- */
    function burst(x, y, n, sp, big) {
      const s = clamp(Math.min(w, h) / 640, 0.8, 1.6), cols = [pick(PAL), pick(PAL), "#ffd166"];
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = rand(0.3, 1) * sp * s; parts.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rand(1.2, 2.2), size: rand(1.4, 3.2) * (big ? 1.3 : 1), color: pick(cols), g: 90 }); }
      rings.push({ x, y, r: 0, a: 0.8, max: (big ? 230 : 150) * s });
      tone(rand(500, 900), 0, 0.5, "sine", 0.03, 1400); tone(rand(900, 1500), 0.05, 0.4, "triangle", 0.02);
    }
    function launch(x, y) { rockets.push({ x0: x + rand(-80, 80), x, y, t: 0, T: rand(0.45, 0.7) }); tone(300, 0, 0.4, "sine", 0.025, 900); }
    function startFinale() {
      phase = "finale"; tFin = 0; pulse = 1; el.classList.add("is-finale");
      const s = clamp(Math.min(w, h) / 640, 0.8, 1.7), pool = ["C", "D", "E", "F", "G", "A", "B"];
      for (let i = 0; i < 14; i++) {
        const k = whites[(i * 3 + 1) % whites.length], a = rand(-2.6, -0.5), v = rand(170, 330) * s;
        letters.push({ txt: NAMES[k.m % 12].length < 3 ? NAMES[k.m % 12] : pool[i % 7], x: k.x + k.w / 2, y: landY + 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ph: rand(0, 6.28), rot: rand(-0.4, 0.4), vr: rand(-1.2, 1.2),
          size: (i % 2 ? 56 : 72) * s, color: PAL[i % PAL.length], boom: 1.4 + i * 0.22 + rand(0, 0.25), t: 0 });
      }
      tone(220, 0, 1.4, "sawtooth", 0.02, 700);
      wspans.forEach((x) => x.classList.add("on")); fin.classList.add("is-in");
      after(() => { fin.classList.remove("is-in"); }, 11800);
    }
    function endFinale() {
      phase = "idle"; el.classList.remove("is-finale", "is-playing"); playBtn.disabled = false; playBtn.textContent = "↻ Escuchar de nuevo";
      T = 0; ni = 0; synth = false;
    }

    /* ---- audio de la canción ---- */
    function stopMelody() {
      if (au) { try { au.pause(); } catch (e) { /* ok */ } au = null; }
      const rd = window.ritmoDia3; if (resumeBg && rd) { rd.reanudarFondo(); resumeBg = false; }
    }
    function startMelody() {
      if (phase !== "idle") return;
      playBtn.disabled = true; playBtn.textContent = "♫ Sonando…"; el.classList.add("is-playing");
      const rd = window.ritmoDia3;
      if (rd) { if (rd.sonando) rd.pause(); rd.silenciarFondo(); resumeBg = !!rd.pausoFondo; }
      wspans.forEach((x) => x.classList.remove("on")); fin.classList.remove("is-in");
      ni = 0; waited = 0; synth = !(seg && seg.src); auReady = false; unlocked = false;
      T = start - LEAD; phase = "pre";
      if (!synth) { // se "desbloquea" el audio con el toque y se arranca cuando terminan de caer las primeras notas
        au = new Audio(seg.src); au.preload = "auto"; au.volume = 0.9;
        au.addEventListener("canplaythrough", () => { auReady = true; });
        au.addEventListener("error", () => { synth = true; });
        const p = au.play();
        if (p && p.then) p.then(() => { if (au && phase === "pre") { au.pause(); try { au.currentTime = start; } catch (e) { /* se ajusta al cargar */ } } unlocked = true; }).catch(() => { synth = true; });
        else unlocked = true;
      }
    }
    playBtn.addEventListener("click", startMelody);

    function onNote(n) {
      if (synth) { tone(hz(n.m), 0, Math.min(1.4, n.d + 0.4), "triangle", 0.07); tone(hz(n.m) * 2, 0, 0.6, "sine", 0.02); }
      sparkle(n.k, false);
    }

    function frame(ts) {
      const dt = Math.min(0.05, (ts - prev) / 1000 || 0.016); prev = ts; now += dt; pulse = Math.max(0, pulse - dt * 2);

      /* reloj de la melodía */
      if (phase === "pre") {
        T += dt;
        if (T >= start) {
          if (synth || !au) { phase = "song"; synth = true; au = null; }
          else if (unlocked && auReady) { phase = "song"; au.play().catch(() => { synth = true; if (au) { au.pause(); au = null; } }); }
          else { T = start - 0.001; waited += dt; if (waited > 5) { synth = true; stopMelody(); phase = "song"; } }
        }
      } else if (phase === "song") {
        if (au && !synth) T = au.currentTime; else T += dt;
        while (ni < notes.length && notes[ni].t <= T) { onNote(notes[ni]); ni++; }
        const rv = T - (end - REVEAL);
        if (rv >= 0) { fin.classList.add("is-in"); const nshow = Math.min(wspans.length, Math.floor(rv / (REVEAL - 2.5) * wspans.length) + 1); wspans.forEach((x, i) => { if (i < nshow) x.classList.add("on"); }); }
        const left = end - T; if (au) au.volume = clamp(left / 1.8, 0, 1) * 0.9;
        if (left <= 0 || (au && au.ended)) { stopMelody(); startFinale(); }
      }
      Object.keys(held).forEach((k) => { held[k] = 0; });
      if (phase === "song" || phase === "pre") notes.forEach((n) => { if (T >= n.t && T <= n.t + Math.min(n.d, 0.9)) held[n.k] = 1; });
      for (const k in keyOf) { const tg = (held[k] || tapUntil[k] > now) ? 1 : 0; lvl[k] = (lvl[k] || 0) + (tg - (lvl[k] || 0)) * Math.min(1, dt * (tg ? 22 : 7)); }

      /* fondo */
      bd.update(dt); g.clearRect(0, 0, w, h); bd.draw(g, 1, pulse);

      /* notas que caen */
      g.textAlign = "center"; g.textBaseline = "middle";
      if (phase === "pre" || phase === "song") {
        for (let i = 0; i < notes.length; i++) {
          const n = notes[i], kk = keyOf[n.k]; if (!kk) continue;
          const yb = landY - (n.t - T) * speed - 2, len = Math.max(n.d * speed * 0.92, 32), yt = yb - len;
          if (yt >= landY - 2 || yb < -4) continue;
          const bot = Math.min(yb, landY - 2), top = Math.max(yt, -10), hh = bot - top; if (hh < 6) continue;
          const pad = kk.black ? 2 : 4, bx = kk.x + pad, bwid = kk.w - pad * 2, col = colorOf(n.k), gr = g.createLinearGradient(0, top, 0, bot);
          gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
          g.save(); g.shadowColor = col[1]; g.shadowBlur = 16; g.fillStyle = gr; rr(g, bx, top, bwid, hh, Math.min(8, bwid / 2.2, hh / 2)); g.fill(); g.restore();
          if (yb - yt >= 28 && bot - top >= 26) { g.fillStyle = "#fff"; g.font = "700 " + clamp(bwid * 0.5, 13, 24) + "px system-ui, sans-serif"; g.fillText(NAMES[n.m % 12], bx + bwid / 2, bot - 15); }
        }
      }

      /* haces de luz sobre las teclas que suenan */
      g.globalCompositeOperation = "lighter";
      for (const k in keyOf) { const L = lvl[k] || 0; if (L < 0.03) continue; const kk = keyOf[k], bg = g.createLinearGradient(0, landY - 220, 0, landY);
        const c = colorOf(+k)[1]; bg.addColorStop(0, "rgba(255,255,255,0)"); bg.addColorStop(1, c + "55"); g.globalAlpha = L; g.fillStyle = bg; g.fillRect(kk.x + 2, landY - 220, kk.w - 4, 220);
        glowDot(g, kk.x + kk.w / 2, landY, kk.w * 1.6, "255,150,210", L * 0.8); }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";

      /* teclado */
      const wg = g.createLinearGradient(0, landY, 0, h); wg.addColorStop(0, "#ffffff"); wg.addColorStop(1, "#e4d7ff");
      whites.forEach((k) => {
        const L = lvl[k.m] || 0, y = landY + 2 + L * 4;
        g.fillStyle = wg; rr(g, k.x + 1, y, k.w - 2, kh + 14, 9); g.fill();
        if (L > 0.02) { g.fillStyle = "rgba(255,110,190," + (0.6 * L) + ")"; rr(g, k.x + 1, y, k.w - 2, kh + 14, 9); g.fill(); }
      });
      const bgd = g.createLinearGradient(0, landY, 0, landY + bh); bgd.addColorStop(0, "#2b1a52"); bgd.addColorStop(1, "#0b0620");
      blacks.forEach((k) => {
        const L = lvl[k.m] || 0, y = landY + 2 + L * 3;
        g.fillStyle = bgd; rr(g, k.x, y - 8, k.w, bh + 8, 6); g.fill();
        if (L > 0.02) { g.fillStyle = "rgba(255,95,175," + (0.75 * L) + ")"; rr(g, k.x, y - 8, k.w, bh + 8, 6); g.fill(); }
      });
      g.save(); g.shadowColor = "#ff8fd8"; g.shadowBlur = 14; g.fillStyle = "rgba(255,160,235,.9)"; g.fillRect(0, landY - 1, w, 3); g.restore();

      /* chispitas, corazones y letras que suben */
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.life += dt; if (s.life > s.max) { sparks.splice(i, 1); continue; }
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy *= 0.985;
        g.globalAlpha = Math.max(0, 1 - s.life / s.max); g.shadowColor = s.c; g.shadowBlur = 12; g.fillStyle = s.c;
        g.font = (s.name ? "700 " : "") + s.s + (s.name ? "px system-ui, sans-serif" : "px serif"); g.fillText(s.ch, s.x, s.y);
      }
      g.globalAlpha = 1; g.shadowBlur = 0;

      /* final: letras que vuelan y estallan en fuegos artificiales */
      if (phase === "finale") {
        tFin += dt;
        if (tFin > 1.0 && tFin < 9.5 && Math.random() < dt * 2.2) launch(rand(w * 0.12, w * 0.88), rand(h * 0.12, h * 0.42));
        if (tFin > 12.2) endFinale();
      }
      for (let i = letters.length - 1; i >= 0; i--) {
        const L = letters[i]; L.t += dt; L.x += (L.vx + Math.sin(L.t * 3 + L.ph) * 70) * dt; L.y += (L.vy + Math.cos(L.t * 2.4 + L.ph) * 60) * dt; L.rot += L.vr * dt;
        if (L.x < 30 || L.x > w - 30) L.vx *= -1; if (L.y < 30 || L.y > landY - 20) L.vy *= -1;
        L.x = clamp(L.x, 20, w - 20); L.y = clamp(L.y, 20, landY);
        if (L.t >= L.boom) { burst(L.x, L.y, 64, 380, true); letters.splice(i, 1); }
      }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]; r.t += dt; const u = Math.min(1, r.t / r.T);
        r.cx = r.x0 + (r.x - r.x0) * u; r.cy = landY + (r.y - landY) * (1 - Math.pow(1 - u, 2));
        parts.push({ x: r.cx, y: r.cy, px: r.cx, py: r.cy, vx: rand(-15, 15), vy: rand(10, 40), life: 0, max: 0.45, size: 2, color: "#ffe9b0", g: 0 });
        if (u >= 1) { burst(r.x, r.y, 70, 340, false); rockets.splice(i, 1); }
      }
      g.globalCompositeOperation = "lighter"; g.lineCap = "round";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; }
        p.px = p.x; p.py = p.y; p.vy += p.g * dt; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt;
        const a = 1 - p.life / p.max; g.globalAlpha = a; g.strokeStyle = p.color; g.lineWidth = p.size;
        g.beginPath(); g.moveTo(p.px - p.vx * 0.02, p.py - p.vy * 0.02); g.lineTo(p.x, p.y); g.stroke();
        glowDot(g, p.x, p.y, p.size * 4, "255,225,240", a * 0.5);
      }
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.r += (r.max - r.r) * dt * 3 + dt * 20; r.a -= dt * 1.1; if (r.a <= 0) { rings.splice(i, 1); continue; } g.globalAlpha = r.a; g.strokeStyle = "rgba(255,190,225,1)"; g.lineWidth = 2.5; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 7); g.stroke(); }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.textAlign = "center"; g.textBaseline = "middle";
      letters.forEach((L) => {
        g.save(); g.translate(L.x, L.y); g.rotate(L.rot); g.shadowColor = L.color; g.shadowBlur = 26; g.fillStyle = L.color;
        g.font = "700 " + L.size + "px 'Cormorant Garamond', Georgia, serif"; g.globalAlpha = Math.min(1, L.t * 4); g.fillText(L.txt, 0, 0); g.restore();
      });
      g.globalAlpha = 1; g.shadowBlur = 0;
      raf3 = requestAnimationFrame(frame);
    }
    raf3 = requestAnimationFrame(frame);

    pnClose = function () {
      cancelAnimationFrame(raf3); window.removeEventListener("resize", onResize); timersP.forEach(clearTimeout); stopMelody();
      el.classList.remove("is-in"); setTimeout(() => el.remove(), 350); pnClose = null; busy = false;
    };
    el.querySelector(".pn-close").addEventListener("click", pnClose);
  };

  function shower(rise, fx, originEl, phrase, sounds) {
    if (busy) return; begin();
    const bd = rise ? notesSky(W, H) : starsSky(W, H); let tb = 0;
    addActor({ update(dt) { tb += dt; bd.update(dt); return tb < 8.8; }, draw(c) { bd.draw(c, Math.min(1, tb / 0.8) * clamp((8.8 - tb) / 1.4, 0, 1)); } });
    const o = originOf(originEl), glyphs = rise ? ["♪", "♫", "♬", "♩"] : ["★", "✦", "✧"], list = [];
    for (let i = 0; i < (rise ? 48 : 70); i++) list.push(rise
      ? { x: o.x, y: o.y, d: i * 0.07, ax: rand(-1, 1), p: rand(0, 6), s: rand(24, 46), v: rand(90, 170), c: pick(PAL), ch: pick(glyphs) }
      : { x: rand(0, W), y: -30, d: i * 0.06, ax: 0, p: rand(0, 6), s: rand(14, 34), v: rand(120, 230), c: pick(["#ffe08a", "#fff1c9", "#ffd166", "#ffffff"]), ch: pick(glyphs) });
    sounds.forEach((f, i) => tone(f, i * 0.15, 1.1, "sine", 0.05));
    later(() => showPhrase(phrase, { hold: 4200, fade: 2800, cls: "fx-message" }), 900);
    let t = 0;
    addActor({
      update(dt) { t += dt; return t < 8; },
      draw(c) {
        c.textAlign = "center"; c.textBaseline = "middle";
        if (rise) { c.strokeStyle = "rgba(220,200,255," + 0.35 * Math.min(1, t) * Math.min(1, (8 - t) / 2) + ")"; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const y = H * 0.38 + i * 14; c.beginPath(); c.moveTo(W * 0.05, y); c.lineTo(W * 0.95, y); c.stroke(); } }
        list.forEach((n) => { const a = t - n.d; if (a < 0) return;
          const x = rise ? n.x + (n.ax * a * 90) + Math.sin(a * 2 + n.p) * 40 : n.x + Math.sin(a + n.p) * 24, y = rise ? n.y - a * n.v : n.y + a * n.v;
          c.globalAlpha = clamp(1 - a / 5, 0, 1) * (rise ? 1 : 0.6 + 0.4 * Math.sin(a * 9 + n.p));
          c.shadowColor = n.c; c.shadowBlur = 18; c.fillStyle = n.c; c.font = n.s + "px serif"; c.fillText(n.ch, x, y); });
        c.globalAlpha = 1; c.shadowBlur = 0;
      } });
  }
  FX.notes = (fx, el) => shower(true, fx, el, (fx && fx.notesPhrase) || "Si pudiera ponerle música a tus sonrisas, sonaría exactamente así.", [523, 659, 784, 1047]);
  FX.stars = (fx, el) => shower(false, fx, el, (fx && fx.starPhrase) || "Pide un deseo, Valery: hoy las estrellas están de tu lado.", [1047, 1319, 1568, 2093]);


  /* =========================================================
   * DÍA 3 · LA NOTA SALTARINA (al tocar la nota musical grande del centro)
   * La nota viaja de un extremo al otro dando saltitos sobre el pentagrama, justo en cada nota
   * del piano de la pista; al terminar la parte elegida explota en fuegos artificiales y
   * aparece una frase en el centro. Ajustes en content.js > día 3 > effects.notaSalto*.
   * ========================================================= */
  let nsClose = null;
  FX.notaSalto = function (fx) {
    if (busy) return; busy = true; fx = fx || {};
    const seg = fx.pianoSegment || {}, cfg = fx.notaSalto || {};
    const A = cfg.start != null ? cfg.start : 1.5, B = cfg.end != null ? cfg.end : 27.5;
    const frase = fx.notaSaltoFrase || "Si mi vida fuera una canción, tú serías la melodía que no quiero que termine nunca, Valery.";
    // notas de la melodía (las más agudas), sin repetir golpes casi simultáneos
    const raw = (seg.notes || []).filter((n) => n[0] >= A && n[0] <= B && n[2] >= 62).sort((a, b) => a[0] - b[0] || b[2] - a[2]);
    const hops = []; raw.forEach((n) => { const l = hops[hops.length - 1]; if (!l || n[0] - l.t > 0.2) hops.push({ t: n[0], m: n[2] }); });
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

    const el = document.createElement("div"); el.className = "fx-nota";
    el.innerHTML = '<canvas class="nb-cv"></canvas><p class="nb-frase"></p><div class="nb-actions"><button type="button" class="nb-again" hidden>↻ Otra vez</button><button type="button" class="nb-close">✕ Cerrar</button></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add("is-in"));
    const cv = el.querySelector(".nb-cv"), g = cv.getContext("2d"), fr = el.querySelector(".nb-frase"), again = el.querySelector(".nb-again");
    const wsp = frase.split(" ").map((t) => { const s = document.createElement("span"); s.className = "nb-w"; s.textContent = t; fr.appendChild(s); fr.appendChild(document.createTextNode(" ")); return s; });

    let w = 0, h = 0, s = 1, raf4 = 0, prev = performance.now(), T = A - 1.2, phase = "play", tF = 0, au = null, audioOn = false, synth = false, resumeBg = false, ni = -1;
    const stars = [], rockets = [], sparks = [], glyphs = [], heads = [], rings = [], keyLit = {}, afters = [];
    const after = (fn, ms) => { const id = setTimeout(fn, ms); afters.push(id); };
    function size() {
      const d = Math.min(window.devicePixelRatio || 1, 2); w = window.innerWidth; h = window.innerHeight; s = clamp(Math.min(w, h * 1.2) / 700, 0.6, 1.4);
      cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      if (!stars.length) for (let i = 0; i < 90; i++) stars.push({ x: Math.random(), y: Math.random() * 0.8, r: rand(0.5, 1.8), p: rand(0, 6) });
    }
    size(); window.addEventListener("resize", size);
    const sp = () => clamp(h / 24, 14, 24), stTop = () => h * 0.36, stBot = () => stTop() + 4 * sp();
    const yOf = (m) => clamp(stBot() + sp() * 2.5 - (m - 62) * sp() * 0.28, stTop() - sp() * 4, stBot() + sp() * 3);
    const xOf = (t) => w * 0.09 + (w * 0.82) * clamp((t - A) / (B - A), 0, 1);
    hops.forEach((p) => { p.x = xOf(p.t); p.y = yOf(p.m); });
    const first = hops[0] || { t: A + 1, x: w * 0.1, y: h * 0.4 };
    const pos = () => { // posición de la nota saltarina en el tiempo T
      if (!hops.length) return { x: w / 2, y: h * 0.4, sq: 0 };
      if (T < first.t) { const u = clamp((T - (first.t - 1.2)) / 1.2, 0, 1); return { x: -60 + (first.x + 60) * u, y: first.y - Math.sin(u * Math.PI) * 70 * s - (1 - u) * 50, sq: 0 }; }
      let i = 0; while (i + 1 < hops.length && hops[i + 1].t <= T) i++;
      const a = hops[i], b = hops[i + 1] || a, dt = Math.max(0.12, b.t - a.t), u = b === a ? 0 : clamp((T - a.t) / dt, 0, 1);
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * Math.min(95, 20 + dt * 120) * s, sq: Math.exp(-(T - a.t) * 10) };
    };
    function burst(x, y, n, sp0, col) { for (let i = 0; i < n; i++) { const a = rand(0, 6.283), v = rand(0.25, 1) * sp0; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, m: rand(0.9, 1.7), c: col || PAL[(Math.random() * PAL.length) | 0] }); } }
    function launch() { rockets.push({ x: rand(w * 0.12, w * 0.88), y: h + 10, ty: rand(h * 0.12, h * 0.5), v: rand(520, 760) }); tone(300, 0, 0.35, "sine", 0.025, 900); }
    function landed(i) {
      const p = hops[i]; heads.push({ x: p.x, y: p.y, t: 0, c: PAL[i % PAL.length] }); rings.push({ x: p.x, y: p.y, t: 0 });
      keyLit[clamp(Math.round((p.m - 62) * 14 / 26), 0, 14)] = 1;
      if (synth) { tone(hz(p.m), 0, 0.9, "triangle", 0.07); tone(hz(p.m) * 2, 0, 0.5, "sine", 0.02); } else tone(hz(p.m) * 2, 0, 0.4, "sine", 0.012);
    }
    function boom() {
      phase = "boom"; tF = 0; const p = pos();
      burst(p.x, p.y, 120, 420 * s, "#fff1c9"); burst(p.x, p.y, 90, 260 * s);
      for (let i = 0; i < 16; i++) glyphs.push({ x: p.x, y: p.y, vx: rand(-260, 260), vy: rand(-380, -60), l: 0, ch: ["♪", "♫", "♬", "♩"][i % 4], c: PAL[i % PAL.length], r: rand(-3, 3) });
      tone(120, 0, 1.2, "sawtooth", 0.03, 40); tone(880, 0.05, 1.2, "sine", 0.03, 220);
      if (au) { const a0 = au, v0 = a0.volume; let k = 0; const f = setInterval(() => { k++; a0.volume = Math.max(0, v0 * (1 - k / 14)); if (k >= 14) { clearInterval(f); a0.pause(); } }, 100); }
      after(() => { phase = "finale"; wsp.forEach((x, i) => after(() => x.classList.add("on"), i * 380)); fr.classList.add("is-in"); }, 900);
      after(() => { again.hidden = false; }, 900 + wsp.length * 380 + 1500);
    }
    function start() {
      const rd = window.ritmoDia3; if (rd) { if (rd.sonando) rd.pause(); rd.silenciarFondo(); resumeBg = !!rd.pausoFondo; }
      if (!seg.src) { synth = true; return; }
      au = new Audio(seg.src); au.volume = 0.95; au.preload = "auto";
      au.addEventListener("error", () => { synth = true; au = null; });
      au.addEventListener("playing", () => { audioOn = true; });
      const go = () => { try { au.currentTime = A - 1.2 < 0 ? 0 : A - 1.2; } catch (e) { /* se ajusta al cargar */ } const p = au.play(); if (p && p.catch) p.catch(() => { synth = true; au = null; }); };
      go();
    }
    function frame(ts) {
      raf4 = requestAnimationFrame(frame); const dt = Math.min(0.05, (ts - prev) / 1000); prev = ts;
      if (phase === "play") {
        if (au && audioOn && !au.paused) T = au.currentTime; else T += dt;
        while (ni + 1 < hops.length && hops[ni + 1].t <= T) { ni++; landed(ni); }
        if (T >= B) boom();
      } else tF += dt;
      // fondo
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#0a0622"); bg.addColorStop(0.6, "#241347"); bg.addColorStop(1, "#3b1a52");
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      stars.forEach((q) => { g.globalAlpha = 0.35 + 0.35 * Math.sin(ts / 700 + q.p); g.fillStyle = "#fff"; g.beginPath(); g.arc(q.x * w, q.y * h, q.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
      const fin = phase !== "play", fade = fin ? clamp(1 - tF / 1.2, 0, 1) : 1;
      // pentagrama
      g.strokeStyle = "rgba(220,200,255," + 0.4 * fade + ")"; g.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) { const y = stTop() + i * sp(); g.beginPath(); g.moveTo(w * 0.04, y); g.lineTo(w * 0.96, y); g.stroke(); }
      g.fillStyle = "rgba(240,225,255," + 0.7 * fade + ")"; g.font = sp() * 5.2 + "px serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("𝄞", w * 0.04, stTop() + sp() * 2.3);
      // piano de abajo
      const kw = (w * 0.9) / 15, ky = h - clamp(h * 0.16, 70, 120), kh = h - ky;
      for (let i = 0; i < 15; i++) {
        keyLit[i] = (keyLit[i] || 0) * Math.pow(0.04, dt); const l = keyLit[i], x = w * 0.05 + i * kw;
        g.globalAlpha = fade; g.fillStyle = l > 0.05 ? "rgba(255," + (240 - 100 * l | 0) + "," + (255 - 40 * l | 0) + ",1)" : "#f4eefc"; g.fillRect(x + 1.5, ky, kw - 3, kh - 6);
        if (l > 0.05) { g.shadowColor = "#ff5fa2"; g.shadowBlur = 24 * l; g.fillStyle = "rgba(255,95,162," + 0.55 * l + ")"; g.fillRect(x + 1.5, ky, kw - 3, kh - 6); g.shadowBlur = 0; }
      }
      [1, 2, 4, 5, 6, 8, 9, 11, 12, 13].forEach((i) => { g.fillStyle = "#1b0f33"; g.fillRect(w * 0.05 + i * kw - kw * 0.28, ky, kw * 0.56, kh * 0.58); }); g.globalAlpha = 1;
      // cabezas de nota que quedan en el pentagrama
      heads.forEach((n) => { n.t += dt; const a = clamp(n.t * 3, 0, 1) * fade * (phase === "play" ? 0.9 : 1);
        g.globalAlpha = a; g.shadowColor = n.c; g.shadowBlur = 14; g.fillStyle = n.c; g.beginPath(); g.ellipse(n.x, n.y, sp() * 0.62, sp() * 0.46, -0.35, 0, 7); g.fill();
        g.strokeStyle = n.c; g.lineWidth = 2; g.beginPath(); g.moveTo(n.x + sp() * 0.55, n.y - 2); g.lineTo(n.x + sp() * 0.55, n.y - sp() * 2.4); g.stroke(); g.shadowBlur = 0; }); g.globalAlpha = 1;
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; if (r.t > 0.7) { rings.splice(i, 1); continue; } g.strokeStyle = "rgba(255,225,245," + (1 - r.t / 0.7) * 0.8 + ")"; g.lineWidth = 2; g.beginPath(); g.arc(r.x, r.y, 8 + r.t * 70 * s, 0, 7); g.stroke(); }
      // la nota saltarina
      if (phase === "play" && hops.length) {
        const p = pos(), sy = 1 - 0.3 * p.sq, sx = 1 + 0.22 * p.sq;
        g.save(); g.translate(p.x, p.y); g.scale(sx, sy); g.rotate(Math.sin(T * 9) * 0.12);
        g.shadowColor = "#ff8fd0"; g.shadowBlur = 36; g.fillStyle = "#ffffff"; g.font = "bold " + 120 * s + "px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("♪", 0, 0); g.shadowColor = "#8b5cf6"; g.shadowBlur = 50; g.fillText("♪", 0, 0); g.restore();
        g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(p.x, p.y + sp() * 2.2 + 8, 26 * s * (1 - p.sq * 0.2), 6 * s, 0, 0, 7); g.fill();
      }
      // fuegos artificiales
      if (fin && phase === "finale" && Math.random() < dt * 3.2) launch();
      g.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.y -= r.v * dt; g.fillStyle = "#ffe9b0"; g.fillRect(r.x - 1.5, r.y, 3, 14);
        if (r.y <= r.ty) { burst(r.x, r.y, 70, rand(170, 280) * s); tone(rand(180, 260), 0, 0.5, "triangle", 0.03, 60); rockets.splice(i, 1); } }
      for (let i = sparks.length - 1; i >= 0; i--) { const k = sparks[i]; k.l += dt; if (k.l > k.m) { sparks.splice(i, 1); continue; }
        k.vy += 150 * dt; k.vx *= 0.985; k.vy *= 0.985; k.x += k.vx * dt; k.y += k.vy * dt;
        g.globalAlpha = 1 - k.l / k.m; g.fillStyle = k.c; g.beginPath(); g.arc(k.x, k.y, 2.4, 0, 7); g.fill(); }
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      for (let i = glyphs.length - 1; i >= 0; i--) { const k = glyphs[i]; k.l += dt; if (k.l > 2.4) { glyphs.splice(i, 1); continue; } k.vy += 220 * dt; k.x += k.vx * dt; k.y += k.vy * dt;
        g.globalAlpha = 1 - k.l / 2.4; g.save(); g.translate(k.x, k.y); g.rotate(k.l * k.r); g.shadowColor = k.c; g.shadowBlur = 14; g.fillStyle = k.c; g.font = 38 * s + "px serif"; g.textAlign = "center"; g.fillText(k.ch, 0, 0); g.restore(); }
      g.globalAlpha = 1; g.shadowBlur = 0;
    }
    function reiniciar() {
      afters.forEach(clearTimeout); afters.length = 0; wsp.forEach((x) => x.classList.remove("on")); fr.classList.remove("is-in"); again.hidden = true;
      heads.length = 0; sparks.length = 0; rockets.length = 0; glyphs.length = 0; ni = -1; T = A - 1.2; phase = "play"; audioOn = false; synth = false;
      if (au) { au.pause(); au = null; } start();
    }
    nsClose = function () {
      cancelAnimationFrame(raf4); window.removeEventListener("resize", size); afters.forEach(clearTimeout); if (au) { try { au.pause(); } catch (e) { /* ok */ } au = null; }
      const rd = window.ritmoDia3; if (resumeBg && rd) { rd.reanudarFondo(); resumeBg = false; }
      el.classList.remove("is-in"); setTimeout(() => el.remove(), 350); nsClose = null; busy = false;
    };
    el.querySelector(".nb-close").addEventListener("click", nsClose);
    again.addEventListener("click", reiniciar);
    start(); raf4 = requestAnimationFrame(frame);
  };

  FX.stopAll = function () {
    if (nsClose) nsClose();
    if (rhClose) rhClose();
    if (pnClose) pnClose();
    if (camEl) closeCamera();
    actors.clear();
    timers.forEach((id) => clearTimeout(id)); timers.clear();
    phraseEls.forEach((el) => el.remove()); phraseEls.clear();
    if (canvas && ctx) ctx.clearRect(0, 0, W, H);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    setSkip(false);
    if (scene3dPromise) scene3dPromise.then((m) => m.closeAll && m.closeAll()).catch(() => {});
    busy = false;
  };
})();
