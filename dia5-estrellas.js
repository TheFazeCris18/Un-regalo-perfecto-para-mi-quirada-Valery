/* =========================================================
   DÍA 5 · NOCHE DE ESTRELLAS Y DESEOS (dia5-estrellas.js + dia5-estrellas.css)
   Al tocar el cuadrito ✨ (esquina inferior derecha de “La sala de cine”) aparece una noche
   estrellada con lluvia de estrellas. Cada vez que tocas la pantalla, una estrella cae
   y EXPLOTA en fuegos artificiales (peonia, corazón, estrella, anillo, sauce o espiral)
   y deja una frase romántica. Si tocas cerca de una estrella, explota esa.
   Se conecta con content.js > día 5 > "propEffects": [..., "lluviaDeseos"].
   Para cambiar o agregar frases, edita la lista FRASES (no se repiten hasta decirlas todas).
   ========================================================= */
(function () {
  "use strict";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FRASES = [
    "Eres la estrella que yo no tuve que pedir: simplemente llegaste.",
    "Si pudiera pedir un solo deseo, te pediría otra vez a ti.",
    "Cada estrella del cielo palidece al lado de tu sonrisa, Valery.",
    "Contigo, hasta la noche más oscura se vuelve un cielo lleno de luz.",
    "Mi corazón explota de felicidad cada vez que pienso en ti.",
    "Gracias por ser mi enamorada, mi niña hermosa.",
    "Eres mi deseo cumplido favorito.",
    "Hay mil estrellas en el cielo, pero solo una me hace sonreír así: tú.",
    "Quiero ser tu lugar seguro bajo todas las estrellas.",
    "Contigo aprendí que la felicidad también tiene nombre.",
    "Prometo cuidarte, apoyarte y quererte un poquito más cada día.",
    "Eres la luz que no sabía que estaba buscando.",
    "Si el universo me pidiera elegir de nuevo, te elegiría otra vez.",
    "Tu risa es la constelación que más me gusta mirar.",
    "Que nunca te falten motivos para brillar, mi amor.",
    "Contigo, el tiempo se detiene y el mundo se vuelve más bonito.",
    "Eres mi calma, mi alegría y mi persona favorita.",
    "Cada latido mío lleva tu nombre, Valery.",
    "Ojalá pueda abrazarte bajo un cielo como este.",
    "Eres de esas personas que hacen que el mundo se vea mejor.",
    "Mereces todas las cosas bonitas del universo, mi hermosa niña.",
    "Mi mejor decisión fue atreverme a decirte lo que sentía.",
    "Estar contigo es volver a casa, aunque esté lejos.",
    "Brillas tanto que hasta las estrellas se emocionan.",
    "Te quiero más de lo que caben estrellas en el cielo.",
    "Contigo todo se siente como el comienzo de algo hermoso.",
    "Tu abrazo es mi lugar favorito en todo el universo.",
    "Gracias por quedarte, por reír conmigo y por hacerme sentir querido.",
    "Eres mi sueño bonito hecho realidad.",
    "Que cada estrella que explote te recuerde cuánto te quiero.",
    "Pase lo que pase, siempre tendrás mi apoyo y mi cariño.",
    "Eres mi razón favorita para mirar al cielo.",
    "Hoy y mañana, y en todas las noches que vengan: te quiero.",
    "Contigo descubrí que el amor se siente en los detalles pequeños.",
    "Eres mi pensamiento favorito antes de dormir.",
    "Si las estrellas hablaran, solo dirían tu nombre.",
    "Cada día a tu lado es un regalo que no cambiaría por nada.",
    "Lo mejor de mis días eres tú, mi bella niña.",
    "Eres la mejor historia que el cielo me pudo escribir.",
    "Te quiero hoy, mañana y mucho más, Valery."
  ];
  var COLORES = ["#ffd27a", "#ff8fc7", "#9be7ff", "#c8a2ff", "#ffffff", "#ff7a9a", "#8dffb4", "#ffb35c"];
  var FORMAS = ["peonia", "corazon", "estrella", "anillo", "sauce", "espiral", "corazon"];

  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  var ov = null, abierto = false, bg = null, fx = null, cb = null, cf = null, W = 0, H = 0, dpr = 1, raf = 0, last = 0;
  var fondo = [], estrellas = [], parts = [], ultimo = 0, cuenta = 0, orden = [], idx = 0, voz = true, actx = null, fondoPausado = false, spawn = 0, fugaT = 0, hintT = 0, fugas = [];

  /* ---------- sonido (WebAudio, sin archivos) ---------- */
  function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } } if (actx && actx.state === "suspended") actx.resume(); return actx; }
  function tono(f, d, v, tipo, hasta, delay) {
    var a = audio(); if (!a || !voz) return; var t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t0); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + .05);
  }
  function ruido(d, v, f) {
    var a = audio(); if (!a || !voz) return; var n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
    for (var i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
    var s = a.createBufferSource(); s.buffer = b; var fl = a.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = f; var g = a.createGain(); g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start();
  }
  var ESCALA = [784, 880, 988, 1175, 1319, 1568, 1760, 2093];
  function sonidoExplota() {
    tono(rnd(420, 700), .5, .03, "sawtooth", rnd(1400, 2200));        // silbido de subida
    tono(95, .55, .16, "sine", 36, .38); ruido(.5, .1, 700);           // estallido
    var n = 3 + Math.floor(Math.random() * 3); for (var i = 0; i < n; i++) tono(pick(ESCALA) * (Math.random() < .3 ? 2 : 1), .9, .035, "sine", 0, .4 + i * .09);   // campanitas
  }

  /* ---------- fondo: estrellas que titilan ---------- */
  function crearFondo() { fondo = []; var n = Math.round(W * H / 5200); for (var i = 0; i < n; i++) fondo.push({ x: Math.random() * W, y: Math.random() * H * .88, r: rnd(.4, 1.7), f: rnd(.6, 2.6), p: rnd(0, 6.28), c: Math.random() < .2 ? "#ffd9ec" : Math.random() < .3 ? "#cfe0ff" : "#ffffff" }); }
  function dibujarFondo(t) {
    cb.setTransform(dpr, 0, 0, dpr, 0, 0); cb.clearRect(0, 0, W, H);
    for (var i = 0; i < fondo.length; i++) { var s = fondo[i], a = REDUCED ? .7 : .35 + .65 * (.5 + .5 * Math.sin(t * s.f + s.p)); cb.globalAlpha = a; cb.fillStyle = s.c; cb.beginPath(); cb.arc(s.x, s.y, s.r, 0, 6.2832); cb.fill(); }
    cb.globalAlpha = 1;
  }

  /* ---------- estrellas que caen ---------- */
  function nuevaEstrella(arriba) {
    var tam = rnd(9, 22), ang = rnd(.18, .5);          // caen en diagonal suave hacia la izquierda-abajo
    estrellas.push({ x: rnd(W * .08, W * 1.12), y: arriba ? rnd(-60, -10) : rnd(-20, H * .7), vx: -Math.sin(ang) * rnd(26, 70), vy: Math.cos(ang) * rnd(34, 86), s: tam, rot: rnd(0, 6.28), w: rnd(-.9, .9), c: pick(COLORES), p: rnd(0, 6.28), cola: [] });
  }
  function dibujarEstrella(c, x, y, r, rot) {
    c.beginPath(); for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * .45 : r, a = rot + i * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath();
  }
  function moverEstrellas(dt, t) {
    spawn -= dt; if (spawn <= 0 && estrellas.length < (REDUCED ? 10 : 26)) { nuevaEstrella(true); spawn = rnd(.35, .9); }
    cf.save(); cf.globalCompositeOperation = "lighter";
    for (var i = estrellas.length - 1; i >= 0; i--) {
      var s = estrellas[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.w * dt;
      if (s.y > H * .95 || s.x < -60) { estrellas.splice(i, 1); continue; }
      s.cola.push([s.x, s.y]); if (s.cola.length > 14) s.cola.shift();
      var br = .65 + .35 * Math.sin(t * 4 + s.p), k;
      for (k = 0; k < s.cola.length - 1; k++) { var u = k / s.cola.length; cf.globalAlpha = u * .35 * br; cf.fillStyle = s.c; cf.beginPath(); cf.arc(s.cola[k][0], s.cola[k][1], s.s * .22 * u, 0, 6.2832); cf.fill(); }
      var g = cf.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.s * 1.5); g.addColorStop(0, "rgba(255,245,210,.32)"); g.addColorStop(1, "rgba(255,200,120,0)");
      cf.globalAlpha = br; cf.fillStyle = g; cf.fillRect(s.x - s.s * 1.5, s.y - s.s * 1.5, s.s * 3, s.s * 3);
      cf.globalAlpha = .95; cf.fillStyle = s.c; dibujarEstrella(cf, s.x, s.y, s.s * .62 * (.85 + .15 * br), s.rot); cf.fill();
      cf.fillStyle = "#fff"; dibujarEstrella(cf, s.x, s.y, s.s * .3, s.rot); cf.fill();
    }
    cf.restore();
  }

  /* ---------- fuegos artificiales ---------- */
  function chispa(x, y, vx, vy, col, vida, tam, grav, drag, giro) { if (parts.length > 2400) return; parts.push({ x: x, y: y, vx: vx, vy: vy, c: col, v: vida, m: vida, s: tam, g: grav, d: drag, t: giro || 0 }); }
  function explotar(x, y, col) {
    var forma = pick(FORMAS), c2 = pick(COLORES), n, i, a, s, k = Math.min(W, H) / 62, esc = REDUCED ? .6 : 1;
    if (forma === "corazon") {
      n = Math.round(90 * esc); for (i = 0; i < n; i++) { a = i / n * 6.2832; var hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); chispa(x, y, hx * k * 5.4, hy * k * 5.4, i % 5 ? col : c2, rnd(1.5, 2.2), rnd(1.8, 2.8), 38, .93); }
      for (i = 0; i < 26 * esc; i++) { a = rnd(0, 6.28); s = rnd(10, 90); chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, "#fff", rnd(.8, 1.4), 1.5, 60, .95); }
    } else if (forma === "anillo") {
      n = Math.round(72 * esc); for (i = 0; i < n; i++) { a = i / n * 6.2832; chispa(x, y, Math.cos(a) * 200, Math.sin(a) * 200, i % 2 ? col : c2, rnd(1.3, 1.8), 2.3, 66, .955); }
      for (i = 0; i < 36 * esc; i++) { a = i / (36 * esc) * 6.2832; chispa(x, y, Math.cos(a) * 110, Math.sin(a) * 110, "#fff", rnd(1, 1.4), 1.8, 66, .955); }
    } else if (forma === "estrella") {
      n = Math.round(80 * esc); for (i = 0; i < n; i++) { a = i / n * 6.2832; var r5 = Math.abs(Math.cos(a * 2.5)) * .6 + .4; s = 250 * r5; chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, col, rnd(1.4, 1.9), 2.3, 58, .95); }
    } else if (forma === "sauce") {
      n = Math.round(110 * esc); for (i = 0; i < n; i++) { a = rnd(0, 6.2832); s = rnd(60, 240); chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, "#ffd27a", rnd(2.2, 3.2), 2, 105, .965); }
    } else if (forma === "espiral") {
      n = Math.round(110 * esc); for (i = 0; i < n; i++) { a = i / n * 6.2832 * 3; s = 30 + i / n * 230; chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, i % 2 ? col : c2, rnd(1.4, 2), 2.2, 50, .95); }
    } else {
      n = Math.round(120 * esc); for (i = 0; i < n; i++) { a = rnd(0, 6.2832); s = rnd(40, 270); chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, Math.random() < .3 ? c2 : col, rnd(1.1, 1.9), rnd(1.6, 2.8), 85, .95); }
    }
    var an = el("i"); // destello
    flash(x, y, col);
    return forma;
  }
  var destellos = [];
  function flash(x, y, col) { destellos.push({ x: x, y: y, v: .5, m: .5, c: col }); }
  function pasoFuegos(dt) {
    cf.save(); cf.globalCompositeOperation = "lighter";
    var i, p;
    for (i = destellos.length - 1; i >= 0; i--) { var d = destellos[i]; d.v -= dt; if (d.v <= 0) { destellos.splice(i, 1); continue; } var u = d.v / d.m, r = 40 + (1 - u) * 130, g = cf.createRadialGradient(d.x, d.y, 0, d.x, d.y, r); g.addColorStop(0, "rgba(255,255,255," + (.7 * u).toFixed(3) + ")"); g.addColorStop(.4, "rgba(255,200,140," + (.25 * u).toFixed(3) + ")"); g.addColorStop(1, "rgba(255,160,100,0)"); cf.globalAlpha = 1; cf.fillStyle = g; cf.fillRect(d.x - r, d.y - r, r * 2, r * 2); }
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.v -= dt; if (p.v <= 0) { parts.splice(i, 1); continue; }
      var f = Math.pow(p.d, dt * 60); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      var al = p.v / p.m; cf.globalAlpha = Math.min(1, al * 1.5); cf.fillStyle = p.c; cf.beginPath(); cf.arc(p.x, p.y, p.s * (.4 + al * .6), 0, 6.2832); cf.fill();
      if (al > .25 && Math.random() < .12 && parts.length < 1500) chispa(p.x, p.y, rnd(-8, 8), rnd(0, 18), p.c, rnd(.3, .6), p.s * .5, 30, .95);   // estela
    }
    cf.restore(); cf.globalAlpha = 1;
  }

  /* ---------- frases ---------- */
  function barajar() { orden = FRASES.map(function (_, i) { return i; }).sort(function () { return Math.random() - .5; }); idx = 0; }
  function siguienteFrase() { if (idx >= orden.length) barajar(); return FRASES[orden[idx++]]; }
  function mostrarFrase(x, y, col) {
    var cont = ov.querySelector(".est-frases"), v = Array.prototype.slice.call(cont.children);
    v.forEach(function (o) { o.style.animation = "none"; o.style.transition = "opacity .5s"; o.style.opacity = "0"; setTimeout(function () { o.remove(); }, 550); });
    var f = el("div", "est-frase"); f.textContent = siguienteFrase(); f.style.setProperty("--c", col);
    var mx = Math.min(W * .39, 210); f.style.left = Math.max(mx, Math.min(W - mx, x)) + "px"; f.style.top = Math.max(H * .17, Math.min(H * .72, y + 14)) + "px";
    cont.appendChild(f); setTimeout(function () { f.remove(); }, 6400);
  }

  /* ---------- toque: una estrella explota ---------- */
  function tocar(px, py) {
    var ahora = performance.now(); if (ahora - ultimo < 260) return; ultimo = ahora; audio();
    if (!estrellas.length) nuevaEstrella(false);
    var elegida = -1, mejor = 1e9, i;
    for (i = 0; i < estrellas.length; i++) { var d = Math.hypot(estrellas[i].x - px, estrellas[i].y - py); if (d < 80 && d < mejor) { mejor = d; elegida = i; } }
    if (elegida < 0) {
      var vis = []; for (i = 0; i < estrellas.length; i++) if (estrellas[i].y > H * .12 && estrellas[i].y < H * .78 && estrellas[i].x > 20 && estrellas[i].x < W - 20) vis.push(i);
      elegida = vis.length ? pick(vis) : Math.floor(Math.random() * estrellas.length);
    }
    var s = estrellas.splice(elegida, 1)[0], col = s.c, x = Math.max(30, Math.min(W - 30, s.x)), y = Math.max(H * .14, Math.min(H * .66, s.y));
    sonidoExplota(); explotar(x, y, col); mostrarFrase(x, y, col);
    cuenta++; var c = ov.querySelector(".est-cuenta"); c.textContent = "⭐ DESEOS CUMPLIDOS · " + cuenta; c.classList.add("on");
    if (cuenta === 1) ov.querySelector(".est-pista").classList.add("oculta");
    hintT = 0; if (Math.random() < .5) nuevaEstrella(true);
  }

  /* ---------- bucle ---------- */
  function estrellaFugaz(dt) {
    fugaT -= dt; if (fugaT <= 0 && !REDUCED) { fugaT = rnd(3, 7); var y0 = rnd(H * .05, H * .4), x0 = rnd(W * .5, W); fugas.push({ x: x0, y: y0, vx: -rnd(520, 800), vy: rnd(160, 300), v: .9, m: .9 }); }
    cf.save(); cf.globalCompositeOperation = "lighter";
    for (var i = fugas.length - 1; i >= 0; i--) { var f = fugas[i]; f.v -= dt; if (f.v <= 0) { fugas.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt;
      var u = f.v / f.m, L = .09, g = cf.createLinearGradient(f.x, f.y, f.x - f.vx * L * 1.6, f.y - f.vy * L * 1.6); g.addColorStop(0, "rgba(255,255,255," + u.toFixed(2) + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
      cf.strokeStyle = g; cf.lineWidth = 2; cf.beginPath(); cf.moveTo(f.x, f.y); cf.lineTo(f.x - f.vx * L * 1.6, f.y - f.vy * L * 1.6); cf.stroke(); }
    cf.restore();
  }
  function marco(ts) {
    if (!abierto) return; raf = requestAnimationFrame(marco);
    var dt = Math.min(.05, (ts - (last || ts)) / 1000), t = ts / 1000; last = ts;
    dibujarFondo(t);
    fx.getContext && cf.setTransform(dpr, 0, 0, dpr, 0, 0);
    cf.globalCompositeOperation = "destination-out"; cf.fillStyle = "rgba(0,0,0," + (REDUCED ? .4 : .26) + ")"; cf.fillRect(0, 0, W, H); cf.globalCompositeOperation = "source-over";
    moverEstrellas(dt, t); estrellaFugaz(dt); pasoFuegos(dt);
    // si nadie toca, una estrella se acuerda de ti y explota sola
    hintT += dt; if (cuenta > 0 && hintT > 14) { hintT = 0; tocar(rnd(W * .2, W * .8), rnd(H * .2, H * .6)); }
  }

  /* ---------- abrir / cerrar ---------- */
  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2); W = ov.clientWidth; H = ov.clientHeight;
    [bg, fx].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }); crearFondo();
  }
  function construir() {
    ov = el("div", "est-ov"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Noche de estrellas y deseos");
    ov.innerHTML = '<div class="est-via"></div><div class="est-luna"></div><canvas class="est-fondo"></canvas><canvas class="est-fx"></canvas><div class="est-horizonte"></div>' +
      '<div class="est-frases" aria-live="polite"></div><p class="est-cuenta"></p><p class="est-pista">Toca la pantalla y mira cómo explota una estrella ✨</p>' +
      '<button type="button" class="est-x" aria-label="Cerrar">✕</button><button type="button" class="est-voz" aria-label="Sonido" aria-pressed="true">' + (voz ? "🔊" : "🔇") + '</button>';
    document.body.appendChild(ov); bg = ov.querySelector(".est-fondo"); fx = ov.querySelector(".est-fx"); cb = bg.getContext("2d"); cf = fx.getContext("2d");
    ov.querySelector(".est-x").addEventListener("click", function (e) { e.stopPropagation(); cerrar(); });
    ov.querySelector(".est-voz").addEventListener("click", function (e) { e.stopPropagation(); voz = !voz; e.currentTarget.textContent = voz ? "🔊" : "🔇"; e.currentTarget.setAttribute("aria-pressed", String(voz)); });
    ov.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; var r = ov.getBoundingClientRect(); tocar(e.clientX - r.left, e.clientY - r.top); });
  }
  function pausarOtros() {
    document.querySelectorAll(".gift-modal video, .gift-modal audio").forEach(function (m) { try { m.pause(); } catch (e) {} });
    var c = window.cancionDia4; if (c) { if (c.sonando) c.pause(); c.silenciarFondo(); fondoPausado = true; }
  }
  function abrir() {
    if (abierto) return; abierto = true; cuenta = 0; parts = []; estrellas = []; destellos = []; fugas = []; spawn = 0; fugaT = 2; hintT = 0; last = 0; barajar();
    pausarOtros(); construir(); medir(); var i; for (i = 0; i < (REDUCED ? 6 : 16); i++) nuevaEstrella(false);
    document.documentElement.classList.add("est-activo"); window.addEventListener("resize", medir); document.addEventListener("keydown", tecla, true);
    requestAnimationFrame(function () { if (ov) { ov.classList.add("in"); raf = requestAnimationFrame(marco); } });
  }
  function tecla(e) { if (e.key === "Escape" && abierto) { e.stopImmediatePropagation(); e.preventDefault(); cerrar(); } }
  function cerrar() {
    if (!abierto) return; abierto = false; cancelAnimationFrame(raf); window.removeEventListener("resize", medir); document.removeEventListener("keydown", tecla, true);
    document.documentElement.classList.remove("est-activo"); var o = ov; ov = null; if (o) { o.classList.remove("in"); o.classList.add("sale"); setTimeout(function () { o.remove(); }, 750); }
    if (fondoPausado && window.cancionDia4) window.cancionDia4.reanudarFondo(); fondoPausado = false;
  }

  var FX = window.ValeryFX = window.ValeryFX || {};
  FX.lluviaDeseos = function () { abrir(); };
  var prev = FX.stopAll;
  FX.stopAll = function () { cerrar(); if (typeof prev === "function") return prev.apply(this, arguments); };
})();
