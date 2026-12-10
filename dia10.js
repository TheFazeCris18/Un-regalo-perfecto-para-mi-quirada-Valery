/*
 * DÍA 10 · Constelación de buenos deseos — «Jardín de buganvilias bajo las estrellas»   (VERSIÓN BASE)
 *
 *   coreEffect  "telescopio"      → 🔭 telescopio de recuerdos: arrastras el telescopio por el cielo y encuentras 4 constelaciones con
 *                                    nombre propio (la de la playa, la del cine, la de las risas, la del 4 de diciembre); cada una
 *                                    se dibuja y cuenta un recuerdo
 *   propEffects "ramaFlorece"     → 🌸 una rama desnuda: al tocarla brotan buganvilias poco a poco; cada flor guarda un mensaje y al abrirla caen pétalos
 *               "cielo4dic"       → 🌌 mapa del cielo de Lima la noche del 4 de diciembre, con estrellas reales (posición calculada) y la luna de ese día
 *               "petalosFoto"     → 🌿 la foto de las buganvilias tapada por pétalos: pasa el dedo como si limpiaras una ventana empañada
 *               "corazonCancion"  → 🎶 un corazón de pétalos que late al ritmo de la canción «Estoy enamorado» (pieza final)
 *
 * Canción de fondo en todas las animaciones (content.js > día 10 > effects > "musica") y la foto como portada de la escena
 * (content.js > día 10 > effects > "foto"). Todos los textos se editan en content.js, día 10, propiedad "effects".
 * Reutiliza las utilidades de dia6.js (window.ValeryFX._d6) y clases de dia7.css / dia8.css: va DESPUÉS de dia9.js en index.html.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia10.js: falta dia6.js"); return; }
  const { el, rnd, pick, clamp, TAU, tono, ruido, campanita, arpegio, whoosh, abrirCapa, narrador, lienzo, esperar, alCerrar, audio } = U;

  /* ------------------------------------------------------------ rutas por defecto (se cambian en content.js > día 10 > effects) */
  const MUSICA = "media/musica/estoy-enamorado-dia10.mp3";   /* ← copia aquí «Estoy enamorado» */
  const RESPALDO = "media/musica/musica-suave.mp3";           /* si falta la canción, suena esta */
  const FOTO = "media/fotos/dia10-buganvilias.jpg";            /* ← copia aquí la foto de Valery con las buganvilias */

  /* ------------------------------------------------------------ textos por defecto (se editan en content.js) */
  const DEF = {
    rama: [
      "Una rama desnuda también guarda flores: solo necesita que alguien la toque con cariño.",
      "Así floreciste en mi vida: poquito a poquito, y de pronto todo se llenó de color.",
      "Las buganvilias crecen donde hay sol y paciencia. Contigo aprendí a tener las dos.",
      "[PERSONAL: cuándo y dónde fue la foto de las buganvilias, y qué recuerdas de ese momento]",
      "Mientras tú mirabas las flores, yo pensaba que la más bonita del jardín eras tú.",
      "Gracias por llenar de color mis días, mi bella niña."
    ],
    ramaFinal: "La rama ya no está desnuda… y mi corazón tampoco, desde que llegaste tú. ♥",
    telescopio: [
      { nombre: "La de la playa", texto: "Aquella tarde en la playa, con Ronal y Toñito, caminando a tu lado mientras caía el atardecer. Ese día se quedó guardado en mi corazón." },
      { nombre: "La del cine", texto: "La noche del cine en Halloween: yo veía la película, pero más me gustaba ver tus reacciones y a los niños disfrazados, sobre todo al del dinosaurio." },
      { nombre: "La de las risas", texto: "Esos días cualquiera en que nos reíamos de la nada. Hasta preparar el debate y estudiar por Meet contigo se volvió algo que me gustaba esperar." },
      { nombre: "La del 4 de diciembre", texto: "El 4 de diciembre, a las 3:04 de la tarde, aceptaste ser mi enamorada. Me puse tan emotivo que lloré antes de tiempo, y desde entonces abrazarte y agarrar tu mano son mis lugares favoritos." }
    ],
    telescopioFinal: "Cuatro constelaciones, ninguna igual a otra, y en el centro de todas estás tú. ♥",
    cielo: "A las 3:04 de la tarde dijiste que sí. Así se veía el cielo esa noche.",
    cieloFinal: "Estas eran las estrellas sobre Lima esa noche, la del día en que dijiste que sí. ♥",
    petalosPista: "Pasa el dedo para quitar los pétalos 🌸",
    petalosTexto: "[PERSONAL: cuándo y dónde se tomó esta foto y qué recuerdas de ese momento]",
    corazon: [
      "Mi corazón tiene un ritmo nuevo desde que estás en mi vida.",
      "Late más rápido cuando agarro tu mano.",
      "Cada pétalo es un día contigo.",
      "Esta canción es lo que siento cuando te veo sonreír.",
      "Estoy enamorado de ti, mi querida Valery."
    ],
    corazonFinal: "Te quiero muchísimo, mi bella niña. ♥"
  };
  const G = (fx, k) => (fx && fx[k] != null && fx[k].length ? fx[k] : DEF[k]);

  /* ------------------------------------------------------------ 🎵 canción de fondo del día 10
     Suena en todas las animaciones, sigue donde iba al pasar de una a otra y baja al cerrar. Respeta 🔊/🔇. */
  let musa = null, musaIv = 0, volMeta = .38, an = null;
  function musica(fx, vol) {
    try {
      volMeta = vol || .38;
      const src = (fx && typeof fx.musica === "string" && fx.musica) || MUSICA;
      if (!musa || musa.__orig !== src) {
        if (musa) musa.pause();
        musa = new Audio(src); musa.__orig = src; musa.loop = true; musa.preload = "auto"; musa.volume = 0;
        musa.addEventListener("error", () => { if (musa && musa.src.indexOf(RESPALDO) < 0) { musa.src = RESPALDO; musa.play().catch(() => {}); } });
      }
      document.querySelectorAll("audio, video").forEach((m) => { if (m !== musa && !m.paused) { try { m.pause(); } catch (e) {} } });
      if (!U.silencio()) musa.play().catch(() => {});
      clearInterval(musaIv);
      musaIv = setInterval(() => {
        const abierta = !!document.querySelector('.d6-ov[class*="d10-"]:not(.sale)'), meta = abierta && !U.silencio() ? volMeta : 0;
        musa.volume = clamp(musa.volume + Math.sign(meta - musa.volume) * Math.min(Math.abs(meta - musa.volume), meta ? .02 : .035), 0, 1);
        if (meta > 0 && musa.paused) musa.play().catch(() => {});
        if (meta === 0 && musa.volume <= .001) { musa.pause(); if (!abierta) clearInterval(musaIv); }
      }, 120);
    } catch (e) {}
  }
  /* analizador de graves (solo con servidor http; con archivo local se usa un ritmo fijo) */
  function analizador() {
    if (an && an.el === musa) return an; an = null;
    if (!musa || !/^https?:/.test(location.protocol)) return null;
    try { const a = audio(), s = a.createMediaElementSource(musa), n = a.createAnalyser(); n.fftSize = 256; s.connect(n); n.connect(a.destination); an = { n, buf: new Uint8Array(n.frequencyBinCount), el: musa, med: 0 }; } catch (e) { an = null; }
    return an;
  }

  /* ------------------------------------------------------------ piezas comunes */
  const marca = (n, t) => { if (n) n.classList.toggle("d7-pers", /\[PERSONAL/.test(t || "")); };
  const nar = (ov) => { const f = narrador(ov); return (t) => { f(t); marca(ov.querySelector(".d6-frase"), t); }; };
  const flota = (ov, x, y, t, c) => { const e = el("i", "d7-flota", t); e.style.cssText = `left:${x}px;top:${y}px;--dx:${rnd(-30, 30).toFixed(0)}px;${c ? "color:" + c : ""}`; ov.appendChild(e); setTimeout(() => e.remove(), 1700); };
  const onda = (ov, x, y, c) => { const e = el("i", "d7-onda"); e.style.cssText = `left:${x}px;top:${y}px;--c:${c || "#ffd98a"}`; ov.appendChild(e); setTimeout(() => e.remove(), 1300); };
  const centro = (ov, n) => { const a = ov.getBoundingClientRect(), b = n.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
  const PAL = [["#ff5e97", "#ffd98a", "#fff4dd"], ["#ff8fc7", "#c3a6ff", "#fff4dd"], ["#e83e8c", "#ffb3d9", "#fff4dd"], ["#8fe0ff", "#c3a6ff", "#fff4dd"]];
  const fuegos = (ov, S, n) => { for (let i = 0; i < (n || 6); i++) setTimeout(() => { if (!ov.isConnected) return; const x = S.W * rnd(.15, .85), y = S.H * rnd(.12, .42), pal = pick(PAL); onda(ov, x, y, pal[0]); S.sys.burst(x, y, 90, pal, 430, 70); S.sys.burst(x, y, 40, pal, 190, 40); ruido(0, .5, 2000, 300, .12, "bandpass"); tono(rnd(300, 600), 0, .3, "sine", .04, 80); }, i * 380); };
  const motas = (ov, S, col) => { const iv = setInterval(() => { if (!document.hidden && ov.isConnected) S.sys.rise(rnd(0, S.W), S.H * rnd(.55, .95), col || "#ffb3d9"); }, 420); alCerrar(() => clearInterval(iv)); };
  const quitaPista = (ov) => { const p = ov.querySelector(".d6-pista"); if (p) p.classList.add("off"); };

  /* pétalos de buganvilia que caen (CSS) */
  const PET = ["#e0143c", "#d81b4a", "#f0305a", "#c2123a", "#ff4d6d", "#e8336d"];
  function petalo(ov, x, y) {
    if (ov.querySelectorAll(".d10-petalo").length > 70) return;
    const p = el("i", "d10-petalo"), dy = Math.max(120, ov.clientHeight - y + 40), t = rnd(2.6, 4.4);
    p.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--c:${pick(PET)};--s:${rnd(11, 20).toFixed(0)}px;--dx:${rnd(-90, 90).toFixed(0)}px;--dy:${dy.toFixed(0)}px;--r:${rnd(-420, 420).toFixed(0)}deg;--t:${t.toFixed(1)}s`;
    ov.appendChild(p); setTimeout(() => p.remove(), t * 1000 + 200);
  }
  const lluviaPetalos = (ov, n) => { for (let i = 0; i < n; i++) setTimeout(() => { if (ov.isConnected) petalo(ov, rnd(0, ov.clientWidth), -24); }, i * 70); };

  /* contador de avance (puntitos que se encienden) */
  function prog(ov, N, ic) { const p = el("div", "d10-prog"); for (let i = 0; i < N; i++) p.appendChild(el("i", "", ic)); ov.appendChild(p); return (n) => { [...p.children].forEach((c, i) => { if (i < n && !c.classList.contains("on")) { c.classList.add("on"); } }); p.classList.toggle("listo", n >= N); }; }

  /* al tocar la pantalla: florecitas */
  let ultToque = 0;
  function toques(ov) {
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, .d6-x, .d6-snd")) return;
      const t = performance.now(); if (t - ultToque < 160) return; ultToque = t;
      const r = ov.getBoundingClientRect();
      for (let i = 0; i < 3; i++) flota(ov, e.clientX - r.left + rnd(-14, 14), e.clientY - r.top + rnd(-10, 10), pick(["🌸", "✿", "💗", "✨"]));
    });
  }
  const FONDO = {
    rama: '<i class="est"></i><i class="bokeh"></i><i class="bokeh b"></i><i class="vin"></i>',
    foto: '<i class="est"></i><i class="bokeh"></i><i class="bokeh b"></i><i class="vin"></i>',
    corazon: '<i class="est"></i><i class="anillo"></i><i class="anillo b"></i><i class="vin"></i>'
  };
  function capa(fx, clase, aria, vol) {
    const ov = abrirCapa(clase, aria); musica(fx, vol);
    const tipo = (clase.match(/d10-(\w+)/) || [])[1];
    if (FONDO[tipo]) ov.appendChild(el("div", "d8-bg d10-bg", FONDO[tipo]));
    toques(ov); return ov;
  }

  /* =====================================================================
     1. 🔭 EL TELESCOPIO DE RECUERDOS (cuadrito central)
     ===================================================================== */
  const FORMAS = [
    { p: [[-.15, .04], [-.08, -.03], [0, .04], [.08, -.03], [.15, .04], [0, -.13]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]] },                                   /* olas y sol */
    { p: [[-.09, -.12], [.12, 0], [-.09, .12], [-.16, 0]], l: [[0, 1], [1, 2], [2, 0], [3, 0], [3, 2]] },                                                           /* proyector */
    { p: [[-.15, -.03], [-.1, .04], [-.04, .08], [.04, .08], [.1, .04], [.15, -.03], [-.07, -.11], [.07, -.11]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },      /* sonrisa */
    { p: [[0, .14], [-.15, -.01], [-.11, -.11], [-.04, -.12], [0, -.05], [.04, -.12], [.11, -.11], [.15, -.01]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]] } /* corazón */
  ];
  const CEN = [[.27, .28], [.73, .27], [.3, .5], [.7, .49]];

  FX.telescopio = function (fx) {
    const L = G(fx, "telescopio"), fin = G(fx, "telescopioFinal"), N = FORMAS.length;
    const ov = capa(fx, "d10-tel", "Telescopio de recuerdos"); let ok = true; alCerrar(() => { ok = false; });
    const di = nar(ov), pr = prog(ov, N, "✦");
    ov.appendChild(el("p", "d6-pista", "Arrastra el telescopio por el cielo 🔭 y busca las constelaciones"));
    const fondo = [...Array(150)].map(() => ({ x: Math.random(), y: Math.random(), r: rnd(.4, 1.5), f: rnd(0, TAU), v: rnd(.6, 2.2) }));
    const hecha = [false, false, false, false], foc = [0, 0, 0, 0], t0 = [0, 0, 0, 0]; let n = 0, lx = null, ly = null, ahora = 0;
    const S = lienzo(ov, (cx, dt, t, S) => {
      ahora = t; const W = S.W, H = S.H, s = Math.min(W, H * .8), R = clamp(Math.min(W, H) * .19, 66, 120), Z = 1.7;
      if (lx == null) { lx = W / 2; ly = H * .46; }
      const tx = S.ptr.in ? S.ptr.x : W / 2 + Math.sin(t * .5) * W * .28, ty = S.ptr.in ? S.ptr.y : H * .42 + Math.cos(t * .37) * H * .12, k = 1 - Math.pow(.0008, dt);
      lx += (tx - lx) * k; ly += (ty - ly) * k;
      const pos = (i, j) => [CEN[i][0] * W + FORMAS[i].p[j][0] * s, CEN[i][1] * H + FORMAS[i].p[j][1] * s];
      const cielo = (mag) => {
        fondo.forEach((e) => { cx.globalAlpha = (.3 + .7 * Math.abs(Math.sin(t * e.v + e.f))) * (mag ? 1 : .85); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(e.x * W, e.y * H, e.r * (mag ? 1.25 : 1), 0, TAU); cx.fill(); });
        FORMAS.forEach((F, i) => {
          F.p.forEach((_, j) => { const [x, y] = pos(i, j), a = hecha[i] ? 1 : (mag ? .95 : .4 + .25 * Math.sin(t * 2 + i + j)); cx.globalAlpha = a * .3; cx.fillStyle = hecha[i] ? "#ffd98a" : "#cfe0ff"; cx.beginPath(); cx.arc(x, y, (hecha[i] ? 7 : 4.5) * (mag ? 1.2 : 1), 0, TAU); cx.fill(); cx.globalAlpha = a; cx.fillStyle = hecha[i] ? "#fff4cf" : "#fff"; cx.beginPath(); cx.arc(x, y, hecha[i] ? 2.6 : 1.9, 0, TAU); cx.fill(); });
          if (hecha[i]) {
            const u = clamp((t - t0[i]) / 1.8, 0, 1); cx.globalAlpha = .95; cx.strokeStyle = "rgba(255,226,160,.9)"; cx.lineWidth = 1.6;
            F.l.forEach((ln, q) => { const f = clamp(u * F.l.length - q, 0, 1); if (f <= 0) return; const [x1, y1] = pos(i, ln[0]), [x2, y2] = pos(i, ln[1]); cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f); cx.stroke(); });
            cx.globalAlpha = u; cx.fillStyle = "#ffe8b8"; cx.textAlign = "center"; cx.font = `italic 700 ${clamp(s * .045, 15, 24)}px "Cormorant Garamond", Georgia, serif`; cx.fillText(L[i].nombre, CEN[i][0] * W, CEN[i][1] * H + .18 * s);
          }
        }); cx.globalAlpha = 1;
      };
      cielo(false);
      /* lente: lo que hay dentro se ve más grande y brillante */
      cx.save(); cx.beginPath(); cx.arc(lx, ly, R, 0, TAU); cx.clip(); cx.fillStyle = "rgba(8,12,44,.9)"; cx.fillRect(lx - R, ly - R, R * 2, R * 2);
      cx.translate(lx, ly); cx.scale(Z, Z); cx.translate(-lx, -ly); cielo(true); cx.restore();
      cx.lineCap = "round"; cx.strokeStyle = "rgba(120,80,40,.95)"; cx.lineWidth = R * .3; cx.beginPath(); cx.moveTo(lx + R * .72, ly + R * .72); cx.lineTo(lx + R * 1.9, ly + R * 1.9); cx.stroke();
      cx.strokeStyle = "rgba(255,214,140,.9)"; cx.lineWidth = R * .1; cx.beginPath(); cx.moveTo(lx + R * .78, ly + R * .66); cx.lineTo(lx + R * 1.9, ly + R * 1.78); cx.stroke();
      cx.shadowColor = "rgba(255,214,140,.8)"; cx.shadowBlur = 16; cx.strokeStyle = "rgba(255,214,140,.95)"; cx.lineWidth = 5; cx.beginPath(); cx.arc(lx, ly, R, 0, TAU); cx.stroke(); cx.shadowBlur = 0;
      /* enfocar: al quedarse cerca de una constelación, un anillo se completa y se revela */
      let mejor = -1, md = 1e9;
      for (let i = 0; i < N; i++) {
        if (hecha[i]) continue; const d = Math.hypot(lx - CEN[i][0] * W, ly - CEN[i][1] * H);
        foc[i] = d < R * .5 ? Math.min(1, foc[i] + dt) : Math.max(0, foc[i] - dt * .9);
        if (foc[i] >= 1) revela(i, W, H); else if (foc[i] > 0 && d < md) { md = d; mejor = i; }
      }
      if (mejor >= 0) { cx.strokeStyle = "rgba(255,240,200,.95)"; cx.lineWidth = 4; cx.beginPath(); cx.arc(lx, ly, R + 9, -Math.PI / 2, -Math.PI / 2 + TAU * foc[mejor]); cx.stroke(); }
      S.sys.draw(cx, dt);
    });
    const revela = (i, W, H) => {
      hecha[i] = true; t0[i] = ahora; n++; pr(n); quitaPista(ov); audio();
      const x = CEN[i][0] * W, y = CEN[i][1] * H; S.sys.burst(x, y, 70, ["#ffd98a", "#fff4dd", "#ff8fc7"], 260, 30); onda(ov, x, y, "#ffd98a"); campanita(n); whoosh();
      di(L[i].texto);
      if (n === N) esperar(ov, () => { di(fin); fuegos(ov, S, 6); arpegio(); }, 6500);
    };
    motas(ov, S, "#cfe0ff");
    ov.addEventListener("pointerdown", (e) => { const r = ov.getBoundingClientRect(); S.ptr.x = e.clientX - r.left; S.ptr.y = e.clientY - r.top; S.ptr.in = true; });
    di("");
  };

  /* =====================================================================
     2. 🌸 LA RAMA QUE FLORECE
     ===================================================================== */
  /* 💗 corazón gigante de fondo (se dibuja solo, late y se llena de color) */
  const corazonGrande = () => el("div", "d10-corazonfondo", '<svg viewBox="-6 -6 112 102" aria-hidden="true"><defs><radialGradient id="d10cf" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="#ff7aa8" stop-opacity=".95"/><stop offset=".55" stop-color="#e0204a" stop-opacity=".7"/><stop offset="1" stop-color="#7a0a3a" stop-opacity=".15"/></radialGradient></defs><path class="glow" d="M50 86C10 58 2 34 14 18 26 4 44 10 50 26 56 10 74 4 86 18 98 34 90 58 50 86Z"/><path class="relleno" d="M50 86C10 58 2 34 14 18 26 4 44 10 50 26 56 10 74 4 86 18 98 34 90 58 50 86Z" fill="url(#d10cf)"/><path class="linea" pathLength="1" d="M50 86C10 58 2 34 14 18 26 4 44 10 50 26 56 10 74 4 86 18 98 34 90 58 50 86Z"/><path class="linea b" pathLength="1" transform="translate(50 47) scale(.82) translate(-50 -47)" d="M50 86C10 58 2 34 14 18 26 4 44 10 50 26 56 10 74 4 86 18 98 34 90 58 50 86Z"/></svg>');
  /* ramitas de buganvilia colgando en las esquinas de arriba */
  function ramitas(ov) { const rami = (lado) => { let g = ""; [[18, 26, 1.1], [44, 16, .9], [30, 52, .95], [66, 30, .8], [12, 74, .85], [52, 62, .7], [84, 14, .7]].forEach((q, i) => { g += `<g transform="translate(${q[0] - 30 * q[2]} ${q[1] - 30 * q[2]}) scale(${q[2]})">${racimo(i, rnd(0, 120))}</g>`; }); const d = el("div", "d10-buga " + lado, '<svg viewBox="0 0 110 100" aria-hidden="true"><path d="M-6,4 C20,14 40,30 60,30 S96,10 112,4 M-6,4 C10,30 20,60 10,92" fill="none" stroke="#4a2e24" stroke-width="2"/>' + g + "</svg>"); ov.appendChild(d); }; rami("izq"); rami("der"); }
  /* lee una carta por partes (si es una lista); el corazón late con cada parte. Tocar el texto pasa a la siguiente */
  function lector(ov, di, corazon, vivo, alFinal) {
    const latido = () => { if (!corazon) return; corazon.classList.remove("late"); void corazon.offsetWidth; corazon.classList.add("late"); };
    return (L) => {
      if (!Array.isArray(L)) { di(L); latido(); if (alFinal) alFinal(); return; } let i = 0, id = 0, tv = 0; ov.classList.add("d10-carta");
      const sig = () => { if (!vivo()) return; if (i >= L.length) return;  clearTimeout(id); tv = performance.now(); di(L[i]); latido(); const w = String(L[i]).split(/\s+/).length; i++; if (i < L.length) id = setTimeout(sig, 3000 + w * 360); else if (alFinal) esperar(ov, alFinal, 1200);  };
      alCerrar(() => clearTimeout(id)); const fr = ov.querySelector(".d6-frase"); if (fr) fr.addEventListener("click", (e) => { e.stopPropagation(); if (i < L.length && performance.now() - tv > 1500) { audio(); sig(); } }); sig();
    };
  }

  const ANCLAS = [[36, 84], [54, 42], [92, 81], [10, 60], [81, 14], [96, 22]];
  /* colores de las brácteas: rojo carmesí como las buganvilias de la foto de la huaca. Cámbialos aquí si tu foto tiene otro tono */
  const TINTES = [["#ff3b5c", "#d90f3a", "#7a0620"], ["#ff4f6e", "#e0204a", "#8a0b2a"], ["#ff3d7f", "#d3125a", "#7d0838"]];
  let gid = 0;
  /* florecita blanca de 5 puntas (la flor verdadera de la buganvilia, en el centro) */
  const estrellita = (x, y, s) => { s = s || 2.4; let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? .42 : 1) * s; d += (i ? "L" : "M") + (x + Math.cos(a) * r).toFixed(2) + "," + (y + Math.sin(a) * r).toFixed(2); } return `<path d="${d}Z" fill="#fffaf0"/><circle cx="${x}" cy="${y}" r="${(s * .32).toFixed(2)}" fill="#ffcf5a"/>`; };
  /* un racimo: 3 brácteas de papel con nervaduras + 3 florecitas blancas */
  function racimo(t, rot) {
    const id = "d10b" + (++gid), c = TINTES[t % TINTES.length];
    const br = `<path class="bc" fill="url(#${id})" d="M30,31 C21,27 15,18 18.5,10.5 C21.5,5 26.5,2.8 30,1.8 C33.5,2.8 38.5,5 41.5,10.5 C45,18 39,27 30,31Z"/><path class="vn" d="M30,29 L30,5 M30,24 Q25,20 21.5,13.5 M30,24 Q35,20 38.5,13.5 M30,16 Q27,12.5 24.5,8 M30,16 Q33,12.5 35.5,8"/>`;
    return `<defs><radialGradient id="${id}" cx="50%" cy="95%" r="95%"><stop offset="0" stop-color="${c[2]}"/><stop offset=".3" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[0]}"/></radialGradient></defs>` +
      `<g transform="rotate(${(rot || 0).toFixed(0)} 30 30)"><g class="br">${[0, 120, 240].map((a) => `<g transform="rotate(${a} 30 30)"><g class="bi">${br}</g></g>`).join("")}</g>` +
      `<g class="fl"><path d="M30,30 L30,25 M30,30 L26.5,32.5 M30,30 L33.5,32.5" stroke="#e9f2c8" stroke-width=".9"/>${estrellita(30, 24.6)}${estrellita(26, 33)}${estrellita(34, 33)}</g></g>`;
  }
  /* hojitas verdes que salen en la rama al brotar */
  const HOJAS = [[18, 101, -35, 1], [34, 88, -60, .9], [52, 76, -30, 1.1], [66, 63, -70, .9], [86, 38, -45, 1], [49, 62, -115, .9], [75, 75, 25, .9], [17, 76, -125, .85], [76, 30, -105, .9], [92, 82, 20, .8], [60, 73, 60, .8], [40, 82, 140, .8]];
  const hojaRama = (h, i) => `<g transform="translate(${h[0]} ${h[1]}) rotate(${h[2]}) scale(${h[3]})"><g class="hj" style="--d:${(i * .08).toFixed(2)}s"><path d="M0,0 C2.5,-3.2 8,-3.6 11,0 C8,3.6 2.5,3.2 0,0Z" fill="${i % 2 ? "#3d7a44" : "#2f6638"}"/><path d="M.5,0 L10,0" stroke="#7fb27a" stroke-width=".35"/></g></g>`;

  /* el ramo completo (SVG 200×250): papel, tallos, hojas, ~21 racimos, nubecitas blancas, papel kraft y lazo */
  function ramoSVG() {
    let hojas = "", tallos = "", nubes = "", racs = [];
    for (let i = 0; i < 16; i++) { const a = (-200 + i * 220 / 15 + rnd(-6, 6)) * Math.PI / 180, x = 100 + Math.cos(a) * 52, y = 96 + Math.sin(a) * 42, s = rnd(1.4, 2);
      hojas += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 180 / Math.PI).toFixed(0)}) scale(${s.toFixed(2)})"><g class="hj" style="--d:${(.5 + i * .04).toFixed(2)}s"><path d="M0,0 C3,-4.2 10,-4.6 14,0 C10,4.6 3,4.2 0,0Z" fill="${i % 2 ? "#3d7a44" : "#2c6236"}"/><path d="M.5,0 L13,0" stroke="#86b97f" stroke-width=".4"/></g></g>`; }
    for (let i = 0; i < 8; i++) { const x1 = 100 + (i - 3.5) * 9, x2 = 100 + (i - 3.5) * 2.4; tallos += `<path d="M${x1.toFixed(1)},118 Q${((x1 + x2) / 2).toFixed(1)},175 ${x2.toFixed(1)},243"/>`; }
    const N = 21;
    for (let i = 0; i < N; i++) { const r = Math.sqrt((i + .6) / N), a = i * 2.39996 + .4; racs.push({ x: 100 + Math.cos(a) * r * 62, y: 92 + Math.sin(a) * r * 50, s: 1.12 - r * .25 + rnd(-.05, .08), t: i % 3 === 2 ? 2 : i % 2, d: 1 + r * 1.5 + rnd(0, .25) }); }
    racs.sort((p, q) => p.y - q.y);
    for (let i = 0; i < 24; i++) { const a = rnd(-200, 20) * Math.PI / 180, r = rnd(.82, 1.08); nubes += `<circle cx="${(100 + Math.cos(a) * r * 66).toFixed(1)}" cy="${(94 + Math.sin(a) * r * 54).toFixed(1)}" r="${rnd(1, 1.8).toFixed(1)}"/>`; }
    return `<defs><linearGradient id="d10pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3ee"/><stop offset="1" stop-color="#f0a4c2"/></linearGradient><linearGradient id="d10kr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecd0ad"/><stop offset=".55" stop-color="#d7ad80"/><stop offset="1" stop-color="#b98a5e"/></linearGradient></defs>` +
      `<path class="pap" d="M14,78 L92,230 L108,230 L186,78 Q160,38 128,48 Q100,26 72,48 Q40,38 14,78Z" fill="url(#d10pa)" stroke="rgba(255,255,255,.6)" stroke-width=".8"/>` +
      `<g class="tal" stroke="#52803f" stroke-width="2.2" fill="none" stroke-linecap="round">${tallos}</g>` + hojas +
      racs.map((p) => `<g transform="translate(${(p.x - 30 * p.s).toFixed(1)} ${(p.y - 30 * p.s).toFixed(1)}) scale(${p.s.toFixed(2)})"><g class="cl" style="animation-delay:${p.d.toFixed(2)}s">${racimo(p.t, rnd(0, 120))}</g></g>`).join("") +
      `<g class="nb" fill="#fffaf2">${nubes}</g>` +
      `<g class="kr"><path d="M34,136 L92,230 L108,230 L166,136 Q134,152 100,146 Q66,152 34,136Z" fill="url(#d10kr)"/><path d="M100,147 L100,229 M66,147 L95,228 M134,147 L105,228" stroke="rgba(110,60,25,.25)" stroke-width=".8" fill="none"/></g>` +
      `<g class="lazo"><path d="M71,193 Q100,199 129,193 L128,199 Q100,205 72,199Z" fill="#ffe9c4" stroke="#d9a55a" stroke-width=".6"/><path d="M100,196 C84,178 68,184 72,196 C76,208 90,204 100,196Z" fill="#fff1d6" stroke="#d9a55a" stroke-width=".8"/><path d="M100,196 C116,178 132,184 128,196 C124,208 110,204 100,196Z" fill="#fff1d6" stroke="#d9a55a" stroke-width=".8"/><path d="M98,197 L86,226 L91,223 L94,229 L100,199Z" fill="#ffe2a8" stroke="#d9a55a" stroke-width=".6"/><path d="M102,197 L114,226 L109,223 L106,229 L100,199Z" fill="#ffe2a8" stroke="#d9a55a" stroke-width=".6"/><circle cx="100" cy="196" r="4.2" fill="#ffe2a8" stroke="#d9a55a" stroke-width=".8"/></g>`;
  }

  FX.ramaFlorece = function (fx) {
    const L = G(fx, "rama"), fin = G(fx, "ramaFinal"), N = ANCLAS.length;
    const ov = capa(fx, "d10-rama", "La rama que florece"); let ok = true; alCerrar(() => { ok = false; });
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov), pr = prog(ov, N, "🌸"); motas(ov, S, "#ffb3d9");
    ov.appendChild(el("p", "d6-pista", "Toca la rama desnuda 🌿"));
    const caja = el("div", "d10-rama-box", '<svg class="d10-rama-svg" viewBox="0 0 100 125" aria-hidden="true"><g class="hojas">' + HOJAS.map(hojaRama).join("") + '</g><g class="tr"><path pathLength="1" d="M-2,112 C20,100 30,86 44,80 S70,66 78,50 S96,28 104,18"/><path pathLength="1" d="M44,80 C50,66 46,52 54,40"/><path pathLength="1" d="M62,72 C74,78 88,76 98,84"/><path pathLength="1" d="M28,92 C20,80 14,70 8,58"/><path pathLength="1" d="M78,50 C70,38 72,26 80,12"/></g></svg>');
    ov.appendChild(caja);
    /* 💗 fondo: corazón gigante detrás de la rama (se llena cuando se arma el ramo) + ramitas en las esquinas + pétalos que caen */
    const corazon = corazonGrande(); corazon.classList.add("en-rama"); caja.insertBefore(corazon, caja.firstChild); ramitas(ov);
    const ivp = setInterval(() => { if (!document.hidden && ov.isConnected) petalo(ov, rnd(0, ov.clientWidth), -20); }, 1400); alCerrar(() => clearInterval(ivp));
    const leer = lector(ov, di, corazon, () => ok, () => { corazon.classList.add("final"); fuegos(ov, S, 5); lluviaPetalos(ov, 40); arpegio(); });
    let brotado = false, abiertas = 0, p2 = null; const flores = [];
    /* al abrir las 6: las flores vuelan al centro, la rama se desvanece y se arma el ramo completo */
    const juntar = () => {
      if (!ok) return; caja.classList.add("junta"); if (p2) p2.classList.add("off"); whoosh();
      flores.forEach((b, i) => setTimeout(() => { if (!ok) return; b.classList.add("vuela"); b.style.left = "50%"; b.style.top = "36%"; }, i * 110));
      esperar(ov, () => {
        const r = el("div", "d10-ramo", '<svg viewBox="0 0 200 250" role="img" aria-label="Ramo de buganvilias">' + ramoSVG() + "</svg>");
        caja.appendChild(r); requestAnimationFrame(() => r.classList.add("on"));
        const [x, y] = centro(ov, caja); S.sys.burst(x, y - caja.clientHeight * .12, 80, ["#ff8fc7", "#ffd98a", "#fff4dd"], 260, 20); onda(ov, x, y - caja.clientHeight * .12, "#ff8fc7");
        for (let k = 0; k < 7; k++) tono(520 + k * 80, .8 + k * .28, .45, "sine", .035, 1000 + k * 80);
      }, 1300);
      esperar(ov, () => { corazon.classList.add("lleno"); lluviaPetalos(ov, 44); fuegos(ov, S, 3); caja.classList.add("completa"); leer(fin); }, 5200);
    };
    const brotar = () => {
      if (brotado) return; brotado = true; quitaPista(ov); audio(); whoosh(); caja.classList.add("brotada");
      p2 = el("p", "d6-pista", "Toca cada brote para abrirlo 💗"); ov.appendChild(p2);
      ANCLAS.forEach((a, i) => {
        const b = el("button", "d10-flor", '<svg viewBox="0 0 60 60" aria-hidden="true">' + racimo(i, rnd(-20, 20)) + "</svg>"); b.type = "button"; b.setAttribute("aria-label", "Brote de buganvilia " + (i + 1));
        b.style.cssText = `left:${a[0]}%;top:${(a[1] / 125 * 100).toFixed(1)}%;--r:${rnd(-25, 25).toFixed(0)}deg;--d:${(-i * .6).toFixed(1)}s`; caja.appendChild(b); flores.push(b);
        setTimeout(() => { if (!ok) return; b.classList.add("brota"); tono(500 + i * 90, 0, .35, "sine", .04, 900 + i * 90); }, 300 + i * 420);
        b.addEventListener("click", (e) => {
          e.stopPropagation(); if (!brotado || b.classList.contains("abierta") || !b.classList.contains("brota")) return;
          b.classList.add("abierta"); audio(); p2.classList.add("off"); const [x, y] = centro(ov, b);
          for (let q = 0; q < 10; q++) setTimeout(() => ok && petalo(ov, x + rnd(-14, 14), y + rnd(-10, 10)), q * 80);
          S.sys.burst(x, y, 34, ["#ff8fc7", "#ffd98a", "#fff4dd"], 190, 30); onda(ov, x, y, "#ff8fc7"); campanita(abiertas); di(L[abiertas % L.length]); abiertas++; pr(abiertas);
          if (abiertas === N) esperar(ov, juntar, 4800);
        });
      });
    };
    caja.addEventListener("click", brotar); di("");
  };

  /* =====================================================================
     3. 🌌 EL CIELO DEL 4 DE DICIEMBRE (estrellas reales, calculadas para Lima)
     ===================================================================== */
  /* nombre, AR (horas), Dec (grados), magnitud */
  const ESTRELLAS = [["Sirio", 6.752, -16.716, -1.46], ["Canopus", 6.399, -52.696, -.74], ["Arturo", 14.261, 19.182, -.05], ["Alfa Centauri", 14.660, -60.834, -.27], ["Vega", 18.616, 38.784, .03], ["Capella", 5.278, 45.998, .08], ["Rigel", 5.242, -8.202, .13], ["Procyon", 7.655, 5.225, .34], ["Achernar", 1.629, -57.237, .46], ["Betelgeuse", 5.919, 7.407, .5], ["Hadar", 14.064, -60.373, .61], ["Altair", 19.846, 8.868, .76], ["Acrux", 12.443, -63.099, .76], ["Aldebarán", 4.599, 16.509, .85], ["Antares", 16.490, -26.432, 1.06], ["Spica", 13.420, -11.161, .97], ["Pollux", 7.755, 28.026, 1.14], ["Fomalhaut", 22.961, -29.622, 1.16], ["Mimosa", 12.795, -59.689, 1.25], ["Deneb", 20.690, 45.280, 1.25], ["Régulo", 10.140, 11.967, 1.35], ["Adhara", 6.977, -28.972, 1.5], ["Cástor", 7.577, 31.889, 1.58], ["Gacrux", 12.519, -57.113, 1.64], ["Shaula", 17.560, -37.104, 1.62], ["Bellatrix", 5.419, 6.350, 1.64], ["Elnath", 5.438, 28.608, 1.65], ["Miaplacidus", 9.220, -69.717, 1.67], ["Alnilam", 5.604, -1.202, 1.69], ["Alnitak", 5.679, -1.943, 1.74], ["Mintaka", 5.533, -.299, 2.2], ["Saiph", 5.796, -9.670, 2.07], ["Imai", 12.252, -58.749, 2.8], ["Alción", 3.791, 24.105, 2.9], ["Sargas", 17.622, -42.998, 1.87], ["Atria", 16.811, -69.028, 1.9], ["Alphard", 9.460, -8.659, 1.98], ["Hamal", 2.119, 23.462, 2.0], ["Diphda", .726, -17.987, 2.04], ["Alpheratz", .139, 29.09, 2.06], ["Mirfak", 3.405, 49.861, 1.8], ["Menkar", 3.038, 4.09, 2.5], ["Tau Sco", 16.598, -28.216, 2.8]];
  const LINEAS = [["Betelgeuse", "Bellatrix"], ["Bellatrix", "Mintaka"], ["Mintaka", "Alnilam"], ["Alnilam", "Alnitak"], ["Alnitak", "Saiph"], ["Saiph", "Rigel"], ["Rigel", "Mintaka"], ["Betelgeuse", "Alnitak"],
    ["Acrux", "Gacrux"], ["Mimosa", "Imai"], ["Antares", "Tau Sco"], ["Tau Sco", "Sargas"], ["Sargas", "Shaula"], ["Aldebarán", "Alción"], ["Cástor", "Pollux"], ["Sirio", "Adhara"], ["Alpheratz", "Hamal"]];
  /* más estrellas reales (AR en horas, Dec en grados, magnitud) para que el cielo se vea más lleno */
  ESTRELLAS.push(["Mirach", 1.162, 35.621, 2.05], ["Almach", 2.065, 42.33, 2.1], ["Algol", 3.136, 40.956, 2.1], ["Schedar", .675, 56.537, 2.24], ["Caph", .153, 59.15, 2.28], ["Ankaa", .438, -42.306, 2.4], ["Alnair", 22.137, -46.961, 1.74], ["Peacock", 20.427, -56.735, 1.94], ["Enif", 21.736, 9.875, 2.39], ["Markab", 23.079, 15.205, 2.48], ["Scheat", 23.063, 28.083, 2.42], ["Algenib", .221, 15.184, 2.83], ["Sadr", 20.370, 40.257, 2.23], ["Rasalhague", 17.582, 12.56, 2.08], ["Kaus Australis", 18.403, -34.385, 1.85], ["Nunki", 18.921, -26.297, 2.05], ["Suhail", 9.133, -43.43, 2.21], ["Avior", 8.375, -59.51, 1.86], ["Aspidiske", 9.285, -59.275, 2.25], ["Naos", 8.060, -40.003, 2.25], ["Wezen", 7.140, -26.393, 1.83], ["Mirzam", 6.378, -17.956, 1.98], ["Aludra", 7.402, -29.303, 2.45], ["Phact", 5.661, -34.074, 2.65], ["Arneb", 5.546, -17.822, 2.58], ["Nihal", 5.471, -20.759, 2.84], ["Menkalinan", 5.992, 44.947, 1.9], ["Alhena", 6.629, 16.399, 1.93], ["Tejat", 6.383, 22.514, 2.88], ["Mebsuta", 6.732, 25.131, 3.0], ["Zaurak", 3.967, -13.509, 2.95], ["Acamar", 2.971, -40.305, 2.9], ["Ain", 4.477, 19.18, 3.5], ["Theta Tau", 4.476, 15.87, 3.4], ["Gamma Tau", 4.330, 15.628, 3.65], ["Electra", 3.747, 24.113, 3.7], ["Maia", 3.763, 24.368, 3.87], ["Atlas", 3.819, 24.053, 3.6], ["Merope", 3.772, 23.948, 4.1], ["Taygeta", 3.754, 24.467, 4.3], ["Meissa", 5.585, 9.934, 3.39], ["Hatysa", 5.590, -5.91, 2.77], ["Cursa", 5.131, -5.086, 2.78], ["Sheratan", 1.911, 20.808, 2.64], ["Mira", 2.322, -2.977, 3.0], ["Baten Kaitos", 1.858, -10.335, 3.7], ["Alfa Pictoris", 6.803, -61.94, 3.27], ["Alfa Doradus", 4.567, -55.045, 3.27], ["Alfa Reticuli", 4.240, -62.474, 3.35], ["Beta Hydri", .429, -77.25, 2.8], ["Alfa Hydri", 1.98, -61.57, 2.86]);
  LINEAS.push(["Sirio", "Mirzam"], ["Sirio", "Wezen"], ["Wezen", "Adhara"], ["Wezen", "Aludra"], ["Markab", "Scheat"], ["Scheat", "Alpheratz"], ["Alpheratz", "Algenib"], ["Algenib", "Markab"], ["Alpheratz", "Mirach"], ["Mirach", "Almach"], ["Pollux", "Alhena"], ["Capella", "Menkalinan"], ["Mirfak", "Algol"], ["Arneb", "Nihal"], ["Meissa", "Betelgeuse"], ["Meissa", "Bellatrix"], ["Aldebarán", "Ain"], ["Ain", "Gamma Tau"], ["Gamma Tau", "Theta Tau"], ["Theta Tau", "Aldebarán"], ["Hamal", "Sheratan"]);
  /* frasecitas que salen al romper una estrella mágica */
  const FRASES_ESTALLIDO = ["Te quiero 💗", "Mi niña ✨", "Valery ♥", "Por siempre 💫", "Mi lugar favorito 🌙", "Mi estrella ⭐", "Contigo 💞"];
  const COLF = [["#ff5e97", "#ffd98a", "#fff4dd"], ["#8fe0ff", "#c3a6ff", "#ffffff"], ["#ffb3d9", "#ff8fc7", "#fff4dd"], ["#9dffb0", "#ffe08a", "#ffffff"], ["#ffd36b", "#ff8a5c", "#fff4dd"]];
  const FASES = [[.03, "nueva"], [.22, "creciente"], [.28, "en cuarto creciente"], [.47, "gibosa creciente"], [.53, "llena"], [.72, "gibosa menguante"], [.78, "en cuarto menguante"], [.97, "menguante"], [2, "nueva"]];

  function luna(cx, x, y, r, ph) {
    const k = Math.cos(ph * TAU); cx.save(); cx.translate(x, y); if (ph > .5) cx.scale(-1, 1);
    cx.fillStyle = "#2b2f4d"; cx.beginPath(); cx.arc(0, 0, r, 0, TAU); cx.fill();
    cx.fillStyle = "#fff3d0"; cx.shadowColor = "rgba(255,243,208,.8)"; cx.shadowBlur = r * .8; cx.beginPath(); cx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); cx.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); cx.fill(); cx.restore();
  }
  FX.cielo4dic = function (fx) {
    const c = Object.assign({ fecha: "2026-12-04", hora: 20, minuto: 0, utc: -5, lat: -12.05, lon: -77.04, ciudad: "Lima" }, (fx && fx.cielo) || {});
    const frase = (fx && typeof fx.cieloFrase === "string" && fx.cieloFrase) || DEF.cielo, fin = (fx && typeof fx.cieloFinal === "string" && fx.cieloFinal) || DEF.cieloFinal;
    const ov = capa(fx, "d10-cielo", "El cielo del 4 de diciembre"); let ok = true; alCerrar(() => { ok = false; });
    const di = nar(ov); ov.appendChild(el("p", "d6-pista", "Toca ✨ para unir las estrellas"));
    /* --- astronomía básica: posición de cada estrella y de la luna para esa fecha, hora y lugar --- */
    const rad = Math.PI / 180, [Y, M, D] = c.fecha.split("-").map(Number), jd = Date.UTC(Y, M - 1, D, c.hora - c.utc, c.minuto || 0) / 864e5 + 2440587.5, d = jd - 2451545;
    const lat = c.lat * rad, lst = ((280.46061837 + 360.98564736629 * d) % 360 + c.lon) * rad;
    const altaz = (raH, decG) => { const ha = lst - raH * 15 * rad, de = decG * rad, alt = Math.asin(Math.sin(de) * Math.sin(lat) + Math.cos(de) * Math.cos(lat) * Math.cos(ha)), az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lat) - Math.tan(de) * Math.cos(lat)) + Math.PI; return [alt, az]; };
    const est = ESTRELLAS.map((e) => ({ n: e[0], m: e[3], aa: altaz(e[1], e[2]), f: rnd(0, TAU) })), por = {}; est.forEach((e) => { por[e.n] = e; });
    const Lm = 218.316 + 13.176396 * d, Mm = 134.963 + 13.064993 * d, Fm = 93.272 + 13.229350 * d, lonL = (Lm + 6.289 * Math.sin(Mm * rad)) * rad, latL = 5.128 * Math.sin(Fm * rad) * rad, ob = 23.4393 * rad;
    const mx = Math.cos(latL) * Math.cos(lonL), my = Math.cos(latL) * Math.sin(lonL) * Math.cos(ob) - Math.sin(latL) * Math.sin(ob), mz = Math.cos(latL) * Math.sin(lonL) * Math.sin(ob) + Math.sin(latL) * Math.cos(ob);
    const lunaAA = altaz(((Math.atan2(my, mx) / rad + 360) % 360) / 15, Math.asin(mz) / rad), g = (357.528 + .9856003 * d) * rad, lonS = (280.460 + .9856474 * d + 1.915 * Math.sin(g)) * rad;
    const ph = (((lonL - lonS) / TAU) % 1 + 1) % 1, nombreFase = FASES.find((f) => ph < f[0])[1], ilum = Math.round((1 - Math.cos(ph * TAU)) / 2 * 100);
    const textoLuna = `Luna ${nombreFase} · ${ilum}% iluminada` + (lunaAA[0] > 0 ? "" : " · aún bajo el horizonte");
    let unidas = -1, ahora = 0, rotas = 0, p2 = null; const nac = performance.now();
    /* fondo con más estrellitas: unas fuera del mapa y otras muy tenues dentro */
    const fondo = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.4, 1.4), f: rnd(0, TAU), v: rnd(.6, 2.2) }));
    const polvo = Array.from({ length: 130 }, () => ({ a: rnd(0, TAU), d: Math.sqrt(Math.random()) * .96, r: rnd(.3, .95), f: rnd(0, TAU), v: rnd(.8, 2.5) }));
    /* ✨ estrellas mágicas: titilan en colores; al tocarlas estallan en un fuego artificial */
    const magicas = [], chis = [], flash = [];
    const nuevaMagica = () => { if (!ok || magicas.length >= 4) return; magicas.push({ a: rnd(0, TAU), d: rnd(.18, .86), h: rnd(0, 360), nace: performance.now() / 1000, f: rnd(0, TAU), x: -99, y: -99 }); };
    function estalla(x, y) {
      const pal = pick(COLF), corazon = Math.random() < .4; flash.push({ x, y, t: 0 });
      if (corazon) for (let i = 0; i < 72; i++) { const q = i / 72 * TAU, hx = 16 * Math.pow(Math.sin(q), 3), hy = -(13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)); chis.push({ x, y, vx: hx * 9.5, vy: hy * 9.5, life: 1.7, m: 1.7, c: pal[i % 2], s: 2.1, g: 28, cr: false }); }
      else for (let i = 0; i < 90; i++) { const a = i / 90 * TAU + rnd(-.05, .05), v = rnd(150, 215); chis.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(1.3, 1.9), m: 1.9, c: pick(pal), s: rnd(1.6, 2.4), g: 55, cr: Math.random() < .5 }); }
      for (let i = 0; i < 40; i++) { const a = rnd(0, TAU), v = rnd(20, 90); chis.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.6, 1.1), m: 1.1, c: "#ffffff", s: rnd(1, 1.8), g: 20, cr: true }); }
      ruido(0, .5, 2000, 300, .14, "bandpass"); tono(rnd(300, 600), 0, .3, "sine", .05, 80);
      for (let k = 0; k < 6; k++) { ruido(.55 + k * .07, .06, 4000, 2500, .05, "highpass"); }
      esperar(ov, () => { for (let k = 0; k < 4; k++) S.sys.burst(x + rnd(-60, 60), y + rnd(-50, 40), 14, pal, 70, 30); }, 650);
    }
    const S = lienzo(ov, (cx, dt, t, S) => {
      ahora = t; const W = S.W, H = S.H, R = Math.min(W * .46, H * .34), x0 = W / 2, y0 = H * .4, ap = clamp((performance.now() - nac) / 1800, 0, 1);
      const P = (aa) => { const r = (Math.PI / 2 - aa[0]) / (Math.PI / 2) * R; return [x0 - r * Math.sin(aa[1]), y0 - r * Math.cos(aa[1])]; };
      /* estrellitas del fondo (fuera del mapa) */
      cx.fillStyle = "#dfe8ff"; fondo.forEach((s) => { const x = s.x * W, y = s.y * H; if (Math.hypot(x - x0, y - y0) < R + 6) return; cx.globalAlpha = ap * (.25 + .5 * (.5 + .5 * Math.sin(t * s.v + s.f))); cx.beginPath(); cx.arc(x, y, s.r, 0, TAU); cx.fill(); });
      const gr = cx.createRadialGradient(x0, y0, R * .1, x0, y0, R); gr.addColorStop(0, "#0b1030"); gr.addColorStop(.75, "#1a1646"); gr.addColorStop(1, "#4a2a5e");
      cx.globalAlpha = ap; cx.fillStyle = gr; cx.beginPath(); cx.arc(x0, y0, R, 0, TAU); cx.fill();
      cx.strokeStyle = "rgba(255,200,160,.65)"; cx.lineWidth = 2; cx.stroke(); cx.strokeStyle = "rgba(255,255,255,.08)"; cx.lineWidth = 1;
      [1 / 3, 2 / 3].forEach((q) => { cx.beginPath(); cx.arc(x0, y0, R * q, 0, TAU); cx.stroke(); });
      /* polvo de estrellas tenue dentro del mapa */
      cx.fillStyle = "#e8eeff"; polvo.forEach((s) => { cx.globalAlpha = ap * (.18 + .32 * (.5 + .5 * Math.sin(t * s.v + s.f))); cx.beginPath(); cx.arc(x0 + Math.cos(s.a) * s.d * R, y0 + Math.sin(s.a) * s.d * R, s.r, 0, TAU); cx.fill(); });
      cx.globalAlpha = ap;
      cx.fillStyle = "rgba(255,230,190,.8)"; cx.font = `700 ${clamp(R * .1, 12, 18)}px "DM Sans", sans-serif`; cx.textAlign = "center"; cx.textBaseline = "middle";
      [["N", 0, -1], ["S", 0, 1], ["E", -1, 0], ["O", 1, 0]].forEach((q) => cx.fillText(q[0], x0 + q[1] * (R + 14), y0 + q[2] * (R + 14)));
      /* constelaciones (se dibujan al tocar «unir») */
      if (unidas >= 0) { const u = clamp((t - unidas) / 2.4, 0, 1); cx.strokeStyle = "rgba(255,226,160,.85)"; cx.lineWidth = 1.5; LINEAS.forEach((ln, q) => { const a = por[ln[0]], b = por[ln[1]]; if (!a || !b || a.aa[0] < 0 || b.aa[0] < 0) return; const f = clamp(u * LINEAS.length - q * .6, 0, 1); if (f <= 0) return; const [x1, y1] = P(a.aa), [x2, y2] = P(b.aa); cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f); cx.stroke(); }); }
      est.forEach((e) => { if (e.aa[0] < 0) return; const [x, y] = P(e.aa), r = clamp(3.1 - e.m * .75, .9, 4.6), a = (.75 + .25 * Math.sin(t * 2 + e.f)) * ap; cx.globalAlpha = a * .3; cx.fillStyle = "#cfe0ff"; cx.beginPath(); cx.arc(x, y, r * 2.6, 0, TAU); cx.fill(); cx.globalAlpha = a; cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill();
        if (e.m < 1 && unidas >= 0) { cx.globalAlpha = .75 * ap; cx.fillStyle = "#ffe8b8"; cx.font = `italic 600 ${clamp(R * .075, 11, 14)}px "Cormorant Garamond", serif`; cx.textAlign = "left"; cx.fillText(e.n, x + r + 4, y - 3); } });
      /* estrellas mágicas */
      magicas.forEach((m) => {
        const ed = clamp((t - m.nace) / .8, 0, 1), pul = 1 + .28 * Math.sin(t * 4 + m.f), r = clamp(R * .022, 4.5, 7) * pul * ed, col = `hsl(${((m.h + t * 70) % 360).toFixed(0)}, 100%, 74%)`;
        m.x = x0 + Math.cos(m.a) * m.d * R; m.y = y0 + Math.sin(m.a) * m.d * R;
        cx.save(); cx.translate(m.x, m.y); cx.globalCompositeOperation = "lighter";
        const g = cx.createRadialGradient(0, 0, 0, 0, 0, r * 4.5); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); cx.globalAlpha = .55 * ap; cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r * 4.5, 0, TAU); cx.fill();
        cx.rotate(t * .6 + m.f); cx.globalAlpha = .9 * ap; cx.fillStyle = col; cx.beginPath();
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = (i % 2 ? r * .55 : r * 3.2); cx.lineTo(Math.cos(a) * l, Math.sin(a) * l); } cx.closePath(); cx.fill();
        cx.globalAlpha = ap; cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(0, 0, r * .6, 0, TAU); cx.fill(); cx.restore();
      });
      cx.globalAlpha = ap;
      if (lunaAA[0] > 0) { const [x, y] = P(lunaAA); luna(cx, x, y, clamp(R * .075, 9, 16), ph); }
      /* la luna de ese día, siempre visible en la esquina */
      cx.font = `italic 600 ${clamp(W * .03, 12, 15)}px "Cormorant Garamond", serif`; const lx = Math.max(clamp(W * .15, 44, 90), cx.measureText(textoLuna).width / 2 + 10), ly = H * .17; luna(cx, lx, ly, clamp(W * .045, 15, 24), ph); cx.fillStyle = "#fff0cf"; cx.textAlign = "center"; cx.textBaseline = "alphabetic"; cx.fillText(textoLuna, lx, ly + clamp(W * .045, 15, 24) + 17);
      cx.fillStyle = "rgba(255,230,190,.75)"; cx.font = `italic 600 ${clamp(W * .03, 12, 15)}px "Cormorant Garamond", serif`; cx.fillText(`${c.ciudad} · ${c.fecha.split("-").reverse().join("/")} · ${String(c.hora).padStart(2, "0")}:${String(c.minuto || 0).padStart(2, "0")}`, x0, y0 + R + 36);
      /* fuegos artificiales de las estrellas rotas */
      cx.globalCompositeOperation = "lighter";
      for (let i = flash.length - 1; i >= 0; i--) { const f = flash[i]; f.t += dt; if (f.t > .4) { flash.splice(i, 1); continue; } const rr = 10 + f.t * 220, g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rr); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); cx.globalAlpha = 1 - f.t / .4; cx.fillStyle = g; cx.beginPath(); cx.arc(f.x, f.y, rr, 0, TAU); cx.fill(); }
      for (let i = chis.length - 1; i >= 0; i--) { const p = chis[i]; p.life -= dt; if (p.life <= 0) { chis.splice(i, 1); continue; }
        const dr = Math.pow(.955, dt * 60); p.vx *= dr; p.vy = p.vy * dr + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        let al = clamp(p.life / p.m * 1.6, 0, 1); if (p.cr && p.life < .7) al *= Math.random() < .5 ? 1 : .15;
        cx.globalAlpha = al * .8; cx.strokeStyle = p.c; cx.lineWidth = p.s; cx.lineCap = "round"; cx.beginPath(); cx.moveTo(p.x - p.vx * .045, p.y - p.vy * .045); cx.lineTo(p.x, p.y); cx.stroke();
        cx.globalAlpha = al; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.s * .9, 0, TAU); cx.fill(); }
      cx.globalCompositeOperation = "source-over";
      cx.globalAlpha = 1; S.sys.draw(cx, dt);
    });
    /* tocar una estrella mágica → se rompe y se vuelve fuego artificial; luego aparece otra en otro lugar */
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return; const rc = ov.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      let k = -1, mejor = 34; magicas.forEach((m, i) => { const d = Math.hypot(m.x - x, m.y - y); if (d < mejor) { mejor = d; k = i; } });
      if (k < 0) return; const m = magicas.splice(k, 1)[0]; audio(); rotas++; if (p2) p2.classList.add("off");
      estalla(m.x, m.y); setTimeout(() => ok && flota(ov, m.x, m.y - 30, FRASES_ESTALLIDO[(rotas - 1) % FRASES_ESTALLIDO.length], "#fff0cf"), 250);
      esperar(ov, nuevaMagica, rnd(2500, 5000));
    });
    const pista2 = () => { if (p2 || rotas || !ok) return; quitaPista(ov); p2 = el("p", "d6-pista", "Las estrellas que titilan en colores… tócalas 💥"); ov.appendChild(p2); };
    [0, 1, 2].forEach((i) => esperar(ov, nuevaMagica, 1200 + i * 900));
    esperar(ov, pista2, 9000);
    const b = el("button", "d10-btn", "✨ Unir las estrellas"); b.type = "button"; ov.appendChild(b);
    b.addEventListener("click", () => { if (unidas >= 0) return; unidas = ahora; quitaPista(ov); b.classList.add("off"); audio(); whoosh(); arpegio(); S.sys.burst(S.W / 2, S.H * .4, 90, ["#ffd98a", "#fff4dd", "#ff8fc7"], 300, 20); esperar(ov, () => { di(fin); fuegos(ov, S, 4); }, 3200); esperar(ov, pista2, 4500); });
    motas(ov, S, "#cfe0ff"); esperar(ov, () => di(frase), 1700); di("");
  };

  /* =====================================================================
     4. 🌿 PÉTALOS SOBRE LA FOTO
     ===================================================================== */
  function pintaFoto(cv, img, nombre) {
    const c = cv.getContext("2d"), w = cv.width, h = cv.height;
    if (img) { const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s; c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih); return; }
    /* si todavía no hay foto, se dibuja un jardín de buganvilias al atardecer */
    let sem = 11; const r = () => ((sem = (sem * 9301 + 49297) % 233280) / 233280);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1a1446"); g.addColorStop(.5, "#6b3a8e"); g.addColorStop(.85, "#e88aa8"); g.addColorStop(1, "#ffc7a0"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { c.globalAlpha = .4 + r() * .6; c.fillStyle = "#fff"; c.beginPath(); c.arc(r() * w, r() * h * .45, r() * 1.4 + .3, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = "#2a1838"; c.fillRect(0, h * .78, w, h * .22);
    for (let i = 0; i < 90; i++) { const x = r() * w, y = h * (.12 + r() * .74), s = w * (.02 + r() * .035); c.fillStyle = pick(PET); c.globalAlpha = .55 + r() * .4; c.beginPath(); c.ellipse(x, y, s, s * .7, r() * 3, 0, TAU); c.fill(); }
    c.globalAlpha = 1; const bx = w * .5, base = h * .86, a = h * .34; c.fillStyle = "#140c20";
    c.beginPath(); c.arc(bx, base - a * .86, a * .12, 0, TAU); c.fill(); c.beginPath(); c.moveTo(bx - a * .13, base - a * .76); c.quadraticCurveTo(bx - a * .24, base - a * .5, bx - a * .2, base - a * .3); c.lineTo(bx + a * .2, base - a * .3); c.quadraticCurveTo(bx + a * .24, base - a * .5, bx + a * .13, base - a * .76); c.fill();
    c.beginPath(); c.moveTo(bx - a * .18, base - a * .5); c.lineTo(bx + a * .18, base - a * .5); c.lineTo(bx + a * .24, base); c.lineTo(bx - a * .24, base); c.fill();
    c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = w * .02; c.fillStyle = "#fff4e6"; c.textAlign = "center"; c.font = `italic 700 ${Math.round(w * .09)}px "Cormorant Garamond", Georgia, serif`; c.fillText(nombre, w / 2, h * .955); c.shadowBlur = 0;
  }
  FX.petalosFoto = function (fx) {
    const ruta = (fx && typeof fx.foto === "string" && fx.foto) || FOTO, nombre = (fx && fx.fotoNombre) || "Valery ♥", texto = G(fx, "petalosTexto"), pista = G(fx, "petalosPista");
    const ov = capa(fx, "d10-foto", "Pétalos sobre la foto"); let ok = true; alCerrar(() => { ok = false; });
    const S = lienzo(ov, (cx, dt) => S.sys.draw(cx, dt)); const di = nar(ov); motas(ov, S, "#ffb3d9");
    ov.appendChild(el("p", "d6-pista", pista));
    const W = S.W, H = S.H, bw = Math.round(Math.min(W * .86, H * .58 * .8)), bh = Math.round(bw * 1.25), dpr = S.dpr;
    const caja = el("div", "d10-fotobox"); caja.style.cssText = `width:${bw}px;height:${bh}px;top:${Math.round(H * .43 - bh / 2)}px`;
    /* 💗 corazón gigante detrás de la foto + ramitas de buganvilia en las esquinas */
    const cw = Math.round(Math.min(W * 1.15, bh * 1.75)), corazon = corazonGrande();
    corazon.style.cssText = `width:${cw}px;height:${Math.round(cw * .91)}px;left:${Math.round(W / 2 - cw / 2)}px;top:${Math.round(H * .43 - cw * .91 * .47)}px`; ov.appendChild(corazon);
    ramitas(ov);
    const leer = lector(ov, di, corazon, () => ok, () => { corazon.classList.add("final"); fuegos(ov, S, 4); lluviaPetalos(ov, 30); });
    const cvF = el("canvas", "d10-lienzo"), cvP = el("canvas", "d10-lienzo d10-pet"); [cvF, cvP].forEach((q) => { q.width = Math.round(bw * dpr); q.height = Math.round(bh * dpr); }); caja.append(cvF, cvP); ov.appendChild(caja);
    pintaFoto(cvF, null, nombre); const im = new Image(); im.onload = () => { if (ok) pintaFoto(cvF, im, nombre); }; im.src = ruta;
    /* capa de pétalos */
    const p = cvP.getContext("2d"); p.scale(dpr, dpr); const n = Math.round(bw * bh / 150);
    for (let i = 0; i < n; i++) { const x = rnd(-6, bw + 6), y = rnd(-6, bh + 6), s = rnd(12, 22), a = rnd(0, TAU); p.save(); p.translate(x, y); p.rotate(a); p.fillStyle = pick(PET); p.globalAlpha = .96; p.beginPath(); p.moveTo(0, 0); p.bezierCurveTo(-s * .9, -s * .5, -s * .5, -s * 1.1, 0, -s * .8); p.bezierCurveTo(s * .5, -s * 1.1, s * .9, -s * .5, 0, 0); p.fill(); p.strokeStyle = "rgba(255,255,255,.18)"; p.lineWidth = .8; p.stroke(); p.restore(); }
    /* máscara pequeña para medir cuánto se ha limpiado */
    const mw = 32, mh = 40, mk = document.createElement("canvas"); mk.width = mw; mk.height = mh; const m = mk.getContext("2d"); m.fillStyle = "#000"; m.fillRect(0, 0, mw, mh);
    let abajo = false, ult = null, listo = false;
    const borra = (x, y) => {
      const rr = Math.max(26, bw * .085); p.globalCompositeOperation = "destination-out"; p.lineCap = "round"; p.lineWidth = rr * 2; p.beginPath(); if (ult) { p.moveTo(ult[0], ult[1]); p.lineTo(x, y); p.stroke(); } p.beginPath(); p.arc(x, y, rr, 0, TAU); p.fill(); p.globalCompositeOperation = "source-over";
      m.globalCompositeOperation = "destination-out"; m.lineCap = "round"; m.lineWidth = rr * 2 * mw / bw; m.beginPath(); if (ult) { m.moveTo(ult[0] * mw / bw, ult[1] * mh / bh); m.lineTo(x * mw / bw, y * mh / bh); m.stroke(); } m.beginPath(); m.arc(x * mw / bw, y * mh / bh, rr * mw / bw, 0, TAU); m.fill(); ult = [x, y];
      if (Math.random() < .35) petalo(ov, caja.getBoundingClientRect().left + x, caja.getBoundingClientRect().top + y);
    };
    const pt = (e) => { const r = cvP.getBoundingClientRect(); return [(e.clientX - r.left) * bw / r.width, (e.clientY - r.top) * bh / r.height]; };
    cvP.addEventListener("pointerdown", (e) => { abajo = true; ult = null; quitaPista(ov); audio(); try { cvP.setPointerCapture(e.pointerId); } catch (x) {} borra(...pt(e)); });
    cvP.addEventListener("pointermove", (e) => { if (abajo && !listo) borra(...pt(e)); });
    const suelta = () => { abajo = false; ult = null; }; cvP.addEventListener("pointerup", suelta); cvP.addEventListener("pointercancel", suelta);
    const iv = setInterval(() => {
      if (!ok || listo) return; const d = m.getImageData(0, 0, mw, mh).data; let v = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) v++;
      if (v / (mw * mh) > .55) { listo = true; cvP.classList.add("fuera"); caja.classList.add("completa"); S.sys.burst(W / 2, H * .43, 120, ["#ff8fc7", "#ffd98a", "#fff4dd"], 380, 40); lluviaPetalos(ov, 40); campanita(3); arpegio(); corazon.classList.add("lleno"); leer(texto); fuegos(ov, S, 3); }
    }, 350); alCerrar(() => clearInterval(iv));
    di("");
  };

  /* =====================================================================
     5. 🎶 EL CORAZÓN QUE LATE CON LA CANCIÓN (pieza final)
     ===================================================================== */
  FX.corazonCancion = function (fx) {
    const L = G(fx, "corazon"), fin = G(fx, "corazonFinal"), BPM = (fx && +fx.bpm) || 96, ms = 60000 / BPM;
    const ov = capa(fx, "d10-corazon", "El corazón que late", .8); let ok = true; alCerrar(() => { ok = false; });
    const di = nar(ov); const tit = (fx && fx.musicaTitulo) || "Estoy enamorado"; ov.appendChild(el("p", "d6-pista", "♫ " + tit + " ♫"));
    const hp = (t) => [16 * Math.pow(Math.sin(t), 3), -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
    const pet = []; for (let i = 0; i < 230; i++) { const [x, y] = hp(rnd(0, TAU)), k = i < 70 ? 1 : Math.sqrt(Math.random()) * .96; pet.push({ x: x * k, y: y * k, s: rnd(.7, 1.2) * (i < 70 ? 1.15 : 1), a: rnd(0, TAU), f: rnd(0, TAU), c: pick(PET) }); }
    let pulso = 0, ultLat = -1e9, cuenta = 0, fraseN = 0, ondas = [], mediaG = 0;
    const S = lienzo(ov, (cx, dt, t, S) => {
      const W = S.W, H = S.H, k = Math.min(W * .62, H * .42) / 34, x0 = W / 2, y0 = H * .4, ahora = performance.now();
      /* detectar el latido: graves de la canción si se puede; si no, un ritmo fijo */
      let late = false; const A = analizador();
      if (A && !musa.paused) { A.n.getByteFrequencyData(A.buf); let e = 0; for (let i = 1; i < 7; i++) e += A.buf[i]; e /= 6; mediaG = mediaG * .95 + e * .05; if (e > mediaG * 1.18 && e > 90 && ahora - ultLat > 300) late = true; if (!late && ahora - ultLat > 1400) late = true; }
      else if (ahora - ultLat > ms) late = true;
      if (late) { ultLat = ahora; pulso = 1; ondas.push(0); cuenta++; S.sys.burst(x0, y0, 10, ["#ff8fc7", "#ffd98a", "#fff4dd"], 140, 20); if (cuenta % 8 === 1 && fraseN <= L.length) { di(fraseN < L.length ? L[fraseN] : fin); fraseN++; } }
      pulso *= Math.exp(-dt * 5); const esc = 1 + .1 * pulso + .015 * Math.sin(t * 2);
      cx.save(); cx.translate(x0, y0); cx.scale(esc, esc);
      const glow = cx.createRadialGradient(0, 0, 0, 0, 0, 22 * k); glow.addColorStop(0, `rgba(255,100,160,${.25 + .3 * pulso})`); glow.addColorStop(1, "rgba(255,100,160,0)"); cx.fillStyle = glow; cx.fillRect(-26 * k, -26 * k, 52 * k, 52 * k);
      pet.forEach((q) => { const sw = Math.sin(t * 1.6 + q.f) * .12; cx.save(); cx.translate(q.x * k, q.y * k); cx.rotate(q.a + sw); cx.fillStyle = q.c; cx.globalAlpha = .93; const s = q.s * k * 1.25; cx.beginPath(); cx.ellipse(0, 0, s * 1.05, s * .62, 0, 0, TAU); cx.fill(); cx.restore(); });
      cx.restore(); cx.globalAlpha = 1;
      ondas = ondas.filter((u) => u < 1); ondas = ondas.map((u) => u + dt * .9); ondas.forEach((u) => { cx.strokeStyle = `rgba(255,150,200,${(1 - u) * .5})`; cx.lineWidth = 3; cx.beginPath(); cx.arc(x0, y0, 14 * k * (1 + u * .9), 0, TAU); cx.stroke(); });
      S.sys.draw(cx, dt);
    });
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; pulso = 1; const r = ov.getBoundingClientRect(); for (let i = 0; i < 6; i++) petalo(ov, e.clientX - r.left + rnd(-20, 20), e.clientY - r.top - 10); tono(rnd(500, 800), 0, .25, "sine", .03); });
    motas(ov, S, "#ffb3d9"); esperar(ov, () => { if (!ok) return; lluviaPetalos(ov, 20); }, 1500); di("");
  };

  /* =====================================================================
     6. ESCENA EN REPOSO: telescopio central brillante y foto como portada (sin tocar app.js)
     ===================================================================== */
  function decorar(core) {
    if (core.hasAttribute("data-d10")) return; core.setAttribute("data-d10", "1");
    const icono = (core.textContent || "").trim() || "🔭"; core.textContent = "";
    core.append(el("span", "d6-rayos"), el("span", "d6-aro"), el("span", "d6-brillo"), el("span", "d6-emoji", icono));
    [[-14, 6, 15, 0], [96, 0, 12, .7], [102, 52, 16, 1.4], [-18, 60, 11, 2], [88, 96, 14, .3], [8, 104, 12, 1.1], [48, -22, 13, 1.8]].forEach((c, i) => {
      const s = el("span", "d6-chispa", i % 3 === 0 ? "✦" : i % 3 === 1 ? "♥" : "★"); s.style.setProperty("--x", c[0] + "%"); s.style.setProperty("--y", c[1] + "%"); s.style.setProperty("--s", c[2] + "px"); s.style.setProperty("--r", c[3] + "s"); s.style.setProperty("--d", 2 + (i % 3) * .5 + "s"); core.appendChild(s);
    });
    core.appendChild(el("span", "d6-play", "▶"));
  }
  /* la foto como portada: se pone de fondo de la escena solo si el archivo existe */
  function portada(stage) {
    if (stage.hasAttribute("data-d10f")) return; stage.setAttribute("data-d10f", "1");
    const gift = (window.ADVENT_CONTENT || [])[9], ruta = (gift && gift.effects && gift.effects.foto) || FOTO, im = new Image();
    im.onload = () => stage.style.setProperty("--d10-foto", `url("${ruta}")`) || stage.classList.add("con-foto"); im.src = ruta;
  }
  let pend = false;
  const buscar = () => { pend = false; document.querySelectorAll(".scene-day-10 .diorama-core:not([data-d10])").forEach(decorar); document.querySelectorAll(".scene-day-10 .diorama-stage:not([data-d10f])").forEach(portada); };
  const vigilar = () => { if (!pend) { pend = true; requestAnimationFrame(buscar); } };
  if (window.MutationObserver) new MutationObserver(vigilar).observe(document.body, { childList: true, subtree: true });
  vigilar();

  const prev = FX.stopAll;
  FX.stopAll = function () { if (musa) { musa.pause(); clearInterval(musaIv); } if (typeof prev === "function") return prev.apply(this, arguments); };
})();
