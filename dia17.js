/*
 * DÍA 17 · «El café de conversación» con Pomni   (VERSIÓN BASE · se construye POR PARTES en este mismo archivo)
 *
 *   PARTE 1  coreEffect  "cafeConversacion17" → 🎭 el cuadrito central: Pomni te espera en un café y te hace la pregunta del día
 *                         (¿qué plan sencillo te alegraría el día?). Tres caminos según lo que elijas. Pomni recuerda tu última elección.
 *   PARTE 2  propEffects (☕) la taza de café          — HECHA (tazaD17)
 *   PARTE 3  propEffects (💬) las burbujas de charla   — HECHA (burbujasD17)
 *   PARTE 4  propEffects (💗) el corazón               — HECHA (corazonD17)
 *   PARTE 5  propEffects (🌼) la margarita             — HECHA (margaritaD17)
 *   PARTE 6  música, pulido y revisión final           — HECHA (cierre del día, memoria de la bebida)
 *
 * Los textos están en las constantes de abajo (PREGUNTA, CHARLA, PLANES...). Reutiliza dia6.js: va DESPUÉS de dia16.js en index.html.
 * La música de fondo es MUSICA (musica-dia-17.mp3, ya puesta).
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia17.js: falta dia6.js"); return; }
  const { el, rnd, pick, clamp, TAU, tono, ruido, campanita, arpegio, whoosh, abrirCapa, lienzo, esperar, alCerrar, audio } = U;

  const MUSICA = "media/musica/musica-dia-17.mp3", VOL = .35;
  const MEMORIA = "valery-d17-plan";

  /* ---------------- textos (edítalos a tu gusto) ----------------
     Cada paso: t = lo que dice Pomni · animo = su cara (normal, feliz, nerviosa, sonrojada, sorprendida, enamorada)
     op = botones [texto, siguiente paso] · guardar = recuerda lo que Valery eligió · ambiente = efecto de la escena */
  const CHARLA = {
    inicio: { t: "¡Hola otra vez, Valery! Llegué primero y te guardé la mesa junto a la ventana. Llueve bajito, hay dos tazas esperando… y una pregunta sencilla que Cristhian me pidió hacerte con mucho cariño.", animo: "nerviosa",
      op: [["Pregunta nomás 😄", "pregunta"], ["¿Qué estás tramando? 🤨", "trama"]] },
    trama: { t: "¿Yo? ¡Nada, nada! Solo que hay preguntas pequeñas que, cuando las hace alguien que te quiere, se sienten como un abrazo.", animo: "sorprendida",
      op: [["Vale, te creo 😊", "pregunta"]] },
    pregunta: { t: "Si pudieras elegir cualquier plan sencillo para hoy, ¿cuál se sentiría como un pequeño regalo?", animo: "normal",
      op: [["🎧 Escuchar música", "musica", "escuchar música"], ["🧭 Descubrir un lugar nuevo", "lugar", "descubrir un lugar nuevo"], ["🛋️ Quedarme disfrutando de algo que me gusta", "casa", "quedarme disfrutando de algo que me gusta"]], guardar: true },
    musica: { t: "¡Música! Hay canciones que se quedan a vivir en un recuerdo y, cuando suenan, el día entero se vuelve más suave.", animo: "feliz", ambiente: "musica",
      op: [["¿Y Cristhian qué dijo? 👀", "musica2"]] },
    musica2: { t: "Me dejó escrito: «Si pudiera elegir, compartiría contigo una canción, un audífono para cada uno, y miraría tu cara cuando llegue tu parte favorita. Esa sonrisa vale más que cualquier melodía.»", animo: "sonrojada", op: [["Qué tierno 🥹", "cierre"]] },
    lugar: { t: "¡Un lugar nuevo! Dicen que los mejores viajes empiezan con un «vamos»… y las mejores compañías, con un «contigo».", animo: "sorprendida", ambiente: "lugar",
      op: [["¿Y Cristhian qué dijo? 👀", "lugar2"]] },
    lugar2: { t: "Me dejó escrito: «Cualquier lugar se vuelve especial si tú caminas a mi lado. Lo descubriría contigo sin prisa y nos quedaríamos un ratito más de lo planeado, porque a tu lado el tiempo siempre pasa demasiado rápido.»", animo: "feliz", op: [["Me encantaría 🥹", "cierre"]] },
    casa: { t: "Un plan tranquilo… qué elección tan bonita. A veces la felicidad cabe en una manta, una taza tibia y buena compañía.", animo: "enamorada", ambiente: "casa",
      op: [["¿Y Cristhian qué dijo? 👀", "casa2"]] },
    casa2: { t: "Me dejó escrito: «Contigo aprendí que no hace falta ir lejos para sentirse en casa: me basta tu calma, tu risa y una conversación sin reloj. Me quedaría ahí, con algo calentito en la mano, escuchándote.»", animo: "sonrojada", op: [["Qué lindo 🥹", "cierre"]] },
    cierre: { t: "Listo, ya lo anoté: {eleccion}. Y Cristhian me pidió que te dijera esto: «Cualquier plan, grande o sencillo, se vuelve un recuerdo bonito si es contigo, mi bella niña. Gracias por responderme y por dejarme ser parte de tus días.» ♥", animo: "enamorada", ambiente: "final", op: [] }
  };
  const RECUERDO = "La última vez me dijiste: «{eleccion}». ";

  /* ---------------- Pomni (misma carita del día 11, con 6 estados de ánimo) ---------------- */
  const POMNI_SVG = '<svg class="d17-svg" viewBox="0 0 100 122" aria-hidden="true">' +
    '<path d="M30 102 Q50 88 70 102 L78 122 H22 Z" fill="#d74b5b" stroke="#29243a" stroke-width="3"/><path d="M50 92 L42 122 H58 Z" fill="#4d75bd"/>' +
    '<path d="M28 37 L13 10 L35 20 L50 4 L59 26 L79 9 L70 42" fill="#d74b5b" stroke="#29243a" stroke-width="4"/><path d="M28 36 L16 14 L37 24 L50 9 L58 29 L76 14 L68 43" fill="#4d75bd" opacity=".9"/>' +
    '<circle cx="13" cy="10" r="4" fill="#ffd23f"/><circle cx="50" cy="4" r="4" fill="#ffd23f"/><circle cx="79" cy="9" r="4" fill="#ffd23f"/>' +
    '<ellipse cx="50" cy="60" rx="29" ry="32" fill="#f2d8d0" stroke="#29243a" stroke-width="2"/>' +
    '<g class="a-sonrojada a-enamorada a-feliz"><ellipse cx="31" cy="70" rx="6" ry="3.5" fill="#ff7d9a" opacity=".7"/><ellipse cx="69" cy="70" rx="6" ry="3.5" fill="#ff7d9a" opacity=".7"/></g>' +
    '<g class="a-normal a-nerviosa"><ellipse cx="40" cy="58" rx="5" ry="8" fill="#25243b"/><ellipse cx="60" cy="58" rx="5" ry="8" fill="#25243b"/><circle cx="41.5" cy="55" r="1.8" fill="#fff"/><circle cx="61.5" cy="55" r="1.8" fill="#fff"/></g>' +
    '<g class="a-feliz a-sonrojada" fill="none" stroke="#25243b" stroke-width="3" stroke-linecap="round"><path d="M34 59 Q40 51 46 59"/><path d="M54 59 Q60 51 66 59"/></g>' +
    '<g class="a-sorprendida"><ellipse cx="40" cy="57" rx="7" ry="10" fill="#25243b"/><ellipse cx="60" cy="57" rx="7" ry="10" fill="#25243b"/><circle cx="42" cy="53" r="2.6" fill="#fff"/><circle cx="62" cy="53" r="2.6" fill="#fff"/></g>' +
    '<g class="a-enamorada" fill="#e8224d"><path d="M40 64 C30 56 32 49 37 50 Q40 51 40 54 Q40 51 43 50 C48 49 50 56 40 64Z"/><path d="M60 64 C50 56 52 49 57 50 Q60 51 60 54 Q60 51 63 50 C68 49 70 56 60 64Z"/></g>' +
    '<path class="a-normal" d="M43 75 Q50 82 57 75" fill="none" stroke="#8c4e5a" stroke-width="3" stroke-linecap="round"/>' +
    '<path class="a-feliz a-enamorada" d="M40 73 Q50 87 60 73 Z" fill="#8c4e5a"/>' +
    '<path class="a-nerviosa" d="M41 77 q3 -3 6 0 t6 0 t6 0" fill="none" stroke="#8c4e5a" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path class="a-sonrojada" d="M45 76 Q50 79 55 76" fill="none" stroke="#8c4e5a" stroke-width="2.6" stroke-linecap="round"/>' +
    '<ellipse class="a-sorprendida" cx="50" cy="78" rx="4" ry="5" fill="#8c4e5a"/>' +
    '<path class="a-nerviosa d17-gota" d="M76 40 Q81 48 76 52 Q71 48 76 40Z" fill="#8fd3ff" stroke="#fff" stroke-width="1"/></svg>';
  const ANIMOS = ["normal", "feliz", "nerviosa", "sonrojada", "sorprendida", "enamorada"];

  /* ---------------- ayudas ---------------- */
  let musa = null;
  function musica() {
    try {
      if (!musa) { musa = new Audio(MUSICA); musa.loop = true; }
      musa.volume = VOL; musa.muted = !!U.silencio(); musa.play().catch(() => {});
      const iv = setInterval(() => { if (musa) musa.muted = !!U.silencio(); }, 400);
      alCerrar(() => { clearInterval(iv); if (musa) musa.pause(); });
    } catch (_) {}
  }
  function escribe(n, t) {
    return new Promise((res) => {
      n.textContent = ""; let i = 0;
      const iv = setInterval(() => {
        if (!n.isConnected) { clearInterval(iv); return res(); }
        n.textContent = t.slice(0, ++i); if (i % 3 === 0) tono(rnd(620, 820), 0, .04, "triangle", .012);
        if (i >= t.length) { clearInterval(iv); res(); }
      }, 24);
      alCerrar(() => clearInterval(iv));
    });
  }
  function flotan(ov, lista, n) {
    for (let i = 0; i < n; i++) {
      const f = el("i", "d17-flota", pick(lista));
      f.style.cssText = `left:${rnd(8, 92).toFixed(0)}%;bottom:${rnd(34, 50).toFixed(0)}vh;font-size:${rnd(20, 36).toFixed(0)}px;--dx:${rnd(-60, 60).toFixed(0)}px;animation-delay:${(i * .22).toFixed(2)}s`;
      ov.appendChild(f); setTimeout(() => f.remove(), 5200);
    }
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }


  /* ---------- cierre del día: cuando Valery pasa por los 5 rincones aparece un mensaje especial (una sola vez) ---------- */
  const VISITAS = "valery-d17-visitas", BEBIDA_MEM = "valery-d17-bebida";
  const CIERRE_DIA = "Pasaste por el café, la taza, las burbujas, el corazón y la margarita. Cada rincón guardaba lo mismo: cuánto me alegra que estés en mi vida, Valery. Gracias por quedarte hasta el final de este día. Feliz día 17, mi bella niña. ♥";
  function visita(clave, ov) {
    let v = []; try { v = JSON.parse(localStorage.getItem(VISITAS) || "[]"); } catch (_) {}
    if (v.includes(clave)) return; v.push(clave); try { localStorage.setItem(VISITAS, JSON.stringify(v)); } catch (_) {}
    if (v.length >= 5 && !v.includes("cierre")) {
      v.push("cierre"); try { localStorage.setItem(VISITAS, JSON.stringify(v)); } catch (_) {}
      esperar(ov, () => {
        const c = el("div", "d17-cierre", '<div class="caja"><span>✨ Día 17 completo ✨</span><p></p><button type="button" class="d17-btn">Seguir mirando 💗</button></div>');
        c.querySelector("p").textContent = CIERRE_DIA; ov.appendChild(c); requestAnimationFrame(() => c.classList.add("on"));
        arpegio(); campanita(5);
        c.querySelector("button").onclick = () => { c.classList.remove("on"); setTimeout(() => c.remove(), 600); };
      }, 7000);
    }
  }

  /* =====================================================================
     PARTE 1 · 🎭 EL CUADRITO CENTRAL: la charla de café con Pomni
     ===================================================================== */
  FX.cafeConversacion17 = function () {
    const ov = abrirCapa("d17 d17-cafe", "El café de conversación con Pomni"); musica();
    ov.insertAdjacentHTML("beforeend",
      '<div class="d17-luces" aria-hidden="true">' + Array.from({ length: 14 }, (_, i) => `<b style="--i:${i % 7}"></b>`).join("") + '</div>' +
      '<div class="d17-vent" aria-hidden="true"><i></i><i></i></div>' +
      '<div class="d17-mesa" aria-hidden="true"><i class="borde"></i><span class="taza p"><i class="plato"></i><i class="tz"></i></span><span class="taza v"><i class="plato"></i><i class="tz"></i></span><span class="galleta">🍪</span></div>');
    const ventana = ov.querySelector(".d17-vent"), tazaP = ov.querySelector(".taza.p .tz"), tazaV = ov.querySelector(".taza.v .tz");
    const gotas = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), l: rnd(8, 22), v: rnd(260, 480) }));
    const bokeh = Array.from({ length: 16 }, () => ({ x: rnd(0, 700), y: rnd(0, 260), r: rnd(14, 44), vx: rnd(2, 9), c: pick(["#ffb36b", "#ff8fb8", "#ffd98a", "#8fc2ff", "#c3a6ff"]) }));
    const S = lienzo(ov, (cx, dt, t, S) => {
      const o = ov.getBoundingClientRect(), v = ventana.getBoundingClientRect(), x = v.left - o.left, y = v.top - o.top, w = v.width, h = v.height;
      if (w > 20) {
        cx.save(); rr(cx, x, y, w, h, 16); cx.clip();
        const g = cx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#0d1130"); g.addColorStop(1, "#2d2250"); cx.fillStyle = g; cx.fillRect(x, y, w, h);
        bokeh.forEach(b => { b.x += b.vx * dt; if (b.x > w + 50) b.x = -50; const X = x + b.x, Y = y + (b.y / 260) * h, gr = cx.createRadialGradient(X, Y, 0, X, Y, b.r); gr.addColorStop(0, b.c + "99"); gr.addColorStop(1, b.c + "00"); cx.fillStyle = gr; cx.beginPath(); cx.arc(X, Y, b.r, 0, TAU); cx.fill(); });
        cx.strokeStyle = "rgba(190,215,255,.45)"; cx.lineWidth = 1.2; cx.beginPath();
        gotas.forEach(d => { d.y += d.v * dt / h; if (d.y > 1) { d.y = -.05; d.x = Math.random(); } const X = x + d.x * w, Y = y + d.y * h; cx.moveTo(X, Y); cx.lineTo(X - 2, Y + d.l); });
        cx.stroke(); cx.restore();
      }
      [tazaP, tazaV].forEach((tz, i) => { const r = tz.getBoundingClientRect(); if (Math.random() < dt * (S.calido ? 9 : 5)) S.sys.rise(r.left - o.left + r.width / 2 + rnd(-6, 6), r.top - o.top, i ? "#ffe9d0" : "#ffffff"); });
      S.sys.draw(cx, dt);
    });
    const pom = el("div", "d17-pomni", POMNI_SVG); pom.dataset.animo = "nerviosa"; pom.setAttribute("role", "img"); pom.setAttribute("aria-label", "Pomni");
    const caja = el("div", "d17-dialogo", '<b>Pomni</b><p aria-live="polite"></p><div class="d17-op"></div>');
    ov.append(pom, caja);
    const txt = caja.querySelector("p"), ops = caja.querySelector(".d17-op");
    let mem = {}; try { mem = JSON.parse(localStorage.getItem(MEMORIA) || "{}"); } catch (_) {}
    let pasos = 0, eleccion = "";

    function ambiente(tipo) {
      if (tipo === "musica") { flotan(ov, ["🎵", "🎶", "🎧", "✨"], 12); [0, 2, 4, 7].forEach((n, i) => tono([523, 587, 659, 784, 880][n % 5], i * .14, .9, "sine", .035)); }
      else if (tipo === "lugar") { flotan(ov, ["🧭", "🗺️", "📍", "🌆", "✨"], 12); whoosh(); }
      else if (tipo === "casa") { ov.classList.add("calido"); S.calido = true; flotan(ov, ["☕", "💗", "🛋️", "✨", "🍪"], 12); }
      else if (tipo === "final") { arpegio(); flotan(ov, ["💗", "💖", "✨", "💕"], 18); S.sys.burst(S.W / 2, S.H * .3, 110, ["#ffd98a", "#ff8fc7", "#fff4dd", "#c3a6ff"], 300, 60); }
    }
    async function ir(id) {
      const n = CHARLA[id] || CHARLA.inicio; ops.innerHTML = ""; pasos++;
      pom.classList.remove("habla", "salta"); void pom.offsetWidth; pom.classList.add(pasos % 2 ? "habla" : "salta");
      pom.dataset.animo = ANIMOS.includes(n.animo) ? n.animo : "normal";
      if (n.ambiente) ambiente(n.ambiente);
      let t = n.t.replace("{eleccion}", eleccion || mem.ultima || "tu plan");
      if (id === "inicio" && mem.ultima) t = RECUERDO.replace("{eleccion}", mem.ultima) + t;
      if (id === "inicio") { let beb = ""; try { beb = localStorage.getItem(BEBIDA_MEM) || ""; } catch (_) {} if (beb) t = "Y, por cierto, te guardé tu " + beb + " calentito. " + t; }
      await escribe(txt, t); if (!ov.isConnected) return;
      if (!n.op.length) {
        campanita(3); visita("cafe", ov);
        const b = el("button", "d17-btn otra", "↺ Elegir otra vez"); b.type = "button"; b.onclick = () => { ov.classList.remove("calido"); S.calido = false; ir("inicio"); }; ops.appendChild(b); return;
      }
      n.op.forEach(([lab, sig, guarda], i) => {
        const b = el("button", "d17-btn" + (n.guardar ? " plan" : ""), lab); b.type = "button"; b.style.animationDelay = (i * .12) + "s";
        b.onclick = () => {
          audio(); tono(880, 0, .12, "sine", .04);
          if (n.guardar && guarda) { eleccion = guarda; mem.ultima = guarda; try { localStorage.setItem(MEMORIA, JSON.stringify(mem)); } catch (_) {} }
          const r = b.getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top, 22, ["#ffd98a", "#ff8fc7", "#fff4dd"], 150, 30);
          ir(sig);
        };
        ops.appendChild(b);
      });
    }
    pom.addEventListener("click", () => { pom.classList.remove("salta"); void pom.offsetWidth; pom.classList.add("salta"); tono(rnd(500, 700), 0, .15, "square", .02); flotan(ov, ["💗", "✨"], 3); });
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || e.target.closest(".d17-pomni")) return;
      const r = ov.getBoundingClientRect(), f = el("i", "d17-flota toque", pick(["☕", "💗", "✨", "🍪"]));
      f.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;--dx:${rnd(-30, 30).toFixed(0)}px`; ov.appendChild(f); setTimeout(() => f.remove(), 1800);
    });
    ir("inicio");
  };

  /* =====================================================================
     PARTE 2 · ☕ LA TAZA: elige qué tomar, mira cómo se sirve y dibuja un corazón en la espuma con el dedo
     ===================================================================== */
  const BEBIDAS = {
    cafe:   { nom: "Café", emo: "☕", liq: "#6b3b24", liq2: "#3f2012", espuma: "#e9cfae", trazo: "#fff3df", sirve: "Sirviendo un café recién hecho…",
      final: "Contigo hasta el café más sencillo sabe a tarde bonita. Dibujaste un corazón en la espuma, y yo guardo uno tuyo desde hace tiempo, mi bella niña." },
    choco:  { nom: "Chocolate caliente", emo: "🍫", liq: "#4a2418", liq2: "#2b120b", espuma: "#f3d9c8", trazo: "#ffd9e6", sirve: "Derritiendo el chocolate con mucho cariño…",
      final: "Hay días que piden algo dulce, y tú eres de lo más dulce que me ha pasado. Ese corazón en la espuma es solo una muestra de lo que guardo para ti." },
    te:     { nom: "Té", emo: "🍵", liq: "#c98a3c", liq2: "#8f5a1e", espuma: "#f7e7b8", trazo: "#fffbe6", sirve: "Dejando que el té repose, sin prisa…",
      final: "Un té tibio, una conversación tranquila y tú: no le pediría nada más a la tarde. Gracias por quedarte un ratito conmigo, mi bella niña." }
  };
  const TAZA_PISTA = "Elige qué te apetece tomar mientras conversamos ☕";
  const TAZA_DIBUJA = "Con el dedo, dibuja un corazón sobre la espuma ♥";
  const TAZA_SEGUIR = "Casi… sigue el contorno, el corazón se está formando ✨";

  FX.tazaD17 = function () {
    const ov = abrirCapa("d17 d17-taza", "La taza de café de Valery"); musica();
    const S = lienzo(ov, (cx, dt) => {
      const r = tz.getBoundingClientRect(), o = ov.getBoundingClientRect();
      if (S.humea && Math.random() < dt * 7) S.sys.rise(r.left - o.left + r.width / 2 + rnd(-r.width * .25, r.width * .25), r.top - o.top + r.height * .3, "#ffffff");
      S.sys.draw(cx, dt);
    });
    const pista = el("p", "d6-pista", TAZA_PISTA);
    const menu = el("div", "d17-t-menu");
    Object.keys(BEBIDAS).forEach((k, i) => { const b = el("button", "d17-btn", BEBIDAS[k].emo + " " + BEBIDAS[k].nom); b.type = "button"; b.style.animationDelay = (i * .12) + "s"; b.onclick = () => servir(k); menu.appendChild(b); });
    const tz = el("div", "d17-t-taza", '<i class="plato"></i><i class="asa"></i><i class="borde"></i><i class="liq"></i><i class="esp"></i>' +
      '<svg class="guia" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 78 C20 56 22 30 40 29 Q50 29 50 40 Q50 29 60 29 C78 30 80 56 50 78Z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 4" stroke-linecap="round"/></svg>' +
      '<canvas class="trazo" width="320" height="320"></canvas>');
    const msg = el("div", "d17-dialogo d17-t-msg", '<b>Para ti</b><p aria-live="polite"></p><div class="d17-op"></div>');
    ov.append(pista, tz, menu, msg);
    const liq = tz.querySelector(".liq"), esp = tz.querySelector(".esp"), cv = tz.querySelector(".trazo"), c2 = cv.getContext("2d"), guia = tz.querySelector(".guia");
    const txt = msg.querySelector("p"), ops = msg.querySelector(".d17-op");
    let bebida = null, dibujando = false, largo = 0, hecho = false, ultimo = null, aviso = false;

    function servir(k) {
      bebida = BEBIDAS[k]; menu.classList.add("off"); audio(); try { localStorage.setItem(BEBIDA_MEM, bebida.nom.toLowerCase()); } catch (_) {}
      tz.style.setProperty("--liq", bebida.liq); tz.style.setProperty("--liq2", bebida.liq2); tz.style.setProperty("--esp", bebida.espuma);
      pista.textContent = bebida.sirve; tz.classList.add("sirve");
      [0, 1, 2, 3, 4, 5].forEach(i => tono(300 + i * 40, i * .22, .3, "sine", .02));
      ruido(0, 1.3, 900, 300, .05, "lowpass");
      esperar(ov, () => { S.humea = true; tz.classList.add("espuma"); campanita(2); pista.textContent = TAZA_DIBUJA; guia.classList.add("on"); cv.classList.add("on"); }, 2000);
    }
    function pos(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; }
    cv.addEventListener("pointerdown", (e) => {
      if (hecho) return; dibujando = true; ultimo = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      c2.strokeStyle = bebida.trazo; c2.lineWidth = 11; c2.lineCap = c2.lineJoin = "round"; c2.shadowColor = bebida.trazo; c2.shadowBlur = 6;
      c2.beginPath(); c2.arc(ultimo[0], ultimo[1], .5, 0, TAU); c2.stroke(); guia.classList.add("tenue");
    });
    cv.addEventListener("pointermove", (e) => {
      if (!dibujando || hecho) return; const p = pos(e);
      c2.beginPath(); c2.moveTo(ultimo[0], ultimo[1]); c2.lineTo(p[0], p[1]); c2.stroke();
      largo += Math.hypot(p[0] - ultimo[0], p[1] - ultimo[1]); ultimo = p;
      if (Math.random() < .25) tono(rnd(700, 1000), 0, .05, "sine", .01);
      if (largo > 300 && !aviso) { aviso = true; pista.textContent = TAZA_SEGUIR; }
      if (largo > 620) terminar();
    });
    const suelta = () => { dibujando = false; };
    cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", suelta);

    async function terminar() {
      hecho = true; dibujando = false; pista.classList.add("off"); guia.classList.remove("on"); cv.classList.add("brilla");
      arpegio(); campanita(3);
      const r = cv.getBoundingClientRect(), o = ov.getBoundingClientRect();
      S.sys.burst(r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, 100, [bebida.trazo, "#ff8fc7", "#ffd98a", "#fff"], 260, 40);
      flotan(ov, ["💗", "✨", bebida.emo, "💕"], 16);
      await escribe(txt, bebida.final); if (!ov.isConnected) return; visita("taza", ov);
      const b = el("button", "d17-btn otra", "↺ Otra taza"); b.type = "button";
      b.onclick = () => { hecho = false; largo = 0; aviso = false; c2.clearRect(0, 0, cv.width, cv.height); cv.classList.remove("on", "brilla"); guia.classList.remove("on", "tenue"); tz.classList.remove("sirve", "espuma"); S.humea = false; txt.textContent = ""; ops.innerHTML = ""; pista.classList.remove("off"); pista.textContent = TAZA_PISTA; menu.classList.remove("off"); };
      ops.appendChild(b);
    }
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || e.target.closest(".trazo")) return;
      const r = ov.getBoundingClientRect(), f = el("i", "d17-flota toque", pick(["☕", "💗", "✨", "🍪"]));
      f.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;--dx:${rnd(-30, 30).toFixed(0)}px`; ov.appendChild(f); setTimeout(() => f.remove(), 1800);
    });
  };


  /* =====================================================================
     PARTE 3 · 💬 LAS BURBUJAS DE CHARLA: cada burbuja es un tema; al tocarla Pomni pregunta y Cristhian responde
     ===================================================================== */
  const BURBUJAS = [
    { emo: "🎧", tema: "Música", x: 17, y: 17,
      q: "¿Qué canción te hace sonreír sin que sepas por qué?",
      r: "A mí me pasa con las que me recuerdan a ti. Cada vez que suena una canción bonita, lo primero que pienso es en compartirla contigo." },
    { emo: "🌧️", tema: "Lluvia", x: 62, y: 12,
      q: "¿Qué haces cuando llueve y el día se pone lento?",
      r: "Yo quisiera estar contigo escuchando la lluvia, sin hacer nada importante. Contigo hasta el silencio es buena compañía." },
    { emo: "🍰", tema: "Dulces", x: 38, y: 33,
      q: "¿Cuál es tu antojito favorito para un día cansado?",
      r: "Sea cual sea, quiero invitártelo. Aunque creo que lo más dulce de mi día ya lo tengo: leer tu mensaje." },
    { emo: "🌙", tema: "Soñar", x: 80, y: 36,
      q: "Si pudieras estar en cualquier lugar esta noche, ¿dónde sería?",
      r: "Yo diría que donde tú estés. Pero si buscas un rincón tranquilo, quiero que sea uno donde puedas descansar de todo y sentirte segura." },
    { emo: "📚", tema: "Metas", x: 20, y: 52,
      q: "¿Qué te gustaría lograr en este nuevo año?",
      r: "Quiero que sepas que creo en ti: en tu esfuerzo, en tu paciencia y en todo lo que puedes lograr. Yo estaré ahí, aunque sea para recordarte que lo estás haciendo bien." },
    { emo: "💗", tema: "Contigo", x: 62, y: 55,
      q: "¿Qué es lo más bonito de un día cualquiera?",
      r: "Que contigo deja de ser cualquiera. Un mensaje, una risa, un «aquí estoy»… y de pronto es un día que quiero recordar." }
  ];
  const BURBUJAS_PISTA = "Toca una burbuja para abrir una charla 💬";
  const BURBUJAS_FINAL = "Seis charlas, y aun así siento que me quedaron mil por contarte. Quiero ser un lugar seguro para ti, mi bella niña: alguien en quien puedas confiar, descansar y reírte sin miedo. Déjate caer en mí cuando lo necesites; yo te sostengo. ♥";

  FX.burbujasD17 = function () {
    const ov = abrirCapa("d17 d17-burbujas", "Las burbujas de charla"); musica();
    const S = lienzo(ov, (cx, dt) => {
      if (Math.random() < dt * 3) S.sys.rise(rnd(0, S.W), S.H * 1.02, pick(["#ffd98a", "#ff8fb8", "#c3a6ff", "#fff4dd"]));
      S.sys.draw(cx, dt);
    });
    const cont = el("div", "d6-cont", "💬 charlas 0/" + BURBUJAS.length);
    const pista = el("p", "d6-pista", BURBUJAS_PISTA);
    const campo = el("div", "d17-b-campo");
    const chat = el("div", "d17-chat", '<div class="fila q"><small>Pomni</small><p></p></div><div class="fila r"><small>Cristhian</small><p></p></div>');
    const fin = el("div", "d17-b-final", '<p></p>');
    ov.append(cont, pista, campo, chat, fin);
    const pq = chat.querySelector(".q p"), pr = chat.querySelector(".r p"), fq = chat.querySelector(".q"), fr = chat.querySelector(".r");
    const leidas = new Set(); let ocupado = false;

    BURBUJAS.forEach((b, i) => {
      const bt = el("button", "d17-burb", '<span class="e">' + b.emo + '</span><small>' + b.tema + '</small>'); bt.type = "button";
      bt.setAttribute("aria-label", "Charla sobre " + b.tema);
      bt.style.cssText = `left:${b.x}%;top:${b.y}%;--d:${(i * .55).toFixed(2)}s;--t:${(4.2 + (i % 3) * .8).toFixed(1)}s`;
      bt.onclick = () => abre(i, bt);
      campo.appendChild(bt);
    });

    async function abre(i, bt) {
      if (ocupado) return; ocupado = true; pista.classList.add("off"); fin.classList.remove("on");
      const b = BURBUJAS[i], r = bt.getBoundingClientRect(), o = ov.getBoundingClientRect();
      audio(); tono(900, 0, .12, "sine", .05, 320); campanita(i);
      S.sys.burst(r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, 34, ["#ffd98a", "#ff8fc7", "#fff4dd", "#c3a6ff"], 180, 30);
      bt.classList.add("leida"); flotan(ov, [b.emo, "✨", "💗"], 5);
      chat.classList.add("on"); fq.classList.remove("on"); fr.classList.remove("on"); pq.textContent = pr.textContent = "";
      fq.classList.add("on"); await escribe(pq, b.q); if (!ov.isConnected) return;
      await new Promise((ok) => { esperar(ov, ok, 500); alCerrar(ok); }); if (!ov.isConnected) return;
      fr.classList.add("on"); tono(660, 0, .2, "triangle", .03); await escribe(pr, b.r); if (!ov.isConnected) return;
      ocupado = false;
      if (!leidas.has(i)) { leidas.add(i); cont.textContent = "💬 charlas " + leidas.size + "/" + BURBUJAS.length; if (leidas.size === BURBUJAS.length) esperar(ov, final, 2800); }
    }
    function final() {
      if (ocupado) return; chat.classList.remove("on"); fin.querySelector("p").textContent = BURBUJAS_FINAL; fin.classList.add("on");
      arpegio(); campanita(4); S.sys.burst(S.W / 2, S.H * .4, 120, ["#ffd98a", "#ff8fc7", "#fff4dd", "#c3a6ff"], 300, 60); flotan(ov, ["💗", "💖", "✨", "💕"], 18); visita("burbujas", ov);
    }
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      const r = ov.getBoundingClientRect(), f = el("i", "d17-flota toque", pick(["💬", "💗", "✨", "☕"]));
      f.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;--dx:${rnd(-30, 30).toFixed(0)}px`; ov.appendChild(f); setTimeout(() => f.remove(), 1800);
    });
  };


  /* =====================================================================
     PARTE 4 · 💗 EL CORAZÓN: mantén el dedo y siente su latido; se llena de luz y va diciendo mensajes
     ===================================================================== */
  const CORAZON_PISTA = "Mantén el dedo en la pantalla y siente cómo late este corazón 💗";
  const CORAZON_SIGUE = "No lo sueltes… sigue sosteniéndolo 💗";
  const CORAZON_FRASES = [
    "Así, quietecito… tu mano ya le está dando calor a este corazón.",
    "Cada latido dice lo que a veces me cuesta decir en voz alta.",
    "Contigo aprendí que querer también es quedarse, escuchar y cuidar.",
    "Quiero ser ese lugar seguro al que puedas volver cuando el día pese. Aquí no tienes que demostrar nada.",
    "Ya casi está lleno de luz… y todo lo que hay dentro lleva tu nombre."
  ];
  const CORAZON_FINAL = "Ya está lleno de luz. Este corazón late por ti, y yo, desde aquí, también. Gracias por dejarme enamorarme de ti una y otra vez, mi bella niña. ♥";

  FX.corazonD17 = function () {
    const ov = abrirCapa("d17 d17-corazon", "El corazón compartido"); musica();
    const decir = U.narrador(ov);
    const cont = el("div", "d6-cont", "💗 luz 0%");
    const pista = el("p", "d6-pista", CORAZON_PISTA);
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">💗 Latir de nuevo</button>');
    ov.append(cont, pista, btns);
    const MARCAS = [.2, .4, .6, .8, 1];
    let nivel = 0, piso = 0, sig = 0, agarra = false, hecho = false, fase = 0, ultN = -1, dubOk = true, ondaT = 2, soltoMsg = false;

    const corazon = (c, s) => { c.beginPath(); c.moveTo(0, s * .9); c.bezierCurveTo(-s * 1.3, s * .1, -s * .9, -s * .9, 0, -s * .35); c.bezierCurveTo(s * .9, -s * .9, s * 1.3, s * .1, 0, s * .9); c.closePath(); };
    function lub() { tono(72, 0, .2, "sine", .14, 44); tono(190, 0, .08, "sine", .03); }
    function dub() { tono(62, 0, .16, "sine", .1, 40); }

    const S = lienzo(ov, (cx, dt, t, S) => {
      const W = S.W, H = S.H, hx = W / 2, hy = H * .4, s = Math.min(W * .34, H * .24);
      if (agarra && !hecho) nivel = Math.min(1, nivel + dt * .125); else if (!hecho) nivel = Math.max(piso, nivel - dt * .04);
      while (sig < MARCAS.length && nivel >= MARCAS[sig] - 1e-6) { const k = sig++; if (k < CORAZON_FRASES.length) { decir(CORAZON_FRASES[k]); campanita(k * 2); S.sys.burst(hx, hy, 40, ["#ffd98a", "#ff8fc7", "#fff4dd"], 220, 30); } if (k < MARCAS.length - 1) piso = MARCAS[k]; else final(); }
      cont.textContent = "💗 luz " + Math.round(nivel * 100) + "%"; ov._lv = nivel;
      const bpm = 60 + nivel * 44; fase += dt * bpm / 60; const n = Math.floor(fase), f = fase - n;
      if (n !== ultN) { ultN = n; dubOk = false; lub(); ondaT = 0; if (agarra && navigator.vibrate) { try { navigator.vibrate([28, 70, 18]); } catch (_) {} } }
      if (!dubOk && f >= .3) { dubOk = true; dub(); }
      const pulso = Math.exp(-f * 9) + (f > .3 ? .6 * Math.exp(-(f - .3) * 10) : 0), sc = 1 + .07 * pulso + (agarra ? .02 : 0);

      const gl = cx.createRadialGradient(hx, hy, 0, hx, hy, s * 3);
      gl.addColorStop(0, `rgba(255,120,170,${.1 + nivel * .4 + pulso * .08})`); gl.addColorStop(1, "rgba(255,120,170,0)"); cx.fillStyle = gl; cx.fillRect(0, 0, W, H);
      ondaT = Math.min(2, ondaT + dt * 1.3);
      if (ondaT < 1) { cx.save(); cx.strokeStyle = `rgba(255,170,205,${(1 - ondaT) * (.25 + nivel * .5)})`; cx.lineWidth = 3; cx.beginPath(); cx.arc(hx, hy + s * .1, s * (1 + ondaT * 1.1), 0, TAU); cx.stroke(); cx.restore(); }

      cx.save(); cx.translate(hx, hy); cx.scale(sc, sc);
      cx.save(); corazon(cx, s); cx.clip(); cx.fillStyle = "rgba(255,255,255,.07)"; cx.fillRect(-s * 1.4, -s, s * 2.8, s * 2);
      if (nivel > 0) {
        const yb = s * .9 - nivel * s * 1.65, g = cx.createLinearGradient(0, yb, 0, s * .9); g.addColorStop(0, "#ffe9b0"); g.addColorStop(.35, "#ff9ac2"); g.addColorStop(1, "#e8396f");
        cx.fillStyle = g; cx.beginPath(); cx.moveTo(-s * 1.4, s); cx.lineTo(-s * 1.4, yb);
        for (let x = -s * 1.4; x <= s * 1.4; x += 8) cx.lineTo(x, yb + Math.sin(x * .05 + t * 3) * 4 * (1 - nivel * .6));
        cx.lineTo(s * 1.4, s); cx.closePath(); cx.fill();
      }
      cx.restore();
      corazon(cx, s); cx.lineWidth = 4; cx.strokeStyle = `rgba(255,205,225,${.55 + nivel * .45})`; cx.shadowColor = "#ff8fc7"; cx.shadowBlur = 18 + nivel * 34 + pulso * 14; cx.stroke(); cx.shadowBlur = 0;
      cx.restore();

      if (Math.random() < dt * (agarra ? 14 : 3) * (.4 + nivel)) S.sys.rise(hx + rnd(-s * .8, s * .8), hy + rnd(-s * .2, s * .8), pick(["#ffd98a", "#ff8fc7", "#fff4dd"]));
      if (hecho && Math.random() < dt * 8) S.sys.rise(rnd(0, W), H * 1.02, pick(["#ffd98a", "#ff8fc7", "#fff4dd", "#c3a6ff"]));
      S.sys.draw(cx, dt);
      if (!agarra && !hecho && nivel > 0 && !soltoMsg && sig > 0) { /* mensaje se queda en pantalla */ }
    });

    function final() {
      hecho = true; ov.classList.add("fin"); decir(CORAZON_FINAL); arpegio(); campanita(5); btns.classList.add("on"); visita("corazon", ov);
      S.sys.burst(S.W / 2, S.H * .4, 160, ["#ffd98a", "#ff8fc7", "#fff4dd", "#c3a6ff"], 340, 70); flotan(ov, ["💗", "💖", "✨", "💕"], 20);
    }
    const baja = () => { agarra = false; };
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest("button") || hecho) return; agarra = true; audio(); pista.classList.add("off"); });
    ov.addEventListener("pointerup", baja); ov.addEventListener("pointercancel", baja); ov.addEventListener("contextmenu", (e) => e.preventDefault());
    window.addEventListener("pointerup", baja); alCerrar(() => window.removeEventListener("pointerup", baja));
    btns.querySelector("button").addEventListener("click", () => { hecho = false; nivel = 0; piso = 0; sig = 0; ov.classList.remove("fin"); btns.classList.remove("on"); decir(""); pista.textContent = CORAZON_PISTA; pista.classList.remove("off"); });
  };

  /* =====================================================================
     PARTE 5 · 🌼 LA MARGARITA: deshójala pétalo a pétalo; cada uno dice algo y al final todos dicen «sí»
     ===================================================================== */
  const MARGARITA = [
    ["Me quiere", "Te pienso más veces de las que te cuento, y cada vez es con una sonrisa."],
    ["Mucho", "Me haces querer ser mejor sin pedírmelo; solo con ser tú."],
    ["Con ternura", "Contigo aprendí que la ternura no es debilidad: es la forma más valiente de querer."],
    ["Sin prisa", "No tengo apuro por llegar a ningún lado si voy caminando a tu lado."],
    ["En los días buenos", "Y en los malos también, para que nunca sientas que cargas todo sola."],
    ["Tal como eres", "Con tu risa, tus dudas, tus mañanas lentas y tu forma de ser. No hay nada que arreglar."],
    ["Una y otra vez", "Si pudiera elegir de nuevo, te elegiría; y otra vez; y otra vez más."],
    ["Con toda mi calma", "Eres mi lugar seguro, y quiero ser el tuyo: aquí puedes descansar."],
    ["Sí", "Y el último pétalo, igual que todos los demás, también dice que sí. ♥"]
  ];
  const MARGARITA_PISTA = "Toca los pétalos, uno por uno 🌼";
  const MARGARITA_FINAL = "Todos los pétalos dijeron que sí. Y yo, mi bella niña, también: sí a quedarme, sí a cuidarte, sí a ti, una y otra vez. ♥";

  FX.margaritaD17 = function () {
    const ov = abrirCapa("d17 d17-margarita", "La margarita"); musica();
    ov.insertAdjacentHTML("afterbegin", '<div class="d17-m-luna" aria-hidden="true"></div><div class="d17-m-suelo" aria-hidden="true"></div>');
    const S = lienzo(ov, (cx, dt) => {
      if (Math.random() < dt * 4) S.sys.rise(rnd(0, S.W), rnd(S.H * .5, S.H), pick(["#fff0a8", "#ffe28a", "#ffd0e8"]));
      S.sys.draw(cx, dt);
    });
    const decir = U.narrador(ov), decirFin = decir;
    const cont = el("div", "d6-cont", "🌼 pétalos 0/" + MARGARITA.length);
    const pista = el("p", "d6-pista", MARGARITA_PISTA);
    const flor = el("div", "d17-m-flor"), btns = el("div", "d6-btns", '<button type="button" class="d6-btn">🌼 Otra margarita</button>');
    const pom = el("div", "d17-pomni d17-m-pom", POMNI_SVG); pom.dataset.animo = "normal";
    ov.append(cont, pista, flor, pom, btns);
    let quitados = 0;

    function armar() {
      flor.innerHTML = '<i class="tallo"></i><i class="hoja h1"></i><i class="hoja h2"></i>';
      flor.classList.remove("fin"); quitados = 0; pom.dataset.animo = "normal"; pom.classList.remove("on");
      const n = MARGARITA.length, ang = [...Array(n).keys()].map(i => i * 360 / n);
      ang.forEach((a) => {
        const p = el("button", "d17-m-pet", "<i></i>"); p.type = "button"; p.setAttribute("aria-label", "Un pétalo"); p.style.setProperty("--a", a + "deg"); flor.appendChild(p);
        p.onclick = () => quita(p, a);
      });
      flor.appendChild(el("i", "d17-m-centro", "<b>♥</b>"));
      cont.textContent = "🌼 pétalos 0/" + n; pista.textContent = MARGARITA_PISTA; pista.classList.remove("off"); btns.classList.remove("on"); decir("");
    }
    function quita(p, a) {
      if (p.classList.contains("fuera")) return; p.classList.add("fuera"); pista.classList.add("off");
      const k = quitados++, [lab, frase] = MARGARITA[Math.min(k, MARGARITA.length - 1)];
      const r = p.querySelector("i").getBoundingClientRect(), o = ov.getBoundingClientRect(), x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height / 2;
      const pw = p.offsetWidth, ph = p.offsetHeight, c = el("i", "d17-m-caida"); c.style.cssText = `left:${x - pw / 2}px;top:${y - ph / 2}px;width:${pw}px;height:${ph}px`; ov.appendChild(c);
      const dx = rnd(-S.W * .25, S.W * .25), rot = rnd(-200, 200);
      const an = c.animate([{ transform: `rotate(${a}deg) translate(0,0)`, opacity: 1 }, { transform: `rotate(${a + rot * .3}deg) translate(${dx * .3 + rnd(-45, 45)}px,${S.H * .18}px)`, opacity: 1, offset: .3 }, { transform: `rotate(${a + rot * .6}deg) translate(${dx * .6 + rnd(-45, 45)}px,${S.H * .4}px)`, opacity: .8, offset: .6 }, { transform: `rotate(${a + rot}deg) translate(${dx}px,${S.H * .62}px)`, opacity: 0 }], { duration: 3600, easing: "ease-in" });
      an.onfinish = () => c.remove(); alCerrar(() => { try { an.cancel(); } catch (_) {} });
      audio(); tono(rnd(520, 760), 0, .25, "sine", .04, 380); campanita(k);
      S.sys.burst(x, y, 18, ["#ffd1e3", "#fff", "#ffb0c8", "#ffe3a8"], 130, 40);
      cont.textContent = "🌼 pétalos " + quitados + "/" + MARGARITA.length + " · " + lab; decir(frase);
      if (quitados >= 5) pom.dataset.animo = "sonrojada"; if (quitados === 1) pom.classList.add("on");
      if (quitados >= MARGARITA.length) esperar(ov, final, 3600);
    }
    function final() {
      flor.classList.add("fin"); pom.dataset.animo = "enamorada"; decirFin(MARGARITA_FINAL); arpegio(); campanita(5); btns.classList.add("on"); ov.classList.add("fin");
      S.sys.burst(S.W / 2, S.H * .36, 150, ["#ffd98a", "#ff8fc7", "#fff4dd", "#ffd1e3"], 330, 70);
      flotan(ov, ["Sí ♥", "Sí ♥", "💗", "🌼", "🦋"], 22);
      for (let i = 0; i < 4; i++) { const m = el("i", "d17-m-mar", "🦋"); m.style.cssText = `top:${rnd(12, 55).toFixed(0)}%;animation-delay:${(i * .9).toFixed(1)}s;--dy:${rnd(-70, 70).toFixed(0)}px`; ov.appendChild(m); setTimeout(() => m.remove(), 9000); }
      visita("margarita", ov);
    }
    btns.querySelector("button").addEventListener("click", () => { ov.classList.remove("fin"); armar(); });
    armar();
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      const r = ov.getBoundingClientRect(), f = el("i", "d17-flota toque", pick(["🌼", "💗", "✨", "🦋"]));
      f.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;--dx:${rnd(-30, 30).toFixed(0)}px`; ov.appendChild(f); setTimeout(() => f.remove(), 1800);
    });
  };

  /* =====================================================================
     MEJORAS VISUALES · cada escena tiene su propio lienzo de fondo animado (cv + DIB) y detalles extra en dia17.css
     ===================================================================== */
  const hp = (c, s) => { c.beginPath(); c.moveTo(0, s * .9); c.bezierCurveTo(-s * 1.3, s * .1, -s * .9, -s * .9, 0, -s * .35); c.bezierCurveTo(s * .9, -s * .9, s * 1.3, s * .1, 0, s * .9); c.closePath(); };
  const quieto = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function cv(ov, z, dibuja) {
    const c = el("canvas", "d17-bg"); c.style.zIndex = z; c.setAttribute("aria-hidden", "true"); ov.insertBefore(c, ov.firstChild);
    const x = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2), est = {}; let W = 0, H = 0, t = 0, ult = performance.now();
    (function paso(now) {
      if (!ov.isConnected) return;
      const dt = Math.min(.05, (now - ult) / 1000); ult = now; t += dt;
      const r = ov.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
      if (w !== W || h !== H) { W = w; H = h; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      try { dibuja(x, W, H, t, dt, est, ov); } catch (_) {}
      if (!quieto) requestAnimationFrame(paso);
    })(ult);
  }
  const brilla = (x, X, Y, r, rgb, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
  const estrellas = (x, W, H, t, e, n, rgb) => {
    if (!e.s) e.s = Array.from({ length: n }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(.4, 1.6), f: rnd(0, TAU), v: rnd(.6, 2) }));
    e.s.forEach(s => { x.fillStyle = `rgba(${rgb},${(.2 + .65 * Math.sin(t * s.v + s.f) ** 2).toFixed(2)})`; x.beginPath(); x.arc(s.x * W, s.y * H, s.r, 0, TAU); x.fill(); });
  };

  const DIB = {
    /* motas de polvo flotando en la luz cálida (café y taza) */
    motas(x, W, H, t, dt, e) {
      if (!e.p) e.p = Array.from({ length: 46 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(.8, 2.6), v: rnd(.01, .035), f: rnd(0, TAU) }));
      e.p.forEach(p => { p.y -= p.v * dt; p.x += Math.sin(t * .4 + p.f) * .0004; if (p.y < -.02) { p.y = 1.02; p.x = rnd(0, 1); }
        brilla(x, p.x * W, p.y * H, p.r * 3, "255,220,170", (.1 + .22 * Math.sin(t + p.f) ** 2).toFixed(2)); });
    },
    /* noche lluviosa: ciudad con ventanitas, luces desenfocadas, lluvia y gotas que resbalan por el cristal */
    lluvia(x, W, H, t, dt, e) {
      if (!e.b) {
        const col = ["255,179,107", "255,143,184", "255,217,138", "143,194,255", "195,166,255"];
        e.b = Array.from({ length: 24 }, () => ({ x: rnd(0, 1), y: rnd(.6, .99), r: rnd(16, 52), c: pick(col), v: rnd(.003, .012), f: rnd(0, TAU) }));
        e.r = Array.from({ length: 80 }, () => ({ x: rnd(0, 1.2), y: rnd(0, 1), l: rnd(12, 30), v: rnd(.9, 1.6) }));
        e.d = Array.from({ length: 16 }, () => ({ x: rnd(0, 1), y: rnd(.05, .9), r: rnd(2, 4.5), t: rnd(0, 5), m: 0, tr: 0 }));
        let a = -.02; e.e = [];
        while (a < 1.02) { const w = rnd(.05, .11), h = rnd(.08, .24); e.e.push({ x: a, w, h, v: Array.from({ length: 9 }, () => ({ u: rnd(.12, .8), k: rnd(.1, .9), f: rnd(0, TAU) })) }); a += w; }
      }
      e.l = (e.l === undefined ? rnd(4, 9) : e.l) - dt; if (e.l < 0) { e.fl = 1; e.l = rnd(8, 16); }
      if (e.fl > 0) { e.fl -= dt * 1.6; x.fillStyle = `rgba(255,190,230,${(e.fl * .16).toFixed(3)})`; x.fillRect(0, 0, W, H); }
      e.e.forEach(b => {
        const bx = b.x * W, bw = b.w * W + 1, bh = b.h * H, by = H - bh;
        x.fillStyle = "rgba(14,8,26,.78)"; x.fillRect(bx, by, bw, bh);
        b.v.forEach(v => { const on = Math.sin(t * .3 + v.f) > -.35; if (on) { x.fillStyle = `rgba(255,214,140,${(.6 + .35 * Math.sin(t + v.f)).toFixed(2)})`; x.fillRect(bx + v.u * bw, by + v.k * bh, 3, 4); } });
      });
      x.globalCompositeOperation = "lighter";
      e.b.forEach(b => { b.x += b.v * dt; if (b.x > 1.05) b.x = -.05; brilla(x, b.x * W, b.y * H, b.r * (1 + .08 * Math.sin(t + b.f)), b.c, .2); });
      x.globalCompositeOperation = "source-over";
      x.strokeStyle = "rgba(200,222,255,.4)"; x.lineWidth = 1; x.beginPath();
      e.r.forEach(r => { r.y += r.v * dt; r.x -= .04 * r.v * dt; if (r.y > 1.05) { r.y = -.05; r.x = rnd(0, 1.2); } const X = r.x * W, Y = r.y * H; x.moveTo(X, Y); x.lineTo(X - 3, Y - r.l); });
      x.stroke();
      e.d.forEach(d => {
        d.t -= dt; if (d.t < 0) { d.m = rnd(.5, 1.6); d.t = rnd(2, 6); }
        if (d.m > 0) { d.m -= dt; d.y += .09 * dt; d.tr = Math.min(70, d.tr + 60 * dt); } else d.tr = Math.max(0, d.tr - 25 * dt);
        if (d.y > 1.02) { d.y = -.02; d.x = rnd(0, 1); d.tr = 0; }
        const X = d.x * W, Y = d.y * H;
        if (d.tr > 1) { const g = x.createLinearGradient(0, Y - d.tr, 0, Y); g.addColorStop(0, "rgba(200,225,255,0)"); g.addColorStop(1, "rgba(200,225,255,.22)"); x.strokeStyle = g; x.lineWidth = d.r * .6; x.beginPath(); x.moveTo(X, Y - d.tr); x.lineTo(X, Y); x.stroke(); }
        x.fillStyle = "rgba(200,225,255,.16)"; x.beginPath(); x.arc(X, Y, d.r, 0, TAU); x.fill(); x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 1; x.stroke();
        x.fillStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.arc(X - d.r * .35, Y - d.r * .35, d.r * .3, 0, TAU); x.fill();
      });
    },
    /* nebulosa rosada, estrellas, rayos de luz que crecen con el brillo y corazoncitos que suben */
    corazon(x, W, H, t, dt, e, ov) {
      const lv = ov._lv || 0, hx = W / 2, hy = H * .4;
      [[.25, .3, "255,90,160", .5], [.78, .62, "150,90,255", .4], [.5, .85, "255,140,100", .3]].forEach(([px, py, c, a], i) => {
        const X = W * (px + .05 * Math.sin(t * .15 + i * 2)), Y = H * (py + .04 * Math.cos(t * .12 + i));
        brilla(x, X, Y, Math.max(W, H) * .45, c, (a * .18 + lv * .12).toFixed(3));
      });
      estrellas(x, W, H, t, e, 110, "255,235,245");
      if (lv > .05) {
        x.save(); x.translate(hx, hy); x.rotate(t * .06); x.globalCompositeOperation = "lighter"; const L = Math.max(W, H) * .75;
        for (let i = 0; i < 12; i++) { x.rotate(TAU / 12); const g = x.createLinearGradient(0, 0, L, 0), w = L * .035 * (1 + .5 * Math.sin(t + i)); g.addColorStop(0, `rgba(255,170,210,${(.2 * lv).toFixed(3)})`); g.addColorStop(1, "rgba(255,170,210,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(L, -w); x.lineTo(L, w); x.closePath(); x.fill(); }
        x.restore();
      }
      if (!e.h) e.h = Array.from({ length: 16 }, () => ({ x: rnd(0, 1), y: rnd(0, 1.2), s: rnd(5, 14), v: rnd(.015, .04), f: rnd(0, TAU) }));
      e.h.forEach(h => { h.y -= h.v * dt * (1 + lv * 2); if (h.y < -.05) { h.y = 1.05; h.x = rnd(0, 1); }
        x.save(); x.translate(h.x * W + Math.sin(t + h.f) * 14, h.y * H); x.globalAlpha = .1 + .25 * lv; x.fillStyle = "#ff9ac2"; hp(x, h.s); x.fill(); x.restore(); });
    },
    /* cielo de la margarita: estrellas, nubes, estrella fugaz y luciérnagas */
    margFondo(x, W, H, t, dt, e) {
      estrellas(x, W, H, t, e, 120, "255,250,225");
      if (!e.f) { e.f = Array.from({ length: 24 }, () => ({ x: rnd(0, 1), y: rnd(.45, .95), f: rnd(0, TAU), v: rnd(.03, .09) })); e.c = [{ x: .1, y: .16, w: .4, v: .004 }, { x: .6, y: .3, w: .3, v: .003 }, { x: .85, y: .1, w: .35, v: .005 }]; e.n = rnd(3, 8); }
      e.c.forEach(c => { c.x += c.v * dt; if (c.x > 1.3) c.x = -.4; for (let k = 0; k < 4; k++) brilla(x, (c.x + k * c.w * .22) * W, c.y * H + Math.sin(k * 2) * 10, c.w * W * .26, "140,125,200", .09); });
      e.n -= dt; if (e.n < 0 && !e.e) e.e = { x: rnd(.1, .7), y: rnd(0, .25), p: 0 };
      if (e.e) { const s = e.e; s.p += dt * 1.1; const X = (s.x + s.p * .25) * W, Y = (s.y + s.p * .12) * H, g = x.createLinearGradient(X, Y, X - 90, Y - 45); g.addColorStop(0, `rgba(255,255,240,${(1 - s.p).toFixed(2)})`); g.addColorStop(1, "rgba(255,255,240,0)"); x.strokeStyle = g; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 90, Y - 45); x.stroke(); if (s.p > 1) { e.e = null; e.n = rnd(6, 14); } }
      x.globalCompositeOperation = "lighter";
      e.f.forEach(f => { f.x += Math.cos(t * .5 + f.f * 3) * f.v * dt * .4; f.y += Math.sin(t * .4 + f.f * 2) * f.v * dt * .3; if (f.x < 0) f.x = 1; if (f.x > 1) f.x = 0; if (f.y < .4) f.y = .95; if (f.y > .97) f.y = .45;
        brilla(x, f.x * W, f.y * H, 12, "255,235,130", (.25 + .55 * Math.sin(t * 1.6 + f.f) ** 2).toFixed(2)); });
    },
    /* colinas y pasto que se mece (por delante del cielo, por detrás de la flor) */
    margFrente(x, W, H, t, dt, e) {
      [[.80, "#1d3a4a", .012, 1.3, 0], [.86, "#173325", .016, 2.1, 1.7], [.92, "#0f2519", .014, 1.7, 3.1]].forEach(([y0, c, amp, fr, ph]) => {
        x.fillStyle = c; x.beginPath(); x.moveTo(0, H);
        for (let i = 0; i <= W + 12; i += 12) x.lineTo(i, H * y0 + Math.sin(i / W * fr * TAU + ph) * H * amp * 3);
        x.lineTo(W, H); x.closePath(); x.fill();
      });
      if (!e.g) e.g = Array.from({ length: 170 }, () => ({ x: rnd(0, 1), y: rnd(.93, 1.01), h: rnd(14, 46), f: rnd(0, TAU), c: pick(["#2f7a3d", "#3f9a4f", "#1f5a30", "#58a35f"]) }));
      x.lineCap = "round"; x.lineWidth = 2;
      e.g.forEach(g => { const bx = g.x * W, by = g.y * H, s = Math.sin(t * 1.3 + g.f + g.x * 5) * g.h * .3; x.strokeStyle = g.c; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + s * .4, by - g.h * .6, bx + s, by - g.h); x.stroke(); });
    }
  };

  /* detalles de la mesa de la taza: servilleta, granos de café y galletita */
  function tazaDeco(ov) {
    const granos = [[8, 72, 20], [14, 82, -35], [84, 70, 40], [90, 79, -15], [78, 88, 70], [18, 20, 10], [88, 18, -50]];
    ov.insertAdjacentHTML("afterbegin", '<div class="d17-mt" aria-hidden="true"><i class="serv"></i>' + granos.map(([l, tp, r]) => `<i class="grano" style="left:${l}%;top:${tp}%;rotate:${r}deg"></i>`).join("") + '</div>');
    const tz = ov.querySelector(".d17-t-taza"); if (tz) tz.insertAdjacentHTML("beforeend", '<i class="brillo"></i><i class="cubo"></i><span class="gal">🍪</span>');
  }

  const CLASE = { cafeConversacion17: "cafe", tazaD17: "taza", burbujasD17: "burbujas", corazonD17: "corazon", margaritaD17: "margarita" };
  const MEJORAS = {
    cafe: ov => cv(ov, 0, DIB.motas),
    taza: ov => { tazaDeco(ov); cv(ov, 0, DIB.motas); },
    burbujas: ov => cv(ov, 0, DIB.lluvia),
    corazon: ov => cv(ov, 0, DIB.corazon),
    margarita: ov => { cv(ov, 0, DIB.margFondo); cv(ov, 2, DIB.margFrente); }
  };
  Object.keys(CLASE).forEach(k => {
    const orig = FX[k]; if (typeof orig !== "function") return;
    FX[k] = function () {
      const r = orig.apply(this, arguments);
      try { const l = document.querySelectorAll(".d17.d17-" + CLASE[k]); const ov = l[l.length - 1]; if (ov) MEJORAS[CLASE[k]](ov); } catch (_) {}
      return r;
    };
  });

  /* =====================================================================
     MEJORAS 2 · física de las burbujas + más detalle y contraste en los fondos
     ===================================================================== */
  Object.assign(DIB, {
    /* burbujitas que suben por la pantalla */
    chicas(x, W, H, t, dt, e) {
      if (!e.q) e.q = Array.from({ length: 28 }, () => ({ x: rnd(0, 1), y: rnd(0, 1.1), r: rnd(2, 7), v: rnd(.03, .09), f: rnd(0, TAU) }));
      e.q.forEach(q => { q.y -= q.v * dt; if (q.y < -.05) { q.y = 1.05; q.x = rnd(0, 1); } const X = q.x * W + Math.sin(t * .9 + q.f) * 12, Y = q.y * H;
        x.fillStyle = "rgba(255,255,255,.06)"; x.beginPath(); x.arc(X, Y, q.r, 0, TAU); x.fill(); x.strokeStyle = "rgba(255,255,255,.4)"; x.lineWidth = 1; x.stroke();
        x.fillStyle = "rgba(255,255,255,.75)"; x.beginPath(); x.arc(X - q.r * .35, Y - q.r * .35, q.r * .25, 0, TAU); x.fill(); });
    },
    /* luz de lámpara que parpadea suave + polvo (café y taza) */
    lampara(x, W, H, t, dt, e) {
      const fl = .9 + .1 * Math.sin(t * 2.3) * Math.sin(t * .9);
      brilla(x, W * .5, H * .38, Math.max(W, H) * .5, "255,200,130", (.24 * fl).toFixed(3)); DIB.motas(x, W, H, t, dt, e);
    },
    /* haz de luz de luna hacia la flor */
    rayo(x, W, H, t) {
      const mx = W * .86, my = H * .1, g = x.createLinearGradient(mx, my, W * .5, H * .75);
      g.addColorStop(0, `rgba(255,248,210,${(.18 + .05 * Math.sin(t * .8)).toFixed(3)})`); g.addColorStop(1, "rgba(255,248,210,0)");
      x.globalCompositeOperation = "lighter"; x.fillStyle = g; x.beginPath(); x.moveTo(mx - 10, my); x.lineTo(mx + 10, my); x.lineTo(W * .74, H * .95); x.lineTo(W * .26, H * .95); x.closePath(); x.fill(); x.globalCompositeOperation = "source-over";
    },
    /* chispas que giran alrededor del corazón (más rápido y brillante cuanto más luz) */
    orbita(x, W, H, t, dt, e, ov) {
      const lv = ov._lv || 0; if (lv < .02) return; const hx = W / 2, hy = H * .4, s = Math.min(W * .34, H * .24);
      x.globalCompositeOperation = "lighter";
      for (let i = 0; i < 28; i++) { const a = t * (.4 + lv * 1.2) + i * TAU / 28, rad = s * (1.45 + .12 * Math.sin(t * 2 + i)); brilla(x, hx + Math.cos(a) * rad * 1.25, hy + Math.sin(a) * rad * .8, 6 + 4 * lv, i % 2 ? "255,200,120" : "255,140,190", (.25 + .5 * lv).toFixed(2)); }
      x.globalCompositeOperation = "source-over";
    }
  });
  MEJORAS.cafe = ov => cv(ov, 0, DIB.lampara);
  MEJORAS.taza = ov => { tazaDeco(ov); cv(ov, 0, DIB.lampara); };
  MEJORAS.burbujas = ov => { cv(ov, 0, (x, W, H, t, dt, e, o) => { DIB.lluvia(x, W, H, t, dt, e, o); DIB.chicas(x, W, H, t, dt, e); }); fisica(ov); };
  MEJORAS.corazon = ov => cv(ov, 0, (x, W, H, t, dt, e, o) => { DIB.corazon(x, W, H, t, dt, e, o); DIB.orbita(x, W, H, t, dt, e, o); });
  MEJORAS.margarita = ov => { cv(ov, 0, (x, W, H, t, dt, e, o) => { DIB.margFondo(x, W, H, t, dt, e, o); DIB.rayo(x, W, H, t); }); cv(ov, 2, DIB.margFrente); };

  /* física: las burbujas flotan, chocan entre sí, rebotan en los bordes, huyen del dedo y salen despedidas al tocar el fondo */
  function fisica(ov) {
    const campo = ov.querySelector(".d17-b-campo"), bs = campo ? [...campo.querySelectorAll(".d17-burb")] : []; if (!bs.length) return;
    const o = ov.getBoundingClientRect();
    const P = bs.map(b => { const r = b.getBoundingClientRect(); b.classList.add("fisica"); b.style.left = "0"; b.style.top = "0";
      const p = { b, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, vx: rnd(-25, 25), vy: rnd(-25, 25), r: r.width / 2, f: rnd(0, TAU) };
      b.addEventListener("click", () => { const ring = el("i", "d17-ring"); ring.style.cssText = `left:${p.x}px;top:${p.y}px`; campo.appendChild(ring); setTimeout(() => ring.remove(), 900); P.forEach(q => { if (q === p) return; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 220) { const f = (220 - d) * 1.1; q.vx += dx / d * f; q.vy += dy / d * f; } }); });
      return p; });
    let px = null, py = 0, t = 0, ult = performance.now();
    ov.addEventListener("pointermove", (e) => { const r = ov.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
    ov.addEventListener("pointerleave", () => { px = null; });
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; const r = ov.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top;
      P.forEach(p => { const dx = p.x - X, dy = p.y - Y, d = Math.hypot(dx, dy) || 1; if (d < 260) { const f = (260 - d) * 1.4; p.vx += dx / d * f; p.vy += dy / d * f; } }); });
    (function paso(now) {
      if (!ov.isConnected) return;
      const dt = Math.min(.04, (now - ult) / 1000); ult = now; t += dt;
      const r = ov.getBoundingClientRect(), W = r.width, H = r.height;
      P.forEach(p => {
        const k = p.b.classList.contains("leida") ? .5 : 1;
        p.vx += Math.sin(t * .7 + p.f) * 14 * dt * k; p.vy += (Math.cos(t * .55 + p.f * 1.7) * 14 - 3) * dt * k;
        if (px !== null) { const dx = p.x - px, dy = p.y - py, d = Math.hypot(dx, dy) || 1; if (d < 150) { const f = (150 - d) * 2.2 * dt; p.vx += dx / d * f; p.vy += dy / d * f; } }
        let sp = Math.hypot(p.vx, p.vy); const am = 1 - (.5 + Math.max(0, sp - 90) * .02) * dt; p.vx *= am; p.vy *= am;
        sp = Math.hypot(p.vx, p.vy); if (sp > 320) { p.vx *= 320 / sp; p.vy *= 320 / sp; }
        p.x += p.vx * dt; p.y += p.vy * dt;
      });
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, mn = a.r + b.r + 4;
        if (d < mn) { const nx = dx / d, ny = dy / d, ov2 = (mn - d) / 2; a.x -= nx * ov2; a.y -= ny * ov2; b.x += nx * ov2; b.y += ny * ov2;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const j2 = -rv * .9; a.vx -= nx * j2; a.vy -= ny * j2; b.vx += nx * j2; b.vy += ny * j2; } }
      }
      P.forEach(p => {
        const x0 = p.r + 6, x1 = W - p.r - 6, y0 = p.r + 74, y1 = H - p.r - 8;
        if (p.x < x0) { p.x = x0; p.vx = Math.abs(p.vx) * .85; } if (p.x > x1) { p.x = x1; p.vx = -Math.abs(p.vx) * .85; }
        if (p.y < y0) { p.y = y0; p.vy = Math.abs(p.vy) * .85; } if (p.y > y1) { p.y = y1; p.vy = -Math.abs(p.vy) * .85; }
        const sp = Math.hypot(p.vx, p.vy), a = Math.atan2(p.vy, p.vx), st = 1 + Math.min(.14, sp / 500);
        p.b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${a.toFixed(3)}rad) scale(${st.toFixed(3)},${(1 / st).toFixed(3)}) rotate(${(-a).toFixed(3)}rad)`;
      });
      requestAnimationFrame(paso);
    })(ult);
  }
})();
