/* =========================================================
   DÍA 5 · LA PELÍCULA (dia5-cine.js + dia5-cine.css)
   Al tocar el cuadrito 🎬 (esquina superior izquierda de “La sala de cine”)
   se abre una función a pantalla completa: cuenta regresiva de película,
   título, escenas narradas con frases bonitas, fuegos artificiales,
   efectos de cine antiguo (grano, rayas, parpadeo, haz del proyector) y créditos.
   Se conecta con content.js > día 5 > "propEffects": ["pelicula"].
   Para cambiar la historia, edita la lista ESCENAS y CREDITOS de abajo.
   ========================================================= */
(function () {
  "use strict";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------- GUION ------------------------- */
  // kicker = rótulo pequeño · texto = lo que narra · fx = efecto de fondo · fuegos = intensidad (0 a 3) · forma = tipo de fuego artificial
  var ESCENAS = [
    { kicker: "PRÓLOGO", texto: "Toda gran película empieza con las luces apagadas… y un corazón que, sin saberlo, ya estaba esperando a alguien.", fx: "estrellas", fuegos: 1, forma: "peonia", bg: ["#050816", "#16103a"], deco: ["✨", "🌙", "⭐"] },
    { kicker: "ESCENA I · EL ENCUENTRO", texto: "En un rincón del mundo, entre aulas, apuntes y cansancio, apareció ella. Y de pronto, la historia cambió de color.", fx: "luces", fuegos: 1, forma: "anillo", bg: ["#1a0d24", "#3a1740"], deco: ["📚", "🎞️", "💫"] },
    { kicker: "ESCENA II · LA PROTAGONISTA", texto: "Se llama Valery. Tiene una sonrisa capaz de iluminar cualquier día gris, y una forma de mirar que hace que todo parezca posible.", fx: "estrellas", fuegos: 2, forma: "sauce", bg: ["#1c1204", "#4a2f0a"], deco: ["🌟", "🎬", "✨"] },
    { kicker: "ESCENA III · LOS DÍAS DIFÍCILES", texto: "Hubo desvelos, exámenes y capítulos largos. Pero incluso en los más difíciles, bastaba una risa suya para que todo pesara menos.", fx: "nieve", fuegos: 1, forma: "peonia", bg: ["#071425", "#12304f"], deco: ["❄️", "📖", "☕"] },
    { kicker: "ESCENA IV · LA MÚSICA", texto: "Entonces sonó una canción, de esas que no solo se escuchan: se sienten. Y dos corazones aprendieron el mismo compás.", fx: "notas", fuegos: 2, forma: "estrella", bg: ["#1b0a2e", "#4b1d5c"], deco: ["🎵", "🎹", "🎼"] },
    { kicker: "ESCENA V · EL GIRO", texto: "Nadie lo vio venir, pero el mejor giro de la historia fue este: el cariño creció en silencio, hasta volverse imposible de esconder.", fx: "corazones", fuegos: 2, forma: "corazon", bg: ["#2a0a1c", "#6a1b3d"], deco: ["💗", "💞", "🌹"] },
    { kicker: "ESCENA VI · LA PROMESA", texto: "Y aquí, bajo todos los fuegos artificiales del cielo, el protagonista promete algo simple: estar, apoyar y quererla un poquito más cada día.", fx: "estrellas", fuegos: 3, forma: "mezcla", bg: ["#10041f", "#3a0f5e"], deco: ["🎆", "🎇", "✨"] },
    { kicker: "FINAL", texto: "Porque las mejores historias no terminan… solo cambian de escena.", fx: "corazones", fuegos: 3, forma: "corazon", bg: ["#2a0a1c", "#7a2146"], deco: ["💖", "🎆", "💗"] }
  ];
  var CREDITOS = [
    ["PROTAGONISTA", "Valery"],
    ["DIRECCIÓN", "Mi corazón"],
    ["GUION", "Cada día a tu lado"],
    ["MÚSICA ORIGINAL", "Tu risa"],
    ["EFECTOS ESPECIALES", "Todos los fuegos artificiales de diciembre"],
    ["FOTOGRAFÍA", "La luz de tu sonrisa"],
    ["ESTRENO", "5 de diciembre de 2026"],
    ["NINGÚN CORAZÓN FUE LASTIMADO", "durante esta producción"]
  ];

  /* ------------------------- utilidades ------------------------- */
  var run = 0, abierto = false, ov = null, fuegos = null, voz = true, audioCtx = null, vozElegida = null, timers = [], scratchTimer = 0, fondoPausado = false;
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  function sleep(ms, id) { return new Promise(function (res) { var t = setTimeout(function () { res(id === run); }, ms); timers.push(t); }); }

  /* ------------------------- sonido (WebAudio, sin archivos) ------------------------- */
  function audio() {
    if (!audioCtx) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; } }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }
  function ruido(dur, vol, freq, tipo) {
    var a = audio(); if (!a || !voz) return;
    var n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    var src = a.createBufferSource(); src.buffer = buf;
    var f = a.createBiquadFilter(); f.type = tipo || "lowpass"; f.frequency.value = freq;
    var g = a.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start();
  }
  function tono(freq, dur, vol, tipo, hasta) {
    var a = audio(); if (!a || !voz) return;
    var o = a.createOscillator(), g = a.createGain(); o.type = tipo || "sine"; o.frequency.setValueAtTime(freq, a.currentTime);
    if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, a.currentTime + dur);
    g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + dur + .05);
  }
  var sfx = {
    cohete: function () { tono(500, .7, .03, "sawtooth", 1500); },
    boom: function () { tono(110, .55, .16, "sine", 38); ruido(.45, .12, 700); for (var i = 0; i < 4; i++) { (function (k) { setTimeout(function () { ruido(.05, .04, 5000, "highpass"); }, 150 + k * rnd(50, 110)); })(i); } },
    bip: function (alto) { tono(alto ? 1320 : 880, .22, .1, "sine"); },
    proyector: function () { ruido(.35, .05, 900); tono(70, .35, .05, "square"); },
    flash: function () { ruido(.25, .05, 3000, "highpass"); }
  };

  /* ------------------------- narración ------------------------- */
  function elegirVoz() {
    if (!window.speechSynthesis) return;
    var vs = window.speechSynthesis.getVoices() || [];
    vozElegida = vs.filter(function (v) { return /^es[-_]?(pe|mx|us|419|ar|co)/i.test(v.lang); })[0] || vs.filter(function (v) { return /^es/i.test(v.lang); })[0] || null;
  }
  function decir(texto, id) {
    return new Promise(function (res) {
      if (!voz || !window.speechSynthesis) return res();
      var hecho = false, fin = function () { if (!hecho) { hecho = true; res(); } };
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(texto); u.lang = (vozElegida && vozElegida.lang) || "es-PE"; if (vozElegida) u.voice = vozElegida;
        u.rate = .9; u.pitch = .92; u.volume = 1; u.onend = fin; u.onerror = fin;
        window.speechSynthesis.speak(u);
      } catch (e) { fin(); }
      timers.push(setTimeout(fin, Math.max(9000, texto.length * 105)));   // por si el navegador no avisa que terminó
    });
  }

  /* ------------------------- fuegos artificiales (canvas) ------------------------- */
  function Fuegos(canvas) {
    var ctx = canvas.getContext("2d"), W = 0, H = 0, dpr = 1, parts = [], cohetes = [], raf = 0, last = 0, auto = 0, nivel = 0;
    var COLORES = ["#ffd27a", "#ff8fc7", "#9be7ff", "#c8a2ff", "#ffffff", "#ff7a7a", "#8dffb4", "#ffb35c"];
    function resize() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function chispa(x, y, vx, vy, col, vida, tam, grav, drag) { if (parts.length > 1700) return; parts.push({ x: x, y: y, vx: vx, vy: vy, c: col, v: vida, m: vida, s: tam, g: grav, d: drag }); }
    function explotar(x, y, forma, col) {
      sfx.boom();
      var c2 = COLORES[Math.floor(Math.random() * COLORES.length)], n, i, a, s;
      if (forma === "mezcla") forma = ["peonia", "anillo", "estrella", "corazon", "sauce"][Math.floor(Math.random() * 5)];
      if (forma === "corazon") {
        n = 80; var k = Math.min(W, H) / 62;
        for (i = 0; i < n; i++) { a = (i / n) * Math.PI * 2; var hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); chispa(x, y, hx * k * 5.2, hy * k * 5.2, col, rnd(1.5, 2.1), rnd(1.6, 2.6), 40, .93); }
        for (i = 0; i < 30; i++) { a = rnd(0, 6.28); s = rnd(10, 70); chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, "#ffffff", rnd(.8, 1.4), 1.4, 60, .95); }
      } else if (forma === "anillo") {
        n = 64; for (i = 0; i < n; i++) { a = (i / n) * 6.283; s = 190; chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, i % 2 ? col : c2, rnd(1.2, 1.7), 2.2, 70, .955); }
      } else if (forma === "estrella") {
        n = 70; for (i = 0; i < n; i++) { a = (i / n) * 6.283; var r = (Math.abs(Math.cos(a * 2.5)) * .6 + .4); s = 230 * r; chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, col, rnd(1.3, 1.8), 2.2, 60, .95); }
      } else if (forma === "sauce") {
        n = 90; for (i = 0; i < n; i++) { a = rnd(0, 6.283); s = rnd(60, 230); chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, "#ffd27a", rnd(2.1, 3), 2, 110, .965); }
      } else {
        n = 100; for (i = 0; i < n; i++) { a = rnd(0, 6.283); s = rnd(40, 260); chispa(x, y, Math.cos(a) * s, Math.sin(a) * s, Math.random() < .3 ? c2 : col, rnd(1.1, 1.9), rnd(1.6, 2.8), 85, .95); }
      }
    }
    function lanzar(forma, x) {
      if (!W) resize(); var tx = x != null ? x : rnd(W * .12, W * .88), ty = rnd(H * .16, H * .46);
      cohetes.push({ x0: rnd(W * .3, W * .7), y0: H, x: 0, y: H, tx: tx, ty: ty, t: 0, dur: rnd(.8, 1.2), col: COLORES[Math.floor(Math.random() * COLORES.length)], forma: forma || "peonia" });
      sfx.cohete();
    }
    function frame(ts) {
      raf = requestAnimationFrame(frame); var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
      if (nivel > 0) { auto -= dt; if (auto <= 0) { lanzar(forma_actual); auto = rnd(.9, 1.7) / nivel; } }
      ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0," + (REDUCED ? .35 : .2) + ")"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      var i, p, c;
      for (i = cohetes.length - 1; i >= 0; i--) {
        c = cohetes[i]; c.t += dt; var u = Math.min(1, c.t / c.dur), e = 1 - Math.pow(1 - u, 2);
        c.x = c.x0 + (c.tx - c.x0) * e; c.y = c.y0 + (c.ty - c.y0) * e;
        chispa(c.x, c.y, rnd(-12, 12), rnd(10, 40), "#ffe9b0", .45, 1.6, 30, .95);
        if (u >= 1) { explotar(c.tx, c.ty, c.forma, c.col); cohetes.splice(i, 1); }
      }
      for (i = parts.length - 1; i >= 0; i--) {
        p = parts[i]; p.v -= dt; if (p.v <= 0) { parts.splice(i, 1); continue; }
        p.vx *= Math.pow(p.d, dt * 60); p.vy = p.vy * Math.pow(p.d, dt * 60) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        var al = p.v / p.m; ctx.globalAlpha = Math.min(1, al * 1.4); ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (.4 + al * .6), 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    var forma_actual = "peonia";
    return {
      iniciar: function () { resize(); window.addEventListener("resize", resize); last = 0; raf = requestAnimationFrame(frame); },
      parar: function () { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); parts.length = 0; cohetes.length = 0; },
      nivel: function (n, forma) { nivel = REDUCED ? Math.min(n, 1) * .5 : n; forma_actual = forma || "peonia"; auto = 0; },
      salva: function (n, forma) { if (REDUCED) n = Math.min(n, 2); for (var i = 0; i < n; i++) (function (k) { timers.push(setTimeout(function () { lanzar(forma, W * (.15 + .7 * (k + .5) / n)); }, k * 260)); })(i); },
      limpiar: function () { parts.length = 0; cohetes.length = 0; ctx.clearRect(0, 0, W, H); }
    };
  }

  /* ------------------------- decorado de cada escena ------------------------- */
  function poblar(capa, fx, deco) {
    capa.innerHTML = ""; if (REDUCED) return;
    var simbolo = { estrellas: ["✦", "✧", "·"], luces: ["●", "○"], nieve: ["❄", "•"], notas: ["♪", "♫", "♬"], corazones: ["♥", "♡"] }[fx] || ["✦"];
    var n = fx === "estrellas" ? 34 : 22, i, s;
    for (i = 0; i < n; i++) {
      s = el("i", "cine-p cine-p-" + fx, simbolo[i % simbolo.length]);
      s.style.cssText = "left:" + rnd(0, 100).toFixed(1) + "%;top:" + rnd(0, 100).toFixed(1) + "%;font-size:" + rnd(9, fx === "estrellas" ? 18 : 28).toFixed(0) + "px;animation-delay:" + rnd(0, 6).toFixed(2) + "s;animation-duration:" + rnd(4, 9).toFixed(2) + "s";
      capa.appendChild(s);
    }
    (deco || []).forEach(function (d, k) { var b = el("span", "cine-deco", d); b.style.cssText = "left:" + (12 + k * 30 + rnd(-4, 4)).toFixed(0) + "%;animation-delay:" + (k * .7).toFixed(1) + "s"; capa.appendChild(b); });
  }
  function palabras(contenedor, texto) {
    contenedor.textContent = "";
    texto.split(" ").forEach(function (p, i) {
      var w = el("span", "cine-w"); w.textContent = p; w.style.animationDelay = (i * (REDUCED ? 0 : .13)) + "s";
      contenedor.appendChild(w); contenedor.appendChild(document.createTextNode(" "));
    });
  }

  /* ------------------------- la función ------------------------- */
  async function proyectar(id) {
    var q = function (s) { return ov.querySelector(s); };
    var pantalla = q(".cine-pantalla"), kicker = q(".cine-kicker"), frase = q(".cine-frase"), capa = q(".cine-capa"), flash = q(".cine-flash"), prog = q(".cine-prog i");
    var fondoA = q(".cine-fondo-a"), fondoB = q(".cine-fondo-b"), usarA = true;
    function cambiarFondo(c) { var f = usarA ? fondoA : fondoB, o = usarA ? fondoB : fondoA; f.style.background = "radial-gradient(ellipse at 50% 35%," + c[1] + " 0%," + c[0] + " 75%)"; f.classList.add("on"); o.classList.remove("on"); usarA = !usarA; }
    function destello() { if (REDUCED) return; flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); sfx.flash(); }
    var total = ESCENAS.length + 3, hecho = 0, avanzar = function () { hecho++; prog.style.width = Math.min(100, hecho / total * 100) + "%"; };
    pantalla.className = "cine-pantalla"; kicker.textContent = ""; frase.textContent = ""; capa.innerHTML = ""; fuegos.nivel(0); fuegos.limpiar(); prog.style.width = "0%";
    q(".cine-creditos").className = "cine-creditos"; q(".cine-fin").className = "cine-fin"; q(".cine-titulo").className = "cine-titulo";

    // 1) cuenta regresiva de película
    cambiarFondo(["#101010", "#2b2b2b"]); pantalla.classList.add("es-leader");
    var num = q(".cine-num");
    for (var n = 3; n >= 1; n--) { num.textContent = n; num.classList.remove("pop"); void num.offsetWidth; num.classList.add("pop"); sfx.bip(n === 1); if (!(await sleep(1000, id))) return; }
    pantalla.classList.remove("es-leader"); destello(); sfx.proyector(); avanzar();

    // 2) título
    cambiarFondo(["#0a0618", "#2a1450"]); poblar(capa, "estrellas", []); pantalla.classList.add("es-titulo"); q(".cine-titulo").classList.add("in");
    fuegos.salva(3, "peonia"); if (!(await sleep(1700, id))) return; fuegos.salva(2, "corazon");
    if (!(await sleep(4300, id))) return;
    pantalla.classList.remove("es-titulo"); q(".cine-titulo").classList.remove("in"); destello(); avanzar();

    // 3) escenas narradas
    for (var i = 0; i < ESCENAS.length; i++) {
      var e = ESCENAS[i]; cambiarFondo(e.bg); poblar(capa, e.fx, e.deco); destello();
      kicker.textContent = e.kicker; palabras(frase, e.texto); pantalla.classList.add("hay-texto");
      fuegos.nivel(e.fuegos, e.forma); if (e.fuegos >= 2) fuegos.salva(e.fuegos, e.forma);
      var lectura = Math.max(5200, e.texto.split(" ").length * 430);
      var ok = await Promise.all([sleep(lectura, id), decir(e.texto, id)]); if (id !== run) return;
      pantalla.classList.remove("hay-texto"); if (!(await sleep(650, id))) return; avanzar();
    }

    // 4) gran final + créditos
    fuegos.nivel(3, "mezcla"); fuegos.salva(7, "mezcla"); cambiarFondo(["#14041f", "#5a1646"]); poblar(capa, "corazones", ["🎆", "💖", "🎇"]); destello();
    var fin = q(".cine-fin"); fin.classList.add("in"); if (!(await sleep(3800, id))) return; fin.classList.remove("in");
    var cr = q(".cine-creditos"); cr.classList.add("rueda"); avanzar(); fuegos.nivel(2, "corazon");
    if (!(await sleep(REDUCED ? 9000 : 21000, id))) return;
    cr.classList.remove("rueda"); fuegos.nivel(1, "mezcla"); fuegos.salva(5, "corazon");
    var gr = q(".cine-gracias"); gr.classList.add("in"); prog.style.width = "100%";
  }

  /* ------------------------- abrir / cerrar ------------------------- */
  function construir() {
    ov = el("div", "cine-ov"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "La película para Valery");
    ov.innerHTML =
      '<div class="cine-fondo cine-fondo-a"></div><div class="cine-fondo cine-fondo-b"></div>' +
      '<div class="cine-haz"></div><div class="cine-capa"></div>' +
      '<canvas class="cine-canvas"></canvas>' +
      '<div class="cine-pantalla">' +
        '<div class="cine-leader"><div class="cine-barrido"></div><div class="cine-cruz"></div><div class="cine-num">3</div></div>' +
        '<div class="cine-titulo"><small>UNA PELÍCULA PARA</small><h2>Valery</h2><p>Estreno único · Una función solo para ti</p></div>' +
        '<div class="cine-sub"><p class="cine-kicker"></p><p class="cine-frase"></p></div>' +
        '<div class="cine-fin"><span>FIN</span><em>…o mejor dicho, continuará</em></div>' +
        '<div class="cine-creditos"><div class="cine-rollo"></div></div>' +
        '<div class="cine-gracias"><p>Gracias por ver la función ♥</p><div><button type="button" class="cine-btn" data-a="otra">▶ Volver a verla</button><button type="button" class="cine-btn cine-btn-2" data-a="cerrar">Cerrar</button></div></div>' +
      '</div>' +
      '<div class="cine-barra cine-barra-s"></div><div class="cine-barra cine-barra-i"></div>' +
      '<div class="cine-grano"></div><div class="cine-vigneta"></div><div class="cine-parpadeo"></div><div class="cine-flash"></div><div class="cine-rayas"></div>' +
      '<button type="button" class="cine-x" aria-label="Cerrar la película">✕</button>' +
      '<button type="button" class="cine-voz" aria-label="Narración y sonido" aria-pressed="true">🔊</button>' +
      '<div class="cine-prog"><i></i></div>';
    var rollo = ov.querySelector(".cine-rollo");
    CREDITOS.forEach(function (c) { rollo.appendChild(el("p", "cine-cred", "<small>" + c[0] + "</small><b>" + c[1] + "</b>")); });
    rollo.appendChild(el("p", "cine-cred cine-cred-final", "<b>Con muchísimo cariño ♥</b>"));
    document.body.appendChild(ov);
    ov.querySelector(".cine-x").addEventListener("click", cerrar);
    ov.querySelector(".cine-voz").addEventListener("click", function (e) {
      voz = !voz; e.currentTarget.textContent = voz ? "🔊" : "🔇"; e.currentTarget.setAttribute("aria-pressed", String(voz));
      if (!voz && window.speechSynthesis) window.speechSynthesis.cancel();
    });
    ov.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-a]"); if (!b) return; if (b.dataset.a === "cerrar") cerrar(); else empezar(); });
    var lienzo = ov.querySelector(".cine-canvas"); fuegos = Fuegos(lienzo);
    var rayas = ov.querySelector(".cine-rayas");
    if (!REDUCED) scratchTimer = setInterval(function () { var r = el("i"); r.style.left = rnd(3, 97).toFixed(1) + "%"; r.style.height = rnd(30, 90).toFixed(0) + "%"; r.addEventListener("animationend", function () { r.remove(); }); rayas.appendChild(r); }, 520);
  }
  function empezar() {
    run++; var id = run; timers.forEach(clearTimeout); timers = []; if (window.speechSynthesis) window.speechSynthesis.cancel();
    audio(); fuegos.limpiar(); proyectar(id);
  }
  function pausarOtros() {
    document.querySelectorAll(".gift-modal video, .gift-modal audio").forEach(function (m) { try { m.pause(); } catch (e) {} });
    var c = window.cancionDia4; if (c) { if (c.sonando) c.pause(); c.silenciarFondo(); fondoPausado = true; }
  }
  function abrir() {
    if (abierto) return; abierto = true; elegirVoz(); if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = elegirVoz;
    pausarOtros(); construir(); document.documentElement.classList.add("cine-activo");
    requestAnimationFrame(function () { ov.classList.add("in"); fuegos.iniciar(); empezar(); });
    document.addEventListener("keydown", tecla, true);
  }
  function tecla(e) { if (e.key === "Escape" && abierto) { e.stopImmediatePropagation(); e.preventDefault(); cerrar(); } }
  function cerrar() {
    if (!abierto) return; abierto = false; run++; timers.forEach(clearTimeout); timers = []; clearInterval(scratchTimer);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (fuegos) fuegos.parar();
    document.removeEventListener("keydown", tecla, true); document.documentElement.classList.remove("cine-activo");
    var o = ov; ov = null; if (o) { o.classList.remove("in"); o.classList.add("sale"); setTimeout(function () { o.remove(); }, 450); }
    if (fondoPausado && window.cancionDia4) window.cancionDia4.reanudarFondo(); fondoPausado = false;
  }

  /* ------------------------- conexión con la casilla ------------------------- */
  var FX = window.ValeryFX = window.ValeryFX || {};
  FX.pelicula = function () { abrir(); };
  var stopPrev = FX.stopAll;
  FX.stopAll = function () { cerrar(); if (typeof stopPrev === "function") return stopPrev.apply(this, arguments); };
})();
