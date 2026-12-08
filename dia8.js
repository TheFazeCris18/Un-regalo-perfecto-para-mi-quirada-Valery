/*
 * DÍA 8 · Un secreto bajo el sello  (versión base: animaciones y dedicatorias; el contraste se afina después)
 *
 *   coreEffect  "sello"     → 💌 sobre con sello de lacre: lo rompes, se abre la solapa y la carta se escribe sola, línea a línea
 *   propEffects "candados"  → 🗝️ puente de los candados: abres 5 candados (una promesa cada uno) y al final se abre el candado grande
 *               "palomas"   → 🕊️ palomar: cada toque suelta una paloma que deja caer un sobrecito con un mensaje
 *               "rosa"      → 🌹 rosa bajo una cúpula de cristal: cada toque suelta un pétalo con una razón; al final la rosa florece
 *               "tinta"     → 📜 tinta invisible: mueve la linterna (dedo o puntero) por el pergamino para descubrir frases escondidas
 *   guestEffect "bubble"    → Bubble susurra secretos, uno por toque (voz del navegador, silenciable)
 *
 * Todo lo personal está marcado con [PERSONAL ...]: busca esa palabra en content.js (Ctrl+F) y cámbialo antes de entregar.
 *
 * Reutiliza las utilidades de dia6.js (window.ValeryFX._d6) y algunas clases de dia7.css (.d7-flota, .d7-onda, .d7-flash,
 * .d7-cae, .d7-pers): por eso dia8.js va DESPUÉS de dia6.js y dia7.js en index.html.
 * Todos los textos se editan en content.js, día 8, propiedad "effects".
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia8.js: falta dia6.js"); return; }
  const { el, rnd, pick, clamp, TAU, COLS, tono, ruido, campanita, arpegio, whoosh, abrirCapa, narrador, lienzo, esperar, alCerrar, audio } = U;

  /* ------------------------------------------------------------ textos por defecto (se editan en content.js) */
  const DEF = {
    sello: {
      pista: "Toca el sello para romperlo… 💌",
      carta: [
        "Mi querida Valery:",
        "Hay cosas que se dicen mejor despacio, y esta es una de ellas.",
        "Desde que llegaste, mis días tienen otro color: más suave, más cálido, más tuyo.",
        "No sé en qué momento exacto empecé a quererte así, pero sé que cada día lo hago un poquito más.",
        "Me haces querer ser mejor, y eso, mi bella niña, es de lo más bonito que alguien me ha dado.",
        "[PERSONAL: escribe aquí una frase tuya, un recuerdo real o algo que solo ustedes dos entiendan]",
        "Si este sello guardara una sola frase, sería esta: gracias por existir en mi vida."
      ],
      firma: "Tuyo, siempre ♥",
      final: "Sello roto, carta abierta y mi corazón en tus manos. Feliz día 8, mi querida Valery. ♥"
    },
    candados: [
      "Este candado guarda mi promesa de escucharte siempre, incluso cuando solo quieras desahogarte.",
      "Este, la promesa de celebrar tus logros como si fueran míos, porque en el fondo lo son.",
      "Este, la de cuidar lo nuestro con paciencia, con detalles y con muchas ganas.",
      "Este, la de hacerte reír aunque me salga una tontería, shi.",
      "Y este último, el que ya no necesita llave: quiero quedarme a tu lado, mi bella niña."
    ],
    candadosFinal: "Cinco candados abiertos y una sola certeza: mi corazón ya te pertenece, mi querida Valery. ♥",
    palomas: [
      "Esta paloma cruzó el cielo solo para decirte: buenos días, mi bella niña.",
      "Esta trae un abrazo largo, de esos que se quedan un ratito de más.",
      "Esta lleva un pensamiento mío: ojalá hoy todo te salga bonito.",
      "Esta no supo qué decir, así que trae un “te extraño” bien grande.",
      "Y esta, la más rápida, trae mil besitos para ti. Shi, ¡atrápalos!"
    ],
    palomasFinal: "Cinco palomas, cinco mensajes y un mismo destino: tú, mi querida Valery. ♥",
    rosa: [
      "Una rosa dura lo que dura su belleza; lo que siento por ti dura mucho más.",
      "Primera razón: tu sonrisa, que me cambia el día entero.",
      "Segunda razón: tu forma tan dulce de ser, incluso cuando estás cansada.",
      "Tercera razón: tu voz cuando me cuentas tu día, aunque sea lo más simple del mundo.",
      "Cuarta razón: tu mirada, que me desarma sin que te des cuenta.",
      "Quinta razón: tu paciencia conmigo, que no es poca.",
      "[PERSONAL: escribe aquí una razón real, algo que solo tú sepas de ella]"
    ],
    rosaFinal: "Los pétalos caen, pero la rosa vuelve a florecer. Así de nuevo se siente lo que tengo por ti cada mañana. ♥",
    tinta: [
      "Eres mi lugar favorito.",
      "Contigo todo se siente en calma.",
      "Mi corazón sonríe cuando apareces.",
      "Quiero muchos días más a tu lado.",
      "Te quiero más de lo que sé escribir."
    ],
    tintaFinal: "Hay cosas que solo se ven con el corazón. Gracias por leerme así, mi querida Valery. ♥",
    bubble: [
      "Shhh… ven, te cuento un secreto: alguien piensa en ti más de lo que imaginas.",
      "Soy una burbuja, así que olvido casi todo. Pero lo que él siente por ti no se me olvida.",
      "Me pidieron que te dijera que sonríes bonito. Yo lo confirmo desde aquí adentro.",
      "Si pudiera, te encerraría en una burbuja de cosas buenas para que nada te toque.",
      "Pop… ¿lo oíste? Fue mi corazoncito de burbuja derritiéndose con tu nombre.",
      "[PERSONAL: escribe aquí un mensaje tuyo para que Bubble se lo susurre a Valery]",
      "Último secreto: lo que él guarda para ti no cabe ni en cien burbujas, mi bella niña."
    ]
  };
  const G = (fx, k) => (fx && fx[k] != null && fx[k].length ? fx[k] : DEF[k]);
  const GS = (fx) => Object.assign({}, DEF.sello, (fx && fx.sello) || {});


  /* ------------------------------------------------------------ 🎵 música de fondo del día 8 («Hecha pa mí»)
     Suena en todas las animaciones del día 8, sube despacio al abrir, sigue donde iba al pasar de una a otra
     y baja al cerrar. Respeta el botón 🔊/🔇. Para cambiarla: content.js > día 8 > effects > "musica". */
  const MUSICA = "media/musica/hecha-pa-mi-dia8.mp3", VOL = 0.42;
  let musa = null, musaIv = 0;
  function musica(fx) {
    try {
      const src = (fx && typeof fx.musica === "string" && fx.musica) || MUSICA;
      if (!musa || musa.__src !== src) { if (musa) musa.pause(); musa = new Audio(src); musa.__src = src; musa.loop = true; musa.preload = "auto"; musa.volume = 0; }
      /* que no suenen dos canciones a la vez: pausa el reproductor de abajo u otros audios */
      document.querySelectorAll("audio, video").forEach((m) => { if (m !== musa && !m.paused) { try { m.pause(); } catch (e) {} } });
      if (!U.silencio()) musa.play().catch(() => {});
      clearInterval(musaIv);
      musaIv = setInterval(() => {
        const abierta = !!document.querySelector('.d6-ov[class*="d8-"]:not(.sale)'), meta = abierta && !U.silencio() ? VOL : 0;
        const v = musa.volume + Math.sign(meta - musa.volume) * Math.min(Math.abs(meta - musa.volume), meta ? .02 : .035);
        musa.volume = clamp(v, 0, 1);
        if (meta > 0 && musa.paused) musa.play().catch(() => {});
        if (meta === 0 && musa.volume <= .001) { musa.pause(); if (!abierta) clearInterval(musaIv); }
      }, 120);
    } catch (e) {}
  }
  /* abre la capa de pantalla completa y enciende la música */
  const capa = (fx, clase, aria) => { const ov = abrirCapa(clase, aria); musica(fx); return ov; };

  /* ------------------------------------------------------------ piezas comunes */
  /* los textos con [PERSONAL ...] se resaltan con borde punteado para que no se te pasen; no se leen en voz alta */
  const marca = (n, t) => { if (n) n.classList.toggle("d7-pers", /\[PERSONAL/.test(t || "")); };
  const nar = (ov) => { const f = narrador(ov); return (t) => { f(t); marca(ov.querySelector(".d6-frase"), t); }; };
  const flota = (ov, x, y, t, c) => { const e = el("i", "d7-flota", t); e.style.cssText = `left:${x}px;top:${y}px;--dx:${rnd(-30, 30).toFixed(0)}px;${c ? "color:" + c : ""}`; ov.appendChild(e); setTimeout(() => e.remove(), 1700); };
  const centro = (ov, n) => { const a = ov.getBoundingClientRect(), b = n.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
  const onda = (ov, x, y, c) => { const e = el("i", "d7-onda"); e.style.cssText = `left:${x}px;top:${y}px;--c:${c || "#ffd98a"}`; ov.appendChild(e); setTimeout(() => e.remove(), 1300); };
  const flash = (ov, c) => { const e = el("i", "d7-flash"); if (c) e.style.background = c; ov.appendChild(e); setTimeout(() => e.remove(), 800); };
  const lluvia = (ov, em, n) => { for (let i = 0; i < n; i++) setTimeout(() => { if (!ov.isConnected) return; const e = el("i", "d7-cae", pick(em)); e.style.cssText = `left:${rnd(2, 94).toFixed(0)}%;font-size:${rnd(20, 40).toFixed(0)}px;--t:${rnd(2.6, 4.6).toFixed(1)}s;--r:${rnd(-50, 50).toFixed(0)}deg`; ov.appendChild(e); setTimeout(() => e.remove(), 5200); }, i * 90); };
  const PAL = [["#ff5e97", "#ffd98a", "#fff4dd"], ["#ff8fc7", "#c3a6ff", "#fff4dd"], ["#ffb86b", "#ffd36b", "#fff4dd"]];
  const fuegos = (ov, S, n) => { for (let i = 0; i < (n || 6); i++) setTimeout(() => { if (!ov.isConnected) return; const x = S.W * rnd(.15, .85), y = S.H * rnd(.12, .42), pal = pick(PAL); onda(ov, x, y, pal[0]); S.sys.burst(x, y, 90, pal, 430, 70); S.sys.burst(x, y, 40, pal, 190, 40); ruido(0, .5, 2000, 300, .12, "bandpass"); tono(rnd(300, 600), 0, .3, "sine", .04, 80); }, i * 380); };
  const final = (ov, S, em) => { fuegos(ov, S, 6); lluvia(ov, em || ["♥", "✨", "🌹", "⭐", "💗"], 30); flash(ov, "rgba(255,225,200,.4)"); arpegio(); };
  const quitaPista = (ov) => { const p = ov.querySelector(".d6-pista"); if (p) p.classList.add("off"); };
  /* polvo de luz que sube despacio (ambiente) */
  const motas = (ov, S, col) => { const iv = setInterval(() => { if (!document.hidden && ov.isConnected) S.sys.rise(rnd(0, S.W), S.H * rnd(.55, .95), col || "#ffd9a0"); }, 420); alCerrar(() => clearInterval(iv)); };


  /* ------------------------------------------------------------ ✨ animación al tocar la pantalla (una distinta por cuadro)
     sello → rosas rojas volando · candados → cohetes que estallan en fuegos · palomas → rosas blancas
     rosa → pétalos y rosas · tinta → estrellitas doradas */
  const ROSA_BLANCA = '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20,26 C21,34 19,40 20,47" stroke="#4f8a56" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M20,37 C26,32 31,33 34,36 C29,40 24,40 20,37Z" fill="#6fae73"/><path d="M20,33 C15,29 10,30 7,32 C11,36 16,36 20,33Z" fill="#5e9466"/>' +
    '<path d="M8,16 C8,6 16,2 20,6 C24,2 32,6 32,16 C32,24 26,28 20,28 C14,28 8,24 8,16Z" fill="#fbf8f2" stroke="#b3a696" stroke-width="1.1"/>' +
    '<path d="M11,18 C10,12 14,9 17,11 C15,15 15,20 18,24 C14,24 12,21 11,18Z" fill="#e4dacb"/><path d="M29,18 C30,12 26,9 23,11 C25,15 25,20 22,24 C26,24 28,21 29,18Z" fill="#ece3d6"/>' +
    '<path d="M13,15 C14,9 19,8 21,11 C24,8 28,11 27,16 C26,21 22,23 20,23 C16,23 13,20 13,15Z" fill="#fffdf8" stroke="#c2b6a4" stroke-width="1"/>' +
    '<path d="M17,15 C17,11 23,11 23,14 C23,17 19,18 18,16" stroke="#a99c8a" stroke-width="1.2" fill="none"/></svg>';
  let ultToque = 0;
  function toques(ov, S, tipo) {
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".d6-x, .d6-snd")) return;
      const ahora = performance.now(); if (ahora - ultToque < 140) return; ultToque = ahora;
      const r = ov.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (ov.querySelectorAll(".d8-toque").length > 60) return;
      ({ rosas: () => vuelan(ov, x, y, 7, () => "🌹", [34, 52], .9, ["#ff5e7a", "#ffd0da"]),
         blancas: () => vuelan(ov, x, y, 7, () => ROSA_BLANCA, [42, 62], .8, ["#ffffff", "#fff4dd"], true),
         petalos: () => { vuelan(ov, x, y, 8, () => '<i class="d8-pet-t"></i>', [16, 24], 1.1, ["#ff8fa6"], true); vuelan(ov, x, y, 2, () => "🌹", [30, 40], .7); },
         estrellas: () => vuelan(ov, x, y, 8, () => pick(["✨", "⭐", "🌟", "♥"]), [20, 34], 1, ["#ffd98a", "#fff4dd"]),
         cohetes: () => cohete(ov, S, x, y) })[tipo]();
      if (tipo !== "cohetes") { S.sys.burst(x, y, 26, tipo === "blancas" ? ["#ffffff", "#fff4dd", "#ffe9f2"] : ["#ffd98a", "#ff8fc7", "#fff4dd"], 200, 40); tono(rnd(880, 1320), 0, .25, "sine", .025); }
    });
  }
  function vuelan(ov, x, y, n, fig, tam, fuerza, cols, html) {
    for (let i = 0; i < n; i++) {
      const e = el("i", "d8-toque", fig()); const s = rnd(tam[0], tam[1]); e.style.cssText = `left:${x}px;top:${y}px;font-size:${s.toFixed(0)}px;width:${s.toFixed(0)}px;height:${(s * 1.2).toFixed(0)}px`;
      ov.appendChild(e);
      const a = rnd(0, TAU), v = rnd(70, 170) * fuerza, dx = Math.cos(a) * v, dy = Math.sin(a) * v - rnd(30, 90), r0 = rnd(-40, 40), r1 = r0 + rnd(-220, 220), t = rnd(1300, 2100);
      const an = e.animate([
        { transform: `translate(-50%,-50%) scale(.2) rotate(${r0}deg)`, opacity: 0 },
        { transform: `translate(calc(-50% + ${(dx * .45).toFixed(0)}px),calc(-50% + ${(dy * .45).toFixed(0)}px)) scale(1) rotate(${((r0 + r1) / 2).toFixed(0)}deg)`, opacity: 1, offset: .3 },
        { transform: `translate(calc(-50% + ${(dx * .85).toFixed(0)}px),calc(-50% + ${(dy * .85 + 50).toFixed(0)}px)) scale(.92) rotate(${(r1 * .85).toFixed(0)}deg)`, opacity: 1, offset: .72 },
        { transform: `translate(calc(-50% + ${dx.toFixed(0)}px),calc(-50% + ${(dy + 90).toFixed(0)}px)) scale(.85) rotate(${r1.toFixed(0)}deg)`, opacity: 0 }
      ], { duration: t, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
      an.onfinish = () => e.remove(); setTimeout(() => e.remove(), t + 200);
    }
  }
  function cohete(ov, S, x, y) {
    const e = el("i", "d8-toque d8-cohete", "🚀"), y0 = S.H + 30, dur = 650;
    e.style.cssText = `left:${x}px;top:${y0}px;font-size:34px`; ov.appendChild(e);
    ruido(0, .6, 600, 3000, .06, "bandpass");
    const tr = setInterval(() => { if (!e.isConnected) { clearInterval(tr); return; } const b = e.getBoundingClientRect(), a = ov.getBoundingClientRect(); S.sys.burst(b.left - a.left + b.width / 2, b.bottom - a.top, 3, ["#ffd36b", "#ffb86b"], 50, 120); }, 40);
    const an = e.animate([{ transform: "translate(-50%,-50%) rotate(-45deg)" }, { transform: `translate(-50%,calc(-50% - ${(y0 - y).toFixed(0)}px)) rotate(-45deg)` }], { duration: dur, easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards" });
    an.onfinish = () => { clearInterval(tr); e.remove(); const pal = pick(PAL); onda(ov, x, y, pal[0]); S.sys.burst(x, y, 90, pal, 380, 70); S.sys.burst(x, y, 36, pal, 170, 40); flota(ov, x, y - 10, "♥", pal[0]); ruido(0, .45, 2000, 300, .1, "bandpass"); tono(rnd(300, 600), 0, .3, "sine", .04, 80); };
  }

  /* =====================================================================
     1. 💌 EL SELLO (cuadrito central)
     ===================================================================== */
  FX.sello = function (fx) {
    const M = GS(fx), L = M.carta;
    const ov = capa(fx, "d8-sello", "Un sobre con sello de lacre");
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); toques(ov, S, "rosas");
    ov.appendChild(el("div", "d8-bg", '<i class="pared"></i><i class="ventana"><i class="luna"></i><i class="nieve"></i><i class="nieve b"></i></i><i class="cuadro"></i><i class="guir"></i><i class="cort"></i><i class="cort b"></i><i class="halo"></i><i class="halo b"></i><i class="mesa"></i><b class="vela">🕯️</b><b class="vela b">🕯️</b><i class="vin"></i>'));
    ov.appendChild(el("p", "d6-pista", M.pista));
    const w = el("div", "d8-esc", '<div class="d8-sobre"><i class="trasera"></i><i class="delantera"></i><i class="solapa"></i><button type="button" class="d8-lacre" aria-label="Romper el sello"><i class="m1"></i><i class="m2"></i><b>V</b></button></div>');
    const carta = el("div", "d8-carta", '<div class="d8-lineas"></div><p class="d8-firma"></p>'); carta.setAttribute("aria-live", "polite");
    ov.append(w, carta); motas(ov, S, "#ffd9a0");
    const sobre = w.querySelector(".d8-sobre"), lacre = w.querySelector(".d8-lacre"), lin = carta.querySelector(".d8-lineas"), firma = carta.querySelector(".d8-firma");
    let roto = false, completa = null;
    lacre.addEventListener("click", () => {
      if (roto) return; roto = true; quitaPista(ov); const [x, y] = centro(ov, lacre);
      lacre.classList.add("roto"); ruido(0, .12, 3000, 900, .14, "highpass"); tono(180, 0, .18, "triangle", .08, 70); tono(1200, .05, .2, "triangle", .04, 700);
      S.sys.burst(x, y, 70, ["#d1334f", "#ff8fa6", "#ffd98a", "#fff4dd"], 300, 220); onda(ov, x, y, "#ff6f8f"); flash(ov, "rgba(255,150,170,.28)");
      esperar(ov, () => { sobre.classList.add("abre"); whoosh(); arpegio(); }, 650);
      esperar(ov, () => { sobre.classList.add("sale"); carta.classList.add("on"); campanita(2); S.sys.burst(S.W / 2, S.H * .45, 80, COLS, 240, -10); lluvia(ov, ["🌹", "✨", "🌸"], 10); escribe(); }, 1500);
    });
    function escribe() {
      let i = 0;
      const sigue = () => {
        if (!ov.isConnected) return;
        if (i >= L.length) { cierra(); return; }
        const t = L[i++], p = el("p", "d8-ln"); lin.appendChild(p); marca(p, t); carta.scrollTop = carta.scrollHeight;
        let k = 0; const step = /\[PERSONAL/.test(t) ? 3 : 1;
        completa = () => { k = t.length; };
        const tick = () => { if (!ov.isConnected) return; k = Math.min(t.length, k + step); p.textContent = t.slice(0, k); carta.scrollTop = carta.scrollHeight; if (k % 9 === 0) tono(rnd(900, 1500), 0, .03, "triangle", .012);
          if (k < t.length) setTimeout(tick, 26); else { completa = null; setTimeout(sigue, 650); } };
        tick();
      };
      sigue();
    }
    carta.addEventListener("click", () => { if (completa) completa(); });
    function cierra() {
      ov.classList.add("fin"); firma.textContent = M.firma; firma.classList.add("on"); carta.scrollTop = carta.scrollHeight; const [x, y] = [S.W / 2, S.H * .4];
      final(ov, S, ["🌹", "♥", "✨", "🌸", "💗"]); onda(ov, x, y, "#ff8fc7");
      esperar(ov, () => { const di = nar(ov); di(M.final); }, 900);
    }
  };

  /* =====================================================================
     2. 🗝️ PUENTE DE LOS CANDADOS
     ===================================================================== */
  FX.candados = function (fx) {
    const L = G(fx, "candados"), fin = G(fx, "candadosFinal"), POS = [[14, 40], [32, 52], [50, 38], [68, 52], [86, 40]];
    const ov = capa(fx, "d8-candados", "El puente de los candados"); const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov); toques(ov, S, "cohetes");
    ov.appendChild(el("div", "d8-bg", '<i class="est"></i><i class="est b"></i><i class="fugaz"></i><b class="luna">🌙</b><i class="ciudad"></i><i class="agua"><i class="olas"></i><i class="reflejo"></i></i><i class="far" style="left:9%"></i><i class="far" style="left:48%"></i><i class="far" style="left:90%"></i><i class="reja"></i><i class="vin"></i>'));
    ov.appendChild(el("p", "d6-pista", "Abre los candados uno por uno 🗝️"));
    const gran = el("div", "d8-gran", '<i class="arco"></i><b>♥</b><span></span>'); ov.appendChild(gran);
    let n = 0; const llave = el("b", "d8-llave", "🗝️"); ov.appendChild(llave); motas(ov, S, "#ffe9a8");
    POS.forEach((p, i) => {
      const c = el("button", "d8-cand", '<i class="arg"></i><i class="cue"><b>♥</b></i>'); c.type = "button"; c.setAttribute("aria-label", "Candado " + (i + 1)); c.style.cssText = `left:${p[0]}%;top:${p[1]}%;--r:${(i * .45).toFixed(2)}s`;
      c.addEventListener("click", () => {
        if (c.classList.contains("abierto")) { di(L[i % L.length]); return; }
        c.classList.add("abierto"); quitaPista(ov); n++; const [x, y] = centro(ov, c);
        llave.style.left = x + "px"; llave.style.top = y + "px"; llave.classList.remove("gira"); void llave.offsetWidth; llave.classList.add("gira");
        tono(900, 0, .06, "square", .04, 500); tono(1400, .12, .1, "triangle", .05, 800); ruido(0, .1, 2400, 1000, .08, "highpass"); campanita(i + 2);
        S.sys.burst(x, y, 70, ["#ffd36b", "#fff4dd", "#ff8fc7"], 280, 80); onda(ov, x, y, "#ffd36b"); flota(ov, x, y - 40, "♥", "#ff8fc7");
        di(L[i % L.length]); ov.classList.toggle("cuatro", n >= 4);
        if (n === POS.length) esperar(ov, () => { gran.classList.add("abre"); whoosh(); final(ov, S, ["🗝️", "♥", "✨", "💛", "🌟"]); di(fin); }, 2600);
      });
      ov.appendChild(c);
    });
  };

  /* =====================================================================
     3. 🕊️ PALOMAS MENSAJERAS (palomas dibujadas, con alas que baten de verdad)
     ===================================================================== */
  /* paloma de perfil mirando a la derecha (viewBox 120×84). El ala gira y se aplana desde el hombro (66,44):
     arriba → de canto → abajo, como se ve un aleteo real de lado. */
  const ALA = "M66,44 C62,30 54,18 40,8 C38,12 34,12 32,9 C31,14 27,15 24,13 C24,18 21,20 17,19 C19,24 17,27 13,27 C22,36 40,44 56,48 Z";
  const PLUMAS = "M40,8 L54,40 M32,9 L50,42 M24,13 L46,44 M17,19 L42,45";
  const DEFS_AVE = '<svg class="d8-defs" width="0" height="0" aria-hidden="true"><defs>' +
    '<linearGradient id="d8gCu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef0f7"/><stop offset="1" stop-color="#b7bed0"/></linearGradient>' +
    '<linearGradient id="d8gAl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e3e7f0"/><stop offset="1" stop-color="#b9c0d2"/></linearGradient>' +
    '<radialGradient id="d8gPe" cx=".3" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe4ee"/></radialGradient></defs></svg>';
  const AVE = (carta) => '<svg viewBox="0 0 120 84" aria-hidden="true">' +
    '<g class="ala lejos"><path d="' + ALA + '" fill="#a9b0c3"/></g>' +
    '<path d="M42,50 L12,43 L7,49 L11,52 L8,58 L15,60 L42,56 Z" fill="#dfe3ec" stroke="#9ea6ba" stroke-width=".8"/>' +
    '<path d="M14,46 L40,51 M12,52 L40,53 M15,58 L40,55" stroke="#b8bfd0" stroke-width=".7"/>' +
    '<ellipse cx="64" cy="49" rx="28" ry="12.5" transform="rotate(-9 64 49)" fill="url(#d8gCu)" stroke="#9aa2b6" stroke-width=".8"/>' +
    '<path d="M78,44 Q84,31 91,25 L99,38 Q92,50 80,55 Z" fill="url(#d8gPe)"/>' +
    '<circle cx="92" cy="33" r="9.5" fill="url(#d8gPe)" stroke="#9aa2b6" stroke-width=".8"/>' +
    '<path d="M80,47 Q88,42 96,40" stroke="#c9a7c9" stroke-width="2" fill="none" opacity=".55"/>' +
    '<path d="M100,31.5 L110,34.6 L100,37 Z" fill="#e59b7b"/><ellipse cx="100.5" cy="32.2" rx="2" ry="1.3" fill="#fff"/>' +
    '<circle cx="94.5" cy="31" r="2.3" fill="#2a1d2a"/><circle cx="95.2" cy="30.3" r=".75" fill="#fff"/><circle cx="94.5" cy="31" r="3.2" fill="none" stroke="#f2b9a5" stroke-width=".8"/>' +
    '<path d="M60,60 L57,66 M66,60 L64,66" stroke="#e48a8a" stroke-width="1.8" stroke-linecap="round"/>' +
    (carta ? '<g class="carta" transform="translate(103 34) rotate(16)"><rect x="0" y="0" width="17" height="12" rx="1.2" fill="#fff6e2" stroke="#c49a5e" stroke-width=".8"/><path d="M0,0 L8.5,6.5 L17,0" fill="none" stroke="#c49a5e" stroke-width=".8"/><circle cx="8.5" cy="7.2" r="2.2" fill="#d1334f"/></g>' : "") +
    '<g class="ala cerca"><path d="' + ALA + '" fill="url(#d8gAl)" stroke="#9aa2b6" stroke-width=".8"/><path d="' + PLUMAS + '" stroke="#aeb5c7" stroke-width=".7" fill="none"/></g></svg>';
  /* pose del ala: s = 1 arriba, 0 de canto, -1 abajo; r = giro extra */
  const pose = (g, s, r) => { if (g) g.setAttribute("transform", `translate(66 44) rotate(${r.toFixed(1)}) scale(1 ${s.toFixed(3)}) translate(-66 -44)`); };
  const bez = (p, u) => { const v = 1 - u; return [v * v * v * p[0][0] + 3 * v * v * u * p[1][0] + 3 * v * u * u * p[2][0] + u * u * u * p[3][0], v * v * v * p[0][1] + 3 * v * v * u * p[1][1] + 3 * v * u * u * p[2][1] + u * u * u * p[3][1]]; };

  FX.palomas = function (fx) {
    const L = G(fx, "palomas"), fin = G(fx, "palomasFinal"), TOTAL = 5;
    const ov = capa(fx, "d8-palomas", "Palomas mensajeras");
    const aves = []; let ok = true; alCerrar(() => { ok = false; });
    const S = lienzo(ov, (cx, dt) => { S.sys.draw(cx, dt); for (let i = aves.length - 1; i >= 0; i--) if (vuela(aves[i], dt)) aves.splice(i, 1); });
    const di = nar(ov); toques(ov, S, "blancas");
    ov.insertAdjacentHTML("beforeend", DEFS_AVE);
    ov.appendChild(el("div", "d8-bg", '<i class="rayos"></i><i class="sol"></i><i class="nube"></i><i class="nube b"></i><i class="nube c"></i><i class="nube d"></i><i class="monte"></i><i class="monte b"></i><i class="pueblo"></i><i class="bruma"></i><i class="col"></i><i class="col b"></i><b class="arb" style="left:58%;bottom:21%">🌳</b><b class="arb" style="left:80%;bottom:19%;font-size:46px">🌳</b><b class="arb" style="left:92%;bottom:24%;font-size:30px">🌲</b><i class="pasto"></i><i class="vin"></i>'));
    ov.appendChild(el("p", "d6-pista", "Toca el palomar para soltar una paloma 🕊️"));

    /* palomar de madera con cinco palomas posadas */
    const pal = el("button", "d8-palomar", '<svg viewBox="0 0 130 200" aria-hidden="true">' +
      '<defs><linearGradient id="d8gMa" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b98a55"/><stop offset=".5" stop-color="#e2bd86"/><stop offset="1" stop-color="#a87a48"/></linearGradient>' +
      '<linearGradient id="d8gTe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c25a3c"/><stop offset="1" stop-color="#7c2c1f"/></linearGradient></defs>' +
      '<rect x="60" y="126" width="10" height="74" fill="#6b4a2e"/><path d="M48,200 L65,184 L82,200 Z" fill="#5a3c24"/>' +
      '<rect x="20" y="60" width="90" height="66" fill="url(#d8gMa)" stroke="#7a5432" stroke-width="1.5"/>' +
      '<path d="M20,76 H110 M20,92 H110 M20,108 H110" stroke="#a37446" stroke-width="1" opacity=".7"/>' +
      '<path d="M36,92 v-12 a8,8 0 0 1 16,0 v12 Z M57,92 v-12 a8,8 0 0 1 16,0 v12 Z M78,92 v-12 a8,8 0 0 1 16,0 v12 Z" fill="#2c1a10"/>' +
      '<rect x="30" y="92" width="70" height="5" rx="1.5" fill="#7a5432"/><rect x="12" y="124" width="106" height="6" rx="2" fill="#7a5432"/>' +
      '<path d="M8,64 L65,16 L122,64 Z" fill="url(#d8gTe)" stroke="#5e2116" stroke-width="1.5"/>' +
      '<path d="M22,52 L108,52 M34,42 L96,42 M46,32 L84,32" stroke="#9c3e2a" stroke-width="1.4"/>' +
      '<rect x="61" y="6" width="8" height="14" fill="#7c2c1f"/><circle cx="65" cy="5" r="3" fill="#ffd36b"/></svg><span class="cnt"></span>');
    pal.type = "button"; pal.setAttribute("aria-label", "Soltar una paloma"); ov.appendChild(pal);
    const PER = [[42, 92, 1], [90, 92, -1], [26, 124, 1], [104, 124, -1], [66, 124, 1]]; /* sobre el palomar (coordenadas del dibujo) */
    const posadas = PER.map((p, i) => { const d = el("i", "d8-posada", AVE(true)); d.style.cssText = `left:${(p[0] / 130 * 100).toFixed(1)}%;top:${(p[1] / 200 * 100).toFixed(1)}%;--f:${p[2]};--r:${(i * .7).toFixed(1)}s`; pal.appendChild(d); pose(d.querySelector(".cerca"), .3, 4); pose(d.querySelector(".lejos"), .26, 8); return d; });

    /* bandadas lejanas que cruzan de vez en cuando (ambiente) */
    const lejana = () => { if (!ok || document.hidden) return; const dir = Math.random() < .5 ? 1 : -1, W = S.W, H = S.H, y = H * rnd(.1, .32), n = 2 + (Math.random() * 3 | 0);
      for (let k = 0; k < n; k++) { const x0 = dir > 0 ? -60 - k * 34 : W + 60 + k * 34, yk = y + rnd(-24, 24); suelta({ P: [[x0, yk], [x0 + dir * W * .35, yk - 30], [x0 + dir * W * .75, yk + 20], [x0 + dir * (W + 200), yk - 40]], dur: rnd(9, 13), sc0: .2, sc1: .26, dir, lejos: true }); } };
    const ivL = setInterval(lejana, 7000); alCerrar(() => clearInterval(ivL)); setTimeout(lejana, 900);

    /* cada sobre cae en su propio lugar: 5 columnas repartidas y dos alturas alternadas, lejos del palomar y de la frase */
    const LUG = [0, 1, 2, 3, 4].sort(() => Math.random() - .5);
    const lugarSobre = (i, W, H) => { const k = LUG[i % 5], x0 = Math.max(W * .24, 150), x1 = W - Math.max(W * .1, 46); return [x0 + (x1 - x0) * k / 4, H * (k % 2 ? .52 : .38)]; };
    const cnt = pal.querySelector(".cnt"); let enviadas = 0, leidas = 0;
    const marcador = () => { cnt.textContent = (TOTAL - enviadas) + " 🕊️"; }; marcador();

    function suelta(o) {
      const e = el("i", "d8-ave" + (o.lejos ? " lejos" : ""), AVE(!!o.conCarta)); ov.appendChild(e);
      const a = Object.assign({ e, near: e.querySelector(".cerca"), far: e.querySelector(".lejos"), carta: e.querySelector(".carta"), u: 0, ph: rnd(0, TAU), amp: 1, reloj: rnd(0, 2), dir: 1 }, o);
      aves.push(a); vuela(a, 0); return a;
    }
    function vuela(a, dt) {
      if (!a.e.isConnected) return true;
      a.u += dt / a.dur; a.reloj += dt; const u = Math.min(a.u, 1);
      const [x, y] = bez(a.P, u), [x2, y2] = bez(a.P, Math.min(1, u + .01));
      const despega = u < .2, planea = !despega && !a.lejos && (a.reloj % 2.4) > 1.5;
      a.amp += ((planea ? 0 : 1) - a.amp) * Math.min(1, dt * 5);
      a.ph += dt * TAU * (despega ? 4.4 : a.lejos ? 3.2 : 3) * (.25 + .75 * a.amp);
      const sw = Math.sin(a.ph), sN = .5 + (sw - .5) * a.amp, sF = .48 + (Math.sin(a.ph - .35) - .48) * a.amp;
      const sg = (v) => (v < 0 ? -1 : 1) * Math.max(.09, Math.abs(v));
      pose(a.near, sg(sN), -6 * a.amp - 10 * (1 - a.amp)); pose(a.far, sg(sF) * .9, 4 - 8 * (1 - a.amp));
      let ang = Math.atan2(y2 - y, Math.abs(x2 - x) || .001) * 180 / Math.PI; ang = clamp(ang, -32, 28);
      const sc = a.sc0 + (a.sc1 - a.sc0) * Math.sin(Math.PI * Math.min(1, u * 1.15)), bob = -Math.cos(a.ph) * 3.5 * a.amp;
      a.e.style.transform = `translate(${x.toFixed(1)}px,${(y + bob).toFixed(1)}px) translate(-50%,-50%) rotate(${(a.dir > 0 ? ang : -ang).toFixed(1)}deg) scale(${(sc * a.dir).toFixed(3)},${sc.toFixed(3)})`;
      if (a.carta && !a.solto && u >= .46) { a.solto = true; if (a.alSoltar) a.alSoltar(a); }
      if (a.u >= 1) { a.e.remove(); return true; }
      return false;
    }
    const pluma = (x, y) => { for (let k = 0; k < 3; k++) { const p = el("i", "d8-pluma"); p.style.cssText = `left:${(x + rnd(-14, 14)).toFixed(0)}px;top:${(y + rnd(-6, 6)).toFixed(0)}px;--dx:${rnd(-70, 70).toFixed(0)}px;--t:${rnd(3.2, 4.8).toFixed(1)}s;--r:${rnd(-30, 30).toFixed(0)}deg`; ov.appendChild(p); setTimeout(() => p.remove(), 5000); } };
    const aleteo = () => { for (let k = 0; k < 7; k++) ruido(k * .085, .07, 1100, 450, .08, "bandpass"); tono(430, .1, .22, "sine", .03, 380); tono(410, .4, .32, "sine", .03, 330); };

    pal.addEventListener("click", () => {
      if (enviadas >= TOTAL) return; const idx = enviadas++; quitaPista(ov); marcador(); if (enviadas >= TOTAL) pal.classList.add("vacio");
      pal.classList.remove("sacude"); void pal.offsetWidth; pal.classList.add("sacude"); aleteo();
      const W = S.W, H = S.H, po = posadas[idx], [x0, y0] = centro(ov, po); po.classList.add("fuera"); pluma(x0, y0);
      const yy = rnd(.14, .28) * H;
      suelta({ conCarta: true, dur: 6.2, sc0: .45, sc1: clamp(W / 900, .7, 1.05), P: [[x0, y0], [x0 + W * .06, y0 - H * .32], [W * .5, yy + rnd(-30, 30)], [W + 160, yy - H * .1]],
        alSoltar: (a) => {
          if (!ok) return; const r = a.carta.getBoundingClientRect(), b = ov.getBoundingClientRect(); a.carta.style.display = "none";
          const ex = clamp(r.left - b.left + r.width / 2, 40, W - 40), ey = r.top - b.top + r.height / 2;
          const s = el("button", "d8-sobrec", "✉️"); s.type = "button"; s.setAttribute("aria-label", "Abrir el mensaje de la paloma"); const [lx, ly] = lugarSobre(idx, W, H); s.style.cssText = `left:${ex}px;top:${ey}px;--ty:${(ly - ey).toFixed(0)}px;--sw:${(lx - ex).toFixed(0)}px`;
          ov.appendChild(s); tono(1000, 0, .1, "triangle", .04, 1500); S.sys.burst(ex, ey, 30, ["#fff4dd", "#ffd98a"], 160, 40);
          s.addEventListener("click", () => {
            if (s.dataset.l) { di(L[idx % L.length]); return; } s.dataset.l = 1; s.classList.add("leido"); leidas++; const [x, y] = centro(ov, s);
            di(L[idx % L.length]); campanita(idx + 1); S.sys.burst(x, y, 60, COLS, 260, 60); onda(ov, x, y, "#ffd98a"); for (let k = 0; k < 4; k++) flota(ov, x + rnd(-30, 30), y, "♥", "#ff8fc7");
            if (leidas === TOTAL) esperar(ov, () => { di(fin); final(ov, S, ["🕊️", "♥", "✨", "💌", "🤍"]); for (let k = 0; k < 6; k++) setTimeout(() => ok && suelta({ dur: rnd(5, 7), sc0: .35, sc1: .7, P: [[-80, H * rnd(.3, .6)], [W * .3, H * rnd(.1, .3)], [W * .7, H * rnd(.15, .35)], [W + 120, H * rnd(.05, .2)]] }), k * 350); }, 5200);
          });
        } });
    });
  };

  /* =====================================================================
     4. 🌹 LA ROSA BAJO EL CRISTAL
     ===================================================================== */
  FX.rosa = function (fx) {
    const L = G(fx, "rosa"), fin = G(fx, "rosaFinal");
    const ov = capa(fx, "d8-rosa", "Una rosa bajo una cúpula de cristal"); const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov); toques(ov, S, "petalos");
    ov.appendChild(el("div", "d8-bg", '<i class="pared"></i><i class="ventana"><i class="est"></i><i class="luna"></i><i class="marco"></i></i><i class="velo"></i><i class="velo b"></i><i class="rayo"></i><i class="mesa"></i><b class="libros">📚</b><b class="vela">🕯️</b><i class="vin"></i>'));
    ov.appendChild(el("p", "d6-pista", "Toca la rosa: cada pétalo guarda una razón 🌹"));
    const w = el("div", "d8-esc d8-escr", '<button type="button" class="d8-rosa" aria-label="Tocar la rosa"><span class="flor">🌹</span></button><div class="d8-domo"><i class="brillo"></i></div><i class="d8-base"></i><div class="d8-petalos"></div>');
    ov.appendChild(w); motas(ov, S, "#ffc2d8");
    const rosa = w.querySelector(".d8-rosa"), pets = w.querySelector(".d8-petalos"); let n = 0, listo = true;
    rosa.addEventListener("click", () => {
      if (!listo) return; quitaPista(ov); const [x, y] = centro(ov, rosa);
      rosa.classList.remove("mece"); void rosa.offsetWidth; rosa.classList.add("mece"); tono(660 + n * 50, 0, .5, "sine", .05); tono(990 + n * 70, .08, .6, "sine", .03);
      const p = el("i", "d8-pet"), dx = rnd(-75, 75); p.style.cssText = `left:${x - w.getBoundingClientRect().left}px;top:${y - w.getBoundingClientRect().top - 20}px;--dx:${dx.toFixed(0)}px;--r:${rnd(-200, 200).toFixed(0)}deg`; pets.appendChild(p);
      S.sys.burst(x, y - 20, 40, ["#ff5e97", "#ff8fa6", "#fff4dd"], 200, 60); onda(ov, x, y, "#ff8fc7");
      const txt = L[Math.min(n, L.length - 1)]; di(txt); n++; w.style.setProperty("--n", n / L.length);
      if (n >= L.length) { listo = false; esperar(ov, florece, 4600); }
    });
    function florece() {
      w.classList.add("florece"); whoosh(); const [x, y] = centro(ov, rosa);
      [0, 1, 2].forEach((k) => setTimeout(() => onda(ov, x, y, "#ffd98a"), k * 260)); S.sys.burst(x, y, 120, ["#ffd98a", "#ff8fc7", "#fff4dd"], 340, 20);
      esperar(ov, () => { di(fin); final(ov, S, ["🌹", "🌸", "♥", "✨", "💗"]); }, 1400);
    }
  };

  /* =====================================================================
     5. 📜 TINTA INVISIBLE
     ===================================================================== */
  FX.tinta = function (fx) {
    const L = G(fx, "tinta"), fin = G(fx, "tintaFinal"), POS = [[8, 6], [26, 22], [6, 38], [28, 54], [12, 70]];
    const ov = capa(fx, "d8-tinta", "Tinta invisible"); const di = nar(ov);
    const hall = []; let fijas = 0, terminado = false;
    const S = lienzo(ov, (cx, dt, t) => {
      S.sys.draw(cx, dt);
      if (S.ptr.in) {
        const g = cx.createRadialGradient(S.ptr.x, S.ptr.y, 4, S.ptr.x, S.ptr.y, 150); g.addColorStop(0, "rgba(255,236,170,.55)"); g.addColorStop(.5, "rgba(255,190,110,.2)"); g.addColorStop(1, "rgba(255,190,110,0)");
        cx.globalCompositeOperation = "lighter"; cx.fillStyle = g; cx.beginPath(); cx.arc(S.ptr.x, S.ptr.y, 150, 0, TAU); cx.fill(); cx.globalCompositeOperation = "source-over";
      }
      const a = ov.getBoundingClientRect();
      hall.forEach((h) => {
        if (h.fija) return;
        let o = 0;
        if (S.ptr.in) { const r = h.e.getBoundingClientRect(), x = S.ptr.x + a.left, y = S.ptr.y + a.top, dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(dx, dy); o = clamp(1 - (d - 44) / 110, 0, 1); }
        h.e.style.opacity = o.toFixed(2);
        h.t = o > .8 ? h.t + dt : Math.max(0, h.t - dt * .5);
        if (h.t > .7) encontrada(h);
      });
    });
    ov.appendChild(el("div", "d8-bg", '<i class="est"></i><i class="ventana"><i class="luna"></i></i><i class="estante"></i><i class="estante b"></i><i class="calida"></i><i class="escritorio"></i><b class="vela">🕯️</b><b class="vela b">🕯️</b><b class="pluma">🪶</b><i class="vin"></i>'));
    const pista = el("p", "d6-pista", ""); ov.appendChild(pista); const cuenta = () => { pista.textContent = "Mueve la linterna 🔦 · secretos " + fijas + "/" + L.length; }; cuenta();
    const perg = el("div", "d8-perg", '<i class="mancha"></i><i class="mancha b"></i>'); ov.appendChild(perg);
    L.forEach((t, i) => { const e = el("p", "d8-inv", t); const p = POS[i % POS.length]; e.style.cssText = `left:${p[0]}%;top:${p[1]}%;--r:${(i % 2 ? 1.5 : -1.5)}deg`; marca(e, t); perg.appendChild(e); hall.push({ e, t: 0, fija: false }); });
    const pon = (e) => { const r = ov.getBoundingClientRect(); S.ptr.x = e.clientX - r.left; S.ptr.y = e.clientY - r.top; S.ptr.in = true; };
    ov.addEventListener("pointerdown", (e) => { pon(e); audio(); }); toques(ov, S, "estrellas"); ov.addEventListener("pointermove", pon);
    ov.addEventListener("pointerleave", () => { S.ptr.in = false; });
    function encontrada(h) {
      h.fija = true; fijas++; h.e.classList.add("fija"); h.e.style.opacity = ""; cuenta(); campanita(fijas + 1);
      const r = h.e.getBoundingClientRect(), a = ov.getBoundingClientRect(), x = r.left - a.left + r.width / 2, y = r.top - a.top + r.height / 2;
      S.sys.burst(x, y, 60, ["#ffd98a", "#fff4dd", "#ff8fc7"], 240, 40); onda(ov, x, y, "#ffd36b"); flota(ov, x, y - 20, "✨");
      if (fijas === L.length && !terminado) { terminado = true; esperar(ov, () => { perg.classList.add("brilla"); di(fin); final(ov, S, ["✨", "♥", "📜", "🌟", "💗"]); }, 900); }
    }
  };

  /* =====================================================================
     6. 🫧 BUBBLE (invitado)
     ===================================================================== */
  let bub = null, bi = 0;
  FX.bubble = function (fx, guestBtn) {
    const L = G(fx, "bubble");
    if (guestBtn) { guestBtn.classList.remove("guest-greet"); void guestBtn.offsetWidth; guestBtn.classList.add("guest-greet"); }
    if (!bub) {
      const img = guestBtn && guestBtn.querySelector("img"), src = img ? img.getAttribute("src") : "media/personajes/cameos/bubble.svg";
      bub = el("div", "d6-zoo d8-bubble", '<button type="button" class="d6-zoo-x" aria-label="Cerrar a Bubble">✕</button><div class="d6-zoo-av"><img alt="Bubble" src="' + src + '"></div><div class="d6-zoo-t"><b>Bubble</b><p aria-live="polite"></p><small>toca a Bubble para otro susurro</small></div>');
      bub.querySelector("img").onerror = function () { this.replaceWith(document.createTextNode("🫧")); };
      bub.querySelector(".d6-zoo-x").addEventListener("click", () => { bub.classList.remove("in"); const z = bub; bub = null; if (window.speechSynthesis) window.speechSynthesis.cancel(); setTimeout(() => z.remove(), 600); });
      document.body.appendChild(bub); requestAnimationFrame(() => bub && bub.classList.add("in")); bi = 0;
    }
    const txt = L[bi++ % L.length]; bub.querySelector("p").textContent = txt; marca(bub, txt); audio();
    tono(1046, 0, .12, "sine", .04, 1568); tono(1318, .1, .14, "sine", .035, 1760); tono(1760, .2, .25, "sine", .03);
    const r = bub.getBoundingClientRect();
    for (let i = 0; i < 7; i++) { const s = el("i", "d8-burb", "🫧"); s.style.left = r.left + 20 + rnd(0, r.width - 60) + "px"; s.style.top = r.top + 6 + "px"; s.style.setProperty("--dx", rnd(-60, 60).toFixed(0) + "px"); s.style.setProperty("--t", rnd(2.4, 4.2).toFixed(1) + "s"); s.style.fontSize = rnd(18, 38).toFixed(0) + "px"; s.style.animationDelay = (i * .12).toFixed(2) + "s"; document.body.appendChild(s); setTimeout(() => s.remove(), 4800); }
    if (!U.silencio() && !/\[PERSONAL/.test(txt) && "speechSynthesis" in window) { try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = "es-PE"; u.pitch = 1.5; u.rate = .95; window.speechSynthesis.speak(u); } catch (e) {} }
  };

  /* =====================================================================
     7. ESCENA EN REPOSO: el cuadrito central brilla (sin tocar app.js)
     ===================================================================== */
  function decorar(core) {
    if (core.hasAttribute("data-d8")) return; core.setAttribute("data-d8", "1");
    const icono = (core.textContent || "").trim() || "💌"; core.textContent = "";
    core.append(el("span", "d6-rayos"), el("span", "d6-aro"), el("span", "d6-brillo"), el("span", "d6-emoji", icono));
    [[-14, 6, 15, 0], [96, 0, 12, .7], [102, 52, 16, 1.4], [-18, 60, 11, 2], [88, 96, 14, .3], [8, 104, 12, 1.1], [48, -22, 13, 1.8]].forEach((c, i) => {
      const s = el("span", "d6-chispa", i % 3 === 0 ? "✦" : i % 3 === 1 ? "♥" : "★"); s.style.setProperty("--x", c[0] + "%"); s.style.setProperty("--y", c[1] + "%"); s.style.setProperty("--s", c[2] + "px"); s.style.setProperty("--r", c[3] + "s"); s.style.setProperty("--d", 2 + (i % 3) * .5 + "s"); core.appendChild(s);
    });
    core.appendChild(el("span", "d6-play", "▶"));
  }
  let pend = false;
  const buscar = () => { pend = false; document.querySelectorAll(".scene-day-8 .diorama-core:not([data-d8])").forEach(decorar); };
  const vigilar = () => { if (!pend) { pend = true; requestAnimationFrame(buscar); } };
  if (window.MutationObserver) new MutationObserver(vigilar).observe(document.body, { childList: true, subtree: true });
  vigilar();

  const prev = FX.stopAll;
  FX.stopAll = function () { if (bub) { bub.remove(); bub = null; } if (musa) { musa.pause(); clearInterval(musaIv); } if (typeof prev === "function") return prev.apply(this, arguments); };
})();
