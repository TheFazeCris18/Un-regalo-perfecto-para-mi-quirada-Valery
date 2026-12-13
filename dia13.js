/*
 * DÍA 13 · El cofre de las pistas — «La cámara del tesoro»   (PARTE 1: el cofre y la cerradura)
 *
 *   coreEffect  "cofreCerradura" → 🗝️ cofre de madera con candado de combinación. Se giran las ruedas (botones ▲▼, arrastrando,
 *                                  rueda del ratón o teclado) y se pulsa «Probar». Si la clave es incorrecta, el cofre tiembla y
 *                                  las gemas dicen cuántas cifras están bien puestas; si es correcta, cae el candado, se abre la
 *                                  tapa y aparece el tesoro. Queda abierto (se guarda en el dispositivo).
 *                                  La clave puede ser un NÚMERO (ruedas) o una FRASE (campo de texto con casillas por palabra; se ignoran
 *                                  mayúsculas, tildes y la ñ). Con frase, las gemas cuentan las palabras que ya encajan.
 *   propEffects (PARTE 2 · las pistas, una por cuadrito; todas hablan de la frase)
 *               "pistaVela"      → 🕯️ la vela: cada toque proyecta una sombra en el muro; al final, las letras con que empieza cada palabra
 *               "pistaPergamino" → 📜 el pergamino: se desenrolla y trae una adivinanza por cada palabra de la frase
 *               "pistaBrujula"   → 🧭 la brújula: la aguja gira y se detiene tres veces; cada parada dice qué papel tiene cada palabra
 *               "pistaMoneda"    → 🪙 la moneda: tres tiradas, cada una cuenta algo sobre la frase; al final, «dila en voz alta»
 *   
 *   PARTE 3 · EL TESORO: al abrirse, el cofre suelta una foto (polaroid) y una carta (sobre). Al tocar la foto se ve grande con su texto;
 *             al tocar el sobre se lee la carta, párrafo a párrafo. Cuando ha visto las dos, aparece el mensaje final con fuegos artificiales.
 *             Todo se edita en content.js > día 13 > effects > tesoro (foto, fotoTexto, cartaTitulo, carta, firma, final).
 *   PARTE 4 · LA AYUDA (solo con clave en forma de frase): botón «💡 Pista» bajo el candado. Cada pista se desbloquea tras unos segundos de espera
 *             (cada intento fallido acorta la espera) y va de menos a más: señala la pista que aún no ha mirado, cuenta la estructura de la frase,
 *             escribe la primera palabra, luego las dos primeras y, al final, la frase entera para que pueda abrir el cofre sin frustrarse.
 *             Textos y tiempos en content.js > día 13 > effects > ayuda, ayudaVistas, ayudaEspera.
 *   PARTE 5 · PULIDO: ajustes para celular (columna con scroll seguro, botones de 44 px, foto 3:4 completa en el visor, pergamino sin cortes,
 *             Escape cierra el visor, movimiento reducido). La foto del cofre es media/fotos/dia13-cofre.jpg.
 *
 * Clave, textos y tesoro se editan en content.js > día 13 > "effects". Para volver a cerrar el cofre al probar: abre la página con ?probar
 * y usa el botón «volver a cerrar». Reutiliza dia6.js: va DESPUÉS de dia11.js en index.html.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia13.js: falta dia6.js"); return; }
  const { el, rnd, pick, tono, ruido, campanita, arpegio, whoosh, abrirCapa, lienzo, esperar, alCerrar, audio } = U;
  const KEY = "valery-d13-abierto", MUSICA = "media/musica/musica-dia-13.mp3", PAL = [["#ffd23f", "#ff9d2e", "#fff4dd"], ["#ffe9a6", "#ff8fc7", "#fff"]];
  const DEF = {
    clave: "mi bella niña",
    cercaFrase: ["El cofre ni se inmuta…", "Una palabra encajó por dentro. ¡Vas bien!", "Dos palabras en su lugar… ¡solo falta una!"],
    pista: "La clave es una frase que él siempre te dice. Busca las pistas en la escena.",
    cerca: ["El cofre ni se inmuta…", "Algo hizo clic por dentro. ¡Sigue buscando pistas!", "Cada vez más cerca… una cifra más y cede.", "¡Casi! Solo falta una cifra en su lugar."],
    abre: "¡Clic! El candado cede y el cofre se abre para ti.",
    ayuda: [
      { t: "Todavía no has mirado: {faltan}. Cada uno guarda una parte de la frase." },
      { t: "Son tres palabras, de 2, 5 y 4 letras. Es lo que él siempre te dice." },
      { t: "La primera palabra es «mi». Te la dejé escrita.", llena: 1 },
      { t: "Ya van dos: «mi bella». Solo falta una palabra de 4 letras que empieza con n.", llena: 2 },
      { t: "Te regalo la frase completa. Solo tienes que pulsar Probar. 💗", llena: 3 }
    ],
    ayudaVistas: "Ya miraste todas las pistas: léelas juntas, en orden, como si fueran una sola frase.",
    tesoro: {
      titulo: "Lo que guardé para ti", foto: "media/fotos/dia13-cofre.jpg", fotoTexto: "[PERSONAL: qué foto es y por qué la guardaste en el cofre]",
      cartaTitulo: "Para mi bella niña", carta: ["[PERSONAL: aquí irá tu carta]"], firma: "Con todo mi cariño, Cristhian ♥",
      final: "Eso es todo lo que guardé para ti. Gracias por abrir el cofre hasta el final. ♥"
    }
  };
  const G = (fx, k) => (fx && fx[k] != null && fx[k] !== "" ? fx[k] : DEF[k]);
  const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const PK = "valery-d13-pistas";
  const hallas = () => { try { return JSON.parse(localStorage.getItem(PK) || "[]"); } catch (e) { return []; } };
  const halla = (n) => { try { const a = hallas(); if (!a.includes(n)) { a.push(n); localStorage.setItem(PK, JSON.stringify(a)); } } catch (e) {} };
  const probando = /[?&]probar/.test(location.search);
  const abierto = () => { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  const guarda = (v) => { try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) {} };

  /* =====================================================================
     PARTE 6 · MOTOR DE EFECTOS: partículas con la temática de cada pista
     (chispas, monedas, gemas, brasas, runas, estrellas, humo y cohetes). Al tocar la escena salen fuegos artificiales del tema.
     ===================================================================== */
  const RED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const TEMAS = {
    cofre: { cols: ["#ffd23f", "#fff4c2", "#ff9d2e", "#ffe9a6"], tipos: ["coin", "coin", "gem", "star", "spark", "spark"], gemas: ["#ff4d6d", "#4dd2ff", "#7dff9a", "#c78bff"] },
    vela: { cols: ["#ff9d2e", "#ffd98a", "#ff6b2e", "#fff4c2"], tipos: ["ember", "ember", "spark", "spark", "star"] },
    perg: { cols: ["#ffd98a", "#fff0cf", "#e0b865", "#ffffff"], tipos: ["glyph", "glyph", "spark", "star", "star"], glifos: ["✦", "✧", "ᚠ", "ᚱ", "ᛟ", "ᛊ", "❦", "☙"] },
    bruj: { cols: ["#8fd3ff", "#ffd98a", "#ffffff", "#bfe9ff"], tipos: ["star", "star", "spark", "glyph"], glifos: ["N", "E", "S", "O", "✦", "✧"] },
    mon: { cols: ["#ffd23f", "#fff4c2", "#ffb02e", "#ffffff"], tipos: ["coin", "coin", "star", "heart", "spark"] }
  };
  function motor(ov, tema) {
    const T = TEMAS[tema] || TEMAS.cofre, cv = document.createElement("canvas"), cx = cv.getContext("2d"), P = [], ticks = [], MAX = RED ? 160 : 520, gl = {};
    cv.className = "d13-fx"; cv.setAttribute("aria-hidden", "true"); ov.appendChild(cv);
    let W = 0, H = 0, last = performance.now(), run = true, rayosEl = null, rayosA = 0, rayosT = 0, brilloEl = null, tAmb = 0, tBri = 0;
    const size = () => { const r = ov.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.max(1, W * d); cv.height = Math.max(1, H * d); cx.setTransform(d, 0, 0, d, 0, 0); };
    size(); window.addEventListener("resize", size);
    const glow = (c) => gl[c] || (gl[c] = (() => { const s = document.createElement("canvas"); s.width = s.height = 64; const g = s.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fff"); r.addColorStop(.28, c); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s; })());
    const A = (x, y, p) => { if (P.length >= MAX) return; const q = Object.assign({ vx: 0, vy: 0, g: 0, d: 1, s: 2, a: 0, va: 0, t: "spark", c: "#fff", life: 1 }, p); q.x = x; q.y = y; q.max = q.life; P.push(q); };
    const loc = (x, y) => { const o = ov.getBoundingClientRect(); return [x - o.left, y - o.top]; };
    function fuegoC(x, y, o) {
      o = o || {}; const cols = o.cols || T.cols, tipos = o.tipos || T.tipos, k = o.k || 1, n = Math.round((o.n || 30) * (RED ? .4 : 1));
      A(x, y, { t: "flash", life: .3, s: 30 * k, c: cols[1] || cols[0] });
      for (let i = 0; i < n; i++) {
        const ang = Math.PI * 2 * i / n + rnd(-.12, .12), sp = (i % 2 === 0 ? rnd(230, 290) : rnd(70, 220)) * k, t = pick(tipos), q = { t, c: pick(cols), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: rnd(.8, 1.4), s: rnd(1.4, 2.4), a: rnd(0, 6), va: rnd(-6, 6), g: 160, d: .965 };
        if (t === "coin") { q.g = 420; q.s = rnd(2.6, 3.6); q.va = rnd(8, 16); q.life = rnd(1.1, 1.7); q.d = .97; }
        else if (t === "gem") { q.g = 380; q.s = rnd(2.4, 3.2); q.c2 = pick(T.gemas || ["#ff4d6d", "#4dd2ff", "#7dff9a"]); q.life = rnd(1.1, 1.6); }
        else if (t === "star") { q.s = rnd(2, 3.6); q.g = 60; q.life = rnd(.9, 1.5); }
        else if (t === "ember") { q.g = -30; q.s = rnd(1.6, 3); q.life = rnd(1, 1.8); }
        else if (t === "glyph" || t === "heart") { q.g = 40; q.s = rnd(2.6, 3.6); q.txt = t === "heart" ? "♥" : pick(T.glifos || ["✦"]); q.life = rnd(1.1, 1.7); q.va = rnd(-1, 1); }
        else if (t === "spark") { q.fork = !o.sinFork && i % 6 === 0; q.life = rnd(.7, 1.2); q.s = rnd(1.2, 2.2); }
        A(x, y, q);
      }
    }
    function cohete(fx, fy) {
      const x0 = W * (fx + rnd(-.12, .12)), t = rnd(.7, .95), tx = W * fx, ty = H * fy;
      A(x0, H + 6, { t: "cohete", vx: (tx - x0) / t, vy: (ty - H) / t, life: t, s: 2.2, c: "#ffe9a6", fin: (q) => { fuegoC(q.x, q.y, { n: 46, k: 1.15 }); tono(rnd(160, 240), 0, .22, "sawtooth", .035, 50); ruido(0, .18, 2200, 1, .035, "highpass"); } });
      if (!RED) whoosh();
    }
    function lluvia(ms) {
      const fin = performance.now() + ms, iv = setInterval(() => {
        if (!ov.isConnected || performance.now() > fin) { clearInterval(iv); return; }
        for (let i = 0; i < 2; i++) A(rnd(0, W), -8, { t: Math.random() < .78 ? "coin" : "gem", vx: rnd(-20, 20), vy: rnd(120, 260), g: 300, life: rnd(2, 3.2), s: rnd(2.6, 3.6), va: rnd(8, 14), c: pick(T.cols), c2: pick(T.gemas || ["#ff4d6d", "#4dd2ff", "#7dff9a"]), a: rnd(0, 6) });
      }, 70);
    }
    function dibuja(q, k, now) {
      const al = Math.max(0, Math.min(1, k * 1.8)); cx.globalAlpha = al;
      switch (q.t) {
        case "spark": { cx.globalCompositeOperation = "lighter"; cx.strokeStyle = q.c; cx.lineWidth = q.s; cx.lineCap = "round"; cx.beginPath(); cx.moveTo(q.x - q.vx * .05, q.y - q.vy * .05); cx.lineTo(q.x, q.y); cx.stroke(); cx.drawImage(glow(q.c), q.x - q.s * 3, q.y - q.s * 3, q.s * 6, q.s * 6); break; }
        case "ember": { cx.globalCompositeOperation = "lighter"; const f = .65 + .35 * Math.sin(q.a * 3), z = q.s * 6 * f; cx.drawImage(glow(q.c), q.x - z / 2, q.y - z / 2, z, z); break; }
        case "dust": { cx.globalCompositeOperation = "lighter"; cx.globalAlpha = al * (.35 + .35 * Math.sin(q.a)); cx.fillStyle = q.c; cx.beginPath(); cx.arc(q.x, q.y, q.s, 0, 6.3); cx.fill(); break; }
        case "star": { cx.globalCompositeOperation = "lighter"; const z = q.s * 3 * (.75 + .25 * Math.sin(q.a * 4)); cx.drawImage(glow(q.c), q.x - z * 1.6, q.y - z * 1.6, z * 3.2, z * 3.2); cx.fillStyle = "#fff"; cx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? z * .28 : z * 1.1, an = Math.PI / 4 * i - Math.PI / 2; cx.lineTo(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r); } cx.closePath(); cx.fill(); break; }
        case "coin": { cx.globalCompositeOperation = "source-over"; const w = Math.cos(q.a), r = q.s * 2.4; cx.save(); cx.translate(q.x, q.y); cx.scale(w, 1); cx.fillStyle = q.c; cx.strokeStyle = "#8d6418"; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(0, 0, r, 0, 6.3); cx.fill(); cx.stroke(); cx.beginPath(); cx.arc(0, 0, r * .62, 0, 6.3); cx.stroke(); cx.restore(); if (Math.abs(w) < .25) { cx.globalCompositeOperation = "lighter"; cx.drawImage(glow("#fff4c2"), q.x - r * 1.5, q.y - r * 1.5, r * 3, r * 3); } break; }
        case "gem": { cx.globalCompositeOperation = "lighter"; cx.drawImage(glow(q.c2), q.x - q.s * 4, q.y - q.s * 4, q.s * 8, q.s * 8); cx.globalCompositeOperation = "source-over"; cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a * .3); const r = q.s * 2.2; cx.fillStyle = q.c2; cx.strokeStyle = "#fff"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(0, -r); cx.lineTo(r * .8, 0); cx.lineTo(0, r * 1.1); cx.lineTo(-r * .8, 0); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = "rgba(255,255,255,.7)"; cx.beginPath(); cx.moveTo(0, -r); cx.lineTo(r * .3, -r * .1); cx.lineTo(-r * .3, -r * .1); cx.closePath(); cx.fill(); cx.restore(); break; }
        case "heart": case "glyph": { cx.globalCompositeOperation = "lighter"; cx.fillStyle = q.c; cx.font = (q.s * 6) + "px Georgia, serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.save(); cx.translate(q.x, q.y); cx.rotate(Math.sin(q.a) * .3); cx.fillText(q.txt || "✦", 0, 0); cx.restore(); break; }
        case "smoke": { cx.globalCompositeOperation = "source-over"; const r = q.s * (1 + (1 - k) * 3.5), g = cx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, "rgba(190,180,170,.16)"); g.addColorStop(1, "rgba(190,180,170,0)"); cx.globalAlpha = Math.min(1, k * 1.4); cx.fillStyle = g; cx.beginPath(); cx.arc(q.x, q.y, r, 0, 6.3); cx.fill(); break; }
        case "flash": { cx.globalCompositeOperation = "lighter"; const z = q.s * (1 + (1 - k) * 4); cx.globalAlpha = k; cx.drawImage(glow(q.c), q.x - z, q.y - z, z * 2, z * 2); break; }
        case "cohete": { cx.globalCompositeOperation = "lighter"; cx.globalAlpha = 1; cx.drawImage(glow("#ffe9a6"), q.x - 9, q.y - 9, 18, 18); break; }
      }
    }
    function frame(now) {
      if (!run || !ov.isConnected) { run = false; window.removeEventListener("resize", size); return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now; cx.clearRect(0, 0, W, H);
      if (!RED) {
        tAmb += dt; if (tAmb > .2) { tAmb = 0; A(rnd(0, W), rnd(0, H), { t: "dust", vx: rnd(-6, 6), vy: rnd(-12, -2), life: rnd(3, 6), s: rnd(1, 1.8), c: pick(T.cols), a: rnd(0, 6), va: 2 }); }
        if (brilloEl) { tBri += dt; if (tBri > .3) { tBri = 0; const r = brilloEl.getBoundingClientRect(), o = ov.getBoundingClientRect(); A(r.left - o.left + rnd(0, r.width), r.top - o.top + rnd(0, r.height), { t: "star", s: rnd(1.4, 2.6), life: .9, c: "#fff4c2", a: rnd(0, 6), va: 3 }); } }
        ticks.forEach((f) => f(dt));
      }
      if (rayosEl) {
        rayosT += dt; rayosA = rayosT < 3 ? Math.min(1, rayosT * .7) : Math.max(.28, 1 - (rayosT - 3) * .35); const r = rayosEl.getBoundingClientRect(), o = ov.getBoundingClientRect(), x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height * .38, R = Math.max(W, H) * .75;
        cx.save(); cx.globalCompositeOperation = "lighter"; cx.globalAlpha = rayosA; cx.translate(x, y); cx.rotate(now / 7000); const g = cx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, "rgba(255,230,150,.32)"); g.addColorStop(1, "rgba(255,200,80,0)"); cx.fillStyle = g;
        for (let i = 0; i < 14; i++) { cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, R, -.06, .06); cx.fill(); cx.rotate(Math.PI * 2 / 14); } cx.restore();
      }
      for (let i = P.length - 1; i >= 0; i--) {
        const q = P[i]; q.life -= dt;
        if (q.life <= 0) { P.splice(i, 1); if (q.fork) fuegoC(q.x, q.y, { n: 9, k: .35, sinFork: true, tipos: ["spark"] }); if (q.fin) q.fin(q); continue; }
        const f = Math.pow(q.d, dt * 60); q.vx *= f; q.vy = q.vy * f + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
        if (q.t === "cohete" && P.length < MAX - 20) A(q.x, q.y, { t: "spark", vx: rnd(-14, 14), vy: rnd(10, 40), g: 60, life: .45, s: 1.3, c: "#ffe9a6" });
        dibuja(q, q.life / q.max, now);
      }
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest("input,textarea,.d13-visor,.d13-ayuda")) return;
      const [x, y] = loc(e.clientX, e.clientY); fuegoC(x, y, { n: 28 }); tono(rnd(820, 1250), 0, .09, "sine", .028);
    });
    alCerrar(() => { run = false; window.removeEventListener("resize", size); });
    return {
      add: (x, y, p) => { const [a, b] = loc(x, y); A(a, b, p); },
      fuego: (x, y, o) => { const [a, b] = loc(x, y); fuegoC(a, b, o); },
      cohete, lluvia, tick: (f) => ticks.push(f), rayos: (e) => { rayosEl = e; }, brillos: (e) => { brilloEl = e; },
      centro: (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    };
  }

  let musa = null;
  function musica(fx) {
    try {
      const src = (fx && fx.musica) || MUSICA;
      if (!musa || musa.__o !== src) { if (musa) musa.pause(); musa = new Audio(src); musa.__o = src; musa.loop = true; musa.volume = .25; }
      const c = window.cancionDia4; if (c && c.sonando && c.pause) c.pause(); /* que no suene a la vez que el reproductor de la ventana */
      if (!U.silencio()) musa.play().catch(() => {});
      alCerrar(() => { if (musa) musa.pause(); });
    } catch (e) {}
  }

  const CERRADURA = (n) => {
    let r = ""; for (let i = 0; i < n; i++) r += `<div class="rueda" role="spinbutton" tabindex="0" aria-label="Cifra ${i + 1}" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0"><button type="button" class="up" aria-label="Subir">▲</button><b>0</b><button type="button" class="dn" aria-label="Bajar">▼</button></div>`;
    return r;
  };

  /* =====================================================================
     1. 🗝️ EL COFRE Y LA CERRADURA (cuadrito central)
     ===================================================================== */
  FX.cofreCerradura = function (fx) {
    const raw = String(G(fx, "clave")), texto = /[a-zñáéíóú]/i.test(raw), palabras = texto ? norm(raw).split(" ") : [];
    const clave = texto ? palabras.join("") : (raw.replace(/\D/g, "").slice(0, 6) || "0412"), N = texto ? palabras.length : Math.max(3, clave.length);
    const cerca = texto ? (fx && fx.cercaFrase && fx.cercaFrase.length ? fx.cercaFrase : DEF.cercaFrase) : (fx && fx.cerca && fx.cerca.length ? fx.cerca : DEF.cerca);
    const ov = abrirCapa("d13 d13-cofre", "El cofre secreto"); musica(fx);
    const S = lienzo(ov, (cx, dt, t, S) => { if (Math.random() < .1) S.sys.rise(rnd(0, S.W), S.H + 4, "#ffd98a"); S.sys.draw(cx, dt); });
    const mo = motor(ov, "cofre");
    ov.appendChild(el("div", "d13-bg", '<i class="muro"></i><i class="antorcha"></i><i class="antorcha b"></i><i class="suelo"></i>'));
    ov.appendChild(el("p", "d6-pista", G(fx, "pista")));
    const col = el("div", "d13-col");
    col.innerHTML = '<div class="d13-cofre-c" aria-hidden="true"><div class="luz"></div><div class="tapa"><i class="fl a"></i><i class="fl b"></i></div><div class="cuerpo"><i class="fl a"></i><i class="fl b"></i><div class="placa"><span class="candado">🔒</span></div></div></div>' +
      '<div class="d13-panel"><div class="gemas">' + "<i></i>".repeat(N) + '</div><div class="d13-pistas" aria-label="Pistas encontradas">' + ["🕯️", "📜", "🧭", "🪙"].map((e, i) => `<span class="${hallas().includes(i) ? "on" : ""}">${e}</span>`).join("") + '</div>' + (texto ? '<input class="d13-frase" type="text" placeholder="Escribe la clave…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Clave del cofre"><p class="d13-patron">' + raw.trim().split(/\s+/).map((w) => "_ ".repeat(w.length).trim()).join("&nbsp;&nbsp;&nbsp;") + '</p>' : '<div class="ruedas">' + CERRADURA(N) + '</div>') + '<button type="button" class="d13-probar">🔑 Probar</button><p class="d13-msg" aria-live="polite"></p>' + (texto ? '<p class="d13-hint" aria-live="polite"></p><button type="button" class="d13-ayuda" hidden></button>' : '') + '</div>';
    ov.appendChild(col);
    const cofre = col.querySelector(".d13-cofre-c"), panel = col.querySelector(".d13-panel"), msg = col.querySelector(".d13-msg"), ruedas = [...col.querySelectorAll(".rueda")], gemas = [...col.querySelectorAll(".gemas i")], btn = col.querySelector(".d13-probar"), inp = col.querySelector(".d13-frase"); mo.brillos(cofre);
    if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });
    let falla = null, ivA = null, prevBien = 0; const val = ruedas.map(() => 0);
    const pon = (i, v) => { val[i] = (v + 10) % 10; const r = ruedas[i]; r.querySelector("b").textContent = val[i]; r.setAttribute("aria-valuenow", val[i]); r.classList.remove("gira"); void r.offsetWidth; r.classList.add("gira"); audio(); tono(640 + val[i] * 30, 0, .04, "square", .02); };
    ruedas.forEach((r, i) => {
      r.querySelector(".up").onclick = () => pon(i, val[i] + 1); r.querySelector(".dn").onclick = () => pon(i, val[i] - 1);
      r.addEventListener("keydown", (e) => { if (e.key === "ArrowUp") { e.preventDefault(); pon(i, val[i] + 1); } else if (e.key === "ArrowDown") { e.preventDefault(); pon(i, val[i] - 1); } else if (/^\d$/.test(e.key)) { pon(i, +e.key); if (ruedas[i + 1]) ruedas[i + 1].focus(); } else if (e.key === "Enter") btn.click(); });
      r.addEventListener("wheel", (e) => { e.preventDefault(); pon(i, val[i] + (e.deltaY < 0 ? 1 : -1)); }, { passive: false });
      let y0 = null; r.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; y0 = e.clientY; try { r.setPointerCapture(e.pointerId); } catch (x) {} });
      r.addEventListener("pointermove", (e) => { if (y0 == null) return; const d = e.clientY - y0; if (Math.abs(d) > 18) { pon(i, val[i] + (d < 0 ? 1 : -1)); y0 = e.clientY; } });
      const suelta = () => { y0 = null; }; r.addEventListener("pointerup", suelta); r.addEventListener("pointercancel", suelta);
    });

    /* PARTE 3 · lo que guarda el cofre: una foto y una carta */
    const VK = "valery-d13-visto"; let visto = {}; try { visto = JSON.parse(localStorage.getItem(VK) || "{}"); } catch (e) {}
    const marcaVisto = (k) => { visto[k] = 1; try { localStorage.setItem(VK, JSON.stringify(visto)); } catch (e) {} };
    function visor(clase, html) {
      const v = el("div", "d13-visor " + clase, '<button type="button" class="d13-vx" aria-label="Cerrar">✕</button>' + html); v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); ov.appendChild(v); requestAnimationFrame(() => { v.classList.add("on"); try { v.querySelector(".d13-vx").focus({ preventScroll: true }); } catch (x) {} }); whoosh();
      const tecla = (e) => { if (!v.isConnected) { document.removeEventListener("keydown", tecla, true); return; } if (e.key === "Escape") { e.stopImmediatePropagation(); v.querySelector(".d13-vx").click(); } }; document.addEventListener("keydown", tecla, true);
      return { v, cierra: (fn) => { let hecho = false; const c = () => { if (hecho) return; hecho = true; document.removeEventListener("keydown", tecla, true); v.classList.remove("on"); setTimeout(() => v.remove(), 400); if (fn) fn(); }; v.querySelector(".d13-vx").onclick = c; v.addEventListener("click", (e) => { if (e.target === v) c(); }); } };
    }
    function joyas(fx0, rapido) {
      const T = Object.assign({}, DEF.tesoro, G(fx0, "tesoro")), pers = (t) => /\[PERSONAL/.test(t || "");
      const box = el("div", "d13-joyas", `<h3>${T.titulo}</h3><div class="fila"><button type="button" class="joya jfoto" aria-label="Ver la foto"><span class="pol"><img alt=""><i>🖼️</i></span><small>📷 Una foto</small></button><button type="button" class="joya jcarta" aria-label="Leer la carta"><span class="sobre">💌</span><small>Una carta</small></button></div><p class="d13-final"></p>`);
      const im = box.querySelector(".pol img"), pol = box.querySelector(".pol"), fin = box.querySelector(".d13-final");
      im.decoding = "async"; im.onerror = () => { im.remove(); pol.classList.add("falta"); }; im.src = T.foto;
      const termina = (primera) => { if (!(visto.foto && visto.carta)) return; fin.textContent = T.final; fin.classList.add("on"); if (primera) { arpegio(); campanita(4); [[.15, .2], [.85, .25], [.5, .15], [.3, .3], [.7, .32], [.5, .28], [.2, .4], [.8, .42]].forEach((p, i) => setTimeout(() => { if (ov.isConnected) mo.cohete(p[0], p[1]); }, i * 350)); for (let i = 0; i < 6; i++) setTimeout(() => { if (ov.isConnected) S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.12, .45), 80, pick(PAL), 360, 60); }, i * 400); } };
      box.querySelector(".jfoto").onclick = () => {
        audio(); const ftA = [].concat(T.fotoTexto || []), ftTodo = ftA.join(" "), ftP = ftA.map((t) => `<p>${t}</p>`).join(""); const ph = el("div", "gr", `<span class="pol grande${im.isConnected ? "" : " falta"}">${im.isConnected ? `<img src="${T.foto}" alt="Foto del cofre">` : "<i>🖼️</i>"}</span><div class="ft${pers(ftTodo) ? " pers" : ""}">${ftP}</div>`);
        const w = visor("vfoto", ""); w.v.appendChild(ph); { const fps = [...ph.querySelectorAll(".ft p")]; fps.forEach((p) => p.classList.add("tapada")); fps.forEach((p, i) => esperar(ov, () => p.classList.remove("tapada"), 500 + i * 1100)); } const nuevo = !visto.foto; marcaVisto("foto"); campanita(2); S.sys.burst(S.W / 2, S.H * .4, 40, PAL[1], 240, 40);
        w.cierra(() => termina(nuevo && visto.carta));
      };
      box.querySelector(".jcarta").onclick = () => {
        audio(); const ps = (T.carta || []).map((p) => `<p>${p}</p>`).join(""), todo = (T.carta || []).join(" ");
        const w = visor("vcarta", `<article class="papel${pers(todo) ? " pers" : ""}"><h4>${T.cartaTitulo}</h4>${ps}<p class="firma">${T.firma}</p></article>`);
        const lista = [...w.v.querySelectorAll(".papel p")], nuevo = !visto.carta; lista.forEach((p) => p.classList.add("tapada"));
        lista.forEach((p, i) => esperar(ov, () => { p.classList.remove("tapada"); if (i > 0) p.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 500 + i * 1500));
        marcaVisto("carta"); w.cierra(() => termina(nuevo && visto.foto));
      };
      if (probando) { const b = el("button", "d13-reset", "↺ volver a cerrar (modo prueba)"); b.type = "button"; b.onclick = () => { guarda(false); try { localStorage.removeItem(VK); localStorage.removeItem(PK); } catch (e) {} ov.remove(); FX.stopAll && FX.stopAll(); location.reload(); }; box.appendChild(b); }
      col.appendChild(box); requestAnimationFrame(() => box.classList.add("on")); if (rapido) termina(false);
    }
    function abre(rapido) {
      ruedas.forEach((r, i) => { r.classList.add("ok"); r.querySelector("b").textContent = clave[i] || val[i]; }); btn.disabled = true; if (inp) { inp.value = raw; inp.disabled = true; inp.classList.add("ok"); } ov.classList.add("abierto");
      const dur = rapido ? 0 : 1; if (ivA) { clearInterval(ivA); ivA = null; }
      if (!rapido) { campanita(3); ruido(0, .7, 600, 1, .1, "lowpass"); tono(180, .1, .5, "sine", .08, 90); arpegio(); }
      setTimeout(() => { cofre.classList.add("abre"); mo.rayos(cofre); if (!rapido) { mo.lluvia(2800); [[.2, .26], [.8, .3], [.5, .18], [.3, .36], [.7, .22], [.5, .32]].forEach((p, i) => setTimeout(() => { if (ov.isConnected) mo.cohete(p[0], p[1]); }, 500 + i * 430)); } msg.textContent = G(fx, "abre"); S.sys.burst(S.W / 2, S.H * .3, rapido ? 0 : 140, PAL[0], 420, 70); if (!rapido) for (let i = 0; i < 5; i++) setTimeout(() => { if (ov.isConnected) S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.12, .4), 80, pick(PAL), 360, 60); }, 500 + i * 380); }, 700 * dur);
      setTimeout(() => { if (ov.isConnected) { panel.classList.add("fin"); joyas(fx, rapido); } }, rapido ? 100 : 3000);
    }
    btn.onclick = () => {
      audio(); let ok, bien;
      if (texto) { const t = norm(inp.value), tw = t.split(" ").filter(Boolean); ok = t.replace(/ /g, "") === clave; bien = palabras.filter((w, i) => tw[i] === w || (tw.length !== palabras.length && t.includes(w))).length; }
      else { ok = val.every((v, i) => String(v) === (clave[i] || "0")); bien = val.filter((v, i) => String(v) === (clave[i] || "0")).length; }
      gemas.forEach((g, i) => g.classList.toggle("on", i < bien));
      { const g = gemas[bien - 1]; if (g && bien > prevBien) { const gr = g.getBoundingClientRect(); mo.fuego(gr.left + gr.width / 2, gr.top + gr.height / 2, { n: 12, k: .45, tipos: ["star", "spark"] }); } prevBien = bien; }
      if (ok) { guarda(true); abre(false); return; }
      msg.textContent = texto ? cerca[Math.min(cerca.length - 1, bien)] : cerca[Math.min(cerca.length - 1, Math.round(bien / (N - 1) * (cerca.length - 1)))];
      if (falla) falla();
      cofre.classList.remove("tiembla"); void cofre.offsetWidth; cofre.classList.add("tiembla"); tono(120, 0, .3, "sawtooth", .05, 70); ruido(0, .2, 300, 1, .08, "lowpass");
      const r = col.querySelector(".placa").getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top + r.height / 2, 14, ["#ff6b6b", "#ffb3b3"], 150, 20);
      mo.fuego(r.left + r.width / 2, r.top + r.height / 2, { n: 20, k: .7, cols: ["#ff6b6b", "#ffb3b3", "#ff9d2e"], tipos: ["spark", "ember"], sinFork: true });
    };
    /* PARTE 4 · la ayuda */
    if (texto) {
      const AY = fx && fx.ayuda && fx.ayuda.length ? fx.ayuda : DEF.ayuda, ESP = fx && fx.ayudaEspera && fx.ayudaEspera.length ? fx.ayudaEspera : [20, 35];
      const orig = raw.trim().split(/\s+/), ab = col.querySelector(".d13-ayuda"), hint = col.querySelector(".d13-hint"), NOM = ["la vela", "el pergamino", "la brújula", "la moneda"];
      let nivel = 0, lista = Date.now() + ESP[0] * 1000;
      const pinta = () => {
        if (nivel >= AY.length) { ab.disabled = true; ab.classList.remove("lista"); ab.textContent = "💡 Ya no quedan pistas"; return; }
        const f = Math.ceil((lista - Date.now()) / 1000);
        if (f > 0) { ab.disabled = true; ab.textContent = `💡 Pista ${nivel + 1}/${AY.length} en ${f} s`; } else { ab.disabled = false; ab.classList.add("lista"); ab.textContent = `💡 Pedir la pista ${nivel + 1}/${AY.length}`; }
      };
      ab.hidden = false; ivA = setInterval(pinta, 500); alCerrar(() => clearInterval(ivA)); pinta();
      falla = () => { lista -= 10000; pinta(); };
      ab.onclick = () => {
        if (ab.disabled) return; audio(); const it = AY[nivel], o = typeof it === "string" ? { t: it } : it; let t = o.t;
        if (t.indexOf("{faltan}") >= 0) { const f = NOM.filter((n, i) => !hallas().includes(i)); t = f.length ? t.replace("{faltan}", f.join(", ")) : ((fx && fx.ayudaVistas) || DEF.ayudaVistas); }
        hint.textContent = "💡 " + t; hint.classList.remove("on"); void hint.offsetWidth; hint.classList.add("on");
        if (o.llena) { inp.value = orig.slice(0, o.llena).join(" ") + (o.llena < orig.length ? " " : ""); inp.focus(); }
        nivel++; lista = Date.now() + ESP[Math.min(nivel, ESP.length - 1)] * 1000; ab.classList.remove("lista"); campanita(1); pinta();
      };
    }
    alCerrar(() => { if (musa) musa.pause(); });
    if (abierto()) abre(true); else msg.textContent = texto ? "Escribe la frase y prueba." : "Gira las ruedas y prueba una clave.";
  };


  /* =====================================================================
     PARTE 2 · LAS PISTAS (los 4 cuadritos de la escena)
     ===================================================================== */
  const DEFP = {
    vela: ["Hay una clave, y es una frase.", "Son tres palabras. Las ha dicho muchas veces… sobre todo al empezar a escribirte.", "Las tres empiezan así: m_  b_ _ _ _  n_ _ _ _", "Ahora la llama lo sabe todo. ¿Tú también?"],
    pergamino: [
      { t: "Soy muy pequeña, pero digo de quién es su cariño: suyo, para ti. (2 letras)", p: "_ _" },
      { t: "Soy lo que ve cada vez que te mira, y lo dice con el corazón. (5 letras)", p: "_ _ _ _ _" },
      { t: "Con ternura te llama así, como a alguien muy querida, aunque ya seas toda una mujer admirable. (4 letras)", p: "_ _ _ _" }
    ],
    pergaminoFinal: "Léelas en orden: eso es lo que siempre te dice. ♥",
    brujula: ["Al norte, lo que es suyo: la palabra que dice «de él, para ti».", "Al este, lo que ve: la palabra que habla de tu belleza.", "Al sur, lo que eres para él: la palabra que habla de tu ternura."],
    brujulaFinal: "Norte, este, sur: ya tienes la frase completa. Pruébala en el cofre.",
    moneda: ["Cara: es una frase corta, de tres palabras.", "Sello: no es un número ni una fecha; son palabras de cariño.", "Cara: casi siempre la lees en tu celular."],
    monedaFinal: "Dila en voz alta, como la oyes en tus mensajes… y pruébala en el cofre. ♥"
  };
  function capa13(fx, clase, aria, pista, tema) {
    const ov = abrirCapa("d13 " + clase, aria); musica(fx);
    ov.appendChild(el("div", "d13-bg", '<i class="muro"></i><i class="antorcha"></i><i class="antorcha b"></i><i class="suelo"></i>'));
    if (pista) ov.appendChild(el("p", "d6-pista", pista));
    const S = lienzo(ov, (cx, dt, t, S) => { if (Math.random() < .08) S.sys.rise(rnd(0, S.W), S.H + 4, "#ffd98a"); S.sys.draw(cx, dt); });
    const di = U.narrador(ov); const f = ov.querySelector(".d6-frase"); if (f) f.classList.add("d13-fr");
    const mo = motor(ov, tema);
    return { ov, S, di, mo };
  }
  const hecho = (n, ov) => { halla(n); ov.classList.add("hecha"); };

  /* 🕯️ la vela: cada toque, una sombra en el muro */
  FX.pistaVela = function (fx) {
    const L = fx && fx.vela && fx.vela.length ? fx.vela : DEFP.vela;
    const { ov, S, di, mo } = capa13(fx, "d13-vela", "La vela", "🕯️ Toca la vela", "vela");
    const v = el("button", "d13-vela-b", '<i class="halo"></i><i class="llama"></i><i class="mecha"></i><i class="cera"></i>'); v.type = "button"; v.setAttribute("aria-label", "Vela"); ov.appendChild(v);
    let n = 0; di("");
    const ll = v.querySelector(".llama"); let ae = 0, ah = 0;
    mo.tick((dt) => {
      ae += dt; ah += dt; const fz = +getComputedStyle(ov).getPropertyValue("--fuerza") || .35, r = ll.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + 6, paso = 1 / (5 + fz * 16);
      while (ae > paso) { ae -= paso; mo.add(x + rnd(-4, 4), y, { t: "ember", vx: rnd(-16, 16), vy: rnd(-70, -130), g: -8, d: .99, life: rnd(1.1, 2.2), s: rnd(1.2, 2.6), c: pick(["#ff9d2e", "#ffd98a", "#ff6b2e"]), a: rnd(0, 6), va: rnd(3, 6) }); }
      if (ah > .22) { ah = 0; mo.add(x + rnd(-3, 3), y - 8, { t: "smoke", vx: rnd(-8, 8), vy: rnd(-26, -44), life: rnd(2.2, 3.2), s: rnd(5, 8), c: "#bbb" }); }
    });
    v.onclick = () => {
      audio(); const k = Math.min(n, L.length - 1); di(L[k]); n++; ov.style.setProperty("--fuerza", Math.min(1, .35 + n * .22)); v.classList.remove("sopla"); void v.offsetWidth; v.classList.add("sopla");
      const r = v.getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top, 18, ["#ffd23f", "#ff9d2e", "#fff4dd"], 160, 30); { const [fx0, fy0] = mo.centro(ll); mo.fuego(fx0, fy0, { n: 34, k: 1.1, tipos: ["ember", "spark", "spark", "star"] }); } tono(rnd(300, 420), 0, .3, "sine", .03, 600);
      ov.querySelector(".d6-pista").classList.add("off"); if (n >= L.length) { hecho(0, ov); arpegio(); }
    };
  };

  /* 📜 el pergamino: una adivinanza por palabra */
  FX.pistaPergamino = function (fx) {
    const L = (fx && fx.pergamino && fx.pergamino.length ? fx.pergamino : DEFP.pergamino), fin = (fx && fx.pergaminoFinal) || DEFP.pergaminoFinal;
    const { ov, S, di, mo } = capa13(fx, "d13-perg", "El pergamino", "📜 Toca el pergamino", "perg");
    const p = el("button", "d13-pergamino", '<i class="rodillo"></i><div class="hoja"></div><i class="rodillo b"></i>'); p.type = "button"; ov.appendChild(p); const hoja = p.querySelector(".hoja"); let n = 0, ap = 0;
    mo.tick((dt) => {
      if (!p.classList.contains("abre")) return; ap += dt; if (ap < .07) return; ap = 0; const r = hoja.getBoundingClientRect();
      mo.add(r.left + rnd(0, r.width), r.top + rnd(0, r.height), { t: Math.random() < .45 ? "star" : "glyph", txt: pick(["✦", "✧", "ᚠ", "ᚱ", "ᛟ", "❦"]), vx: rnd(-8, 8), vy: rnd(-24, -8), life: rnd(1.2, 2.2), s: rnd(1.2, 2.4), c: pick(["#ffd98a", "#fff0cf", "#e0b865"]), a: rnd(0, 6), va: rnd(-1, 1) });
    });
    p.onclick = () => {
      audio(); if (n === 0) { p.classList.add("abre"); whoosh(); ov.querySelector(".d6-pista").classList.add("off"); }
      if (n < L.length) { const r = el("p", "d13-riddle", `<b>${n + 1}.</b> ${L[n].t}<span>${L[n].p || ""}</span>`); hoja.appendChild(r); requestAnimationFrame(() => r.classList.add("on")); tono(rnd(500, 700), 0, .12, "triangle", .03); n++; { const rr = r.getBoundingClientRect(); mo.fuego(rr.left + rr.width / 2, rr.top + rr.height / 2, { n: 26, k: .8 }); } if (n === L.length) { hecho(1, ov); esperar(ov, () => { di(fin); campanita(2); S.sys.burst(S.W / 2, S.H * .3, 60, ["#ffd23f", "#fff4dd"], 260, 40); }, 700); } }
    };
  };

  /* 🧭 la brújula: la aguja se detiene tres veces */
  FX.pistaBrujula = function (fx) {
    const L = (fx && fx.brujula && fx.brujula.length ? fx.brujula : DEFP.brujula), fin = (fx && fx.brujulaFinal) || DEFP.brujulaFinal, RUM = [0, 90, 180];
    const { ov, S, di, mo } = capa13(fx, "d13-bruj", "La brújula", "🧭 Toca la brújula", "bruj");
    const b = el("button", "d13-brujula", '<span class="n">N</span><span class="e">E</span><span class="s">S</span><span class="o">O</span><i class="aguja"></i><i class="eje"></i>'); b.type = "button"; ov.appendChild(b); const ag = b.querySelector(".aguja"); let n = 0, giro = 0, ocupada = false; di("");
    const punta = (th) => { const r = b.getBoundingClientRect(), L = r.width * .38; return [r.left + r.width / 2 + Math.sin(th) * L, r.top + r.height / 2 - Math.cos(th) * L]; };
    mo.tick(() => { if (!ocupada) return; const mt = new DOMMatrix(getComputedStyle(ag).transform), [x, y] = punta(Math.atan2(mt.b, mt.a)); mo.add(x, y, { t: "star", s: rnd(1.4, 2.6), life: .7, vx: rnd(-20, 20), vy: rnd(-20, 20), c: pick(["#8fd3ff", "#ffffff", "#ffd98a"]), a: rnd(0, 6), va: 3 }); });
    b.onclick = () => {
      if (ocupada || n >= L.length) return; ocupada = true; audio(); ov.querySelector(".d6-pista").classList.add("off");
      const k = n; n++; giro += 720 + ((RUM[k] - (giro % 360)) + 360) % 360; ag.style.transform = `translate(-50%,-100%) rotate(${giro}deg)`;
      for (let i = 0; i < 8; i++) tono(300 + i * 40, i * .08, .05, "square", .015);
      esperar(ov, () => { ocupada = false; di(L[k]); campanita(1); { const [x, y] = punta(RUM[k] * Math.PI / 180); mo.fuego(x, y, { n: 34, k: 1 }); } const r = b.getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top + r.height / 2, 30, ["#ffd23f", "#fff4dd"], 200, 30); if (n >= L.length) { hecho(2, ov); b.classList.add("fin"); esperar(ov, () => di(fin), 4200); } }, 1500);
    };
  };

  /* 🪙 la moneda: tres tiradas */
  FX.pistaMoneda = function (fx) {
    const L = (fx && fx.moneda && fx.moneda.length ? fx.moneda : DEFP.moneda), fin = (fx && fx.monedaFinal) || DEFP.monedaFinal;
    const { ov, S, di, mo } = capa13(fx, "d13-mon", "La moneda", "🪙 Toca la moneda para lanzarla", "mon");
    const m = el("button", "d13-moneda", '<span class="c">♥</span><span class="s">✦</span>'); m.type = "button"; ov.appendChild(m); let n = 0, cara = true, vuelo = false; di("");
    mo.tick(() => { if (!vuelo) return; const [x, y] = mo.centro(m); mo.add(x + rnd(-8, 8), y + rnd(-8, 8), { t: Math.random() < .5 ? "star" : "spark", s: rnd(1.4, 2.6), life: .6, vx: rnd(-30, 30), vy: rnd(-30, 30), c: pick(["#ffd23f", "#fff4c2", "#ffffff"]), a: rnd(0, 6), va: 3 }); });
    m.onclick = () => {
      if (vuelo || n >= L.length) return; vuelo = true; audio(); ov.querySelector(".d6-pista").classList.add("off"); m.classList.remove("lanza"); void m.offsetWidth; m.classList.add("lanza");
      tono(900, 0, .08, "triangle", .04, 1500); tono(1400, .9, .25, "sine", .05);
      esperar(ov, () => { cara = !cara; m.classList.toggle("sello", !cara); di(L[n]); campanita(1); { const [x, y] = mo.centro(m); mo.fuego(x, y, { n: 44, k: 1.1, tipos: ["coin", "coin", "star", "spark"] }); } S.sys.burst(S.W / 2, S.H * .55, 24, ["#ffd23f", "#fff4dd"], 200, 30); n++; vuelo = false; if (n >= L.length) { hecho(3, ov); esperar(ov, () => { di(fin); arpegio(); }, 3800); } }, 1000);
    };
  };

  /* escena en reposo: el cofre central brilla */
  const buscar = () => document.querySelectorAll(".scene-day-13 .diorama-core:not([data-d13])").forEach((c) => { c.setAttribute("data-d13", "1"); c.appendChild(el("span", "d6-play", "▶")); });
  if (window.MutationObserver) new MutationObserver(() => requestAnimationFrame(buscar)).observe(document.body, { childList: true, subtree: true });
  buscar();
  const prev = FX.stopAll;
  FX.stopAll = function () { if (musa) musa.pause(); if (typeof prev === "function") return prev.apply(this, arguments); };
})();
