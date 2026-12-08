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

  /* =====================================================================
     1. 💌 EL SELLO (cuadrito central)
     ===================================================================== */
  FX.sello = function (fx) {
    const M = GS(fx), L = M.carta;
    const ov = abrirCapa("d8-sello", "Un sobre con sello de lacre");
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt));
    ov.appendChild(el("div", "d8-bg", '<i class="pared"></i><i class="cort"></i><i class="cort b"></i><i class="ventana"></i><b class="vela">🕯️</b><b class="vela b">🕯️</b><i class="mesa"></i>'));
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
    const ov = abrirCapa("d8-candados", "El puente de los candados"); const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov);
    ov.appendChild(el("div", "d8-bg", '<i class="est"></i><b class="luna">🌙</b><i class="agua"></i><i class="far" style="left:9%"></i><i class="far" style="left:48%"></i><i class="far" style="left:90%"></i><i class="reja"></i>'));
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
     3. 🕊️ PALOMAS MENSAJERAS
     ===================================================================== */
  FX.palomas = function (fx) {
    const L = G(fx, "palomas"), fin = G(fx, "palomasFinal"), TOTAL = 5;
    const ov = abrirCapa("d8-palomas", "Palomas mensajeras"); const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov);
    ov.appendChild(el("div", "d8-bg", '<i class="sol"></i><i class="nube"></i><i class="nube b"></i><i class="nube c"></i><i class="col"></i><i class="col b"></i>'));
    ov.appendChild(el("p", "d6-pista", "Toca el palomar para soltar una paloma 🕊️"));
    const pal = el("button", "d8-palomar", '<i class="techo"></i><i class="cuerpo"><b></b><b></b><b></b></i><i class="pata"></i><span class="cnt"></span>'); pal.type = "button"; pal.setAttribute("aria-label", "Soltar una paloma"); ov.appendChild(pal);
    const cnt = pal.querySelector(".cnt"); let enviadas = 0, leidas = 0, ok = true; alCerrar(() => { ok = false; });
    const marcador = () => { cnt.textContent = (TOTAL - enviadas) + " 🕊️"; };
    marcador();
    pal.addEventListener("click", () => {
      if (enviadas >= TOTAL) return; const idx = enviadas++; quitaPista(ov); marcador(); if (enviadas >= TOTAL) pal.classList.add("vacio");
      pal.classList.remove("sacude"); void pal.offsetWidth; pal.classList.add("sacude"); ruido(0, .5, 700, 2400, .1); tono(520, 0, .1, "sine", .04, 760); tono(700, .12, .12, "sine", .04, 980);
      const W = S.W, H = S.H, r = pal.getBoundingClientRect(), a = ov.getBoundingClientRect(), x0 = r.left - a.left + r.width / 2, y0 = r.top - a.top;
      const d = el("b", "d8-paj", "🕊️"); d.style.left = x0 + "px"; d.style.top = y0 + "px"; ov.appendChild(d);
      const yy = rnd(.14, .3) * H, dur = 5600;
      const an = d.animate([
        { transform: "translate(0,0) scale(.5) rotate(-10deg)", offset: 0 },
        { transform: `translate(${W * .22}px,${yy - y0 - 40}px) scale(1.1) rotate(8deg)`, offset: .3 },
        { transform: `translate(${W * .46}px,${yy - y0 + 10}px) scale(1.25) rotate(-6deg)`, offset: .52 },
        { transform: `translate(${W * .8}px,${yy - y0 - 50}px) scale(1.1) rotate(6deg)`, offset: .8 },
        { transform: `translate(${W * 1.1}px,${yy - y0 - 90}px) scale(.8) rotate(0)`, offset: 1 }
      ], { duration: dur, easing: "ease-in-out", fill: "forwards" });
      an.onfinish = () => d.remove(); alCerrar(() => { try { an.cancel(); } catch (e) {} });
      const estela = setInterval(() => { if (!ok || !d.isConnected) { clearInterval(estela); return; } const b = d.getBoundingClientRect(); S.sys.rise(b.left - a.left + b.width / 2, b.top - a.top + b.height / 2, "#fff4dd"); }, 150); alCerrar(() => clearInterval(estela));
      setTimeout(() => {
        if (!ok || !d.isConnected) return; const b = d.getBoundingClientRect(), ex = clamp(b.left - a.left + b.width / 2, 40, W - 40), ey = b.top - a.top + b.height / 2;
        const s = el("button", "d8-sobrec", "✉️"); s.type = "button"; s.setAttribute("aria-label", "Abrir el mensaje de la paloma"); s.style.cssText = `left:${ex}px;top:${ey}px;--ty:${(H * rnd(.42, .56) - ey).toFixed(0)}px;--sw:${rnd(-40, 40).toFixed(0)}px`;
        ov.appendChild(s); tono(1000, 0, .1, "triangle", .04, 1500); S.sys.burst(ex, ey, 30, ["#fff4dd", "#ffd98a"], 160, 40);
        s.addEventListener("click", () => {
          if (s.dataset.l) { di(L[idx % L.length]); return; } s.dataset.l = 1; s.classList.add("leido"); leidas++; const [x, y] = centro(ov, s);
          di(L[idx % L.length]); campanita(idx + 1); S.sys.burst(x, y, 60, COLS, 260, 60); onda(ov, x, y, "#ffd98a"); for (let k = 0; k < 4; k++) flota(ov, x + rnd(-30, 30), y, "♥", "#ff8fc7");
          if (leidas === TOTAL) esperar(ov, () => { di(fin); final(ov, S, ["🕊️", "♥", "✨", "💌", "🤍"]); }, 5200);
        });
      }, dur * .46);
    });
  };

  /* =====================================================================
     4. 🌹 LA ROSA BAJO EL CRISTAL
     ===================================================================== */
  FX.rosa = function (fx) {
    const L = G(fx, "rosa"), fin = G(fx, "rosaFinal");
    const ov = abrirCapa("d8-rosa", "Una rosa bajo una cúpula de cristal"); const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov);
    ov.appendChild(el("div", "d8-bg", '<i class="ventana"></i><i class="rayo"></i><i class="mesa"></i>'));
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
    const ov = abrirCapa("d8-tinta", "Tinta invisible"); const di = nar(ov);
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
    ov.appendChild(el("div", "d8-bg", '<i class="est"></i><b class="vela">🕯️</b><b class="vela b">🕯️</b><i class="estante"></i><i class="estante b"></i>'));
    const pista = el("p", "d6-pista", ""); ov.appendChild(pista); const cuenta = () => { pista.textContent = "Mueve la linterna 🔦 · secretos " + fijas + "/" + L.length; }; cuenta();
    const perg = el("div", "d8-perg", '<i class="mancha"></i><i class="mancha b"></i>'); ov.appendChild(perg);
    L.forEach((t, i) => { const e = el("p", "d8-inv", t); const p = POS[i % POS.length]; e.style.cssText = `left:${p[0]}%;top:${p[1]}%;--r:${(i % 2 ? 1.5 : -1.5)}deg`; marca(e, t); perg.appendChild(e); hall.push({ e, t: 0, fija: false }); });
    const pon = (e) => { const r = ov.getBoundingClientRect(); S.ptr.x = e.clientX - r.left; S.ptr.y = e.clientY - r.top; S.ptr.in = true; };
    ov.addEventListener("pointerdown", (e) => { pon(e); audio(); }); ov.addEventListener("pointermove", pon);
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
  FX.stopAll = function () { if (bub) { bub.remove(); bub = null; } if (typeof prev === "function") return prev.apply(this, arguments); };
})();
