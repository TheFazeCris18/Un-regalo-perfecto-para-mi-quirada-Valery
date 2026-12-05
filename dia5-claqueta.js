/* =========================================================
   DÍA 5 · EL GRAN ESTRENO (dia5-claqueta.js + dia5-claqueta.css)
   El cuadrito del CENTRO de “La sala de cine” (la claqueta 🎬) es el espectáculo principal:
   · Mientras espera, brilla: aro de luz que gira, bombillitas de marquesina, destellos,
     barrido de brillo y la claqueta “golpea” sola de vez en cuando.
   · Al tocarlo: redoble de tambores → se abre el telón rojo → baja una claqueta gigante →
     LUCES… CÁMARA… ¡ACCIÓN! → ¡CLAP! → la claqueta estalla en luz y aparece VALERY en
     letras doradas con rayos, fuegos artificiales, confeti y corazones.
     Después puedes tocar la pantalla para lanzar más fuegos artificiales.
   Se conecta con content.js > día 5 > "coreEffect": "claqueta" (y por si el borrador guardado
   no lo trae, el propio cuadrito se engancha solo).
   Para cambiar los textos, edita TABLERO, TITULO y LINEAS aquí abajo.
   ========================================================= */
(function () {
  "use strict";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var K = REDUCED ? 0.55 : 1;   // con “reducir movimiento” la secuencia es más corta y más calmada

  /* ------------------------- TEXTOS (edítalos) ------------------------- */
  var TABLERO = { pelicula: "VALERY Y YO", director: "MI CORAZÓN", escena: "5", toma: "1", fecha: "05·12·26" };
  var TITULO = { kicker: "★  UN ESTRENO ÚNICO  ★", nombre: "VALERY", sub: "Una función privada · 5 de diciembre de 2026" };
  var LINEAS = [
    "Protagonista, directora y dueña de todos mis aplausos.",
    "Ayer dijiste que sí, y desde entonces todo se ve en technicolor.",
    "Gracias por ser mi enamorada, Valery. ♥",
    "Esta película no tiene final: solo cambia de escena."
  ];
  var COLORES = ["#ffd98a", "#ff7ab8", "#8f7bff", "#35e0c0", "#fff4dd", "#ff9a3c", "#ff5f7e"];

  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* =====================================================================
     1. EL CUADRITO CENTRAL VIVO
     ===================================================================== */
  function decorar(core) {
    if (core.hasAttribute("data-claq")) return;
    core.setAttribute("data-claq", "1");
    var icono = (core.textContent || "").trim() || "🎬";
    core.textContent = "";
    core.appendChild(el("span", "claq-aro")); core.appendChild(el("span", "claq-bombillas")); core.appendChild(el("span", "claq-bombillas b2"));
    core.appendChild(el("span", "claq-brillo")); core.appendChild(el("span", "claq-emoji", icono));
    [[-14, 6, 15, 0], [96, 0, 12, .7], [102, 52, 16, 1.4], [-18, 60, 11, 2], [88, 96, 14, .3], [8, 104, 12, 1.1], [48, -22, 13, 1.8], [60, 112, 10, 2.4]].forEach(function (c, i) {
      var s = el("span", "claq-chispa", i % 3 === 0 ? "✦" : i % 3 === 1 ? "✧" : "★");
      s.style.setProperty("--x", c[0] + "%"); s.style.setProperty("--y", c[1] + "%"); s.style.setProperty("--s", c[2] + "px"); s.style.setProperty("--r", c[3] + "s"); s.style.setProperty("--d", (2 + (i % 3) * .5) + "s");
      core.appendChild(s);
    });
    core.appendChild(el("span", "claq-play", "▶"));
    var st = core.closest && core.closest(".diorama-stage"); if (st) st.setAttribute("data-claq-haz", "");
    core.setAttribute("aria-label", "Abrir el gran estreno");
    // se engancha solo (capturando) para que funcione aunque el borrador guardado no traiga coreEffect
    core.addEventListener("click", function (e) {
      e.stopImmediatePropagation();
      core.classList.remove("core-activated"); void core.offsetWidth; core.classList.add("core-activated");
      abrir();
    }, true);
  }
  var pend = false;
  function buscar() { pend = false; var c = document.querySelectorAll(".scene-day-5 .diorama-core:not([data-claq])"); Array.prototype.forEach.call(c, decorar); }
  function vigilar() { if (!pend) { pend = true; requestAnimationFrame(buscar); } }
  if (window.MutationObserver) new MutationObserver(vigilar).observe(document.body, { childList: true, subtree: true });
  vigilar();

  /* =====================================================================
     2. SONIDO (sin archivos: todo sintetizado)
     ===================================================================== */
  var ctx = null, master = null, buf = null, voz = true;
  function audio() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function ruido() { if (!buf) { buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); var d = buf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return buf; }
  function sRuido(t0, dur, tipo, fr, vol) {
    if (!voz || !audio()) return;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + t0;
    s.buffer = ruido(); f.type = tipo; f.frequency.value = fr; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  function sTono(t0, f1, dur, tipo, vol, f2, lp, ataque) {
    if (!voz || !audio()) return;
    var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0, a = ataque || .008, out = g;
    o.type = tipo || "sine"; o.frequency.setValueAtTime(f1, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); if (lp) { var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; g.connect(f); out = f; }
    out.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  function sRedoble(dur) {   // redoble de tambores que acelera y sube
    var t = 0, n = 0; while (t < dur) { var p = t / dur; sRuido(t, .13, "bandpass", 180 + p * 220, .06 + p * .2); if (n % 4 === 0) sTono(t, 110, .12, "sine", .1 + p * .2, 60); t += .125 - p * .085; n++; }
  }
  function sFanfarria(gran) {
    var acorde = gran ? [261.6, 329.6, 392, 523.3, 659.3] : [196, 293.7, 392, 493.9];
    acorde.forEach(function (f, i) { sTono(0, f, gran ? 3.4 : 2, "sawtooth", .07, null, 1500, .35 + i * .03); sTono(0, f * 1.003, gran ? 3.4 : 2, "square", .03, null, 1100, .4); });
    var notas = gran ? [[392, 0, .16], [523, .16, .16], [659, .32, .16], [784, .48, .9], [1047, 1, 1.4]] : [[392, 0, .16], [392, .2, .16], [523, .4, 1.1]];
    notas.forEach(function (n) { sTono(n[1], n[0], n[2], "sawtooth", .1, null, 2600, .02); sTono(n[1], n[0] * 2, n[2], "triangle", .05, null, 3000, .02); });
    if (gran) { sRuido(0, 1.2, "lowpass", 900, .3); sTono(0, 90, 1.4, "sine", .5, 38); }
  }
  function sClap() { sRuido(0, .09, "bandpass", 2800, .7); sRuido(0, .22, "lowpass", 700, .7); sTono(0, 170, .28, "sine", .85, 42); }
  function sObturador() { sRuido(0, .035, "highpass", 3500, .4); sRuido(.07, .05, "highpass", 2200, .4); }
  function sTick(f) { sTono(0, f, .22, "triangle", .2, null, 3200); sTono(0, f * 2, .22, "sine", .06); }
  function sPop(v) { sRuido(0, .3, "lowpass", 1400 + Math.random() * 500, .18 * (v || 1)); sTono(0, 220 + Math.random() * 120, .35, "sine", .1 * (v || 1), 55); }
  function sBrillo() { [1318, 1568, 1976, 2349, 2637].forEach(function (f, i) { sTono(i * .06, f, .6, "sine", .06); }); }

  /* =====================================================================
     3. PARTÍCULAS (confeti, chispas, corazones, fuegos artificiales)
     ===================================================================== */
  var ov = null, cv = null, cx = null, W = 0, H = 0, dpr = 1, raf = 0, last = 0, P = [], fase = 0, tFuego = 0, tCorazon = 0, tBrasa = 0, abierto = false, run = 0, timers = [], fondoPausado = false;
  var MAX = window.innerWidth < 700 ? 700 : 1500;

  function chispa(x, y, vx, vy, col, vida, s, g, d) { if (P.length > MAX) return; P.push({ t: 0, x: x, y: y, vx: vx, vy: vy, col: col, v: vida, m: vida, s: s || 2, g: g == null ? 160 : g, d: d || .985 }); }
  function confeti(x, y, vx, vy, col) { if (P.length > MAX) return; P.push({ t: 1, x: x, y: y, vx: vx, vy: vy, col: col || pick(COLORES), v: rnd(3.5, 6), m: 5, w: rnd(6, 12), h: rnd(4, 8), rot: rnd(0, 6.28), vr: rnd(-9, 9), ph: rnd(0, 6.28), g: 380, d: .985 }); }
  function corazon(x, y, s, col) { if (P.length > MAX) return; P.push({ t: 2, x: x, y: y, vx: rnd(-14, 14), vy: -rnd(40, 95), col: col || pick(["#ff7ab8", "#ff5f7e", "#ffb0d2", "#ffd98a"]), v: rnd(4, 7), m: 6, s: s || rnd(7, 17), ph: rnd(0, 6.28), g: 0, d: 1 }); }
  function estrellita(x, y, vx, vy, col) { if (P.length > MAX) return; P.push({ t: 4, x: x, y: y, vx: vx, vy: vy, col: col || "#fff4dd", v: rnd(.8, 1.6), m: 1.4, s: rnd(5, 11), rot: rnd(0, 6.28), vr: rnd(-3, 3), g: 60, d: .97 }); }
  function cohete(x, tx, ty, forma) { P.push({ t: 3, x: x, y: H + 10, vx: (tx - x) / 1.25, vy: -(H + 10 - ty) / 1.25 * 1.15, ty: ty, forma: forma, col: pick(COLORES), v: 3, m: 3, g: 70, d: 1 }); }

  function explosion(x, y, forma, col, grande) {
    var n = (REDUCED ? .55 : 1) * (grande ? 1.25 : 1), i, a, sp, c2 = pick(COLORES), c;
    sPop(grande ? 1.1 : .8);
    if (forma === "corazon") {
      var k = rnd(7.5, 9.5) * (W < 600 ? .75 : 1) * (grande ? 1.2 : 1), m = Math.round(70 * n);
      for (i = 0; i < m; i++) { a = i / m * 6.2832; var hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); chispa(x, y, hx * k, hy * k, i % 5 === 0 ? "#fff4dd" : col, rnd(1.3, 1.8), 2.3, 70, .955); }
    } else if (forma === "anillo") {
      sp = rnd(190, 250) * (W < 600 ? .75 : 1); for (i = 0; i < 64 * n; i++) { a = i / (64 * n) * 6.2832; chispa(x, y, Math.cos(a) * sp, Math.sin(a) * sp * .5 + 0, col, rnd(1.2, 1.6), 2.2, 90, .955); chispa(x, y, Math.cos(a) * sp * .55, Math.sin(a) * sp * .55, c2, rnd(1, 1.4), 1.8, 90, .95); }
    } else if (forma === "estrella") {
      var R = rnd(210, 260) * (W < 600 ? .75 : 1); for (var p = 0; p < 5; p++) { var a0 = p / 5 * 6.2832 - 1.5708, a1 = (p + 1) / 5 * 6.2832 - 1.5708;
        for (i = 0; i < 14 * n; i++) { var u = i / (14 * n); chispa(x, y, (Math.cos(a0) * (1 - u) + Math.cos(a1) * u) * R * (.55 + .45 * Math.sin(u * 3.14)) , (Math.sin(a0) * (1 - u) + Math.sin(a1) * u) * R * (.55 + .45 * Math.sin(u * 3.14)), col, rnd(1.2, 1.6), 2.4, 80, .955); } }
    } else if (forma === "sauce") {
      for (i = 0; i < 90 * n; i++) { a = rnd(0, 6.2832); sp = rnd(60, 260) * (W < 600 ? .78 : 1); chispa(x, y, Math.cos(a) * sp, Math.sin(a) * sp, i % 3 ? "#ffd98a" : "#fff4dd", rnd(2, 3.2), 2, 130, .965); }
    } else {
      for (i = 0; i < 100 * n; i++) { a = rnd(0, 6.2832); sp = rnd(40, 270) * (W < 600 ? .78 : 1) * (Math.random() < .5 ? 1 : .6); c = Math.random() < .7 ? col : c2; chispa(x, y, Math.cos(a) * sp, Math.sin(a) * sp, c, rnd(1.1, 1.9), rnd(1.6, 2.8), 110, .957); }
    }
    for (i = 0; i < (grande ? 10 : 4); i++) estrellita(x, y, rnd(-130, 130), rnd(-140, 40), "#fff4dd");
  }
  function cañon(x, y, ang, n, fuerza) {
    for (var i = 0; i < n; i++) { var a = ang + rnd(-.42, .42), s = rnd(.35, 1) * fuerza; confeti(x, y, Math.cos(a) * s, Math.sin(a) * s); }
    for (i = 0; i < 14; i++) { var b = ang + rnd(-.5, .5), t = rnd(.2, 1) * fuerza; chispa(x, y, Math.cos(b) * t, Math.sin(b) * t, "#ffe6a6", rnd(.7, 1.3), 2.2, 220, .96); }
  }
  function lluviaConfeti(n) { for (var i = 0; i < n; i++) confeti(rnd(0, W), -20 - rnd(0, 120), rnd(-40, 40), rnd(60, 200)); }

  function corazonPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.3, y - s * .1, x - s * .55, y - s * 1.0, x, y - s * .35); c.bezierCurveTo(x + s * .55, y - s * 1.0, x + s * 1.3, y - s * .1, x, y + s * .9); c.closePath(); }
  function estrellaPath(c, x, y, s, rot) { c.beginPath(); for (var i = 0; i < 8; i++) { var r = i % 2 ? s * .22 : s, a = rot + i * .7854; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }

  function paso(dt, t) {
    var i, p;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    // fuegos artificiales y corazones solo durante el título
    if (fase >= 2) {
      tFuego -= dt; if (tFuego <= 0) { tFuego = rnd(.7, 1.7) / (REDUCED ? .5 : 1); cohete(rnd(W * .12, W * .88), rnd(W * .15, W * .85), rnd(H * .12, H * .48), pick(["peonia", "corazon", "anillo", "estrella", "sauce", "corazon"])); }
      tCorazon -= dt; if (tCorazon <= 0) { tCorazon = rnd(.18, .4) / (REDUCED ? .5 : 1); corazon(rnd(0, W), H + 10); }
      tBrasa -= dt; if (tBrasa <= 0) { tBrasa = .22; confeti(rnd(0, W), -14, rnd(-30, 30), rnd(40, 110)); }
    }
    cx.globalCompositeOperation = "lighter";
    for (i = P.length - 1; i >= 0; i--) {
      p = P[i]; p.v -= dt;
      if (p.v <= 0 && p.t !== 3) { P.splice(i, 1); continue; }
      if (p.t === 3) {   // cohete
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt;
        chispa(p.x, p.y, rnd(-14, 14), rnd(10, 40), "#ffd9a0", rnd(.3, .5), 1.6, 40, .95);
        if (p.y <= p.ty || p.vy > -30) { explosion(p.x, p.y, p.forma, p.col, false); P.splice(i, 1); continue; }
        cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(p.x, p.y, 2.4, 0, 6.2832); cx.fill(); continue;
      }
      var f = Math.pow(p.d, dt * 60); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      var al = Math.max(0, Math.min(1, p.v / p.m));
      if (p.t === 0) {   // chispa con estela
        cx.globalAlpha = Math.min(1, al * 1.6); cx.strokeStyle = p.col; cx.lineWidth = p.s * (.5 + al * .6); cx.lineCap = "round";
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .03, p.y - p.vy * .03); cx.stroke();
      } else if (p.t === 1) {   // confeti que gira en 3D
        p.rot += p.vr * dt; p.ph += dt * 7; var sc = Math.cos(p.ph); cx.globalCompositeOperation = "source-over"; cx.globalAlpha = Math.min(1, al * 2);
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, sc); cx.fillStyle = p.col; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore(); cx.globalCompositeOperation = "lighter";
      } else if (p.t === 2) {   // corazón que sube y se balancea
        p.x += Math.sin(t * 2.2 + p.ph) * 18 * dt; cx.globalAlpha = Math.min(1, al * 1.5) * .85; cx.fillStyle = p.col; corazonPath(cx, p.x, p.y, p.s); cx.fill();
      } else if (p.t === 4) {   // destello de 4 puntas
        p.rot += p.vr * dt; cx.globalAlpha = Math.min(1, al * 1.4); cx.fillStyle = p.col; estrellaPath(cx, p.x, p.y, p.s * (.5 + al * .5), p.rot); cx.fill();
      }
    }
    cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
  }
  function marco(ts) {
    if (!abierto) return; raf = requestAnimationFrame(marco);
    var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; paso(dt, ts / 1000);
  }
  function medir() {
    if (!ov || !cv) return;
    dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2); W = ov.clientWidth; H = ov.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }

  /* =====================================================================
     4. LA FUNCIÓN
     ===================================================================== */
  function at(ms, fn) { var id = run; timers.push(setTimeout(function () { if (id === run && abierto) fn(); }, ms * K)); }
  function q(s) { return ov && ov.querySelector(s); }
  function reinicia(e, cls) { if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
  function cartel(texto, extra) { var c = q(".claq-cap"); if (!c) return; c.textContent = texto; c.classList.remove("pop", "accion"); void c.offsetWidth; c.classList.add("pop"); if (extra) c.classList.add(extra); }
  function flash(cls) { reinicia(q(".claq-flash"), cls || "go"); var f = q(".claq-flash"); f.classList.remove(cls === "go2" ? "go" : "go2"); }
  function onda() { var o = el("div", "claq-onda"); o.addEventListener("animationend", function () { o.remove(); }); if (ov) ov.appendChild(o); }
  function centro() { var t = q(".claq-tablero"), r = t ? t.getBoundingClientRect() : null; return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : { x: W / 2, y: H / 2, w: 300 }; }

  function secuencia() {
    var i;
    q(".claq-marq").classList.add("on");
    sRedoble(3.1 * K);
    at(3000, function () { q(".claq-telon").classList.add("abre"); sFanfarria(false); sBrillo(); });
    at(3300, function () { q(".claq-tablero").classList.add("entra"); });
    at(4700, function () { var t = q(".claq-tablero"); t.classList.remove("entra"); t.classList.add("flota"); fase = 1; });
    at(5100, function () { cartel("LUCES…"); sTick(660); flash("go2"); });
    at(6400, function () { cartel("CÁMARA…"); sTick(880); sObturador(); flash("go2"); });
    at(6750, function () { sObturador(); flash("go2"); });
    at(7800, function () { cartel("¡ACCIÓN!", "accion"); sTick(1175); sRedoble(.6); });
    at(8350, function () {   // ¡CLAP!
      var p = q(".claq-palo"); p.classList.remove("alta"); p.classList.add("baja"); sClap(); flash("go2"); reinicia(q(".claq-esc"), "sacude"); onda();
      var c = centro(); for (i = 0; i < 40; i++) chispa(c.x + rnd(-c.w / 2, c.w / 2), c.y - c.w * .2, rnd(-240, 240), rnd(-260, -40), pick(COLORES), rnd(.6, 1.2), 2.4, 300, .95);
    });
    at(9000, function () { reinicia(q(".claq-tablero"), "boom"); sBrillo(); });
    at(9180, function () { final(); });
  }

  function final(rapido) {
    if (fase >= 2) return; fase = 2; var c = centro();
    var t = q(".claq-tablero"); if (rapido && t) t.style.display = "none";
    q(".claq-telon").classList.add("abre");
    ov.classList.add("fin"); q(".claq-salta").classList.add("off");
    sFanfarria(true); flash("go"); reinicia(q(".claq-esc"), "sacude2"); onda(); if (!rapido) setTimeout(onda, 220);
    explosion(c.x, c.y, "peonia", "#ffd98a", true);
    cañon(0, H, -1.05, 60, 900); cañon(W, H, -2.1, 60, 900); cañon(W * .5, H, -1.57, 40, 1000);
    lluviaConfeti(60);
    var ti = q(".claq-titulo"); ti.classList.add("on"); q(".claq-nombre").classList.add("brilla"); q(".claq-marq").textContent = "★  ESTRENO MUNDIAL  ★";
    at(1200, function () { explosion(W * .22, H * .3, "corazon", "#ff7ab8", true); sPop(1); });
    at(1700, function () { explosion(W * .78, H * .3, "estrella", "#ffd98a", true); });
    at(2400, function () { sBrillo(); });
    var li = 0; function linea() { if (!abierto || !ov) return; var l = q(".claq-linea"); l.textContent = LINEAS[li++ % LINEAS.length]; l.classList.remove("on"); void l.offsetWidth; l.classList.add("on"); at(5400 / K, linea); }
    at(3600, linea);
    at(4200, function () { q(".claq-botones").classList.add("on"); q(".claq-pista").classList.add("on"); });
  }

  function tocar(x, y) {
    if (fase < 2) return; audio();
    var f = pick(["peonia", "corazon", "anillo", "estrella", "sauce"]);
    explosion(x, y, f, pick(COLORES), false); cañon(x, y, -1.57, 14, 420); if (Math.random() < .5) sBrillo();
  }

  /* ---------- abrir / cerrar ---------- */
  function construir() {
    ov = el("div", "claq-ov"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "El gran estreno");
    var letras = TITULO.nombre.split("").map(function (ch, i) { return '<span style="--i:' + i + '">' + ch + "</span>"; }).join("");
    ov.innerHTML =
      '<div class="claq-fondo"></div><div class="claq-rayos"></div><div class="claq-suelo"></div>' +
      '<div class="claq-haz h1"></div><div class="claq-haz h2"></div><div class="claq-haz h3"></div>' +
      '<div class="claq-esc">' +
        '<div class="claq-tablero" aria-hidden="true"><div class="claq-palo alta"></div><div class="claq-fijo"></div><div class="claq-cuerpo">' +
          '<div class="claq-fila"><small>PELÍCULA</small><b>' + TABLERO.pelicula + '</b></div>' +
          '<div class="claq-fila"><small>DIRECTOR</small><b>' + TABLERO.director + '</b></div>' +
          '<div class="claq-fila dos"><div><small>ESCENA</small><b>' + TABLERO.escena + '</b></div><div><small>TOMA</small><b>' + TABLERO.toma + '</b></div><div><small>FECHA</small><b>' + TABLERO.fecha + '</b></div></div>' +
        '</div></div>' +
        '<div class="claq-titulo"><div class="claq-kick">' + TITULO.kicker + '</div><div class="claq-nombre" aria-label="' + TITULO.nombre + '">' + letras + '</div><div class="claq-sub">' + TITULO.sub + '</div><p class="claq-linea" aria-live="polite"></p></div>' +
      '</div>' +
      '<div class="claq-telon"><div class="claq-tela i"></div><div class="claq-tela d"></div></div><div class="claq-cenefa"></div>' +
      '<div class="claq-marq">★  ESTRENO  ★</div><div class="claq-cap" aria-live="assertive"></div>' +
      '<canvas class="claq-fx"></canvas><div class="claq-flash"></div>' +
      '<p class="claq-pista">Toca la pantalla para lanzar fuegos artificiales ✨</p>' +
      '<div class="claq-botones"><button type="button" class="claq-btn" data-a="otra">🎬 Otra toma</button><button type="button" class="claq-btn dos" data-a="cerrar">Cerrar</button></div>' +
      '<button type="button" class="claq-salta" aria-label="Saltar la introducción">Saltar ⏭</button>' +
      '<button type="button" class="claq-x" aria-label="Cerrar">✕</button><button type="button" class="claq-voz" aria-label="Sonido" aria-pressed="' + voz + '">' + (voz ? "🔊" : "🔇") + "</button>";
    document.body.appendChild(ov); cv = q(".claq-fx"); cx = cv.getContext("2d");
    q(".claq-x").addEventListener("click", function (e) { e.stopPropagation(); cerrar(); });
    q(".claq-voz").addEventListener("click", function (e) { e.stopPropagation(); voz = !voz; e.currentTarget.textContent = voz ? "🔊" : "🔇"; e.currentTarget.setAttribute("aria-pressed", String(voz)); });
    q(".claq-salta").addEventListener("click", function (e) { e.stopPropagation(); run++; timers.forEach(clearTimeout); timers = []; final(true); });
    ov.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-a]"); if (!b) return; e.stopPropagation(); if (b.dataset.a === "cerrar") cerrar(); else reiniciar(); });
    ov.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; var r = ov.getBoundingClientRect(); tocar(e.clientX - r.left, e.clientY - r.top); });
  }
  function pausarOtros() {
    document.querySelectorAll(".gift-modal video, .gift-modal audio").forEach(function (m) { try { m.pause(); } catch (e) {} });
    var c = window.cancionDia4; if (c) { if (c.sonando) c.pause(); c.silenciarFondo(); fondoPausado = true; }
  }
  function abrir() {
    if (abierto) return; abierto = true; run++; timers = []; P = []; fase = 0; tFuego = 1.2; tCorazon = .5; last = 0;
    audio(); pausarOtros(); construir(); medir();
    document.documentElement.classList.add("claq-activo"); window.addEventListener("resize", medir); document.addEventListener("keydown", tecla, true);
    requestAnimationFrame(function () { if (!ov) return; ov.classList.add("in"); raf = requestAnimationFrame(marco); secuencia(); });
  }
  function tecla(e) { if (e.key === "Escape" && abierto) { e.stopImmediatePropagation(); e.preventDefault(); cerrar(); } }
  function desmontar(rapido) {
    abierto = false; run++; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
    window.removeEventListener("resize", medir); document.removeEventListener("keydown", tecla, true); document.documentElement.classList.remove("claq-activo");
    var o = ov; ov = null; cv = null; cx = null; P = [];
    if (o) { if (rapido) o.remove(); else { o.classList.remove("in"); o.classList.add("sale"); setTimeout(function () { o.remove(); }, 650); } }
  }
  function cerrar() {
    if (!abierto) return; desmontar(false);
    if (fondoPausado && window.cancionDia4) window.cancionDia4.reanudarFondo(); fondoPausado = false;
  }
  function reiniciar() { if (!abierto) return; desmontar(true); abrir(); }

  /* ---------- conexión con la casilla ---------- */
  var FX = window.ValeryFX = window.ValeryFX || {};
  FX.claqueta = function () { abrir(); };
  var prev = FX.stopAll;
  FX.stopAll = function () { cerrar(); if (typeof prev === "function") return prev.apply(this, arguments); };
})();
