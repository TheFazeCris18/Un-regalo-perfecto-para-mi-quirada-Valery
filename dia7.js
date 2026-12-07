/*
 * DÍA 7 · Una compañera de aventuras  (versión base: animaciones y dedicatorias; el contraste se afina después)
 *
 *   coreEffect  "mascota" → 🐥 Chispa, una criatura que te sigue con la mirada; la cuidas (🍪 🎵 🤗 🌙) y cada cuidado trae una dedicatoria
 *   propEffects "mapa"    → 🧭 mapa de aventuras: cada lugar que tocas guarda un plan para ustedes
 *               "globos"  → 🎈 globos que suben; al reventarlos sale una frase
 *               "galleta" → 🥠 galleta de la fortuna: se rompe y sale un papelito
 *               "abrazo"  → 🧸 mantén presionado el osito para darle un abrazo (3 abrazos, 3 frases)
 *   guestEffect "caine"   → Caine presenta el “espectáculo” con una frase por toque (si pones audios tuyos en effects.caineAudio, suenan en vez de la voz del navegador)
 *
 * Todo lo personal está marcado con [PERSONAL ...]: busca esa palabra en content.js y en este archivo (Ctrl+F) y cámbialo antes de entregar.
 *
 * Reutiliza las utilidades de dia6.js (window.ValeryFX._d6): por eso dia7.js va DESPUÉS de dia6.js en index.html.
 * Todos los textos se editan en content.js, día 7, propiedad "effects".
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia7.js: falta dia6.js"); return; }
  const { el, rnd, pick, clamp, TAU, COLS, tono, ruido, campanita, arpegio, whoosh, abrirCapa, narrador, lienzo, esperar, alCerrar, audio } = U;

  /* ------------------------------------------------------------ textos por defecto (se editan en content.js) */
  const DEF = {
    mascota: {
      saludo: "¡Hola, mi querida Valery! Soy Chispa, tu compañera de aventuras por hoy. Cuídame un ratito, ¿sí?",
      comer: ["¡Qué rico! Dicen que lo dulce sabe mejor cuando lo comparte alguien como tú.", "Mmm… hasta el postre más sencillo se disfruta más a tu lado."],
      bailar: ["¡Ritmo! Si bailaras tú, yo solo seguiría tus pasos, mi bella niña.", "Bailar contigo sería el mejor plan, aunque nos saliera todo chueco."],
      abrazo: ["Un abrazo de Chispa… y otro mucho más grande de parte de él, que te lo debe.", "Qué calentito. Así se siente estar cerca de ti."],
      dormir: ["Shhh… que descanse mi compañera de aventuras. Mañana habrá más sorpresas.", "Dulces sueños, mi bella niña. Yo cuido tu sonrisa mientras duermes."],
      final: "Chispa ya está feliz y dormidita, y yo también lo estoy de tenerte como compañera de aventuras. Gracias por cada día a tu lado, mi querida Valery. ♥"
    },
    mapa: ["[PERSONAL: cambia este plan por uno real de ustedes] Un mirador al atardecer: quiero ver cómo cambia el cielo mientras me cuentas tu día.", "[PERSONAL: cambia este plan por uno real de ustedes] Una heladería cualquiera: no importa el sabor, importa que sea contigo.", "[PERSONAL: cambia este plan por uno real de ustedes] Caminar por la orilla del mar, sin prisa, con el viento despeinándonos.", "[PERSONAL: cambia este plan por uno real de ustedes] Una feria, para reírnos de todo y ganarte un peluche, aunque no me salga a la primera.", "[PERSONAL: cambia este plan por uno real de ustedes] Una noche de estrellas, solo para quedarnos callados un rato y sentir que estamos bien."],
    mapaFinal: "Todos estos lugares son planes que guardo para ti, mi bella niña. Se irán cumpliendo uno por uno, a nuestro ritmo.",
    globos: ["Cada globo lleva un “gracias”: gracias por tu paciencia conmigo.", "Este se escapó con una verdad: me haces muy feliz.", "Si pudiera atar tus mejores momentos a un globo, no alcanzaría el cielo.", "Contigo hasta los días normales parecen cumpleaños.", "Que nada te baje el ánimo: vuela alto, mi bella niña.", "[PERSONAL: escribe aquí un recuerdo real de ustedes que quieras que salga en un globo, por ejemplo la primera vez que...]", "Y este último va cargado de besitos, shi. Atrápalo si puedes."],
    globosFinal: "Se fueron todos los globos, pero lo que siento por ti se queda aquí, bien amarrado. Te quiero mucho, mi querida Valery.",
    galleta: ["Hoy recibirás un mensaje de alguien que piensa mucho en ti.", "Tu sonrisa es la mejor señal de que vas por buen camino.", "Lo mejor de tu semana todavía no llega… pero ya está en camino.", "Eres más fuerte y capaz de lo que crees; yo lo vi en tu exposición.", "Quien te quiere de verdad te elegiría una y mil veces.", "[PERSONAL: escribe aquí un papelito con un recuerdo o una promesa solo de ustedes]", "Un abrazo te espera. No sé cuándo, pero te espera."],
    galletaFinal: "Se acabaron las galletitas, pero no mis ganas de sorprenderte, mi bella niña.",
    abrazo: ["Un abrazo vale más que mil palabras, y este va con todo mi cariño.", "Sigue sintiéndolo: así de fuerte es lo que siento cuando pienso en ti.", "Y este es el que se queda contigo para siempre, mi querida Valery."],
    abrazoFinal: "Abrazo guardado. Cuando nos veamos te lo entrego en persona, con intereses. ♥",
    recuerdo: { foto: "media/fotos/dia7-nosotros.jpg", frase: "[PERSONAL: escribe aquí la frase de tu recuerdo con Valery y pon la foto en media/fotos/dia7-nosotros.jpg]" },
    caineAudio: [],
    caine: ["¡Damas y caballeros, y mi querida Valery! ¡Bienvenida al día siete del espectáculo más importante de diciembre!", "Y ahora, con ustedes, la gran protagonista: ¡tú! Sí, tú. ¡Un aplauso para ella!", "Según mis cálculos, que jamás fallan, hoy sonreíste al menos tres veces. Y yo sé quién tuvo la culpa.", "Me pidieron anunciar algo importante: eres la compañera de aventuras favorita de cierta persona.", "¡Qué espectáculo! Y eso que todavía faltan diecisiete sorpresas más.", "Tras bambalinas me lo confesaron: te quieren muchísimo. ¡Fin del anuncio!", "[PERSONAL: escribe aquí un mensaje tuyo para que Caine se lo diga a Valery]", "Y recuerda, mi bella niña: este circo no tiene gracia si tú no estás."]
  };
  const G = (fx, k) => (fx && fx[k] != null && fx[k].length ? fx[k] : DEF[k]);
  /* los textos con [PERSONAL ...] se resaltan con un borde punteado para que no se te pasen; no se leen en voz alta */
  const marca = (n, t) => { if (n) n.classList.toggle("d7-pers", /\[PERSONAL/.test(t || "")); };
  const nar = (ov) => { const f = narrador(ov); return (t) => { f(t); marca(ov.querySelector(".d6-frase"), t); }; };
  function recuerdo(ov, R) {
    const c = el("div", "d6x-recuerdo", '<div class="d6x-pol"><img alt="Nosotros" src="' + R.foto + '"><p></p></div><button type="button" class="d6x-cerrar" aria-label="Cerrar">✕</button>');
    const im = c.querySelector("img"); im.onerror = () => { const d = el("div", "d7-sinfoto", "[PERSONAL: aquí va una foto de ustedes. Copia la foto a " + R.foto + "]"); im.replaceWith(d); };
    const p = c.querySelector("p"); p.textContent = R.frase; marca(p, R.frase); ov.appendChild(c); requestAnimationFrame(() => c.classList.add("in")); arpegio();
    c.querySelector(".d6x-cerrar").addEventListener("click", () => { c.classList.remove("in"); setTimeout(() => c.remove(), 500); });
  }
  const flota = (ov, x, y, t, c) => { const e = el("i", "d7-flota", t); e.style.cssText = `left:${x}px;top:${y}px;--dx:${rnd(-30, 30).toFixed(0)}px;${c ? "color:" + c : ""}`; ov.appendChild(e); setTimeout(() => e.remove(), 1700); };
  const centro = (ov, n) => { const a = ov.getBoundingClientRect(), b = n.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
  const onda = (ov, x, y, c) => { const e = el("i", "d7-onda"); e.style.cssText = `left:${x}px;top:${y}px;--c:${c || "#ffd98a"}`; ov.appendChild(e); setTimeout(() => e.remove(), 1300); };
  const flash = (ov, c) => { const e = el("i", "d7-flash"); if (c) e.style.background = c; ov.appendChild(e); setTimeout(() => e.remove(), 800); };
  const lluvia = (ov, em, n) => { for (let i = 0; i < n; i++) setTimeout(() => { if (!ov.isConnected) return; const e = el("i", "d7-cae", pick(em)); e.style.cssText = `left:${rnd(2, 94).toFixed(0)}%;font-size:${rnd(20, 40).toFixed(0)}px;--t:${rnd(2.6, 4.6).toFixed(1)}s;--r:${rnd(-50, 50).toFixed(0)}deg`; ov.appendChild(e); setTimeout(() => e.remove(), 5200); }, i * 90); };
  const PAL = [["#ff5e97", "#ffd98a", "#fff4dd"], ["#7ad7ff", "#b9a2ff", "#fff4dd"], ["#7ae7c7", "#ffd36b", "#fff4dd"]];
  const fuegos = (ov, S, n) => { for (let i = 0; i < (n || 6); i++) setTimeout(() => { if (!ov.isConnected) return; const x = S.W * rnd(.15, .85), y = S.H * rnd(.12, .42), pal = pick(PAL); onda(ov, x, y, pal[0]); S.sys.burst(x, y, 90, pal, 430, 70); S.sys.burst(x, y, 40, pal, 190, 40); ruido(0, .5, 2000, 300, .12, "bandpass"); tono(rnd(300, 600), 0, .3, "sine", .04, 80); }, i * 380); };
  const confeti = (S) => { const ov = S.cv.parentNode; fuegos(ov, S, 6); lluvia(ov, ["♥", "✨", "🎊", "⭐", "🎉"], 30); flash(ov, "rgba(255,240,200,.4)"); };

  /* =====================================================================
     1. 🐥 CHISPA (cuadrito central)
     ===================================================================== */
  FX.mascota = function (fx) {
    const M = Object.assign({}, DEF.mascota, (fx && fx.mascota) || {}), REC = Object.assign({}, DEF.recuerdo, (fx && fx.recuerdo) || {});
    const ov = abrirCapa("d7-mascota", "Chispa, tu compañera de aventuras");
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt));
    ov.appendChild(el("div", "d7-bg", '<i class="est"></i><i class="nub"></i><i class="nub b"></i><i class="sol"></i><i class="col"></i><i class="col b"></i><i class="arb"></i><i class="arb b"></i><i class="carp"></i><i class="suelo"></i><i class="ban"></i><i class="dsc"></i><i class="cielo-n"><b>🌙</b></i>'));
    const w = el("div", "d7-esc", '<div class="d7-sombra"></div><button type="button" class="d7-bicho" aria-label="Acariciar a Chispa"><i class="ant"></i><i class="oreja i"></i><i class="oreja d"></i><span class="cuerpo"><i class="ojo i"><b></b></i><i class="ojo d"><b></b></i><i class="mej i"></i><i class="mej d"></i><i class="boca"></i><i class="barriga"></i></span><i class="pie i"></i><i class="pie d"></i><em class="zz">z z z</em></button>');
    const acc = el("div", "d7-acciones", [["comer", "🍪", "Dar de comer"], ["bailar", "🎵", "Poner música"], ["abrazo", "🤗", "Abrazar"], ["dormir", "🌙", "Arropar"]].map((a) => `<button type="button" data-a="${a[0]}" aria-label="${a[2]}">${a[1]}</button>`).join(""));
    ov.append(w, acc); const di = nar(ov), bicho = w.querySelector(".d7-bicho");
    const MOODS = ["comer", "bailar", "abrazo", "dormir"], idx = {}, hechos = new Set(); let tm = 0, fin = false;
    esperar(ov, () => di(M.saludo), 500);
    ov.addEventListener("pointermove", (e) => { const [cx, cy] = centro(ov, bicho), r = ov.getBoundingClientRect(); bicho.style.setProperty("--ox", clamp((e.clientX - r.left - cx) / 40, -1, 1) * 5 + "px"); bicho.style.setProperty("--oy", clamp((e.clientY - r.top - cy) / 40, -1, 1) * 4 + "px"); });
    bicho.addEventListener("click", () => { bicho.classList.remove("boing"); void bicho.offsetWidth; bicho.classList.add("boing"); const [x, y] = centro(ov, bicho); flota(ov, x, y - 70, "♥", "#ff8fc7"); tono(660, 0, .12, "triangle", .05, 990); });
    acc.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const a = b.dataset.a; MOODS.forEach((m) => bicho.classList.remove("m-" + m)); void bicho.offsetWidth; bicho.classList.add("m-" + a);
      clearTimeout(tm); tm = setTimeout(() => bicho.classList.remove("m-" + a), a === "dormir" ? 5200 : 3600); alCerrar(() => clearTimeout(tm));
      const L = M[a], i = (idx[a] = (idx[a] || 0)); idx[a]++; di(L[i % L.length]); hechos.add(a);
      const [x, y] = centro(ov, bicho), em = { comer: "🍪", bailar: "♪", abrazo: "♥", dormir: "💤" }[a];
      for (let k = 0; k < 6; k++) setTimeout(() => flota(ov, x + rnd(-60, 60), y - 30, em), k * 130);
      S.sys.burst(x, y, 60, COLS, 260, 60); onda(ov, x, y, pick(COLS));
      if (a === "bailar") { ov.classList.add("es-disco"); flash(ov, "rgba(255,255,255,.35)"); for (let k = 0; k < 9; k++) setTimeout(() => { if (!ov.isConnected) return; const px = S.W * rnd(.1, .9), py = S.H * rnd(.15, .5); S.sys.burst(px, py, 34, COLS, 280, 40); onda(ov, px, py, pick(COLS)); }, k * 380); setTimeout(() => ov.classList.remove("es-disco"), 3800); }
      if (a === "comer") lluvia(ov, ["🍪", "🍩", "🧁", "🍰", "🍓"], 16);
      if (a === "abrazo") { [0, 1, 2].forEach((k) => setTimeout(() => onda(ov, x, y, "#ff8fc7"), k * 220)); lluvia(ov, ["💗", "💖", "♥"], 18); flash(ov, "rgba(255,143,199,.3)"); }
      if (a === "dormir") { ov.classList.add("es-noche"); for (let k = 0; k < 16; k++) setTimeout(() => { if (ov.isConnected) S.sys.rise(rnd(0, S.W), S.H * rnd(.4, .85), "#d9ff9a"); }, k * 300); setTimeout(() => ov.classList.remove("es-noche"), 5400); }
      if (a === "comer") { tono(520, 0, .08, "square", .03, 300); tono(420, .12, .08, "square", .03, 260); }
      if (a === "bailar") [0, 2, 4, 2, 4, 5, 4, 2].forEach((n, k) => tono([523.25, 587.33, 659.25, 783.99, 880, 1046.5][n], k * .22, .3, "triangle", .05));
      if (a === "abrazo") arpegio(); if (a === "dormir") [392, 330, 262].forEach((f, k) => tono(f, k * .5, 1.4, "sine", .05));
      if (hechos.size === 4 && !fin) { fin = true; esperar(ov, () => { di(M.final); confeti(S, 60); arpegio(); const rb = el("div", "d6-btns on", '<button type="button" class="d6-btn">📷 Ver nuestro recuerdo</button>'); ov.appendChild(rb); rb.querySelector("button").addEventListener("click", () => recuerdo(ov, REC)); }, 5200); }
    });
  };

  /* =====================================================================
     2. 🧭 MAPA DE AVENTURAS
     ===================================================================== */
  FX.mapa = function (fx) {
    const L = G(fx, "mapa"), fin = G(fx, "mapaFinal"), PIN = [["🏖️", 18, 72], ["🌅", 36, 40], ["💬", 62, 66], ["🌇", 80, 32], ["💗", 52, 14]];
    const ov = abrirCapa("d7-mapa", "Mapa de aventuras"); const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov);
    ov.appendChild(el("p", "d6-pista", "Toca cada lugar del mapa… 🧭"));
    ov.appendChild(el("div", "d7-bg", '<i class="est"></i><i class="olas"></i><i class="olas b"></i><b class="barco">⛵</b><b class="barco b">🐋</b>'));
    const w = el("div", "d7-hoja", '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="isla" d="M6 60Q10 48 24 52 34 56 30 70 20 88 8 82Z"/><path class="isla" d="M58 78Q70 70 86 74 96 80 90 92 74 98 60 92Z"/><path class="ruta" d="M18 72Q22 54 36 40T62 66T80 32T52 14"/></svg><div class="pines"></div><i class="d7-ch">🐥</i><i class="rosa">🧭</i>');
    ov.appendChild(w); const pines = w.querySelector(".pines"), ch = w.querySelector(".d7-ch"); let vistos = 0;
    ch.style.left = "10%"; ch.style.top = "86%";
    PIN.forEach((p, i) => { const b = el("button", "d7-pin", p[0]); b.type = "button"; b.style.cssText = `left:${p[1]}%;top:${p[2]}%;--r:${(i * .4).toFixed(1)}s`; b.setAttribute("aria-label", "Lugar " + (i + 1));
      b.addEventListener("click", () => { if (b.classList.contains("v")) { di(L[i % L.length]); return; } b.classList.add("v"); vistos++; ch.style.left = p[1] + "%"; ch.style.top = p[2] - 7 + "%"; ch.classList.remove("salta"); void ch.offsetWidth; ch.classList.add("salta");
        ov.querySelector(".d6-pista").classList.add("off"); di(L[i % L.length]); campanita(i); const [x, y] = centro(ov, b); S.sys.burst(x, y, 70, COLS, 260, 50); onda(ov, x, y, "#ffd36b"); flota(ov, x, y - 44, "🚩"); w.querySelector(".ruta").classList.add("glow");
        if (vistos === PIN.length) esperar(ov, () => { di(fin); confeti(S, 60); arpegio(); }, 5200); });
      pines.appendChild(b); });
  };

  /* =====================================================================
     3. 🎈 GLOBOS
     ===================================================================== */
  FX.globos = function (fx) {
    const L = G(fx, "globos"), fin = G(fx, "globosFinal"), CG = ["#ff6f9f", "#ffd36b", "#7ad7ff", "#b9a2ff", "#7ae7c7", "#ff9a6b"];
    const ov = abrirCapa("d7-globos", "Globos con mensajes"); const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov);
    ov.appendChild(el("div", "d7-bg", '<i class="sol"></i><i class="nu"></i><i class="nu b"></i><i class="nu c"></i><b class="pj">🕊️</b><b class="pj b">🐦</b><i class="col"></i><i class="col b"></i>')); ov.appendChild(el("p", "d6-pista", "Revienta los globos 🎈"));
    const cielo = el("div", "d7-cielo"); ov.appendChild(cielo); let n = 0, vivos = 0, nn = 0, ok = true; alCerrar(() => { ok = false; });
    function nace() {
      if (!ok || vivos >= 9 || document.hidden) return; vivos++;
      const g = el("button", "d7-globo", "<i></i>"); g.type = "button"; g.setAttribute("aria-label", "Globo"); g.style.cssText = `left:${rnd(6, 86).toFixed(0)}%;--c:${pick(CG)};--t:${rnd(7, 11).toFixed(1)}s;--s:${rnd(.85, 1.15).toFixed(2)};--m:${rnd(-30, 30).toFixed(0)}px`;
      if (++nn % 7 === 0) { g.dataset.oro = 1; g.classList.add("oro"); g.style.setProperty("--c", "#ffd24d"); }
      g.addEventListener("animationend", () => { g.remove(); vivos--; });
      g.addEventListener("pointerdown", (e) => { e.preventDefault(); if (g.dataset.p) return; g.dataset.p = 1; const [x, y] = centro(ov, g); g.remove(); vivos--;
        S.sys.burst(x, y, 60, [g.style.getPropertyValue("--c"), "#fff4dd", "#ffd36b"], 320, 140); onda(ov, x, y, g.style.getPropertyValue("--c")); if (g.dataset.oro) { lluvia(ov, ["💛", "✨", "🌟", "💗"], 26); flash(ov, "rgba(255,220,120,.4)"); arpegio(); } tono(rnd(500, 800), 0, .08, "square", .04, 120); ruido(0, .12, 3000, 900, .1, "highpass");
        ov.querySelector(".d6-pista").classList.add("off"); const txt = L[n % L.length]; n++; di(txt); for (let k = 0; k < 4; k++) flota(ov, x + rnd(-30, 30), y, "♥", "#ff8fc7");
        if (n === L.length) esperar(ov, () => { di(fin); confeti(S, 70); arpegio(); }, 5200); });
      cielo.appendChild(g);
    }
    for (let i = 0; i < 4; i++) setTimeout(nace, i * 350); const iv = setInterval(nace, 900); alCerrar(() => clearInterval(iv));
  };

  /* =====================================================================
     4. 🥠 GALLETA DE LA FORTUNA
     ===================================================================== */
  FX.galleta = function (fx) {
    const L = G(fx, "galleta"), fin = G(fx, "galletaFinal"), REC = Object.assign({}, DEF.recuerdo, (fx && fx.recuerdo) || {});
    const ov = abrirCapa("d7-galleta", "Galleta de la fortuna"); const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt));
    ov.appendChild(el("div", "d7-bg", '<i class="bk"></i><i class="bk b"></i><i class="bk c"></i><i class="luces"></i><b class="fa" style="left:7%;--h:26px">🏮</b><b class="fa" style="left:30%;--h:70px;animation-delay:-1s">🏮</b><b class="fa" style="left:66%;--h:48px;animation-delay:-2s">🏮</b><b class="fa" style="left:88%;--h:20px;animation-delay:-.5s">🏮</b><i class="mesa"></i><b class="taza">☕</b><i class="hum" style="right:11%"></i><i class="hum" style="right:9%;animation-delay:-1.4s"></i><i class="hum" style="right:13%;animation-delay:-2.6s"></i>')); ov.appendChild(el("p", "d6-pista", "Toca la galletita para abrirla 🥠"));
    const w = el("div", "d7-esc2", '<button type="button" class="d7-gal" aria-label="Romper la galleta">🥠</button><div class="d7-papel" aria-live="polite"><p></p></div>'); ov.appendChild(w);
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">🥠 Otra galletita</button>'); ov.appendChild(btns);
    const gal = w.querySelector(".d7-gal"), pap = w.querySelector(".d7-papel"); let n = 0, abierta = false;
    gal.addEventListener("click", () => { if (abierta) return; abierta = true; ov.querySelector(".d6-pista").classList.add("off"); gal.classList.add("rompe"); const [x, y] = centro(ov, gal);
      ruido(0, .1, 2800, 1200, .1, "highpass"); tono(880, .05, .12, "triangle", .05, 1320); S.sys.burst(x, y, 70, ["#e8b46a", "#ffd98a", "#fff4dd", "#ff8fc7"], 300, 200); flash(ov, "rgba(255,220,140,.35)"); onda(ov, x, y, "#ffd98a"); lluvia(ov, ["✨", "⭐"], 12);
      const ultima = n >= L.length; const tx = ultima ? fin : L[n]; pap.querySelector("p").textContent = tx; marca(pap, tx); n++; pap.classList.add("on"); campanita(n); esperar(ov, () => { if (!ultima) btns.classList.add("on"); else { confeti(S, 40); btns.innerHTML = '<button type="button" class="d6-btn">📷 Ver nuestro recuerdo</button>'; btns.querySelector("button").addEventListener("click", () => recuerdo(ov, REC)); btns.classList.add("on"); } }, 1200); });
    btns.querySelector("button").addEventListener("click", () => { btns.classList.remove("on"); pap.classList.remove("on"); gal.classList.remove("rompe"); void gal.offsetWidth; gal.classList.add("nueva"); abierta = false; if (n >= L.length) { btns.querySelector("button").textContent = "🥠 La última galletita"; } });
  };

  /* =====================================================================
     5. 🧸 ABRAZO (mantén presionado)
     ===================================================================== */
  FX.abrazo = function (fx) {
    const L = G(fx, "abrazo"), fin = G(fx, "abrazoFinal");
    let hold = false, p = 0, n = 0, listo = true, nieve = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(1, 2.8), v: rnd(.02, .07), o: rnd(0, 6) }));
    const ov = abrirCapa("d7-abrazo", "Un abrazo"); const di = nar(ov);
    ov.appendChild(el("div", "d7-bg", '<i class="vent"></i><b class="luna">🌙</b><i class="guir"></i><i class="piso"></i><i class="luz"></i><b class="fuego">🔥</b><b class="fuego b">🔥</b><b class="fuego c">🔥</b>')); ov.appendChild(el("p", "d6-pista", "Mantén presionado el osito para abrazarlo 🤗"));
    const w = el("div", "d7-esc2", '<div class="d7-anillo"></div><button type="button" class="d7-cor" aria-label="Mantén presionado el osito para abrazarlo">🧸</button>'); ov.appendChild(w);
    const anillo = w.querySelector(".d7-anillo"), cor = w.querySelector(".d7-cor");
    const S = lienzo(ov, (cx, dt, t) => {
      cx.fillStyle = "rgba(255,255,255,.8)"; nieve.forEach((f) => { f.y += f.v * dt; if (f.y > 1) { f.y = -.02; f.x = Math.random(); } cx.beginPath(); cx.arc((f.x + Math.sin(t + f.o) * .015) * S.W, f.y * S.H, f.r, 0, TAU); cx.fill(); });
      p = clamp(p + (hold && listo ? dt / 2.2 : -dt / 1.2), 0, 1); ov.classList.toggle("calor", p > .05); cor.classList.toggle("tiembla", p > .6 && p < 1); anillo.style.setProperty("--p", (p * 360).toFixed(0) + "deg"); cor.style.transform = `scale(${1 + p * .25 + Math.sin(t * (4 + p * 10)) * .03 * (.4 + p)})`;
      if (p > 0 && hold && listo && Math.random() < p * .5) { const [x, y] = centro(ov, cor); S.sys.rise(x + rnd(-50, 50), y + 30, "#ff8fc7"); }
      S.sys.draw(cx, dt);
      if (p >= 1 && listo) { listo = false; hold = false; abraza(); }
    });
    function abraza() {
      const [x, y] = centro(ov, cor); S.sys.burst(x, y, 90, ["#ff8fc7", "#ffd98a", "#fff4dd", "#ff5e97"], 320, 60); arpegio(); for (let k = 0; k < 7; k++) setTimeout(() => flota(ov, x + rnd(-80, 80), y, "♥", "#ff8fc7"), k * 100);
      [0, 1, 2].forEach((k) => setTimeout(() => onda(ov, x, y, "#ff8fc7"), k * 200)); lluvia(ov, ["💗", "♥", "✨"], 22); flash(ov, "rgba(255,143,199,.35)");
      cor.classList.remove("apreta"); void cor.offsetWidth; cor.classList.add("apreta"); ov.querySelector(".d6-pista").classList.add("off");
      const ultima = n === L.length - 1; di(L[Math.min(n, L.length - 1)]); n++;
      if (ultima) esperar(ov, () => { di(fin); confeti(S, 60); }, 5200); else esperar(ov, () => { listo = true; }, 1400);
    }
    const dn = (e) => { e.preventDefault(); hold = true; audio(); }, up = () => { hold = false; };
    cor.addEventListener("pointerdown", dn); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); alCerrar(() => { window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); });
  };

  /* =====================================================================
     6. 🎩 CAINE (invitado)
     ===================================================================== */
  let cai = null, ci = 0;
  FX.caine = function (fx, guestBtn) {
    const L = G(fx, "caine");
    if (guestBtn) { guestBtn.classList.remove("guest-greet"); void guestBtn.offsetWidth; guestBtn.classList.add("guest-greet"); }
    if (!cai) {
      const img = guestBtn && guestBtn.querySelector("img"), src = img ? img.getAttribute("src") : "media/personajes/cameos/caine.svg";
      cai = el("div", "d6-zoo d7-caine", '<button type="button" class="d6-zoo-x" aria-label="Cerrar a Caine">✕</button><div class="d6-zoo-av"><img alt="Caine" src="' + src + '"></div><div class="d6-zoo-t"><b>Caine</b><p aria-live="polite"></p><small>toca a Caine para el siguiente número</small></div>');
      cai.querySelector("img").onerror = function () { this.replaceWith(document.createTextNode("🎩")); };
      cai.querySelector(".d6-zoo-x").addEventListener("click", () => { cai.classList.remove("in"); const z = cai; cai = null; if (window.speechSynthesis) window.speechSynthesis.cancel(); setTimeout(() => z.remove(), 600); });
      document.body.appendChild(cai); requestAnimationFrame(() => cai && cai.classList.add("in")); ci = 0;
    }
    const k = ci++ % L.length, txt = L[k], aud = fx && fx.caineAudio && fx.caineAudio[k]; cai.querySelector("p").textContent = txt; marca(cai, txt); audio(); tono(392, 0, .12, "triangle", .05); tono(523, .1, .12, "triangle", .05); tono(784, .2, .3, "triangle", .05);
    for (let i = 0; i < 5; i++) { const s = el("i", "d6-zoo-chispa", pick(["✨", "🎩", "🎪", "🎈", "⭐"])), r = cai.getBoundingClientRect(); s.style.left = r.left + 40 + rnd(0, 40) + "px"; s.style.top = r.top + 10 + "px"; s.style.setProperty("--dx", rnd(-40, 60) + "px"); document.body.appendChild(s); setTimeout(() => s.remove(), 1500); }
    if (!U.silencio() && aud) { try { if (window.speechSynthesis) window.speechSynthesis.cancel(); if (cai.__a) cai.__a.pause(); cai.__a = new Audio(aud); cai.__a.play().catch(() => {}); } catch (e) {} }
    else if (!U.silencio() && !/\[PERSONAL/.test(txt) && "speechSynthesis" in window) { try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = "es-PE"; u.pitch = 1.15; u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) {} }
  };

  /* =====================================================================
     7. ESCENA EN REPOSO: el cuadrito central brilla (sin tocar app.js)
     ===================================================================== */
  function decorar(core) {
    if (core.hasAttribute("data-d7")) return; core.setAttribute("data-d7", "1");
    const icono = (core.textContent || "").trim() || "🐥"; core.textContent = "";
    core.append(el("span", "d6-rayos"), el("span", "d6-aro"), el("span", "d6-brillo"), el("span", "d6-emoji", icono));
    [[-14, 6, 15, 0], [96, 0, 12, .7], [102, 52, 16, 1.4], [-18, 60, 11, 2], [88, 96, 14, .3], [8, 104, 12, 1.1], [48, -22, 13, 1.8]].forEach((c, i) => {
      const s = el("span", "d6-chispa", i % 3 === 0 ? "✦" : i % 3 === 1 ? "♥" : "★"); s.style.setProperty("--x", c[0] + "%"); s.style.setProperty("--y", c[1] + "%"); s.style.setProperty("--s", c[2] + "px"); s.style.setProperty("--r", c[3] + "s"); s.style.setProperty("--d", 2 + (i % 3) * .5 + "s"); core.appendChild(s);
    });
    core.appendChild(el("span", "d6-play", "▶"));
  }
  let pend = false;
  const buscar = () => { pend = false; document.querySelectorAll(".scene-day-7 .diorama-core:not([data-d7])").forEach(decorar); };
  const vigilar = () => { if (!pend) { pend = true; requestAnimationFrame(buscar); } };
  if (window.MutationObserver) new MutationObserver(vigilar).observe(document.body, { childList: true, subtree: true });
  vigilar();

  const prev = FX.stopAll;
  FX.stopAll = function () { if (cai) { cai.remove(); cai = null; } if (typeof prev === "function") return prev.apply(this, arguments); };
})();
