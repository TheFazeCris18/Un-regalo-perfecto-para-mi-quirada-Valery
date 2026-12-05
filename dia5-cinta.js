/* =========================================================
   DÍA 5 · LA CINTA QUE SE QUEMA (dia5-cinta.js + dia5-cinta.css + cinta-ritmo.js)
   Al tocar el cuadrito 🎞️ (parte inferior izquierda de “La sala de cine”):
   1) una cinta de película con fotogramas (tono verde azulado) ondula por la pantalla
      moviéndose AL RITMO de la canción media/musica/amor-dia5.mp3
      (cinta-ritmo.js trae la canción ya analizada: graves, golpes y volumen);
   2) a mitad de la canción se enciende una chispa y la cinta se va quemando poco a poco;
   3) cuando todo es ceniza, de entre las cenizas sale una FOTO ENMARCADA.
   Se conecta con content.js > día 5 > "propEffects": ["pelicula","palomitas","cinta"].
   ---------------------------------------------------------
   PARA PONER TU FOTO: guárdala como  media/fotos/cinta-final.jpg  (si usas otro nombre o
   formato, cambia FOTO_FINAL aquí abajo). Mientras no exista, se muestra un marco con un corazón.
   ========================================================= */
(function () {
  "use strict";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------- AJUSTES (puedes editarlos) ------------------------- */
  var CANCION = "media/musica/amor-dia5.mp3";
  var FOTO_FINAL = "media/fotos/cinta-final.jpg";     // la foto enmarcada que sale de las cenizas
  var PIE_FOTO = "De entre las cenizas, lo más bonito sigue aquí: tú y yo ♥";
  var USAR_FOTOS = true;                               // true = los fotogramas de la cinta usan media/fotos/foto1..6.jpeg
  var FOTOS_CINTA = ["media/fotos/foto1.jpeg", "media/fotos/foto2.jpeg", "media/fotos/foto3.jpeg", "media/fotos/foto4.jpeg", "media/fotos/foto5.jpeg", "media/fotos/foto6.jpeg"];
  // cuándo pasa cada cosa, como fracción de la canción (0 = inicio, 1 = final)
  var T_FUEGO = 0.28;      // se enciende la chispa y empieza a quemarse
  var T_CENIZA = 0.865;    // ya no queda nada de cinta
  var T_FOTO = 0.905;      // empieza a salir la foto
  // frases que aparecen arriba (t = fracción de la canción · q = true si ya hay fuego)
  var LETRA = [
    { t: 0.015, txt: "Cada fotograma guarda un momento contigo…" },
    { t: 0.125, txt: "y la música los mueve, uno a uno, como si respiraran." },
    { t: 0.255, txt: "Pero hasta la película más bella se enciende en un suspiro…", q: true },
    { t: 0.40, txt: "Se queman los años, los miedos y las dudas…", q: true },
    { t: 0.60, txt: "Y todo lo que no importa se vuelve ceniza.", q: true },
    { t: 0.80, txt: "Pero lo que de verdad vale… siempre renace.", q: true },
    { t: 0.935, txt: PIE_FOTO }
  ];

  /* ------------------------- utilidades ------------------------- */
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, u) { return a + (b - a) * u; };
  var smooth = function (a, b, v) { var u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  var ov = null, abierto = false, canvas = null, ctx = null, W = 0, H = 0, dpr = 1, raf = 0, last = 0;
  var audioEl = null, audioOk = false, reloj0 = 0, silencio = false, fondoPausado = false, fotosImg = [], fotosCargadas = 0;
  var tex = null, texCtx = null, TW = 0, texFrames = 0;
  var reelAng = 0, scroll = 0, ph1 = 0, ph2 = 0, pulso = 0, impulso = 0, nvS = 0, grS = 0, mdS = 0, agS = 0, hitIdx = 0, ripples = [];
  var parts = [], heap = [], BUCKETS = 96, finalHecho = false, fotoMostrada = false, botonesMostrados = false, letraIdx = -2, fuegoNivel = 0, tFinal = -1;
  var x0 = 0, Rn = -999, ignicion = 0;

  var RITMO = window.CINTA_RITMO || null;
  var DUR = (RITMO && RITMO.dur) || 202.8;

  /* ------------------------- geometría de la cinta (textura recta) ------------------------- */
  var TH = 240, PERIODO = 208, HOLE_W = 16, HOLE_H = 12, HOLE_STEP = 26, VENT_X = 10, VENT_W = 188, VENT_Y = 38, VENT_H = 164;
  var ORDEN = [0, 1, 2, 3, 4, 5, 2, 0, 4, 1, 5, 3];
  var NF = ORDEN.length;

  function dibujarFotograma(c, i, f0) {
    var x = f0 + VENT_X, y = VENT_Y, w = VENT_W, h = VENT_H, k = ORDEN[i % ORDEN.length], img = fotosImg[k % Math.max(1, fotosImg.length)];
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (img && img.complete && img.naturalWidth) {
      var ir = img.naturalWidth / img.naturalHeight, vr = w / h, sw, sh, sx, sy;
      if (ir > vr) { sh = img.naturalHeight; sw = sh * vr; sx = (img.naturalWidth - sw) / 2; sy = 0; } else { sw = img.naturalWidth; sh = sw / vr; sx = 0; sy = (img.naturalHeight - sh) * .28; }
      c.drawImage(img, sx, sy, sw, sh, x, y, w, h);
      c.globalCompositeOperation = "color"; c.fillStyle = "rgba(18,175,150,.62)"; c.fillRect(x, y, w, h);
      c.globalCompositeOperation = "multiply"; c.fillStyle = "rgba(140,235,215,.55)"; c.fillRect(x, y, w, h);
      c.globalCompositeOperation = "screen"; c.fillStyle = "rgba(10,70,60,.35)"; c.fillRect(x, y, w, h);
      c.globalCompositeOperation = "source-over";
    } else {
      var g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "#0e4a46"); g.addColorStop(1, "#0a1f2a"); c.fillStyle = g; c.fillRect(x, y, w, h);
      c.fillStyle = "rgba(120,255,230,.5)"; c.font = "700 64px 'Cormorant Garamond', Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(["♥", "✦", "♪", "☾", "✧", "♡"][k % 6], x + w / 2, y + h / 2 + 4);
    }
    var v = c.createRadialGradient(x + w / 2, y + h / 2, h * .25, x + w / 2, y + h / 2, h * .85); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,8,8,.65)");
    c.fillStyle = v; c.fillRect(x, y, w, h);
    // rayas y polvo del celuloide
    var j; c.strokeStyle = "rgba(220,255,248,.22)"; c.lineWidth = 1;
    for (j = 0; j < 3; j++) { var rx = x + ((i * 53 + j * 71) % w); c.beginPath(); c.moveTo(rx, y); c.lineTo(rx + ((i + j) % 3) - 1, y + h); c.stroke(); }
    c.fillStyle = "rgba(230,255,250,.35)"; for (j = 0; j < 9; j++) { c.fillRect(x + ((i * 37 + j * 23) % w), y + ((i * 17 + j * 41) % h), 1.4, 1.4); }
    c.restore();
    c.strokeStyle = "rgba(90,200,180,.55)"; c.lineWidth = 1.5; c.strokeRect(x + .75, y + .75, w - 1.5, h - 1.5);
  }
  function construirTextura() {
    TW = NF * PERIODO;
    if (!tex) { tex = document.createElement("canvas"); tex.width = TW + 80; tex.height = TH; texCtx = tex.getContext("2d"); }
    var c = texCtx, i, f, hx;
    c.clearRect(0, 0, tex.width, TH);
    // base del celuloide: negro con reflejo verde azulado en los bordes
    var base = c.createLinearGradient(0, 0, 0, TH); base.addColorStop(0, "#14322f"); base.addColorStop(.18, "#071513"); base.addColorStop(.82, "#071513"); base.addColorStop(1, "#14322f");
    c.fillStyle = base; c.fillRect(0, 0, tex.width, TH);
    for (f = 0; f < NF + 1; f++) {
      var f0 = f * PERIODO;
      dibujarFotograma(c, f % NF, f0);
      // número de fotograma en el borde
      c.fillStyle = "rgba(255,190,90,.85)"; c.font = "600 11px 'DM Sans', Arial, sans-serif"; c.textAlign = "left"; c.textBaseline = "alphabetic";
      c.fillText("▸ " + ((f % NF) + 1) + "A", f0 + VENT_X + 4, VENT_Y + VENT_H + 16);
      c.fillStyle = "rgba(120,255,225,.55)"; c.fillText("VALERY 400", f0 + VENT_X + 96, VENT_Y - 8);
    }
    // perforaciones (arriba y abajo)
    for (hx = 6; hx < tex.width; hx += HOLE_STEP) {
      [14, TH - 14 - HOLE_H].forEach(function (hy) {
        c.fillStyle = "#e9fff9"; c.beginPath(); if (c.roundRect) c.roundRect(hx, hy, HOLE_W, HOLE_H, 3); else c.rect(hx, hy, HOLE_W, HOLE_H); c.fill();
        c.fillStyle = "rgba(0,40,36,.28)"; c.fillRect(hx + 1, hy + HOLE_H - 3, HOLE_W - 2, 2);
      });
    }
    // brillo del borde (como en la foto de referencia)
    var br = c.createLinearGradient(0, 0, 0, TH); br.addColorStop(0, "rgba(160,255,235,.16)"); br.addColorStop(.12, "rgba(160,255,235,0)"); br.addColorStop(.88, "rgba(160,255,235,0)"); br.addColorStop(1, "rgba(160,255,235,.16)");
    c.fillStyle = br; c.fillRect(0, 0, tex.width, TH);
  }
  function cargarFotos() {
    fotosImg = []; fotosCargadas = 0; if (!USAR_FOTOS) return;
    FOTOS_CINTA.forEach(function (src) {
      var im = new Image(); im.onload = function () { fotosCargadas++; if (abierto) construirTextura(); }; im.onerror = function () {}; im.src = src; fotosImg.push(im);
    });
  }

  /* ------------------------- ritmo de la canción ------------------------- */
  function muestra(t) {
    if (!RITMO) { var s = .5 + .5 * Math.sin(t * 5.6); return { n: .45 + .2 * s, g: .4 + .3 * s, m: .4, a: .35 }; }
    var p = clamp(t / RITMO.dt, 0, RITMO.nivel.length - 1.001), i = Math.floor(p), u = p - i;
    var f = function (arr) { return (lerp(arr[i], arr[i + 1], u)) / 99; };
    return { n: f(RITMO.nivel), g: f(RITMO.grave), m: f(RITMO.medio), a: f(RITMO.agudo) };
  }
  function buscarGolpe(t) { if (!RITMO) return 0; var a = RITMO.golpes, i = 0; while (i < a.length && a[i][0] < t) i++; return i; }
  var latidoFalso = 0;

  /* ------------------------- reloj: la canción manda ------------------------- */
  function reloj() { if (audioOk && audioEl && !audioEl.paused) return audioEl.currentTime; if (audioOk && audioEl && audioEl.ended) return DUR; return (performance.now() - reloj0) / 1000; }
  function iniciarAudio() {
    audioOk = false; reloj0 = performance.now();
    try {
      audioEl = new Audio(CANCION); audioEl.preload = "auto"; audioEl.volume = 1; audioEl.muted = silencio;
      audioEl.addEventListener("loadedmetadata", function () { if (audioEl && isFinite(audioEl.duration) && Math.abs(audioEl.duration - DUR) > 3) DUR = audioEl.duration; });
      var pr = audioEl.play();
      if (pr && pr.then) pr.then(function () { audioOk = true; reloj0 = performance.now() - audioEl.currentTime * 1000; }).catch(function () { audioOk = false; reloj0 = performance.now(); });
      else audioOk = true;
    } catch (e) { audioOk = false; }
  }
  function detenerAudio() { if (audioEl) { try { audioEl.pause(); } catch (e) {} audioEl.src = ""; audioEl = null; } audioOk = false; }

  /* ------------------------- camino ondulante de la cinta ------------------------- */
  function ruido(x, s) { return Math.sin(x * .017 + s) * .5 + Math.sin(x * .041 + s * 2.3) * .3 + Math.sin(x * .093 + s * 4.1) * .2; }
  function yCamino(x, t) {
    var Wd = W, A1 = H * (.075 + .075 * grS + .05 * pulso), A2 = H * (.018 + .03 * mdS);
    var y = H * .5 - (x / Wd - .5) * H * .09 + A1 * Math.sin(6.2832 * x / (Wd * .95) - ph1) + A2 * Math.sin(6.2832 * x / (Wd * .38) + ph2);
    for (var k = 0; k < ripples.length; k++) { var r = ripples[k], d = (x - r.x) / (Wd * .075); y -= r.a * H * .06 * Math.exp(-d * d); }
    return y;
  }
  function mitadAncho(x) { var base = Math.min(H * .125, W * .19, 125); return base * (1.2 - .4 * clamp(x / W, 0, 1)); }

  /* ------------------------- sprites de fuego ------------------------- */
  var spr = {};
  function sprite(r0, stops) {
    var c = document.createElement("canvas"); c.width = c.height = 64; var g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
  }
  function crearSprites() {
    spr.llama = sprite(1, [[0, "rgba(255,210,110,.95)"], [.22, "rgba(255,140,40,.8)"], [.6, "rgba(220,60,15,.3)"], [1, "rgba(160,20,0,0)"]]);
    spr.nucleo = sprite(1, [[0, "rgba(255,255,235,1)"], [.4, "rgba(255,225,120,.8)"], [1, "rgba(255,160,40,0)"]]);
    spr.humo = sprite(1, [[0, "rgba(60,58,56,.55)"], [.6, "rgba(40,38,38,.22)"], [1, "rgba(30,30,30,0)"]]);
    spr.chispa = sprite(1, [[0, "rgba(255,255,220,1)"], [.3, "rgba(255,190,80,.9)"], [1, "rgba(255,90,10,0)"]]);
    spr.verde = sprite(1, [[0, "rgba(220,255,245,.9)"], [.4, "rgba(80,255,215,.35)"], [1, "rgba(20,160,140,0)"]]);
  }

  /* ------------------------- partículas ------------------------- */
  var MAXP = REDUCED ? 140 : 520;
  function nueva(tipo, x, y, vx, vy, vida, tam, extra) {
    if (parts.length > MAXP && tipo !== "ceniza") return; if (parts.length > MAXP + 160) return;
    var p = { k: tipo, x: x, y: y, vx: vx, vy: vy, v: vida, m: vida, s: tam, r: rnd(0, 6.28), w: rnd(-2, 2), sw: rnd(0, 6.28) };
    if (extra) for (var q in extra) p[q] = extra[q]; parts.push(p); return p;
  }
  function llama(x, y, f) { nueva("llama", x + rnd(-14, 14), y + rnd(-8, 8), rnd(-18, 18), -rnd(70, 190) * (.7 + .5 * f), rnd(.45, 1.0), rnd(16, 34) * (.7 + .5 * f)); }
  function chispaP(x, y, f) { var a = rnd(-2.6, -.5), s = rnd(60, 240) * (.6 + .6 * f); nueva("chispa", x, y, Math.cos(a) * s, Math.sin(a) * s, rnd(.7, 1.7), rnd(5, 11)); }
  function humoP(x, y) { nueva("humo", x + rnd(-16, 16), y - 10, rnd(-10, 14), -rnd(26, 62), rnd(1.8, 3.4), rnd(34, 70)); }
  function cenizaP(x, y, f) { nueva("ceniza", x, y, rnd(-22, 22) + (f || 0), rnd(-30, 20), rnd(11, 17), rnd(2.2, 5.6), { ember: Math.random() < .35 ? rnd(.4, 1) : 0 }); }
  function brasaSube(x, y) { nueva("verde", x, y, rnd(-20, 20), -rnd(60, 150), rnd(1.4, 2.6), rnd(10, 24)); }

  /* ------------------------- el montón de cenizas ------------------------- */
  function sumarCeniza(x, cant) {
    var b = clamp(Math.floor(x / W * BUCKETS), 0, BUCKETS - 1), mx = H * .085, i;
    for (i = -2; i <= 2; i++) { var j = b + i; if (j < 0 || j >= BUCKETS) continue; heap[j] = Math.min(mx, heap[j] + cant * (i === 0 ? 1 : i * i === 1 ? .55 : .25)); }
  }
  function dibujarMonton(t) {
    var sueloY = H * .925, i, w = W / (BUCKETS - 1), a;
    ctx.save();
    var g = ctx.createLinearGradient(0, sueloY - H * .09, 0, H); g.addColorStop(0, "#4a4541"); g.addColorStop(.35, "#2a2725"); g.addColorStop(1, "#0d0c0b");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H);
    for (i = 0; i < BUCKETS; i++) ctx.lineTo(i * w, sueloY - heap[i] - (Math.sin(i * 1.9) + Math.sin(i * 0.7)) * 1.4);
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    // brasas escondidas entre la ceniza
    if (!REDUCED || true) {
      ctx.globalCompositeOperation = "lighter";
      for (i = 2; i < BUCKETS - 2; i += 5) {
        a = heap[i] / (H * .085); if (a < .06) continue;
        var par = .5 + .5 * Math.sin(t * 3.2 + i * 1.7), al = a * par * (1 - smooth(T_FOTO, T_FOTO + .04, t / DUR) * .6) * .55 * fuegoNivel;
        if (al < .02) continue; ctx.globalAlpha = al; ctx.drawImage(spr.chispa, i * w - 12, sueloY - heap[i] - 12, 24, 24);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    ctx.restore();
  }

  /* ------------------------- carrete (adorno de fondo) ------------------------- */
  function dibujarCarrete(alfa) {
    if (alfa <= .02) return;
    var r = Math.min(W, H) * .2, cx = W * .09, cy = H * .15, i;
    ctx.save(); ctx.globalAlpha = alfa * .5; ctx.translate(cx, cy); ctx.rotate(reelAng);
    var g = ctx.createRadialGradient(0, 0, r * .1, 0, 0, r); g.addColorStop(0, "#b7ada0"); g.addColorStop(.7, "#8f857a"); g.addColorStop(1, "#5d554d");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(30,25,20,.55)"; ctx.lineWidth = r * .04; ctx.beginPath(); ctx.arc(0, 0, r * .96, 0, 6.2832); ctx.stroke();
    ctx.fillStyle = "#0b1413";
    for (i = 0; i < 5; i++) { var a = i / 5 * 6.2832; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * .6, Math.sin(a) * r * .6, r * .2, r * .13, a, 0, 6.2832); ctx.fill(); }
    ctx.fillStyle = "#3d3832"; ctx.beginPath(); ctx.arc(0, 0, r * .17, 0, 6.2832); ctx.fill(); ctx.fillStyle = "#0b1413"; ctx.beginPath(); ctx.arc(0, 0, r * .07, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  /* ------------------------- dibujo de la cinta con quemado ------------------------- */
  var FILAS = 5, SHIFT = [38, 14, 0, 14, 38], BANDA = 76, PASO = 6;
  function dibujarCinta(t, tn, dt) {
    var STEP = PASO, n = Math.ceil((W + 140) / STEP), i, X = new Array(n + 1), Y = new Array(n + 1), HW = new Array(n + 1), U = new Array(n + 1);
    var u = scroll, x;
    for (i = 0; i <= n; i++) {
      x = -70 + i * STEP; X[i] = x; Y[i] = yCamino(x, t);
      var tw = .8 + .2 * Math.cos(x * .0058 - ph1 * .6 + ph2 * .2); HW[i] = mitadAncho(x) * tw;
    }
    // la textura avanza TH/(2*HW) píxeles por cada píxel de pantalla recorrido a lo largo de la curva
    for (i = 0; i <= n; i++) { U[i] = u; if (i < n) { var ddx = X[i + 1] - X[i], ddy = Y[i + 1] - Y[i]; u += Math.sqrt(ddx * ddx + ddy * ddy) * (TH / (2 * HW[i])); } }
    var ex = REDUCED ? 0 : 1;
    var inicioFuego = tn >= T_FUEGO - .03;
    var hayFuegoPos = Rn > -900;
    var tf = fuegoNivel;
    var rowH = TH / FILAS, destLen, ang, j, c, cmax, cmin, rr, d, lado, Rl, sh;
    var colorHolgura = pulso;
    for (i = 0; i < n; i++) {
      var xa = X[i], ya = Y[i], xb = X[i + 1], yb = Y[i + 1], dx = xb - xa, dy = yb - ya, len = Math.sqrt(dx * dx + dy * dy), hw = HW[i];
      ang = Math.atan2(dy, dx);
      var uu = ((U[i] % TW) + TW) % TW, du = len * (TH / (2 * hw));
      // estado de quemado de esta rebanada
      cmax = -9; cmin = 9; var cs = null;
      if (hayFuegoPos) {
        d = Math.abs(xa - x0); lado = xa < x0 ? 1 : .93; Rl = Rn * lado;
        cs = [];
        for (j = 0; j < FILAS; j++) { sh = SHIFT[j] + ruido(xa + j * 91, j * 3.7) * 30 + ruido(xa * 1.7 - t * 28, 9 + j) * 6; c = (Rl + sh - d) / BANDA; cs.push(c); if (c > cmax) cmax = c; if (c < cmin) cmin = c; }
      }
      if (cs && cmin >= 1) continue;               // ya es ceniza
      ctx.save(); ctx.translate(xa, ya); ctx.rotate(ang);
      if (!cs || cmax < 0) {
        ctx.drawImage(tex, uu, 0, du + 1.2, TH, 0, -hw, len + .8, hw * 2);
        if (pulso > .04) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(50,255,215," + (pulso * .16).toFixed(3) + ")"; ctx.fillRect(0, -hw, len + .8, hw * 2); ctx.globalCompositeOperation = "source-over"; }
        // la chispa del principio: la cinta se calienta antes de arder
        if (hayFuegoPos === false && inicioFuego) { /* sin cambios */ }
      } else {
        for (j = 0; j < FILAS; j++) {
          c = cs[j]; if (c >= 1) continue;
          var y0 = -hw + j * (2 * hw / FILAS), hh = 2 * hw / FILAS + .6;
          if (c < 0) { ctx.drawImage(tex, uu, j * rowH, du + 1.2, rowH + .5, 0, y0, len + .8, hh); continue; }
          var al = 1 - smooth(.5, 1, c), dorm = smooth(0, .75, c) * .8, flick = .75 + .25 * Math.sin(t * 38 + xa * .21 + j * 2);
          ctx.globalAlpha = al; ctx.drawImage(tex, uu, j * rowH, du + 1.2, rowH + .5, 0, y0 - c * 2, len + .8, hh);
          ctx.fillStyle = "rgba(24,9,3," + dorm.toFixed(3) + ")"; ctx.fillRect(0, y0 - c * 2, len + .8, hh);
          ctx.globalAlpha = 1;
          if (c < .5) {
            var gl = (1 - c / .5); ctx.globalCompositeOperation = "lighter";
            ctx.fillStyle = "rgba(255," + (90 + 110 * gl * gl | 0) + "," + (20 + 60 * gl * gl * gl | 0) + "," + (gl * .95 * flick).toFixed(3) + ")";
            ctx.fillRect(0, y0 - c * 2, len + .8, hh); ctx.globalCompositeOperation = "source-over";
          } else if (c < .95) {
            ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(255,120,30," + ((1 - c) * .35 * flick).toFixed(3) + ")"; ctx.fillRect(0, y0 - c * 2, len + .8, hh); ctx.globalCompositeOperation = "source-over";
          }
        }
      }
      ctx.restore();
    }
    return { X: X, Y: Y, HW: HW };
  }

  /* ------------------------- fuego sobre los frentes de quemado ------------------------- */
  function emitirFuego(t, tn, dt, kPulso) {
    var lados = [-1, 1], s, f = fuegoNivel;
    if (Rn < -900) {
      // chispa de ignición antes de arder
      if (ignicion > 0) { var yc = yCamino(x0, t); if (Math.random() < dt * 28 * ignicion) { chispaP(x0 + rnd(-8, 8), yc + rnd(-6, 6), .6); if (Math.random() < .5) llama(x0, yc, .35 * ignicion); } if (Math.random() < dt * 4) humoP(x0, yc); }
      return;
    }
    var rate = (REDUCED ? .35 : 1) * (9 + 24 * nvS + 38 * kPulso) * (.35 + .65 * Math.min(1, Rn / (W * .12) + .2));
    for (s = 0; s < 2; s++) {
      var lado = lados[s], Rl = Rn * (lado < 0 ? 1 : .93), xf = x0 + lado * (Rl - BANDA * .12), nEmit = rate * dt;
      if (xf < -60 || xf > W + 60) continue;
      var rest = nEmit; while (rest > 0) {
        if (Math.random() < Math.min(1, rest)) {
          var xe = xf + rnd(-BANDA * .5, BANDA * .28) * -lado * -1, yc2 = yCamino(clamp(xe, 0, W), t) + rnd(-1, 1) * mitadAncho(clamp(xe, 0, W)) * .9;
          llama(xe, yc2, .6 + f * .6 + kPulso * .5);
          if (Math.random() < .55) chispaP(xe, yc2, f + kPulso);
          if (Math.random() < .35) humoP(xe, yc2 - 20);
          if (Math.random() < .5) { var xc = x0 + lado * (Rl - BANDA * rnd(.6, 1.2)); cenizaP(xc, yCamino(clamp(xc, 0, W), t) + rnd(-10, 10), lado * 14); }
        }
        rest -= 1;
      }
    }
  }
  function actualizarParticulas(dt, t) {
    var i, p, sueloY = H * .925;
    ctx.save();
    // 1) humo (por debajo)
    ctx.globalCompositeOperation = "source-over";
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.v -= dt; if (p.v <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.k === "humo") { p.vx += rnd(-8, 8) * dt; var a = p.v / p.m; ctx.globalAlpha = Math.min(1, a * 1.3) * .55; var sz = p.s * (1.4 - a * .6) * 2; ctx.drawImage(spr.humo, p.x - sz / 2, p.y - sz / 2, sz, sz); }
    }
    // 2) llamas y chispas (aditivo)
    ctx.globalCompositeOperation = "lighter";
    for (i = 0; i < parts.length; i++) {
      p = parts[i], a = p.v / p.m;
      if (p.k === "llama") { p.vx *= .985; p.vy *= .99; ctx.globalAlpha = Math.min(1, a * 1.6) * .62; var s1 = p.s * (.45 + a * .9) * 2.2; ctx.drawImage(spr.llama, p.x - s1 / 2, p.y - s1 / 2, s1, s1); ctx.globalAlpha = Math.min(1, a * 1.8) * .38; var s2 = s1 * .3; ctx.drawImage(spr.nucleo, p.x - s2 / 2, p.y - s2 / 2, s2, s2); }
      else if (p.k === "chispa") { p.vy += 120 * dt; p.vx *= .99; ctx.globalAlpha = Math.min(1, a * 1.4); var s3 = p.s * (.5 + a * .7); ctx.drawImage(spr.chispa, p.x - s3 / 2, p.y - s3 / 2, s3, s3); }
      else if (p.k === "verde") { p.vx += Math.sin(t * 3 + p.sw) * 18 * dt; ctx.globalAlpha = Math.min(1, a * 1.5) * .8; var s4 = p.s * 2.4 * (.6 + a * .6); ctx.drawImage(spr.verde, p.x - s4 / 2, p.y - s4 / 2, s4, s4); }
    }
    // 3) ceniza (normal): cae meciéndose y se junta en el suelo
    ctx.globalCompositeOperation = "source-over";
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; if (p.k !== "ceniza") continue;
      p.vy += 26 * dt; p.vy = Math.min(p.vy, 52); p.vx = p.vx * .985 + Math.sin(t * 1.7 + p.sw) * 9 * dt * 10; p.r += p.w * dt;
      var ya = sueloY - heap[clamp(Math.floor(p.x / W * BUCKETS), 0, BUCKETS - 1)] - 2;
      if (p.y >= ya) { sumarCeniza(p.x, .6); parts.splice(i, 1); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.min(1, p.v * 1.2) * .9;
      ctx.fillStyle = "#6f6a65"; ctx.beginPath(); ctx.moveTo(-p.s, -p.s * .5); ctx.lineTo(p.s * .9, -p.s * .7); ctx.lineTo(p.s * .5, p.s * .7); ctx.lineTo(-p.s * .8, p.s * .4); ctx.closePath(); ctx.fill();
      if (p.ember > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = p.ember * (.5 + .5 * Math.sin(t * 9 + p.sw)) * .9; ctx.fillStyle = "#ff7a2a"; ctx.beginPath(); ctx.arc(0, 0, p.s * .7, 0, 6.2832); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }

  /* ------------------------- bucle principal ------------------------- */
  function marco(ts) {
    if (!abierto) return; raf = requestAnimationFrame(marco);
    var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
    var t = reloj(), tn = clamp(t / DUR, 0, 1.2), m = muestra(t);
    // suavizados
    var k = 1 - Math.exp(-dt * 9);
    nvS += (m.n - nvS) * k; grS += (m.g - grS) * k; mdS += (m.m - mdS) * k; agS += (m.a - agS) * k;
    // golpes de la canción
    if (RITMO) {
      var gl = RITMO.golpes;
      while (hitIdx < gl.length && gl[hitIdx][0] <= t) {
        var fz = gl[hitIdx][1] / 99; pulso = Math.max(pulso, fz); impulso += fz * (.6 + .6 * grS);
        if (fz > .38 && ripples.length < 6) ripples.push({ x: W + 90, a: fz * (.7 + .5 * grS), v: rnd(.85, 1.15) });
        hitIdx++;
      }
    } else { latidoFalso -= dt; if (latidoFalso <= 0) { latidoFalso = .68; pulso = 1; impulso += .8; if (ripples.length < 6) ripples.push({ x: W + 90, a: .8, v: 1 }); } }
    pulso *= Math.exp(-dt * 6.5); impulso *= Math.exp(-dt * 3);
    for (var q = ripples.length - 1; q >= 0; q--) { ripples[q].x -= W * .85 * ripples[q].v * dt; if (ripples[q].x < -120) ripples.splice(q, 1); }
    // la cinta avanza con la música: más rápido cuanto más suena y empuja en cada golpe
    var frenado = 1 - .8 * smooth(T_FUEGO, T_FUEGO + .18, tn);
    var vel = (30 + 170 * nvS + 460 * impulso) * (REDUCED ? .5 : 1) * Math.max(.25, frenado);
    scroll += vel * dt; ph1 += dt * (.85 + 1.5 * nvS) * (1 - .35 * smooth(T_FUEGO, T_CENIZA, tn)); ph2 += dt * (1.6 + 2.2 * agS); reelAng += vel * dt * .004;

    // quemado
    var pq = clamp((tn - T_FUEGO) / (T_CENIZA - T_FUEGO), 0, 1), Rmax = (Math.max(x0, W - x0) + 38 + 30 + BANDA * .6) / .93;
    ignicion = smooth(T_FUEGO - .035, T_FUEGO, tn);
    if (tn >= T_FUEGO) Rn = Rmax * Math.pow(pq, 1.02) + pulso * 5; else Rn = -999;
    if (tn >= T_CENIZA + .005) Rn = 1e5;                              // ya no queda ni un pedazo
    var quemando = tn >= T_FUEGO - .035 && tn < T_CENIZA + .02;
    fuegoNivel += ((quemando ? 1 : 0) - fuegoNivel) * (1 - Math.exp(-dt * 1.6));
    ov.style.setProperty("--cin-fuego", (fuegoNivel * (.28 + .5 * nvS + .4 * pulso) * (1 - smooth(T_CENIZA, T_FOTO, tn))).toFixed(3));
    ov.style.setProperty("--cin-pulso", pulso.toFixed(3));

    // lienzo
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    dibujarCarrete(1 - smooth(T_FUEGO, T_CENIZA - .04, tn));
    var entrada = smooth(0, .018, tn), restante = tn < T_CENIZA + .02;
    if (tex && restante) {
      ctx.save(); ctx.globalAlpha = entrada; ctx.translate((1 - entrada) * W * .35, 0);
      dibujarCinta(t, tn, dt); ctx.restore();
    }
    if (quemando) emitirFuego(t, tn, dt, pulso);
    // cenizas finales: se arma el montoncito del centro y suben brasas
    if (tn >= T_CENIZA - .01 && tn < T_FOTO + .02) {
      if (Math.random() < dt * 90) cenizaP(W / 2 + rnd(-.16, .16) * W, rnd(.1, .5) * H, 0);
      if (Math.random() < dt * 14) brasaSube(W / 2 + rnd(-.1, .1) * W, H * .9);
    }
    if (tn >= T_CENIZA && !finalHecho) {
      finalHecho = true;
      for (var z = 0; z < 70; z++) cenizaP(W / 2 + rnd(-.2, .2) * W, rnd(.05, .4) * H, 0);
    }
    if (tn >= T_CENIZA) { var tope = H * .085 * 1.35, cx = BUCKETS / 2, ii; for (ii = 0; ii < BUCKETS; ii++) { var obj = tope * Math.exp(-Math.pow((ii - cx) / (BUCKETS * .17), 2)) * smooth(T_CENIZA, T_FOTO, tn); if (heap[ii] < obj) heap[ii] += (obj - heap[ii]) * (1 - Math.exp(-dt * 1.4)); } }
    actualizarParticulas(dt, t);
    dibujarMonton(t);
    if (tn >= T_FOTO - .002 && tn < 1.1) { if (Math.random() < dt * 5) cenizaP(W / 2 + rnd(-.22, .22) * W, H * rnd(.2, .45), 0); }

    // foto y textos
    if (tn >= T_FOTO && !fotoMostrada) mostrarFoto();
    var fin = (audioEl && audioEl.ended) || t >= DUR + .5;
    if (fotoMostrada && !botonesMostrados && (tn >= T_FOTO + .06 || fin)) { botonesMostrados = true; ov.querySelector(".cin-fin").classList.add("in"); }
    actualizarLetra(tn);
    ov.querySelector(".cin-prog i").style.width = (clamp(t / DUR, 0, 1) * 100).toFixed(2) + "%";
  }
  function actualizarLetra(tn) {
    var idx = -1, i; for (i = 0; i < LETRA.length; i++) if (tn >= LETRA[i].t) idx = i;
    if (idx === letraIdx) return; letraIdx = idx;
    var box = ov.querySelector(".cin-letra");
    if (idx < 0 || !LETRA[idx].txt) { box.classList.remove("on"); return; }
    box.classList.remove("on");
    setTimeout(function () { if (!ov || letraIdx !== idx) return; box.textContent = LETRA[idx].txt; box.classList.toggle("quema", !!LETRA[idx].q); box.classList.add("on"); }, 500);
  }

  /* ------------------------- la foto enmarcada ------------------------- */
  function mostrarFoto() {
    fotoMostrada = true; var w = ov.querySelector(".cin-foto-wrap"), i;
    w.classList.add("in");
    if (!REDUCED) { var cap = w.querySelector(".cin-chispas"); for (i = 0; i < 12; i++) { var s = el("i", "cin-chispa", i % 2 ? "✦" : "✧"); s.style.cssText = "left:" + rnd(-12, 108).toFixed(0) + "%;top:" + rnd(-8, 100).toFixed(0) + "%;font-size:" + rnd(12, 26).toFixed(0) + "px;animation-delay:" + rnd(0, 3).toFixed(1) + "s;animation-duration:" + rnd(2.2, 4).toFixed(1) + "s"; cap.appendChild(s); } }
  }
  function prepararFoto(box) {
    var im = box.querySelector("img"), int = box.querySelector(".cin-marco-int");
    im.addEventListener("error", function () { int.classList.add("sin-foto"); }); im.addEventListener("load", function () { int.classList.remove("sin-foto"); });
    im.src = FOTO_FINAL + (FOTO_FINAL.indexOf("?") < 0 ? "?v=" + Date.now() % 100000 : "");
  }

  /* ------------------------- abrir / cerrar ------------------------- */
  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2); W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); x0 = W * .44;
  }
  function construir() {
    ov = el("div", "cin-ov"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "La cinta que se quema");
    ov.innerHTML =
      '<div class="cin-fondo"></div><div class="cin-haz"></div><div class="cin-brasa"></div>' +
      '<div class="cin-foto-wrap"><div class="cin-halo"></div><div class="cin-chispas"></div>' +
        '<figure class="cin-foto"><div class="cin-marco-int sin-foto"><img alt="Nuestra foto enmarcada"><div class="cin-vacio"><b>♥</b><span>Aquí va a ir nuestra foto</span></div></div></figure>' +
        '</div>' +
      '<canvas class="cin-canvas"></canvas>' +
      '<div class="cin-grano"></div><div class="cin-vigneta"></div><div class="cin-parp"></div>' +
      '<p class="cin-letra" aria-live="polite"></p>' +
      '<div class="cin-fin"><button type="button" class="cin-btn" data-a="otra">▶ Volver a verla</button><button type="button" class="cin-btn cin-btn-2" data-a="cerrar">Cerrar</button></div>' +
      '<button type="button" class="cin-x" aria-label="Cerrar">✕</button>' +
      '<button type="button" class="cin-voz" aria-label="Sonido" aria-pressed="true">' + (silencio ? "🔇" : "🔊") + '</button>' +
      '<div class="cin-prog"><i></i></div>';
    document.body.appendChild(ov);
    prepararFoto(ov.querySelector(".cin-foto"));
    canvas = ov.querySelector(".cin-canvas"); ctx = canvas.getContext("2d"); medir();
    ov.querySelector(".cin-x").addEventListener("click", cerrar);
    ov.querySelector(".cin-voz").addEventListener("click", function (e) { silencio = !silencio; e.currentTarget.textContent = silencio ? "🔇" : "🔊"; e.currentTarget.setAttribute("aria-pressed", String(!silencio)); if (audioEl) audioEl.muted = silencio; });
    ov.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-a]"); if (!b) return; if (b.dataset.a === "cerrar") cerrar(); else reiniciar(); });
  }
  function reiniciarEstado() {
    parts = []; ripples = []; heap = []; for (var i = 0; i < BUCKETS; i++) heap.push(0);
    scroll = 0; ph1 = 0; ph2 = 0; pulso = 0; impulso = 0; nvS = grS = mdS = agS = 0; finalHecho = false; fotoMostrada = false; botonesMostrados = false; letraIdx = -2; fuegoNivel = 0; Rn = -999; ignicion = 0; last = 0; hitIdx = 0;
    if (ov) { var w = ov.querySelector(".cin-foto-wrap"); w.classList.remove("in"); w.querySelector(".cin-chispas").innerHTML = ""; ov.querySelector(".cin-fin").classList.remove("in"); ov.querySelector(".cin-letra").classList.remove("on"); }
  }
  function reiniciar() { detenerAudio(); reiniciarEstado(); iniciarAudio(); }
  function pausarOtros() {
    document.querySelectorAll(".gift-modal video, .gift-modal audio").forEach(function (m) { try { m.pause(); } catch (e) {} });
    var c = window.cancionDia4; if (c) { if (c.sonando) c.pause(); c.silenciarFondo(); fondoPausado = true; }
  }
  function abrir() {
    if (abierto) return; abierto = true; pausarOtros(); crearSprites(); cargarFotos();
    construir(); reiniciarEstado(); construirTextura(); document.documentElement.classList.add("cin-activo");
    window.addEventListener("resize", medir); document.addEventListener("keydown", tecla, true);
    requestAnimationFrame(function () { if (!ov) return; ov.classList.add("in"); iniciarAudio(); last = 0; raf = requestAnimationFrame(marco); });
  }
  function tecla(e) { if (e.key === "Escape" && abierto) { e.stopImmediatePropagation(); e.preventDefault(); cerrar(); } }
  function cerrar() {
    if (!abierto) return; abierto = false; cancelAnimationFrame(raf); detenerAudio();
    window.removeEventListener("resize", medir); document.removeEventListener("keydown", tecla, true); document.documentElement.classList.remove("cin-activo");
    var o = ov; ov = null; canvas = null; ctx = null; if (o) { o.classList.remove("in"); o.classList.add("sale"); setTimeout(function () { o.remove(); }, 650); }
    if (fondoPausado && window.cancionDia4) window.cancionDia4.reanudarFondo(); fondoPausado = false;
  }

  /* ------------------------- conexión con la casilla ------------------------- */
  var FX = window.ValeryFX = window.ValeryFX || {};
  FX.cinta = function () { abrir(); };
  var prev = FX.stopAll;
  FX.stopAll = function () { cerrar(); if (typeof prev === "function") return prev.apply(this, arguments); };
})();
