/*
 * DÍA 19 · «Pide un deseo»   (se construye POR PARTES en este mismo archivo)
 * Canción del día: «Planeta de Papel» (Gabriel Rosales) · media/musica/musica-dia-19.mp3  (constante MUSICA)
 * Tema: las estrellas fugaces, los deseos que se cumplen juntos y las cartas al futuro; un pequeño planeta de papel hecho entre dos.
 *
 *   PARTE 1  coreEffect  "estrellaD19"  → 🌠 lluvia de estrellas: ella atrapa estrellas fugaces; cada una enciende una foto y abre un deseo tuyo
 *   PARTE 2  propEffects (🏮) linterna con mensaje        — HECHA (linternaD19)
 *   PARTE 3  propEffects (🌬️) diente de león              — HECHA (dienteD19)
 *   PARTE 4  propEffects (📮) cápsula del tiempo          — HECHA (capsulaD19)
 *   PARTE 5  propEffects (⏳) reloj de arena «cuando…»    — HECHA (relojD19)
 *   PARTE 6  Ragatha 🧸 (guestEffect "ragathaD19"), pulido, cierre del día y revisión final — HECHA
 *
 * Los textos están en las constantes de abajo. Reutiliza dia6.js: va DESPUÉS de dia18.js en index.html.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia19.js necesita dia6.js cargado antes"); return; }
  const { el, rnd, pick, clamp, TAU, tono, ruido, campanita, arpegio, whoosh, abrirCapa, lienzo, esperar, alCerrar, audio, narrador } = U;

  const MUSICA = "media/musica/musica-dia-19.mp3", VOL = .35;
  /* fotos (ya están en tu proyecto del día 18). Se mezclan al azar cada vez que se abre la escena */
  const FOTOS = ["media/fotos/dia18-nosotros.jpg", "media/fotos/dia18-cita1.jpg", "media/fotos/dia18-cita2.jpg", "media/fotos/dia18-cita3.jpg", "media/fotos/dia18-cita4.jpg", "media/fotos/dia18-cita5.jpg"];
  const CIERRE_DIA = "Atrapaste estrellas, soltaste linternas, soplaste deseos y guardaste cartas para el futuro. Todo este día fue un pequeño planeta de papel hecho a mano para ti, mi niña: frágil, así que lo cuido; nuestro, así que lo amo. Cada deseo que pedí hoy lo pedí contigo adentro. Feliz día 19. ♥";

  /* ---------------- PARTE 1: textos ---------------- */
  const ESTRELLA = {
    pista: "Toca la estrella fugaz cuando pase ✨",
    inicio: "Cada estrella que atrapes enciende un recuerdo nuestro y trae un deseo mío para ti, mi niña.",
    escapo: "Se escapó… pero mira, ya viene otra.",
    deseos: [
      { t: "Deseo que nunca te falte alguien que te escuche con calma, y si me dejas, quiero ser siempre ese alguien." },
      { t: "Deseo que cada vez que te mires al espejo veas lo que yo veo: a la niña más valiente, más linda y más luminosa que conozco." },
      { t: "Deseo que tus días tengan siempre algo pequeño que te haga sonreír: un mensaje, una comida rica, un abrazo justo a tiempo." },
      { t: "Deseo que todo lo que sueñas aprender, intentar o vivir se vaya cumpliendo, de a poquito, y que yo esté cerca para aplaudirte." },
      { t: "Deseo que los días difíciles se sientan más ligeros cuando recuerdes que no los vives sola." },
      { t: "Deseo muchas tardes más como esta, con tonterías y risas incluidas, y que sigamos juntando fotos hasta que ya no quepan en ningún celular." }
    ],
    final: "Seis estrellas atrapadas, mi niña, y un solo deseo mío que las junta a todas: que sigamos escribiendo juntos todo lo que viene. ♥"
  };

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
      const f = el("i", "d19-flota", pick(lista));
      f.style.cssText = `left:${rnd(8, 92).toFixed(0)}%;bottom:${rnd(30, 50).toFixed(0)}vh;font-size:${rnd(20, 36).toFixed(0)}px;--dx:${rnd(-60, 60).toFixed(0)}px;animation-delay:${(i * .22).toFixed(2)}s`;
      ov.appendChild(f); setTimeout(() => f.remove(), 5200);
    }
  }
  const mezcla = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const SVG_CLIP = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="d19Cor" clipPathUnits="objectBoundingBox"><path d="M.5 .93 C.12 .64 0 .45 0 .28 C0 .12 .12 0 .27 0 C.37 0 .45 .05 .5 .14 C.55 .05 .63 0 .73 0 C.88 0 1 .12 1 .28 C1 .45 .88 .64 .5 .93Z"/></clipPath></defs></svg>';

  /* ---------- cierre del día: al visitar los 5 rincones aparece un mensaje especial (una sola vez) ---------- */
  const VISITAS = "valery-d19-visitas";
  function visita(clave, ov) {
    let v = []; try { v = JSON.parse(localStorage.getItem(VISITAS) || "[]"); } catch (_) {}
    if (v.includes(clave)) return; v.push(clave); try { localStorage.setItem(VISITAS, JSON.stringify(v)); } catch (_) {}
    if (v.filter(k => k !== "cierre").length >= 5 && !v.includes("cierre")) {
      v.push("cierre"); try { localStorage.setItem(VISITAS, JSON.stringify(v)); } catch (_) {}
      esperar(ov, () => {
        const c = el("div", "d19-cierre", '<div class="caja"><span>✨ Día 19 completo ✨</span><img class="foto" alt="" src="' + FOTOS[0] + '"><p></p><button type="button" class="d19-btn">Seguir mirando 💗</button></div>');
        c.querySelector("p").textContent = CIERRE_DIA; c.insertAdjacentHTML("afterbegin", SVG_CLIP); ov.appendChild(c); requestAnimationFrame(() => c.classList.add("on"));
        arpegio(); campanita(5);
        c.querySelector("button").onclick = () => { c.classList.remove("on"); setTimeout(() => c.remove(), 600); };
      }, 6500);
    }
  }

  /* =====================================================================
     PARTE 1 · 🌠 LLUVIA DE ESTRELLAS: pasa una estrella dorada; si la toca, vuela hasta una foto del corazón de estrellas, la enciende
     y se abre un deseo. Con seis estrellas, el corazón se completa.
     ===================================================================== */
  const quieto = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const T_NODOS = [-2.3, -1.6, -.85, .85, 1.6, 2.3]; /* puntos del corazón (t de la curva paramétrica), en el orden en que se encienden */
  const corazon = (t) => ({ x: 16 * Math.pow(Math.sin(t), 3), y: 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) });

  FX.estrellaD19 = function () {
    const ov = abrirCapa("d19 d19-cielo", "Lluvia de estrellas"); musica();
    const decir = narrador(ov);
    const fotos = mezcla(FOTOS);
    const nodos = fotos.map((f, i) => { const n = el("div", "d19-nodo", '<img alt="" src="' + f + '"><i></i>'); ov.appendChild(n); return n; });
    const pista = el("p", "d6-pista", ESTRELLA.pista);
    const cont = el("div", "d19-cont on", "");
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">🌠 Pedir otro deseo</button>');
    ov.append(pista, cont, btns);
    const N = T_NODOS.length;
    const estrellas = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random() * .8, r: rnd(.5, 1.7), f: rnd(0, TAU), v: rnd(.6, 2.2) }));
    let atrapadas = 0, est = null, deco = [], proxima = 1.8, proximaDeco = 1, abierta = false, fin = false, vivo = true, pos = [], vuelo = null, ult = 0, cielo = 0, escapadas = 0, W = 0, H = 0, tAct = 0;
    alCerrar(() => { vivo = false; });
    const actualiza = () => { cont.textContent = "🌠 " + atrapadas + " / " + N + " estrellas"; };
    actualiza();
    esperar(ov, () => { if (!atrapadas && !fin) decir(ESTRELLA.inicio); }, 1000);
    esperar(ov, () => { if (!atrapadas && !fin) decir(""); }, 7800);

    const nuevaEstrella = () => {
      const der = Math.random() < .5, dur = rnd(3.6, 4.4);
      est = { x: der ? -30 : W + 30, y: rnd(.07, .22) * H, vx: (der ? 1 : -1) * (W + 60) / dur, vy: rnd(.12, .2) * H / dur, h: [], t: 0, dur, caught: false };
    };

    const S = lienzo(ov, (cx, dt, t, S) => {
      W = S.W; H = S.H; tAct = t;
      const M = { x: W / 2, y: H * .42 }, sc = Math.min(W * .56, 300) / 32, tam = clamp(W * .13, 46, 66);
      pos = T_NODOS.map((tt) => { const p = corazon(tt); return { x: M.x + p.x * sc, y: M.y - (p.y + 2.5) * sc }; });
      /* cielo: estrellas que titilan, luna y colina */
      cx.save();
      estrellas.forEach(s => { const a = .35 + .65 * (.5 + .5 * Math.sin(t * s.v + s.f)); cx.globalAlpha = a * (quieto ? .7 : 1); cx.fillStyle = "#fff6e0"; cx.beginPath(); cx.arc(s.x * W, s.y * H, s.r, 0, TAU); cx.fill(); });
      cx.globalAlpha = 1;
      const lx = W * .83, ly = H * .21, lr = Math.min(W, H) * .055; cx.fillStyle = "rgba(255,245,215,.92)"; cx.shadowColor = "rgba(255,235,190,.8)"; cx.shadowBlur = 30; cx.beginPath(); cx.arc(lx, ly, lr, 0, TAU); cx.fill(); cx.shadowBlur = 0;
      cx.globalCompositeOperation = "destination-out"; cx.beginPath(); cx.arc(lx + lr * .5, ly - lr * .2, lr * .92, 0, TAU); cx.fill(); cx.globalCompositeOperation = "source-over";
      const g = cx.createLinearGradient(0, H * .82, 0, H); g.addColorStop(0, "#1a1030"); g.addColorStop(1, "#07040f"); cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, H);
      for (let x = 0; x <= W; x += 20) cx.lineTo(x, H * .9 - Math.sin(x * .011 + 1) * H * .03 - Math.sin(x * .027) * H * .012); cx.lineTo(W, H); cx.fill();
      cx.restore();
      /* líneas del corazón entre fotos encendidas */
      cx.save(); cx.lineCap = "round"; cx.lineJoin = "round";
      if (atrapadas > 1) { cx.beginPath(); for (let i = 0; i < Math.min(atrapadas, N); i++) i ? cx.lineTo(pos[i].x, pos[i].y) : cx.moveTo(pos[i].x, pos[i].y);
        cx.strokeStyle = "rgba(255,190,220,.35)"; cx.lineWidth = 6; cx.stroke(); cx.strokeStyle = "rgba(255,240,220,.9)"; cx.lineWidth = 1.6; cx.stroke(); }
      if (fin) { cx.beginPath(); for (let k = 0; k <= 80; k++) { const p = corazon(Math.PI + TAU * k / 80); const X = M.x + p.x * sc * 1.08, Y = M.y - (p.y + 2.5) * sc * 1.08; k ? cx.lineTo(X, Y) : cx.moveTo(X, Y); }
        cx.shadowColor = "#ff6fa8"; cx.shadowBlur = 18; cx.strokeStyle = `rgba(255,170,205,${.6 + .3 * Math.sin(t * 3)})`; cx.lineWidth = 2.4; cx.stroke(); }
      cx.restore();
      nodos.forEach((n, i) => { n.style.width = n.style.height = tam + "px"; n.style.transform = `translate(${(pos[i].x - tam / 2).toFixed(1)}px,${(pos[i].y - tam / 2).toFixed(1)}px)`; });
      /* estrellas fugaces decorativas (rápidas y tenues) */
      if (!quieto && t > proximaDeco) { proximaDeco = t + rnd(2.5, 5); const d = Math.random() < .5; deco.push({ x: d ? rnd(0, W * .5) : rnd(W * .5, W), y: rnd(0, H * .3), vx: (d ? 1 : -1) * rnd(500, 750), vy: rnd(180, 320), l: 0 }); }
      deco = deco.filter(d => { d.l += dt; d.x += d.vx * dt; d.y += d.vy * dt; const a = Math.max(0, 1 - d.l / .9) * .55; if (a <= 0) return false;
        const gr = cx.createLinearGradient(d.x, d.y, d.x - d.vx * .12, d.y - d.vy * .12); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, "rgba(255,255,255,0)");
        cx.strokeStyle = gr; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(d.x - d.vx * .12, d.y - d.vy * .12); cx.stroke(); return true; });
      /* la estrella dorada que se puede atrapar */
      if (!est && !vuelo && !abierta && !fin && atrapadas < N && t > proxima) nuevaEstrella();
      if (est && !est.caught) {
        est.t += dt; est.x += est.vx * dt; est.y += est.vy * dt + Math.sin(est.t * 2.4) * 18 * dt; est.h.push([est.x, est.y]); if (est.h.length > 30) est.h.shift();
        if (est.x < -60 || est.x > W + 60 || est.t > est.dur + 1) { est = null; proxima = t + 1.4; if (++escapadas === 1 && !atrapadas) { decir(ESTRELLA.escapo); esperar(ov, () => decir(""), 3600); } }
      }
      const dibujaEstrella = (e, x, y, brillo) => {
        cx.save(); cx.lineCap = "round";
        for (let i = 1; i < e.h.length; i++) { const a = i / e.h.length; cx.strokeStyle = `rgba(255,${190 + 50 * a},${150 + 70 * a},${a * .8 * brillo})`; cx.lineWidth = 1 + a * 7; cx.beginPath(); cx.moveTo(e.h[i - 1][0], e.h[i - 1][1]); cx.lineTo(e.h[i][0], e.h[i][1]); cx.stroke(); }
        cx.globalCompositeOperation = "lighter"; const r = 30 + 6 * Math.sin(t * 8), gr = cx.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(255,250,225,${brillo})`); gr.addColorStop(.35, `rgba(255,205,140,${.7 * brillo})`); gr.addColorStop(1, "rgba(255,140,190,0)"); cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill();
        cx.globalCompositeOperation = "source-over"; cx.strokeStyle = `rgba(255,235,200,${.5 * brillo})`; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(x, y, 40 + 5 * Math.sin(t * 5), 0, TAU); cx.stroke();
        cx.fillStyle = "#fff"; cx.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? 4 : 12, a = k * Math.PI / 4 - Math.PI / 2; cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } cx.fill(); cx.restore();
      };
      if (est && !est.caught) dibujaEstrella(est, est.x, est.y, 1);
      if (vuelo) { /* la estrella atrapada viaja hasta su foto */
        vuelo.p += dt / .95; const k = Math.min(1, vuelo.p), e = k * k * (3 - 2 * k), tx = pos[vuelo.i].x, ty = pos[vuelo.i].y;
        vuelo.x = vuelo.x0 + (tx - vuelo.x0) * e; vuelo.y = vuelo.y0 + (ty - vuelo.y0) * e - Math.sin(k * Math.PI) * 60; vuelo.h.push([vuelo.x, vuelo.y]); if (vuelo.h.length > 30) vuelo.h.shift();
        dibujaEstrella(vuelo, vuelo.x, vuelo.y, 1 - e * .4); if (Math.random() < .6) S.sys.rise(vuelo.x, vuelo.y, pick(["#ffd98a", "#ff8fc7", "#fff4dd"]));
        if (k >= 1) { const i = vuelo.i; vuelo = null; enciende(i); }
      }
      if (cielo > 0) { cielo -= dt; cx.fillStyle = `rgba(255,200,170,${Math.max(0, cielo) * .25})`; cx.fillRect(0, 0, W, H); }
      S.sys.draw(cx, dt);
    });

    /* tocar la estrella */
    ov.addEventListener("pointerdown", (e) => {
      if (abierta || fin || vuelo || !est || est.caught || e.target.closest("button,.d19-card")) return;
      const r = ov.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (Math.hypot(x - est.x, y - est.y) > 78) return;
      audio(); est.caught = true; pista.classList.add("off"); decir("");
      const i = atrapadas; vuelo = { i, x0: est.x, y0: est.y, x: est.x, y: est.y, p: 0, h: est.h.slice(), t: 0 }; est = null;
      chasquido(); whoosh(); campanita(i % 5 + 1); cielo = .6; S.sys.burst(x, y, 50, ["#ffd98a", "#ff8fc7", "#fff4dd"], 260, 40);
      try { navigator.vibrate && navigator.vibrate(40); } catch (_) {}
    });
    function enciende(i) {
      nodos[i].classList.add("on"); atrapadas = i + 1; actualiza(); arpegio(); campanita(4);
      S.sys.burst(pos[i].x, pos[i].y, 70, ["#ffd98a", "#ff8fc7", "#fff4dd", "#c3a6ff"], 280, 50);
      esperar(ov, () => abre(i), 650);
    }
    function abre(i) {
      abierta = true;
      const card = el("div", "d19-card", '<div class="pol"><div class="fotoc"><img alt="" src="' + fotos[i] + '"></div><b class="num"></b><p></p><div class="bt"><button type="button" class="d19-btn">Guardar este deseo 💗</button></div></div>');
      card.querySelector(".num").textContent = "✨ Deseo " + (i + 1) + " de " + N; card.querySelector("p").textContent = ESTRELLA.deseos[i].t;
      ov.appendChild(card); requestAnimationFrame(() => card.classList.add("on"));
      const cierra = () => { if (!card.isConnected) return; card.classList.remove("on"); setTimeout(() => card.remove(), 500); abierta = false; proxima = tAct + 1.2; chasquido(); if (atrapadas >= N) esperar(ov, final, 800); };
      card.querySelector("button").onclick = cierra; card.addEventListener("pointerdown", (e) => { if (e.target === card) cierra(); });
    }
    function final() {
      fin = true; ov.classList.add("fin"); decir(ESTRELLA.final); arpegio(); campanita(5); btns.classList.add("on");
      S.sys.burst(S.W / 2, S.H * .42, 140, ["#ff8fc7", "#ffd98a", "#fff4dd", "#c3a6ff"], 320, 60); flotan(ov, ["🌠", "💗", "✨", "⭐"], 14);
      try { navigator.vibrate && navigator.vibrate([60, 40, 120]); } catch (_) {}
      visita("estrella", ov);
    }
    btns.querySelector("button").addEventListener("click", () => { fin = false; atrapadas = 0; est = null; vuelo = null; escapadas = 0; proxima = tAct + 1.5; ov.classList.remove("fin"); btns.classList.remove("on"); decir(""); nodos.forEach(n => n.classList.remove("on")); actualiza(); chasquido(); });
  };

  /* =====================================================================
     PARTE 2 · 🏮 LINTERNA CON MENSAJE: ella escribe un deseo (si quiere), mantiene pulsada la linterna para encender su llama y la suelta
     al cielo. Luego suben las linternas de él, cada una con un deseo para ella, y se queda el cielo lleno de luces sobre el lago.
     ===================================================================== */
  const DESEOS = "valery-d19-deseos"; /* lo que ella escribe se queda solo en su celular */
  const LINT = {
    pista: "Mantén pulsada la linterna para encender su llama 🔥",
    escribe: "Escribe un deseo en tu linterna",
    nota: "(si quieres; se queda solo en tu celular)",
    ok: "Listo 🏮",
    secreto: "Prefiero guardarlo en secreto",
    con: (t) => "«" + t + "». Ya va rumbo a las estrellas, mi niña. Yo también deseo que se cumpla.",
    sin: "Tu deseo se queda en secreto, mi niña… esos son los mejores. Yo también deseo que se cumpla.",
    otras: "Mira, no vas sola: tus deseos se llevan compañía.",
    suyas: [
      "Esta linterna lleva mis ganas de abrazarte, de esos abrazos largos en los que el mundo se queda esperando afuera.",
      "Esta lleva el deseo de que duermas tranquila, con la certeza de que alguien piensa en ti al cerrar los ojos.",
      "Esta va por tus sueños, los grandes y los chiquitos: todos merecen una luz que los acompañe hasta cumplirse.",
      "Esta es para los días en que te sientas pequeñita: que te recuerde el lugar enorme que tienes en mi corazón.",
      "Y esta, la más grande, lleva tu nombre. Para que, aunque el cielo se llene de luces, tú seas siempre la que mis ojos encuentren primero."
    ],
    final: "Que tu deseo suba hasta donde llegan las estrellas, mi niña. Y si algún día se te olvida cómo pedir uno, ven aquí: yo ya sé cuál es el mío, y tiene tu nombre. ♥"
  };
  const farol = (cx, x, y, s, luz, txt, t, corazon) => {
    const w = s * .78, h = s * 1.05, fl = 1 + .06 * Math.sin(t * 9 + x) + .04 * Math.sin(t * 13);
    if (luz > .02) { cx.save(); cx.globalCompositeOperation = "lighter"; const r = s * (1.5 + luz * .9) * fl, g = cx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,190,110,${.55 * luz})`); g.addColorStop(.45, `rgba(255,130,90,${.22 * luz})`); g.addColorStop(1, "rgba(255,110,120,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill(); cx.restore(); }
    cx.save();
    const cuerpo = () => { cx.beginPath(); cx.moveTo(x - w * .36, y - h * .5); cx.lineTo(x + w * .36, y - h * .5);
      cx.bezierCurveTo(x + w * .62, y - h * .15, x + w * .5, y + h * .3, x + w * .25, y + h * .5); cx.lineTo(x - w * .25, y + h * .5);
      cx.bezierCurveTo(x - w * .5, y + h * .3, x - w * .62, y - h * .15, x - w * .36, y - h * .5); cx.closePath(); };
    cuerpo(); let g = cx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, "#6f4a4a"); g.addColorStop(1, "#8f6a58"); cx.fillStyle = g; cx.fill();
    if (luz > .02) { cx.globalAlpha = Math.min(1, luz); cuerpo(); g = cx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, "#ffae5c"); g.addColorStop(.55, "#ffe3a0"); g.addColorStop(1, "#ff8a45"); cx.fillStyle = g; cx.fill(); cx.globalAlpha = 1; }
    cx.save(); cuerpo(); cx.clip(); cx.strokeStyle = `rgba(140,60,30,${.25 + .15 * luz})`; cx.lineWidth = Math.max(1, s * .012);
    for (let k = -2; k <= 2; k++) { cx.beginPath(); cx.moveTo(x + k * w * .14, y - h * .5); cx.quadraticCurveTo(x + k * w * .27, y, x + k * w * .1, y + h * .5); cx.stroke(); }
    cx.restore();
    cx.fillStyle = "#4a2a2a"; cx.fillRect(x - w * .38, y - h * .53, w * .76, h * .06); cx.fillRect(x - w * .27, y + h * .49, w * .54, h * .05);
    if (corazon) { cx.fillStyle = `rgba(190,40,80,${.5 + .5 * luz})`; cx.font = `700 ${s * .42}px serif`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("♥", x, y - h * .02); }
    else if (txt) { cx.fillStyle = luz > .5 ? "rgba(140,50,20,.92)" : "rgba(220,190,170,.8)"; const fs = Math.max(9, s * .13); cx.font = `italic 700 ${fs}px "Cormorant Garamond",Georgia,serif`; cx.textAlign = "center"; cx.textBaseline = "middle";
      const pal = txt.split(" "), ls = []; let cur = ""; pal.forEach(p => { if (cx.measureText((cur + " " + p).trim()).width > w * .56 && cur) { ls.push(cur); cur = p; } else cur = (cur + " " + p).trim(); }); if (cur) ls.push(cur);
      ls.slice(0, 4).forEach((l, i, a) => cx.fillText(l, x, y - h * .02 + (i - (a.length - 1) / 2) * fs * 1.15)); }
    cx.restore();
    if (luz > .02) { cx.save(); cx.globalCompositeOperation = "lighter"; const fy = y + h * .5, fh = s * .2 * fl; const g2 = cx.createRadialGradient(x, fy - fh * .2, 0, x, fy - fh * .2, fh); g2.addColorStop(0, `rgba(255,250,220,${luz})`); g2.addColorStop(.5, `rgba(255,190,90,${.8 * luz})`); g2.addColorStop(1, "rgba(255,120,60,0)");
      cx.fillStyle = g2; cx.beginPath(); cx.ellipse(x, fy - fh * .2, fh * .45, fh, 0, 0, TAU); cx.fill(); cx.restore(); }
  };
  FX.linternaD19 = function () {
    const ov = abrirCapa("d19 d19-lago", "Linterna con mensaje"); musica();
    const decir = narrador(ov);
    const escribe = el("div", "d19-escribe", '<label></label><small></small><div class="fila"><input type="text" maxlength="38" autocomplete="off" aria-label="Tu deseo"><button type="button" class="d19-btn ok"></button></div><button type="button" class="sec"></button>');
    escribe.querySelector("label").textContent = LINT.escribe; escribe.querySelector("small").textContent = LINT.nota;
    escribe.querySelector(".ok").textContent = LINT.ok; escribe.querySelector(".sec").textContent = LINT.secreto;
    const pista = el("p", "d6-pista off", LINT.pista);
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">🏮 Soltar otra linterna</button>');
    ov.append(escribe, pista, btns);
    const entrada = escribe.querySelector("input");
    const luci = Array.from({ length: 30 }, () => ({ x: Math.random(), y: rnd(.6, .95), f: rnd(0, TAU), v: rnd(.4, 1.1), r: rnd(.05, .12) }));
    const est = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random() * .55, r: rnd(.5, 1.5), f: rnd(0, TAU), v: rnd(.6, 2) }));
    let fase = "escribe", texto = "", pulsa = false, prog = 0, vivo = true, salta = null, ciclo = 0, tAct = 0, W = 0, H = 0, mia = null, suyas = [], tick = 0;
    alCerrar(() => { vivo = false; if (salta) salta(); });
    const pausa = (ms) => new Promise((ok) => { salta = ok; esperar(ov, ok, ms); });
    const base = () => ({ x: W / 2, y: H * .47, s: Math.min(W * .34, 170) });

    function sigue(secreto) {
      if (fase !== "escribe") return; texto = secreto ? "" : entrada.value.trim().slice(0, 38);
      if (texto) { let l = []; try { l = JSON.parse(localStorage.getItem(DESEOS) || "[]"); } catch (_) {} l.push({ t: texto, d: Date.now() }); try { localStorage.setItem(DESEOS, JSON.stringify(l.slice(-30))); } catch (_) {} }
      fase = "enciende"; escribe.classList.add("off"); pista.classList.remove("off"); chasquido(); campanita(2); audio();
    }
    escribe.querySelector(".ok").onclick = () => sigue(false); escribe.querySelector(".sec").onclick = () => sigue(true);
    entrada.addEventListener("keydown", (e) => { if (e.key === "Enter") sigue(false); });

    const S = lienzo(ov, (cx, dt, t, S) => {
      W = S.W; H = S.H; tAct = t; const hor = H * .6;
      /* cielo */
      let g = cx.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, "#080620"); g.addColorStop(.6, "#1b1040"); g.addColorStop(1, "#4a2354"); cx.fillStyle = g; cx.fillRect(0, 0, W, hor);
      est.forEach(s => { cx.globalAlpha = (.3 + .7 * (.5 + .5 * Math.sin(t * s.v + s.f))) * (quieto ? .7 : 1); cx.fillStyle = "#fff6e0"; cx.beginPath(); cx.arc(s.x * W, s.y * H, s.r, 0, TAU); cx.fill(); }); cx.globalAlpha = 1;
      const mx = W * .78, my = H * .3, mr = Math.min(W, H) * .045; cx.save(); cx.fillStyle = "rgba(255,245,215,.9)"; cx.shadowColor = "rgba(255,235,190,.7)"; cx.shadowBlur = 26; cx.beginPath(); cx.arc(mx, my, mr, 0, TAU); cx.fill(); cx.restore();
      /* orilla lejana */
      cx.fillStyle = "#0d0820"; cx.beginPath(); cx.moveTo(0, hor); for (let x = 0; x <= W; x += 16) cx.lineTo(x, hor - 6 - Math.max(0, Math.sin(x * .02 + 2) * 12) - (Math.sin(x * .13) > .7 ? 14 : 0)); cx.lineTo(W, hor); cx.fill();
      /* lago */
      g = cx.createLinearGradient(0, hor, 0, H); g.addColorStop(0, "#2a1744"); g.addColorStop(1, "#0a0618"); cx.fillStyle = g; cx.fillRect(0, hor, W, H - hor);
      cx.save(); cx.globalCompositeOperation = "lighter"; const mg = cx.createLinearGradient(0, hor, 0, H); mg.addColorStop(0, "rgba(255,235,190,.3)"); mg.addColorStop(1, "rgba(255,235,190,0)");
      cx.fillStyle = mg; for (let k = 0; k < 9; k++) { const yy = hor + 6 + k * 18 + Math.sin(t * 1.3 + k) * 2; cx.fillRect(mx - 26 + Math.sin(t * 1.1 + k * 1.7) * 8 - k * 2, yy, 52 + k * 4, 3); } cx.restore();
      cx.strokeStyle = "rgba(200,170,255,.07)"; cx.lineWidth = 1; for (let k = 0; k < 12; k++) { const yy = hor + 10 + k * k * 1.7; cx.beginPath(); for (let x = 0; x <= W; x += 14) cx.lineTo(x, yy + Math.sin(x * .03 + t * 1.2 + k) * 1.5); cx.stroke(); }
      /* luciérnagas */
      cx.save(); cx.globalCompositeOperation = "lighter"; luci.forEach(l => { const a = .3 + .7 * Math.max(0, Math.sin(t * l.v + l.f)), x = (l.x + Math.sin(t * .2 + l.f) * .03) * W, y = (l.y + Math.cos(t * .25 + l.f) * .02) * H;
        const gr = cx.createRadialGradient(x, y, 0, x, y, 9); gr.addColorStop(0, `rgba(255,240,170,${a})`); gr.addColorStop(1, "rgba(255,240,170,0)"); cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, 9, 0, TAU); cx.fill(); }); cx.restore();
      /* las linternas: la de ella y las de él */
      const todas = []; if (mia) todas.push(mia); suyas.forEach(s => todas.push(s));
      const B = base();
      if (fase === "escribe" || fase === "enciende") {
        const y = B.y + Math.sin(t * 1.4) * 6;
        if (fase === "enciende") { prog = clamp(prog + (pulsa ? dt / 1.7 : -dt / 5), 0, 1);
          if (pulsa && t - tick > .22) { tick = t; tono(240 + prog * 420, 0, .16, "sine", .025); }
          if (prog >= 1) enciende(); }
        const luz = fase === "escribe" ? 0 : prog;
        farol(cx, B.x, y, B.s, luz, texto, t, false);
        if (fase === "enciende" && prog > 0) { cx.save(); cx.strokeStyle = "rgba(255,225,170,.85)"; cx.lineWidth = 4; cx.lineCap = "round"; cx.beginPath(); cx.arc(B.x, y, B.s * .85, -Math.PI / 2, -Math.PI / 2 + TAU * prog); cx.stroke(); cx.restore(); }
        else if (fase === "enciende") { cx.save(); cx.strokeStyle = `rgba(255,225,170,${.25 + .2 * Math.sin(t * 3)})`; cx.lineWidth = 2; cx.setLineDash([4, 8]); cx.beginPath(); cx.arc(B.x, y, B.s * .85, 0, TAU); cx.stroke(); cx.restore(); }
        reflejo(cx, B.x, y, B.s, luz, hor);
      }
      todas.forEach(l => {
        l.p = Math.min(1, l.p + dt / l.dur); const e = 1 - Math.pow(1 - l.p, 3);
        const x = l.x0 + (l.tx - l.x0) * e + Math.sin(t * .8 + l.f) * (6 + 6 * e), y = l.y0 + (l.ty - l.y0) * e + Math.sin(t * 1.1 + l.f) * 3 * e, s = l.s0 + (l.s1 - l.s0) * e;
        farol(cx, x, y, s, l.luz, l.txt, t, l.corazon); reflejo(cx, x, y, s, l.luz, hor);
        if (l.p < 1 && Math.random() < dt * 10) S.sys.rise(x + rnd(-s * .2, s * .2), y + s * .55, pick(["#ffb36b", "#ffd98a", "#ff8f5c"]));
      });
      S.sys.draw(cx, dt);
    });
    function reflejo(cx, x, y, s, luz, hor) {
      const ry = 2 * hor - y; if (ry < hor || luz < .02) return; const a = clamp((hor - y) / hor + .25, 0, 1) * luz;
      cx.save(); cx.globalCompositeOperation = "lighter"; cx.translate(x + Math.sin(tAct * 2 + x) * 2, ry); cx.scale(1, 2.2);
      const g = cx.createRadialGradient(0, 0, 0, 0, 0, s * .8); g.addColorStop(0, `rgba(255,200,120,${.3 * a})`); g.addColorStop(1, "rgba(255,150,100,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, s * .8, 0, TAU); cx.fill(); cx.restore();
    }
    ov.addEventListener("pointerdown", (e) => {
      if (fase === "enciende" && !e.target.closest("button,.d19-escribe")) {
        const r = ov.getBoundingClientRect(), B = base(), x = e.clientX - r.left, y = e.clientY - r.top;
        if (Math.hypot(x - B.x, y - B.y) < B.s * 1.1) { pulsa = true; pista.classList.add("off"); audio(); }
      } else if (salta && !e.target.closest("button")) { const s = salta; salta = null; s(); }
    });
    const suelta = () => { pulsa = false; }; ov.addEventListener("pointerup", suelta); ov.addEventListener("pointercancel", suelta);

    async function enciende() {
      if (fase !== "enciende") return; fase = "sube"; pulsa = false; const mi = ++ciclo, B = base();
      mia = { x0: B.x, y0: B.y, tx: W * .5, ty: H * .16, s0: B.s, s1: B.s * .6, p: 0, dur: 8, luz: 1, txt: texto, f: 0 };
      chasquido(); whoosh(); arpegio(); campanita(3); try { navigator.vibrate && navigator.vibrate([50, 30, 90]); } catch (_) {}
      S.sys.burst(B.x, B.y, 90, ["#ffd98a", "#ff9a5c", "#fff4dd"], 260, 50);
      await pausa(3200); if (!vivo || mi !== ciclo) return;
      const ack = texto ? LINT.con(texto) : LINT.sin; decir(ack); await pausa(Math.max(6000, ack.length * 75)); if (!vivo || mi !== ciclo) return;
      decir(LINT.otras); campanita(1); await pausa(4000); if (!vivo || mi !== ciclo) return;
      const dest = [[.22, .31], [.8, .27], [.33, .15], [.68, .14], [.5, .35]];
      for (let i = 0; i < LINT.suyas.length; i++) {
        const grande = i === LINT.suyas.length - 1, B2 = base();
        suyas.push({ x0: W * rnd(.3, .7), y0: H * .6, tx: W * dest[i][0], ty: H * dest[i][1], s0: B2.s * (grande ? 1.05 : .75), s1: B2.s * (grande ? .8 : .42), p: 0, dur: grande ? 10 : 9, luz: 1, txt: "", corazon: grande, f: i * 1.7 });
        whoosh(); campanita(i % 5 + 1); decir(LINT.suyas[i]); await pausa(Math.max(6500, LINT.suyas[i].length * 80)); if (!vivo || mi !== ciclo) return;
      }
      ov.classList.add("fin"); decir(LINT.final); arpegio(); campanita(5); btns.classList.add("on"); fase = "fin";
      S.sys.burst(W / 2, H * .3, 140, ["#ffd98a", "#ff9a5c", "#ff8fc7", "#fff4dd"], 300, 60); flotan(ov, ["🏮", "💗", "✨", "⭐"], 14);
      visita("linterna", ov);
    }
    btns.querySelector("button").addEventListener("click", () => {
      ciclo++; salta = null; mia = null; suyas = []; prog = 0; pulsa = false; fase = "escribe"; texto = ""; entrada.value = ""; ov.classList.remove("fin"); btns.classList.remove("on"); decir("");
      escribe.classList.remove("off"); pista.classList.add("off"); chasquido();
    });
  };

  /* =====================================================================
     PARTE 3 · 🌬️ DIENTE DE LEÓN: ella pasa el dedo (o toca «soplar») y las semillas se van volando. Seis semillas doradas llevan un deseo tuyo;
     donde caen, nacen flores. Al final solo queda un corazón en el centro.
     ===================================================================== */
  const DIENTE = {
    pista: "Pasa el dedo por el diente de león, despacito, como si soplaras 🌬️",
    soplar: "🌬️ Soplar",
    inicio: "Dicen que si soplas un diente de león pensando en alguien, el viento se lo cuenta. Prueba, mi niña: las semillas doradas llevan un deseo mío.",
    deseos: [
      "Dicen que el viento lleva los secretos. Yo ya le conté lo mucho que te quiero, y le pedí que no se lo guarde.",
      "Esta semilla lleva mi deseo de que siempre tengas con quién reírte hasta que te duela la barriga.",
      "Esta lleva un «gracias»: por tu paciencia, por tu risa y por quedarte conmigo hasta en los días más pesados.",
      "Esta quiere que tengas una casa llena de plantas, de luz y de risas… y si hay un huequito para mí, ya me estoy anotando.",
      "Esta va por los momentos pequeños: un mensaje a medianoche, un «llegué bien», un «¿ya comiste?». Ahí es donde más te quiero.",
      "Y esta es la más terca: se quiere quedar contigo. Aunque el viento la lleve lejos, siempre encuentra el camino de vuelta a tu lado."
    ],
    final: "Las semillas se fueron volando, mi niña, y donde cayeron nacieron flores. Así quiero que sea todo lo que te deseo: que viaje lejos y florezca. Y en el centro, mira, solo quedó un corazón. ♥"
  };
  FX.dienteD19 = function () {
    const ov = abrirCapa("d19 d19-prado", "Diente de león"); musica();
    const decir = narrador(ov);
    const pista = el("p", "d6-pista", DIENTE.pista);
    const cont = el("div", "d19-cont on", "");
    const btns = el("div", "d6-btns on", '<button type="button" class="d6-btn sop"></button><button type="button" class="d6-btn otra" style="display:none">🌼 Volver a soplar</button>');
    btns.querySelector(".sop").textContent = DIENTE.soplar;
    ov.append(pista, cont, btns);
    const NS = 44, ESP = [3, 11, 19, 27, 34, 40];
    const fib = (i) => { const y = 1 - 2 * (i + .5) / NS, r = Math.sqrt(1 - y * y), a = i * 2.39996; return { x: Math.cos(a) * r, y, z: Math.sin(a) * r }; };
    const nueva = () => Array.from({ length: NS }, (_, i) => Object.assign(fib(i), { vivo: true, esp: ESP.includes(i) ? ESP.indexOf(i) : -1 }));
    let semillas = nueva(), libres = [], flores = [], mar = [], recibidos = 0, cola = [], leyendo = false, fin = false, salta = null, vivo = true, W = 0, H = 0, tAct = 0, ptr = null, ultSoplo = 0, ultSnd = 0, ciclo = 0, corazon = 0;
    const hierba = Array.from({ length: 170 }, () => ({ x: Math.random(), d: Math.random(), h: rnd(.025, .06), f: rnd(0, TAU) }));
    const pausa = (ms) => new Promise((ok) => { salta = ok; esperar(ov, ok, ms); });
    alCerrar(() => { vivo = false; if (salta) salta(); });
    const actualiza = () => { cont.textContent = "🌼 " + recibidos + " / " + ESP.length + " deseos"; }; actualiza();
    esperar(ov, () => { if (!recibidos && !fin) decir(DIENTE.inicio); }, 900);
    esperar(ov, () => { if (!recibidos && !fin && !cola.length && !leyendo) decir(""); }, 9500);

    const cab = () => ({ x: W / 2, y: H * .4, r: Math.min(W * .22, H * .13, 120) });
    const punta = (s, C, t) => { const a = t * .18 + .6, X = s.x * Math.cos(a) + s.z * Math.sin(a), Z = -s.x * Math.sin(a) + s.z * Math.cos(a); return { x: C.x + X * C.r, y: C.y + s.y * C.r, z: Z, X, Y: s.y }; };

    function suelta(s, viento) {
      if (!s.vivo) return; s.vivo = false; const C = cab(), p = punta(s, C, tAct), esp = s.esp >= 0;
      libres.push({ x: p.x, y: p.y, vx: viento.x + rnd(-25, 25), vy: viento.y + rnd(-30, 5) - (esp ? 15 : 0), rot: rnd(-.3, .3), f: rnd(0, TAU), esp, vida: 0, max: esp ? 40 : rnd(7, 11), s: esp ? 1.25 : rnd(.8, 1.1), pos: s.esp });
      if (tAct - ultSnd > .12) { ultSnd = tAct; tono(500 + Math.random() * 500, 0, .1, "sine", .012); }
      if (esp) { recibidos++; actualiza(); cola.push(s.esp); campanita(s.esp % 5 + 1); try { navigator.vibrate && navigator.vibrate(25); } catch (_) {} procesa(); }
    }
    async function procesa() {
      if (leyendo) return; leyendo = true; const mi = ciclo;
      while (cola.length && vivo && mi === ciclo) { const k = cola.shift(); audio(); decir(DIENTE.deseos[k]); await pausa(Math.max(6500, DIENTE.deseos[k].length * 80)); }
      leyendo = false; if (!vivo || mi !== ciclo) return;
      if (recibidos >= ESP.length && !fin) final(); else if (!cola.length && !fin) decir("");
    }
    function final() {
      fin = true; ov.classList.add("fin"); const C = cab();
      semillas.forEach((s, i) => { if (s.vivo) setTimeout(() => { if (vivo) suelta(s, { x: rnd(60, 160), y: rnd(-70, -10) }); }, i * 45); });
      esperar(ov, () => { corazon = 1; decir(DIENTE.final); arpegio(); campanita(5); S.sys.burst(C.x, C.y, 90, ["#ff8fc7", "#ffd98a", "#fff4dd"], 260, 50); flotan(ov, ["🌼", "💗", "🦋", "✨"], 12);
        btns.querySelector(".sop").style.display = "none"; btns.querySelector(".otra").style.display = ""; visita("diente", ov); }, 2600);
      for (let i = 0; i < 10; i++) flores.push({ x: W * (.06 + i * .095) + rnd(-12, 12), y: H * .72 + 8 + Math.random() * (H - H * .72) * .2, h: rnd(24, 46), r: rnd(8, 12), c: pick(["#ffb3d1", "#ffd98a", "#fff", "#c3a6ff"]), p: -1 - i * .35, f: rnd(0, TAU) });
      for (let i = 0; i < 4; i++) mar.push({ x: rnd(.2, .8), y: rnd(.45, .7), f: rnd(0, TAU), c: pick(["#ffb3d1", "#ffd98a", "#c3a6ff", "#9fe0ff"]) });
    }
    function sopla(n, v) { const C = cab(); const vivas = semillas.filter(s => s.vivo); if (!vivas.length) return; audio();
      /* si quedan semillas doradas, tienen un poco más de suerte de salir */
      for (let i = 0; i < n && vivas.length; i++) { let k = Math.floor(Math.random() * vivas.length); const d = vivas.filter(s => s.esp >= 0); if (d.length && Math.random() < .3) k = vivas.indexOf(d[Math.floor(Math.random() * d.length)]); suelta(vivas[k], { x: v.x + rnd(-30, 30), y: v.y + rnd(-30, 20) }); vivas.splice(k, 1); } }

    const S = lienzo(ov, (cx, dt, t, S) => {
      W = S.W; H = S.H; tAct = t; const gy = H * .72, C = cab();
      /* atardecer */
      let g = cx.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, "#5b3a86"); g.addColorStop(.45, "#c4608f"); g.addColorStop(.8, "#ffb07a"); g.addColorStop(1, "#ffd9a0"); cx.fillStyle = g; cx.fillRect(0, 0, W, gy + 2);
      const sx = W * .76, sy = gy - H * .05; let sg = cx.createRadialGradient(sx, sy, 0, sx, sy, Math.min(W, H) * .5); sg.addColorStop(0, "rgba(255,240,200,.95)"); sg.addColorStop(.12, "rgba(255,210,150,.6)"); sg.addColorStop(1, "rgba(255,160,140,0)"); cx.fillStyle = sg; cx.fillRect(0, 0, W, gy);
      cx.fillStyle = "#fff3d0"; cx.beginPath(); cx.arc(sx, sy, Math.min(W, H) * .045, 0, TAU); cx.fill();
      cx.fillStyle = "rgba(255,230,230,.35)"; for (let k = 0; k < 4; k++) { const cxm = ((k * .31 + t * .004) % 1.3 - .15) * W, cym = H * (.12 + k * .06); cx.beginPath(); cx.ellipse(cxm, cym, W * .16, H * .018, 0, 0, TAU); cx.fill(); cx.beginPath(); cx.ellipse(cxm + W * .06, cym - H * .01, W * .09, H * .016, 0, 0, TAU); cx.fill(); }
      cx.fillStyle = "#8a4a7a"; cx.beginPath(); cx.moveTo(0, gy); for (let x = 0; x <= W; x += 20) cx.lineTo(x, gy - H * .06 - Math.sin(x * .008 + 1) * H * .03 - Math.sin(x * .02) * H * .01); cx.lineTo(W, gy); cx.fill();
      g = cx.createLinearGradient(0, gy - 10, 0, H); g.addColorStop(0, "#58803f"); g.addColorStop(1, "#1f3a28"); cx.fillStyle = g; cx.fillRect(0, gy - 6, W, H - gy + 6);
      /* hierba */
      cx.lineCap = "round"; hierba.forEach(h => { const x = h.x * W, y = gy + h.d * (H - gy), hh = h.h * H * (.6 + h.d * .8), sw = Math.sin(t * 1.3 + h.f + x * .01) * hh * .25; cx.strokeStyle = `rgba(${70 + h.d * 40},${130 + h.d * 50},${70 + h.d * 20},.85)`; cx.lineWidth = 1 + h.d * 1.5; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + sw * .4, y - hh * .6, x + sw, y - hh); cx.stroke(); });
      /* tallo y hojas */
      cx.strokeStyle = "#4f8a46"; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(C.x, C.y + C.r * .15); cx.bezierCurveTo(C.x - 14, C.y + (gy - C.y) * .4, C.x + 16, C.y + (gy - C.y) * .7, C.x + 4, gy + 14); cx.stroke();
      cx.fillStyle = "#5e9a4e"; [[-1, .78], [1, .88]].forEach(([d, f]) => { const y = C.y + (gy - C.y) * f; cx.beginPath(); cx.moveTo(C.x + 4, y); cx.quadraticCurveTo(C.x + d * 50, y - 36, C.x + d * 78, y - 8); cx.quadraticCurveTo(C.x + d * 40, y - 4, C.x + 4, y); cx.fill(); });
      /* flores que nacen donde cayeron las semillas */
      flores.forEach(f => { f.p = Math.min(1, f.p + dt / 2.4); const e = 1 - Math.pow(1 - Math.max(0, f.p), 3), h = f.h * e, x = f.x + Math.sin(t * 1.2 + f.f) * 2;
        cx.strokeStyle = "#4f8a46"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(f.x, f.y); cx.lineTo(x, f.y - h); cx.stroke();
        if (e > .5) { const r = f.r * (e - .5) * 2; cx.fillStyle = f.c; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + f.f; cx.beginPath(); cx.ellipse(x + Math.cos(a) * r * .8, f.y - h + Math.sin(a) * r * .8, r * .62, r * .36, a, 0, TAU); cx.fill(); } cx.fillStyle = "#ffe08a"; cx.beginPath(); cx.arc(x, f.y - h, r * .35, 0, TAU); cx.fill(); } });
      /* la cabeza del diente de león */
      const pts = semillas.filter(s => s.vivo).map(s => ({ s, p: punta(s, C, t) })).sort((a, b) => a.p.z - b.p.z);
      cx.fillStyle = "#8a7a52"; cx.beginPath(); cx.arc(C.x, C.y, C.r * .09, 0, TAU); cx.fill();
      pts.forEach(({ s, p }) => { const a = .5 + .5 * (p.z + 1) / 2, esp = s.esp >= 0, ux = p.X, uy = p.Y, l = Math.hypot(ux, uy) || 1, ru = C.r * (.17 + .05 * (p.z + 1) / 2);
        cx.strokeStyle = `rgba(255,250,240,${a * .75})`; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(C.x + ux * C.r * .1, C.y + uy * C.r * .1); cx.lineTo(p.x, p.y); cx.stroke();
        if (esp) { cx.save(); cx.globalCompositeOperation = "lighter"; const gg = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, ru * 2.2); gg.addColorStop(0, `rgba(255,220,130,${.7 + .25 * Math.sin(t * 4 + s.esp)})`); gg.addColorStop(1, "rgba(255,200,120,0)"); cx.fillStyle = gg; cx.beginPath(); cx.arc(p.x, p.y, ru * 2.2, 0, TAU); cx.fill(); cx.restore(); }
        cx.strokeStyle = esp ? `rgba(255,236,170,${a})` : `rgba(255,255,255,${a * .9})`; cx.lineWidth = 1;
        for (let k = 0; k < 11; k++) { const ang = Math.atan2(uy, ux) + (k - 5) * .27; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x + Math.cos(ang) * ru, p.y + Math.sin(ang) * ru); cx.stroke(); }
        cx.fillStyle = `rgba(255,255,255,${a * .5})`; cx.beginPath(); cx.arc(p.x, p.y, ru * .22, 0, TAU); cx.fill(); });
      if (corazon) { const k = Math.min(1, corazon = Math.min(1.6, corazon + dt * .8)); cx.save(); cx.translate(C.x, C.y); cx.scale(k * (1 + .06 * Math.sin(t * 5)), k * (1 + .06 * Math.sin(t * 5))); cx.shadowColor = "#ff6fa8"; cx.shadowBlur = 20; cx.fillStyle = "#ff6fa8"; cx.font = `700 ${C.r * .7}px serif`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("♥", 0, 0); cx.restore(); }
      /* semillas libres */
      libres = libres.filter(l => {
        l.vida += dt; l.vx += (rnd(-20, 20)) * dt + Math.sin(t * 1.5 + l.f) * 20 * dt; l.vx *= (1 - .35 * dt);
        if (l.esp) { if (l.vida < 2.5) l.vy += -10 * dt; else l.vy += 18 * dt; l.vy *= (1 - .5 * dt); } else { l.vy += -6 * dt; l.vy *= (1 - .2 * dt); }
        l.x += l.vx * dt; l.y += l.vy * dt; l.rot = Math.sin(t * 1.4 + l.f) * .35 + l.vx * .001;
        const aterriza = l.esp && l.y > gy + 12 + (l.pos * 9) && l.vida > 3;
        if (aterriza) { const fx = clamp(l.x, 30, W - 30), fy = gy + 8 + Math.random() * (H - gy) * .28; flores.push({ x: fx, y: fy, h: rnd(26, 52), r: rnd(9, 14), c: pick(["#ffb3d1", "#ffd98a", "#fff", "#c3a6ff"]), p: 0, f: rnd(0, TAU) }); S.sys.burst(fx, fy - 10, 24, ["#ffd98a", "#ff8fc7", "#fff4dd"], 120, 30); campanita(2); return false; }
        if (l.y < -60 || l.x > W + 80 || l.x < -80 || l.vida > l.max) return false;
        const a = l.esp ? 1 : clamp(1 - (l.vida - (l.max - 2)) / 2, 0, 1), sc = l.s * (C.r / 90);
        cx.save(); cx.translate(l.x, l.y); cx.rotate(l.rot); cx.globalAlpha = a;
        if (l.esp) { cx.globalCompositeOperation = "lighter"; const gg = cx.createRadialGradient(0, 0, 0, 0, 0, 34 * sc); gg.addColorStop(0, "rgba(255,225,140,.8)"); gg.addColorStop(1, "rgba(255,200,120,0)"); cx.fillStyle = gg; cx.beginPath(); cx.arc(0, 0, 34 * sc, 0, TAU); cx.fill(); cx.globalCompositeOperation = "source-over"; }
        cx.strokeStyle = l.esp ? "rgba(255,240,180,.95)" : "rgba(255,255,255,.9)"; cx.lineWidth = 1;
        for (let k = 0; k < 13; k++) { const a2 = Math.PI + (k / 12) * Math.PI; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(a2) * 15 * sc, Math.sin(a2) * 15 * sc); cx.stroke(); }
        cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, 17 * sc); cx.stroke(); cx.fillStyle = l.esp ? "#ffd98a" : "#7a6a4a"; cx.beginPath(); cx.ellipse(0, 19 * sc, 1.8 * sc, 3.4 * sc, 0, 0, TAU); cx.fill(); cx.restore();
        if (l.esp && Math.random() < dt * 14) S.sys.rise(l.x + rnd(-6, 6), l.y + rnd(0, 10), "#ffe39a");
        return true; });
      /* mariposas del final */
      mar.forEach(m => { const x = (m.x + Math.sin(t * .5 + m.f) * .12) * W, y = (m.y + Math.cos(t * .7 + m.f) * .06) * H, a = Math.abs(Math.sin(t * 9 + m.f)); cx.fillStyle = m.c; cx.beginPath(); cx.ellipse(x - 5 * a, y, 6 * a + .5, 8, -.4, 0, TAU); cx.fill(); cx.beginPath(); cx.ellipse(x + 5 * a, y, 6 * a + .5, 8, .4, 0, TAU); cx.fill(); });
      /* viento al arrastrar */
      if (ptr && !fin) { cx.strokeStyle = "rgba(255,255,255,.12)"; cx.lineWidth = 2; cx.beginPath(); cx.arc(ptr.x, ptr.y, 26 + 4 * Math.sin(t * 8), 0, TAU); cx.stroke(); }
      S.sys.draw(cx, dt);
    });

    /* pasar el dedo por la cabeza = soplar */
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; const r = ov.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top, vx: 0, vy: 0, d: 0 }; pista.classList.add("off"); audio(); if (salta && !leyendoNoSalta()) { } toca(); });
    const leyendoNoSalta = () => false;
    ov.addEventListener("pointermove", (e) => { if (!ptr) return; const r = ov.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; ptr.d += Math.hypot(ptr.vx, ptr.vy); ptr.x = x; ptr.y = y; if (ptr.d > 16) { ptr.d = 0; toca(); } });
    const fuera = () => { ptr = null; }; ov.addEventListener("pointerup", fuera); ov.addEventListener("pointercancel", fuera);
    function toca() {
      if (!ptr || fin) return; const C = cab(); if (Math.hypot(ptr.x - C.x, ptr.y - C.y) > C.r * 1.35) { if (salta && ptr.d === 0) { const s = salta; salta = null; s(); } return; }
      const m = Math.hypot(ptr.vx, ptr.vy) || 1, v = { x: (ptr.vx / m) * 90 + 40, y: (ptr.vy / m) * 70 - 45 };
      const vivas = semillas.filter(s => s.vivo).map(s => ({ s, p: punta(s, C, tAct) })).sort((a, b) => Math.hypot(a.p.x - ptr.x, a.p.y - ptr.y) - Math.hypot(b.p.x - ptr.x, b.p.y - ptr.y));
      vivas.slice(0, ptr.vx || ptr.vy ? 2 : 1).forEach(o => suelta(o.s, v));
    }
    btns.querySelector(".sop").addEventListener("click", () => { pista.classList.add("off"); sopla(7, { x: 120, y: -50 }); });
    btns.querySelector(".otra").addEventListener("click", () => {
      ciclo++; semillas = nueva(); libres = []; flores = []; mar = []; recibidos = 0; cola = []; leyendo = false; fin = false; corazon = 0; salta = null; ov.classList.remove("fin"); decir(""); actualiza(); pista.classList.remove("off");
      btns.querySelector(".sop").style.display = ""; btns.querySelector(".otra").style.display = "none"; chasquido();
    });
  };

  /* =====================================================================
     PARTE 4 · 📮 CÁPSULA DEL TIEMPO: ella escribe una carta para su yo del futuro, elige recuerdos de hoy, la carta de él entra también
     y sella la cápsula con un sello de lacre. Se entierra bajo un árbol y solo se abre en la fecha elegida. Todo queda en su celular.
     ===================================================================== */
  const CAPSULA = "valery-d19-capsula";
  const PRUEBA_ABRIR_YA = false; /* ponlo en true SOLO para probar cómo se ve la cápsula abierta (se puede abrir de inmediato) */
  const CARTA_FUTURO = {
    titulo: "Querida Valery del futuro:",
    texto: "Si estás leyendo esto, es que pasó el tiempo y la cápsula por fin se abrió. Ojalá la vida te haya tratado con la ternura que mereces.\n\n" +
      "No sé dónde estés ni qué estés haciendo, pero quiero que sepas algo: el día que escribí esto, te quería muchísimo, y no podía dejar de sonreír pensando en ti.\n\n" +
      "Ojalá hayas cumplido muchos de los deseos que pediste bajo las estrellas, y que los que aún no, estén en camino. Ojalá te hayas reído mucho, hayas descansado y, entre todo eso, me hayas tenido cerca.\n\n" +
      "Si te sientes cansada, vuelve a esta carta. Si dudas de ti, recuerda lo que yo veo cuando te miro. Y si alguna vez piensas que el tiempo se lleva las cosas bonitas, mira: aquí hay una que se quedó guardada, esperándote.",
    firma: "Con todo mi cariño, hoy y siempre,\nCristhian ♥"
  };
  const CAP = {
    pista: "Una cápsula del tiempo guarda lo de hoy para que lo encuentres mañana",
    titulo: "Una carta para tu yo del futuro",
    placeholder: "Querida yo del futuro…",
    ayuda: "💡 Dame una idea para empezar",
    plantilla: (f) => "Hoy es " + f + " y me siento…\n\nLo que más quiero lograr es…\n\nAlgo que no quiero olvidar de hoy es…\n\nMe gustaría decirte que…",
    cuando: "¿Cuándo quieres abrirla?",
    plazos: [{ m: 1, t: "En 1 mes" }, { m: 6, t: "En 6 meses" }, { m: 12, t: "En 1 año" }],
    sigue: "Guardar mi carta ✉️",
    recuerdos: "¿Qué recuerdos de hoy quieres guardar dentro?",
    items: [["📷", "una foto nuestra"], ["🎧", "la canción de hoy"], ["🌠", "una estrella fugaz"], ["🏮", "mi linterna"], ["🌼", "una semilla de diente de león"], ["💗", "un abrazo"]],
    mete: "Ponerlos dentro ✨",
    dentro: "Cristhian también dejó una carta dentro. Se abrirá junto con la tuya.",
    sello: "Mantén pulsado el sello para cerrar la cápsula",
    entierra: "Voy a enterrarla bajo el árbol, mi niña, donde nadie la mueva. Y yo la cuido desde acá.",
    listo: (f) => "Quedó guardada hasta el " + f + ". Mientras tanto, el árbol va a ir creciendo sobre ella. Y yo, a quererte un poquito más cada día. ♥",
    espera: [
      "Todavía no, mi niña. Lo que se guarda con cariño necesita tiempo para madurar.",
      "Ya empezó a brotar algo sobre la cápsula. Tú también sigues creciendo, y me encanta verte.",
      "Prometo no espiar. Bueno, una miradita al árbol, nada más.",
      "Cada día que pasa, la cápsula se vuelve más valiosa. Igual que tú para mí.",
      "Falta menos de lo que parece. El tiempo, cuando se pasa contigo, vuela."
    ],
    abre: "¡Llegó el día! Ven, vamos a desenterrarla juntos.",
    suya: "Leer la carta de Cristhian 💌",
    cierra: "Guardarlas en mi corazón 💗",
    nueva: "✍️ Escribir otra cápsula",
    abrir: "🕰️ Abrir la cápsula"
  };
  const cargaCap = () => { try { return JSON.parse(localStorage.getItem(CAPSULA) || "null"); } catch (_) { return null; } };
  const fechaLarga = (ms) => new Date(ms).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
  const rr = (cx, x, y, w, h, r) => { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); };
  const capsula = (cx, x, y, s, lid, glow, t) => {
    const w = s * .62, h = s * 1.5; cx.save(); cx.translate(x, y);
    if (glow > .02) { cx.globalCompositeOperation = "lighter"; const g = cx.createRadialGradient(0, 0, 0, 0, 0, s * 1.5); g.addColorStop(0, `rgba(255,200,120,${.45 * glow})`); g.addColorStop(1, "rgba(255,150,120,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, s * 1.5, 0, TAU); cx.fill(); cx.globalCompositeOperation = "source-over"; }
    if (lid > .05) { cx.save(); cx.globalCompositeOperation = "lighter"; const g = cx.createLinearGradient(0, -h * .3, 0, -h * 1.5); g.addColorStop(0, `rgba(255,225,150,${.55 * lid})`); g.addColorStop(1, "rgba(255,225,150,0)"); cx.fillStyle = g; cx.beginPath(); cx.moveTo(-w * .4, -h * .28); cx.lineTo(-w * 1.2, -h * 1.5); cx.lineTo(w * 1.2, -h * 1.5); cx.lineTo(w * .4, -h * .28); cx.fill(); cx.restore(); }
    let g = cx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, "#6b4a1e"); g.addColorStop(.3, "#f0cf80"); g.addColorStop(.6, "#b8832e"); g.addColorStop(1, "#6a4a1c");
    rr(cx, -w / 2, -h * .28, w, h * .78, w * .42); cx.fillStyle = g; cx.fill(); cx.strokeStyle = "rgba(60,30,5,.6)"; cx.lineWidth = 2; cx.stroke();
    cx.fillStyle = "rgba(70,35,5,.55)"; cx.fillRect(-w / 2, -h * .28, w, s * .08); for (let k = 0; k < 5; k++) { cx.fillStyle = "#f6dd98"; cx.beginPath(); cx.arc(-w / 2 + w * (k + .5) / 5, -h * .28 + s * .04, s * .017, 0, TAU); cx.fill(); }
    cx.fillStyle = "#0f2b3a"; cx.beginPath(); cx.arc(0, h * .02, w * .27, 0, TAU); cx.fill(); cx.strokeStyle = "#f0cf80"; cx.lineWidth = 3; cx.stroke();
    cx.fillStyle = `rgba(255,170,200,${.55 + .35 * Math.sin(t * 3)})`; cx.font = `700 ${w * .3}px serif`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("♥", 0, h * .02);
    cx.fillStyle = "rgba(120,30,50,.9)"; rr(cx, -w * .5, h * .27, w, s * .17, 3); cx.fill(); cx.fillStyle = "#ffe9c0"; cx.font = `700 ${s * .09}px "DM Sans",sans-serif`; cx.fillText("VALERY", 0, h * .27 + s * .085);
    cx.save(); cx.translate(-w / 2, -h * .28); cx.rotate(-lid * 1.25); cx.translate(0, -lid * s * .03);
    g = cx.createLinearGradient(0, -w * .7, w, 0); g.addColorStop(0, "#f6dd98"); g.addColorStop(.5, "#c18b34"); g.addColorStop(1, "#7a5420");
    cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(0, -w * .8, w / 2, -w * .8); cx.quadraticCurveTo(w, -w * .8, w, 0); cx.closePath(); cx.fillStyle = g; cx.fill(); cx.strokeStyle = "rgba(60,30,5,.6)"; cx.lineWidth = 2; cx.stroke(); cx.restore();
    cx.restore();
  };
  const brote = (cx, x, y, f, t) => {
    const hh = 14 + f * 120; cx.save(); cx.strokeStyle = "#5fa05a"; cx.lineWidth = 3 + f * 3; cx.lineCap = "round"; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + Math.sin(t) * 4, y - hh * .5, x + Math.sin(t * .8) * 3, y - hh); cx.stroke();
    const n = 2 + Math.floor(f * 8); for (let i = 0; i < n; i++) { const k = (i + 1) / (n + 1), ly = y - hh * k, d = i % 2 ? 1 : -1, ls = 10 + f * 16 * (1 - k * .4);
      cx.fillStyle = i % 3 ? "#6fb06a" : "#ffb3d1"; cx.beginPath(); cx.moveTo(x, ly); cx.quadraticCurveTo(x + d * ls * 1.1, ly - ls * .9, x + d * ls * 1.8, ly - ls * .2); cx.quadraticCurveTo(x + d * ls * .9, ly + ls * .2, x, ly); cx.fill(); }
    if (f > .85) { cx.fillStyle = "#ff8fb8"; cx.shadowColor = "#ff8fb8"; cx.shadowBlur = 14; cx.font = "700 22px serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("♥", x, y - hh - 12); }
    cx.restore();
  };

  FX.capsulaD19 = function () {
    const ov = abrirCapa("d19 d19-capsula", "Cápsula del tiempo"); musica();
    const decir = narrador(ov);
    const cont = el("div", "d19-cont", ""); const pista = el("p", "d6-pista", CAP.pista);
    const btns = el("div", "d6-btns", ""); const zona = el("div", "d19-zona", "");
    ov.append(pista, cont, zona, btns);
    const estr = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random() * .6, r: rnd(.5, 1.5), f: rnd(0, TAU), v: rnd(.6, 2) }));
    const luci = Array.from({ length: 22 }, () => ({ x: Math.random(), y: rnd(.55, .9), f: rnd(0, TAU), v: rnd(.4, 1.1) }));
    let fase = "inicio", W = 0, H = 0, tAct = 0, vivo = true, salta = null, ciclo = 0, tT = 0;
    let cap = { x: .5, y: .2, s: 1, lid: 0, glow: .3, hund: 0, ox: 0 }, voladores = [], crecer = 0;
    let datos = { carta: "", meses: 12, items: [] }, guardada = cargaCap();
    const pausa = (ms) => new Promise((ok) => { salta = ok; esperar(ov, ok, ms); });
    alCerrar(() => { vivo = false; if (salta) salta(); });
    const limpia = () => { zona.innerHTML = ""; zona.className = "d19-zona"; btns.classList.remove("on"); btns.innerHTML = ""; };
    const vuela = (emo, tam, dur, tras) => voladores.push({ e: emo, tam, t: -tras, dur, x0: 0, y0: 0, sx: .5, sy: .72 });

    const S = lienzo(ov, (cx, dt, t, S) => {
      W = S.W; H = S.H; tAct = t; tT += dt; const gy = H * .8, C = { x: W / 2 };
      let g = cx.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, "#050c1c"); g.addColorStop(.55, "#102a4a"); g.addColorStop(1, "#2f4a6e"); cx.fillStyle = g; cx.fillRect(0, 0, W, gy);
      estr.forEach(s => { cx.globalAlpha = (.3 + .7 * (.5 + .5 * Math.sin(t * s.v + s.f))) * (quieto ? .7 : 1); cx.fillStyle = "#fff6e0"; cx.beginPath(); cx.arc(s.x * W, s.y * H, s.r, 0, TAU); cx.fill(); }); cx.globalAlpha = 1;
      const lx = W * .15, ly = H * .13, lr = Math.min(W, H) * .045; cx.save(); cx.fillStyle = "rgba(255,245,215,.9)"; cx.shadowColor = "rgba(255,235,190,.8)"; cx.shadowBlur = 24; cx.beginPath(); cx.arc(lx, ly, lr, 0, TAU); cx.fill(); cx.restore();
      /* árbol grande de la derecha */
      const tx = W * .86; cx.fillStyle = "#07101a"; cx.beginPath(); cx.moveTo(tx - 16, gy); cx.lineTo(tx - 8, gy - H * .3); cx.lineTo(tx + 10, gy - H * .3); cx.lineTo(tx + 18, gy); cx.fill();
      [[0, -.36, .14], [-.1, -.3, .11], [.1, -.31, .11], [-.05, -.42, .1], [.06, -.41, .09]].forEach(([dx, dy, r]) => { cx.beginPath(); cx.arc(tx + dx * W, gy + dy * H, r * Math.min(W, H) * 1.2, 0, TAU); cx.fill(); });
      g = cx.createLinearGradient(0, gy - 6, 0, H); g.addColorStop(0, "#17341f"); g.addColorStop(1, "#08140d"); cx.fillStyle = g; cx.fillRect(0, gy - 4, W, H - gy + 4);
      cx.fillStyle = "#0a1d12"; cx.beginPath(); cx.moveTo(0, gy); for (let x = 0; x <= W; x += 18) cx.lineTo(x, gy - 6 - Math.sin(x * .05) * 4); cx.lineTo(W, gy); cx.fill();
      /* luciérnagas */
      cx.save(); cx.globalCompositeOperation = "lighter"; luci.forEach(l => { const a = .25 + .75 * Math.max(0, Math.sin(t * l.v + l.f)), x = (l.x + Math.sin(t * .2 + l.f) * .03) * W, y = (l.y + Math.cos(t * .25 + l.f) * .02) * H;
        const gr = cx.createRadialGradient(x, y, 0, x, y, 9); gr.addColorStop(0, `rgba(255,240,170,${a})`); gr.addColorStop(1, "rgba(255,240,170,0)"); cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, 9, 0, TAU); cx.fill(); }); cx.restore();
      /* montículo de tierra */
      const mx = C.x, my = gy + 10, mrx = W * .2; const montículo = () => { g = cx.createLinearGradient(0, my - 30, 0, my + 20); g.addColorStop(0, "#6b4a32"); g.addColorStop(1, "#3a2518"); cx.fillStyle = g; cx.beginPath(); cx.ellipse(mx, my, mrx, 26, 0, Math.PI, TAU); cx.fill(); cx.beginPath(); cx.ellipse(mx, my, mrx, 8, 0, 0, Math.PI); cx.fill(); };
      /* capsula: posición según fase */
      const s0 = Math.min(W * .24, H * .13, 110);
      let tx2 = C.x, ty2 = H * .2, ts = s0 * .8;
      if (fase === "sello" || fase === "lista") { ty2 = H * .3; ts = s0 * 1.05; }
      if (fase === "entierra" || fase === "enterrada" || fase === "abre" || fase === "abierta") { ty2 = gy - s0 * .05; ts = s0 * .9; }
      const kk = Math.min(1, dt * 3); cap.px = (cap.px == null ? tx2 : cap.px); cap.py = (cap.py == null ? ty2 : cap.py); cap.ps = (cap.ps == null ? ts : cap.ps);
      if (fase === "entierra") { cap.hund = Math.min(1, cap.hund + dt / 3.4); } else if (fase === "abre") { cap.hund = Math.max(0, cap.hund - dt / 3.2); } else if (fase === "enterrada") cap.hund = 1; else if (fase === "abierta") cap.hund = 0; else cap.hund = 0;
      cap.px += (tx2 - cap.px) * kk; cap.py += (ty2 - cap.py) * kk; cap.ps += (ts - cap.ps) * kk;
      const bob = (fase === "escribe" || fase === "recuerdos" || fase === "sello") ? Math.sin(t * 1.6) * 5 : 0;
      const enterrada = fase === "enterrada" || fase === "entierra" || (fase === "abre" && cap.hund > .02);
      const yCap = cap.py + bob + cap.hund * cap.ps * 1.35;
      /* la parte enterrada se oculta tras el montículo */
      capsula(cx, cap.px, yCap, cap.ps, cap.lid, cap.glow, t);
      if (enterrada || fase === "abierta") { montículo(); } else { montículo(); }
      if (enterrada || fase === "abierta" || fase === "abre") { const f = guardada ? clamp((Date.now() - guardada.creado) / Math.max(1, guardada.abre - guardada.creado), 0, 1) : 0; const ff = fase === "entierra" ? Math.max(0, cap.hund - .6) * .3 : (fase === "abierta" || fase === "abre" ? .9 : .12 + f * .88); if (cap.hund > .9 || fase === "abierta") { crecer += (ff - crecer) * Math.min(1, dt); brote(cx, mx + mrx * .55, my - 4, crecer, t); } }
      /* objetos que vuelan hacia la cápsula */
      voladores = voladores.filter(v => { v.t += dt; if (v.t < 0) return true; const k = Math.min(1, v.t / v.dur), e = k * k * (3 - 2 * k), x = v.sx * W + (cap.px - v.sx * W) * e, y = v.sy * H + (cap.py - cap.ps * .35 - v.sy * H) * e - Math.sin(k * Math.PI) * 80;
        cx.save(); cx.globalAlpha = k < .85 ? 1 : 1 - (k - .85) / .15; cx.font = `${v.tam * (1 - .5 * e)}px serif`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.shadowColor = "rgba(255,220,150,.9)"; cx.shadowBlur = 14; cx.fillText(v.e, x, y); cx.restore();
        if (Math.random() < .5) S.sys.rise(x, y, pick(["#ffd98a", "#ff8fc7", "#fff4dd"])); if (k >= 1) { cap.glow = 1; campanita(3); S.sys.burst(cap.px, cap.py - cap.ps * .3, 24, ["#ffd98a", "#fff4dd"], 160, 30); return false; } return true; });
      cap.glow += (((fase === "sello" || fase === "lista") ? .5 : fase === "abre" || fase === "abierta" ? .9 : .25) - cap.glow) * Math.min(1, dt * .8);
      S.sys.draw(cx, dt);
    });

    /* ---------- pasos ---------- */
    function pasoEscribe() {
      fase = "escribe"; limpia(); pista.classList.remove("off"); pista.textContent = CAP.pista; cont.classList.remove("on");
      const p = el("div", "papel", '<h3></h3><textarea maxlength="320" rows="5" aria-label="Tu carta"></textarea><div class="meta"><button type="button" class="idea"></button><span class="cuenta">0/320</span></div><div class="cuando"><b></b><div class="chips"></div></div><button type="button" class="d19-btn sig" disabled></button>');
      p.querySelector("h3").textContent = CAP.titulo; const ta = p.querySelector("textarea"); ta.placeholder = CAP.placeholder; ta.value = datos.carta;
      p.querySelector(".idea").textContent = CAP.ayuda; p.querySelector(".cuando b").textContent = CAP.cuando; p.querySelector(".sig").textContent = CAP.sigue;
      const ch = p.querySelector(".chips"); CAP.plazos.forEach(pl => { const b = el("button", "chip" + (pl.m === datos.meses ? " on" : ""), pl.t); b.type = "button"; b.onclick = () => { datos.meses = pl.m; ch.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === b)); chasquido(); }; ch.appendChild(b); });
      const sig = p.querySelector(".sig"), cuenta = p.querySelector(".cuenta"); const act = () => { cuenta.textContent = ta.value.length + "/320"; sig.disabled = ta.value.trim().length < 8; }; ta.addEventListener("input", act); act();
      p.querySelector(".idea").onclick = () => { if (!ta.value.trim()) { ta.value = CAP.plantilla(new Date().toLocaleDateString("es-PE", { day: "numeric", month: "long" })); act(); ta.focus(); } else { campanita(1); } };
      sig.onclick = () => { datos.carta = ta.value.trim(); audio(); chasquido(); campanita(2); pasoRecuerdos(); };
      zona.appendChild(p); zona.classList.add("on");
    }
    function pasoRecuerdos() {
      fase = "recuerdos"; limpia(); pista.classList.add("off");
      const p = el("div", "papel osc", '<h3></h3><div class="rec"></div><button type="button" class="d19-btn sig"></button>'); p.querySelector("h3").textContent = CAP.recuerdos; p.querySelector(".sig").textContent = CAP.mete;
      const box = p.querySelector(".rec"), sel = new Set(datos.items);
      CAP.items.forEach(([e, t], i) => { const b = el("button", "chip it" + (sel.has(i) ? " on" : ""), "<span>" + e + "</span> " + t); b.type = "button"; b.onclick = () => { sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle("on", sel.has(i)); chasquido(); }; box.appendChild(b); });
      p.querySelector(".sig").onclick = () => { datos.items = [...sel]; meter(); };
      zona.appendChild(p); zona.classList.add("on");
    }
    async function meter() {
      limpia(); const mi = ++ciclo; cap.lid = 0; audio(); whoosh();
      const abre = setInterval(() => { cap.lid = Math.min(1, cap.lid + .06); if (cap.lid >= 1) clearInterval(abre); }, 30);
      await pausa(900); if (!vivo || mi !== ciclo) return;
      vuela("✉️", 38, 1.3, 0); datos.items.forEach((i, k) => vuela(CAP.items[i][0], 34, 1.2, .9 + k * .8));
      let dels = []; try { dels = JSON.parse(localStorage.getItem(DESEOS) || "[]"); } catch (_) {}
      if (dels.length) vuela("🏮", 34, 1.2, .9 + datos.items.length * .8);
      const espera = 1.8 + (datos.items.length + (dels.length ? 1 : 0)) * .8;
      await pausa(espera * 1000 + 600); if (!vivo || mi !== ciclo) return;
      vuela("💌", 46, 1.5, 0); decir(CAP.dentro); campanita(4); arpegio();
      await pausa(Math.max(5500, CAP.dentro.length * 75)); if (!vivo || mi !== ciclo) return;
      decir(""); pasoSello();
    }
    function pasoSello() {
      fase = "sello"; limpia(); pista.classList.remove("off"); pista.textContent = CAP.sello;
      const s = el("button", "d19-sello", "<i>♥</i>"); s.type = "button"; s.setAttribute("aria-label", "Sello de la cápsula"); zona.appendChild(s); zona.classList.add("on", "centro");
      let p = 0, hold = false, raf = 0, ult = 0;
      const paso = (now) => { const dt = Math.min(.05, (now - ult) / 1000 || .016); ult = now; p = clamp(p + (hold ? dt / 1.4 : -dt / 2.5), 0, 1); s.style.setProperty("--p", (p * 360).toFixed(0) + "deg");
        if (hold && now % 220 < 20) tono(220 + p * 380, 0, .14, "sine", .025);
        if (p >= 1) { cancelAnimationFrame(raf); sella(); return; } if (vivo && fase === "sello") raf = requestAnimationFrame(paso); };
      const ini = (e) => { hold = true; ult = performance.now(); pista.classList.add("off"); audio(); cancelAnimationFrame(raf); raf = requestAnimationFrame(paso); e.preventDefault(); };
      s.addEventListener("pointerdown", ini); ["pointerup", "pointercancel", "pointerleave"].forEach(ev => s.addEventListener(ev, () => { hold = false; }));
    }
    async function sella() {
      fase = "lista"; limpia(); const mi = ++ciclo; cap.lid = 1; const cierra = setInterval(() => { cap.lid = Math.max(0, cap.lid - .05); if (cap.lid <= 0) clearInterval(cierra); }, 30);
      chasquido(); whoosh(); arpegio(); campanita(3); try { navigator.vibrate && navigator.vibrate([60, 40, 120]); } catch (_) {}
      S.sys.burst(cap.px, cap.py, 90, ["#ffd98a", "#ff8fc7", "#fff4dd"], 260, 50);
      const ahora = Date.now(), abre = ahora + datos.meses * 30.44 * 864e5; let dels = []; try { dels = JSON.parse(localStorage.getItem(DESEOS) || "[]"); } catch (_) {}
      guardada = { carta: datos.carta, items: datos.items, deseos: dels.map(d => d.t), creado: ahora, abre, meses: datos.meses }; try { localStorage.setItem(CAPSULA, JSON.stringify(guardada)); } catch (_) {}
      await pausa(2000); if (!vivo || mi !== ciclo) return;
      fase = "entierra"; decir(CAP.entierra); await pausa(Math.max(5500, CAP.entierra.length * 75)); if (!vivo || mi !== ciclo) return;
      const f = fechaLarga(abre); decir(CAP.listo(f)); fase = "enterrada"; campanita(5); arpegio(); S.sys.burst(cap.px, cap.py - 20, 90, ["#6fb06a", "#ffd98a", "#ff8fc7"], 200, 40); flotan(ov, ["🌱", "💗", "✨", "⭐"], 10);
      visita("capsula", ov); estadoEnterrada(true);
    }
    function estadoEnterrada(recien) {
      fase = "enterrada"; limpia(); zona.classList.remove("on"); pista.classList.add("off");
      const ahora = Date.now(), faltan = Math.ceil((guardada.abre - ahora) / 864e5), listo = faltan <= 0 || PRUEBA_ABRIR_YA;
      cont.classList.add("on"); cont.textContent = listo ? "🕰️ ¡Ya se puede abrir!" : "⏳ Se abre el " + fechaLarga(guardada.abre) + " · faltan " + faltan + (faltan === 1 ? " día" : " días");
      if (!recien) { const k = CAP.espera[Math.floor(Math.random() * CAP.espera.length)]; decir(listo ? CAP.abre : k); }
      btns.innerHTML = (listo ? '<button type="button" class="d6-btn ab">' + CAP.abrir + '</button>' : "") + '<button type="button" class="d6-btn nu">' + CAP.nueva + '</button>'; btns.classList.add("on");
      const ab = btns.querySelector(".ab"); if (ab) ab.onclick = desentierra;
      btns.querySelector(".nu").onclick = () => { if (!listo && !confirm("Ya tienes una cápsula enterrada. Si escribes otra, la anterior se reemplaza. ¿Quieres seguir?")) return; try { localStorage.removeItem(CAPSULA); } catch (_) {} guardada = null; datos = { carta: "", meses: 12, items: [] }; crecer = 0; cap.hund = 0; ciclo++; decir(""); cont.classList.remove("on"); pasoEscribe(); };
    }
    async function desentierra() {
      limpia(); const mi = ++ciclo; fase = "abre"; audio(); decir(CAP.abre); whoosh(); campanita(3); S.sys.burst(cap.px, cap.py + 20, 60, ["#6b4a32", "#8a6a4a", "#ffd98a"], 180, 40);
      await pausa(4200); if (!vivo || mi !== ciclo) return;
      fase = "abierta"; const ab = setInterval(() => { cap.lid = Math.min(1, cap.lid + .04); if (cap.lid >= 1) clearInterval(ab); }, 30); arpegio(); campanita(5);
      S.sys.burst(cap.px, cap.py - 40, 120, ["#ffd98a", "#ff8fc7", "#fff4dd", "#c3a6ff"], 300, 60); flotan(ov, ["💌", "💗", "✨", "🌠"], 12); decir("");
      await pausa(2600); if (!vivo || mi !== ciclo) return;
      cartaPapel(true);
    }
    function cartaPapel(suya) {
      const card = el("div", "d19-carta", '<div class="hoja"><h3></h3><div class="cuerpo"></div><div class="firma"></div><div class="extra"></div><div class="bt"><button type="button" class="d19-btn"></button></div></div>');
      const hoja = card.querySelector(".hoja"), cu = card.querySelector(".cuerpo");
      if (suya) { hoja.querySelector("h3").textContent = "Tu carta, de ti misma"; cu.textContent = guardada.carta;
        const ex = hoja.querySelector(".extra"); const its = (guardada.items || []).map(i => CAP.items[i][0] + " " + CAP.items[i][1]).join(" · "); let t = ""; if (its) t += "Guardaste: " + its; if (guardada.deseos && guardada.deseos.length) t += (t ? "\n" : "") + "Tus deseos de las linternas: «" + guardada.deseos.join("», «") + "»"; ex.textContent = t; hoja.querySelector("button").textContent = CAP.suya;
      } else { hoja.querySelector("h3").textContent = CARTA_FUTURO.titulo; cu.textContent = CARTA_FUTURO.texto; hoja.querySelector(".firma").textContent = CARTA_FUTURO.firma; hoja.querySelector("button").textContent = CAP.cierra; }
      ov.appendChild(card); requestAnimationFrame(() => card.classList.add("on")); chasquido();
      hoja.querySelector("button").onclick = () => { card.classList.remove("on"); setTimeout(() => card.remove(), 500); campanita(2); if (suya) esperar(ov, () => cartaPapel(false), 600); else { arpegio(); campanita(5); S.sys.burst(S.W / 2, S.H * .4, 100, ["#ff8fc7", "#ffd98a", "#fff4dd"], 280, 50); flotan(ov, ["💗", "💌", "✨"], 10); estadoAbierta(); } };
    }
    function estadoAbierta() { limpia(); cont.classList.add("on"); cont.textContent = "💌 Cápsula abierta"; btns.innerHTML = '<button type="button" class="d6-btn nu">' + CAP.nueva + '</button><button type="button" class="d6-btn le">📖 Leer otra vez</button>'; btns.classList.add("on");
      btns.querySelector(".le").onclick = () => cartaPapel(true); btns.querySelector(".nu").onclick = () => { try { localStorage.removeItem(CAPSULA); } catch (_) {} guardada = null; datos = { carta: "", meses: 12, items: [] }; crecer = 0; cap.hund = 0; ciclo++; decir(""); cont.classList.remove("on"); pasoEscribe(); }; }
    ov.addEventListener("pointerdown", (e) => { if (salta && !e.target.closest("button,textarea,.papel,.d19-carta")) { const s = salta; salta = null; s(); } });

    if (guardada) { if (!guardada.abre || !guardada.carta) { guardada = null; try { localStorage.removeItem(CAPSULA); } catch (_) {} pasoEscribe(); } else { cap.hund = 1; cap.glow = .3; crecer = .1; estadoEnterrada(false); } }
    else pasoEscribe();
  };

  /* =====================================================================
     PARTE 5 · ⏳ RELOJ DE ARENA «CUANDO…»: seis cartitas para momentos distintos. Ella toca una, el reloj se voltea y, mientras cae la arena,
     el mensaje se escribe solo; la arena termina de caer justo cuando termina de leerlo. Al leerlas todas, el reloj brilla.
     ===================================================================== */
  const CUANDO = {
    pista: "Toca un «cuando…» para voltear el reloj ⏳",
    inicio: "Hay días en que uno necesita una palabra justa. Elige la que hoy te haga falta, mi niña.",
    leidoFin: "Seis maneras de decirte lo mismo, mi niña: aquí estoy. Y cuando el reloj se quede sin arena, lo volteas y el tiempo vuelve a empezar… contigo. ♥",
    otra: "⏳ Volver a voltearlo",
    cartas: [
      { e: "😴", t: "Cuando estés cansada", m: "Detente un momento y respira hondo. No tienes que poder con todo hoy, mi niña: descansar también es avanzar. Y si quieres, imagina que te abrazo por la espalda, bien fuerte, hasta que el cansancio se canse primero." },
      { e: "🌱", t: "Cuando dudes de ti", m: "Mírate como te miro yo: la niña que subió a un escenario con nervios y lo dio todo, la que se esfuerza aunque nadie la vea, la que cuida a quienes quiere. Esa eres tú. La duda miente; yo no." },
      { e: "🌙", t: "Cuando me extrañes", m: "Mira el cielo: es el mismo que estoy mirando yo. Cierra los ojos un segundito, que ahí es donde más cerca estamos. Mientras tanto, esta arena sigue cayendo para acercarme a ti." },
      { e: "🌧️", t: "Cuando tengas un mal día", m: "Los malos días también pasan, como la arena de este reloj: grano a grano. Hoy tal vez te toque aguantar, pero mañana empieza otro con todas sus posibilidades. Y en cualquiera de los dos, yo estoy de tu lado." },
      { e: "🛏️", t: "Cuando no puedas dormir", m: "Cuenta conmigo en vez de ovejas: uno, dos, tres… y en cada número te mando un beso. Apaga las preocupaciones por esta noche; mañana las miramos juntos con calma. Que sueñes bonito, mi niña." },
      { e: "☀️", t: "Cuando quieras sonreír", m: "Piensa en nosotros dos riéndonos de alguna tontería, o en la bobocha de aquella tarde, o en un abrazo largo. Ahí hay una sonrisa guardada esperándote. Úsala cuanto quieras: de esas tengo muchas para ti." }
    ]
  };
  const reloj = (cx, x, y, w, h, rot, A, B, t, flujo, brillo) => {
    const hh = h / 2, pt = h * .06, gh = hh - pt, bw = w * .38, nk = w * .03;
    cx.save(); cx.translate(x, y); cx.rotate(rot);
    if (brillo > .02) { cx.save(); cx.globalCompositeOperation = "lighter"; const g = cx.createRadialGradient(0, 0, 0, 0, 0, h * .9); g.addColorStop(0, `rgba(255,170,200,${.4 * brillo})`); g.addColorStop(1, "rgba(255,150,170,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, h * .9, 0, TAU); cx.fill(); cx.restore(); }
    const bulbo = (s) => { cx.beginPath(); cx.moveTo(-bw * .85, -gh * s); cx.lineTo(bw * .85, -gh * s); cx.bezierCurveTo(bw * 1.08, -gh * .55 * s, bw * .45, -gh * .2 * s, nk, 0); cx.lineTo(-nk, 0); cx.bezierCurveTo(-bw * .45, -gh * .2 * s, -bw * 1.08, -gh * .55 * s, -bw * .85, -gh * s); cx.closePath(); };
    let g = cx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, "#6b4a1e"); g.addColorStop(.35, "#f0cf80"); g.addColorStop(.7, "#b8832e"); g.addColorStop(1, "#6a4a1c");
    [-1, 1].forEach(d => { cx.fillStyle = g; rr(cx, d * w * .47 - w * .018, -gh, w * .036, gh * 2, w * .018); cx.fill(); });
    [-1, 1].forEach(s => { bulbo(s); cx.fillStyle = "rgba(210,230,255,.1)"; cx.fill(); });
    const arena = cx.createLinearGradient(0, -gh, 0, gh); arena.addColorStop(0, "#ffe9a8"); arena.addColorStop(.5, "#f2c36b"); arena.addColorStop(1, "#d9983c");
    if (A > .005) { cx.save(); bulbo(1); cx.clip(); const yl = -A * gh * .86; cx.fillStyle = arena; cx.beginPath(); cx.moveTo(-bw * 1.2, yl + 3); cx.quadraticCurveTo(0, yl + (flujo ? 9 : 2), bw * 1.2, yl + 3); cx.lineTo(bw * 1.2, 2); cx.lineTo(-bw * 1.2, 2); cx.fill(); cx.restore(); }
    if (B > .005) { cx.save(); bulbo(-1); cx.clip(); const hp = B * gh * .78; cx.fillStyle = arena; cx.beginPath(); cx.moveTo(-bw * 1.3, gh); cx.lineTo(-bw * 1.3, gh - hp * .3); cx.quadraticCurveTo(-bw * .35, gh - hp * .42, 0, gh - hp); cx.quadraticCurveTo(bw * .35, gh - hp * .42, bw * 1.3, gh - hp * .3); cx.lineTo(bw * 1.3, gh); cx.fill(); cx.restore(); }
    if (flujo) { cx.strokeStyle = "#ffe08a"; cx.lineWidth = Math.max(1.4, w * .012); cx.beginPath(); cx.moveTo(0, -2); cx.lineTo(0, gh - B * gh * .78 + 2); cx.stroke();
      cx.fillStyle = "#fff3c0"; for (let k = 0; k < 14; k++) { const f = ((t * 1.7 + k / 14) % 1), yy = f * (gh - B * gh * .78), xx = Math.sin(k * 7.3 + t * 5) * w * .012; cx.globalAlpha = .9 - f * .5; cx.fillRect(xx - 1, yy, 2, 2.6); } cx.globalAlpha = 1; }
    [-1, 1].forEach(s => { bulbo(s); cx.strokeStyle = "rgba(235,245,255,.55)"; cx.lineWidth = 2; cx.stroke(); });
    cx.strokeStyle = "rgba(255,255,255,.5)"; cx.lineWidth = 3; cx.lineCap = "round"; [-1, 1].forEach(s => { cx.beginPath(); cx.moveTo(-bw * .72, -gh * .8 * s); cx.quadraticCurveTo(-bw * .95, -gh * .5 * s, -bw * .5, -gh * .25 * s); cx.stroke(); });
    [-1, 1].forEach(s => { g = cx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, "#6b4a1e"); g.addColorStop(.3, "#f6dd98"); g.addColorStop(.65, "#b8832e"); g.addColorStop(1, "#6a4a1c"); cx.fillStyle = g; rr(cx, -w * .54, s < 0 ? -hh : hh - pt * 1.2, w * 1.08, pt * 1.2, pt * .4); cx.fill(); cx.strokeStyle = "rgba(60,30,5,.55)"; cx.lineWidth = 1.5; cx.stroke(); });
    cx.restore();
  };
  FX.relojD19 = function () {
    const ov = abrirCapa("d19 d19-reloj", "Reloj de arena"); musica();
    const pista = el("p", "d6-pista", CUANDO.pista);
    const msg = el("div", "d19-msg", '<b></b><p></p>');
    const chips = el("div", "d19-cuandos", ""); const cont = el("div", "d19-cont on", "");
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn"></button>'); btns.querySelector("button").textContent = CUANDO.otra;
    ov.append(pista, cont, msg, chips, btns);
    const polvo = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.6, 2), f: rnd(0, TAU), v: rnd(.05, .15) }));
    const boke = Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(20, 60), f: rnd(0, TAU), c: pick(["255,170,120", "255,130,170", "255,210,140"]) }));
    let A = 0, B = 1, rot = 0, flip = -1, fase = "reposo", p = 0, dur = 8, idx = -1, leidas = new Set(), vivo = true, fin = false, brillo = 0, tAct = 0, W = 0, H = 0, ultTxt = -1, lleno = false, hiss = 0;
    const msgT = msg.querySelector("b"), msgP = msg.querySelector("p");
    alCerrar(() => { vivo = false; });
    const actualiza = () => { cont.textContent = "⏳ " + leidas.size + " / " + CUANDO.cartas.length + " cartitas"; }; actualiza();
    CUANDO.cartas.forEach((c, i) => { const b = el("button", "cuando", "<span>" + c.e + "</span> " + c.t.replace(/^Cuando /, "cuando ")); b.type = "button"; b.dataset.i = i; chips.appendChild(b); });
    esperar(ov, () => { if (idx < 0) { msgT.textContent = ""; msgP.textContent = CUANDO.inicio; msg.classList.add("on"); } }, 900);

    const S = lienzo(ov, (cx, dt, t, S) => {
      W = S.W; H = S.H; tAct = t;
      let g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1c0a1c"); g.addColorStop(.55, "#3a1424"); g.addColorStop(1, "#1a0a12"); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.save(); cx.globalCompositeOperation = "lighter"; boke.forEach(b => { const x = (b.x + Math.sin(t * .1 + b.f) * .02) * W, y = (b.y + Math.cos(t * .12 + b.f) * .02) * H, a = .05 + .03 * Math.sin(t * .6 + b.f); const gr = cx.createRadialGradient(x, y, 0, x, y, b.r); gr.addColorStop(0, `rgba(${b.c},${a})`); gr.addColorStop(1, `rgba(${b.c},0)`); cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, b.r, 0, TAU); cx.fill(); }); cx.restore();
      const wg = Math.min(W * .34, 150), hg = wg * 1.75, cxh = W / 2, cyh = 84 + hg / 2;
      const halo = cx.createRadialGradient(cxh, cyh, 0, cxh, cyh, hg * 1.1); halo.addColorStop(0, "rgba(255,190,120,.28)"); halo.addColorStop(1, "rgba(255,150,100,0)"); cx.fillStyle = halo; cx.fillRect(0, 0, W, cyh + hg);
      cx.fillStyle = "rgba(255,230,190,.8)"; polvo.forEach(d => { const yy = ((d.y - t * d.v * .1) % 1 + 1) % 1; cx.globalAlpha = .15 + .5 * Math.max(0, Math.sin(t * .8 + d.f)); cx.beginPath(); cx.arc((d.x + Math.sin(t * .2 + d.f) * .02) * W, yy * H, d.r, 0, TAU); cx.fill(); }); cx.globalAlpha = 1;
      msg.style.top = (cyh + hg / 2 + 18) + "px";
      /* el reloj se voltea y la arena cae mientras se escribe la carta */
      if (flip >= 0) { flip += dt / 1.0; const k = Math.min(1, flip), e = k * k * (3 - 2 * k); rot = Math.PI * e; if (k >= 1) { flip = -1; rot = 0; A = 1; B = 0; fase = "lee"; p = 0; ultTxt = -1; msg.classList.add("on"); msgT.textContent = CUANDO.cartas[idx].t + "…"; whoosh(); } }
      let flujo = false;
      if (fase === "lee") { p = Math.min(1, p + dt / dur); A = 1 - p; B = p; flujo = p < 1;
        const c = CUANDO.cartas[idx].m, n = Math.floor(c.length * Math.min(1, p / .94)); if (n !== ultTxt) { ultTxt = n; msgP.textContent = c.slice(0, n); }
        if (p >= 1) { fase = "reposo"; A = 0; B = 1; msgP.textContent = c; terminaLectura(); } }
      brillo += ((fin ? 1 : 0) - brillo) * Math.min(1, dt * 1.2);
      reloj(cx, cxh, cyh, wg, hg, rot, A, B, t, flujo, brillo);
      if (flujo && Math.random() < dt * 14) S.sys.rise(cxh + rnd(-6, 6), cyh + hg * .35, pick(["#ffe08a", "#ffd98a", "#fff3c0"]));
      S.sys.draw(cx, dt);
    });
    function elige(i) {
      if (fase !== "reposo" || flip >= 0) return; idx = i; fin = false; ov.classList.remove("fin"); btns.classList.remove("on"); pista.classList.add("off"); audio();
      const c = CUANDO.cartas[i]; dur = Math.max(8, c.m.length * .045 + 2.5); msg.classList.remove("on"); void msg.offsetWidth; msgT.textContent = ""; msgP.textContent = "";
      chips.querySelectorAll(".cuando").forEach(b => b.classList.toggle("sel", +b.dataset.i === i)); chasquido(); campanita(i % 5 + 1); flip = 0; fase = "voltea";
      ruido(1, dur, 3200, 2200, .012, "highpass");
    }
    function terminaLectura() {
      const b = chips.querySelector('[data-i="' + idx + '"]'); b.classList.add("leida"); b.classList.remove("sel"); leidas.add(idx); actualiza(); arpegio(); try { navigator.vibrate && navigator.vibrate(30); } catch (_) {}
      S.sys.burst(S.W / 2, 84 + Math.min(S.W * .34, 150) * .87, 50, ["#ffe08a", "#ff8fc7", "#fff4dd"], 200, 40);
      if (leidas.size >= CUANDO.cartas.length && !fin) esperar(ov, () => { if (!vivo) return; fin = true; ov.classList.add("fin"); msgT.textContent = "Y por último…"; msgP.textContent = CUANDO.leidoFin; campanita(5); arpegio(); flotan(ov, ["⏳", "💗", "✨", "⭐"], 14); S.sys.burst(S.W / 2, S.H * .3, 120, ["#ff8fc7", "#ffd98a", "#fff4dd"], 300, 60); btns.classList.add("on"); visita("reloj", ov); }, 5000);
    }
    chips.addEventListener("click", (e) => { const b = e.target.closest(".cuando"); if (b) elige(+b.dataset.i); });
    msg.addEventListener("pointerdown", () => { if (fase === "lee") p = Math.max(p, .94); });
    btns.querySelector("button").addEventListener("click", () => { leidas.clear(); chips.querySelectorAll(".cuando").forEach(b => b.classList.remove("leida", "sel")); actualiza(); fin = false; idx = -1; ov.classList.remove("fin"); btns.classList.remove("on"); msg.classList.remove("on"); pista.classList.remove("off"); chasquido(); });
  };

  /* =====================================================================
     PARTE 6 · 🧸 RAGATHA: la invitada del día. Maternal, cariñosa y un poquito torpe. Se activa con guestEffect "ragathaD19".
     Habla en voz alta (si no está en silencio), sabe cuántos rincones lleva ella y le cuenta la historia del «Planeta de Papel».
     ===================================================================== */
  const RAGATHA = {
    img: "media/personajes/cameos/ragatha.svg",
    pitch: 1.2, rate: 1.0,
    lineas: (n) => [
      "¡Hola, Valery! Soy Ragatha, y hoy me tocó acompañarte en la noche de los deseos. ¡Qué emoción!",
      n >= 5 ? "¡Ya recorriste todo! Atrapaste estrellas, soltaste linternas, soplaste el diente de león, enterraste una cápsula y volteaste el reloj. ¡Estoy muy orgullosa de ti!"
             : "Llevas " + n + " de 5 rincones de esta noche. Sin prisa, linda: cada uno guarda algo que Cristhian pensó con mucho cariño.",
      "¿Sabes cómo se llama la canción de hoy? «Planeta de Papel». Me encanta ese nombre: un mundo chiquito, hecho a mano, que solo existe entre dos personas.",
      "Un planeta de papel es frágil, sí. Por eso se cuida con ternura, todos los días. Y también por eso es tan especial: nadie más tiene uno igual al de ustedes.",
      "Él puso en este día lo mejor que sabe hacer: ideas con cariño. Y pidió tantos deseos que, si se cumplen todos, ¡no vas a tener tiempo ni de aburrirte!",
      "Y un secretito de mamá osita… digo, de muñeca de trapo: pide los deseos en voz baja, y regálate al menos uno a ti misma. Te lo mereces, mi niña.",
      "Feliz día 19, Valery. Que se cumplan todos los deseos, y que el planeta de papel de ustedes dure muchísimo. ¡Un abrazo enorme!"
    ]
  };
  FX.ragathaD19 = function () {
    const ov = abrirCapa("d19 d19-ragov", "Ragatha"); musica();
    const decir = narrador(ov);
    let v = []; try { v = JSON.parse(localStorage.getItem(VISITAS) || "[]"); } catch (_) {}
    const lineas = RAGATHA.lineas(v.filter(k => k !== "cierre").length);
    const av = el("div", "d19-rag", '<span class="aura"></span><img alt="Ragatha" src="' + RAGATHA.img + '"><b class="emo">🧸</b>');
    const img = av.querySelector("img"); img.onerror = () => { img.remove(); av.classList.add("emoji"); };
    const pista = el("p", "d6-pista", "Toca la pantalla para seguir ✨");
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">🧸 Escucharla de nuevo</button>');
    ov.append(av, pista, btns);
    /* fondo: cielo con estrellitas de papel que caen y un pequeño planeta de papel */
    const estrellas = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.5, 1.7), f: rnd(0, TAU) }));
    const papeles = Array.from({ length: 12 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: rnd(7, 15), v: rnd(.015, .04), f: rnd(0, TAU), c: pick(["#ffd98a", "#ff9fc4", "#ffe9c8", "#b9d4ff"]), i }));
    let fin = false, cora = 0;
    const estrellaPapel = (cx, x, y, s, rot, col) => {
      cx.save(); cx.translate(x, y); cx.rotate(rot);
      const pts = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? s * .45 : s, an = -Math.PI / 2 + k * Math.PI / 5; pts.push([Math.cos(an) * r, Math.sin(an) * r]); }
      cx.fillStyle = col; cx.beginPath(); pts.forEach((p, k) => k ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); cx.fill();
      cx.fillStyle = "rgba(255,255,255,.35)"; cx.beginPath(); cx.moveTo(0, 0); for (let k = 0; k < 6; k++) cx.lineTo(pts[k][0], pts[k][1]); cx.closePath(); cx.fill();
      cx.restore();
    };
    const planeta = (cx, x, y, r, t, k) => {
      const g = cx.createRadialGradient(x, y, 0, x, y, r * 3.2); g.addColorStop(0, "rgba(255,210,150," + (.22 + .12 * k) + ")"); g.addColorStop(1, "rgba(255,210,150,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r * 3.2, 0, TAU); cx.fill();
      cx.save(); cx.translate(x, y); cx.rotate(-.35 + Math.sin(t * .5) * .06);
      cx.strokeStyle = "rgba(255,240,215,.75)"; cx.lineWidth = Math.max(2, r * .09); cx.beginPath(); cx.ellipse(0, 0, r * 1.7, r * .42, 0, Math.PI, TAU); cx.stroke();
      cx.save(); cx.beginPath(); cx.arc(0, 0, r, 0, TAU); cx.clip();
      const b = cx.createLinearGradient(-r, -r, r, r); b.addColorStop(0, "#fff4de"); b.addColorStop(1, "#d6b78c"); cx.fillStyle = b; cx.fillRect(-r, -r, r * 2, r * 2);
      cx.fillStyle = "rgba(120,80,40,.16)"; [[-1, -.2, .1, .9, -.55, .6], [.3, -1, 1, -.1, .1, .45], [-.7, .8, .2, .2, .9, .9]].forEach(p => { cx.beginPath(); cx.moveTo(p[0] * r, p[1] * r); cx.lineTo(p[2] * r, p[3] * r); cx.lineTo(p[4] * r, p[5] * r); cx.closePath(); cx.fill(); });
      cx.strokeStyle = "rgba(110,70,30,.35)"; cx.lineWidth = 1.2; [[-1, -.2, .1, .9], [.3, -1, 1, -.1], [-.7, .8, .9, .9]].forEach(p => { cx.beginPath(); cx.moveTo(p[0] * r, p[1] * r); cx.lineTo(p[2] * r, p[3] * r); cx.stroke(); });
      cx.restore();
      cx.strokeStyle = "rgba(255,240,215,.9)"; cx.lineWidth = Math.max(2, r * .09); cx.beginPath(); cx.ellipse(0, 0, r * 1.7, r * .42, 0, 0, Math.PI); cx.stroke();
      if (k > .02) { cx.fillStyle = "rgba(255,92,140," + k + ")"; cx.font = (r * .9 * (.6 + .4 * k)) + "px serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("♥", 0, 0); }
      cx.restore();
    };
    const S = lienzo(ov, (cx, dt, t, S) => {
      const W = S.W, H = S.H;
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#241446"); g.addColorStop(.6, "#4a2552"); g.addColorStop(1, "#1a0f32"); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      estrellas.forEach(e => { cx.globalAlpha = .25 + .6 * Math.max(0, Math.sin(t * 1.2 + e.f)); cx.fillStyle = "#fff6e0"; cx.beginPath(); cx.arc(e.x * W, e.y * H, e.r, 0, TAU); cx.fill(); }); cx.globalAlpha = 1;
      papeles.forEach(p => { p.y += p.v * dt; if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); } estrellaPapel(cx, (p.x + Math.sin(t * .4 + p.f) * .03) * W, p.y * H, p.s, t * .6 + p.f, p.c); });
      cora += ((fin ? 1 : 0) - cora) * Math.min(1, dt * 1.5);
      planeta(cx, W * .18, Math.max(86, H * .2), Math.min(W * .075, 40), t, cora);
      S.sys.draw(cx, dt);
    });
    let vivo = true, ciclo = 0, salta = null;
    alCerrar(() => { vivo = false; if (salta) salta(); try { speechSynthesis.cancel(); } catch (_) {} });
    const pausa = (ms) => new Promise((ok) => { salta = ok; esperar(ov, ok, ms); });
    function habla(txt) {
      try {
        if (U.silencio() || !("speechSynthesis" in window)) return; speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt); u.lang = "es-PE"; u.pitch = RAGATHA.pitch; u.rate = RAGATHA.rate; speechSynthesis.speak(u);
      } catch (_) {}
    }
    async function cuenta() {
      const mi = ++ciclo; btns.classList.remove("on"); ov.classList.remove("fin"); fin = false; audio();
      if (musa) musa.volume = .2;
      for (let i = 0; i < lineas.length; i++) {
        av.classList.remove("habla"); void av.offsetWidth; av.classList.add("habla"); decir(lineas[i]); habla(lineas[i]); tono(560 + i * 45, 0, .12, "triangle", .03);
        await pausa(Math.max(5200, lineas[i].length * 80)); if (!vivo || mi !== ciclo) return;
      }
      av.classList.remove("habla"); fin = true; ov.classList.add("fin"); btns.classList.add("on"); if (musa) musa.volume = VOL;
      flotan(ov, ["🧸", "💗", "✨", "📄"], 10); campanita(5);
      S.sys.burst(S.W * .18, Math.max(86, S.H * .2), 40, ["#ffd98a", "#ff8fb8", "#fff4dd"], 180, 40);
    }
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; if (salta) { const s = salta; salta = null; s(); try { speechSynthesis.cancel(); } catch (_) {} } });
    btns.querySelector("button").addEventListener("click", () => { try { speechSynthesis.cancel(); } catch (_) {} cuenta(); });
    esperar(ov, cuenta, 700);
  };

})();
