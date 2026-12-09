/*
 * DÍA 9 · Piezas de una sorpresa
 *
 *   coreEffect  "rompecabezas"     → 🧩 rompecabezas de verdad (piezas con pestañas): arrastra cada pieza a su lugar;
 *                                     cada pieza que encaja trae una frase y al final se ve la imagen completa
 *   propEffects "cajasSorpresa"    → 🎁 cajas dentro de cajas: cada una se desata, se abre y deja salir otra más pequeña
 *               "corazonOro"       → 💖 un corazón en pedazos flotando: tócalos para que vuelvan a su lugar y se unen con oro
 *               "piezasEscondidas" → 🔍 una salita navideña con 5 piezas doradas escondidas entre las cosas
 *               "hiloRojo"         → 🧶 el hilo rojo del destino: toca las estrellas en orden y el hilo dibuja un corazón
 *   guestEffect "pomni"            → Pomni dice cosas bonitas (y un poquito nerviosas), una por toque
 *
 * Música de fondo en todas las animaciones (content.js > día 9 > effects > "musica") y una animación distinta
 * al tocar la pantalla en cada cuadro. Todos los textos se editan en content.js, día 9, propiedad "effects".
 * Reutiliza las utilidades de dia6.js (window.ValeryFX._d6) y clases de dia7.css: va DESPUÉS de dia6.js y dia7.js.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia9.js: falta dia6.js"); return; }
  const { el, rnd, pick, clamp, TAU, COLS, tono, ruido, campanita, arpegio, whoosh, abrirCapa, narrador, lienzo, esperar, alCerrar, audio } = U;

  /* ------------------------------------------------------------ textos por defecto (se editan en content.js) */
  const DEF = {
    rompecabezas: [
      "Esta es la primera pieza, y como tú al llegar a mi vida, encajó sin pedir permiso.",
      "Hay piezas que parecen no tener lugar… hasta que aparece la persona correcta. Esa eres tú.",
      "Cada momento contigo es una pieza que guardo con muchísimo cuidado.",
      "Tu risa encaja perfecto con mis días.",
      "Contigo, hasta lo que estaba incompleto empieza a tener sentido.",
      "No necesito tener todas las respuestas; me basta con saber que tú estás en la imagen.",
      "Me gusta construir esto contigo, pieza por pieza, sin prisa.",
      "Eres la pieza que no sabía que me faltaba, mi bella niña.",
      "Y la última pieza siempre es la más bonita: la que completa la imagen. Como tú."
    ],
    rompecabezasFinal: "Rompecabezas completo: tú y yo en la misma imagen. Feliz día 9, mi querida Valery. ♥",
    cajas: [
      "Una sorpresa dentro de otra… porque contigo siempre hay algo más bonito por descubrir.",
      "Así eres tú: cada vez que creo conocerte, encuentro algo nuevo que me encanta.",
      "No importa el tamaño del regalo; lo que importa es quién lo abre. Y lo abres tú.",
      "Guardé lo mejor para el final, como se hace con las cosas que de verdad importan.",
      "La caja más pequeña guarda lo más grande: todo lo que siento por ti."
    ],
    cajasHistoria: [
      "Cuando empecé a preparar estas cajas, quise regalarte algo que se pudiera envolver. Pero cada vez que intentaba escoger, me daba cuenta de que lo que más quería darte no cabía en ningún papel de regalo, mi bella niña.",
      "Porque lo mejor que tengo no se compra. Es aquella tarde en la playa, con Ronal y Toñito, caminando a tu lado mientras caía el atardecer. Ese día se quedó guardado en mi corazón, y fue la primera cajita que llené.",
      "Después vino la noche del cine en Halloween. Yo veía la película, pero más me gustaba ver tus reacciones, tan distintas a las de los demás, y mirar juntos a los niños disfrazados, sobre todo al del dinosaurio. Otra cajita, y también la guardé.",
      "Y están esos días que parecían cualquiera: yo hacía una tontería, o tú me decías algo que no entendía, y de pronto nos reíamos de la nada. Hasta preparar el debate y estudiar por Meet contigo se volvió algo que me gustaba esperar, shi.",
      "También guardé las conversaciones en las que hablamos con total confianza y logramos soltar esos pensamientos que nos tenían tristes. Ahí entendí lo valioso que es poder hablar contigo sin miedo, y lo mucho que me importas.",
      "Y llegó el día en que aceptaste ser mi enamorada. Me puse tan emotivo que lloré antes de tiempo, porque llevaba mucho pensando en cómo decírtelo. Desde entonces, abrazarte y agarrar tu mano son mis lugares favoritos del mundo.",
      "Por eso la última caja, la más pequeña, no guardaba un objeto: guardaba todo esto. Y quiero seguir llenando cajitas contigo, con más tardes, más risas, más abrazos y más días cualquiera que acaben siendo los mejores."
    ],
    cajasFinal: "El regalo más grande no cabía en ninguna caja, así que te lo doy así: te quiero muchísimo, mi bella niña. ♥",
    corazon: [
      "Esta pieza es por la primera vez que hablamos.",
      "Esta, por cada vez que me hiciste reír sin darte cuenta.",
      "Esta, por tu dulzura y tu paciencia conmigo.",
      "Esta, por las conversaciones que nunca quiero que terminen.",
      "Esta, por cómo me miras cuando crees que no me doy cuenta.",
      "Y esta, por todo lo que todavía nos falta vivir juntos."
    ],
    corazonFinal: "Dicen que en Japón reparan lo roto con oro, y que así queda aún más bonito. Así está mi corazón contigo: completo y brillando. ♥",
    escondidas: [
      "¡Encontraste una! Igual que yo te encontré a ti: sin buscarte, pero justo a tiempo.",
      "Las cosas más bonitas a veces se esconden en los detalles.",
      "Me encanta que te fijes en lo pequeño; ahí también vive el cariño.",
      "Contigo, hasta buscar se vuelve divertido.",
      "La última pieza estuvo aquí todo el tiempo… como lo que siento por ti."
    ],
    escondidasFinal: "Cinco piezas encontradas y un corazón que ya era tuyo. Gracias por buscarme tú también, mi querida Valery. ♥",
    hilo: [
      "Dicen que un hilo rojo invisible une a dos personas destinadas a encontrarse.",
      "Ese hilo puede estirarse o enredarse, pero nunca se rompe.",
      "Quizás por eso, entre tantas personas en el mundo, nuestros caminos se cruzaron.",
      "Y cada día que pasa siento ese hilo un poquito más corto: más cerca de ti.",
      "Si el destino tiene forma, creo que se parece mucho a ti."
    ],
    hiloFinal: "De mi meñique al tuyo: un hilo rojo que, al final, siempre dibuja un corazón. ♥",
    pomni: [
      "¡Hola! Soy Pomni… y sí, estoy un poquito nerviosa, pero vine a decirte algo bonito.",
      "Ok, respira… Él me pidió que te recordara que eres su persona favorita.",
      "Yo me pierdo en este circo todo el tiempo, pero él siempre sabe dónde encontrarte: en sus pensamientos.",
      "Las piezas encajan cuando tienes paciencia… y ustedes dos encajan sin ningún esfuerzo.",
      "¿Sabes qué es lo único que no da miedo en este lugar? Lo bonito que él siente por ti.",
      "Si alguna vez te sientes perdida, recuerda que alguien te quiere muchísimo, Valery.",
      "Bueno… me voy antes de que Caine invente otra aventura rara. ¡Feliz día 9!"
    ]
  };
  const G = (fx, k) => (fx && fx[k] != null && fx[k].length ? fx[k] : DEF[k]);

  /* ------------------------------------------------------------ 🎵 música de fondo del día 9
     Suena en todas las animaciones del día 9, sigue donde iba al pasar de una a otra y baja al cerrar.
     Respeta 🔊/🔇. Para cambiarla: content.js > día 9 > effects > "musica" (ruta del mp3). */
  const MUSICA = "media/musica/flores-amarillas-dia9.mp3", VOL = 0.4;
  let musa = null, musaIv = 0;
  function musica(fx) {
    try {
      const src = (fx && typeof fx.musica === "string" && fx.musica) || MUSICA;
      if (!musa || musa.__src !== src) { if (musa) musa.pause(); musa = new Audio(src); musa.__src = src; musa.loop = true; musa.preload = "auto"; musa.volume = 0; }
      document.querySelectorAll("audio, video").forEach((m) => { if (m !== musa && !m.paused) { try { m.pause(); } catch (e) {} } });
      if (!U.silencio()) musa.play().catch(() => {});
      clearInterval(musaIv);
      musaIv = setInterval(() => {
        const abierta = !!document.querySelector('.d6-ov[class*="d9-"]:not(.sale)'), meta = abierta && !U.silencio() ? VOL : 0;
        musa.volume = clamp(musa.volume + Math.sign(meta - musa.volume) * Math.min(Math.abs(meta - musa.volume), meta ? .02 : .035), 0, 1);
        if (meta > 0 && musa.paused) musa.play().catch(() => {});
        if (meta === 0 && musa.volume <= .001) { musa.pause(); if (!abierta) clearInterval(musaIv); }
      }, 120);
    } catch (e) {}
  }
  const capa = (fx, clase, aria) => { const ov = abrirCapa(clase, aria); musica(fx); ambiente(ov, clase); return ov; };

  /* ------------------------------------------------------------ piezas comunes */
  const marca = (n, t) => { if (n) n.classList.toggle("d7-pers", /\[PERSONAL/.test(t || "")); };
  const nar = (ov) => { const f = narrador(ov); return (t) => { f(t); marca(ov.querySelector(".d6-frase"), t); }; };
  const flota = (ov, x, y, t, c) => { const e = el("i", "d7-flota", t); e.style.cssText = `left:${x}px;top:${y}px;--dx:${rnd(-30, 30).toFixed(0)}px;${c ? "color:" + c : ""}`; ov.appendChild(e); setTimeout(() => e.remove(), 1700); };
  const centro = (ov, n) => { const a = ov.getBoundingClientRect(), b = n.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
  const onda = (ov, x, y, c) => { const e = el("i", "d7-onda"); e.style.cssText = `left:${x}px;top:${y}px;--c:${c || "#ffd98a"}`; ov.appendChild(e); setTimeout(() => e.remove(), 1300); };
  const flash = (ov, c) => { const e = el("i", "d7-flash"); if (c) e.style.background = c; ov.appendChild(e); setTimeout(() => e.remove(), 800); };
  const lluvia = (ov, em, n) => { for (let i = 0; i < n; i++) setTimeout(() => { if (!ov.isConnected) return; const e = el("i", "d7-cae", pick(em)); e.style.cssText = `left:${rnd(2, 94).toFixed(0)}%;font-size:${rnd(20, 40).toFixed(0)}px;--t:${rnd(2.6, 4.6).toFixed(1)}s;--r:${rnd(-50, 50).toFixed(0)}deg`; ov.appendChild(e); setTimeout(() => e.remove(), 5200); }, i * 90); };
  const PAL = [["#ff5e97", "#ffd98a", "#fff4dd"], ["#ff8fc7", "#c3a6ff", "#fff4dd"], ["#ffb86b", "#ffd36b", "#fff4dd"], ["#8fe0ff", "#c3a6ff", "#fff4dd"]];
  const fuegos = (ov, S, n) => { for (let i = 0; i < (n || 6); i++) setTimeout(() => { if (!ov.isConnected) return; const x = S.W * rnd(.15, .85), y = S.H * rnd(.12, .42), pal = pick(PAL); onda(ov, x, y, pal[0]); S.sys.burst(x, y, 90, pal, 430, 70); S.sys.burst(x, y, 40, pal, 190, 40); ruido(0, .5, 2000, 300, .12, "bandpass"); tono(rnd(300, 600), 0, .3, "sine", .04, 80); }, i * 380); };
  const final = (ov, S, em) => { fuegos(ov, S, 6); lluvia(ov, em || ["♥", "✨", "🧩", "⭐", "💗"], 30); flash(ov, "rgba(255,225,200,.4)"); arpegio(); };
  const quitaPista = (ov) => { const p = ov.querySelector(".d6-pista"); if (p) p.classList.add("off"); };
  const motas = (ov, S, col) => { const iv = setInterval(() => { if (!document.hidden && ov.isConnected) S.sys.rise(rnd(0, S.W), S.H * rnd(.55, .95), col || "#ffd9a0"); }, 420); alCerrar(() => clearInterval(iv)); };

  /* pieza de rompecabezas pequeñita (dibujo) para adornos y toques */
  const PIEZA = (c1, c2) => `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="g${c1.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><path d="M8,12 H15 C13,5 25,5 23,12 H30 V19 C37,17 37,29 30,27 V34 H23 C25,27 13,27 15,34 H8 V27 C1,29 1,17 8,19 Z" fill="url(#g${c1.slice(1)})" stroke="rgba(255,255,255,.75)" stroke-width="1.4"/></svg>`;

  /* ------------------------------------------------------------ ✨ animación al tocar la pantalla (una distinta por cuadro) */
  let ultToque = 0;
  function toques(ov, S, fig, tam, cols) {
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".d6-x, .d6-snd, .d9-pieza")) return;
      const ahora = performance.now(); if (ahora - ultToque < 140) return; ultToque = ahora;
      if (ov.querySelectorAll(".d9-toque").length > 60) return;
      const r = ov.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = 0; i < 7; i++) {
        const t = el("i", "d9-toque", fig(i)), s = rnd(tam[0], tam[1]);
        t.style.cssText = `left:${x}px;top:${y}px;font-size:${s.toFixed(0)}px;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px`; ov.appendChild(t);
        const a = rnd(0, TAU), v = rnd(70, 170), dx = Math.cos(a) * v, dy = Math.sin(a) * v - rnd(30, 90), r0 = rnd(-40, 40), r1 = r0 + rnd(-220, 220), d = rnd(1300, 2000);
        const an = t.animate([
          { transform: `translate(-50%,-50%) scale(.2) rotate(${r0}deg)`, opacity: 0 },
          { transform: `translate(calc(-50% + ${(dx * .45).toFixed(0)}px),calc(-50% + ${(dy * .45).toFixed(0)}px)) scale(1) rotate(${((r0 + r1) / 2).toFixed(0)}deg)`, opacity: 1, offset: .3 },
          { transform: `translate(calc(-50% + ${(dx * .85).toFixed(0)}px),calc(-50% + ${(dy * .85 + 50).toFixed(0)}px)) scale(.92) rotate(${(r1 * .85).toFixed(0)}deg)`, opacity: 1, offset: .72 },
          { transform: `translate(calc(-50% + ${dx.toFixed(0)}px),calc(-50% + ${(dy + 90).toFixed(0)}px)) scale(.85) rotate(${r1.toFixed(0)}deg)`, opacity: 0 }
        ], { duration: d, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
        an.onfinish = () => t.remove(); setTimeout(() => t.remove(), d + 200);
      }
      S.sys.burst(x, y, 24, cols, 200, 40); tono(rnd(880, 1320), 0, .25, "sine", .025);
    });
  }

  /* =====================================================================
     1. 🧩 EL ROMPECABEZAS (centro)
     ===================================================================== */
  /* borde de una pieza de (x0,y0) a (x1,y1): tipo 1 = pestaña hacia fuera, -1 = hueco, 0 = recto */
  function lado(cx, x0, y0, x1, y1, tipo) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L;
    const p = (u, v) => [x0 + dx * u + nx * v * L * tipo, y0 + dy * u + ny * v * L * tipo];
    if (!tipo) { cx.lineTo(x1, y1); return; }
    cx.lineTo(...p(.36, 0)); cx.bezierCurveTo(...p(.42, .02), ...p(.28, .22), ...p(.5, .23)); cx.bezierCurveTo(...p(.72, .22), ...p(.58, .02), ...p(.64, 0)); cx.lineTo(x1, y1);
  }
  function camino(cx, c, b) { cx.beginPath(); cx.moveTo(0, 0); lado(cx, 0, 0, c, 0, b[0]); lado(cx, c, 0, c, c, b[1]); lado(cx, c, c, 0, c, b[2]); lado(cx, 0, c, 0, 0, b[3]); cx.closePath(); }

  /* la imagen del rompecabezas: los dos bajo las estrellas (o una foto, si pones "foto" en content.js) */
  function cuadro(B, dpr, foto, nombre) {
    const cv = document.createElement("canvas"); cv.width = cv.height = Math.round(B * dpr); const c = cv.getContext("2d"); c.scale(dpr, dpr);
    if (foto) {
      const s = Math.max(B / foto.naturalWidth, B / foto.naturalHeight), w = foto.naturalWidth * s, h = foto.naturalHeight * s; c.drawImage(foto, (B - w) / 2, (B - h) / 2, w, h);
      const v = c.createRadialGradient(B / 2, B / 2, B * .35, B / 2, B / 2, B * .75); v.addColorStop(0, "rgba(255,180,120,0)"); v.addColorStop(1, "rgba(60,20,40,.45)"); c.fillStyle = v; c.fillRect(0, 0, B, B);
      const g2 = c.createLinearGradient(0, B * .72, 0, B); g2.addColorStop(0, "rgba(30,10,30,0)"); g2.addColorStop(1, "rgba(30,10,30,.7)"); c.fillStyle = g2; c.fillRect(0, B * .72, B, B * .28);
      c.shadowColor = "rgba(0,0,0,.7)"; c.shadowBlur = B * .03; c.fillStyle = "#fff4e6"; c.textAlign = "center"; c.font = `italic 700 ${Math.round(B * .085)}px "Cormorant Garamond", Georgia, serif`; c.fillText(nombre, B * .5, B * .94);
      return cv;
    }
    let sem = 7; const r = () => ((sem = (sem * 9301 + 49297) % 233280) / 233280);
    const g = c.createLinearGradient(0, 0, 0, B); g.addColorStop(0, "#1a1446"); g.addColorStop(.45, "#5b3a8e"); g.addColorStop(.75, "#e88aa8"); g.addColorStop(1, "#ffc7a0"); c.fillStyle = g; c.fillRect(0, 0, B, B);
    for (let i = 0; i < 80; i++) { c.globalAlpha = .4 + r() * .6; c.fillStyle = "#fff"; c.beginPath(); c.arc(r() * B, r() * B * .6, r() * 1.4 + .3, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.shadowColor = "rgba(255,246,220,.8)"; c.shadowBlur = B * .08; c.fillStyle = "#fff6dc"; c.beginPath(); c.arc(B * .78, B * .18, B * .075, 0, TAU); c.fill();
    c.shadowBlur = 0; c.fillStyle = "rgba(90,50,120,.85)"; c.beginPath(); c.moveTo(0, B * .74); c.bezierCurveTo(B * .25, B * .62, B * .45, B * .7, B * .6, B * .66); c.bezierCurveTo(B * .78, B * .62, B * .9, B * .7, B, B * .66); c.lineTo(B, B); c.lineTo(0, B); c.fill();
    c.fillStyle = "#2a1838"; c.beginPath(); c.moveTo(0, B * .84); c.bezierCurveTo(B * .3, B * .74, B * .7, B * .74, B, B * .84); c.lineTo(B, B); c.lineTo(0, B); c.fill();
    const base = B * .79, h = B * .2, gx = B * .555, bx = B * .445;
    c.fillStyle = "#140c20";
    /* él */ c.beginPath(); c.arc(bx, base - h + h * .12, h * .12, 0, TAU); c.fill(); c.beginPath(); c.moveTo(bx - h * .15, base - h * .74); c.lineTo(bx + h * .15, base - h * .74); c.lineTo(bx + h * .12, base - h * .3); c.lineTo(bx - h * .12, base - h * .3); c.fill(); c.fillRect(bx - h * .1, base - h * .32, h * .08, h * .32); c.fillRect(bx + h * .02, base - h * .32, h * .08, h * .32);
    /* ella */ c.beginPath(); c.arc(gx, base - h * .9 + h * .11, h * .11, 0, TAU); c.fill(); c.beginPath(); c.moveTo(gx - h * .12, base - h * .78); c.quadraticCurveTo(gx - h * .2, base - h * .6, gx - h * .16, base - h * .5); c.lineTo(gx + h * .16, base - h * .5); c.quadraticCurveTo(gx + h * .2, base - h * .6, gx + h * .12, base - h * .78); c.fill();
    c.beginPath(); c.moveTo(gx - h * .12, base - h * .66); c.lineTo(gx + h * .12, base - h * .66); c.lineTo(gx + h * .22, base - h * .26); c.lineTo(gx - h * .22, base - h * .26); c.fill(); c.fillRect(gx - h * .08, base - h * .27, h * .06, h * .27); c.fillRect(gx + h * .02, base - h * .27, h * .06, h * .27);
    c.lineWidth = h * .06; c.strokeStyle = "#140c20"; c.lineCap = "round"; c.beginPath(); c.moveTo(bx + h * .13, base - h * .66); c.quadraticCurveTo(B * .5, base - h * .42, gx - h * .14, base - h * .62); c.stroke();
    /* corazón que brilla sobre ellos */
    const hx = B * .5, hy = B * .42, s = B * .07; c.shadowColor = "#ff7aa8"; c.shadowBlur = B * .06; c.fillStyle = "#ff5e8a";
    c.beginPath(); c.moveTo(hx, hy + s * .9); c.bezierCurveTo(hx - s * 1.6, hy - s * .1, hx - s * .9, hy - s * 1.3, hx, hy - s * .5); c.bezierCurveTo(hx + s * .9, hy - s * 1.3, hx + s * 1.6, hy - s * .1, hx, hy + s * .9); c.fill();
    c.shadowBlur = B * .03; c.shadowColor = "rgba(0,0,0,.6)"; c.fillStyle = "#fff4e6"; c.textAlign = "center"; c.font = `italic 700 ${Math.round(B * .085)}px "Cormorant Garamond", Georgia, serif`; c.fillText(nombre, B * .5, B * .955);
    for (let i = 0; i < 14; i++) { c.shadowBlur = 6; c.shadowColor = "#fff0b8"; c.fillStyle = "#fff0b8"; c.globalAlpha = .7; c.beginPath(); c.arc(B * (.25 + r() * .5), B * (.3 + r() * .25), 1.2 + r() * 1.4, 0, TAU); c.fill(); }
    c.globalAlpha = 1; return cv;
  }

  FX.rompecabezas = function (fx, core) {
    const L = G(fx, "rompecabezas"), fin = G(fx, "rompecabezasFinal"), conf = (fx && fx.rompecabezasImagen) || {};
    const ov = capa(fx, "d9-puzzle", "Rompecabezas"); let ok = true; alCerrar(() => { ok = false; });
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov); motas(ov, S, "#ffe2b0");
    toques(ov, S, (i) => PIEZA(pick(["#ff5e8a", "#ffb84d", "#7fc8ff", "#b58cff", "#6fd6a0"]), "#ffffff"), [22, 36], ["#ffd98a", "#ff8fc7", "#fff4dd"]);
    ov.appendChild(el("div", "d8-bg d9-bg", '<i class="pared"></i><i class="ventana"><i class="luna"></i><i class="nieve"></i></i><i class="guir"></i><b class="arbol">🎄</b><i class="lampara"></i><i class="mesa"></i><i class="vin"></i>'));
    ov.appendChild(el("p", "d6-pista", "Arrastra cada pieza a su lugar 🧩"));
    const N = 3, W = S.W, H = S.H, movil = W < 700, dpr = Math.min(2, window.devicePixelRatio || 1);
    const B = Math.round(movil ? Math.min(W * .86, H * .44, 420) : Math.min(W * .5, H * .58, 440)), c = B / N, t = Math.ceil(c * .25), lado2 = c + 2 * t;
    const bx = Math.round((W - B) / 2), by = Math.round((movil ? H * .35 : H * .45) - B / 2);
    const tab = el("div", "d9-tab"); tab.style.cssText = `left:${bx}px;top:${by}px;width:${B}px;height:${B}px`; ov.appendChild(tab);
    tab.appendChild(el("i", "barrido")); tab.appendChild(el("i", "luces"));
    const ayuda = el("button", "d6-btn d9-ayuda", "✨ Colocar una pieza"); ayuda.type = "button"; ov.appendChild(ayuda);
    const hB = [...Array(N - 1)].map(() => [...Array(N)].map(() => (Math.random() < .5 ? 1 : -1))), vB = [...Array(N)].map(() => [...Array(N - 1)].map(() => (Math.random() < .5 ? 1 : -1)));
    const bordes = (r, k) => [r ? -hB[r - 1][k] : 0, k < N - 1 ? vB[r][k] : 0, r < N - 1 ? hB[r][k] : 0, k ? -vB[r][k - 1] : 0];
    let piezas = [], puestas = 0, z = 20;

    const armar = (foto) => {
      if (!ok) return;
      const src = cuadro(B, dpr, foto, conf.nombre || "Valery ♥");
      const fantasma = src.cloneNode(); fantasma.getContext("2d").drawImage(src, 0, 0); fantasma.className = "fantasma"; tab.appendChild(fantasma);
      const lleno = src; lleno.className = "lleno"; tab.appendChild(lleno);
      const zonas = []; /* dónde esperan las piezas sueltas */
      for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) {
        const cv = document.createElement("canvas"); cv.width = cv.height = Math.round(lado2 * dpr); cv.className = "d9-pieza"; const cx = cv.getContext("2d"); cx.scale(dpr, dpr); cx.translate(t, t);
        const b = bordes(r, k); camino(cx, c, b); cx.save(); cx.clip(); cx.drawImage(src, 0, 0, src.width, src.height, -k * c, -r * c, B, B);
        const sh = cx.createLinearGradient(0, 0, c, c); sh.addColorStop(0, "rgba(255,255,255,.18)"); sh.addColorStop(1, "rgba(0,0,0,.18)"); cx.fillStyle = sh; cx.fill(); cx.restore();
        camino(cx, c, b); cx.lineWidth = 2; cx.strokeStyle = "rgba(60,30,60,.55)"; cx.stroke(); cx.lineWidth = 1; cx.strokeStyle = "rgba(255,255,255,.6)"; cx.stroke();
        cv.style.width = cv.style.height = lado2 + "px";
        const p = { cv, r, k, tx: bx + k * c - t, ty: by + r * c - t, x: 0, y: 0, lista: false };
        piezas.push(p); ov.appendChild(cv);
      }
      /* reparte las piezas alrededor del tablero */
      const esc = movil ? Math.min(.6, ((H - 64 - by - B - 8) / 3 + 26) / lado2) : .74, tam = lado2 * esc;
      piezas.sort(() => Math.random() - .5).forEach((p, i) => {
        let cxp, cyp;
        if (movil) { const top = by + B + 8, bot = H - 64, cw = W / 3, rh = (bot - top) / 3; cxp = cw * (i % 3 + .5) + rnd(-cw * .12, cw * .12); cyp = top + rh * ((i / 3 | 0) + .5) + rnd(-rh * .1, rh * .1); }
        else { const izq = i % 2 === 0, x0 = izq ? 14 : bx + B + 14, x1 = izq ? bx - 14 : W - 14; cxp = rnd(x0 + tam / 2, Math.max(x0 + tam / 2, x1 - tam / 2)); cyp = rnd(110 + tam / 2, H - 40 - tam / 2); }
        p.x = cxp - lado2 / 2; p.y = cyp - lado2 / 2; p.esc = esc; p.rot = rnd(-14, 14);
        p.cv.style.setProperty("--e", esc); p.cv.style.setProperty("--r", p.rot + "deg"); pos(p); p.cv.style.zIndex = z++;
        p.cv.style.animationDelay = (i * 60) + "ms";
      });
      piezas.forEach(arrastre);
    };
    const pos = (p) => { p.cv.style.left = p.x.toFixed(1) + "px"; p.cv.style.top = p.y.toFixed(1) + "px"; };
    function encaja(p) {
      p.lista = true; p.x = p.tx; p.y = p.ty; p.cv.classList.add("lista"); p.cv.classList.remove("toma"); pos(p); p.cv.style.zIndex = 8;
      const idx = puestas++; prog(ov, puestas); di(L[idx % L.length]); quitaPista(ov);
      const x = p.tx + lado2 / 2, y = p.ty + lado2 / 2; S.sys.burst(x, y, 40, ["#ffd98a", "#fff4dd", "#ff8fc7"], 220, 40); onda(ov, x, y, "#ffd98a"); campanita(idx + 1); ruido(0, .06, 2400, 1200, .06, "bandpass");
      if (puestas === N * N) { ayuda.remove(); esperar(ov, () => { tab.classList.add("completo"); piezas.forEach((q) => q.cv.classList.add("funde")); di(fin); final(ov, S, ["🧩", "♥", "✨", "⭐", "💗"]); }, 4200); }
    }
    function arrastre(p) {
      let id = null, ox = 0, oy = 0, sx = 0, sy = 0;
      p.cv.addEventListener("pointerdown", (e) => {
        if (p.lista) return; e.preventDefault(); id = e.pointerId; p.cv.setPointerCapture(id); audio();
        const r = ov.getBoundingClientRect(); sx = e.clientX; sy = e.clientY;
        ox = e.clientX - r.left - (p.x + lado2 / 2); oy = e.clientY - r.top - (p.y + lado2 / 2);
        p.cv.classList.add("toma"); p.cv.style.zIndex = z++; tono(660, 0, .08, "triangle", .03);
      });
      p.cv.addEventListener("pointermove", (e) => {
        if (id !== e.pointerId) return; const r = ov.getBoundingClientRect();
        p.x = clamp(e.clientX - r.left - ox - lado2 / 2, -lado2 / 2, W - lado2 / 2); p.y = clamp(e.clientY - r.top - oy - lado2 / 2, 0, H - lado2 / 2); pos(p);
      });
      const suelta = (e) => {
        if (id !== e.pointerId) return; id = null; p.cv.classList.remove("toma");
        if (Math.hypot(p.x - p.tx, p.y - p.ty) < c * .32) encaja(p);
        else if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) { p.cv.style.setProperty("--e", Math.hypot(p.x + lado2 / 2 - (bx + B / 2), p.y + lado2 / 2 - (by + B / 2)) < B * .55 ? 1 : p.esc); tono(330, 0, .08, "sine", .02); }
      };
      p.cv.addEventListener("pointerup", suelta); p.cv.addEventListener("pointercancel", suelta);
    }
    ayuda.addEventListener("click", () => { const libres = piezas.filter((p) => !p.lista); if (!libres.length) return; const p = pick(libres); p.cv.classList.add("vuela"); p.cv.style.zIndex = z++; whoosh(); setTimeout(() => { p.cv.classList.remove("vuela"); }, 700); encaja(p); });
    di("");
    if (conf.foto) { const im = new Image(); im.onload = () => armar(im); im.onerror = () => armar(null); im.src = conf.foto; } else armar(null);
  };

  /* =====================================================================
     2. 🎁 CAJAS DENTRO DE CAJAS
     ===================================================================== */
  const CAJAS = [["#d6304f", "#ff7a8f", "#ffd36b"], ["#2f6fd1", "#7fb4ff", "#fff4dd"], ["#1f8a5b", "#5fd6a0", "#ffd36b"], ["#c78a1d", "#ffd36b", "#d6304f"], ["#c2407e", "#ff9fd0", "#ffffff"]];

  /* ---- 🏠 sala navideña del cuadro de las cajas: ventana con nieve, árbol con luces, chimenea con medias y brasas, alfombra ---- */
  function salaNavidena() {
    const cols = ["#ff5e7a", "#ffd36b", "#7fe0ff", "#9cf0b8", "#ffb3e0"];
    const gar = [[52, 92, 100, 112, 148, 92], [36, 148, 100, 176, 164, 148], [26, 208, 100, 242, 174, 208], [16, 270, 100, 306, 184, 270]];
    let luces = "", bolas = "";
    gar.forEach((g, gi) => { for (let k = 0; k < 6; k++) { const t = .08 + k * .17, u = 1 - t, x = u * u * g[0] + 2 * u * t * g[2] + t * t * g[4], y = u * u * g[1] + 2 * u * t * g[3] + t * t * g[5] + 4; luces += `<circle class="lz" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${cols[(gi + k) % cols.length]}" style="animation-delay:${((gi * 6 + k) * .37 % 2.2).toFixed(2)}s"/>`; } });
    [[78, 122, "#d6304f"], [124, 130, "#2f6fd1"], [60, 182, "#ffd36b"], [138, 186, "#d6304f"], [100, 200, "#c2407e"], [44, 244, "#2f6fd1"], [96, 252, "#ffd36b"], [152, 246, "#d6304f"], [70, 60, "#ffd36b"]].forEach((b) => { bolas += `<circle cx="${b[0]}" cy="${b[1]}" r="6.2" fill="${b[2]}" stroke="rgba(0,0,0,.25)" stroke-width="1"/><circle cx="${b[0] - 2}" cy="${b[1] - 2.2}" r="1.8" fill="rgba(255,255,255,.75)"/>`; });
    const arbol = '<svg class="sala-arbol" viewBox="0 0 200 340" aria-hidden="true"><defs><linearGradient id="d9v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c3f24"/><stop offset=".55" stop-color="#1f7a45"/><stop offset="1" stop-color="#0e4a2a"/></linearGradient></defs>'
      + '<rect x="91" y="262" width="18" height="34" rx="3" fill="#5a3418"/>'
      + '<path d="M100,170 L194,276 L6,276 Z" fill="url(#d9v)"/><path d="M100,118 L178,214 L22,214 Z" fill="url(#d9v)"/><path d="M100,70 L160,152 L40,152 Z" fill="url(#d9v)"/><path d="M100,26 L142,96 L58,96 Z" fill="url(#d9v)"/>'
      + gar.map((g) => `<path d="M${g[0]},${g[1]} Q${g[2]},${g[3]} ${g[4]},${g[5]}" fill="none" stroke="#ffd36b" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0.1 7" opacity=".9"/>`).join("")
      + bolas + luces
      + '<polygon class="est9" points="100,2 105,15 119,15 108,23 112,37 100,29 88,37 92,23 81,15 95,15" fill="#ffd36b" stroke="#fff4c4" stroke-width="1.2"/>'
      + '<g><rect x="22" y="300" width="46" height="38" rx="3" fill="#d6304f"/><rect x="42" y="300" width="7" height="38" fill="#ffd36b"/><rect x="22" y="316" width="46" height="7" fill="#ffd36b"/><path d="M45,300 C34,288 30,300 45,300 C60,288 56,300 45,300Z" fill="#ffd36b"/></g>'
      + '<g><rect x="78" y="314" width="36" height="24" rx="3" fill="#2f6fd1"/><rect x="92" y="314" width="6" height="24" fill="#fff4dd"/><rect x="78" y="323" width="36" height="5" fill="#fff4dd"/></g>'
      + '<g><rect x="122" y="298" width="52" height="40" rx="3" fill="#1f8a5b"/><rect x="144" y="298" width="8" height="40" fill="#ffd36b"/><rect x="122" y="314" width="52" height="7" fill="#ffd36b"/><path d="M148,298 C136,284 132,298 148,298 C164,284 160,298 148,298Z" fill="#ffd36b"/></g></svg>';
    const media = (c, i) => `<b class="sala-med" style="--i:${i};left:${40 + i * 62}px"><svg viewBox="0 0 40 62" aria-hidden="true"><path d="M9,6 H31 V34 C31,44 38,46 38,54 C38,60 33,62 27,62 H15 C6,62 3,55 8,48 C11,43 9,41 9,34 Z" fill="${c}" stroke="rgba(0,0,0,.25)"/><ellipse cx="14" cy="56" rx="7" ry="4" fill="rgba(255,255,255,.35)"/><rect x="6" y="0" width="28" height="13" rx="5" fill="#fff4dd" stroke="rgba(0,0,0,.15)"/></svg></b>`;
    let brasas = ""; for (let i = 0; i < 9; i++) brasas += `<i class="brasa" style="left:${(70 + rnd(0, 100)).toFixed(0)}px;--dx:${rnd(-34, 34).toFixed(0)}px;--d:${rnd(2.4, 4.4).toFixed(1)}s;animation-delay:${(-rnd(0, 4)).toFixed(1)}s"></i>`;
    return '<i class="sala-pared"></i><i class="sala-zocalo"></i>'
      + '<i class="sala-marco"><b>♥</b></i>'
      + '<i class="sala-cortina"></i><i class="sala-cortina d"></i><i class="ventana"><i class="est"></i><i class="luna"></i><i class="nieve"></i></i><i class="sala-alfeizar"></i>'
      + '<i class="bokeh"></i><i class="bokeh b"></i>'
      + '<i class="piso"></i><i class="sala-alfombra"></i>' + arbol
      + '<i class="sala-brillo"></i>'
      + '<i class="sala-hogar"><i class="sala-pecho"></i><i class="sala-corona"><b>🎀</b></i><i class="sala-cuerpo"></i><i class="sala-arco"><i class="tronco"></i><i class="tronco b"></i><i class="llama"></i><i class="llama b"></i><i class="llama c"></i></i><i class="sala-repisa"></i>'
      + '<i class="sala-vela"><i></i></i><i class="sala-vela d"><i></i></i>' + media("#d6304f", 0) + media("#1f8a5b", 1) + media("#2f6fd1", 2) + brasas + '</i>'
      + '<i class="vin"></i>';
  }

  /* ---- 📖 la historia de las cajas: varios párrafos, uno por toque, antes del mensaje final ---- */
  function contarHistoria(ov, di, lista, S, esc, alFin) {
    const fr = ov.querySelector(".d6-frase"); if (fr) fr.classList.add("larga");
    esc.style.transition = "top .9s cubic-bezier(.3,.7,.3,1)"; esc.style.top = "29%";
    const caja = el("div", "d9-hist"), pts = el("div", "d9-hpts", lista.map(() => "<i></i>").join("")), b = el("button", "d6-btn d9-sigue", "Seguir 💗");
    b.type = "button"; caja.append(pts, b); ov.appendChild(caja);
    let i = 0;
    const mostrar = () => {
      di(lista[i]); [...pts.children].forEach((p, k) => p.classList.toggle("on", k <= i));
      const ult = i === lista.length - 1; b.textContent = ult ? "Mi regalo ♥" : "Seguir 💗"; b.disabled = true; b.classList.remove("lista");
      esperar(ov, () => { b.disabled = false; b.classList.add("lista"); }, clamp(String(lista[i]).split(/\s+/).length * 150, 2400, 7000));
      try { onda(ov, S.W * .5, S.H * .3, "#ff8fc7"); for (let k = 0; k < 3; k++) flota(ov, S.W * .5 + rnd(-50, 50), S.H * .3, pick(["♥", "✨", "💗"]), "#ffc2dc"); campanita(i + 1); } catch (e) {}
    };
    b.addEventListener("click", () => {
      if (b.disabled) return; try { audio(); } catch (e) {}
      i++; if (i < lista.length) { mostrar(); return; }
      caja.classList.add("fuera"); setTimeout(() => caja.remove(), 700); if (fr) fr.classList.remove("larga"); alFin();
    });
    esperar(ov, mostrar, 900);
  }
  FX.cajasSorpresa = function (fx) {
    const L = G(fx, "cajas"), fin = G(fx, "cajasFinal");
    const ov = capa(fx, "d9-cajas", "Cajas sorpresa"); let ok = true; alCerrar(() => { ok = false; });
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov); motas(ov, S, "#ffe9a8");
    toques(ov, S, (i) => (i % 3 ? `<b class="cinta" style="background:${pick(["#ff5e8a", "#ffd36b", "#7fc8ff", "#6fd6a0", "#c3a6ff"])}"></b>` : "🎀"), [18, 30], ["#ffd36b", "#ff5e8a", "#7fc8ff", "#6fd6a0"]);
    ov.appendChild(el("div", "d8-bg d9-bg", salaNavidena()));
    ov.appendChild(el("p", "d6-pista", "Toca la caja para desatarla 🎁"));
    const esc = el("div", "d8-esc d9-escc"); esc.style.top = "47%"; ov.appendChild(esc);
    let n = 0, ocupado = false; const W2 = () => S.W;
    const nueva = () => {
      const col = CAJAS[n % CAJAS.length], s = Math.pow(.84, n);
      const b = el("button", "d9-caja", '<i class="luz"></i><i class="cuerpo"></i><i class="tapa"></i><svg class="lazo" viewBox="0 0 120 70" aria-hidden="true"><g class="izq"><path d="M60,38 C40,8 6,6 10,28 C13,44 40,44 60,38Z" fill="var(--cc)" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><path d="M58,37 C42,20 22,18 22,28" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"/></g><g class="der"><path d="M60,38 C80,8 114,6 110,28 C107,44 80,44 60,38Z" fill="var(--cc)" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><path d="M62,37 C78,20 98,18 98,28" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"/></g><g class="colas"><path d="M56,42 L40,68 L48,66 L52,70 L60,44Z" fill="var(--cc)" stroke="rgba(0,0,0,.2)"/><path d="M64,42 L80,68 L72,66 L68,70 L60,44Z" fill="var(--cc)" stroke="rgba(0,0,0,.2)"/></g><ellipse class="nudo" cx="60" cy="38" rx="9" ry="8" fill="var(--cc)" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/></svg><i class="brillo"></i>'); b.type = "button"; b.setAttribute("aria-label", "Abrir la caja");
      b.style.cssText = `--c1:${col[0]};--c2:${col[1]};--cc:${col[2]};--s:${s.toFixed(3)}`; esc.appendChild(b); requestAnimationFrame(() => b.classList.add("in"));
      b.addEventListener("click", () => {
        if (ocupado || b.classList.contains("abre")) return; ocupado = true; quitaPista(ov); audio(); b.classList.add("abre");
        const [x, y] = centro(ov, b), idx = n++; prog(ov, n); ruido(0, .25, 1600, 600, .08, "bandpass"); whoosh();
        setTimeout(() => { if (!ok) return; S.sys.burst(x, y - 30, 80, [col[1], col[2], "#fff4dd"], 320, 90); serpentinas(ov, x, y - 30, [col[1], col[2], "#fff4dd", "#ffd36b"]); onda(ov, x, y - 20, col[1]); di(L[idx % L.length]); campanita(idx + 1); for (let k = 0; k < 4; k++) flota(ov, x + rnd(-40, 40), y - 30, pick(["♥", "✨", "⭐"]), col[2]); }, 380);
        setTimeout(() => {
          if (!ok) return; b.classList.add("fuera"); setTimeout(() => b.remove(), 600);
          if (idx + 1 < L.length) { nueva(); ocupado = false; }
          else esperar(ov, () => { const c = el("div", "d9-regalo", '<svg viewBox="0 0 200 180" aria-hidden="true"><defs><radialGradient id="d9rg" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffd0e0"/><stop offset=".45" stop-color="#ff4f86"/><stop offset="1" stop-color="#a80f45"/></radialGradient></defs><path d="M100,172 C40,122 0,88 0,52 C0,22 24,2 52,2 C74,2 92,15 100,32 C108,15 126,2 148,2 C176,2 200,22 200,52 C200,88 160,122 100,172Z" fill="url(#d9rg)" stroke="#ffe0ea" stroke-width="3"/><path d="M40,30 C28,34 20,46 22,60" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="8" stroke-linecap="round"/></svg>'); for (let k = 0; k < 10; k++) setTimeout(() => ok && S.sys.rise(W2() * rnd(.35, .65), S.H * .5, pick(["#ffd36b", "#ff8fc7", "#fff4dd"])), k * 60); esc.appendChild(c); S.sys.burst(S.W * .5, S.H * .47, 90, ["#ffd36b", "#ff8fc7", "#fff4dd"], 320, 60); try { campanita(6); } catch (e) {}
            const cierre = () => { di(fin); final(ov, S, ["🎁", "🎀", "♥", "✨", "💖"]); }, H = G(fx, "cajasHistoria");
            if (H && H.length) contarHistoria(ov, di, H, S, esc, cierre); else cierre(); }, 3600);
        }, 1300);
      });
    };
    nueva(); di("");
  };

  /* =====================================================================
     3. 💖 EL CORAZÓN QUE SE UNE CON ORO (kintsugi)
     ===================================================================== */
  const CORA = "M100,172 C40,122 0,88 0,52 C0,22 24,2 52,2 C74,2 92,15 100,32 C108,15 126,2 148,2 C176,2 200,22 200,52 C200,88 160,122 100,172Z";
  FX.corazonOro = function (fx) {
    const L = G(fx, "corazon"), fin = G(fx, "corazonFinal"), N = 6;
    const ov = capa(fx, "d9-corazon", "Un corazón en pedazos"); let ok = true; alCerrar(() => { ok = false; });
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov); motas(ov, S, "#ffc2dc");
    toques(ov, S, () => pick(["💗", "💖", "💕", "♥", "💞"]), [20, 34], ["#ff8fc7", "#ffd98a", "#fff4dd"]);
    ov.appendChild(el("div", "d8-bg d9-bg", '<i class="nebula"></i><i class="est"></i><i class="bokeh"></i><i class="bokeh b"></i><i class="vin"></i>'));
    ov.appendChild(el("p", "d6-pista", "Toca cada pedacito para devolverlo a su lugar 💖"));
    const W = S.W, H = S.H, k = Math.min(W * .62, H * .4, 340) / 200, ox = W / 2 - 100 * k, oy = H * .42 - 87 * k;
    /* puntos del borde y grietas en zigzag desde el centro */
    const C = [100, 82], P = [[100, 0], [200, 34], [200, 128], [100, 180], [0, 128], [0, 34]], ESQ = [[[200, 0]], [], [[200, 180]], [[0, 180]], [], [[0, 0]]];
    const mids = P.map((p, i) => [(C[0] + p[0]) / 2 + (i % 2 ? 9 : -9), (C[1] + p[1]) / 2 + (i % 2 ? -6 : 6)]);
    const pt = (q) => q[0].toFixed(1) + "," + q[1].toFixed(1);
    let svg = `<svg class="d9-cora" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><clipPath id="d9cc"><path d="${CORA}"/></clipPath>
      <radialGradient id="d9cg" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffb3cc"/><stop offset=".5" stop-color="#ff4f86"/><stop offset="1" stop-color="#b3124a"/></radialGradient>
      <linearGradient id="d9cv" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".08"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#5a0020" stop-opacity=".25"/></linearGradient>
      <linearGradient id="d9oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#ffcf4d"/><stop offset="1" stop-color="#c98a12"/></linearGradient></defs>
      <g transform="translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${k.toFixed(4)})"><path d="${CORA}" class="hueco"/>`;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, poly = [C, mids[i], P[i], ...ESQ[i], P[j], mids[j]];
      svg += `<g class="ped" data-i="${i}"><g class="flo"><g clip-path="url(#d9cc)"><polygon points="${poly.map(pt).join(" ")}" fill="url(#d9cg)" stroke="#ffd6e4" stroke-width="1.2"/><polygon points="${poly.map(pt).join(" ")}" fill="url(#d9cv)"/></g></g></g>`;
    }
    /* grietas de oro encima de los pedazos (kintsugi), recortadas a la forma del corazón */
    svg += '<g class="oro" clip-path="url(#d9cc)">'; for (let i = 0; i < N; i++) svg += `<path d="M${pt(C)} L${pt(mids[i])} L${pt(P[i])}" pathLength="1"/>`; svg += "</g>";
    svg += `<path d="${CORA}" class="borde"/></g></svg>`;
    const caja = el("div", "d9-corawrap", svg); ov.appendChild(caja);
    const peds = [...caja.querySelectorAll(".ped")];
    peds.forEach((g, i) => {
      /* cada pedacito empieza lejos, flotando en un punto distinto alrededor del corazón (siempre dentro de la pantalla) */
      const j = (i + 1) % N, poly = [C, mids[i], P[i], ...ESQ[i], P[j], mids[j]], gx = poly.reduce((a, q) => a + q[0], 0) / poly.length, gy = poly.reduce((a, q) => a + q[1], 0) / poly.length;
      const a = (i / N) * TAU - Math.PI / 2 + rnd(-.25, .25), m = 60 * k + 20;
      const tx = clamp(W / 2 + Math.cos(a) * W * .36, m, W - m), ty = clamp(H * .44 + Math.sin(a) * H * .3, 120 + m * .6, H * .8 - m * .4);
      const dx = (tx - (ox + gx * k)) / k, dy = (ty - (oy + gy * k)) / k, rot = rnd(-50, 50);
      g.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${rot.toFixed(0)}deg)`;
      g.querySelector(".flo").style.animationDelay = (-i * .7).toFixed(1) + "s";
    });
    /* chispas de oro que corren por las grietas cuando el corazón se completa */
    const orito = () => { const a = ov.getBoundingClientRect(); caja.querySelectorAll(".oro path").forEach((pa, j) => { const len = pa.getTotalLength(), M = pa.getScreenCTM(); if (!M) return; let t = 0; const iv = setInterval(() => { if (!ok || t > 1) return clearInterval(iv); const q = pa.getPointAtLength(len * t), x = M.a * q.x + M.c * q.y + M.e - a.left, y = M.b * q.x + M.d * q.y + M.f - a.top; S.sys.burst(x, y, 5, ["#ffd36b", "#fff2b0"], 50, 0); t += .04; }, 40 + j * 4); }); };
    let n = 0;
    peds.forEach((g) => g.addEventListener("click", () => {
      if (g.classList.contains("en")) return; quitaPista(ov); audio(); g.classList.add("en"); g.style.transform = "translate(0px,0px) rotate(0deg)";
      const idx = n++; prog(ov, n); caja.style.setProperty("--p", (n / N).toFixed(2)); whoosh();
      const estela = setInterval(() => { if (!ok) return clearInterval(estela); const [x, y] = centro(ov, g); S.sys.burst(x, y, 4, ["#ffd0e0", "#ff8fc7", "#fff4dd"], 40, 10); }, 45); setTimeout(() => clearInterval(estela), 950);
      setTimeout(() => { if (!ok) return; const [x, y] = centro(ov, g); S.sys.burst(x, y, 40, ["#ffd98a", "#ff8fc7", "#fff4dd"], 200, 40); onda(ov, x, y, "#ff8fc7"); di(L[idx % L.length]); campanita(idx + 1); tono(523 + idx * 60, 0, .3, "sine", .04); }, 850);
      if (n === N) esperar(ov, () => { caja.classList.add("completo"); di(fin); orito(); const [x, y] = [W / 2, oy + 87 * k]; S.sys.burst(x, y, 140, ["#ffd36b", "#fff2b0", "#ff8fc7"], 380, 40); final(ov, S, ["💖", "✨", "💛", "♥", "🌟"]); }, 4600);
    }));
    di("");
  };

  /* =====================================================================
     4. 🔍 LAS PIEZAS ESCONDIDAS
     ===================================================================== */
  const COSAS = [["🎄", 8, 30, 120], ["🛋️", 50, 62, 130], ["🪴", 88, 56, 70], ["📚", 74, 34, 52], ["🧸", 28, 68, 64], ["🎁", 16, 76, 54], ["🎁", 64, 78, 46], ["🕯️", 82, 22, 40], ["🖼️", 40, 22, 60], ["🧦", 58, 28, 40], ["☕", 92, 78, 38], ["🧶", 36, 82, 40], ["🔔", 22, 18, 36], ["🍪", 76, 84, 34]];
  const ESCONDITES = [[12, 46], [57, 56], [84, 44], [32, 76], [70, 22], [44, 30], [90, 70], [20, 84]];
  FX.piezasEscondidas = function (fx) {
    const L = G(fx, "escondidas"), fin = G(fx, "escondidasFinal"), N = 5;
    const ov = capa(fx, "d9-busca", "Las piezas escondidas"); let ok = true; alCerrar(() => { ok = false; });
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov); motas(ov, S, "#ffe2b0");
    toques(ov, S, () => pick(["✨", "⭐", "🌟", "💫"]), [18, 30], ["#ffd36b", "#fff4dd"]);
    ov.appendChild(el("div", "d8-bg d9-bg", '<i class="pared"></i><i class="ventana"><i class="luna"></i><i class="nieve"></i></i><i class="guir"></i><i class="alfombra"></i><i class="piso"></i><i class="vin"></i>'));
    const cuarto = el("div", "d9-cuarto"); ov.appendChild(cuarto);
    COSAS.forEach((c, i) => { const e = el("b", "d9-cosa", c[0]); e.style.cssText = `left:${c[1]}%;top:${c[2]}%;font-size:min(${c[3]}px, ${(c[3] / 4.2).toFixed(1)}vw)`; e.style.animationDelay = (-i * .4) + "s"; cuarto.appendChild(e);
      e.addEventListener("click", () => { e.classList.remove("mueve"); void e.offsetWidth; e.classList.add("mueve"); tono(rnd(300, 500), 0, .12, "sine", .03); }); });
    const bandeja = el("div", "d9-bandeja", [...Array(N)].map(() => "<i></i>").join("")); ov.appendChild(bandeja);
    ov.appendChild(el("p", "d6-pista", "Hay 5 piezas doradas escondidas: búscalas 🔍"));
    const lup = el("i", "d9-lupa"); ov.appendChild(lup);
    ov.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; const r = ov.getBoundingClientRect(); lup.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; lup.classList.add("on"); });
    const sitios = ESCONDITES.slice().sort(() => Math.random() - .5).slice(0, N); let n = 0, quieto = 0;
    const ps = sitios.map((s, i) => {
      const b = el("button", "d9-esc-p", PIEZA("#c98a12", "#fff2b0")); b.type = "button"; b.setAttribute("aria-label", "Pieza dorada escondida");
      b.style.cssText = `left:${s[0]}%;top:${s[1]}%;--r:${rnd(-40, 40).toFixed(0)}deg;animation-delay:${(i * 1.3).toFixed(1)}s`; cuarto.appendChild(b);
      b.addEventListener("click", () => {
        if (b.classList.contains("hallada")) return; b.classList.add("hallada"); quitaPista(ov); audio(); quieto = 0;
        const idx = n++, [x, y] = centro(ov, b), hueco = bandeja.children[idx], [tx, ty] = centro(ov, hueco);
        S.sys.burst(x, y, 50, ["#ffd36b", "#fff2b0", "#fff4dd"], 240, 40); onda(ov, x, y, "#ffd36b"); campanita(idx + 1); di(L[idx % L.length]);
        b.style.setProperty("--tx", (tx - x).toFixed(0) + "px"); b.style.setProperty("--ty", (ty - y).toFixed(0) + "px");
        setTimeout(() => { if (!ok) return; hueco.classList.add("llena"); hueco.innerHTML = PIEZA("#c98a12", "#fff2b0"); b.remove(); tono(1320, 0, .2, "sine", .03); }, 900);
        if (n === N) esperar(ov, () => { bandeja.classList.add("completa"); di(fin); final(ov, S, ["🧩", "✨", "♥", "⭐", "💛"]); }, 4600);
      });
      return b;
    });
    /* si pasa un rato sin encontrar nada, una pieza brilla un poco más como pista */
    const iv = setInterval(() => { if (!ok || n >= N) return; quieto += 1; if (quieto >= 9) { quieto = 0; const p = ps.find((q) => !q.classList.contains("hallada")); if (p) { p.classList.remove("pista"); void p.offsetWidth; p.classList.add("pista"); } } }, 1000);
    alCerrar(() => clearInterval(iv)); proximidad(ov, ps, lup); di("");
  };

  /* =====================================================================
     5. 🧶 EL HILO ROJO DEL DESTINO
     ===================================================================== */
  FX.hiloRojo = function (fx) {
    const L = G(fx, "hilo"), fin = G(fx, "hiloFinal"), conf = (fx && fx.hiloIniciales) || ["C", "V"];
    const ov = capa(fx, "d9-hilo", "El hilo rojo del destino"); let ok = true; alCerrar(() => { ok = false; });
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov); motas(ov, S, "#ffcf9a");
    toques(ov, S, (i) => (i % 3 ? "❤️" : "🏮"), [16, 28], ["#ff4060", "#ffb86b", "#fff4dd"]);
    let bg = '<i class="est"></i><b class="luna">🌙</b><i class="monte"></i><i class="monte b"></i><i class="agua"></i>';
    for (let i = 0; i < 12; i++) bg += `<i class="farol" style="left:${rnd(2, 96).toFixed(0)}%;--t:${rnd(14, 24).toFixed(1)}s;--d:${(-rnd(0, 24)).toFixed(1)}s;--s:${rnd(.5, 1.1).toFixed(2)}"></i>`;
    ov.appendChild(el("div", "d8-bg d9-bg", bg + '<i class="vin"></i>'));
    ov.appendChild(el("p", "d6-pista", "Toca las estrellas en orden: el hilo rojo nos une 🧶"));
    const W = S.W, H = S.H, s = Math.min(W * .4, H * .28, 230) / 17, cx0 = W / 2, cy0 = H * .43;
    const hp = (t) => [cx0 + 16 * Math.pow(Math.sin(t), 3) * s, cy0 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s];
    const T = [Math.PI, 1.28 * Math.PI, 1.62 * Math.PI, 2 * Math.PI, 2.38 * Math.PI, 2.72 * Math.PI, 3 * Math.PI];
    const A = [Math.max(30, cx0 - 17 * s * 1.25), cy0 + 15 * s], Bp = [Math.min(W - 30, cx0 + 17 * s * 1.25), cy0 + 15 * s], tip = hp(Math.PI);
    const tramo = (t0, t1, desde, hasta) => { let d = ""; if (desde) d += `M${desde[0].toFixed(1)},${desde[1].toFixed(1)} Q${((desde[0] + tip[0]) / 2).toFixed(1)},${(tip[1] + 40).toFixed(1)} ${tip[0].toFixed(1)},${tip[1].toFixed(1)}`; const n = 34; for (let i = 0; i <= n; i++) { const q = hp(t0 + (t1 - t0) * i / n); d += (d && i ? " L" : desde ? " L" : "M") + q[0].toFixed(1) + "," + q[1].toFixed(1); } if (hasta) d += ` Q${((hasta[0] + tip[0]) / 2).toFixed(1)},${(tip[1] + 40).toFixed(1)} ${hasta[0].toFixed(1)},${hasta[1].toFixed(1)}`; return d; };
    const segs = [tramo(T[0], T[1], A), tramo(T[1], T[2]), tramo(T[2], T[3]), tramo(T[3], T[4]), tramo(T[4], T[5]), tramo(T[5], T[6], null, Bp)];
    const svg = el("div", "d9-hilosvg", `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path class="guia" d="${tramo(T[0], T[6], A, Bp)}"/><path class="luzhilo" pathLength="1" d="${tramo(T[0], T[6], A, Bp)}"/>${segs.map((d) => `<path class="hilo" pathLength="1" d="${d}"/>`).join("")}</svg>`);
    ov.appendChild(svg);
    const hilos = [...svg.querySelectorAll(".hilo")];
    const punta = (q, txt, cls) => { const e = el("b", "d9-punta " + cls, txt); e.style.left = q[0] + "px"; e.style.top = q[1] + "px"; ov.appendChild(e); return e; };
    punta(A, conf[0] || "C", "a"); const pb = punta(Bp, conf[1] || "V", "b");
    const punto = el("i", "d9-chispa"); ov.appendChild(punto);
    const chispa = (pa) => { const len = pa.getTotalLength(), t0 = performance.now(); punto.classList.add("on");
      const paso = (ahora) => { if (!ok) return; const u = Math.min(1, (ahora - t0) / 1000), e = 1 - Math.pow(1 - u, 2), q = pa.getPointAtLength(len * e); punto.style.transform = `translate(${q.x}px,${q.y}px)`; S.sys.burst(q.x, q.y, 3, ["#ff4060", "#ffd98a", "#fff4dd"], 40, 10); if (u < 1) requestAnimationFrame(paso); else punto.classList.remove("on"); };
      requestAnimationFrame(paso); ruido(0, .9, 3000, 1500, .025, "bandpass"); };
    let n = 0;
    const est = [1, 2, 3, 4, 5].map((j, i) => {
      const q = hp(T[j]), b = el("button", "d9-estrella", "⭐"); b.type = "button"; b.setAttribute("aria-label", "Estrella " + (i + 1));
      b.style.left = q[0] + "px"; b.style.top = q[1] + "px"; ov.appendChild(b);
      b.addEventListener("click", () => {
        if (b.classList.contains("hecha")) return;
        if (i !== n) { const sig = est[n]; sig.classList.remove("sacude"); void sig.offsetWidth; sig.classList.add("sacude"); tono(260, 0, .15, "sine", .03); return; }
        quitaPista(ov); audio(); b.classList.add("hecha"); hilos[i].classList.add("on"); chispa(hilos[i]); n++; prog(ov, n); marcaSig();
        setTimeout(() => { if (!ok) return; S.sys.burst(q[0], q[1], 40, ["#ff4060", "#ffd98a", "#fff4dd"], 200, 40); onda(ov, q[0], q[1], "#ff4060"); di(L[i % L.length]); campanita(i + 1); }, 650);
        if (n === 5) setTimeout(() => { if (!ok) return; hilos[5].classList.add("on"); chispa(hilos[5]); }, 1400), esperar(ov, () => { svg.classList.add("completo"); pb.classList.add("brilla"); ov.querySelector(".d9-punta.a").classList.add("brilla"); di(fin); final(ov, S, ["❤️", "🏮", "✨", "♥", "💗"]); for (let k = 0; k < 6; k++) setTimeout(() => ok && flota(ov, cx0 + rnd(-60, 60), cy0, "♥", "#ff4060"), k * 200); }, 5200);
      });
      return b;
    });
    const marcaSig = () => est.forEach((b, i) => b.classList.toggle("sig", i === n));
    marcaSig(); di("");
  };

  /* =====================================================================
     6. 🤹 POMNI (invitada)
     ===================================================================== */
  let pom = null, pi = 0;
  FX.pomni = function (fx, guestBtn) {
    const L = G(fx, "pomni");
    if (guestBtn) { guestBtn.classList.remove("guest-greet"); void guestBtn.offsetWidth; guestBtn.classList.add("guest-greet"); }
    if (!pom) {
      const img = guestBtn && guestBtn.querySelector("img"), src = img ? img.getAttribute("src") : "media/personajes/cameos/pomni.svg";
      pom = el("div", "d6-zoo d9-pomni", '<button type="button" class="d6-zoo-x" aria-label="Cerrar a Pomni">✕</button><div class="d6-zoo-av"><img alt="Pomni" src="' + src + '"></div><div class="d6-zoo-t"><b>Pomni</b><p aria-live="polite"></p><small>toca a Pomni para oír otra frase</small></div>');
      pom.querySelector("img").onerror = function () { this.replaceWith(document.createTextNode("🤹")); };
      pom.querySelector(".d6-zoo-x").addEventListener("click", () => { pom.classList.remove("in"); const z = pom; pom = null; if (window.speechSynthesis) window.speechSynthesis.cancel(); setTimeout(() => z.remove(), 600); });
      document.body.appendChild(pom); requestAnimationFrame(() => pom && pom.classList.add("in")); pi = 0;
    }
    const txt = L[pi++ % L.length]; pom.querySelector("p").textContent = txt; marca(pom, txt); audio();
    [1568, 1760, 2093].forEach((f, i) => tono(f, i * .07, .18, "triangle", .03)); /* cascabeles del gorro */
    const r = pom.getBoundingClientRect();
    for (let i = 0; i < 6; i++) { const s = el("i", "d6-zoo-chispa", pick(["🧩", "✨", "🔔", "💗", "⭐"])); s.style.left = r.left + 40 + rnd(0, 60) + "px"; s.style.top = r.top + 10 + "px"; s.style.setProperty("--dx", rnd(-50, 70) + "px"); document.body.appendChild(s); setTimeout(() => s.remove(), 1500); }
    if (!U.silencio() && !/\[PERSONAL/.test(txt) && "speechSynthesis" in window) { try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = "es-PE"; u.pitch = 1.3; u.rate = 1.04; window.speechSynthesis.speak(u); } catch (e) {} }
  };

  /* =====================================================================
     7. ESCENA EN REPOSO: el cuadrito central brilla (sin tocar app.js)
     ===================================================================== */
  function decorar(core) {
    if (core.hasAttribute("data-d9")) return; core.setAttribute("data-d9", "1");
    const icono = (core.textContent || "").trim() || "🧩"; core.textContent = "";
    core.append(el("span", "d6-rayos"), el("span", "d6-aro"), el("span", "d6-brillo"), el("span", "d6-emoji", icono));
    [[-14, 6, 15, 0], [96, 0, 12, .7], [102, 52, 16, 1.4], [-18, 60, 11, 2], [88, 96, 14, .3], [8, 104, 12, 1.1], [48, -22, 13, 1.8]].forEach((c, i) => {
      const s = el("span", "d6-chispa", i % 3 === 0 ? "✦" : i % 3 === 1 ? "♥" : "★"); s.style.setProperty("--x", c[0] + "%"); s.style.setProperty("--y", c[1] + "%"); s.style.setProperty("--s", c[2] + "px"); s.style.setProperty("--r", c[3] + "s"); s.style.setProperty("--d", 2 + (i % 3) * .5 + "s"); core.appendChild(s);
    });
    core.appendChild(el("span", "d6-play", "▶"));
  }
  let pend = false;
  const buscar = () => { pend = false; document.querySelectorAll(".scene-day-9 .diorama-core:not([data-d9])").forEach(decorar); };
  const vigilar = () => { if (!pend) { pend = true; requestAnimationFrame(buscar); } };
  if (window.MutationObserver) new MutationObserver(vigilar).observe(document.body, { childList: true, subtree: true });
  vigilar();

  /* =====================================================================
     8. PUZZLE DE NÚMEROS (la ventana del día 9): fichas bonitas con la foto, botón «Armar solito»,
        fondo animado y celebración. app.js lo llama con: FX.puzzleNumeros(contenedor, parrafoEstado, {foto})
     ===================================================================== */
  FX.puzzleNumeros = function (host, status, opts) {
    opts = opts || {};
    const META = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
    const fila = (i) => (i / 3) | 0, col = (i) => i % 3;
    let t = META.slice(), movs = 0, auto = false, cancelar = false, listo = false, ocupado = false, token = 0;
    const ESTADO0 = status.textContent;
    /* los sonidos y chispas NUNCA deben impedir que la ficha se mueva: si fallan, se ignoran */
    const seguro = (fn) => { try { return fn(); } catch (e) { return undefined; } };

    /* ---- estructura ---- */
    const raiz = el("div", "d9n"); raiz.style.setProperty("--foto", opts.foto ? 'url("' + opts.foto + '")' : "none");
    raiz.appendChild(el("div", "d9n-fondo"));
    for (let i = 0; i < 22; i++) { const s = el("i", "d9n-est"); s.style.cssText = "left:" + rnd(2, 98) + "%;top:" + rnd(2, 98) + "%;--s:" + rnd(2, 4.5) + "px;--r:" + rnd(0, 4) + "s;--d:" + rnd(2.2, 4.6) + "s"; raiz.appendChild(s); }
    ["♥", "✦", "🧩", "🌸", "♥", "✧", "🧩", "♥", "✦", "🌸"].forEach((c, i) => { const s = el("i", "d9n-flota", c); s.style.cssText = "left:" + (4 + i * 10 + rnd(-3, 3)) + "%;--s:" + rnd(12, 24) + "px;--d:" + rnd(9, 16) + "s;--r:" + (-rnd(0, 14)) + "s;--x:" + rnd(-30, 30) + "px"; raiz.appendChild(s); });
    status.classList.add("d9n-estado"); raiz.appendChild(status);
    const zona = el("div", "d9n-fila"), tab = el("div", "d9n-tablero"), huecos = el("div", "d9n-huecos");
    for (let i = 0; i < 9; i++) huecos.appendChild(el("span", "d9n-hueco", i === 8 ? "♥" : ""));
    tab.appendChild(huecos);
    const fichas = [null];
    const hacer = (v, esBoton) => {
      const f = el(esBoton ? "button" : "div", "d9n-ficha" + (esBoton ? "" : " d9n-nueve"), '<span class="d9n-num">' + v + "</span>");
      if (esBoton) { f.type = "button"; f.setAttribute("aria-label", "Ficha " + v); f.classList.add("entra"); }
      f.style.setProperty("--hc", col(v - 1)); f.style.setProperty("--hr", fila(v - 1)); f.style.setProperty("--h", v - 1);
      f.style.setProperty("--c", col(v - 1)); f.style.setProperty("--r", fila(v - 1));
      return f;
    };
    for (let v = 1; v <= 8; v++) { const f = hacer(v, true); f.addEventListener("click", (e) => { if (e.detail === 0) tocar(v); }); fichas[v] = f; tab.appendChild(f); }
    /* el toque se calcula por POSICIÓN en el tablero (no depende de qué elemento reciba el clic) y responde al instante, con mouse, dedo o lápiz */
    tab.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const r = tab.getBoundingClientRect(), T = fichas[1].offsetWidth, g = parseFloat(getComputedStyle(tab).getPropertyValue("--g")) || 4, paso = T + g;
      const x = e.clientX - r.left - tab.clientLeft - 10, y = e.clientY - r.top - tab.clientTop - 10;
      const c = Math.floor(x / paso), fl = Math.floor(y / paso); if (c < 0 || c > 2 || fl < 0 || fl > 2) return;
      const v = t[fl * 3 + c]; if (v) tocar(v);
    });
    const nueve = hacer(9, false); nueve.querySelector(".d9n-num").textContent = "♥"; tab.appendChild(nueve);
    const pista = el("div", "d9n-pista"); tab.appendChild(pista);
    const lado = el("div", "d9n-lado");
    const bSolito = el("button", "d9n-btn d9n-solito", "✨ Armar solito"), bMezcla = el("button", "d9n-btn", "🔀 Mezclar"), bPista = el("button", "d9n-btn", "👁 Ver la foto");
    [bSolito, bMezcla, bPista].forEach((b) => (b.type = "button"));
    const cuenta = el("p", "d9n-cuenta", "Movimientos: <b>0</b>"), ayuda = el("p", "d9n-ayuda", "¿Se complicó? Yo lo armo por ti. 💗");
    lado.append(bSolito, bMezcla, bPista, cuenta, ayuda);
    zona.append(tab, lado); raiz.appendChild(zona); host.appendChild(raiz);
    raiz.addEventListener("pointerdown", () => seguro(() => audio()));
    if (opts.foto) { const im = new Image(); im.onload = () => raiz.classList.add("con-foto"); im.src = opts.foto; }

    /* ---- lógica ---- */
    const resuelto = () => t.every((v, k) => v === META[k]);
    function mover(i) {
      const z = t.indexOf(0); if (i === z || (fila(i) !== fila(z) && col(i) !== col(z))) return false;
      const paso = fila(i) === fila(z) ? (i > z ? 1 : -1) : (i > z ? 3 : -3);
      for (let n = z; n !== i; n += paso) t[n] = t[n + paso];
      t[i] = 0; return true;
    }
    function pos() {
      const z = t.indexOf(0);
      for (let v = 1; v <= 8; v++) {
        const i = t.indexOf(v), f = fichas[v];
        f.style.setProperty("--c", col(i)); f.style.setProperty("--r", fila(i));
        f.classList.toggle("mov", !listo && !ocupado && (fila(i) === fila(z) ? Math.abs(i - z) === 1 : col(i) === col(z) && Math.abs(i - z) === 3));
      }
      cuenta.querySelector("b").textContent = movs;
    }
    function destello(i, n) {
      const w = fichas[1].offsetWidth, g = parseFloat(getComputedStyle(tab).getPropertyValue("--g")) || 4;
      const x = 10 + col(i) * (w + g) + w / 2, y = 10 + fila(i) * (w + g) + w / 2;
      for (let k = 0; k < (n || 5); k++) { const s = el("i", "d9n-chispa", pick(["✦", "✧", "♥", "·"])); s.style.cssText = "left:" + x + "px;top:" + y + "px;--dx:" + rnd(-34, 34) + "px;--dy:" + rnd(-38, 22) + "px;color:" + pick(COLS); tab.appendChild(s); setTimeout(() => s.remove(), 900); }
    }
    const clic = () => seguro(() => { tono(rnd(620, 760), 0, .12, "triangle", .035, 420); tono(1320, .03, .1, "sine", .012); });
    function tocar(v) {
      if (ocupado || listo) return;
      const i = t.indexOf(v); if (!mover(i)) { fichas[v].classList.remove("no"); void fichas[v].offsetWidth; fichas[v].classList.add("no"); seguro(() => tono(180, 0, .12, "sine", .03)); return; }
      movs++; pos();
      clic(); seguro(() => destello(t.indexOf(v), 4)); seguro(() => revisar(false));
    }
    function revisar(solito) {
      if (!resuelto() || listo) return false;
      listo = true; tab.classList.add("listo"); raiz.classList.add("listo"); pos();
      status.textContent = solito ? "¡Se armó solito y quedó precioso! ⭐" : "¡Rompecabezas completado! ⭐ Eres lo máximo, mi querida Valery.";
      seguro(() => arpegio()); setTimeout(() => seguro(() => campanita(7)), 560); setTimeout(() => seguro(() => campanita(4)), 760);
      const emo = ["💗", "✨", "⭐", "🌸", "💖", "🧩", "🎉"];
      for (let k = 0; k < 34; k++) { const c = el("i", "d9n-conf", pick(emo)); c.style.cssText = "--dx:" + rnd(-170, 170) + "px;--dy:" + rnd(-210, -40) + "px;--rot:" + rnd(-260, 260) + "deg;--s:" + rnd(14, 30) + "px;animation-delay:" + rnd(0, .5) + "s"; raiz.appendChild(c); setTimeout(() => c.remove(), 2600); }
      return true;
    }
    function aleatorio(prev) {
      const z = t.indexOf(0), v = [z - 3, z + 3, z - 1, z + 1].filter((n) => n >= 0 && n < 9 && !(Math.abs(n - z) === 1 && fila(n) !== fila(z)) && n !== prev);
      const n = pick(v); mover(n); return z;
    }
    function mezclaSilenciosa(pasos) { let p = -1; for (let i = 0; i < pasos; i++) p = aleatorio(p); while (resuelto()) p = aleatorio(p); }
    async function mezclar() {
      if (auto || ocupado) return;
      ocupado = true; ++token; raiz.classList.add("mezclando");
      if (listo) { listo = false; tab.classList.remove("listo"); raiz.classList.remove("listo"); await dormir(380); }
      status.textContent = "Mezclando las piezas… 🌀"; movs = 0;
      let p = -1; for (let i = 0; i < 26; i++) { if (!raiz.isConnected) return; p = aleatorio(p); pos(); seguro(() => tono(380 + (i % 6) * 60, 0, .08, "triangle", .02)); await dormir(95); }
      while (resuelto()) { p = aleatorio(p); } pos();
      ocupado = false; raiz.classList.remove("mezclando"); status.textContent = ESTADO0; pos();
    }
    /* Resuelve el tablero con IDA* (distancia Manhattan): siempre encuentra el camino más corto, máx. 31 pasos. */
    function resolver(ini) {
      const man = (a) => { let s = 0; for (let i = 0; i < 9; i++) { const v = a[i]; if (v) { const h = v - 1; s += Math.abs(fila(i) - fila(h)) + Math.abs(col(i) - col(h)); } } return s; };
      const cam = [], dirs = [-3, 3, -1, 1];
      const bus = (a, z, g, lim, prev) => {
        const h = man(a), f = g + h; if (f > lim) return f; if (h === 0) return -1;
        let min = Infinity;
        for (const d of dirs) {
          const n = z + d; if (n < 0 || n > 8 || n === prev || (d === 1 && col(z) === 2) || (d === -1 && col(z) === 0)) continue;
          a[z] = a[n]; a[n] = 0; cam.push(n);
          const r = bus(a, n, g + 1, lim, z); if (r === -1) return -1;
          cam.pop(); a[n] = a[z]; a[z] = 0; if (r < min) min = r;
        }
        return min;
      };
      let lim = man(ini); const a = ini.slice();
      for (let k = 0; k < 40; k++) { const r = bus(a, a.indexOf(0), 0, lim, -1); if (r === -1) return cam; if (r === Infinity) return null; lim = r; }
      return null;
    }
    async function solito() {
      if (auto) { cancelar = true; return; }
      if (listo || ocupado) return;
      const camino = resolver(t); if (!camino) return;
      auto = true; ocupado = true; cancelar = false; raiz.classList.add("auto"); bSolito.innerHTML = "⏹ Detener"; pos();
      status.textContent = "Mira cómo se arma solito… ✨"; const mi = ++token;
      seguro(() => whoosh());
      for (const idx of camino) {
        if (cancelar || mi !== token || !raiz.isConnected) break;
        const z0 = t.indexOf(0); mover(idx); movs++; pos(); clic(); seguro(() => destello(z0, 3)); await dormir(430);
      }
      auto = false; ocupado = false; raiz.classList.remove("auto"); bSolito.innerHTML = "✨ Armar solito";
      if (!raiz.isConnected) return;
      if (!revisar(true)) status.textContent = "Lo dejé a medias, ¡termínalo tú! 💪";
      pos();
    }
    let pi = 0;
    bSolito.addEventListener("click", solito); bMezcla.addEventListener("click", mezclar);
    bPista.addEventListener("click", () => { tab.classList.add("ver"); clearTimeout(pi); pi = setTimeout(() => tab.classList.remove("ver"), 2600); });
    mezclaSilenciosa(70); movs = 0; pos();
  };

  /* =====================================================================
     9. ✨ AMBIENTE (entrega 42): más capas de fondo, partículas, contador de progreso, estela de brillitos,
        luz que se abre al entrar y efectos extra en las 5 animaciones del día 9
     ===================================================================== */
  const motas9 = (n) => [...Array(n)].map(() => `<i class="mota" style="left:${rnd(2, 98).toFixed(0)}%;top:${rnd(10, 95).toFixed(0)}%;--s:${rnd(2, 5).toFixed(1)}px;--d:${rnd(7, 14).toFixed(1)}s;--r:${(-rnd(0, 14)).toFixed(1)}s;--x:${rnd(-30, 30).toFixed(0)}px"></i>`).join("");
  const luci9 = (n) => [...Array(n)].map(() => `<i class="luci" style="left:${rnd(3, 97).toFixed(0)}%;top:${rnd(35, 90).toFixed(0)}%;--s:${rnd(3, 6).toFixed(1)}px;--d:${rnd(6, 12).toFixed(1)}s;--r:${(-rnd(0, 12)).toFixed(1)}s;--x:${rnd(-70, 70).toFixed(0)}px;--y:${rnd(-60, 60).toFixed(0)}px"></i>`).join("");
  const cada = (ov, ms, fn) => { const iv = setInterval(() => { if (!document.hidden && ov.isConnected) fn(); }, ms); alCerrar(() => clearInterval(iv)); };
  const poner = (ov, h, cls, css, ms) => { const e = el("i", cls, h); e.style.cssText = css; ov.appendChild(e); setTimeout(() => e.remove(), ms); };
  const fugaz = (ov) => cada(ov, 3200, () => { if (Math.random() < .35) return; const r = ov.getBoundingClientRect(); poner(ov, "", "d9x-fugaz", `left:${rnd(r.width * .2, r.width * .9).toFixed(0)}px;top:${rnd(0, r.height * .3).toFixed(0)}px;--len:${rnd(140, 240).toFixed(0)}px`, 1400); });
  const AMB = {
    puzzle: { cols: ["#ffd98a", "#fff4dd", "#ff8fc7"], prog: [9, "🧩"], html: () => '<i class="rayos"></i><i class="rayos r2"></i>' + motas9(18) },
    cajas: { cols: ["#ffd36b", "#ff8fa6", "#fff4dd"], prog: [5, "🎁"], html: () => '<i class="foco"></i><i class="girnalda"></i>' + motas9(10),
      timer: (ov) => cada(ov, 650, () => { if (ov.querySelectorAll(".d9x-cf").length < 18) poner(ov, "", "d9x-cf", `left:${rnd(0, 98).toFixed(0)}%;background:${pick(["#ff5e8a", "#ffd36b", "#7fc8ff", "#6fd6a0", "#c3a6ff"])};--t:${rnd(6, 10).toFixed(1)}s;--x:${rnd(-70, 70).toFixed(0)}px`, 10500); }) },
    corazon: { cols: ["#ff8fc7", "#ffd98a", "#fff4dd"], prog: [6, "💗"], html: () => '<i class="aurora"></i><i class="aurora b"></i><i class="anillo"></i><i class="anillo b"></i>' + motas9(14),
      timer: (ov) => { fugaz(ov); cada(ov, 1100, () => { if (ov.querySelectorAll(".d9x-petalo").length < 14) poner(ov, pick(["🌸", "💗", "✿", "♥"]), "d9x-petalo", `left:${rnd(0, 98).toFixed(0)}%;font-size:${rnd(12, 22).toFixed(0)}px;--t:${rnd(7, 12).toFixed(1)}s;--x:${rnd(-80, 80).toFixed(0)}px`, 12500); }); } },
    busca: { cols: ["#ffd36b", "#fff4dd", "#ffe2b0"], html: () => '<i class="haz"></i><i class="calor"></i>' + motas9(22) },
    hilo: { cols: ["#ff6b85", "#ffd98a", "#fff4dd"], prog: [5, "⭐"], html: () => '<i class="aurora"></i>' + luci9(16), timer: fugaz }
  };
  function ambiente(ov, clase) {
    const tipo = (String(clase).match(/d9-(\w+)/) || [])[1], cap = AMB[tipo]; if (!tipo || !cap) return;
    ov.appendChild(el("div", "d9x-amb d9x-" + tipo, cap.html()));
    const iris = el("i", "d9x-iris"); ov.appendChild(iris); setTimeout(() => iris.remove(), 1700);
    if (cap.prog) { const p = el("div", "d9x-prog"); for (let i = 0; i < cap.prog[0]; i++) p.appendChild(el("i", "", cap.prog[1])); ov.appendChild(p); }
    if (cap.timer) cap.timer(ov);
    let ult = 0; /* estela de brillitos que sigue al dedo o al ratón */
    ov.addEventListener("pointermove", (e) => {
      const t = performance.now(); if (t - ult < 50 || e.target.closest(".d6-x, .d6-snd")) return; ult = t;
      if (ov.querySelectorAll(".d9x-rastro").length > 24) return;
      const r = ov.getBoundingClientRect(), s = el("i", "d9x-rastro", pick(["✦", "✧", "·", "✦"]));
      s.style.cssText = `left:${(e.clientX - r.left).toFixed(0)}px;top:${(e.clientY - r.top).toFixed(0)}px;color:${pick(cap.cols)};font-size:${rnd(10, 18).toFixed(0)}px;--dx:${rnd(-16, 16).toFixed(0)}px`; ov.appendChild(s); setTimeout(() => s.remove(), 950);
    });
  }
  function prog(ov, n) {
    const p = ov && ov.querySelector(".d9x-prog"); if (!p) return;
    [...p.children].forEach((c, i) => { if (i < n && !c.classList.contains("on")) { c.classList.add("on"); c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); } });
    p.classList.toggle("listo", n >= p.children.length);
  }
  function serpentinas(ov, x, y, cols) {
    for (let i = 0; i < 18; i++) poner(ov, "", "d9x-serp", `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--c:${pick(cols)};--dx:${rnd(-170, 170).toFixed(0)}px;--dy:${rnd(-230, -40).toFixed(0)}px;--rot:${rnd(-540, 540).toFixed(0)}deg;animation-delay:${rnd(0, .25).toFixed(2)}s`, 2100);
  }
  /* «caliente / frío»: la pieza dorada brilla más cuanto más cerca pasa la lupa o el dedo */
  function proximidad(ov, ps, lup) {
    ov.addEventListener("pointermove", (e) => {
      let max = 0;
      ps.forEach((p) => { if (!p.isConnected || p.classList.contains("hallada")) return; const b = p.getBoundingClientRect(), v = clamp(1 - Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2)) / 230, 0, 1); p.style.setProperty("--prox", v.toFixed(2)); if (v > max) max = v; });
      lup.style.setProperty("--hot", max.toFixed(2));
    });
  }

  const prev = FX.stopAll;
  FX.stopAll = function () { if (pom) { pom.remove(); pom = null; } if (musa) { musa.pause(); clearInterval(musaIv); } if (typeof prev === "function") return prev.apply(this, arguments); };
})();
