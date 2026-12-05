/* =========================================================
   DÍA 5 · LA MÁQUINA DE PALOMITAS (dia5-palomitas.js + dia5-palomitas.css)
   Al tocar el cuadrito 🍿 (esquina superior derecha de “La sala de cine”)
   aparece una máquina de palomitas: por cada palomita que revienta
   sale una frase bonita para Valery. También puedes tocar la máquina
   para reventar más. Se conecta con content.js > día 5 > "propEffects": ["pelicula","palomitas"].
   Para cambiar o agregar frases, edita la lista FRASES (la primera sale siempre primero).
   ========================================================= */
(function () {
  "use strict";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FRASES = [
    "Gracias por aceptar ser mi enamorada, Valery.",
    "Mi corazón hace pop cada vez que apareces.",
    "Cada vez que sonríes, mi felicidad revienta de alegría.",
    "Eres mi función favorita en el cine de mi vida.",
    "Si el amor tuviera sabor, sabría a ti.",
    "Contigo hasta los días de examen se sienten más ligeros.",
    "Ayer me hiciste el hombre más feliz del mundo.",
    "Eres dulce, brillante y mi lugar favorito.",
    "Contigo la vida se siente como un estreno.",
    "Tu risa es mejor que cualquier banda sonora.",
    "Mi felicidad tiene tu nombre, mi bella niña.",
    "Eres mi escena favorita, y no quiero que termine.",
    "Como el maíz con el calor, mi cariño por ti solo sigue creciendo.",
    "Te quiero más de lo que cabe en un cubo de palomitas.",
    "Mi mejor decisión fue atreverme a decírtelo.",
    "Contigo todo sabe mejor.",
    "Tu sonrisa ilumina más que la pantalla de un cine.",
    "Gracias por hacerme sentir tan querido.",
    "A tu lado, hasta el cansancio se vuelve ligero.",
    "Mereces todas las cosas bonitas, mi hermosa niña.",
    "Eres mi calma, mi risa y mi persona favorita.",
    "Prometo estar a tu lado, en las buenas y en los exámenes.",
    "Eres mi pensamiento favorito de cada día.",
    "Contigo sé que lo mejor todavía está por venir.",
    "Cada palomita que revienta es un “te quiero” que no cabe en mi pecho.",
    "Juntos somos la mejor película que he visto.",
    "Eres tan hermosa que hasta las palomitas se emocionan.",
    "Todo lo bonito de hoy tiene tu nombre.",
    "Contigo no hay día que no valga la pena.",
    "Qué suerte la mía de tenerte, Valery.",
    "Que nunca te falten motivos para sonreír, mi enamorada.",
    "Eres de esas personas que hacen que el mundo se vea mejor.",
    "Pase lo que pase, siempre tendrás mi apoyo.",
    "Esta noche, el protagonista solo piensa en ti.",
    "Te quiero hoy, mañana y mucho más.",
    "Gracias por existir, mi niña hermosa."
  ];
  var FIN_RONDA = "¡Reventaron todas! Y mi cariño por ti sigue explotando de felicidad ♥";

  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  var ov = null, abierto = false, voz = true, ctx = null, timer = 0, orden = [], idx = 0, cuenta = 0, ultimo = 0, llenado = 0, fondoPausado = false, tocoManual = false;
  var MAX_MONTON = 22;

  /* ---- sonido sin archivos ---- */
  function audio() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } } if (ctx && ctx.state === "suspended") ctx.resume(); return ctx; }
  function sonidoPop() {
    var a = audio(); if (!a || !voz) return;
    var n = Math.floor(a.sampleRate * .07), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var s = a.createBufferSource(); s.buffer = buf; var f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = rnd(900, 1800); f.Q.value = .8;
    var g = a.createGain(); g.gain.value = .22; s.connect(f); f.connect(g); g.connect(a.destination); s.start();
    var o = a.createOscillator(), og = a.createGain(); o.type = "sine"; o.frequency.setValueAtTime(rnd(260, 340), a.currentTime); o.frequency.exponentialRampToValueAtTime(90, a.currentTime + .09);
    og.gain.setValueAtTime(.16, a.currentTime); og.gain.exponentialRampToValueAtTime(.0001, a.currentTime + .1); o.connect(og); og.connect(a.destination); o.start(); o.stop(a.currentTime + .12);
  }
  function sonidoCae() {
    var a = audio(); if (!a || !voz) return; var o = a.createOscillator(), g = a.createGain(); o.type = "triangle"; o.frequency.value = rnd(520, 760);
    g.gain.setValueAtTime(.05, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + .12); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + .14);
  }

  /* ---- máquina (SVG) ---- */
  var PK = '<symbol id="palPk" viewBox="-13 -13 26 26"><g><circle cx="-5" cy="3" r="6.5" fill="#fff1c2"/><circle cx="5" cy="2" r="7" fill="#fffaE6"/><circle cx="0" cy="-5" r="6.5" fill="#fff4d0"/><circle cx="-7" cy="-3" r="4.2" fill="#ffeaa8"/><circle cx="7.5" cy="-4" r="4.2" fill="#ffeaa8"/><path d="M-3 6 q3 3 6 0" stroke="#e8ae42" stroke-width="2.2" fill="none" stroke-linecap="round"/></g></symbol>';
  function svgMaquina() {
    var s = '<svg class="pal-svg" viewBox="0 0 320 470" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Máquina de palomitas. Tócala para reventar más palomitas">' +
      '<defs>' + PK +
      '<linearGradient id="palRojo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8445e"/><stop offset="1" stop-color="#8a1230"/></linearGradient>' +
      '<linearGradient id="palOro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f7d58c"/><stop offset=".5" stop-color="#fff0c4"/><stop offset="1" stop-color="#e5b45f"/></linearGradient>' +
      '<linearGradient id="palVidrio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.28)"/><stop offset=".4" stop-color="rgba(255,255,255,.05)"/><stop offset="1" stop-color="rgba(255,230,180,.16)"/></linearGradient>' +
      '<radialGradient id="palFuego" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".5" stop-color="#ffa63d"/><stop offset="1" stop-color="#e5391f"/></radialGradient>' +
      '<linearGradient id="palOlla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5a68"/><stop offset="1" stop-color="#1e1e26"/></linearGradient>' +
      '<clipPath id="palCuboClip"><polygon points="112,354 208,354 198,452 122,452"/></clipPath>' +
      '</defs>' +
      '<ellipse cx="160" cy="456" rx="128" ry="11" fill="rgba(0,0,0,.5)"/>' +
      /* ruedas y cuerpo */
      '<circle cx="92" cy="430" r="23" fill="#1d1620" stroke="#f0cd84" stroke-width="3"/><circle cx="92" cy="430" r="8" fill="#f0cd84"/>' +
      '<circle cx="228" cy="430" r="23" fill="#1d1620" stroke="#f0cd84" stroke-width="3"/><circle cx="228" cy="430" r="8" fill="#f0cd84"/>' +
      '<rect x="46" y="256" width="228" height="170" rx="16" fill="url(#palRojo)" stroke="#f2cf86" stroke-width="3.5"/>' +
      '<rect x="46" y="306" width="228" height="7" fill="url(#palOro)"/>' +
      '<rect x="72" y="266" width="176" height="33" rx="7" fill="#2a0b16" stroke="#f2cf86" stroke-width="2"/>' +
      '<text x="160" y="278" text-anchor="middle" font-family="DM Sans,Arial,sans-serif" font-size="7.5" letter-spacing="2.4" fill="#ffcf8f">FUNCIÓN ESPECIAL</text>' +
      '<text x="160" y="292" text-anchor="middle" font-family="Cormorant Garamond,Georgia,serif" font-style="italic" font-weight="700" font-size="14" fill="#fff0c4">Entrada: una sonrisa</text>' +
      '<g fill="#f7d58c" opacity=".85"><text x="68" y="338" font-size="16">★</text><text x="232" y="338" font-size="16">★</text><text x="68" y="392" font-size="16">★</text><text x="232" y="392" font-size="16">★</text></g>' +
      /* cristal */
      '<rect x="62" y="120" width="196" height="136" rx="9" fill="rgba(25,8,18,.55)"/>' +
      '<g class="pal-pila-fija" opacity=".95">' + [[84, 240], [108, 244], [132, 241], [156, 245], [180, 241], [204, 244], [228, 240], [96, 228], [122, 230], [148, 229], [174, 230], [200, 229], [224, 230], [110, 217], [140, 216], [172, 217], [202, 216]].map(function (p) { return '<use href="#palPk" x="' + (p[0] - 13) + '" y="' + (p[1] - 13) + '" width="26" height="26"/>'; }).join("") + '</g>' +
      '<rect x="62" y="120" width="196" height="136" rx="9" fill="url(#palVidrio)" stroke="url(#palOro)" stroke-width="4"/>' +
      /* olla */
      '<g id="palOlla" class="pal-olla">' +
        '<path d="M126 166 q-16 2 -16 18" fill="none" stroke="#3b3b46" stroke-width="5" stroke-linecap="round"/><path d="M194 166 q16 2 16 18" fill="none" stroke="#3b3b46" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M124 168 q0 38 36 38 q36 0 36 -38 z" fill="url(#palOlla)" stroke="#8a8a99" stroke-width="1.5"/>' +
        '<ellipse cx="160" cy="168" rx="36" ry="8" fill="#6b6b79" stroke="#aaaabb" stroke-width="1.5"/><ellipse cx="160" cy="169" rx="30" ry="5" fill="#f4c542"/>' +
        '<ellipse cx="146" cy="180" rx="4" ry="12" fill="rgba(255,255,255,.14)" transform="rotate(14 146 180)"/>' +
      '</g>' +
      '<path class="pal-llama" d="M142 224 q6 -22 14 -4 q4 -20 12 -2 q8 -16 12 4 q-16 14 -38 2z" fill="url(#palFuego)"/>' +
      '<circle id="palBoca" cx="160" cy="165" r="2" fill="none"/>' +
      /* techo y letrero */
      '<path d="M40 126 L72 70 H248 L280 126 Z" fill="url(#palRojo)" stroke="#f2cf86" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<rect x="80" y="20" width="160" height="56" rx="11" fill="#2a0b16" stroke="url(#palOro)" stroke-width="4"/>' +
      '<text x="160" y="62" text-anchor="middle" font-family="Cormorant Garamond,Georgia,serif" font-weight="700" font-size="38" letter-spacing="3" fill="url(#palOro)" class="pal-pop-txt">POP!</text>' +
      (function () { var b = "", i, x, y; for (i = 0; i < 13; i++) { x = 90 + i * 11.6; b += '<circle class="pal-foco pal-foco-' + (i % 2) + '" cx="' + x.toFixed(1) + '" cy="27" r="3"/><circle class="pal-foco pal-foco-' + ((i + 1) % 2) + '" cx="' + x.toFixed(1) + '" cy="69" r="3"/>'; } return b; })() +
      /* cubo */
      '<g class="pal-cubo" id="palCubo">' +
        '<polygon points="112,354 208,354 198,452 122,452" fill="#fff6ea"/>' +
        '<g clip-path="url(#palCuboClip)" fill="#e23a54">' + [112, 128, 144, 160, 176, 192].map(function (x) { return '<rect x="' + x + '" y="350" width="8" height="106"/>'; }).join("") + '</g>' +
        '<polygon points="112,354 208,354 198,452 122,452" fill="none" stroke="#b81c3b" stroke-width="2" stroke-linejoin="round"/>' +
        '<rect x="106" y="346" width="108" height="12" rx="5" fill="#e23a54" stroke="#b81c3b" stroke-width="2"/>' +
        '<g id="palMonton"></g>' +
        '<circle id="palBocaCubo" cx="160" cy="338" r="2" fill="none"/>' +
      '</g>' +
      '</svg>';
    return s;
  }

  /* ---- escena ---- */
  function construir() {
    ov = el("div", "pal-ov"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "La máquina de palomitas");
    ov.innerHTML =
      '<div class="pal-fondo"></div><div class="pal-haz"></div><div class="pal-bokeh"></div>' +
      '<div class="pal-cortina pal-cortina-i"></div><div class="pal-cortina pal-cortina-d"></div><div class="pal-cenefa"></div><div class="pal-luces"></div>' +
      '<div class="pal-cuerpo">' +
        '<div class="pal-frases" aria-live="polite"></div>' +
        '<div class="pal-maq">' + svgMaquina() + '<div class="pal-vapor"></div></div>' +
        '<p class="pal-pista">Toca la máquina para reventar más palomitas ✨</p>' +
        '<p class="pal-cuenta">🍿 Palomitas reventadas: <b>0</b></p>' +
      '</div>' +
      '<div class="pal-vuelo"></div>' +
      '<button type="button" class="pal-x" aria-label="Cerrar">✕</button>' +
      '<button type="button" class="pal-voz" aria-label="Sonido" aria-pressed="true">🔊</button>';
    document.body.appendChild(ov);
    var luces = ov.querySelector(".pal-luces"), n = 16, i, b;
    for (i = 0; i < n; i++) { b = el("i"); b.style.left = (i / (n - 1) * 100).toFixed(2) + "%"; b.style.top = (6 + 15 * Math.sin(Math.PI * i / (n - 1))).toFixed(1) + "px"; b.style.animationDelay = (i % 4) * .35 + "s"; luces.appendChild(b); }
    var bk = ov.querySelector(".pal-bokeh"); if (!REDUCED) for (i = 0; i < 16; i++) { b = el("i"); b.style.cssText = "left:" + rnd(0, 100).toFixed(1) + "%;top:" + rnd(8, 95).toFixed(1) + "%;width:" + rnd(10, 38).toFixed(0) + "px;height:" + rnd(10, 38).toFixed(0) + "px;animation-delay:" + rnd(0, 6).toFixed(1) + "s;animation-duration:" + rnd(5, 10).toFixed(1) + "s"; bk.appendChild(b); }
    ov.querySelector(".pal-x").addEventListener("click", cerrar);
    ov.querySelector(".pal-voz").addEventListener("click", function (e) { voz = !voz; e.currentTarget.textContent = voz ? "🔊" : "🔇"; e.currentTarget.setAttribute("aria-pressed", String(voz)); });
    ov.querySelector(".pal-maq").addEventListener("click", function () { reventar(true); });
  }

  function barajar(primera) {
    var r = FRASES.map(function (_, i) { return i; }).slice(1).sort(function () { return Math.random() - .5; });
    orden = primera ? [0].concat(r) : r.concat([]); idx = 0;
  }
  function siguiente() { if (idx >= orden.length) barajar(false); return FRASES[orden[idx++]]; }

  function mostrarFrase(texto, especial) {
    var caja = ov.querySelector(".pal-frases");
    Array.prototype.forEach.call(caja.querySelectorAll(".pal-frase:not(.va)"), function (f) { f.classList.add("va"); setTimeout(function () { f.remove(); }, 900); });
    var f = el("div", "pal-frase" + (especial ? " pal-frase-esp" : ""));
    f.innerHTML = '<span class="pal-entrada">🎟️</span><span class="pal-texto"></span>'; f.querySelector(".pal-texto").textContent = texto;
    caja.appendChild(f);
  }

  function lanzar() {
    var b1 = ov.querySelector("#palBoca").getBoundingClientRect(), b2 = ov.querySelector("#palBocaCubo").getBoundingClientRect();
    var sx = b1.left + b1.width / 2, sy = b1.top + b1.height / 2, ex = b2.left + b2.width / 2 + rnd(-24, 24), ey = b2.top + b2.height / 2 + rnd(-4, 10);
    var tam = rnd(26, 38), h = rnd(120, 210), spin = rnd(-540, 540), T = rnd(950, 1250), dx = rnd(-70, 70);
    var p = el("div", "pal-pk", '<svg viewBox="-13 -13 26 26" width="' + tam + '" height="' + tam + '"><use href="#palPk"/></svg>');
    ov.querySelector(".pal-vuelo").appendChild(p);
    var frames = [], N = 16, k, u;
    for (k = 0; k < N; k++) {
      u = k / (N - 1);
      var x = sx + (ex - sx) * u + Math.sin(u * Math.PI) * dx, y = sy + (ey - sy) * u - 4 * h * u * (1 - u);
      frames.push({ transform: "translate(" + (x - tam / 2).toFixed(1) + "px," + (y - tam / 2).toFixed(1) + "px) rotate(" + (spin * u).toFixed(0) + "deg) scale(" + (u < .12 ? .3 + u / .12 * .7 : 1) + ")", opacity: u < .04 ? 0 : 1 });
    }
    var a = p.animate(frames, { duration: T, easing: "linear", fill: "forwards" });
    var terminar = function () { p.remove(); if (!ov) return; sonidoCae(); sumarAlMonton(); };
    a.onfinish = terminar; a.oncancel = function () { p.remove(); };
  }
  function sumarAlMonton() {
    var g = ov.querySelector("#palMonton"); if (llenado >= MAX_MONTON) return;
    var fila = Math.floor(llenado / 6), col = llenado % 6, x = 124 + col * 14.5 + (fila % 2) * 7 + rnd(-2, 2), y = 340 - fila * 11 + rnd(-2, 2);
    var u = document.createElementNS("http://www.w3.org/2000/svg", "use"); u.setAttribute("href", "#palPk"); u.setAttribute("x", x - 14); u.setAttribute("y", y - 14); u.setAttribute("width", 28); u.setAttribute("height", 28); u.setAttribute("class", "pal-monton-pk");
    g.appendChild(u); llenado++;
    var cubo = ov.querySelector("#palCubo"); cubo.classList.remove("pal-rebota"); void cubo.getBoundingClientRect(); cubo.classList.add("pal-rebota");
  }

  function chispas(x, y) {
    if (REDUCED) return; var cap = ov.querySelector(".pal-vuelo"), i, s;
    var an = el("i", "pal-anillo"); an.style.left = x + "px"; an.style.top = y + "px"; cap.appendChild(an); an.addEventListener("animationend", function () { an.remove(); });
    for (i = 0; i < 7; i++) {
      s = el("b", "pal-chispa", i % 2 ? "✦" : "✧"); s.style.left = x + "px"; s.style.top = y + "px"; cap.appendChild(s);
      var ang = rnd(-Math.PI, 0), d = rnd(40, 95);
      s.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 1 }, { transform: "translate(calc(-50% + " + (Math.cos(ang) * d).toFixed(0) + "px), calc(-50% + " + (Math.sin(ang) * d).toFixed(0) + "px)) scale(1.1)", opacity: 0 }], { duration: rnd(600, 950), easing: "ease-out", fill: "forwards" }).onfinish = (function (n) { return function () { n.remove(); }; })(s);
    }
  }

  function reventar(manual) {
    if (!abierto || !ov) return; var ahora = performance.now(); if (ahora - ultimo < 650) return; ultimo = ahora;
    clearTimeout(timer);
    if (manual && !tocoManual) { tocoManual = true; ov.querySelector(".pal-pista").classList.add("oculta"); }
    sonidoPop();
    var olla = ov.querySelector("#palOlla"); olla.classList.remove("pal-sacude"); void olla.getBoundingClientRect(); olla.classList.add("pal-sacude");
    var b = ov.querySelector("#palBoca").getBoundingClientRect(); chispas(b.left + b.width / 2, b.top + b.height / 2);
    lanzar();
    cuenta++; ov.querySelector(".pal-cuenta b").textContent = cuenta;
    var fin = cuenta % FRASES.length === 0;
    mostrarFrase(siguiente(), false);
    if (fin) setTimeout(function () { if (abierto && ov) { mostrarFrase(FIN_RONDA, true); } }, 3300);
    timer = setTimeout(function () { reventar(false); }, fin ? 7200 : rnd(3300, 3900));
  }

  /* ---- abrir / cerrar ---- */
  function pausarOtros() {
    document.querySelectorAll(".gift-modal video, .gift-modal audio").forEach(function (m) { try { m.pause(); } catch (e) {} });
    var c = window.cancionDia4; if (c) { if (c.sonando) c.pause(); c.silenciarFondo(); fondoPausado = true; }
  }
  function abrir() {
    if (abierto) return; abierto = true; cuenta = 0; llenado = 0; tocoManual = false; ultimo = 0; barajar(true);
    pausarOtros(); construir(); document.documentElement.classList.add("pal-activo"); audio();
    requestAnimationFrame(function () { ov.classList.add("in"); });
    timer = setTimeout(function () { reventar(false); }, 1100);
    document.addEventListener("keydown", tecla, true);
  }
  function tecla(e) { if (e.key === "Escape" && abierto) { e.stopImmediatePropagation(); e.preventDefault(); cerrar(); } }
  function cerrar() {
    if (!abierto) return; abierto = false; clearTimeout(timer);
    document.removeEventListener("keydown", tecla, true); document.documentElement.classList.remove("pal-activo");
    var o = ov; ov = null; if (o) { o.classList.remove("in"); o.classList.add("sale"); setTimeout(function () { o.remove(); }, 450); }
    if (fondoPausado && window.cancionDia4) window.cancionDia4.reanudarFondo(); fondoPausado = false;
  }

  var FX = window.ValeryFX = window.ValeryFX || {};
  FX.palomitas = function () { abrir(); };
  var prev = FX.stopAll;
  FX.stopAll = function () { cerrar(); if (typeof prev === "function") return prev.apply(this, arguments); };
})();
