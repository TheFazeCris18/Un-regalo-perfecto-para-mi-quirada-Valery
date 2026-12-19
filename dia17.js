/*
 * DÍA 17 · «El café de conversación» con Pomni   (VERSIÓN BASE · se construye POR PARTES en este mismo archivo)
 *
 *   PARTE 1  coreEffect  "cafeConversacion17" → 🎭 el cuadrito central: Pomni te espera en un café y te hace la pregunta del día
 *                         (¿qué plan sencillo te alegraría el día?). Tres caminos según lo que elijas. Pomni recuerda tu última elección.
 *   PARTE 2  propEffects (☕) la taza de café          — pendiente
 *   PARTE 3  propEffects (💬) las burbujas de charla   — pendiente
 *   PARTE 4  propEffects (💗) el corazón               — pendiente
 *   PARTE 5  propEffects (🌼) la margarita             — pendiente
 *   PARTE 6  música, pulido y revisión final           — pendiente
 *
 * Los textos están en las constantes de abajo (PREGUNTA, CHARLA, PLANES...). Reutiliza dia6.js: va DESPUÉS de dia16.js en index.html.
 * La música de fondo es MUSICA (cámbiala cuando tengas la canción del día 17).
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia17.js: falta dia6.js"); return; }
  const { el, rnd, pick, clamp, TAU, tono, ruido, campanita, arpegio, whoosh, abrirCapa, lienzo, esperar, alCerrar, audio } = U;

  const MUSICA = "media/musica/musica-suave.mp3", VOL = .35;
  const MEMORIA = "valery-d17-plan";

  /* ---------------- textos (edítalos a tu gusto) ----------------
     Cada paso: t = lo que dice Pomni · animo = su cara (normal, feliz, nerviosa, sonrojada, sorprendida, enamorada)
     op = botones [texto, siguiente paso] · guardar = recuerda lo que Valery eligió · ambiente = efecto de la escena */
  const CHARLA = {
    inicio: { t: "¡Hola otra vez, Valery! Hoy tengo una pregunta… sencilla, pero Cristhian insistió en que te la hiciera yo.", animo: "nerviosa",
      op: [["Pregunta nomás 😄", "pregunta"], ["¿Qué estás tramando? 🤨", "trama"]] },
    trama: { t: "¿Yo? ¡Nada, nada! Solo quiero saber qué plan sencillo te alegraría el día. Lo prometo.", animo: "sorprendida",
      op: [["Vale, te creo 😊", "pregunta"]] },
    pregunta: { t: "Si pudieras elegir cualquier plan sencillo para hoy, ¿cuál sería?", animo: "normal",
      op: [["🎧 Escuchar música", "musica", "escuchar música"], ["🧭 Descubrir un lugar nuevo", "lugar", "descubrir un lugar nuevo"], ["🛋️ Quedarme disfrutando de algo que me gusta", "casa", "quedarme disfrutando de algo que me gusta"]], guardar: true },
    musica: { t: "¡Música! Una canción puede cambiarle el día a cualquiera. Cristhian dice que le encantaría compartir contigo una canción, cada uno con un audífono.", animo: "feliz", ambiente: "musica",
      op: [["¿Y qué más dijo? 👀", "musica2"]] },
    musica2: { t: "Dice que su parte favorita sería ver tu cara cuando llegue tu parte preferida de la canción.", animo: "sonrojada", op: [["Qué tierno 🥹", "cierre"]] },
    lugar: { t: "¡Un lugar nuevo! Cristhian jura que cualquier sitio se vuelve especial si va contigo.", animo: "sorprendida", ambiente: "lugar",
      op: [["¿Y qué más dijo? 👀", "lugar2"]] },
    lugar2: { t: "Dice que su parte favorita sería descubrirlo juntos, sin prisa, y quedarse un ratito más de lo planeado.", animo: "feliz", op: [["Me encantaría 🥹", "cierre"]] },
    casa: { t: "Un plan tranquilo… ¡qué buena elección! Cristhian opina que no hay nada mejor: tu calma, tu sonrisa y tiempo sin prisa.", animo: "enamorada", ambiente: "casa",
      op: [["¿Y qué más dijo? 👀", "casa2"]] },
    casa2: { t: "Dice que, si hace falta, él te acompaña con algo calentito en la mano y las mejores ganas de escucharte.", animo: "sonrojada", op: [["Qué lindo 🥹", "cierre"]] },
    cierre: { t: "Listo, ya lo anoté: {eleccion}. Cristhian me pidió decirte algo más: cualquier plan, grande o sencillo, es mejor contigo. Gracias por responderme, Valery. ♥", animo: "enamorada", ambiente: "final", op: [] }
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
      await escribe(txt, t); if (!ov.isConnected) return;
      if (!n.op.length) {
        campanita(3);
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
})();
