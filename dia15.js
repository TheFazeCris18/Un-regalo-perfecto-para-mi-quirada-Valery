/*
 * DÍA 15 · El árbol de los deseos   
 *
 *   coreEffect "arbolDeseos15" → 🎄 el cuadro central abre una noche nevada con un árbol de Navidad dibujado:
 *        · luces de colores que parpadean, estrella dorada en la punta, regalitos al pie y nieve que cae
 *        · 12 adornos: cada uno guarda un deseo para Valery; al tocarlo se balancea, se enciende y el deseo aparece en un papelito
 *        · al abrir los 12, el árbol se ilumina por completo, estallan fuegos y sale el mensaje final
 *        · con el árbol completo, la estrella de la punta se puede tocar: guarda un mensaje secreto
 *        · el progreso se guarda en el dispositivo (para el final del día, parte 5)
 *   Todos los textos se editan en content.js > día 15 > "effects" (deseos, final, secreto, pista).
 *
 *   la canción «Golden Hour» suena con el árbol (arranca al tocar el primer adorno o con el botón ▶):
 *        · las luces del árbol laten con los graves, medios y agudos de la canción real (análisis en effects > "niveles")
 *        · la estrella da un latido en cada pulso (effects > "compases") y se encienden chispas y adornos al compás
 *        · frases hermosas aparecen en el papelito en su segundo exacto (effects > "frasesTiempo"); los deseos siempre tienen prioridad
 *        · barra de progreso con tiempo y botón de pausa; si la música no carga, el árbol sigue funcionando sin ella
 *
 *   los cuadritos 🕯️ velas y 🔔 campanas (textos en content.js > día 15 > effects > "velas" y "campanas")
 *        🕯️ velasDeseos   · cada vela se enciende MANTENIENDO el dedo (chispa que crece + destello); cada una revela un DESEO para Valery;
 *                           con las 4 encendidas se dibuja un candelabro dorado y aparece «un momento para respirar» (guía de inhalar/exhalar
 *                           que ilumina las llamas mientras ella pide un deseo en silencio; sin micrófono)
 *        🔔 campanasDeseos · dos modos: carillón libre (tocar o deslizar el dedo) y melodía (las campanas se iluminan en secuencia y ella la repite);
 *                           secreto: tocar las 5 de izquierda a derecha, rápido
 *        💡 las 4 lamparitas: cada cuadrito terminado enciende una luz en el árbol (se guarda en el dispositivo; la Parte 5 las usa en el final)
 *        📳 vibración suave en el celular y progreso guardado, como en el día 14
 *   OJO: el árbol central ahora se llama FX.arbolDeseos15 (coreEffect de content.js). El nombre «arbolDeseos» ya lo usa el día 12
 *        (propEffects de la esfera de nieve) y no se debe pisar.
 *   Reutiliza dia6.js: va DESPUÉS de dia14.js en index.html.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia15.js: falta dia6.js"); return; }
  const { el, rnd, pick, tono, campanita, arpegio, whoosh, abrirCapa, lienzo, alCerrar, audio } = U;

  const NOTAS = [523, 587, 659, 784, 880, 1047, 1175, 1319];     /* escala pentatónica: todo suena bonito */
  const COL = ["#ff4d6d", "#ffd23f", "#4de1ff", "#c3a6ff", "#7fe3b0", "#ff8fc7"];
  const PAL = [["#ffd23f", "#ff4d6d", "#fff4dd"], ["#4de1ff", "#c3a6ff", "#ffffff"], ["#7fe3b0", "#ffd98a", "#ff8fc7"]];
  /* posiciones de los adornos sobre el dibujo del árbol (coordenadas del dibujo: 300 × 420) */
  const POS = [[150, 115], [125, 165], [178, 172], [100, 222], [150, 208], [200, 226], [82, 280], [122, 270], [180, 282], [222, 290], [105, 308], [190, 310]];
  const DEF = {
    pista: "Toca los adornos del árbol para descubrir cada deseo 🎄",
    deseos: ["Deseo que cada mañana te encuentre con una sonrisa.", "Deseo que nunca te falte la calma, mi querida Valery. ♥"],
    final: "El árbol ya brilla completo… porque cada deseo lo escribí pensando en ti. Te quiero muchísimo, mi querida Valery. ♥",
    secreto: "🌟 Mensaje secreto: la estrella de la punta guarda el deseo más grande de todos… que cada día contigo sea una Navidad. ♥"
  };
  const MUSICA = "media/musica/golden-hour-dia15.mp3", VOL = .6;
  const mmss = (t) => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
  let musa = null; const pararMusica = () => { try { if (musa) musa.pause(); } catch (e) {} };
  const LS = "d15-local", memoria = {};
  const leer = () => { try { return Object.assign({}, memoria, JSON.parse(localStorage.getItem(LS)) || {}); } catch (e) { return Object.assign({}, memoria); } };
  const marcar = (k) => {
    if (leer()[k]) { window.dispatchEvent(new Event("d15-progreso")); return; }
    memoria[k] = 1; try { const p = leer(); p[k] = 1; localStorage.setItem(LS, JSON.stringify(p)); } catch (e) {}
    try { window.dispatchEvent(new Event("d15-progreso")); } catch (e) {}      /* avisa a las lamparitas del árbol */
  };
  const vibra = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function confeti(ov, n) {
    if (!ov || !ov.isConnected || reducido()) return;
    for (let i = 0; i < n; i++) {
      const c = el("i", "d15-conf");
      c.style.cssText = `left:${rnd(0, 100)}%;background:${pick(COL)};--t:${rnd(2.6, 5)}s;--r:${rnd(0, 1.2)}s;--dx:${rnd(-70, 70) | 0}px`;
      ov.appendChild(c); setTimeout(() => c.remove(), 6500);
    }
  }
  const campana = (f) => { tono(f, 0, .8, "sine", .05); tono(f * 2.01, 0, .45, "sine", .014); tono(f * 3.02, 0, .25, "sine", .006); };

  /* ---------- el dibujo del árbol (SVG) ---------- */
  const mitad = (y) => Math.max(
    y >= 40 && y <= 150 ? 55 * (y - 40) / 110 : 0,
    y >= 90 && y <= 230 ? 80 * (y - 90) / 140 : 0,
    y >= 150 && y <= 320 ? 105 * (y - 150) / 170 : 0);
  function arbolSVG() {
    let luces = "", cuerdas = "", k = 0;
    [86, 124, 162, 200, 238, 276, 308].forEach((y, r) => {
      const hw = mitad(y) * .86, n = Math.max(3, Math.round(hw * 2 / 21)); let d = "";
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), x = 150 - hw + 2 * hw * t, yy = y + 9 * Math.sin(Math.PI * t);
        d += (i ? "L" : "M") + x.toFixed(1) + " " + yy.toFixed(1);
        luces += `<circle class="luz l${k % 3}" style="animation-delay:${(k * .37 % 2.4).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="3.4"/>`; k++;
      }
      cuerdas += `<path d="${d}" fill="none" stroke="#1d3b24" stroke-width="1.2" opacity=".7"/>`;
    });
    const estrella = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8.5 : 20; return (150 + r * Math.cos(a)).toFixed(1) + "," + (40 + r * Math.sin(a)).toFixed(1); }).join(" ");
    return `<svg viewBox="0 0 300 420" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="d15v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e9e5b"/><stop offset="1" stop-color="#0f5a35"/></linearGradient>
        <linearGradient id="d15t" x1="0" x2="1"><stop offset="0" stop-color="#5a3318"/><stop offset=".5" stop-color="#8a5530"/><stop offset="1" stop-color="#4a2a14"/></linearGradient>
      </defs>
      <ellipse cx="150" cy="392" rx="140" ry="22" fill="#e9f2ff" opacity=".9"/>
      <rect x="132" y="318" width="36" height="52" rx="4" fill="url(#d15t)"/>
      <polygon points="150,150 45,320 255,320" fill="url(#d15v)" stroke="#0a3d24" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="150,90 70,230 230,230" fill="url(#d15v)" stroke="#0a3d24" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="150,40 95,150 205,150" fill="url(#d15v)" stroke="#0a3d24" stroke-width="2" stroke-linejoin="round"/>
      <path d="M45 320 Q70 308 95 320 Q120 308 150 320 Q180 308 205 320 Q230 308 255 320" fill="#f4f9ff" opacity=".85"/>
      ${cuerdas}${luces}
      <g class="regalos"><rect x="52" y="364" width="38" height="30" rx="3" fill="#c0392b"/><rect x="68" y="364" width="6" height="30" fill="#ffd23f"/><rect x="204" y="368" width="42" height="26" rx="3" fill="#2f6fd0"/><rect x="222" y="368" width="6" height="26" fill="#fff4dd"/><rect x="172" y="378" width="26" height="18" rx="3" fill="#8a3fc0"/><rect x="182" y="378" width="6" height="18" fill="#ffd98a"/></g>
      <g class="d15-rayos"><circle cx="150" cy="40" r="30" fill="#ffd23f" opacity=".22"/></g>
      <polygon class="d15-estrella-dib" points="${estrella}" fill="#ffd23f" stroke="#ffb300" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>`;
  }

  /* =====================================================================
     1. 🎄 EL ÁRBOL DE LOS DESEOS (cuadro central)
     ===================================================================== */
  FX.arbolDeseos15 = function (fx) {
    const deseos = (Array.isArray(fx && fx.deseos) && fx.deseos.length ? fx.deseos : DEF.deseos).slice(0, POS.length), total = deseos.length;
    const ov = abrirCapa("d15 d15-arbol-ov", "El árbol de los deseos"), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    ov.appendChild(el("div", "d15-cielo",
      '<i class="luna"></i>' + Array.from({ length: 40 }, () => `<em style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(1, 58).toFixed(1)}%;--r:${rnd(0, 3).toFixed(2)}s">✦</em>`).join("") +
      Array.from({ length: 38 }, () => `<b style="left:${rnd(0, 100).toFixed(1)}%;width:${rnd(3, 7).toFixed(1)}px;height:${rnd(3, 7).toFixed(1)}px;--t:${rnd(6, 13).toFixed(1)}s;--r:-${rnd(0, 12).toFixed(1)}s;--dx:${rnd(-40, 40) | 0}px"></b>`).join("")));
    ov.appendChild(el("div", "d15-colinas", '<i class="c1"></i><i class="c2"></i>'));
    const arbol = el("div", "d15-arbol", arbolSVG()), ornamentos = [];
    POS.slice(0, total).forEach(([x, y], i) => {
      const b = el("button", "d15-adorno"); b.type = "button"; b.setAttribute("aria-label", "Adorno " + (i + 1) + ": toca para descubrir un deseo");
      b.style.cssText = `left:${(x / 3).toFixed(2)}%;top:${(y / 4.2).toFixed(2)}%;--oc:${i === total - 1 ? "#ffd23f" : COL[i % COL.length]};--d:${(i * .31).toFixed(2)}s`;
      b.onclick = () => abre(i); arbol.appendChild(b); ornamentos.push(b);
    });
    const estrellaBtn = el("button", "d15-estrella-btn"); estrellaBtn.type = "button"; estrellaBtn.setAttribute("aria-label", "Estrella de la punta del árbol"); arbol.appendChild(estrellaBtn);
    const panel = el("div", "d15-panel", '<small class="cont"></small><p></p>'), cont = panel.querySelector(".cont"), texto = panel.querySelector("p");
    const pista = el("p", "d6-pista", fx && fx.pista || DEF.pista);
    const otra = el("button", "d15-btn otra off", "↺ Otra vez"); otra.type = "button";
    const ctrl = el("div", "d15-ctrl", '<button type="button" class="pp" aria-label="Poner o pausar la música">▶</button><span class="tt">0:00</span><div class="barra"><i></i></div><span class="td">♪</span>');
    const pp = ctrl.querySelector(".pp"), tt = ctrl.querySelector(".tt"), td = ctrl.querySelector(".td"), progreso = ctrl.querySelector(".barra i");
    ov.append(arbol, panel, pista, ctrl, otra, lamparas());
    /* datos del análisis de la canción (opcionales) */
    const compases = Array.isArray(fx && fx.compases) ? fx.compases : [], nv = (fx && fx.niveles) || null, paso = (nv && Number(nv.paso)) || .25;
    const frasesT = (Array.isArray(fx && fx.frasesTiempo) ? fx.frasesTiempo : []).slice().sort((a, b) => a.t - b.t);

    const vistos = new Set(); let completo = false, secretoVisto = false; const timers = [];
    const later = (f, ms) => { const id = setTimeout(f, ms); timers.push(id); return id; };
    alCerrar(() => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); pararMusica(); });
    const centro = (n) => { const r = n.getBoundingClientRect(), o = ov.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; };
    let ocupado = 0, latido = 0, ci = 0, fi = 0, raf = 0, iniciada = false, bajo = 0, medio = 0, agudo = 0;
    const muestra = (t, modo) => {                       /* modo: "deseo" (por defecto) · "musica" · "secreto" */
      texto.textContent = t; panel.classList.toggle("secreto", modo === "secreto"); panel.classList.toggle("musica", modo === "musica");
      panel.classList.remove("ver"); void panel.offsetWidth; panel.classList.add("ver");
      cont.textContent = modo === "secreto" ? "🌟 SECRETO" : modo === "musica" ? "♪ HORA DORADA" : "🎄 " + vistos.size + "/" + total;
      if (modo !== "musica") ocupado = Date.now() + (modo === "secreto" ? 9000 : completo ? 12000 : 7000);   /* las frases de la canción esperan */
    };
    const nivel = (banda, t) => { const q = nv && nv[banda]; if (!q) return 0; return (q.charCodeAt(Math.min(q.length - 1, Math.max(0, Math.floor(t / paso)))) - 48) / 9; };

    /* ---- la música ---- */
    const silencio = () => typeof U.silencio === "function" && U.silencio();
    function arrancar() {
      try {
        const src = (fx && fx.musica) || MUSICA; document.querySelectorAll("audio").forEach((a) => { if (a !== musa) a.pause(); });   /* que no se encimen dos canciones */
        if (!musa || musa.__o !== src) { pararMusica(); musa = new Audio(src); musa.__o = src; }
        musa.loop = false; musa.volume = VOL;
        musa.onended = () => { pp.textContent = "▶"; ov.classList.remove("musica"); iniciada = false; };
        musa.onerror = () => { pp.textContent = "▶"; ov.classList.remove("musica"); td.textContent = "sin música"; };
        if (!iniciada) { musa.currentTime = 0; ci = 0; fi = 0; }
        iniciada = true; ov.classList.add("musica"); pp.textContent = "❚❚";
        if (!silencio()) musa.play().catch(() => { pp.textContent = "▶"; ov.classList.remove("musica"); });
      } catch (e) {}
    }
    pp.onclick = () => { audio(); if (!musa || !iniciada) arrancar(); else if (musa.paused) { musa.play().catch(() => {}); pp.textContent = "❚❚"; } else { musa.pause(); pp.textContent = "▶"; } };

    /* un latido del compás */
    function latir(f) {
      ov.classList.remove("late"); void ov.offsetWidth; ov.classList.add("late"); latido++;
      for (let k = 0; k < 1 + Math.round(f * 2); k++) { const b = pick(ornamentos); b.classList.add("brilla"); later(() => b.classList.remove("brilla"), 480); }
      if (latido % 2 === 0) { const r = arbol.getBoundingClientRect(), o = ov.getBoundingClientRect(); S.sys.burst(r.left - o.left + r.width * rnd(.18, .82), r.top - o.top + r.height * rnd(.18, .8), 6 + Math.round(f * 10), PAL[0], 150, 30); }
    }
    /* cuadro a cuadro: pulsos, frases, brillo de las luces y progreso */
    function cuadro() {
      if (!ov.isConnected) return; raf = requestAnimationFrame(cuadro);
      if (!musa || !iniciada) return;
      const t = musa.currentTime || 0, dur = isFinite(musa.duration) ? musa.duration : 0;
      if (!musa.paused) {
        ov.classList.add("musica");
        while (ci < compases.length && compases[ci] <= t + .02) { if (compases[ci] > t - .35) latir(nivel("graves", t)); ci++; }
        while (fi < frasesT.length && frasesT[fi].t <= t) { if (Date.now() > ocupado) { muestra(frasesT[fi].texto, "musica"); fi++; } else if (t - frasesT[fi].t > 6) fi++; else break; }
      } else ov.classList.remove("musica");
      bajo += (nivel("graves", t) - bajo) * .3; medio += (nivel("medios", t) - medio) * .3; agudo += (nivel("agudos", t) - agudo) * .3;
      ov.style.setProperty("--p", bajo.toFixed(2)); ov.style.setProperty("--q", medio.toFixed(2)); ov.style.setProperty("--a", agudo.toFixed(2));
      tt.textContent = mmss(t); if (dur) { td.textContent = mmss(dur); progreso.style.width = Math.min(100, t / dur * 100).toFixed(1) + "%"; }
    }
    raf = requestAnimationFrame(cuadro);

    function abre(i) {
      audio(); if (!iniciada) arrancar(); const b = ornamentos[i], nuevo = !vistos.has(i);
      b.classList.remove("balancea"); void b.offsetWidth; b.classList.add("balancea"); campana(NOTAS[i % NOTAS.length]); vibra(nuevo ? 22 : 10);
      pista.classList.add("off");
      const [x, y] = centro(b); S.sys.burst(x, y, nuevo ? 46 : 14, [COL[i % COL.length], "#fff", "#ffd98a"], 220, 42);
      if (!nuevo) { muestra(deseos[i]); return; }
      vistos.add(i); b.classList.add("ya"); muestra(deseos[i]);
      if (vistos.size === total) later(final, 1500);
    }
    function final() {
      if (completo) return; completo = true; marcar("arbol"); ov.classList.add("completo"); whoosh(); arpegio(); campanita(4); vibra([40, 40, 80]);
      muestra(fx && fx.final || DEF.final); confeti(ov, 120);
      for (let i = 0; i < 6; i++) later(() => ov.isConnected && S.sys.burst(S.W * rnd(.2, .8), S.H * rnd(.12, .42), 90, pick(PAL), 340, 60), i * 300);
      estrellaBtn.classList.add("lista"); later(() => otra.classList.remove("off"), 1200);
    }
    estrellaBtn.onclick = () => {
      if (!completo) { audio(); campana(1568); muestra("Esa estrella se enciende cuando el árbol tenga todos sus deseos ✨"); return; }
      audio(); secretoVisto = true; marcar("secreto"); muestra(fx && fx.secreto || DEF.secreto, "secreto"); arpegio(); campanita(3); vibra([30, 30, 30, 30, 90]);
      const [x, y] = centro(estrellaBtn); for (let k = 0; k < 4; k++) later(() => ov.isConnected && S.sys.burst(x + rnd(-40, 40), y + rnd(-10, 50), 80, pick(PAL), 320, 55), k * 260); confeti(ov, 50);
    };
    otra.onclick = () => {
      audio(); vistos.clear(); completo = false; ov.classList.remove("completo"); estrellaBtn.classList.remove("lista");
      ornamentos.forEach((b) => b.classList.remove("ya")); otra.classList.add("off"); panel.classList.remove("ver"); pista.classList.remove("off");
    };
  };

  /* =====================================================================
     🕯️ VELAS DE LOS DESEOS y 🔔 CAMPANAS
     ===================================================================== */
  const ICONOS = ["🕯️", "🔔", "🎁", "🌟"], CLAVES = ["velas", "campanas", "regalo", "estrella"];
  /* config del cuadrito: effects[k] (si el motor entrega el día completo, también effects.effects[k]) */
  const cfg = (fx, k) => { const e = (fx && fx[k]) ? fx : (fx && fx.effects); return (e && e[k]) || {}; };
  const centroDe = (ov, n) => { const r = n.getBoundingClientRect(), o = ov.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; };
  const textoDe = (v) => (typeof v === "string") ? { t: "", texto: v } : { t: (v && (v.t || v.titulo)) || "", texto: (v && v.texto) || "" };
  const cieloHTML = (luna, estrellas, polvo) => (luna ? '<i class="luna"></i>' : "") +
    Array.from({ length: estrellas }, () => `<em style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(1, 58).toFixed(1)}%;--r:${rnd(0, 3).toFixed(2)}s">✦</em>`).join("") +
    Array.from({ length: polvo }, () => `<b style="left:${rnd(0, 100).toFixed(1)}%;width:${rnd(3, 7).toFixed(1)}px;height:${rnd(3, 7).toFixed(1)}px;--t:${rnd(6, 13).toFixed(1)}s;--r:-${rnd(0, 12).toFixed(1)}s;--dx:${rnd(-40, 40) | 0}px"></b>`).join("");

  /* papelito de texto (el mismo del árbol) */
  function papelito(ov) {
    const panel = el("div", "d15-panel", '<small class="cont"></small><p></p>'), cont = panel.querySelector(".cont"), texto = panel.querySelector("p");
    const dice = (cab, t, modo) => {
      texto.textContent = t; cont.textContent = cab; panel.classList.toggle("secreto", modo === "secreto");
      panel.classList.remove("ver"); void panel.offsetWidth; panel.classList.add("ver");
    };
    ov.appendChild(panel); return { panel, dice };
  }
  /* 💡 las 4 lamparitas de progreso: una por cuadrito terminado (también las usa el árbol y, en la Parte 5, el final) */
  function lamparas() {
    const w = el("div", "d15-lamps"); w.setAttribute("role", "img"); w.setAttribute("aria-label", "Luces del árbol: una por cada cuadrito terminado");
    ICONOS.forEach((ic) => w.appendChild(el("i", "", ic)));
    const pinta = () => { const p = leer(); Array.from(w.children).forEach((n, i) => n.classList.toggle("on", !!p[CLAVES[i]])); };
    const h = () => { if (!w.isConnected) { window.removeEventListener("d15-progreso", h); return; } pinta(); };
    window.addEventListener("d15-progreso", h); pinta(); return w;
  }
  FX.d15Progreso = () => { const p = leer(); return CLAVES.filter((k) => p[k]); };

  /* ---------------------------------------------------------------------
     🕯️ VELAS: mantener presionado → chispa → destello → un deseo para Valery
     --------------------------------------------------------------------- */
  const DEF_VELAS = {
    pista: "Mantén el dedo sobre cada vela hasta que se encienda 🕯️",
    deseos: [
      { t: "Ilusión", texto: "Deseo que nunca se te apague la ilusión, ni en los días más cansados. Que siempre encuentres un motivo para sonreír, mi querida Valery." },
      { t: "Sueños", texto: "Deseo que cada puerta que toques se abra con suavidad y que los sueños que llevas en el pecho lleguen a casa tal como los imaginaste." },
      { t: "Compañía", texto: "Deseo que estés rodeada de gente que te cuide como mereces, y que en tus días difíciles nunca te falte una mano que te sostenga." },
      { t: "Felicidad", texto: "Deseo que seas inmensamente feliz, mi niña bella. Y si en esa felicidad hay un lugarcito para mí, seré el chico más afortunado del mundo. ♥" }
    ],
    final: "Las cuatro velas están encendidas y juntas forman un candelabro dorado… porque cada deseo es para ti, mi querida Valery. Te quiero muchísimo. ♥",
    respirar: {
      boton: "🌬️ Un momento para respirar", otraVez: "🌬️ Respirar otra vez", inhala: "Inhala…", exhala: "Exhala…", pide: "Pide un deseo en silencio…",
      ciclos: 3, inhalaSeg: 4, exhalaSeg: 6, silencioSeg: 6,
      final: "Ese deseo que acabas de pedir quedó guardado en la luz de estas velas. Que se cumpla, Valery… y si puedo ayudar a que suceda, aquí estaré. ♥"
    }
  };
  const NOTA_VELA = [0, 2, 3, 4, 5];

  FX.velasDeseos = function (fx) {
    const C = cfg(fx, "velas"), R = Object.assign({}, DEF_VELAS.respirar, C.respirar || {});
    const items = (Array.isArray(C.deseos) && C.deseos.length ? C.deseos : DEF_VELAS.deseos).slice(0, 5).map(textoDe), total = items.length;
    const ov = abrirCapa("d15 d15-velas-ov", "Las velas de los deseos"), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    ov.style.setProperty("--lit", "0");
    const timers = [], later = (f, ms) => { const id = setTimeout(f, ms); timers.push(id); return id; };
    const est = items.map(() => ({ h: 0, on: false, sost: false, raf: 0, t0: 0, ult: 0 })), encendidas = new Set(), velas = [];
    alCerrar(() => { timers.forEach(clearTimeout); est.forEach((s) => cancelAnimationFrame(s.raf)); });
    ov.appendChild(el("div", "d15-cielo", cieloHTML(false, 30, 22)));

    /* el candelabro: copas siempre visibles; los brazos dorados se dibujan al encender todas */
    const W = 400, xs = items.map((_, i) => (i + .5) * W / total), mid = W / 2, x0 = xs[0], x1 = xs[total - 1];
    let brazos = `<path class="arm" pathLength="1" d="M${x0} 22 Q${x0} 88 ${mid} 88 Q${x1} 88 ${x1} 22"/>`;
    for (let i = 1; i < total - 1; i++) brazos += `<path class="arm" pathLength="1" d="M${xs[i]} 22 Q${xs[i]} 72 ${mid} 86"/>`;
    const copas = xs.map((x) => `<path class="copa" d="M${x - 18} 4 h36 l-8 15 h-20z"/>`).join("");
    const cande = el("div", "d15-cande", `<div class="fila"></div>
      <svg viewBox="0 0 400 134" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="d15oro" x1="0" x2="1"><stop offset="0" stop-color="#b8860b"/><stop offset=".5" stop-color="#ffe27a"/><stop offset="1" stop-color="#c8921a"/></linearGradient>
          <radialGradient id="d15fl" cx=".5" cy=".72" r=".62"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#fff2a8"/><stop offset=".62" stop-color="#ffb02e"/><stop offset="1" stop-color="#ff5f00" stop-opacity="0"/></radialGradient>
        </defs>
        ${brazos}<path class="pie" d="M${mid} 88 V116"/><path class="pie" d="M${mid - 64} 126 Q${mid} 104 ${mid + 64} 126"/>${copas}
      </svg>`);
    const fila = cande.querySelector(".fila");
    const { panel, dice } = papelito(ov);
    const pista = el("p", "d6-pista", C.pista || DEF_VELAS.pista);
    const respBtn = el("button", "d15-btn resp off", R.boton); respBtn.type = "button";
    const aire = el("div", "d15-aire", '<i></i><p class="aq"></p><small class="ac"></small>'), aq = aire.querySelector(".aq"), ac = aire.querySelector(".ac");

    const cab = (it) => "🕯️ " + encendidas.size + "/" + total + (it && it.t ? " · " + it.t.toUpperCase() : "");
    const enciendeFondo = () => ov.style.setProperty("--lit", (encendidas.size / total).toFixed(2));

    function chispa(i) {
      const s = est[i], [x, y] = centroDe(ov, velas[i].querySelector(".mecha"));
      S.sys.burst(x, y - 4, 1 + Math.round(s.h * 4), ["#ffd98a", "#fff4dd", "#ffb347"], 50 + s.h * 90, 24);
    }
    function pulsa(i) {
      const s = est[i], v = velas[i]; audio();
      if (s.on) {                                              /* una vela encendida vuelve a mostrar su deseo */
        const [x, y] = centroDe(ov, v.querySelector(".llama")); S.sys.burst(x, y, 12, ["#ffe27a", "#fff", "#ffb347"], 120, 30);
        campanita(1); vibra(10); dice(cab(items[i]), items[i].texto); pista.classList.add("off"); return;
      }
      if (s.sost) return;
      s.sost = true; cancelAnimationFrame(s.raf); s.t0 = performance.now() - s.h * 1200; s.ult = 0;
      v.classList.add("sostiene"); pista.classList.add("off"); vibra(8); tono(330, 0, .22, "sine", .02);
      const paso = (ahora) => {
        if (!s.sost || !ov.isConnected) return;
        s.h = Math.min(1, (ahora - s.t0) / 1200); v.style.setProperty("--h", s.h.toFixed(3));
        if (ahora - s.ult > 110) { s.ult = ahora; chispa(i); }
        if (s.h >= 1) { s.sost = false; enciende(i); return; }
        s.raf = requestAnimationFrame(paso);
      };
      s.raf = requestAnimationFrame(paso);
    }
    function suelta(i) {
      const s = est[i], v = velas[i]; if (!s.sost) return;
      s.sost = false; cancelAnimationFrame(s.raf); v.classList.remove("sostiene");
      const baja = () => { if (s.sost || s.on || !ov.isConnected) return; s.h = Math.max(0, s.h - .04); v.style.setProperty("--h", s.h.toFixed(3)); if (s.h > 0) s.raf = requestAnimationFrame(baja); };
      s.raf = requestAnimationFrame(baja);
    }
    function prende(i) {                                        /* solo lo visual y el estado (también al restaurar) */
      const s = est[i], v = velas[i]; s.on = true; s.sost = false; s.h = 1; v.style.setProperty("--h", "1"); v.classList.remove("sostiene"); v.classList.add("on");
      v.setAttribute("aria-label", "Vela " + (i + 1) + " encendida: toca para volver a leer su deseo"); encendidas.add(i); enciendeFondo();
    }
    function enciende(i) {
      cancelAnimationFrame(est[i].raf); prende(i); memoria["vela" + i] = 1;   /* sin escribir en el dispositivo en cada vela */
      const [x, y] = centroDe(ov, velas[i].querySelector(".llama")), d = el("div", "d15-destello"); d.style.cssText = `left:${x}px;top:${y}px`; ov.appendChild(d); later(() => d.remove(), 800);
      S.sys.burst(x, y, 56, ["#ffe27a", "#fff", "#ffb347", "#ff8fc7"], 250, 46);
      campana(NOTAS[NOTA_VELA[i] || 0]); whoosh(); vibra([30, 40, 50]);
      dice(cab(items[i]), items[i].texto);
      if (encendidas.size === total) later(() => completo(false), 1600);
    }
    function completo(restaurado) {
      cande.classList.add("oro"); ov.classList.add("oro"); marcar("velas"); pista.classList.add("off"); respBtn.classList.remove("off");
      if (restaurado) return;
      arpegio(); campanita(4); vibra([40, 40, 80]); dice("🕯️ CANDELABRO DORADO", C.final || DEF_VELAS.final); confeti(ov, 70);
      for (let k = 0; k < 4; k++) later(() => ov.isConnected && S.sys.burst(S.W * rnd(.2, .8), S.H * rnd(.3, .62), 80, ["#ffd23f", "#ffb347", "#fff4dd"], 300, 55), k * 280);
    }

    /* 🌬️ un momento para respirar: círculo que crece y se encoge, y las llamas respiran con ella (sin micrófono) */
    let respirando = false;
    function respirar() {
      if (respirando) return; respirando = true; audio(); respBtn.classList.add("off"); panel.classList.remove("ver"); ov.classList.add("respira"); aire.classList.add("ver");
      let c = 0; const ins = Math.max(2, Number(R.inhalaSeg) || 4), exs = Math.max(2, Number(R.exhalaSeg) || 6), ciclos = Math.max(1, Number(R.ciclos) || 3);
      const ciclo = () => {
        if (!ov.isConnected) return; if (c >= ciclos) { silencio(); return; }
        c++; aq.textContent = R.inhala; ac.textContent = c + " / " + ciclos; aire.style.setProperty("--dur", ins + "s"); ov.style.setProperty("--dur", ins + "s");
        ov.classList.remove("ex"); ov.classList.add("in"); tono(196, 0, ins, "sine", .014); tono(294, 0, ins, "sine", .008); vibra(12);
        later(() => {
          aq.textContent = R.exhala; aire.style.setProperty("--dur", exs + "s"); ov.style.setProperty("--dur", exs + "s"); ov.classList.remove("in"); ov.classList.add("ex");
          tono(165, 0, exs, "sine", .012); later(ciclo, exs * 1000);
        }, ins * 1000);
      };
      const silencio = () => {
        aq.textContent = R.pide; ac.textContent = "♥"; ov.classList.remove("ex"); ov.classList.add("in");
        later(fin, Math.max(3, Number(R.silencioSeg) || 6) * 1000);
      };
      const fin = () => {
        if (!ov.isConnected) return;
        ov.classList.remove("respira", "in", "ex"); aire.classList.remove("ver"); respirando = false;
        velas.forEach((v) => { const [x, y] = centroDe(ov, v.querySelector(".llama")); S.sys.burst(x, y, 40, ["#ffe27a", "#fff4dd", "#ffb347"], 200, 70); });
        arpegio(); campanita(3); vibra([30, 30, 30, 30, 90]); dice("🌠 TU DESEO", R.final || DEF_VELAS.respirar.final); confeti(ov, 40);
        respBtn.textContent = R.otraVez || DEF_VELAS.respirar.otraVez; later(() => respBtn.classList.remove("off"), 1500);
      };
      later(ciclo, 700);
    }
    respBtn.onclick = respirar;

    /* las velas */
    const lit = leer();
    items.forEach((it, i) => {
      const v = el("button", "d15-vela", `<span class="cabeza"><i class="halo"></i><i class="anillo"></i><i class="chispa"></i><span class="llama"><svg viewBox="0 0 22 44" aria-hidden="true"><path d="M11 1C13 13 21 19 21 31C21 38 17 43 11 43C5 43 1 38 1 31C1 19 9 13 11 1Z" fill="url(#d15fl)"/><ellipse cx="11" cy="34" rx="4" ry="7" fill="#fff" opacity=".85"/></svg></span></span><i class="mecha"></i><span class="cera"><u></u></span>`);
      v.type = "button"; v.style.cssText = `--k:${[.92, 1, .86, .97, .9][i % 5]};--i:${i}`; v.setAttribute("aria-label", "Vela " + (i + 1) + " de " + total + ": mantén presionado para encenderla");
      v.addEventListener("pointerdown", (e) => { e.preventDefault(); try { v.setPointerCapture(e.pointerId); } catch (_) {} pulsa(i); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => v.addEventListener(n, () => suelta(i)));
      v.addEventListener("contextmenu", (e) => e.preventDefault());
      v.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); pulsa(i); } });
      v.addEventListener("keyup", (e) => { if (e.key === "Enter" || e.key === " ") suelta(i); });
      fila.appendChild(v); velas.push(v);
      if (lit["vela" + i]) prende(i);                         /* el progreso guardado vuelve encendido */
    });
    ov.append(aire, cande, pista, respBtn, lamparas());
    if (encendidas.size === total) { completo(true); dice("🕯️ " + total + "/" + total, C.final || DEF_VELAS.final); }
  };

  /* ---------------------------------------------------------------------
     🔔 CAMPANAS: carillón libre · melodía · secreto
     --------------------------------------------------------------------- */
  const TONOS = [NOTAS[0], NOTAS[2], NOTAS[3], NOTAS[4], NOTAS[5]], COL_C = ["#ff4d6d", "#ffd23f", "#7fe3b0", "#4de1ff", "#c3a6ff"];
  const DEF_CAMP = {
    pista: "Toca o desliza el dedo sobre las campanas: suenan como un carillón de viento 🎐",
    modos: { libre: "🎐 Carillón libre", melodia: "🎵 Melodía" },
    secretoPista: "Psst… dicen que si las tocas todas, de izquierda a derecha y muy rápido, pasa algo 🤫",
    secreto: "🔓 Mensaje secreto: si las campanas pudieran hablar, repetirían tu nombre… porque a mí me suena a música. Gracias por existir, Valery. ♥",
    melodia: {
      pista: "Escucha cómo se iluminan las campanas y repite la melodía 🔔", empezar: "▶ Escuchar la melodía", repetir: "🔁 Escuchar otra vez", otraVez: "↺ Tocar otra vez",
      escucha: "Escucha con atención…", turno: "Tu turno: repítela tocando las campanas 🔔", fallo: "¡Casi! No importa, escucha otra vez ✨",
      rondas: [
        "¡Muy bien, Valery! Así suena tu risa, mi querida niña. ♥",
        "Tus manos hacen música hasta con las campanas.",
        "Cada nota que aciertas me hace quererte un poquito más.",
        "Ya casi, mi niña bella: la melodía ya es tuya.",
        "¡Perfecto! Esa melodía la escribí pensando en ti. ♥"
      ],
      final: "Tocaste la melodía completa, Valery. Cada campana sonó como suena tu risa: bonita, clara y capaz de alegrar cualquier día. Te quiero muchísimo. ♥",
      melodias: [[0, 2, 4], [2, 3, 4, 3], [0, 2, 3, 4, 2], [4, 3, 2, 3, 1, 0], [0, 1, 2, 3, 4, 3, 1]]
    }
  };
  const campanaSVG = (i) => `<svg viewBox="0 0 80 104" aria-hidden="true" focusable="false" style="color:${COL_C[i]}">
      <path d="M40 8 L26 -2 L26 14 Z M40 8 L54 -2 L54 14 Z" fill="currentColor" opacity=".95"/>
      <path d="M40 10 C23 10 19 27 19 45 C19 63 11 71 7 79 L73 79 C69 71 61 63 61 45 C61 27 57 10 40 10Z" fill="url(#d15oroC)" stroke="#7a4e08" stroke-width="2"/>
      <path d="M30 24 C26 32 25 42 25 52" fill="none" stroke="#fff8d0" stroke-width="3" stroke-linecap="round" opacity=".65"/>
      <rect x="4" y="77" width="72" height="8" rx="4" fill="url(#d15oroC)" stroke="#7a4e08" stroke-width="2"/>
      <circle cx="40" cy="93" r="7" fill="#b8860b" stroke="#7a4e08" stroke-width="1.5"/></svg>`;

  FX.campanasDeseos = function (fx) {
    const C = cfg(fx, "campanas"), M = Object.assign({}, DEF_CAMP.melodia, C.melodia || {}), MODOS = Object.assign({}, DEF_CAMP.modos, C.modos || {});
    let melodias = (Array.isArray(M.melodias) ? M.melodias : []).filter((a) => Array.isArray(a) && a.length).map((a) => a.map((n) => Math.max(0, Math.min(4, n | 0))));
    if (!melodias.length) melodias = DEF_CAMP.melodia.melodias; const NR = melodias.length;
    const ov = abrirCapa("d15 d15-camp-ov", "Las campanas de los deseos"), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const timers = [], later = (f, ms) => { const id = setTimeout(f, ms); timers.push(id); return id; };
    let tm = []; const lm = (f, ms) => { const id = setTimeout(f, ms); tm.push(id); return id; }, limpiaM = () => { tm.forEach(clearTimeout); tm = []; };
    alCerrar(() => { timers.forEach(clearTimeout); limpiaM(); });
    ov.appendChild(el("div", "d15-cielo", cieloHTML(true, 36, 34)));
    ov.appendChild(el("div", "d15-colinas", '<i class="c1"></i><i class="c2"></i>'));
    ov.insertAdjacentHTML("beforeend", '<svg class="d15-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><linearGradient id="d15oroC" x1="0" x2="1"><stop offset="0" stop-color="#b8860b"/><stop offset=".35" stop-color="#ffe27a"/><stop offset=".7" stop-color="#e0a82e"/><stop offset="1" stop-color="#8a5a0a"/></linearGradient></defs></svg>');
    const { panel, dice } = papelito(ov);
    const pista = el("p", "d6-pista", C.pista || DEF_CAMP.pista);
    const viga = el("div", "d15-viga", '<i></i><i></i><i></i><i></i><i></i><i></i>');
    const fila = el("div", "d15-camp-fila"), camps = [];
    const puntos = el("div", "d15-puntos"); for (let k = 0; k < NR; k++) puntos.appendChild(el("i"));
    const empezar = el("button", "d15-btn emp off", M.empezar); empezar.type = "button";
    const modos = el("div", "d15-modos", `<button type="button" class="act" data-m="libre">${MODOS.libre}</button><button type="button" data-m="melodia">${MODOS.melodia}</button>`);
    const [btnL, btnM] = modos.querySelectorAll("button");

    let modo = "libre", ronda = 0, pos = 0, secuencia = [], esperando = false, terminado = false, secretoVisto = !!leer().campanasSecreto, pulsado = false, ultima = -1, cuenta = 0, pistaDada = false;
    const golpes = [];

    /* una campana suena: se balancea, se ilumina y suelta chispitas */
    function golpe(i, auto) {
      const b = camps[i]; b.__sg = -(b.__sg || -1); b.style.setProperty("--sg", b.__sg);
      b.classList.remove("suena"); void b.offsetWidth; b.classList.add("suena");
      b.classList.add("brilla"); later(() => b.classList.remove("brilla"), auto ? 480 : 360);
      campana(TONOS[i]); if (!auto) vibra(9);
      const [x, y] = centroDe(ov, b.querySelector("svg")); S.sys.burst(x, y + 10, auto ? 14 : 9, [COL_C[i], "#fff", "#ffe27a"], 130, 34);
    }
    function toca(i) {
      audio(); if (modo === "libre" && !pistaDada) pista.classList.add("off"); golpe(i, false);
      if (modo === "libre") libre(i); else if (esperando) respuesta(i);
    }
    /* carillón libre + secreto: las 5 de izquierda a derecha, rápido */
    function libre(i) {
      const ahora = performance.now(); golpes.push([i, ahora]); if (golpes.length > 5) golpes.shift(); cuenta++;
      if (golpes.length === 5 && golpes.every((g, k) => g[0] === k) && ahora - golpes[0][1] <= (Number(C.secretoMs) || 3200)) { golpes.length = 0; descubre(); return; }
      if (!pistaDada && !secretoVisto && cuenta >= 14) { pistaDada = true; pista.textContent = C.secretoPista || DEF_CAMP.secretoPista; pista.classList.remove("off"); }
    }
    function descubre() {
      secretoVisto = true; marcar("campanasSecreto"); pista.classList.add("off");
      dice("🔓 SECRETO", C.secreto || DEF_CAMP.secreto, "secreto"); arpegio(); campanita(3); vibra([30, 30, 30, 30, 90]); confeti(ov, 70);
      camps.forEach((b, i) => later(() => { b.classList.add("brilla"); later(() => b.classList.remove("brilla"), 700); }, i * 120));
      for (let k = 0; k < 4; k++) later(() => ov.isConnected && S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.2, .5), 80, ["#ffd23f", "#4de1ff", "#ff8fc7", "#fff"], 320, 55), k * 260);
    }
    /* melodía */
    const puntosPinta = () => Array.from(puntos.children).forEach((p, k) => { p.classList.toggle("ok", k < ronda); p.classList.toggle("act", k === ronda && !terminado); });
    function reproducir() {
      limpiaM(); esperando = false; empezar.classList.add("off"); secuencia = melodias[ronda]; pos = 0; pista.textContent = "🎧 " + M.escucha; pista.classList.remove("off");
      secuencia.forEach((b, k) => lm(() => golpe(b, true), 700 + k * 640));
      lm(() => { esperando = true; pos = 0; pista.textContent = M.turno; empezar.textContent = M.repetir; empezar.classList.remove("off"); }, 700 + secuencia.length * 640 + 150);
    }
    function respuesta(i) {
      if (secuencia[pos] === i) { pos++; if (pos >= secuencia.length) { esperando = false; empezar.classList.add("off"); acierto(); } }
      else { esperando = false; empezar.classList.add("off"); dice("🔔 RONDA " + (ronda + 1) + "/" + NR, M.fallo); vibra(60); lm(reproducir, 1900); }
    }
    function acierto() {
      ronda++; puntosPinta(); const [x, y] = [S.W * .5, S.H * .34];
      S.sys.burst(x, y, 50, ["#ffd23f", "#fff", "#ff8fc7"], 260, 48); campanita(1); vibra([20, 30, 20]);
      if (ronda >= NR) { later(finalM, 900); return; }
      dice("🔔 RONDA " + ronda + "/" + NR + " ✓", (M.rondas && M.rondas[(ronda - 1) % M.rondas.length]) || ""); lm(reproducir, 2600);
    }
    function finalM() {
      terminado = true; marcar("campanas"); puntosPinta(); ov.classList.add("hecho"); pista.classList.add("off");
      dice("🎶 MELODÍA COMPLETA", M.final); whoosh(); arpegio(); campanita(4); vibra([40, 40, 80]); confeti(ov, 90);
      camps.forEach((b, i) => later(() => { b.classList.add("brilla"); later(() => b.classList.remove("brilla"), 800); }, i * 140));
      for (let k = 0; k < 5; k++) later(() => ov.isConnected && S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.15, .45), 90, ["#ffd23f", "#4de1ff", "#ff8fc7", "#c3a6ff"], 330, 58), k * 280);
      empezar.textContent = M.otraVez; later(() => empezar.classList.remove("off"), 1400);
    }
    function ponModo(m) {
      if (m === modo) return; audio(); modo = m; limpiaM(); esperando = false; golpes.length = 0;
      ov.classList.toggle("melodia", m === "melodia"); btnL.classList.toggle("act", m === "libre"); btnM.classList.toggle("act", m === "melodia");
      panel.classList.remove("ver"); pista.classList.remove("off");
      if (m === "melodia") { ronda = 0; terminado = false; ov.classList.remove("hecho"); pista.textContent = M.pista; empezar.textContent = M.empezar; empezar.classList.remove("off"); puntosPinta(); }
      else { pista.textContent = C.pista || DEF_CAMP.pista; empezar.classList.add("off"); }
    }
    btnL.onclick = () => ponModo("libre"); btnM.onclick = () => ponModo("melodia");
    empezar.onclick = () => { audio(); if (terminado) { terminado = false; ronda = 0; ov.classList.remove("hecho"); puntosPinta(); } reproducir(); };

    /* las campanas: tocar, o deslizar el dedo como si pasara el viento */
    COL_C.forEach((_, i) => {
      const b = el("button", "d15-campana", `<span class="cuerda"></span>${campanaSVG(i)}`); b.type = "button";
      b.style.cssText = `--bc:${COL_C[i]};--s:${(1.16 - i * .07).toFixed(2)};--i:${i}`; b.setAttribute("aria-label", "Campana " + (i + 1) + " de 5");
      b.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); toca(i); } });
      b.addEventListener("contextmenu", (e) => e.preventDefault());
      fila.appendChild(b); camps.push(b);
    });
    const cual = (n) => { const b = n && n.closest && n.closest(".d15-campana"); return b ? camps.indexOf(b) : -1; };
    fila.addEventListener("pointerdown", (e) => { const i = cual(e.target); if (i < 0) return; e.preventDefault(); pulsado = true; ultima = i; toca(i); });
    fila.addEventListener("pointermove", (e) => {
      if (!pulsado || modo !== "libre") return;
      const i = cual(document.elementFromPoint(e.clientX, e.clientY)); if (i >= 0 && i !== ultima) { ultima = i; toca(i); }
    });
    const fuera = () => { pulsado = false; ultima = -1; };
    ["pointerup", "pointercancel"].forEach((n) => { fila.addEventListener(n, fuera); window.addEventListener(n, fuera); });
    alCerrar(() => { ["pointerup", "pointercancel"].forEach((n) => window.removeEventListener(n, fuera)); });

    ov.append(viga, fila, pista, puntos, empezar, modos, lamparas());
  };

  /* 🎁 y 🌟 llegan en la Parte 4: por ahora un aviso amable para que los cuadritos no queden mudos */
  const proximamente = (titulo, icono, msg) => function () {
    const ov = abrirCapa("d15 d15-prox-ov", titulo);
    ov.appendChild(el("div", "d15-cielo", cieloHTML(true, 30, 26)));
    ov.appendChild(el("div", "d15-prox", `<b>${icono}</b><p>${msg}</p>`));
  };
  FX.regaloCapas = FX.regaloCapas || proximamente("El regalo", "🎁", "Este regalo todavía se está envolviendo, capa por capa… vuelve pronto, Valery. ♥");
  FX.estrellaFugaz = FX.estrellaFugaz || proximamente("La estrella", "🌟", "La estrella fugaz aún está terminando de cruzar el cielo… vuelve pronto, Valery. ♥");

  const prevStop = FX.stopAll;
  FX.stopAll = function () { pararMusica(); if (typeof prevStop === "function") return prevStop.apply(this, arguments); };

  /* escena en reposo: el 🎄 central brilla y muestra ▶ */
  const buscar = () => document.querySelectorAll(".scene-day-15 .diorama-core:not([data-d15])").forEach((c) => { c.setAttribute("data-d15", "1"); c.appendChild(el("span", "d6-play", "▶")); });
  if (window.MutationObserver) new MutationObserver(() => requestAnimationFrame(buscar)).observe(document.body, { childList: true, subtree: true });
  buscar();
})();
/* DÍA 15 · 🎁 regalo por capas y 🌟 estrellas fugaces.
   Textos editables en content.js > día 15 > effects > "regalo" y "estrella". */
(function () {
  "use strict";
  const FX = window.ValeryFX || {}, U = FX._d6;
  if (!U) return;
  const { el, rnd, abrirCapa, lienzo, alCerrar, audio, tono, campanita, arpegio, whoosh } = U;
  const ORO = ["#ffe27a", "#fff", "#ffb347", "#ff8fc7"];

  /* mejora: la canción del día 15 nunca suena dos veces a la vez (tarjeta y árbol) */
  const P = HTMLMediaElement.prototype, play = P.play, sonando = new Set();
  P.play = function () {
    if (String(this.currentSrc || this.src).includes("golden-hour-dia15")) {
      sonando.forEach((a) => { if (a !== this) a.pause(); }); sonando.add(this);
    }
    return play.apply(this, arguments);
  };

  const cfg = (fx, k) => ((fx && fx[k]) || (fx && fx.effects && fx.effects[k]) || {});
  const vibra = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  const marcar = (k) => {
    try { const p = JSON.parse(localStorage.getItem("d15-local")) || {}; p[k] = 1; localStorage.setItem("d15-local", JSON.stringify(p)); } catch (e) {}
    window.dispatchEvent(new Event("d15-progreso"));
  };

  /* escena común: cielo, papelito, lamparitas, temporizadores y partículas */
  function escena(clase, titulo, ayuda) {
    const ov = abrirCapa("d15 " + clase, titulo), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const timers = [], later = (f, ms) => timers.push(setTimeout(f, ms));
    ov.appendChild(el("div", "d15-cielo", '<i class="luna"></i>' + Array.from({ length: 34 }, () =>
      `<em style="left:${rnd(0, 100)}%;top:${rnd(1, 70)}%;--r:${rnd(0, 3)}s">✦</em>`).join("")));
    const panel = el("div", "d15-panel", '<small class="cont"></small><p></p>'), pista = el("p", "d6-pista", ayuda);
    const lamps = el("div", "d15-lamps"), claves = ["velas", "campanas", "regalo", "estrella"];
    ["🕯️", "🔔", "🎁", "🌟"].forEach((i) => lamps.appendChild(el("i", "", i)));
    const pinta = () => { const p = {}; (FX.d15Progreso ? FX.d15Progreso() : []).forEach((k) => (p[k] = 1)); claves.forEach((k, i) => lamps.children[i].classList.toggle("on", !!p[k])); };
    window.addEventListener("d15-progreso", pinta); pinta();
    alCerrar(() => { timers.forEach(clearTimeout); window.removeEventListener("d15-progreso", pinta); });
    ov.append(panel, pista, lamps);
    const dice = (cab, t, secreto) => {
      panel.querySelector(".cont").textContent = cab; panel.querySelector("p").textContent = t;
      panel.classList.toggle("secreto", !!secreto); panel.classList.remove("ver"); void panel.offsetWidth; panel.classList.add("ver"); pista.classList.add("off");
    };
    const chispas = (x, y, n, v) => ov.isConnected && S.sys.burst(x, y, n, ORO, v || 240, 46);
    const fiesta = () => { arpegio(); campanita(4); vibra([40, 40, 80]); for (let i = 0; i < 6; i++) later(() => chispas(S.W * rnd(.15, .85), S.H * rnd(.15, .5), 80, 320), i * 280); };
    return { ov, S, later, dice, pista, panel, chispas, fiesta };
  }

  /* ---------- 🎁 regalo por capas ---------- */
  FX.regaloCapas = function (fx) {
    const C = cfg(fx, "regalo"), capas = C.capas || [], E = escena("d15-regalo-ov", "El regalo por capas", C.pista);
    const caja = el("button", "d15p-caja c0", '<svg class="g15" viewBox="0 0 200 210" aria-hidden="true"><defs><linearGradient id="g15r" x1="0" x2="1"><stop offset="0" stop-color="#6d0f2c"/><stop offset=".45" stop-color="#e2365b"/><stop offset="1" stop-color="#7c1232"/></linearGradient><linearGradient id="g15o" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#a86f0c"/><stop offset=".4" stop-color="#fff0a8"/><stop offset=".65" stop-color="#e9ac25"/><stop offset="1" stop-color="#8a5606"/></linearGradient><pattern id="g15p" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#126a55"/><path d="M7 3l1.5 3 3.3.4-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3L2.200 6.400 5.500 6z" fill="#ffe27a"/><circle cx="19" cy="18" r="2.6" fill="#fff4dd"/></pattern></defs><g class="g15-base"><rect x="30" y="92" width="140" height="108" rx="8" fill="url(#g15r)"/><rect x="88" y="92" width="24" height="108" fill="url(#g15o)"/><rect x="30" y="188" width="140" height="5" fill="url(#g15o)"/></g><g class="g15-tapa"><rect x="22" y="68" width="156" height="30" rx="6" fill="url(#g15r)"/><rect x="86" y="68" width="28" height="30" fill="url(#g15o)"/><rect x="22" y="93" width="156" height="5" rx="2" fill="url(#g15o)"/></g><g class="g15-papel"><rect x="28" y="92" width="144" height="110" rx="7" fill="url(#g15p)"/><rect x="20" y="66" width="160" height="34" rx="6" fill="url(#g15p)" stroke="#ffe27a" stroke-width="1.5"/><path d="M28 100H172" stroke="#000" stroke-opacity=".3" stroke-width="4"/></g><g class="g15-cinta"><rect x="87" y="66" width="26" height="136" fill="url(#g15o)"/><rect x="20" y="126" width="160" height="18" fill="url(#g15o)"/></g><g class="g15-lazo"><path d="M96 64L68 108l17-4 7 14 14-52zM104 64l28 44-17-4-7 14-14-52z" fill="#c8204a"/><path d="M100 62C80 30 42 26 40 46C39 64 72 68 100 62ZM100 62C120 30 158 26 160 46C161 64 128 68 100 62Z" fill="url(#g15r)" stroke="#ffd98a" stroke-width="2"/><rect x="88" y="50" width="24" height="24" rx="9" fill="url(#g15o)"/></g><g class="g15-nota"><rect x="112" y="150" width="56" height="30" rx="4" fill="#fff4dd" stroke="#c8921a" transform="rotate(8 140 165)"/><text x="140" y="169" text-anchor="middle" font-size="10" font-style="italic" font-weight="700" fill="#8d1430" transform="rotate(8 140 165)">Para Valery</text></g></svg>');
    const otra = el("button", "d15-btn off", "↺ Envolver otra vez"); caja.type = otra.type = "button";
    const toques = [1, 4, 2, 3], ACCION = ["Jala el lazo 🎀", "Rompe el papel: toca varias veces", "Levanta la tapa", "Toca el corazón"];
    let capa = 0, n = 0, bloqueo = false;
    const rotulo = () => { caja.setAttribute("aria-label", ACCION[capa]); E.pista.textContent = ACCION[capa]; E.pista.classList.remove("off"); };
    caja.onclick = () => {
      if (bloqueo || capa > 3) return; audio(); n++; vibra(18); tono(392 + capa * 90 + n * 40, 0, .25, "sine", .05);
      caja.classList.remove("tiembla"); void caja.offsetWidth; caja.classList.add("tiembla");
      const r = caja.getBoundingClientRect(), o = E.ov.getBoundingClientRect(), x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height / 2;
      E.chispas(x, y, 14, 150); caja.style.setProperty("--rasga", n / toques[capa]);
      if (n < toques[capa]) return;
      bloqueo = true; n = 0; whoosh(); E.chispas(x, y, 70); caja.style.setProperty("--rasga", 0);
      E.dice("🎁 CAPA " + (capa + 1) + "/4", capas[capa] || "", capa === 3); capa++; caja.className = "d15p-caja c" + capa;
      if (capa > 3) { marcar("regalo"); E.fiesta(); otra.classList.remove("off"); }
      E.later(() => { bloqueo = false; if (capa <= 3) rotulo(); }, 900);
    };
    otra.onclick = () => { capa = n = 0; caja.className = "d15p-caja c0"; otra.classList.add("off"); E.panel.classList.remove("ver"); rotulo(); };
    E.ov.append(caja, otra); rotulo();
  };

  /* ---------- 🌟 estrellas fugaces: atrapar 5 dibuja un corazón ---------- */
  FX.estrellaFugaz = function (fx) {
    const C = cfg(fx, "estrella"), deseos = C.deseos || [], E = escena("d15-fugaz-ov", "La estrella fugaz", C.pista);
    const PTS = [[50, 86], [14, 46], [30, 14], [70, 14], [86, 46]], orden = [0, 1, 2, 3, 4];
    const cielo = el("div", "d15p-const", '<svg viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M50 86 C20 66 8 52 14 34 C19 12 42 10 50 32 C58 10 81 12 86 34 C92 52 80 66 50 86Z"/></svg>' +
      PTS.map(([x, y]) => `<i style="left:${x}%;top:${y}%">★</i>`).join(""));
    const fugaz = el("button", "d15p-fugaz", "<span>★</span>"), otra = el("button", "d15-btn off", "↺ Mirar el cielo otra vez");
    fugaz.type = otra.type = "button"; fugaz.setAttribute("aria-label", "Atrapar la estrella fugaz");
    const estrellas = cielo.querySelectorAll("i"); let n = 0;
    const lanza = () => {
      const der = Math.random() < .5; fugaz.style.top = rnd(36, 72) + "%"; fugaz.className = "d15p-fugaz";
      void fugaz.offsetWidth; fugaz.className = "d15p-fugaz " + (der ? "der" : "izq");
    };
    fugaz.addEventListener("animationend", () => { if (n < 5) E.later(lanza, 500); });
    fugaz.addEventListener("pointerdown", () => {
      if (n >= 5) return; audio(); vibra(25); campanita(2);
      const r = fugaz.getBoundingClientRect(), o = E.ov.getBoundingClientRect();
      E.chispas(r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, 60);
      estrellas[orden[n]].classList.add("on"); E.dice("🌟 DESEO " + (n + 1) + "/5", deseos[n] || ""); n++;
      fugaz.className = "d15p-fugaz"; void fugaz.offsetWidth;
      if (n < 5) { E.later(lanza, 900); return; }
      marcar("estrella"); cielo.classList.add("completo"); whoosh();
      E.later(() => { E.dice("💛 CONSTELACIÓN COMPLETA", C.final || "", true); E.fiesta(); otra.classList.remove("off"); }, 2600);
    });
    fugaz.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fugaz.dispatchEvent(new Event("pointerdown")); } });
    otra.onclick = () => { n = 0; cielo.classList.remove("completo"); estrellas.forEach((s) => s.classList.remove("on")); otra.classList.add("off"); E.panel.classList.remove("ver"); E.pista.classList.remove("off"); lanza(); };
    E.ov.append(cielo, fugaz, otra); E.later(lanza, 700);
  };
})();
/* DÍA 15 · 🎪 Caine, la foto y el final (se abre con las 4 lamparitas encendidas).
   Textos en content.js > día 15 > effects > "cierre". */
(function () {
  "use strict";
  const FX = window.ValeryFX || {}, U = FX._d6, arbol = FX.arbolDeseos15;
  if (!U || !arbol) return;
  const { el, rnd, abrirCapa, lienzo, alCerrar, audio, campanita, arpegio, whoosh } = U;

  FX.arbolDeseos15 = function (fx) {
    arbol.apply(this, arguments);
    const todas = document.querySelectorAll(".d15-arbol-ov"), ov = todas[todas.length - 1];
    if (!ov) return;
    const btn = el("button", "d15-btn d15f-abrir off", "🎪 Caine tiene una sorpresa"); btn.type = "button";
    const C = (fx && fx.cierre) || (fx && fx.effects && fx.effects.cierre) || {};
    btn.onclick = () => { audio(); final(C); };
    ov.appendChild(btn);
    if (FX.d15Progreso().length === 4) btn.classList.remove("off");
  };

  function final(C) {
    const ov = abrirCapa("d15 d15f", "El final del día 15"), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    if (FX._d15son) FX._d15son();
    const timers = [], later = (f, ms) => timers.push(setTimeout(f, ms));
    alCerrar(() => timers.forEach(clearTimeout));
    const lineas = C.caine || [];
    const telon = el("div", "d15f-telon", "<i></i><i></i>");
    const globo = el("button", "d15f-globo", "<b>🎪 Caine</b><p></p><small>Toca para seguir</small>"); globo.type = "button";
    const foto = el("figure", "d15f-foto", '<img src="media/fotos/valery-dia15.jpg" alt="Valery sonriendo al sol"><figcaption></figcaption>');
    const carta = el("p", "d15f-carta");
    foto.querySelector("figcaption").textContent = C.pie || ""; carta.textContent = C.carta || "";
    let i = 0;
    const brillo = (n) => ov.isConnected && S.sys.burst(S.W * rnd(.12, .88), S.H * rnd(.1, .5), n, ["#ffe27a", "#fff", "#ff4d6d", "#4de1ff"], 300, 52);
    const habla = () => {
      globo.querySelector("p").textContent = lineas[i] || "";
      globo.classList.remove("ver"); void globo.offsetWidth; globo.classList.add("ver");
    };
    globo.onclick = () => {
      audio(); campanita(1); i++;
      if (i < lineas.length) { brillo(30); habla(); return; }
      globo.remove(); ov.classList.add("revela"); whoosh(); arpegio(); campanita(4);
      for (let k = 0; k < 8; k++) later(() => brillo(80), k * 320);
    };
    ov.append(el("div", "d15f-escena"), globo, telon);
    ov.firstElementChild && ov.querySelector(".d15f-escena").append(foto, carta);
    habla(); later(() => { ov.classList.add("abierto"); whoosh(); }, 300);
  }
})();

/* la canción del día 15 en los cuadritos y en el final (continúa donde quedó) */
(function () {
  "use strict";
  const FX = window.ValeryFX || {}, U = FX._d6;
  if (!U) return;
  let m = null;
  FX._d15son = function () {
    try {
      if (!m) { m = new Audio("media/musica/golden-hour-dia15.mp3"); m.loop = true; m.volume = .35; }
      document.querySelectorAll("audio").forEach((a) => a.pause());
      const sigue = () => { if (U.silencio()) m.pause(); else m.play().catch(() => {}); };
      sigue();
      const ov = document.querySelector(".d6-ov:not(.sale)");
      if (ov) {
        ov.addEventListener("click", (e) => { if (e.target.closest(".d6-snd")) setTimeout(sigue, 0); }, true);
        ov.addEventListener("pointerdown", () => { if (m.paused) sigue(); });
      }
      U.alCerrar(() => m.pause());
    } catch (e) {}
  };
  ["velasDeseos", "campanasDeseos", "regaloCapas", "estrellaFugaz"].forEach((k) => {
    const abre = FX[k];
    if (abre) FX[k] = function () { abre.apply(this, arguments); FX._d15son(); };
  });
})();

/* animaciones extra: ambiente flotante, ondas al tocar y regalo más vistoso */
(function () {
  "use strict";
  const FX = window.ValeryFX || {}, U = FX._d6;
  if (!U || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { el, rnd, pick, alCerrar } = U;
  const COL = ["#ffd23f", "#ff4d6d", "#4de1ff", "#c3a6ff", "#ff8fc7"];
  function suelta(ov, sim, x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.28), d = rnd(50, 170), s = el("i", "d15x-chispa", pick(sim));
      s.style.cssText = `left:${x}px;top:${y}px;color:${pick(COL)};font-size:${rnd(14, 30)}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 60}px;--g:${rnd(-260, 260)}deg`;
      s.onanimationend = () => s.remove(); ov.appendChild(s);
    }
  }
  function ambiente(sim) {
    const ov = document.querySelector(".d6-ov.d15:not(.sale)"); if (!ov) return null;
    const capa = el("div", "d15x-amb", Array.from({ length: 16 }, () => `<i style="left:${rnd(0, 100)}%;color:${pick(COL)};font-size:${rnd(10, 26)}px;--t:${rnd(7, 14)}s;--r:-${rnd(0, 14)}s;--x:${rnd(-60, 60)}px">${pick(sim)}</i>`).join(""));
    ov.appendChild(capa);
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".d6-x,.d6-snd")) return;
      const r = ov.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, o = el("i", "d15x-onda");
      o.style.cssText = `left:${x}px;top:${y}px`; o.onanimationend = () => o.remove(); ov.appendChild(o); suelta(ov, sim, x, y, 7);
    }, true);
    return ov;
  }
  const TEMAS = { arbolDeseos15: ["✦", "❄"], velasDeseos: ["✨", "✦", "♥"], campanasDeseos: ["♪", "♫", "✦"], regaloCapas: ["♥", "✦", "❀"], estrellaFugaz: ["★", "✦", "✧"] };
  Object.keys(TEMAS).forEach((k) => {
    const abre = FX[k]; if (!abre) return;
    FX[k] = function () {
      abre.apply(this, arguments);
      const ov = ambiente(TEMAS[k]); if (!ov) return;
      if (k === "estrellaFugaz") for (let i = 0; i < 6; i++) { const m = el("i", "d15x-meteoro"); m.style.cssText = `left:${rnd(20, 110)}%;top:${rnd(0, 45)}%;--r:${rnd(0, 6)}s`; ov.appendChild(m); }
      if (k !== "regaloCapas") return;
      const pino = (x, h) => `<path transform="translate(${x} ${200 - h}) scale(${h / 100})" d="M0 0L22 34H10L30 64H16L38 100H-38L-16 64H-30L-10 34H-22Z"/>`;
      ov.appendChild(el("div", "g15-fondo", '<i class="aurora"></i>' + Array.from({ length: 50 }, () => `<b style="left:${rnd(0, 100)}%;--s:${rnd(2, 7)}px;--t:${rnd(6, 14)}s;--r:-${rnd(0, 14)}s;--x:${rnd(-50, 50)}px"></b>`).join("") +
        '<svg viewBox="0 0 800 220" preserveAspectRatio="xMidYMax slice"><path d="M0 130Q160 70 330 140T800 110V220H0Z" fill="#33508c"/><g fill="#0b2a35">' +
        [[40, 130], [105, 95], [165, 65], [640, 75], [705, 140], [770, 100]].map((p) => pino(p[0], p[1])).join("") +
        '</g><path d="M0 185Q200 140 420 182T800 170V220H0Z" fill="#dbe9ff"/></svg>'));
      ov.appendChild(el("div", "g15-guirnalda", Array.from({ length: 16 }, (_, i) => `<i style="--c:${COL[i % COL.length]};--r:-${i * .23}s;margin-top:${Math.round(Math.sin(i / 15 * Math.PI * 3) ** 2 * 22)}px"></i>`).join("")));
      const caja = ov.querySelector(".d15p-caja"); if (!caja) return;
      caja.insertAdjacentHTML("afterbegin", '<span class="g15-rayos"></span><span class="g15-sombra"></span>');
      const puntos = el("div", "d15x-puntos", "<i></i><i></i><i></i><i></i>"); ov.appendChild(puntos);
      let antes = 0, lluvia = 0;
      const mira = new MutationObserver(() => {
        const capa = Number((caja.className.match(/ c(\d)/) || [0, 0])[1]); if (capa === antes) return; antes = capa;
        Array.from(puntos.children).forEach((p, i) => p.classList.toggle("on", i < capa));
        const r = caja.getBoundingClientRect(), o = ov.getBoundingClientRect(), x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height / 2;
        if (capa) suelta(ov, [["🎀", "✦"], ["▰", "◆", "▲"], ["✨", "★"], ["♥", "💖", "✨"]][capa - 1], x, y, 34);
        clearInterval(lluvia);
        const viejo = ov.querySelector(".d15x-gigante"); if (viejo) viejo.remove();
        if (capa === 4) {
          const g = el("div", "d15x-gigante", '<svg viewBox="0 0 100 90" aria-hidden="true"><defs><radialGradient id="d15cor" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff9ab5"/><stop offset=".45" stop-color="#ff3d68"/><stop offset="1" stop-color="#a80f3d"/></radialGradient></defs><path fill="url(#d15cor)" d="M50 86C20 66 3 48 3 28C3 13 14 3 27 3C38 3 46 10 50 19C54 10 62 3 73 3C86 3 97 13 97 28C97 48 80 66 50 86Z"/></svg><b>Es tuyo,<br>Valery</b>');
          g.style.setProperty("--desde", (y - o.height * .52) + "px"); ov.appendChild(g);
        }
        if (capa === 4) lluvia = setInterval(() => suelta(ov, ["♥", "💗", "✦"], rnd(30, o.width - 30), rnd(o.height * .25, o.height * .75), 4), 450);
      });
      mira.observe(caja, { attributes: true, attributeFilter: ["class"] });
      alCerrar(() => { clearInterval(lluvia); mira.disconnect(); });
    };
  });
})();

/* campanas: pueblo nevado de noche, guirnalda y ondas de sonido */
(function () {
  "use strict";
  const FX = window.ValeryFX || {}, U = FX._d6, abre = FX.campanasDeseos;
  if (!U || !abre) return;
  const { el, rnd, alCerrar } = U;
  FX.campanasDeseos = function () {
    abre.apply(this, arguments);
    const ov = document.querySelector(".d15-camp-ov:not(.sale)"); if (!ov) return;
    const casa = (x, w, h) => `<path d="M${x} 220V${220 - h}l${w / 2} -30l${w / 2} 30V220Z" fill="#14183f"/><path d="M${x - 4} ${222 - h}l${w / 2 + 4} -34l${w / 2 + 4} 34" fill="none" stroke="#e8f1ff" stroke-width="6"/><rect class="luzc" x="${x + w * .2}" y="${232 - h}" width="12" height="14"/><rect class="luzc" x="${x + w * .6}" y="${232 - h}" width="12" height="14"/>`;
    const pino = (x, h) => `<path transform="translate(${x} ${215 - h}) scale(${h / 100})" d="M0 0L22 34H10L30 64H16L38 100H-38L-16 64H-30L-10 34H-22Z" fill="#0b2733"/>`;
    ov.appendChild(el("div", "g15c-fondo", '<i class="aurora"></i><svg viewBox="0 0 800 240" preserveAspectRatio="xMidYMax slice">' +
      pino(30, 120) + casa(70, 70, 60) + casa(160, 56, 45) + pino(250, 85) + casa(300, 60, 52) +
      casa(392, 42, 80) + '<path d="M413 112v-22M405 98h16" stroke="#ffd98a" stroke-width="4"/>' + casa(450, 70, 55) + pino(550, 90) + casa(590, 60, 48) + casa(670, 72, 64) + pino(775, 125) +
      '<path d="M0 214Q200 190 420 212T800 205V240H0Z" fill="#dbe9ff"/></svg>'));
    const fila = ov.querySelector(".d15-camp-fila");
    const mira = new MutationObserver((ms) => ms.forEach((m) => {
      const b = m.target; if (!b.classList.contains("suena") || String(m.oldValue).includes("suena")) return;
      const svg = b.querySelector("svg"), r = svg.getBoundingClientRect(), o = ov.getBoundingClientRect(), a = el("i", "g15c-eco");
      a.style.cssText = `left:${r.left - o.left + r.width / 2}px;top:${r.top - o.top + r.height / 2}px;--c:${b.style.getPropertyValue("--bc")}`;
      a.onanimationend = () => a.remove(); ov.appendChild(a);
    }));
    mira.observe(fila, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
    alCerrar(() => mira.disconnect());
  };
})();
