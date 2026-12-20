/*
 * DÍA 18 · «El relicario del corazón»   (se construye POR PARTES en este mismo archivo)
 * Canción del día: «Photograph» de Ed Sheeran  ->  media/musica/musica-dia-18.mp3  (constante MUSICA)
 * Tema: los recuerdos como compañía, el amor que se queda aunque pase el tiempo o haya distancia.
 *
 *   PARTE 1  coreEffect  "relicarioD18"   → 💗 un relicario dorado cuelga de una cadena; se abre y revela la foto de ustedes
 *   PARTE 2  propEffects (🧵) el hilo rojo       — HECHA (hiloD18)
 *   PARTE 3  propEffects (🧭) la brújula         — HECHA (brujulaD18)
 *   PARTE 4  propEffects (🎡) la rueda de citas  — HECHA (ruedaD18)
 *   PARTE 5  propEffects (💿) nuestra canción    — HECHA (tocadiscosD18)
 *   PARTE 6  Jax 🐰 (guestEffect "jaxD18"), pulido, cierre del día y revisión final — HECHA
 *
 * Los textos están en las constantes de abajo. Reutiliza dia6.js: va DESPUÉS de dia17.js en index.html.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia18.js: falta dia6.js"); return; }
  const { el, rnd, pick, clamp, TAU, tono, ruido, campanita, arpegio, whoosh, abrirCapa, lienzo, esperar, alCerrar, audio, narrador } = U;

  const MUSICA = "media/musica/musica-dia-18.mp3", VOL = .35;
  const FOTO = "media/fotos/dia18-nosotros.jpg";

  /* ---------------- textos (edítalos a tu gusto) ---------------- */
  const RELI = {
    pista: "Toca el relicario para abrirlo 💗",
    sigue: "Toca la pantalla para seguir ✨",
    grabado: "V ♥ C",
    dorsoIzq: "para mi niña",
    dorsoDer: "con todo mi corazón",
    frases: [
      "Guardé este momento aquí, mi niña, como se guardan las cosas que uno no quiere perder.",
      "Ese día apoyé mi cabeza en tu hombro y todo lo demás dejó de importar. Hay fotos que no necesitan flash: se quedan guardadas en el corazón.",
      "Si algún día el cansancio pesa o la distancia se siente larga, abre este relicario y búscame aquí, a tu lado.",
      "Una fotografía no reemplaza un abrazo, pero me recuerda que lo mejor de mi vida cabe en un instante contigo.",
      "El tiempo pasa y las imágenes se gastan, pero lo que siento cuando te veo sonreír así no se borra. Gracias por dejarme guardarlo."
    ],
    final: "Este relicario ahora es tuyo, mi niña. Ábrelo cuando quieras recordar cuánto te quiero. Y mira alrededor: en este jardín hay más regalos esperándote. ♥"
  };
  const CIERRE_DIA = "Pasaste por el relicario, el hilo, la brújula, la rueda y la canción. Cada rincón guardaba lo mismo: que te llevo conmigo aunque pase el tiempo o haya distancia de por medio. Gracias por quedarte hasta el final de este día, mi niña. Feliz día 18. ♥";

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
  const chasquido = () => { ruido(0, .12, 2500, 900, .12, "highpass"); tono(900, 0, .14, "triangle", .05, 300); };
  function flotan(ov, lista, n) {
    for (let i = 0; i < n; i++) {
      const f = el("i", "d18-flota", pick(lista));
      f.style.cssText = `left:${rnd(8, 92).toFixed(0)}%;bottom:${rnd(30, 50).toFixed(0)}vh;font-size:${rnd(20, 36).toFixed(0)}px;--dx:${rnd(-60, 60).toFixed(0)}px;animation-delay:${(i * .22).toFixed(2)}s`;
      ov.appendChild(f); setTimeout(() => f.remove(), 5200);
    }
  }
  const SVG_CLIP = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="d18Cor" clipPathUnits="objectBoundingBox"><path d="M.5 .93 C.12 .64 0 .45 0 .28 C0 .12 .12 0 .27 0 C.37 0 .45 .05 .5 .14 C.55 .05 .63 0 .73 0 C.88 0 1 .12 1 .28 C1 .45 .88 .64 .5 .93Z"/></clipPath></defs></svg>';

  /* ---------- cierre del día: al visitar los 5 rincones aparece un mensaje especial (una sola vez) ---------- */
  const VISITAS = "valery-d18-visitas";
  function visita(clave, ov) {
    let v = []; try { v = JSON.parse(localStorage.getItem(VISITAS) || "[]"); } catch (_) {}
    if (v.includes(clave)) return; v.push(clave); try { localStorage.setItem(VISITAS, JSON.stringify(v)); } catch (_) {}
    if (v.filter(k => k !== "cierre").length >= 5 && !v.includes("cierre")) {
      v.push("cierre"); try { localStorage.setItem(VISITAS, JSON.stringify(v)); } catch (_) {}
      esperar(ov, () => {
        const c = el("div", "d18-cierre", '<div class="caja"><span>✨ Día 18 completo ✨</span><img class="foto" alt="" src="' + FOTO + '"><p></p><button type="button" class="d18-btn">Seguir mirando 💗</button></div>');
        c.querySelector("p").textContent = CIERRE_DIA; c.insertAdjacentHTML("afterbegin", SVG_CLIP); ov.appendChild(c); requestAnimationFrame(() => c.classList.add("on"));
        arpegio(); campanita(5);
        c.querySelector("button").onclick = () => { c.classList.remove("on"); setTimeout(() => c.remove(), 600); };
      }, 7000);
    }
  }

  /* ---------- fondo animado: luces de ciudad borrosas, polaroids que flotan y polvo de luz ---------- */
  const quieto = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function fondo(ov) {
    const c = el("canvas", "d18-bg"); c.setAttribute("aria-hidden", "true"); ov.insertBefore(c, ov.firstChild);
    const x = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2); let W = 0, H = 0, ult = performance.now(), t = 0, k = 0;
    const COL = ["#ffb36b", "#ff8fb0", "#ffd98a", "#ffe9d0", "#c3a6ff"];
    const boke = Array.from({ length: 26 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(16, 58), vx: rnd(-.006, .012), vy: rnd(-.004, .004), c: pick(COL), ph: rnd(0, TAU) }));
    const pola = Array.from({ length: 8 }, () => ({ x: rnd(0, 1), y: rnd(.1, 1.1), s: rnd(46, 92), rot: rnd(-.5, .5), vr: rnd(-.05, .05), v: rnd(.008, .022), a: rnd(.08, .2), ph: rnd(0, TAU) }));
    const mota = Array.from({ length: 46 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(.8, 2.4), vy: rnd(-.03, -.006), ph: rnd(0, TAU) }));
    (function paso(now) {
      if (!ov.isConnected) return;
      const dt = Math.min(.05, (now - ult) / 1000); ult = now; t += dt;
      const r = ov.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
      if (w !== W || h !== H) { W = w; H = h; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
      k += ((ov.classList.contains("abierto") ? 1 : 0) - k) * Math.min(1, dt * 1.2);
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter";
      boke.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (b.x > 1.1) b.x = -.1; if (b.x < -.1) b.x = 1.1; if (b.y > 1.1) b.y = -.1; if (b.y < -.1) b.y = 1.1;
        const X = b.x * W, Y = b.y * H, a = (.1 + .07 * Math.sin(t * .8 + b.ph)) * (1 + k * .9), g = x.createRadialGradient(X, Y, 0, X, Y, b.r);
        g.addColorStop(0, b.c + Math.round(a * 255).toString(16).padStart(2, "0")); g.addColorStop(.7, b.c + "10"); g.addColorStop(1, b.c + "00"); x.fillStyle = g; x.beginPath(); x.arc(X, Y, b.r, 0, TAU); x.fill(); });
      x.globalCompositeOperation = "source-over";
      pola.forEach(p => { p.y -= p.v * dt; p.rot += p.vr * dt; if (p.y < -.15) { p.y = 1.15; p.x = Math.random(); }
        const X = p.x * W + Math.sin(t * .4 + p.ph) * 18, Y = p.y * H, s = p.s;
        x.save(); x.translate(X, Y); x.rotate(p.rot); x.globalAlpha = p.a * (1 + k * .5);
        x.fillStyle = "#fff3e2"; x.fillRect(-s * .42, -s * .5, s * .84, s); const g = x.createLinearGradient(0, -s * .42, 0, s * .22); g.addColorStop(0, "#7a4a5e"); g.addColorStop(1, "#d79a6a"); x.fillStyle = g; x.fillRect(-s * .36, -s * .44, s * .72, s * .68);
        x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.arc(-s * .1, -s * .22, s * .09, 0, TAU); x.fill(); x.restore(); });
      x.globalAlpha = 1; x.fillStyle = "#ffe2b0";
      mota.forEach(m => { m.y += m.vy * dt; if (m.y < -.02) { m.y = 1.02; m.x = Math.random(); } x.globalAlpha = .15 + .4 * Math.abs(Math.sin(t * .9 + m.ph)); x.beginPath(); x.arc(m.x * W, m.y * H, m.r, 0, TAU); x.fill(); });
      x.globalAlpha = 1;
      if (!quieto) requestAnimationFrame(paso);
    })(ult);
  }

  /* =====================================================================
     PARTE 1 · 💗 EL RELICARIO: se abre y revela la foto de ustedes mientras suena «Photograph»
     ===================================================================== */
  FX.relicarioD18 = function () {
    const ov = abrirCapa("d18 d18-relicario", "El relicario"); musica(); fondo(ov);
    const decir = narrador(ov);
    ov.insertAdjacentHTML("beforeend", SVG_CLIP);
    const pista = el("p", "d6-pista", RELI.pista);
    const rayos = el("div", "d18-rayos");
    const pend = el("div", "d18-pend", '<i class="d18-cadena"></i><i class="d18-argolla"></i>' +
      '<div class="d18-reli"><i class="d18-marco"></i>' +
      '<div class="d18-int"><img class="d18-foto" alt="Una foto de nosotros" src="' + FOTO + '"><i class="d18-luz"></i></div>' +
      '<div class="d18-puerta izq"><div class="cara"><div class="lamina fr"><b>' + RELI.grabado + '</b></div></div><div class="dorso"><div class="lamina dr"></div><em>' + RELI.dorsoIzq + '</em></div></div>' +
      '<div class="d18-puerta der"><div class="cara"><div class="lamina fr"><b>' + RELI.grabado + '</b></div></div><div class="dorso"><div class="lamina dr"></div><em>' + RELI.dorsoDer + '</em></div></div>' +
      '<button type="button" class="d18-hit" aria-label="Abrir el relicario"></button></div>');
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">💗 Cerrar el relicario</button>');
    ov.append(rayos, pend, pista, btns);
    const reli = pend.querySelector(".d18-reli"), hit = pend.querySelector(".d18-hit"), foto = pend.querySelector(".d18-foto"), int = pend.querySelector(".d18-int");
    foto.onerror = () => { foto.style.display = "none"; int.classList.add("sinfoto"); };
    let abierto = false, vivo = true, salta = null, ciclo = 0;
    alCerrar(() => { vivo = false; if (salta) salta(); });

    const S = lienzo(ov, (cx, dt, t, S) => {
      const r = reli.getBoundingClientRect(), o = ov.getBoundingClientRect(), px = r.left - o.left + r.width / 2, py = r.top - o.top + r.height * .45;
      if (!abierto && Math.random() < dt * 3) S.sys.rise(px + rnd(-r.width * .55, r.width * .55), py + rnd(-r.height * .3, r.height * .5), pick(["#ffd98a", "#fff4dd", "#ff8fc7"]));
      if (abierto && Math.random() < dt * 9) S.sys.rise(px + rnd(-r.width * .5, r.width * .5), py + r.height * .3, pick(["#ffd98a", "#fff4dd", "#ffb0cf"]));
      S.sys.draw(cx, dt);
    });
    const pausa = (ms) => new Promise((ok) => { salta = ok; esperar(ov, ok, ms); });

    hit.addEventListener("click", () => { if (!abierto) abre(); });
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      if (salta) { const s = salta; salta = null; s(); }
      else if (abierto) { const r = ov.getBoundingClientRect(); S.sys.burst(e.clientX - r.left, e.clientY - r.top, 10, ["#ffd98a", "#ff8fc7", "#fff4dd"], 120, 20); }
    });
    btns.querySelector("button").addEventListener("click", () => {
      ciclo++; abierto = false; salta = null; ov.classList.remove("abierto", "fin"); reli.classList.remove("abierto"); btns.classList.remove("on"); decir("");
      pista.textContent = RELI.pista; pista.classList.remove("off"); hit.disabled = false; chasquido();
    });

    async function abre() {
      abierto = true; const mi = ++ciclo; hit.disabled = true; pista.classList.add("off"); audio();
      chasquido(); ruido(0, .9, 300, 1800, .05); [0, 1, 2].forEach(i => tono(660 + i * 220, .15 + i * .12, .5, "sine", .03));
      ov.classList.add("abierto"); reli.classList.add("abierto");
      esperar(ov, () => { arpegio(); whoosh(); const r = reli.getBoundingClientRect(), o = ov.getBoundingClientRect(); S.sys.burst(r.left - o.left + r.width / 2, r.top - o.top + r.height * .45, 90, ["#ffd98a", "#ff8fc7", "#fff4dd", "#ffb36b"], 300, 40); flotan(ov, ["💗", "✨", "📷", "💕"], 8); }, 700);
      await pausa(4200); if (!vivo || mi !== ciclo) return;
      pista.textContent = RELI.sigue; pista.classList.remove("off");
      for (let i = 0; i < RELI.frases.length; i++) {
        decir(RELI.frases[i]); campanita(i + 1);
        await pausa(Math.max(5200, RELI.frases[i].length * 75)); if (!vivo || mi !== ciclo) return;
      }
      pista.classList.add("off"); ov.classList.add("fin"); decir(RELI.final); arpegio(); campanita(5); btns.classList.add("on");
      S.sys.burst(S.W / 2, S.H * .35, 140, ["#ffd98a", "#ff8fc7", "#fff4dd", "#c3a6ff"], 320, 60); flotan(ov, ["💗", "💖", "✨", "💕"], 16);
      visita("relicario", ov);
    }
  };

  /* =====================================================================
     PARTE 2 · 🧵 EL HILO ROJO: Valery arrastra los dos extremos; el hilo nunca se rompe y, al juntarse, forma un corazón
     ===================================================================== */
  const HILO = {
    pista: "Arrastra la V y la C: júntalas 🧵",
    estirar: "Puedes estirarlo todo lo que quieras, mi niña: este hilo no se rompe.",
    cerca: "Dicen que un hilo rojo e invisible une a las personas que están destinadas a encontrarse. Yo ya sé quién está en la otra punta del mío.",
    junta: [
      "Se estira, se enreda, se hace larguísimo… pero nunca se corta.",
      "Cada vez que pienso en ti siento como si alguien tirara suavemente de este hilo, y yo vuelvo a sonreír sin darme cuenta."
    ],
    final: "Un nudito pequeño, mi niña. Así quiero estar contigo: cerquita, y si algún día nos separan los kilómetros, atado a ti. ♥"
  };
  FX.hiloD18 = function () {
    const ov = abrirCapa("d18 d18-hilo", "El hilo rojo"); musica(); fondo(ov);
    const decir = narrador(ov);
    const pista = el("p", "d6-pista", HILO.pista);
    const A = el("button", "d18-ext a", "V"), B = el("button", "d18-ext b", "C");
    A.type = B.type = "button"; A.setAttribute("aria-label", "Extremo del hilo de Valery"); B.setAttribute("aria-label", "Extremo del hilo de Cristhian");
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">🧵 Soltar el hilo</button>');
    ov.append(pista, A, B, btns);
    let pa = null, pb = null, joined = false, j = 0, drag = null, vivo = true, ciclo = 0, salta = null, estirado = false, cerca = false, ultTick = 0;
    alCerrar(() => { vivo = false; if (salta) salta(); });
    const pausa = (ms) => new Promise((ok) => { salta = ok; esperar(ov, ok, ms); });
    const lim = (W, H) => ({ x0: 34, x1: W - 34, y0: 92, y1: H - 140 });
    const inicio = (W, H) => { pa = { x: W * .15, y: H * .64 }; pb = { x: W * .85, y: H * .32 }; };
    const meta = (W, H) => ({ x: W / 2, y: H * .6 });

    function liga(btn, cual) {
      btn.addEventListener("pointerdown", (e) => {
        if (joined) return; drag = cual; try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        btn.classList.add("agarra"); pista.classList.add("off"); e.preventDefault();
      });
      btn.addEventListener("pointermove", (e) => {
        if (drag !== cual || joined) return;
        const r = ov.getBoundingClientRect(), L = lim(r.width, r.height), p = cual === "a" ? pa : pb;
        p.x = clamp(e.clientX - r.left, L.x0, L.x1); p.y = clamp(e.clientY - r.top, L.y0, L.y1);
        const d = Math.hypot(pa.x - pb.x, pa.y - pb.y), md = Math.hypot(L.x1 - L.x0, L.y1 - L.y0), now = performance.now();
        if (now - ultTick > 130) { ultTick = now; tono(380 + (1 - d / md) * 520, 0, .16, "sine", .025); }
        if (d < 64) junta();
      });
      const suelta = () => { if (drag === cual) { drag = null; btn.classList.remove("agarra"); } };
      btn.addEventListener("pointerup", suelta); btn.addEventListener("pointercancel", suelta);
    }
    liga(A, "a"); liga(B, "b");

    const S = lienzo(ov, (cx, dt, t, S) => {
      const W = S.W, H = S.H; if (!pa) inicio(W, H);
      const L = lim(W, H), md = Math.hypot(L.x1 - L.x0, L.y1 - L.y0), M = meta(W, H);
      if (joined) { const k = Math.min(1, dt * 4); pa.x += (M.x - pa.x) * k; pa.y += (M.y - pa.y) * k; pb.x += (M.x - pb.x) * k; pb.y += (M.y - pb.y) * k; }
      j += ((joined ? 1 : 0) - j) * Math.min(1, dt * (joined ? 2.2 : 4));
      const dist = Math.hypot(pa.x - pb.x, pa.y - pb.y), g = clamp(1 - dist / md, 0, 1);
      if (!joined && !drag) { /* sin hacer nada */ }
      if (!joined && drag) {
        if (!estirado && !cerca && dist > md * .66) { estirado = true; decir(HILO.estirar); campanita(1); }
        if (!cerca && dist < md * .34 && dist >= 64) { cerca = true; decir(HILO.cerca); campanita(2); }
      }
      /* el hilo: curva suelta que se mezcla con un corazón cuando se juntan */
      const N = 72, pts = [], dx = pb.x - pa.x, sag = clamp((md * .9 - dist) * .5, 0, H * .3) * (1 - j), w = 6 + sag * .07;
      const c1x = pa.x + dx * .25, c1y = pa.y + sag + Math.sin(t * 1.3) * w, c2x = pb.x - dx * .25, c2y = pb.y + sag + Math.sin(t * 1.3 + 1.7) * w;
      const sc = Math.min(W * .62, 300) / 32 * (1 + .05 * Math.pow(Math.max(0, Math.sin(t * 5)), 4) * j);
      for (let i = 0; i <= N; i++) {
        const s = i / N, u = 1 - s;
        const bx = u * u * u * pa.x + 3 * u * u * s * c1x + 3 * u * s * s * c2x + s * s * s * pb.x;
        const by = u * u * u * pa.y + 3 * u * u * s * c1y + 3 * u * s * s * c2y + s * s * s * pb.y;
        const tt = Math.PI + TAU * s, hx = 16 * Math.pow(Math.sin(tt), 3), hy = 13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt);
        pts.push([bx * (1 - j) + (M.x + hx * sc) * j, by * (1 - j) + (M.y - (hy + 17) * sc) * j]);
      }
      const trazo = (ancho, color, blur) => { cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.lineWidth = ancho; cx.strokeStyle = color; cx.shadowBlur = blur; cx.shadowColor = "#ff3d6e"; cx.stroke(); };
      cx.save(); cx.lineCap = "round"; cx.lineJoin = "round";
      trazo(16 + 6 * j, `rgba(255,60,110,${.1 + .12 * g + .12 * j})`, 0);
      trazo(6, `rgba(255,70,110,${.4 + .3 * g})`, 0);
      trazo(2.8, "#ff4d6d", 10 + 18 * (g + j));
      trazo(1, "#ffd6df", 0);
      cx.shadowBlur = 0; cx.fillStyle = "#fff";
      for (let i = 0; i < 3; i++) { const p = pts[Math.floor(((t * .16 + i / 3) % 1) * N)]; cx.globalAlpha = .85; cx.beginPath(); cx.arc(p[0], p[1], 2.8, 0, TAU); cx.fill(); }
      cx.restore();
      if (Math.random() < dt * (2 + 6 * g + 6 * j)) { const p = pts[Math.floor(Math.random() * N)]; S.sys.rise(p[0], p[1], pick(["#ff8fa8", "#ffd6df", "#ffb36b"])); }
      S.sys.draw(cx, dt);
      A.style.transform = `translate(${pa.x - 28}px,${pa.y - 28}px)`; B.style.transform = `translate(${pb.x - 28}px,${pb.y - 28}px)`;
    });

    async function junta() {
      if (joined) return; joined = true; drag = null; const mi = ++ciclo; ov.classList.add("unido"); pista.classList.add("off"); audio();
      A.classList.remove("agarra"); B.classList.remove("agarra");
      chasquido(); arpegio(); whoosh(); campanita(3);
      const M = meta(S.W, S.H); S.sys.burst(M.x, M.y - 80, 100, ["#ff8fa8", "#ffd6df", "#ffd98a", "#ff4d6d"], 300, 40); flotan(ov, ["💗", "🧵", "✨", "💕"], 8);
      await pausa(1800); if (!vivo || mi !== ciclo) return;
      for (const f of HILO.junta) { decir(f); campanita(4); await pausa(Math.max(5200, f.length * 75)); if (!vivo || mi !== ciclo) return; }
      ov.classList.add("fin"); decir(HILO.final); arpegio(); campanita(5); btns.classList.add("on");
      S.sys.burst(S.W / 2, S.H * .4, 130, ["#ff8fa8", "#ffd6df", "#ffd98a", "#c3a6ff"], 320, 60); flotan(ov, ["💗", "💖", "✨", "💕"], 14);
      visita("hilo", ov);
    }
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; if (salta) { const s = salta; salta = null; s(); } });
    btns.querySelector("button").addEventListener("click", () => {
      ciclo++; joined = false; salta = null; estirado = cerca = false; ov.classList.remove("unido", "fin"); btns.classList.remove("on"); decir("");
      inicio(S.W, S.H); pista.classList.remove("off"); chasquido();
    });
  };

  /* =====================================================================
     PARTE 3 · 🧭 LA BRÚJULA: Valery la lleva por el mapa; la aguja SIEMPRE apunta hacia Cristhian. Al llegar a él, se abre un final
     ===================================================================== */
  const BRU = {
    pista: "Arrastra la brújula por el mapa 🧭",
    lejos: "Llévala tan lejos como quieras: la aguja nunca se confunde, siempre me encuentra.",
    cerca: "Mi brújula no entiende de norte ni de sur. Solo sabe que su lugar favorito es a tu lado.",
    llega: [
      "Y así, paso a paso, siempre terminas llegando a mí… y yo, a ti.",
      "Si alguna vez te sientes lejos, recuerda esta aguja: no importa cuánto camino haya, el rumbo ya lo tenemos claro."
    ],
    final: "Estés donde estés, mi niña, yo siempre sabré el camino de vuelta a tu lado. Y tú, el camino de vuelta a mí. ♥"
  };
  FX.brujulaD18 = function () {
    const ov = abrirCapa("d18 d18-brujula", "La brújula"); musica(); fondo(ov);
    const decir = narrador(ov);
    const mapa = el("div", "d18-mapa");
    const faro = el("div", "d18-faro", '<i></i><i></i><b>C ♥</b>');
    const comp = el("div", "d18-comp", '<div class="aro"></div><div class="cara"><span class="n">N</span><span class="e">E</span><span class="s">S</span><span class="o">O</span></div>' +
      '<div class="aguja"><i class="pun">♥</i><i class="cola"></i></div><i class="eje"></i><div class="dist"></div>');
    const pista = el("p", "d6-pista", BRU.pista);
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">🧭 Volver a empezar</button>');
    ov.append(mapa, faro, comp, pista, btns);
    const aguja = comp.querySelector(".aguja"), dist = comp.querySelector(".dist");
    let px = null, py = 0, fy = 0, bx = 0, by = 0, ang = 0, vel = 0, drag = false, off = { x: 0, y: 0 }, llego = false, giro = 0, vivo = true, ciclo = 0, salta = null, lejos = false, cerca = false, ultTick = 0, ultX = 0, ultY = 0, rastro = [], rapido = 0, ultTxt = "";
    alCerrar(() => { vivo = false; if (salta) salta(); });
    const pausa = (ms) => new Promise((ok) => { salta = ok; esperar(ov, ok, ms); });
    const lim = (W, H, R) => ({ x0: R, x1: W - R, y0: 96 + R, y1: H - 250 });
    const inicio = (W, H) => { px = W * .26; py = H * .66; bx = W * .76; by = H * .27; ang = Math.PI / 2; vel = 0; rastro = []; fy = by; ultX = px; ultY = py; };

    comp.addEventListener("pointerdown", (e) => {
      if (llego) return; drag = true; try { comp.setPointerCapture(e.pointerId); } catch (_) {}
      const r = ov.getBoundingClientRect(); off = { x: px - (e.clientX - r.left), y: py - (e.clientY - r.top) };
      comp.classList.add("agarra"); pista.classList.add("off"); e.preventDefault();
    });
    comp.addEventListener("pointermove", (e) => {
      if (!drag || llego) return;
      const r = ov.getBoundingClientRect(), R = comp.offsetWidth / 2, L = lim(r.width, r.height, R);
      px = clamp(e.clientX - r.left + off.x, L.x0, L.x1); py = clamp(e.clientY - r.top + off.y, L.y0, L.y1);
      const now = performance.now(); if (now - ultTick > 140) { ultTick = now; tono(330 + Math.random() * 120, 0, .12, "triangle", .018); }
      if (Math.hypot(px - bx, py - by) < R + 34) llega();
    });
    const suelta = () => { drag = false; comp.classList.remove("agarra"); };
    comp.addEventListener("pointerup", suelta); comp.addEventListener("pointercancel", suelta);

    const S = lienzo(ov, (cx, dt, t, S) => {
      const W = S.W, H = S.H, R = comp.offsetWidth / 2 || 70; if (px === null) inicio(W, H);
      const L = lim(W, H, R), md = Math.hypot(L.x1 - L.x0, L.y1 - L.y0);
      if (llego) { px += (bx - px) * Math.min(1, dt * 4); py += (by - py) * Math.min(1, dt * 4); }
      const dx = bx - px, dy = by - py, d = Math.hypot(dx, dy), cerc = clamp(1 - d / md, 0, 1);
      /* aguja con resorte: apunta al faro, tiembla si la mueves rápido */
      const mov = Math.hypot(px - ultX, py - ultY); ultX = px; ultY = py; rapido += (Math.min(mov / Math.max(dt, .001) / 900, 1) - rapido) * Math.min(1, dt * 6);
      let objetivo = Math.atan2(dy, dx); if (llego) { giro += dt * 9; objetivo = ang + 1; }
      let dif = objetivo - ang; dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      if (llego && giro < 1.6) { vel = 9; } else { if (llego && giro >= 1.6) { objetivo = -Math.PI / 2; dif = Math.atan2(Math.sin(objetivo - ang), Math.cos(objetivo - ang)); } vel += (dif * 38 - vel * 5.2) * dt; vel += (Math.random() - .5) * rapido * 30 * dt * 10; }
      ang += vel * dt;
      aguja.style.transform = `rotate(${(ang * 180 / Math.PI + 90).toFixed(2)}deg)`;
      comp.style.transform = `translate(${(px - R).toFixed(1)}px,${(py - R).toFixed(1)}px)`;
      fy += ((llego ? by - R - 38 : by) - fy) * Math.min(1, dt * 3);
      faro.style.transform = `translate(${(bx - 32).toFixed(1)}px,${(fy - 32).toFixed(1)}px)`;
      mapa.style.transform = `translate(${((W / 2 - px) * .12).toFixed(1)}px,${((H / 2 - py) * .12).toFixed(1)}px)`;
      faro.style.setProperty("--g", (.35 + cerc * .65).toFixed(2));
      const txt = llego ? "" : `a ${Math.max(1, Math.round(d / 5))} pasos de mí`; if (txt !== ultTxt) { ultTxt = txt; dist.textContent = txt; }
      if (!llego && drag) {
        if (!lejos && !cerca && d > md * .6) { lejos = true; decir(BRU.lejos); campanita(1); }
        if (!cerca && d < md * .3) { cerca = true; decir(BRU.cerca); campanita(2); }
      }
      /* rastro de pasos, línea de puntos hacia el faro */
      if (drag && !llego) { const u = rastro[rastro.length - 1]; if (!u || Math.hypot(u.x - px, u.y - py) > 22) { rastro.push({ x: px, y: py, a: 1 }); if (rastro.length > 34) rastro.shift(); } }
      rastro.forEach(p => { p.a -= dt * .12; cx.globalAlpha = Math.max(0, p.a) * .5; cx.fillStyle = "#ffd98a"; cx.beginPath(); cx.arc(p.x, p.y, 3, 0, TAU); cx.fill(); });
      cx.globalAlpha = 1;
      if (!llego) { cx.save(); cx.setLineDash([3, 11]); cx.lineDashOffset = -t * 18; cx.lineCap = "round"; cx.strokeStyle = `rgba(255,170,200,${.18 + cerc * .4})`; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(px + Math.cos(ang) * R, py + Math.sin(ang) * R); cx.lineTo(bx - Math.cos(ang) * 38, by - Math.sin(ang) * 38); cx.stroke(); cx.restore(); }
      if (Math.random() < dt * (2 + cerc * 5)) S.sys.rise(bx + rnd(-26, 26), by + rnd(-10, 20), pick(["#ff8fc7", "#ffd98a", "#fff4dd"]));
      S.sys.draw(cx, dt);
    });

    async function llega() {
      if (llego) return; llego = true; drag = false; giro = 0; const mi = ++ciclo; ov.classList.add("llego"); pista.classList.add("off"); audio();
      comp.classList.remove("agarra"); chasquido(); arpegio(); whoosh(); campanita(3); try { navigator.vibrate && navigator.vibrate([60, 40, 120]); } catch (_) {}
      S.sys.burst(bx, by, 110, ["#ff8fc7", "#ffd98a", "#fff4dd", "#c3a6ff"], 320, 40); flotan(ov, ["🧭", "💗", "✨", "💕"], 8);
      await pausa(2200); if (!vivo || mi !== ciclo) return;
      for (const f of BRU.llega) { decir(f); campanita(4); await pausa(Math.max(5200, f.length * 75)); if (!vivo || mi !== ciclo) return; }
      ov.classList.add("fin"); decir(BRU.final); arpegio(); campanita(5); btns.classList.add("on");
      S.sys.burst(S.W / 2, S.H * .3, 130, ["#ff8fc7", "#ffd98a", "#fff4dd", "#c3a6ff"], 320, 60); flotan(ov, ["💗", "💖", "✨", "💕"], 14);
      visita("brujula", ov);
    }
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest("button") || e.target.closest(".d18-comp")) return; if (salta) { const s = salta; salta = null; s(); } });
    btns.querySelector("button").addEventListener("click", () => {
      ciclo++; llego = false; salta = null; lejos = cerca = false; ov.classList.remove("llego", "fin"); btns.classList.remove("on"); decir("");
      inicio(S.W, S.H); pista.classList.remove("off"); chasquido();
    });
  };

  /* =====================================================================
     PARTE 4 · 🎡 LA RUEDA DE LAS CITAS: gira y cada cabina guarda una foto y una cita que quiere vivir con ella
     ===================================================================== */
  const WHATSAPP = ""; /* tu número con código de país (ej. 51987654321) para que el botón final le escriba directo; vacío = ella elige el contacto */
  const CITAS = [
    { f: "media/fotos/dia18-cita1.jpg", t: "Un picnic bajo los árboles", d: "Sentarnos otra vez bajo las palmeras, sin apuros ni exámenes, con algo rico para compartir. Me quedo mirando cómo sonríes cuando crees que nadie te ve." },
    { f: "media/fotos/dia18-cita2.jpg", t: "Un paseo sin prisa", d: "Caminar sin rumbo por un jardín bonito, mirando lo que tú miras. Contigo hasta el paseo más corto se siente largo, y me encanta." },
    { f: "media/fotos/dia18-cita3.jpg", t: "Una tarde de selfies tontas", d: "Llenar la galería de fotos graciosas, con tu señal de paz y mi cara de enamorado. Las mejores fotos son las que nadie planeó." },
    { f: "media/fotos/dia18-cita4.jpg", t: "Otra tarde de bobocha", d: "Repetir esa salida: cada uno con su sabor favorito y probar el del otro. Con tal de verte sonreír así, pido todos los sabores." },
    { f: "media/fotos/dia18-cita5.jpg", t: "Navidad entre luces", d: "Pasear viendo las luces de Navidad y que tú elijas por cuál tienda empezamos. Yo cargo las bolsas, mi niña." },
    { f: FOTO, t: "Un viaje largo de noche", d: "Un viaje largo, con nuestra canción de fondo y mi cabeza en tu hombro, como en esta foto. Que el camino dure mucho, mucho." }
  ];
  const RUEDA = {
    pista: "Gira la rueda y toca una cabina 🎡",
    inicio: "Cada cabina guarda una cita que sueño vivir contigo, mi niña.",
    final: "Seis citas, mi niña, y ninguna tiene fecha todavía. Dime cuál quieres primero y la hacemos realidad. ♥"
  };
  const GUARDADAS = "valery-d18-citas";
  FX.ruedaD18 = function () {
    const ov = abrirCapa("d18 d18-rueda", "La rueda de las citas"); musica(); fondo(ov);
    const decir = narrador(ov);
    const N = CITAS.length;
    const cabs = CITAS.map((c, i) => { const b = el("div", "d18-cab", '<i class="gancho"></i><div class="marco"><img alt="" src="' + c.f + '"><b class="sello">💗</b></div>'); b.dataset.i = i; return b; });
    const pista = el("p", "d6-pista", RUEDA.pista);
    const cont = el("div", "d18-cont", "");
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn d18-wa">💌 Decirle cuál quiero primero</button><button type="button" class="d6-btn d18-sigue">🎡 Seguir girando</button>');
    ov.append(...cabs, pista, cont, btns);
    let saved = []; try { saved = JSON.parse(localStorage.getItem(GUARDADAS) || "[]"); } catch (_) {}
    const vistas = new Set(); let th = -Math.PI / 2, w = .25, dragging = false, moved = 0, last = 0, lastT = 0, inicioPtr = null, abierta = false, fin = false, vivo = true, cxs = 0, cys = 0, R = 120;
    alCerrar(() => { vivo = false; });
    const marca = () => { cabs.forEach((c, i) => c.classList.toggle("guardada", saved.includes(i))); cont.textContent = saved.length ? "💗 " + saved.length + " / " + N + " citas guardadas" : ""; cont.classList.toggle("on", saved.length > 0); };
    const guarda = () => { try { localStorage.setItem(GUARDADAS, JSON.stringify(saved)); } catch (_) {} marca(); };
    marca();
    esperar(ov, () => { if (!abierta && !fin) decir(RUEDA.inicio); }, 1200);

    const S = lienzo(ov, (cx, dt, t, S) => {
      const W = S.W, H = S.H; cxs = W / 2; cys = Math.max(130, H * .36); R = Math.min(W * .34, H * .21, 200);
      const cw = clamp(W * .17, 58, 84), chh = cw * 1.28;
      if (!dragging) { const objetivo = abierta ? 0 : (fin ? .4 : .24); w += (objetivo - w) * Math.min(1, dt * (abierta ? 3 : .6)); }
      th += w * dt;
      /* base y soportes */
      const suelo = Math.min(cys + R + chh + 26, H - 190);
      cx.save(); cx.lineCap = "round";
      cx.strokeStyle = "rgba(255,225,170,.55)"; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(cxs, cys); cx.lineTo(cxs - R * .72, suelo); cx.moveTo(cxs, cys); cx.lineTo(cxs + R * .72, suelo); cx.stroke();
      cx.strokeStyle = "rgba(255,225,170,.35)"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(cxs - R * .95, suelo); cx.lineTo(cxs + R * .95, suelo); cx.stroke();
      /* aro, radios y bombillas */
      cx.strokeStyle = "rgba(255,230,180,.85)"; cx.lineWidth = 4; cx.beginPath(); cx.arc(cxs, cys, R, 0, TAU); cx.stroke();
      cx.strokeStyle = "rgba(255,200,230,.5)"; cx.lineWidth = 2; cx.beginPath(); cx.arc(cxs, cys, R * .55, 0, TAU); cx.stroke();
      cx.strokeStyle = "rgba(255,225,170,.4)"; cx.lineWidth = 2; cx.beginPath();
      for (let i = 0; i < N * 2; i++) { const a = th + i * TAU / (N * 2); cx.moveTo(cxs, cys); cx.lineTo(cxs + Math.cos(a) * R, cys + Math.sin(a) * R); } cx.stroke();
      const nb = 30; cx.globalCompositeOperation = "lighter";
      for (let i = 0; i < nb; i++) { const a = th * .5 + i * TAU / nb, on = .45 + .55 * Math.max(0, Math.sin(t * 3 + i * .9)), gx = cxs + Math.cos(a) * R, gy = cys + Math.sin(a) * R, g = cx.createRadialGradient(gx, gy, 0, gx, gy, 12 + (fin ? 5 : 0));
        g.addColorStop(0, `rgba(255,${i % 2 ? 200 : 140},${i % 2 ? 120 : 190},${on})`); g.addColorStop(1, "rgba(255,150,150,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(gx, gy, 12 + (fin ? 5 : 0), 0, TAU); cx.fill(); }
      cx.globalCompositeOperation = "source-over";
      cx.fillStyle = "#ffe2b0"; cx.beginPath(); cx.arc(cxs, cys, 11, 0, TAU); cx.fill(); cx.fillStyle = "#ff7aa6"; cx.beginPath(); cx.arc(cxs, cys, 5, 0, TAU); cx.fill();
      cx.restore();
      /* cabinas: siempre colgando derechas, con un vaivén */
      cabs.forEach((c, i) => {
        const a = th + i * TAU / N, x = cxs + Math.cos(a) * R, y = cys + Math.sin(a) * R, sw = Math.sin(t * 1.5 + i * 1.3) * 3.2 - w * 7;
        c.style.width = cw + "px"; c.style.height = chh + "px";
        c.style.transform = `translate(${(x - cw / 2).toFixed(1)}px,${(y + 6).toFixed(1)}px) rotate(${sw.toFixed(2)}deg)`;
      });
      if (Math.random() < dt * (fin ? 7 : 2)) { const a = Math.random() * TAU; S.sys.rise(cxs + Math.cos(a) * R, cys + Math.sin(a) * R, pick(["#ffd98a", "#ff8fc7", "#fff4dd"])); }
      S.sys.draw(cx, dt);
    });

    /* girar con el dedo; un toque sobre una cabina la abre */
    const ang = (e) => { const r = ov.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - cys, e.clientX - r.left - cxs); };
    ov.addEventListener("pointerdown", (e) => {
      if (abierta || e.target.closest("button,.d18-card")) return;
      dragging = true; moved = 0; last = ang(e); lastT = performance.now(); inicioPtr = e.target.closest(".d18-cab"); pista.classList.add("off");
      try { ov.setPointerCapture(e.pointerId); } catch (_) {}
    });
    ov.addEventListener("pointermove", (e) => {
      if (!dragging) return; const a = ang(e), now = performance.now(); let d = a - last; d = Math.atan2(Math.sin(d), Math.cos(d));
      th += d; moved += Math.abs(d) * R; const dtm = Math.max(1, now - lastT) / 1000; w = clamp(d / dtm, -7, 7) * .6 + w * .4; last = a; lastT = now;
    });
    const termina = (e) => {
      if (!dragging) return; dragging = false;
      if (moved < 9 && inicioPtr) abre(+inicioPtr.dataset.i);
      inicioPtr = null;
    };
    ov.addEventListener("pointerup", termina); ov.addEventListener("pointercancel", () => { dragging = false; });

    function abre(i) {
      if (abierta) return; abierta = true; vistas.add(i); decir(""); audio(); chasquido(); campanita(i % 5 + 1); whoosh();
      const c = CITAS[i], es = saved.includes(i);
      const card = el("div", "d18-card", '<div class="pol"><div class="fotoc"><img alt="" src="' + c.f + '"></div><h3></h3><p></p>' +
        '<div class="bt"><button type="button" class="d18-btn gu">' + (es ? "💗 Guardada" : "🤍 Quiero esta cita") + '</button><button type="button" class="d18-btn no">Seguir girando</button></div></div>');
      card.querySelector("h3").textContent = c.t; card.querySelector("p").textContent = c.d;
      ov.appendChild(card); requestAnimationFrame(() => card.classList.add("on"));
      const gu = card.querySelector(".gu");
      gu.onclick = () => { const k = saved.indexOf(i); if (k >= 0) { saved.splice(k, 1); gu.textContent = "🤍 Quiero esta cita"; } else { saved.push(i); gu.textContent = "💗 Guardada"; campanita(4); S.sys.burst(S.W / 2, S.H * .5, 40, ["#ff8fc7", "#ffd98a", "#fff4dd"], 200, 30); } guarda(); };
      const cierra = () => { card.classList.remove("on"); setTimeout(() => card.remove(), 500); abierta = false; if (vistas.size >= N && !fin) esperar(ov, final, 700); };
      card.querySelector(".no").onclick = cierra;
      card.addEventListener("pointerdown", (e) => { if (e.target === card) cierra(); });
    }
    function final() {
      fin = true; ov.classList.add("fin"); decir(RUEDA.final); arpegio(); campanita(5); btns.classList.add("on");
      S.sys.burst(S.W / 2, S.H * .35, 140, ["#ff8fc7", "#ffd98a", "#fff4dd", "#c3a6ff"], 320, 60); flotan(ov, ["💗", "🎡", "✨", "💕"], 14);
      visita("rueda", ov);
    }
    btns.querySelector(".d18-sigue").onclick = () => { btns.classList.remove("on"); decir(""); ov.classList.remove("fin"); };
    btns.querySelector(".d18-wa").onclick = () => {
      const lista = (saved.length ? saved : CITAS.map((_, i) => i)).map(i => "• " + CITAS[i].t).join("\n");
      const txt = saved.length ? "Elegí estas citas de la rueda del día 18 💗\n" + lista + "\n¿Cuál hacemos primero?" : "Estuve en la rueda del día 18 y todas las citas me gustaron 💗\n¿Cuál hacemos primero?";
      window.open("https://wa.me/" + (WHATSAPP || "") + "?text=" + encodeURIComponent(txt), "_blank", "noopener");
    };
  };

  /* =====================================================================
     PARTE 5 · 💿 NUESTRA CANCIÓN: un tocadiscos. La aguja recorre el disco como en uno de verdad (afuera = principio, adentro = final);
     al pasar por cada ♪ escondido se revela un mensaje. Si la levantas, la música se detiene.
     ===================================================================== */
  const DISCO = {
    pista: "Pon la aguja sobre el disco 💿",
    sigue: "Mueve la aguja para buscar más notas ♪",
    notas: [
      { f: .06, t: "Hay canciones que se vuelven de dos personas sin avisar. Esta ya es nuestra, mi niña." },
      { f: .21, t: "Cada vez que suene, me voy a acordar de tu risa y de tu cara cuando te sorprendo." },
      { f: .37, t: "Habla de guardar a alguien en una foto. Yo te guardo en mil: en el celular, en la memoria y en el corazón." },
      { f: .53, t: "Si algún día estamos lejos, ponla fuerte: yo la voy a estar escuchando igual, pensando en ti." },
      { f: .69, t: "Lo que siento no se gasta con el tiempo: se vuelve más bonito, como los discos que giran una y otra vez." },
      { f: .85, t: "Y cuando termine, dale vuelta al disco y empieza de nuevo: contigo siempre quiero repetir." }
    ],
    final: "Esta es nuestra canción, mi niña: «Photograph». Cuando quieras sentirme cerca, dale play. ♥"
  };
  FX.tocadiscosD18 = function () {
    const ov = abrirCapa("d18 d18-disco", "Nuestra canción"); musica(); fondo(ov);
    const decir = narrador(ov);
    if (musa) { musa.pause(); musa.preload = "auto"; try { musa.currentTime = 0; } catch (_) {} musa.loop = false; }
    alCerrar(() => { if (musa) musa.loop = true; });
    const NN = DISCO.notas.length;
    const st = el("div", "d18-giro", '<div class="plato"></div><div class="d18-eq"><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="disco"><div class="eti"><b>V ♥ C</b><small>Photograph</small></div><i class="ojo"></i></div><div class="brillo"></div>' +
      '<div class="base"></div><div class="brazo"><i class="cab"></i></div>');
    const disco = st.querySelector(".disco"), brazo = st.querySelector(".brazo");
    const marcas = DISCO.notas.map((n, k) => { const m = el("i", "marca", "♪"); m.style.setProperty("--a", (k * 137.5 % 360).toFixed(1) + "deg"); disco.appendChild(m); return m; });
    const pista = el("p", "d6-pista", DISCO.pista);
    const tiempo = el("div", "d18-cont on", "");
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">💿 Escucharla otra vez</button>');
    ov.append(st, pista, tiempo, btns);

    /* geometría (en px del tocadiscos) */
    let T = 0, C, P, L, ro, ri, tabla = [], phiRest = 0, phiFin = 0;
    const geo = () => {
      T = st.offsetWidth; C = { x: T * .42, y: T * .47 }; P = { x: T * .92, y: T * .1 }; L = T * .58; ro = T * .74 / 2 * .94; ri = T * .74 / 2 * .36;
      tabla = []; for (let a = 50; a <= 200; a += .25) { const f = a * Math.PI / 180, x = P.x + L * Math.cos(f), y = P.y + L * Math.sin(f); tabla.push([f, Math.hypot(x - C.x, y - C.y)]); }
      let imin = 0; tabla.forEach((q, i) => { if (q[1] < tabla[imin][1]) imin = i; }); tabla = tabla.slice(0, imin + 1);
      phiRest = phiDe(ro + T * .1); phiFin = phiDe(ri);
    };
    const rDe = (phi) => { const x = P.x + L * Math.cos(phi), y = P.y + L * Math.sin(phi); return Math.hypot(x - C.x, y - C.y); };
    function phiDe(r) { for (let i = 0; i < tabla.length - 1; i++) { const a = tabla[i], b = tabla[i + 1]; if ((a[1] >= r && b[1] <= r)) return a[0] + (b[0] - a[0]) * (a[1] - r) / Math.max(1e-6, a[1] - b[1]); } return r > tabla[0][1] ? tabla[0][0] : tabla[tabla.length - 1][0]; }

    let phi = null, reproduce = false, arrastra = false, vivo = true, giro = 0, vel = 0, dur = 260, ultT = 0, ultSeek = 0, recogidas = new Set(), fin = false, colocada = false;
    alCerrar(() => { vivo = false; if (musa) musa.pause(); });
    const dura = () => (musa && isFinite(musa.duration) && musa.duration > 5) ? musa.duration : 260;
    const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

    function recoge(k) {
      if (recogidas.has(k)) return; recogidas.add(k); marcas[k].classList.add("on"); campanita(k % 5 + 1); arpegio();
      decir(DISCO.notas[k].t); pista.classList.add("off");
      const r = st.getBoundingClientRect(), o = ov.getBoundingClientRect(); S.sys.burst(r.left - o.left + C.x, r.top - o.top + C.y, 40, ["#ff8fc7", "#ffd98a", "#fff4dd"], 220, 30);
      if (recogidas.size === NN && !fin) esperar(ov, final, 7000);
    }
    function final() {
      if (fin || !vivo) return; fin = true; ov.classList.add("fin"); decir(DISCO.final); arpegio(); campanita(5); btns.classList.add("on");
      S.sys.burst(S.W / 2, S.H * .3, 130, ["#ff8fc7", "#ffd98a", "#fff4dd", "#c3a6ff"], 320, 60); flotan(ov, ["💿", "💗", "🎶", "✨"], 14);
      visita("tocadiscos", ov);
    }
    function pone(p) { /* mueve la aguja a un ángulo; decide si suena */
      phi = clamp(p, phiRest, phiFin); const r = rDe(phi), sobre = r <= ro;
      if (sobre) {
        const t = clamp((ro - r) / (ro - ri), 0, 1) * dura(), now = performance.now();
        if (!reproduce) { reproduce = true; ov.classList.add("sonando"); chasquido(); ruido(0, .35, 300, 3500, .05); if (musa) { musa.volume = VOL; musa.currentTime = t; musa.play().catch(() => {}); } ultT = t; colocada = true; if (!fin) decir(""); pista.textContent = DISCO.sigue; }
        else if (now - ultSeek > 110 && musa && Math.abs(musa.currentTime - t) > .4) { ultSeek = now; musa.currentTime = t; }
        revisa(t);
      } else if (reproduce) { reproduce = false; ov.classList.remove("sonando"); if (musa) musa.pause(); chasquido(); }
    }
    function revisa(t) {
      const a = Math.min(ultT, t) / dura(), b = Math.max(ultT, t) / dura(); ultT = t;
      DISCO.notas.forEach((n, k) => { if (n.f >= a - .018 && n.f <= b + .018) recoge(k); });
    }

    /* arrastrar la aguja (o tocar el disco: la aguja se coloca hacia ese punto) */
    st.addEventListener("pointerdown", (e) => { arrastra = true; try { st.setPointerCapture(e.pointerId); } catch (_) {} mueve(e); e.preventDefault(); });
    st.addEventListener("pointermove", (e) => { if (arrastra) mueve(e); });
    const suelta = () => { arrastra = false; }; st.addEventListener("pointerup", suelta); st.addEventListener("pointercancel", suelta);
    function mueve(e) { const r = st.getBoundingClientRect(); pone(Math.atan2(e.clientY - r.top - P.y, e.clientX - r.left - P.x)); }
    if (musa) musa.addEventListener("ended", () => { if (!vivo) return; reproduce = false; ov.classList.remove("sonando"); phi = phiRest; if (!fin) recoge(NN - 1); });
    btns.querySelector("button").addEventListener("click", () => { fin = false; recogidas.clear(); marcas.forEach(m => m.classList.remove("on")); ov.classList.remove("fin"); btns.classList.remove("on"); decir(""); reproduce = false; ov.classList.remove("sonando"); if (musa) { musa.pause(); musa.currentTime = 0; } phi = phiRest; pista.textContent = DISCO.pista; pista.classList.remove("off"); colocada = false; chasquido(); });

    const S = lienzo(ov, (cx, dt, t, S) => {
      if (!T || T !== st.offsetWidth) { geo(); if (phi === null) phi = phiRest; }
      /* la aguja avanza sola mientras suena */
      if (reproduce && !arrastra && musa) { const tt = musa.currentTime, r = ro - (tt / dura()) * (ro - ri), objetivo = phiDe(clamp(r, ri, ro)); phi += (objetivo - phi) * Math.min(1, dt * 4); revisa(tt); if (musa.ended) reproduce = false; }
      if (!reproduce && !arrastra && !fin) phi += (phi > phiRest + .02 && !colocada ? (phiRest - phi) * Math.min(1, dt * 3) : 0);
      vel += ((reproduce ? 3.4 : 0) - vel) * Math.min(1, dt * (reproduce ? 1.6 : .9)); giro += vel * dt;
      disco.style.transform = `rotate(${(giro * 180 / Math.PI).toFixed(2)}deg)`;
      brazo.style.width = L + "px"; brazo.style.transform = `translate(${P.x}px,${P.y - 4}px) rotate(${(phi * 180 / Math.PI).toFixed(2)}deg)`;
      const tt = musa && reproduce ? musa.currentTime : 0; tiempo.textContent = "♪ " + fmt(tt) + " / " + fmt(dura()) + "  ·  " + recogidas.size + "/" + NN + " notas";
      if (reproduce && Math.random() < dt * 2.4) { const n = el("i", "d18-nota", pick(["♪", "♫", "♬"])); n.style.left = (C.x + rnd(-T * .3, T * .3)).toFixed(0) + "px"; n.style.top = (C.y + rnd(-T * .2, T * .2)).toFixed(0) + "px"; n.style.setProperty("--dx", rnd(-40, 40).toFixed(0) + "px"); st.appendChild(n); setTimeout(() => n.remove(), 3600); }
      S.sys.draw(cx, dt);
    });
    ov.addEventListener("pointerdown", (e) => { /* no hace falta nada: la aguja se mueve con el dedo */ });
  };

  /* =====================================================================
     PARTE 6 · 🐰 JAX: el personaje invitado del día. Tierno, con un poquito de burla. Se activa con guestEffect "jaxD18".
     ===================================================================== */
  const JAX = {
    img: "media/personajes/cameos/jax.svg",
    pitch: .85, rate: 1.03,
    lineas: (n) => [
      "Ejem… Hola, Valery. Sí, soy yo otra vez. Y no, no vine a molestar… bueno, un poquito.",
      n >= 5 ? "Veo que ya recorriste todo el día: relicario, hilo, brújula, rueda y disco. Qué día tan romántico, casi me da diabetes."
             : "Por cierto, todavía te faltan rincones por abrir en este día (llevas " + n + " de 5). Ábrelos todos, que el chico se esforzó.",
      "Pero mira, mentiría si dijera que no se nota todo el cariño que puso en esto. Y eso que a mí me tocó hacer de aburrido.",
      "¿Viste la foto del relicario? Ahí se le ve apoyando la cabeza en tu hombro. Ese es el Cristhian que casi no le enseña a nadie. Cuídalo, que es de los buenos.",
      "Eso sí: si se pone cursi de más, tienes mi permiso oficial para molestarlo.",
      "Feliz día 18, Valery. Y no le digas que dije cosas lindas, tengo una reputación que cuidar."
    ]
  };
  FX.jaxD18 = function () {
    const ov = abrirCapa("d18 d18-jaxov", "Jax"); musica(); fondo(ov);
    const decir = narrador(ov);
    let v = []; try { v = JSON.parse(localStorage.getItem(VISITAS) || "[]"); } catch (_) {}
    const lineas = JAX.lineas(v.filter(k => k !== "cierre").length);
    const av = el("div", "d18-jax", '<span class="aura"></span><img alt="Jax" src="' + JAX.img + '"><b class="emo">🐰</b>');
    const img = av.querySelector("img"); img.onerror = () => { img.remove(); av.classList.add("emoji"); };
    const pista = el("p", "d6-pista", "Toca la pantalla para seguir ✨");
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">🐰 Escucharlo de nuevo</button>');
    ov.append(av, pista, btns);
    let vivo = true, ciclo = 0, salta = null;
    alCerrar(() => { vivo = false; if (salta) salta(); try { speechSynthesis.cancel(); } catch (_) {} });
    const pausa = (ms) => new Promise((ok) => { salta = ok; esperar(ov, ok, ms); });
    function habla(txt) {
      try {
        if (U.silencio() || !("speechSynthesis" in window)) return; speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt); u.lang = "es-PE"; u.pitch = JAX.pitch; u.rate = JAX.rate; speechSynthesis.speak(u);
      } catch (_) {}
    }
    async function cuenta() {
      const mi = ++ciclo; btns.classList.remove("on"); ov.classList.remove("fin"); audio();
      if (musa) musa.volume = .2;
      for (let i = 0; i < lineas.length; i++) {
        av.classList.remove("habla"); void av.offsetWidth; av.classList.add("habla"); decir(lineas[i]); habla(lineas[i]); tono(520 + i * 40, 0, .12, "triangle", .03);
        await pausa(Math.max(5200, lineas[i].length * 80)); if (!vivo || mi !== ciclo) return;
      }
      av.classList.remove("habla"); ov.classList.add("fin"); btns.classList.add("on"); if (musa) musa.volume = VOL;
      flotan(ov, ["🐰", "💗", "✨"], 8); campanita(5);
    }
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; if (salta) { const s = salta; salta = null; s(); try { speechSynthesis.cancel(); } catch (_) {} } });
    btns.querySelector("button").addEventListener("click", () => { try { speechSynthesis.cancel(); } catch (_) {} cuenta(); });
    esperar(ov, cuenta, 700);
  };

})();
