/*
 * DÍA 20 · «La búsqueda escondida»   (se construye POR PARTES en este mismo archivo)
 * Canción del día: «Te elijo en la lluvia» (Hindakky) · media/musica/musica-dia-20.mp3  (constante MUSICA)
 * Tema: elegirte también en los días de lluvia, no solo cuando brilla el sol; los pequeños recuerdos escondidos en lo cotidiano.
 *
 *   PARTE 1  coreEffect  "habitacionD20"      → 🔎 la habitación a oscuras: con una linterna (el dedo) busca 8 recuerdos escondidos — HECHA
 *   PARTE 2  propEffects (✨) luciérnagas que escriben con luz  (luciernagasD20)  — HECHA
 *   PARTE 3  propEffects (🧩) rompecabezas de fotos             (rompecabezasD20) — HECHA
 *   PARTE 4  propEffects (🗝️) llave y cofre                      (cofreD20)        — pendiente
 *   PARTE 5  propEffects (🎭) teatrito de sombras                (sombrasD20)      — pendiente
 *   PARTE 6  Gangle 🎭 (guestEffect), pulido, cierre del día y revisión final      — pendiente
 *
 * Los textos están en las constantes de abajo. Reutiliza dia6.js: va DESPUÉS de dia19.js en index.html.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia20.js necesita dia6.js cargado antes"); return; }
  const { el, rnd, pick, clamp, TAU, tono, ruido, campanita, arpegio, whoosh, abrirCapa, lienzo, esperar, alCerrar, audio, narrador } = U;

  const MUSICA = "media/musica/musica-dia-20.mp3", VOL = .35;
  /* canción de cada rincón: por ahora todos usan la misma; cuando tengas otra, cámbiala aquí (por ejemplo "media/musica/musica-dia-20b.mp3") */
  const MUSICA_LUCI = MUSICA, MUSICA_PUZ = MUSICA;
  /* fotos: las del día 18 (ya están en tu proyecto) y las nuevas del día 20 (vienen en este zip) */
  const FOTOS = ["media/fotos/dia18-nosotros.jpg", "media/fotos/dia18-cita1.jpg", "media/fotos/dia18-cita2.jpg", "media/fotos/dia18-cita3.jpg", "media/fotos/dia18-cita4.jpg", "media/fotos/dia18-cita5.jpg",
    "media/fotos/dia20-noche.jpg", "media/fotos/dia20-parqueo.jpg", "media/fotos/dia20-clase.jpg", "media/fotos/dia20-abrazo.jpg"];
  const CIERRE_DIA = "Mi querida, bella y hermosa Valery, gracias por buscar cada cosita que guardé para ti. Ojalá sientas un poquito del cariño tan grande que te tengo. Te quiero muchísimo. ♥";

  /* ---------------- PARTE 1: textos (edítalos con confianza) ---------------- */
  const HAB = {
    pista: "Mueve la luz 🔦 por la habitación",
    inicio: (n) => "Está todo oscurito, mi niña. Toma la luz y busca los " + n + " recuerdos que guardé para ti con mucho cariño.",
    pistaLuz: "Mira bien por aquí… algo brilla un poquito ✨",
    secreto: "Encontraste la estrella, así que te cuento mi deseo: verte feliz, muy feliz, y poder estar ahí a tu lado para verlo. ⭐",
    final: (n) => "Encontraste los " + n + " recuerdos, mi bella niña. Cada uno lo guardo aquí en mi corazón, y quiero que sepas que todavía me falta vivir muchísimos más contigo. ♥",
    album: "📖 Ver todos los recuerdos",
    albumTit: "Lo que encontraste, mi niña",
    otra: "🔦 Buscar otra vez",
    /* x, y: posición en la habitación (0 a 1) · e: objeto · foto: índice en FOTOS · pos: parte de la foto que se ve · t: título · m: lo que le dices */
    objetos: [
      { id: "bobocha", e: "🧋", x: .2, y: .475, foto: 4, pos: "50% 40%", t: "Nuestra tarde de bobocha", m: "¿Te acuerdas de nuestra bobocha, mi niña? Era algo sencillito, pero yo estaba tan feliz de estar contigo que hasta ahora, cuando me acuerdo, se me escapa una sonrisa." },
      { id: "palmeras", e: "🌴", x: .12, y: .66, foto: 1, pos: "50% 40%", t: "Las palmeras del campus", m: "Cuando veo estas palmeras pienso en caminar a tu lado, y déjame decirte que contigo no me importa si el camino es largo, al contrario, ojalá dure un poquito más." },
      { id: "reja", e: "🌸", x: .385, y: .312, foto: 2, pos: "50% 35%", t: "Tú, junto a la reja", m: "Aquí estás de espalditas y aun así te reconocería entre todas las personas, mi bella niña, porque hasta tu forma de caminar me da tranquilidad." },
      { id: "noche", e: "🌙", x: .615, y: .312, foto: 6, pos: "50% 88%", t: "Una noche de camino", m: "Esa noche en el carro yo no quería que llegáramos todavía, quería quedarme un ratito más contigo, escuchando la radio y sabiendo que estabas ahí." },
      { id: "carro", e: "🚗", x: .77, y: .585, foto: 9, pos: "62% 55%", t: "Apretados en el carro", m: "Aquí estamos apretaditos, y la verdad yo no cambiaría nada, porque estando a tu lado me siento tan bien que se me olvida el cansancio." },
      { id: "parqueo", e: "🚕", x: .3, y: .84, foto: 7, pos: "32% 48%", t: "Tú, caminando adelante", m: "Tú ibas adelante y yo atrás mirándote con una sonrisa, pensando en lo bonito que es poder acompañarte, aunque sea en un estacionamiento." },
      { id: "plaza", e: "🛍️", x: .7, y: .87, foto: 5, pos: "50% 40%", t: "Una escalera en la Plaza", m: "Esa tarde se me pasó volando, mi niña, y así me pasa siempre contigo: cuando toca despedirnos ya te estoy extrañando." },
      { id: "clase", e: "📐", x: .9, y: .8, foto: 8, pos: "62% 40%", t: "Tú, brillando en clase", m: "Mírate, mi niña, explicando tus integrales. No sabes lo orgulloso que me siento de ti, de todo lo que te esfuerzas, y quiero estar a tu lado para verte lograrlo." }
    ]
  };

  /* ---------------- ayudas ---------------- */
  let musa = null;
  function musica(src) {
    try {
      src = src || MUSICA;
      if (!musa || musa._s !== src) { if (musa) musa.pause(); musa = new Audio(src); musa._s = src; musa.loop = true; }
      musa.volume = VOL; musa.muted = !!U.silencio(); musa.play().catch(() => {});
      const iv = setInterval(() => { if (musa) musa.muted = !!U.silencio(); }, 400);
      alCerrar(() => { clearInterval(iv); if (musa) musa.pause(); });
    } catch (_) {}
  }
  const chasquido = () => { ruido(0, .12, 2500, 900, .12, "highpass"); tono(900, 0, .14, "triangle", .05, 300); };
  function flotan(ov, lista, n) {
    for (let i = 0; i < n; i++) {
      const f = el("i", "d20-flota", pick(lista));
      f.style.cssText = `left:${rnd(8, 92).toFixed(0)}%;bottom:${rnd(30, 50).toFixed(0)}vh;font-size:${rnd(20, 36).toFixed(0)}px;--dx:${rnd(-60, 60).toFixed(0)}px;animation-delay:${(i * .22).toFixed(2)}s`;
      ov.appendChild(f); setTimeout(() => f.remove(), 5200);
    }
  }
  const SVG_CLIP = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="d20Cor" clipPathUnits="objectBoundingBox"><path d="M.5 .93 C.12 .64 0 .45 0 .28 C0 .12 .12 0 .27 0 C.37 0 .45 .05 .5 .14 C.55 .05 .63 0 .73 0 C.88 0 1 .12 1 .28 C1 .45 .88 .64 .5 .93Z"/></clipPath></defs></svg>';
  const quieto = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const rr = (cx, x, y, w, h, r) => { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); };

  /* ---------- cierre del día: al visitar los 5 rincones aparece un mensaje especial (una sola vez) ---------- */
  const VISITAS = "valery-d20-visitas", TOTAL_RINCONES = 5;
  function cierraDia(ov, ms) {
      esperar(ov, () => {
        const c = el("div", "d20-cierre", '<div class="caja"><span>✨ Día 20 completo ✨</span><img class="foto" alt="" src="' + FOTOS[0] + '"><p></p><button type="button" class="d20-btn">Seguir mirando 💗</button></div>');
        c.querySelector("p").textContent = CIERRE_DIA; c.insertAdjacentHTML("afterbegin", SVG_CLIP); ov.appendChild(c); requestAnimationFrame(() => c.classList.add("on"));
        arpegio(); campanita(5);
        c.querySelector("button").onclick = () => { c.classList.remove("on"); setTimeout(() => c.remove(), 600); };
      }, ms);
  }
  function visita(clave, ov) {
    let v = []; try { v = JSON.parse(localStorage.getItem(VISITAS) || "[]"); } catch (_) {}
    if (v.includes(clave)) return; v.push(clave); try { localStorage.setItem(VISITAS, JSON.stringify(v)); } catch (_) {}
    if (v.filter(k => k !== "cierre").length >= TOTAL_RINCONES && !v.includes("cierre")) {
      v.push("cierre"); try { localStorage.setItem(VISITAS, JSON.stringify(v)); } catch (_) {}
      cierraDia(ov, 6500);
    }
  }

  /* =====================================================================
     PARTE 1 · 🔎 LA HABITACIÓN A OSCURAS: una linterna (el dedo) ilumina un cuarto lleno de cosas. Ocho de ellas esconden un recuerdo:
     quédate sobre una con la luz y se abre. Al encontrar las ocho se enciende la lámpara. Una estrella fugaz por la ventana guarda un secreto.
     ===================================================================== */
  const HALLADOS = "valery-d20-hallados", SECRETO = "valery-d20-secreto";
  FX.habitacionD20 = function () {
    const ov = abrirCapa("d20 d20-hab", "La habitación a oscuras"); musica();
    const decir = narrador(ov);
    const OB = HAB.objetos, N = OB.length;
    let guardados = []; try { guardados = JSON.parse(localStorage.getItem(HALLADOS) || "[]"); } catch (_) {}
    const hallado = new Set(guardados.filter(id => OB.some(o => o.id === id)));
    let secreto = false; try { secreto = localStorage.getItem(SECRETO) === "1"; } catch (_) {}
    const pista = el("p", "d6-pista", HAB.pista);
    const cont = el("div", "d20-cont on", "");
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn otra"></button><button type="button" class="d6-btn alb"></button>'); btns.querySelector(".otra").textContent = HAB.otra; btns.querySelector(".alb").textContent = HAB.album;
    ov.append(pista, cont, btns);
    const dwell = {}; OB.forEach(o => dwell[o.id] = 0);
    const polvo = Array.from({ length: 50 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.6, 1.8), f: rnd(0, TAU), v: rnd(.02, .06) }));
    const estrellas = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.5, 1.4), f: rnd(0, TAU) }));
    let W = 0, H = 0, tAct = 0, luz = 0, fin = false, abierta = false, vivo = true, manual = false, lx = 0, ly = 0, px = -1, py = -1, tocando = false, ultHallazgo = 0, pistaOn = false, est = null, proxEst = 6, flash = 0;
    alCerrar(() => { vivo = false; });
    const actualiza = () => { cont.textContent = "🔦 " + hallado.size + " / " + N + " recuerdos" + (secreto ? " · ⭐" : ""); }; actualiza();
    const guarda = () => { try { localStorage.setItem(HALLADOS, JSON.stringify([...hallado])); } catch (_) {} };
    if (hallado.size >= N) { fin = true; luz = 1; }
    esperar(ov, () => { if (!hallado.size && !fin) decir(HAB.inicio(N)); }, 1000);
    esperar(ov, () => { if (!hallado.size && !fin) decir(""); }, 8200);
    if (fin) { esperar(ov, () => { ov.classList.add("fin"); decir(HAB.final(N)); btns.classList.add("on"); }, 700); }

    /* ---- dibujo de la habitación (en coordenadas de pantalla) ---- */
    const ventana = (W, H) => { const w = Math.min(W * .42, 200); return { x: W / 2 - w / 2, y: 96, w, h: Math.max(110, H * .2) }; };
    const cuarto = (cx, t) => {
      let g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2b2147"); g.addColorStop(.74, "#3a2a55"); g.addColorStop(.74, "#4a3226"); g.addColorStop(1, "#2a1b18");
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      /* zócalo y listones del piso */
      cx.fillStyle = "rgba(255,230,200,.1)"; cx.fillRect(0, H * .74 - 5, W, 5);
      cx.strokeStyle = "rgba(0,0,0,.18)"; cx.lineWidth = 1; for (let i = 1; i < 7; i++) { const yy = H * .74 + (H * .26) * (i / 7) ** 1.3; cx.beginPath(); cx.moveTo(0, yy); cx.lineTo(W, yy); cx.stroke(); }
      /* alfombra */
      cx.fillStyle = "#8a3f66"; cx.beginPath(); cx.ellipse(W * .5, H * .865, W * .4, H * .06, 0, 0, TAU); cx.fill();
      cx.strokeStyle = "#e9b27a"; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(W * .5, H * .865, W * .36, H * .047, 0, 0, TAU); cx.stroke();
      /* repisa con libros (izquierda) */
      cx.fillStyle = "#6a4630"; cx.fillRect(W * .04, H * .5, W * .34, 6);
      const lib = ["#b84a62", "#4a7ab8", "#d9a441", "#6a9a62", "#8a62b8", "#c8785a", "#4aa0a8"]; let bx = W * .045;
      for (let i = 0; i < 9 && bx < W * .17; i++) { const bw = 9 + (i * 5) % 7, bh = 26 + (i * 11) % 18; cx.fillStyle = lib[i % lib.length]; cx.fillRect(bx, H * .5 - bh, bw, bh); bx += bw + 1.5; }
      /* macetero (izquierda abajo) */
      cx.fillStyle = "#b86a4a"; cx.beginPath(); cx.moveTo(W * .07, H * .69); cx.lineTo(W * .17, H * .69); cx.lineTo(W * .155, H * .745); cx.lineTo(W * .085, H * .745); cx.fill();
      cx.fillStyle = "#4f8a52"; for (let i = 0; i < 5; i++) { cx.beginPath(); cx.ellipse(W * (.095 + i * .018), H * (.655 + (i % 2) * .015), 8, 22, (i - 2) * .35, 0, TAU); cx.fill(); }
      /* mesita con lámpara (derecha) */
      cx.fillStyle = "#6a4630"; cx.fillRect(W * .62, H * .6, W * .31, 7); cx.fillRect(W * .64, H * .6, 6, H * .14); cx.fillRect(W * .9, H * .6, 6, H * .14);
      cx.fillStyle = "#d8c3a0"; cx.fillRect(W * .86, H * .565, 5, H * .035);
      cx.fillStyle = luz > .3 ? "#ffe6a8" : "#9a8a6a"; cx.beginPath(); cx.moveTo(W * .835, H * .565); cx.lineTo(W * .895, H * .565); cx.lineTo(W * .88, H * .515); cx.lineTo(W * .85, H * .515); cx.fill();
      /* cortinas */
      const v = ventana(W, H);
      cx.fillStyle = "#8a4a6a"; [[v.x - 22, 22], [v.x + v.w, 22]].forEach(c => { cx.fillRect(c[0], v.y - 10, c[1], v.h + 40); cx.fillStyle = "rgba(255,255,255,.08)"; cx.fillRect(c[0] + 6, v.y - 10, 3, v.h + 40); cx.fillStyle = "#8a4a6a"; });
      cx.fillStyle = "#6a4630"; cx.fillRect(v.x - 30, v.y - 16, v.w + 60, 6);
      /* marco y repisa de la ventana */
      cx.fillStyle = "#e9d7b8"; cx.fillRect(v.x - 8, v.y + v.h, v.w + 16, 7);
    };
    const lluvia = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.7, 1.5), l: rnd(9, 17) })), gotas = Array.from({ length: 9 }, () => ({ x: rnd(.08, .92), y: Math.random(), v: rnd(.012, .035), r: rnd(1.6, 3.2) }));
    const ventanaLuz = (cx, t) => {
      const v = ventana(W, H);
      cx.save(); cx.beginPath(); cx.rect(v.x, v.y, v.w, v.h); cx.clip();
      const g = cx.createLinearGradient(0, v.y, 0, v.y + v.h); g.addColorStop(0, "#0e0b2c"); g.addColorStop(1, "#4a3a8a"); cx.fillStyle = g; cx.fillRect(v.x, v.y, v.w, v.h);
      estrellas.forEach(e => { cx.globalAlpha = .3 + .6 * Math.max(0, Math.sin(t * 1.3 + e.f)); cx.fillStyle = "#fff6e0"; cx.beginPath(); cx.arc(v.x + e.x * v.w, v.y + e.y * v.h, e.r, 0, TAU); cx.fill(); }); cx.globalAlpha = 1;
      cx.fillStyle = "#fff4d8"; cx.beginPath(); cx.arc(v.x + v.w * .22, v.y + v.h * .28, 11, 0, TAU); cx.fill(); cx.fillStyle = "#2a2470"; cx.beginPath(); cx.arc(v.x + v.w * .22 + 5, v.y + v.h * .28 - 2, 10, 0, TAU); cx.fill();
      cx.strokeStyle = "rgba(190,210,255,.35)"; cx.lineWidth = 1.2; lluvia.forEach(d => { const yy = ((d.y + t * d.v * .9) % 1) * (v.h + 20) - 10, xx = v.x + d.x * v.w; cx.beginPath(); cx.moveTo(xx, v.y + yy); cx.lineTo(xx - 2.5, v.y + yy + d.l); cx.stroke(); });
      cx.fillStyle = "rgba(210,225,255,.55)"; gotas.forEach(d => { const yy = ((d.y + t * d.v) % 1) * v.h; cx.beginPath(); cx.ellipse(v.x + d.x * v.w, v.y + yy, d.r * .8, d.r * 1.3, 0, 0, TAU); cx.fill(); });
      if (est) {
        const k = est.t / est.dur, x = v.x + v.w * (1.05 - k * 1.1), y = v.y + v.h * (.05 + k * .8); est.x = x; est.y = y;
        const gr = cx.createLinearGradient(x, y, x + 46, y - 24); gr.addColorStop(0, "rgba(255,240,190,.95)"); gr.addColorStop(1, "rgba(255,240,190,0)");
        cx.strokeStyle = gr; cx.lineWidth = 3; cx.lineCap = "round"; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 46, y - 24); cx.stroke();
        cx.fillStyle = "#fff9e0"; cx.beginPath(); cx.arc(x, y, 3.6, 0, TAU); cx.fill();
      }
      cx.restore();
      cx.strokeStyle = "#e9d7b8"; cx.lineWidth = 4; cx.strokeRect(v.x, v.y, v.w, v.h); cx.beginPath(); cx.moveTo(v.x + v.w / 2, v.y); cx.lineTo(v.x + v.w / 2, v.y + v.h); cx.moveTo(v.x, v.y + v.h / 2); cx.lineTo(v.x + v.w, v.y + v.h / 2); cx.stroke();
      /* un resplandor de luna que cae por la ventana */
      cx.save(); cx.globalCompositeOperation = "lighter"; const rg = cx.createRadialGradient(v.x + v.w / 2, v.y + v.h, 0, v.x + v.w / 2, v.y + v.h, v.h * 1.4); rg.addColorStop(0, "rgba(170,160,255,.18)"); rg.addColorStop(1, "rgba(170,160,255,0)"); cx.fillStyle = rg; cx.fillRect(v.x - v.w, v.y, v.w * 3, v.h * 2.6); cx.restore();
    };
    const objeto = (cx, o, t, vis) => {
      const x = o.x * W, y = o.y * H, f = hallado.has(o.id);
      cx.save(); cx.translate(x, y);
      if (f) { cx.save(); cx.globalCompositeOperation = "lighter"; const g = cx.createRadialGradient(0, 0, 0, 0, 0, 34); g.addColorStop(0, "rgba(255,210,130,.45)"); g.addColorStop(1, "rgba(255,210,130,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 34, 0, TAU); cx.fill(); cx.restore(); }
      cx.font = "30px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(o.e, 0, 0);
      cx.restore();
    };

    const S = lienzo(ov, (cx, dt, t, S) => {
      W = S.W; H = S.H; tAct = t;
      /* luz: sigue al dedo (o vaga sola hasta que se toca) */
      if (!manual && !abierta) { lx = W / 2 + Math.sin(t * .6) * W * .3; ly = H * .5 + Math.cos(t * .45) * H * .2; }
      else if (px >= 0) { lx += (px - lx) * Math.min(1, dt * 14); ly += (py - ly) * Math.min(1, dt * 14); }
      luz += ((fin ? 1 : 0) - luz) * Math.min(1, dt * 1.1);
      cuarto(cx, t);
      OB.forEach(o => objeto(cx, o, t));
      /* lámpara encendida al final: calor sobre toda la habitación */
      if (luz > .01) { cx.save(); cx.globalCompositeOperation = "lighter"; const lg = cx.createRadialGradient(W * .865, H * .53, 0, W * .865, H * .53, Math.max(W, H) * .8); lg.addColorStop(0, `rgba(255,200,120,${.5 * luz})`); lg.addColorStop(1, "rgba(255,170,100,0)"); cx.fillStyle = lg; cx.fillRect(0, 0, W, H); cx.restore(); }
      /* oscuridad con un círculo de luz */
      const R = Math.min(W * .3, Math.max(130, H * .2)), oscuro = .94 * (1 - luz) + .12 * luz;
      const og = cx.createRadialGradient(lx, ly, R * .12, lx, ly, R); og.addColorStop(0, "rgba(6,4,16,0)"); og.addColorStop(.6, `rgba(6,4,16,${oscuro * .35})`); og.addColorStop(1, `rgba(6,4,16,${oscuro})`);
      cx.fillStyle = og; cx.fillRect(0, 0, W, H);
      ventanaLuz(cx, t);
      /* polvo en el haz */
      cx.fillStyle = "rgba(255,240,200,.8)"; polvo.forEach(d => { const yy = ((d.y - t * d.v) % 1 + 1) % 1, xx = (d.x + Math.sin(t * .3 + d.f) * .02), dx = xx * W - lx, dy = yy * H - ly; if (dx * dx + dy * dy < R * R * .8) { cx.globalAlpha = .2 + .5 * Math.max(0, Math.sin(t + d.f)); cx.beginPath(); cx.arc(xx * W, yy * H, d.r, 0, TAU); cx.fill(); } }); cx.globalAlpha = 1;
      /* ¿hay algo bajo la luz? */
      if (!abierta && !fin) {
        let alguno = false;
        OB.forEach(o => {
          if (hallado.has(o.id)) return;
          const ox = o.x * W, oy = o.y * H, d = Math.hypot(ox - lx, oy - ly);
          if (d < R * .36) { dwell[o.id] += dt; alguno = true; } else dwell[o.id] = Math.max(0, dwell[o.id] - dt * 2);
          const p = clamp(dwell[o.id] / .8, 0, 1);
          if (p > .02) { cx.strokeStyle = "rgba(255,226,150," + (.4 + .6 * p) + ")"; cx.lineWidth = 3; cx.beginPath(); cx.arc(ox, oy, 26, -Math.PI / 2, -Math.PI / 2 + TAU * p); cx.stroke(); }
          if (p >= 1) encuentra(o);
        });
        /* pista dorada si pasa mucho rato sin hallar nada */
        if (t - ultHallazgo > 16) {
          let mejor = null, md = 1e9; OB.forEach(o => { if (!hallado.has(o.id)) { const d = Math.hypot(o.x * W - lx, o.y * H - ly); if (d < md) { md = d; mejor = o; } } });
          if (mejor) { const a = .25 + .35 * Math.sin(t * 3); cx.save(); cx.globalCompositeOperation = "lighter"; const g = cx.createRadialGradient(mejor.x * W, mejor.y * H, 0, mejor.x * W, mejor.y * H, 22); g.addColorStop(0, `rgba(255,220,130,${Math.max(0, a)})`); g.addColorStop(1, "rgba(255,220,130,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(mejor.x * W, mejor.y * H, 22, 0, TAU); cx.fill(); cx.restore();
            if (!pistaOn) { pistaOn = true; decir(HAB.pistaLuz); esperar(ov, () => { decir(""); }, 4200); } }
        }
        /* estrella fugaz por la ventana */
        if (!est) { proxEst -= dt; if (proxEst <= 0) { est = { t: 0, dur: 1.5, x: 0, y: 0 }; } } else { est.t += dt; if (est.t >= est.dur) { est = null; proxEst = rnd(9, 15); } }
      }
      /* centelleo de la linterna */
      cx.save(); cx.globalCompositeOperation = "lighter"; const lgx = cx.createRadialGradient(lx, ly, 0, lx, ly, 22); lgx.addColorStop(0, "rgba(255,240,200,.35)"); lgx.addColorStop(1, "rgba(255,240,200,0)"); cx.fillStyle = lgx; cx.beginPath(); cx.arc(lx, ly, 22, 0, TAU); cx.fill(); cx.restore();
      if (flash > 0) { flash -= dt * 1.4; cx.fillStyle = `rgba(255,236,190,${Math.max(0, flash) * .5})`; cx.fillRect(0, 0, W, H); }
      S.sys.draw(cx, dt);
    });

    const mueve = (e) => {
      const r = ov.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top - (e.pointerType === "touch" ? 54 : 0);
      if (!manual) { manual = true; lx = px; ly = py; pista.classList.add("off"); }
    };
    ov.addEventListener("pointermove", (e) => { if (abierta || e.target.closest("button")) return; if (e.pointerType === "mouse" || tocando) mueve(e); });
    ov.addEventListener("pointerdown", (e) => {
      if (abierta || e.target.closest("button,.d6-btns")) return; tocando = true; audio(); mueve(e);
      /* ¿tocó un recuerdo ya encontrado? lo vuelve a abrir */
      { const r0 = ov.getBoundingClientRect(), tx = e.clientX - r0.left, ty = e.clientY - r0.top; const o = OB.find(q => hallado.has(q.id) && Math.hypot(q.x * W - tx, q.y * H - ty) < 34); if (o && !abierta) { reabre(o); return; } }
      /* ¿tocó la estrella fugaz? */
      if (est && !secreto) { const r = ov.getBoundingClientRect(), d = Math.hypot(est.x - (e.clientX - r.left), est.y - (e.clientY - r.top)); if (d < 46) { secreto = true; try { localStorage.setItem(SECRETO, "1"); } catch (_) {} actualiza(); decir(HAB.secreto); campanita(4); arpegio(); flash = .6; S.sys.burst(est.x, est.y, 50, ["#fff4d8", "#ffd98a", "#ff8fc7"], 220, 40); try { navigator.vibrate && navigator.vibrate([30, 30, 60]); } catch (_) {} est = null; proxEst = 12; esperar(ov, () => decir(""), 6500); } }
    });
    const suelta = () => { tocando = false; };
    ov.addEventListener("pointerup", suelta); ov.addEventListener("pointercancel", suelta); ov.addEventListener("pointerleave", suelta);

    function tarjeta(o, num) {
      const card = el("div", "d20-card", '<div class="pol"><div class="fotoc"><img alt="" src="' + FOTOS[o.foto] + '"></div><b class="num"></b><p></p><div class="bt"><button type="button" class="d20-btn">Guardarlo en el corazón 💗</button></div></div>');
      card.querySelector("img").style.objectPosition = o.pos || "50% 30%";
      card.querySelector(".num").textContent = o.e + " " + num + " · " + o.t; card.querySelector("p").textContent = o.m; return card;
    }
    function reabre(o) {
      abierta = true; chasquido(); const card = tarjeta(o, "Recuerdo"); ov.appendChild(card); requestAnimationFrame(() => card.classList.add("on"));
      const cierra = () => { if (!card.isConnected) return; card.classList.remove("on"); setTimeout(() => card.remove(), 500); abierta = false; chasquido(); };
      card.querySelector("button").onclick = cierra; card.addEventListener("pointerdown", (e) => { if (e.target === card) cierra(); });
    }
    function encuentra(o) {
      hallado.add(o.id); guarda(); actualiza(); abierta = true; decir(""); ultHallazgo = tAct; dwell[o.id] = 0;
      chasquido(); campanita(hallado.size % 5 + 1); whoosh(); flash = .5; S.sys.burst(o.x * W, o.y * H, 46, ["#ffd98a", "#fff4dd", "#ff8fc7"], 200, 40);
      try { navigator.vibrate && navigator.vibrate(35); } catch (_) {}
      const card = tarjeta(o, "Recuerdo " + hallado.size + " de " + N);
      esperar(ov, () => { ov.appendChild(card); requestAnimationFrame(() => card.classList.add("on")); }, 650);
      const cierra = () => { if (!card.isConnected) return; card.classList.remove("on"); setTimeout(() => card.remove(), 500); abierta = false; chasquido(); if (hallado.size >= N) esperar(ov, final, 700); };
      esperar(ov, () => { card.querySelector("button").onclick = cierra; card.addEventListener("pointerdown", (e) => { if (e.target === card) cierra(); }); }, 700);
    }
    function abreAlbum() {
      abierta = true; chasquido();
      const al = el("div", "d20-album", '<div class="in"><h3></h3><div class="rej"></div><button type="button" class="d20-btn">Cerrar 💗</button></div>');
      al.querySelector("h3").textContent = HAB.albumTit; const rej = al.querySelector(".rej");
      OB.forEach((o, i) => { const f = el("figure", "", '<img alt="" src="' + FOTOS[o.foto] + '"><figcaption></figcaption>'); f.querySelector("img").style.objectPosition = o.pos || "50% 30%"; f.querySelector("figcaption").textContent = o.e + " " + o.t; f.style.setProperty("--r", ((i % 2 ? 1 : -1) * (1 + (i % 3))) + "deg"); f.onclick = () => { al.remove(); abierta = false; reabre(o); }; rej.appendChild(f); });
      ov.appendChild(al); requestAnimationFrame(() => al.classList.add("on"));
      const cierra = () => { al.classList.remove("on"); setTimeout(() => al.remove(), 400); abierta = false; chasquido(); };
      al.querySelector("button").onclick = cierra;
    }
    function final() {
      fin = true; ov.classList.add("fin"); decir(HAB.final(N)); arpegio(); campanita(5); btns.classList.add("on");
      S.sys.burst(S.W / 2, S.H * .45, 140, ["#ff8fc7", "#ffd98a", "#fff4dd", "#c3a6ff"], 320, 60); flotan(ov, ["🔦", "💗", "✨", "⭐"], 14);
      try { navigator.vibrate && navigator.vibrate([60, 40, 120]); } catch (_) {}
      visita("habitacion", ov);
    }
    btns.querySelector(".alb").addEventListener("click", abreAlbum);
    btns.querySelector(".otra").addEventListener("click", () => { hallado.clear(); guarda(); fin = false; ov.classList.remove("fin"); btns.classList.remove("on"); decir(""); manual = false; px = -1; ultHallazgo = tAct; pistaOn = false; actualiza(); chasquido(); pista.classList.remove("off"); });
  };

  /* =====================================================================
     PARTE 2 · ✨ LUCIÉRNAGAS QUE ESCRIBEN: un bosque de noche. Las luciérnagas siguen su dedo; con el botón ✍️ se juntan y escriben
     una palabra con luz (y una frase tuya debajo). Al final dibujan un corazón y ella puede pedirles que escriban lo que quiera.
     ===================================================================== */
  const LUCI = {
    pista: "Arrastra el dedo: te siguen ✨ y toca ✍️ para que escriban",
    inicio: "Son luciérnagas muy educadas, mi niña: te siguen a donde vayas. Pídeles que escriban algo para ti.",
    btn: "✍️ Que escriban",
    btnOtra: "✨ Escribir otra vez",
    escribe: "Escribe una palabra…",
    escribeBtn: "Que la escriban",
    final: "Ya te lo escribieron las lucecitas, pero yo te lo quiero repetir: te quiero muchísimo, mi niña, hoy y también mañana. ♥",
    libre: "Ahora escríbeles tú algo, que ellas obedecen. ✨",
    palabras: [
      { w: "Valery", m: "Empiezo por tu nombre, porque es el que me saca una sonrisa apenas lo escucho." },
      { w: "mi niña", m: "Así te digo yo, con todo el cariño que tengo, porque para mí eres mi niña bonita." },
      { w: "gracias", m: "Gracias por cada risa y cada momento, no sabes lo feliz que me haces." },
      { w: "eres luz", m: "Cuando tengo un día pesado me acuerdo de ti y todo se pone un poquito mejor." },
      { w: "te elijo", m: "Te elijo en tus días bonitos y también en los difíciles, ahí quiero estar a tu lado." },
      { w: "te quiero", m: "Te quiero muchísimo, mi querida Valery, mucho más de lo que sé explicar." }
    ]
  };
  FX.luciernagasD20 = function () {
    const ov = abrirCapa("d20 d20-luci", "Luciérnagas"); musica(MUSICA_LUCI);
    const decir = narrador(ov);
    const P = LUCI.palabras, NP = P.length;
    const pista = el("p", "d6-pista", LUCI.pista);
    const cont = el("div", "d20-cont on", "");
    const btns = el("div", "d6-btns on", '<button type="button" class="d6-btn esc"></button>'); btns.querySelector("button").textContent = LUCI.btn;
    const panel = el("div", "d20-escribe", '<input type="text" maxlength="12" autocomplete="off" aria-label="Palabra para las luciérnagas"><button type="button" class="d20-btn"></button>');
    panel.querySelector("input").placeholder = LUCI.escribe; panel.querySelector("button").textContent = LUCI.escribeBtn;
    ov.append(pista, cont, panel, btns);
    const NF = 340;
    let W = 0, H = 0, tAct = 0, vivo = true, idx = 0, fase = "libre", tFase = 0, px = -1, py = -1, tocando = false, listo = 0, fin = false, bg = null, bgW = 0, bgH = 0, sprite = null, ceb = 0;
    const ff = Array.from({ length: NF }, () => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0, ph: rnd(0, TAU), sp: rnd(.8, 2.2), ini: true, tx: -1, ty: -1, r: rnd(.7, 1.3) }));
    alCerrar(() => { vivo = false; });
    const actualiza = () => { cont.textContent = "✨ " + Math.min(listo, NP) + " / " + NP + " palabras"; }; actualiza();
    esperar(ov, () => { if (!listo) decir(LUCI.inicio); }, 900); esperar(ov, () => { if (!listo && fase === "libre") decir(""); }, 7800);

    const glow = () => { if (sprite) return sprite; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,200,1)"); gr.addColorStop(.18, "rgba(230,255,120,.85)"); gr.addColorStop(.5, "rgba(170,255,90,.22)"); gr.addColorStop(1, "rgba(140,255,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (sprite = c); };
    const fondo = () => {
      if (bg && bgW === W && bgH === H) return bg;
      bg = document.createElement("canvas"); bg.width = W; bg.height = H; bgW = W; bgH = H; const g = bg.getContext("2d");
      let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#050d1c"); gr.addColorStop(.6, "#0b2a30"); gr.addColorStop(1, "#06161a"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { g.globalAlpha = rnd(.2, .8); g.fillStyle = "#e8f2ff"; g.beginPath(); g.arc(Math.random() * W, Math.random() * H * .4, rnd(.4, 1.3), 0, TAU); g.fill(); } g.globalAlpha = 1;
      const luna = g.createRadialGradient(W * .8, H * .2, 0, W * .8, H * .2, 90); luna.addColorStop(0, "rgba(220,235,255,.55)"); luna.addColorStop(1, "rgba(220,235,255,0)"); g.fillStyle = luna; g.fillRect(0, 0, W, H);
      g.fillStyle = "#f4f6ff"; g.beginPath(); g.arc(W * .8, H * .2, 15, 0, TAU); g.fill();
      const pinos = (col, base, alto, n, seed) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const x = (i + .5) / n * W + Math.sin(i * seed) * 14, h = alto * (.7 + .5 * Math.abs(Math.sin(i * seed * 1.7))), w = h * .34; for (let k = 0; k < 4; k++) { const yy = base - h * (k / 4.4), ww = w * (1 - k * .2); g.beginPath(); g.moveTo(x, yy - h * .34); g.lineTo(x + ww, yy); g.lineTo(x - ww, yy); g.fill(); } g.fillRect(x - 3, base - 4, 6, 12); } };
      pinos("#0a2226", H * .8, H * .2, 9, 2.3); pinos("#071619", H * .88, H * .3, 6, 3.7);
      g.fillStyle = "#04100f"; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, H * .9 + Math.sin(x * .03) * 6); g.lineTo(W, H); g.fill();
      g.strokeStyle = "#07201c"; g.lineWidth = 1.5; for (let i = 0; i < 90; i++) { const x = Math.random() * W, b = H * (.9 + Math.random() * .1), h = rnd(12, 34); g.beginPath(); g.moveTo(x, b); g.quadraticCurveTo(x + rnd(-6, 6), b - h * .6, x + rnd(-10, 10), b - h); g.stroke(); }
      return bg;
    };
    /* puntos de una palabra (o de un corazón) → posiciones objetivo */
    const puntos = (txt) => {
      const c = document.createElement("canvas"), cw = Math.round(W), ch = Math.round(H * .3); c.width = cw; c.height = ch; const g = c.getContext("2d");
      const out = [];
      if (txt === "♥") {
        const s = Math.min(W, H) * .018;
        for (let a = 0; a < TAU; a += .045) { const x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); out.push([W / 2 + x * s * 1.15, H * .36 - y * s * 1.15]); }
        for (let a = 0; a < TAU; a += .09) { const k = .55, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); out.push([W / 2 + x * s * 1.15 * k, H * .36 - y * s * 1.15 * k]); }
        return out;
      }
      let fs = Math.min(120, ch * .8); const fam = '"DM Sans",system-ui,"Segoe UI",Arial,sans-serif';
      g.font = "800 " + fs + "px " + fam; const mw = g.measureText(txt).width; if (mw > W * .8) fs *= (W * .8) / mw;
      g.font = "800 " + fs + "px " + fam; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText(txt, cw / 2, ch / 2);
      const d = g.getImageData(0, 0, cw, ch).data; let step = 3;
      for (; step < 14; step += 1) { out.length = 0; for (let y = 0; y < ch; y += step) for (let x = 0; x < cw; x += step) if (d[(y * cw + x) * 4 + 3] > 130) out.push([x, y + H * .36 - ch / 2]); if (out.length <= NF - 10) break; }
      return out;
    };
    let nitida = () => {}; esperar(ov, () => { nitida = juegaLuces(ov); }, 0);
    function escribe(txt, sub, fnFin) {
      if (fase !== "libre" || !vivo) return; fase = "junta"; tFase = 0; btns.classList.remove("on"); panel.classList.remove("on"); pista.classList.add("off"); audio(); decir("");
      const pts = puntos(txt), orden = ff.map((_, i) => i).sort(() => Math.random() - .5);
      ff.forEach(f => { f.tx = -1; f.ty = -1; });
      pts.forEach((p, i) => { const f = ff[orden[i]]; f.tx = p[0]; f.ty = p[1]; });
      whoosh(); campanita(idx % 5 + 1); try { navigator.vibrate && navigator.vibrate(25); } catch (_) {}
      esperar(ov, () => { if (sub) decir(sub); arpegio(); if (vivo) nitida(txt); }, 2600);
      esperar(ov, () => { suelta(fnFin); }, 2600 + Math.max(4200, (sub ? sub.length : 0) * 62));
    }
    function suelta(fnFin) {
      ff.forEach(f => { if (f.tx >= 0) { f.vx = rnd(-120, 120); f.vy = rnd(-120, 60); } f.tx = -1; f.ty = -1; });
      fase = "libre"; tFase = 0; whoosh(); decir(""); if (fnFin) fnFin();
    }
    function siguiente() {
      if (idx >= NP) return;
      const p = P[idx]; idx++;
      escribe(p.w, p.m, () => {
        listo++; actualiza();
        if (listo >= NP) esperar(ov, () => { if (vivo) corazon(); }, 900); else btns.classList.add("on");
      });
    }
    function corazon() {
      escribe("♥", "", () => { fin = true; ov.classList.add("fin"); decir(LUCI.final); arpegio(); campanita(5); flotan(ov, ["✨", "💗", "🌿", "🌙"], 12); try { navigator.vibrate && navigator.vibrate([60, 40, 120]); } catch (_) {} visita("luciernagas", ov);
        esperar(ov, () => { decir(LUCI.libre); panel.classList.add("on"); btns.querySelector("button").textContent = LUCI.btnOtra; }, 6500); });
    }
    const S = lienzo(ov, (cx, dt, t, S) => {
      W = S.W; H = S.H; tAct = t;
      cx.drawImage(fondo(), 0, 0);
      tFase += dt; const g = glow();
      cx.save(); cx.globalCompositeOperation = "lighter";
      for (let i = 0; i < NF; i++) {
        const f = ff[i];
        if (f.ini) { f.ini = false; f.x *= W; f.y = f.y * H * .7 + H * .22; }
        if (f.tx >= 0) {
          const k = fase === "junta" ? 5 : 9; f.vx += (f.tx - f.x) * k * dt; f.vy += (f.ty - f.y) * k * dt; f.vx *= Math.pow(.02, dt); f.vy *= Math.pow(.02, dt);
          f.x += f.vx * dt + Math.sin(t * 3 + f.ph) * .12; f.y += f.vy * dt + Math.cos(t * 2.6 + f.ph) * .12;
          cx.globalAlpha = .75 + .25 * Math.sin(t * 2 + f.ph); const sz = 6.5 * f.r; cx.drawImage(g, f.x - sz, f.y - sz, sz * 2, sz * 2);
        } else {
          /* vagar + atracción al dedo */
          f.vx += Math.cos(t * f.sp + f.ph) * 26 * dt; f.vy += Math.sin(t * f.sp * .9 + f.ph * 1.3) * 26 * dt;
          let br = 0;
          if (px >= 0 && (tocando || fase === "libre")) { const dx = px - f.x, dy = py - f.y, d = Math.hypot(dx, dy) + 1; if (tocando) { const a = clamp(120 / d, .1, 3); f.vx += dx / d * 120 * a * dt; f.vy += dy / d * 120 * a * dt; } br = d < 90 ? 1 - d / 90 : 0; }
          f.vx *= Math.pow(.35, dt); f.vy *= Math.pow(.35, dt); f.x += f.vx * dt; f.y += f.vy * dt;
          if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10; if (f.y < H * .12) f.vy += 40 * dt; if (f.y > H * .93) f.vy -= 60 * dt;
          const par = Math.max(0, Math.sin(t * f.sp * 1.3 + f.ph)); cx.globalAlpha = clamp(.15 + .75 * par * par + br * .6, 0, 1); const sz = (6 + 6 * br) * f.r; cx.drawImage(g, f.x - sz, f.y - sz, sz * 2, sz * 2);
        }
      }
      cx.restore(); cx.globalAlpha = 1;
      if (px >= 0 && tocando) { cx.save(); cx.globalCompositeOperation = "lighter"; const gg = cx.createRadialGradient(px, py, 0, px, py, 44); gg.addColorStop(0, "rgba(220,255,140,.25)"); gg.addColorStop(1, "rgba(220,255,140,0)"); cx.fillStyle = gg; cx.beginPath(); cx.arc(px, py, 44, 0, TAU); cx.fill(); cx.restore(); }
      S.sys.draw(cx, dt);
    });
    const mueve = (e) => { const r = ov.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top - (e.pointerType === "touch" ? 30 : 0); };
    ov.addEventListener("pointerdown", (e) => { if (e.target.closest("button,input,.d20-escribe")) return; tocando = true; audio(); mueve(e); if (!listo && !idx) pista.classList.add("off"); });
    ov.addEventListener("pointermove", (e) => { if (e.target.closest("button,input")) return; if (tocando || e.pointerType === "mouse") mueve(e); });
    const fuera = () => { tocando = false; };
    ov.addEventListener("pointerup", fuera); ov.addEventListener("pointercancel", fuera); ov.addEventListener("pointerleave", fuera);
    btns.querySelector("button").addEventListener("click", () => { if (fase !== "libre") return; if (idx >= NP) { /* ya terminó: otra vuelta */ idx = 0; listo = 0; fin = false; ov.classList.remove("fin"); panel.classList.remove("on"); btns.querySelector("button").textContent = LUCI.btn; actualiza(); } siguiente(); });
    const lanza = () => {
      const inp = panel.querySelector("input"), txt = inp.value.trim().slice(0, 12); if (!txt || fase !== "libre") return; inp.value = ""; inp.blur();
      escribe(txt, "", () => { btns.classList.add("on"); panel.classList.add("on"); decir(LUCI.libre); });
    };
    panel.querySelector("button").addEventListener("click", lanza);
    panel.querySelector("input").addEventListener("keydown", (e) => { if (e.key === "Enter") lanza(); });
  };

  /* =====================================================================
     PARTE 3 · 🧩 ROMPECABEZAS: tres fotos de ustedes, cada una en 12 piezas con encajes de verdad. Se arrastran con el dedo y se «pegan» solas
     al acercarse a su sitio. Al completar cada foto aparece una frase tuya. 👁️ da una pista. Lo armado se guarda.
     ===================================================================== */
  const PUZ = {
    pista: "Arrastra cada pieza a su lugar 🧩 · 👁️ te da una pista",
    btnPista: "👁️ Pista", btnSig: "Siguiente foto ›", btnOtra: "🧩 Volver a armarlas",
    cols: 3, filas: 4,
    final: "Armaste todas las fotos, mi niña. Gracias por ser la razón de tantas de mis sonrisas, no sabes cuánto te quiero. ♥",
    fotos: [
      { src: FOTOS[9], fy: .45, t: "Piezas que encajan", m: "Mira qué bien nos vemos juntitos, mi niña. A tu lado siento que estoy justo donde quiero estar." },
      { src: FOTOS[0], fy: .5, t: "Un rompecabezas sin final", m: "Quiero seguir juntando momentos contigo, muchos más, hasta que ya no nos alcancen las fotos para recordarlos." },
      { src: FOTOS[8], fy: .4, t: "Un cuadro completo", m: "Cuando te sientas cansada o con dudas, mira esta foto y acuérdate de que yo creo muchísimo en ti." }
    ]
  };
  const PUZ_KEY = "valery-d20-puzzles";
  FX.rompecabezasD20 = function () {
    const ov = abrirCapa("d20 d20-puz", "Rompecabezas"); musica(MUSICA_PUZ);
    const decir = narrador(ov);
    const FO = PUZ.fotos, NFO = FO.length, C = PUZ.cols, R = PUZ.filas, NPZ = C * R;
    let hechas = []; try { hechas = JSON.parse(localStorage.getItem(PUZ_KEY) || "[]"); } catch (_) {}
    hechas = hechas.filter(i => i >= 0 && i < NFO);
    let cur = FO.findIndex((_, i) => !hechas.includes(i)); if (cur < 0) cur = 0;
    const pista = el("p", "d6-pista", PUZ.pista);
    const cont = el("div", "d20-cont on", "");
    const btns = el("div", "d6-btns on", '<button type="button" class="d6-btn ps"></button><button type="button" class="d6-btn sg"></button>');
    btns.querySelector(".ps").textContent = PUZ.btnPista; btns.querySelector(".sg").style.display = "none";
    ov.append(pista, cont, btns);
    let W = 0, H = 0, vivo = true, piezas = [], tex = null, listo = false, done = 0, held = null, gx = 0, gy = 0, bx = 0, by = 0, BW = 0, BH = 0, cw = 0, ch = 0, lw = 0, lh = 0, pistaT = 0, tFin = 0, cargando = true, flash = 0;
    const hit = document.createElement("canvas").getContext("2d");
    ov.__puz = () => ({ piezas, cw, ch });
    alCerrar(() => { vivo = false; });
    const actualiza = () => { cont.textContent = "🧩 Foto " + (cur + 1) + " / " + NFO + " · " + done + " / " + NPZ; };
    const guardaHechas = () => { try { localStorage.setItem(PUZ_KEY, JSON.stringify(hechas)); } catch (_) {} };

    /* ---- forma de una pieza con encajes ---- */
    const borde = (g, x0, y0, dx, dy, nx, ny, L, sg) => {
      const P = (u, v) => [x0 + dx * u + nx * v * sg, y0 + dy * u + ny * v * sg];
      if (!sg) { g.lineTo(x0 + dx * L, y0 + dy * L); return; }
      let p; const m = L * .5;
      p = P(m - .07 * L, 0); g.lineTo(p[0], p[1]);
      const b = (a, b2, c) => g.bezierCurveTo(a[0], a[1], b2[0], b2[1], c[0], c[1]);
      b(P(m - .07 * L, .07 * L), P(m - .15 * L, .08 * L), P(m - .15 * L, .15 * L));
      b(P(m - .15 * L, .26 * L), P(m + .15 * L, .26 * L), P(m + .15 * L, .15 * L));
      b(P(m + .15 * L, .08 * L), P(m + .07 * L, .07 * L), P(m + .07 * L, 0));
      g.lineTo(x0 + dx * L, y0 + dy * L);
    };
    const forma = (g, x, y, t) => {
      g.beginPath(); g.moveTo(x, y);
      borde(g, x, y, 1, 0, 0, -1, cw, t[0]);
      borde(g, x + cw, y, 0, 1, 1, 0, ch, t[1]);
      borde(g, x + cw, y + ch, -1, 0, 0, 1, cw, t[2]);
      borde(g, x, y + ch, 0, -1, -1, 0, ch, t[3]);
      g.closePath();
    };

    /* ---- fotografía recortada a 3:4 ---- */
    const cargaFoto = (i, fnOk) => {
      cargando = true; const im = new Image();
      im.onload = () => { fnOk(im); };
      im.onerror = () => { fnOk(null); };
      im.src = FO[i].src;
    };
    const armaTex = (im, fy) => {
      const c = document.createElement("canvas"); c.width = Math.max(2, Math.round(BW)); c.height = Math.max(2, Math.round(BH)); const g = c.getContext("2d");
      if (!im) { const gr = g.createLinearGradient(0, 0, c.width, c.height); gr.addColorStop(0, "#8a2f5d"); gr.addColorStop(1, "#d6487a"); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); g.font = Math.round(c.width * .4) + "px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("💗", c.width / 2, c.height / 2); return c; }
      const ta = c.width / c.height, ia = im.width / im.height; let sw = im.width, sh = im.height, sx = 0, sy = 0;
      if (ia > ta) { sw = im.height * ta; sx = (im.width - sw) / 2; } else { sh = im.width / ta; sy = (im.height - sh) * fy; }
      g.drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height); return c;
    };

    /* ---- reparto: tablero arriba, piezas desparramadas abajo ---- */
    function layout(nueva) {
      bx = 0; by = 104;
      BH = Math.min(H * .44, (W * .76) * 4 / 3, 420); BW = BH * C / R * (R / C) * (C / R) * 1; BW = BH * .75; cw = BW / C; ch = BH / R; bx = (W - BW) / 2;
      const bajo = H - Math.max(100, H * .15), ty = by + BH + 40, th = Math.max(ch * 1.2, bajo - ty), tw = Math.min(W - 16, 780), tx = (W - tw) / 2;
      const cols = W < 600 ? 4 : 6, rows = Math.ceil(NPZ / cols), orden = Array.from({ length: NPZ }, (_, i) => i).sort(() => Math.random() - .5);
      piezas.forEach((p, k) => {
        p.hx = bx + p.c * cw; p.hy = by + p.r * ch;
        if (p.placed) { p.x = p.hx; p.y = p.hy; return; }
        if (nueva || p.x === undefined || p.x < 0) { const s = orden[k], cc = s % cols, rr = Math.floor(s / cols); p.x = tx + (cc + .5) / cols * tw - cw / 2 + rnd(-.2, .2) * cw; p.y = ty + (rr + .5) / rows * th - ch / 2 + rnd(-.15, .15) * ch; }
        p.x = clamp(p.x, 4, W - cw - 4); p.y = clamp(p.y, by + BH + 10, H - ch - 70);
      });
      lw = W; lh = H;
    }
    function nueva() {
      listo = false; done = 0; held = null; pista.classList.remove("off"); pista.textContent = PUZ.pista; decir(""); flash = 0; tFin = 0;
      btns.querySelector(".sg").style.display = "none"; btns.querySelector(".ps").style.display = ""; ov.classList.remove("fin");
      const hs = [], vs = [];
      for (let r = 0; r < R; r++) { hs[r] = []; vs[r] = []; for (let c = 0; c < C; c++) { hs[r][c] = Math.random() < .5 ? 1 : -1; vs[r][c] = Math.random() < .5 ? 1 : -1; } }
      piezas = [];
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) piezas.push({ r, c, x: -1, y: -1, hx: 0, hy: 0, placed: false, k: 0, t: [r === 0 ? 0 : -hs[r - 1][c], c === C - 1 ? 0 : vs[r][c], r === R - 1 ? 0 : hs[r][c], c === 0 ? 0 : -vs[r][c - 1]] });
      layout(true); actualiza(); tex = null; cargando = true;
      cargaFoto(cur, (im) => { if (!vivo) return; tex = armaTex(im, FO[cur].fy); cargando = false; });
    }
    esperar(ov, () => { if (hechas.length < NFO) decir(""); }, 100);
    function completa() {
      listo = true; flash = 1; if (!hechas.includes(cur)) { hechas.push(cur); guardaHechas(); }
      pista.classList.add("off"); btns.querySelector(".ps").style.display = "none"; ov.classList.add("fin");
      arpegio(); campanita(5); try { navigator.vibrate && navigator.vibrate([40, 30, 90]); } catch (_) {}
      S.sys.burst(W / 2, by + BH / 2, 120, ["#ffd98a", "#ff8fc7", "#fff4dd"], 300, 60);
      esperar(ov, () => { decir(FO[cur].t + " — " + FO[cur].m); flotan(ov, ["🧩", "💗", "✨"], 8); }, 1200);
      esperar(ov, () => { const sg = btns.querySelector(".sg"); sg.style.display = ""; sg.textContent = hechas.length >= NFO ? PUZ.btnOtra : PUZ.btnSig; if (hechas.length >= NFO) decir(PUZ.final); }, 1700 + Math.max(4500, FO[cur].m.length * 55));
      visita("rompecabezas", ov);
    }
    const S = lienzo(ov, (cx, dt, t, S) => {
      W = S.W; H = S.H;
      if (!piezas.length) nueva(); else if (W !== lw || H !== lh) { layout(false); if (tex) { tex = null; cargaFoto(cur, (im) => { tex = armaTex(im, FO[cur].fy); cargando = false; }); } }
      if (flash > 0) flash -= dt * .8; if (pistaT > 0) pistaT -= dt;
      /* mesa de madera con la luz de una lámpara */
      let g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3a2418"); g.addColorStop(1, "#1a0f0c"); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = "rgba(0,0,0,.14)"; cx.lineWidth = 1; for (let y = 20; y < H; y += 26) { cx.beginPath(); cx.moveTo(0, y); cx.bezierCurveTo(W * .3, y + 5, W * .7, y - 5, W, y + 2); cx.stroke(); }
      const lg = cx.createRadialGradient(W / 2, by + BH * .4, 0, W / 2, by + BH * .4, Math.max(W, H) * .7); lg.addColorStop(0, "rgba(255,200,130,.32)"); lg.addColorStop(1, "rgba(255,200,130,0)"); cx.fillStyle = lg; cx.fillRect(0, 0, W, H);
      /* marco del tablero */
      cx.save(); cx.shadowColor = "rgba(0,0,0,.6)"; cx.shadowBlur = 24; cx.shadowOffsetY = 8; cx.fillStyle = "#2a1620"; rr(cx, bx - 10, by - 10, BW + 20, BH + 20, 10); cx.fill(); cx.restore();
      cx.strokeStyle = "#e6b980"; cx.lineWidth = 3; rr(cx, bx - 10, by - 10, BW + 20, BH + 20, 10); cx.stroke();
      if (flash > 0) { cx.save(); cx.shadowColor = "rgba(255,200,130," + flash + ")"; cx.shadowBlur = 40 * flash; cx.strokeStyle = "rgba(255,230,170," + flash + ")"; rr(cx, bx - 10, by - 10, BW + 20, BH + 20, 10); cx.stroke(); cx.restore(); }
      if (cargando || !tex) { cx.fillStyle = "rgba(255,240,215,.8)"; cx.font = "italic 600 18px Georgia,serif"; cx.textAlign = "center"; cx.fillText("Preparando la foto…", W / 2, by + BH / 2); S.sys.draw(cx, dt); return; }
      /* sombra de la foto (guía) */
      cx.globalAlpha = pistaT > 0 ? .55 : .1; cx.drawImage(tex, bx, by, BW, BH); cx.globalAlpha = 1;
      cx.strokeStyle = "rgba(255,230,190,.12)"; cx.lineWidth = 1; for (let c = 1; c < C; c++) { cx.beginPath(); cx.moveTo(bx + c * cw, by); cx.lineTo(bx + c * cw, by + BH); cx.stroke(); } for (let r = 1; r < R; r++) { cx.beginPath(); cx.moveTo(bx, by + r * ch); cx.lineTo(bx + BW, by + r * ch); cx.stroke(); }
      /* piezas colocadas y luego las sueltas (la que se arrastra queda arriba) */
      const pinta = (p, alzada) => {
        cx.save();
        if (alzada) { cx.save(); cx.shadowColor = "rgba(0,0,0,.6)"; cx.shadowBlur = 18; cx.shadowOffsetY = 9; forma(cx, p.x, p.y - 2, p.t); cx.fillStyle = "#000"; cx.fill(); cx.restore(); }
        forma(cx, p.x, p.y, p.t); cx.clip(); cx.drawImage(tex, p.x - p.c * cw, p.y - p.r * ch); cx.restore();
        const a = listo ? Math.max(0, 1 - tFin * 1.5) : 1;
        if (a > 0) { cx.save(); cx.globalAlpha = a; forma(cx, p.x, p.y, p.t); cx.strokeStyle = p.placed ? "rgba(0,0,0,.28)" : "rgba(20,8,10,.6)"; cx.lineWidth = 1.4; cx.stroke(); cx.restore();
          if (!p.placed) { cx.save(); cx.globalAlpha = .35; forma(cx, p.x + .8, p.y + .8, p.t); cx.strokeStyle = "rgba(255,255,255,.55)"; cx.lineWidth = 1; cx.stroke(); cx.restore(); } }
      };
      if (listo) tFin += dt;
      piezas.filter(p => p.placed).forEach(p => pinta(p, false));
      if (listo) { cx.globalAlpha = Math.min(1, tFin * 1.2); cx.drawImage(tex, bx, by, BW, BH); cx.globalAlpha = 1; }
      piezas.filter(p => !p.placed && p !== held).forEach(p => pinta(p, false));
      if (held) pinta(held, true);
      S.sys.draw(cx, dt);
    });
    const pos = (e) => { const r = ov.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    ov.addEventListener("pointerdown", (e) => {
      if (listo || cargando || e.target.closest("button,.d6-btns")) return; audio();
      const [x, y] = pos(e); let found = null;
      for (let i = piezas.length - 1; i >= 0; i--) { const p = piezas[i]; if (p.placed) continue; forma(hit, p.x, p.y, p.t); if (hit.isPointInPath(x, y)) { found = p; break; } }
      if (!found) return; held = found; gx = x - found.x; gy = y - found.y; held.lift = e.pointerType === "touch" ? 34 : 0; piezas.splice(piezas.indexOf(found), 1); piezas.push(found); pista.classList.add("off");
      tono(660, 0, .07, "sine", .03); try { navigator.vibrate && navigator.vibrate(8); } catch (_) {}
      try { ov.setPointerCapture(e.pointerId); } catch (_) {}
    });
    ov.addEventListener("pointermove", (e) => { if (!held) return; const [x, y] = pos(e); held.x = clamp(x - gx, -cw * .2, W - cw * .8); held.y = clamp(y - gy - held.lift, 40, H - ch * .6); });
    const suelta = () => {
      if (!held) return; const p = held; held = null;
      if (Math.hypot(p.x - p.hx, p.y - p.hy) < Math.min(cw, ch) * .45) {
        p.placed = true; p.x = p.hx; p.y = p.hy; done++; actualiza(); chasquido(); campanita(done % 5 + 1);
        S.sys.burst(p.hx + cw / 2, p.hy + ch / 2, 14, ["#ffd98a", "#fff4dd"], 120, 20); try { navigator.vibrate && navigator.vibrate(20); } catch (_) {}
        piezas.splice(piezas.indexOf(p), 1); piezas.unshift(p);
        if (done >= NPZ) esperar(ov, completa, 350);
      } else { tono(420, 0, .05, "sine", .02); }
    };
    ov.addEventListener("pointerup", suelta); ov.addEventListener("pointercancel", suelta);
    btns.querySelector(".ps").addEventListener("click", () => { pistaT = 2.6; chasquido(); });
    btns.querySelector(".sg").addEventListener("click", () => { chasquido(); if (hechas.length >= NFO) { hechas = []; guardaHechas(); cur = 0; } else { cur = (cur + 1) % NFO; if (hechas.includes(cur)) { const j = FO.findIndex((_, i) => !hechas.includes(i)); if (j >= 0) cur = j; } } nueva(); });
  };

  /* ===== PARTE 4 · 🗝️ EL JARDÍN BAJO LA LLUVIA: la llave está bajo una de las cosas; se arrastra hasta el cofre y sale la carta ===== */
  const COF = {
    inicio: "Llueve en el jardín, mi niña. Escondí la llave de algo que quiero darte. Levanta las cosas y búscala.",
    frio: "Fría como la lluvia… por ahí no.", tibio: "Tibio, tibio… estás cerca.",
    llave: "¡La encontraste! Ahora llévala hasta el cofre.",
    secreto: "Un barquito de papel: hasta en los charcos quiero navegar contigo. ⛵",
    carta: ["Mi querida, bella y hermosa Valery:", "¿Cómo te encuentras? Espero que muy bien, y si hoy estás cansadita o algo te preocupa, déjame decirte que yo me quedo a tu lado.", "Eres la razón de muchas de mis sonrisas diarias, y cuando no estoy contigo pienso en ti y vuelve esa felicidad tan enorme.", "Quiero que descanses, que te rías mucho y que nunca dudes de lo capaz que eres.", "Te seguiré queriendo como hasta ahora, y lo haré mucho más. No sabes cuánto te quiero, mi bella niña.", "— Cristhian"],
  };
  const COF_KEY = "valery-d20-cofre";
  FX.cofreD20 = function () {
    const ov = abrirCapa("d20 d20-cof", "Llave y cofre"); musica();
    const decir = narrador(ov), jar = el("div", "d20-jardin"); ov.appendChild(jar);
    for (let i = 0; i < 40; i++) { const g = el("i", "gota"); g.style.cssText = `left:${rnd(0, 100)}%;animation-delay:-${rnd(0, 2)}s;animation-duration:${rnd(1, 1.8)}s`; jar.appendChild(g); }
    const cosas = [["🪴", 15, 18], ["☂️", 50, 12], ["🪨", 84, 22], ["🍂", 22, 46], ["👢", 76, 48], ["🌷", 50, 38]];
    const k = Math.floor(Math.random() * cosas.length);
    let hallada = false, ult = Date.now();
    const boton = (cls, txt, x, y, aria) => { const b = el("button", cls, txt); b.type = "button"; b.setAttribute("aria-label", aria); b.style.left = x + "%"; b.style.top = y + "%"; jar.appendChild(b); return b; };
    const cofre = boton("cofre", "<i></i><small>🔒</small>", 50, 76, "Cofre cerrado");
    const barco = boton("barco", "⛵", 88, 92, "Algo en el charco");
    barco.onclick = () => { decir(COF.secreto); campanita(4); barco.classList.add("on"); };
    function abre() {
      try { localStorage.setItem(COF_KEY, "1"); } catch (_) {}
      cofre.innerHTML = "💌"; arpegio(); campanita(5); if (navigator.vibrate) navigator.vibrate(60);
      flotan(ov, ["💗", "💧", "✨"], 16);
      esperar(ov, () => {
        const c = el("div", "d20-carta", '<div><img alt="" src="media/fotos/dia20-abrazo.jpg" onerror="this.remove()"></div>');
        COF.carta.forEach((t, i) => { const p = el("p", "", t); p.style.animationDelay = (.4 + i * 1.1) + "s"; c.firstChild.appendChild(p); });
        const b = el("button", "d20-btn", "Guardar la carta 💗"); b.type = "button"; b.onclick = () => { c.remove(); cofre.onclick = abre; };
        c.firstChild.appendChild(b); ov.appendChild(c); visita("cofre", ov);
      }, 900);
    }
    function llave(x, y) {
      hallada = true; decir(COF.llave); campanita(5);
      const ll = boton("llave", "🗝️", x, y, "Llave: arrástrala al cofre");
      let drag = false;
      ll.onpointerdown = (e) => { drag = true; ll.setPointerCapture(e.pointerId); };
      ll.onpointermove = (e) => { if (!drag) return; const r = jar.getBoundingClientRect(); ll.style.left = (e.clientX - r.left) / r.width * 100 + "%"; ll.style.top = (e.clientY - r.top) / r.height * 100 + "%"; };
      ll.onpointerup = () => { drag = false; const a = ll.getBoundingClientRect(), b = cofre.getBoundingClientRect(); if (Math.hypot(a.x - b.x, a.y - b.y) < 70) { ll.remove(); abre(); } };
      ll.onclick = (e) => { if (e.detail === 0) { ll.remove(); abre(); } };
    }
    const bs = cosas.map(([e, x, y], i) => {
      const b = boton("cosa", e, x, y, "Levantar " + e);
      b.onclick = () => {
        if (hallada) return; ult = Date.now(); b.classList.remove("pista"); b.classList.add("alza"); tono(520, 0, .1, "triangle", .05, 700);
        if (i === k) llave(x, y + 9);
        else { decir(Math.hypot(x - cosas[k][1], y - cosas[k][2]) < 36 ? COF.tibio : COF.frio); setTimeout(() => b.classList.remove("alza"), 900); }
      };
      return b;
    });
    const iv = setInterval(() => { if (!hallada && Date.now() - ult > 15000) bs[k].classList.add("pista"); }, 1000);
    alCerrar(() => clearInterval(iv));
    let ya = false; try { ya = !!localStorage.getItem(COF_KEY); } catch (_) {}
    if (ya) { hallada = true; cofre.onclick = abre; cofre.innerHTML = "💌"; decir("Tu carta sigue aquí, mi niña. Toca el sobre."); } else decir(COF.inicio);
  };

  /* ===== PARTE 5 · 🎭 TEATRITO DE SOMBRAS: ella acerca las dos sombras bajo la lluvia; al juntarse abren un paraguas y forman un corazón ===== */
  const SOM = {
    inicio: "Se abre el telón, mi niña. Arrastra nuestras sombras hasta que se encuentren bajo la lluvia.",
    lejos: "Todavía nos separa un poco de lluvia…", cerca: "Un pasito más, ya casi te alcanzo.",
    pista: "Desliza una sombra hacia el centro ✨",
    final: "Ya estamos juntitos bajo el paraguas, mi niña. Que llueva todo lo que quiera, yo me voy a quedar a tu lado.",
    secreto: "Hasta la luna se asomó a mirarte. Yo la entiendo. 🌙", otra: "🎭 Otra función"
  };
  const sombra = (mano) => '<svg viewBox="0 0 100 160" aria-hidden="true"><g fill="#171022"><circle cx="50" cy="32" r="23"/>' + mano + '</g></svg>';
  const EL_ = sombra('<path d="M22 160 C20 85 30 60 50 60 C72 60 80 82 80 160Z"/><path d="M62 82 L98 96 L95 106 L60 100Z"/>');
  const ELLA = sombra('<path d="M28 30 C20 70 22 88 34 92 L40 40 M72 30 C80 70 78 88 66 92 L60 40"/><path d="M14 160 L38 62 Q50 56 62 62 L86 160Z"/><path d="M38 82 L2 96 L5 106 L40 100Z"/>');
  FX.sombrasD20 = function () {
    const ov = abrirCapa("d20 d20-som", "Teatrito de sombras"); musica();
    const decir = narrador(ov), t = el("div", "d20-teatro", '<i class="luz"></i><div class="corazon">♥</div><div class="paraguas">☂️</div><i class="telon iz"></i><i class="telon de"></i>'); ov.appendChild(t);
    for (let i = 0; i < 36; i++) { const g = el("i", "gota"); g.style.cssText = `left:${rnd(0, 100)}%;animation-delay:-${rnd(0, 2)}s;animation-duration:${rnd(1, 1.8)}s`; t.appendChild(g); }
    const luna = el("button", "luna", "🌙"); luna.type = "button"; luna.setAttribute("aria-label", "La luna"); luna.onclick = () => { decir(SOM.secreto); campanita(4); }; t.appendChild(luna);
    let fin = false, ult = Date.now(), zona = "";
    const figs = [["el", EL_, 18], ["ella", ELLA, 82]].map(([c, svg, x]) => {
      const f = el("button", "fig " + c, svg); f.type = "button"; f.setAttribute("aria-label", "Sombra: arrastra al centro"); f.x = f.x0 = x; f.style.left = x + "%"; t.appendChild(f); return f;
    });
    const [a, b] = figs;
    const pon = (f, x) => { f.x = f === a ? clamp(x, 14, 40) : clamp(x, 60, 86); f.style.left = f.x + "%"; };
    function mira() {
      const d = b.x - a.x;
      t.style.setProperty("--c", clamp((68 - d) / 46, 0, 1));
      if (d <= 24) return junta();
      const z = d < 42 ? "cerca" : "lejos"; if (z !== zona) { zona = z; decir(SOM[z]); tono(z === "cerca" ? 660 : 440, 0, .2, "sine", .04); }
    }
    function junta() {
      if (fin) return; fin = true; pon(a, 40); pon(b, 60); t.style.setProperty("--c", 1); t.classList.add("junto");
      decir(SOM.final); arpegio(); campanita(5); if (navigator.vibrate) navigator.vibrate([40, 60, 40]); flotan(ov, ["💗", "✨", "💧"], 16);
      const r = el("button", "d20-btn otra", SOM.otra); r.type = "button"; t.appendChild(r);
      r.onclick = () => { fin = false; zona = ""; t.classList.remove("junto"); t.style.setProperty("--c", 0); figs.forEach(f => pon(f, f.x0)); r.remove(); ult = Date.now(); decir(SOM.inicio); };
      visita("sombras", ov);
    }
    figs.forEach(f => {
      let on = false;
      f.onpointerdown = (e) => { if (fin) return; on = true; f.setPointerCapture(e.pointerId); f.classList.remove("pista"); };
      f.onpointermove = (e) => { if (!on || fin) return; ult = Date.now(); const r = t.getBoundingClientRect(); pon(f, (e.clientX - r.left) / r.width * 100); mira(); };
      f.onpointerup = f.onpointercancel = () => { on = false; };
      f.onclick = (e) => { if (e.detail === 0 && !fin) { pon(f, f.x + (f === a ? 8 : -8)); mira(); } };
    });
    const iv = setInterval(() => { if (!fin && Date.now() - ult > 15000) { figs.forEach(f => f.classList.add("pista")); decir(SOM.pista); ult = Date.now(); } }, 1000);
    alCerrar(() => clearInterval(iv));
    decir(SOM.inicio);
  };

  /* ===== PARTE 6 · 🎭 GANGLE dirige la función y lee tus frases ===== */
  const GAN = {
    hola: (n) => n >= 5 ? "¡Ovación de pie, Valery! Visitaste los 5 rincones." : "¡Atención, público! Valery lleva " + n + " de 5 rincones. ¡Que siga la función!",
    frases: ["Cuando no estoy a tu lado pienso en ti, y me pongo feliz solito.", "Ánimos, mi niña, tú puedes con todo, y si un ratito no puedes, aquí estoy yo.", "Quiero que hoy seas muy feliz, tanto como yo lo soy cuando estoy contigo.", "Tienes un corazón tan lindo que todo a tu lado se ve mejor.", "Come rico, descansa bien y no te olvides de que te quiero muchísimo.", "Hasta luego, mi bella niña… ya quiero volver a verte."],
    boton: "💌 Otra frase de él", cierre: "✨ Ver el cierre del día"
  };
  FX.gangleD20 = function () {
    const ov = abrirCapa("d20 d20-gan", "Gangle"); musica();
    let v = []; try { v = JSON.parse(localStorage.getItem(VISITAS) || "[]"); } catch (_) {}
    const n = v.filter(k => k !== "cierre").length;
    const c = el("div", "d20-gang", '<span>🎭</span><h3></h3><p aria-live="polite"></p>'); ov.appendChild(c);
    c.querySelector("h3").textContent = GAN.hola(n);
    const p = c.querySelector("p"); let i = 0;
    const boton = (t, f) => { const b = el("button", "d20-btn", t); b.type = "button"; b.onclick = f; c.appendChild(b); };
    const dice = () => { p.textContent = GAN.frases[i++ % GAN.frases.length]; p.classList.remove("on"); void p.offsetWidth; p.classList.add("on"); campanita(3); flotan(ov, ["💗", "✨"], 6); };
    boton(GAN.boton, dice);
    if (n >= 5) boton(GAN.cierre, () => cierraDia(ov, 0));
    dice();
  };

  /* ===== FONDOS Y ANIMACIONES: paisaje nocturno detrás de cada rincón ===== */
  function paisaje(cont, lluvia) {
    const f = el("div", "d20-fondo"), az = (a, b) => a + Math.random() * (b - a);
    let h = '<i class="luna20"></i><i class="fugaz"></i>';
    for (let i = 0; i < 60; i++) h += `<i class="est" style="left:${az(0, 100)}%;top:${az(0, 65)}%;animation-delay:-${az(0, 4)}s;scale:${az(.4, 1.3)}"></i>`;
    for (let i = 0; i < 14; i++) h += `<i class="${lluvia ? "petalo" : "orbe"}" style="left:${az(0, 100)}%;animation-delay:-${az(0, 12)}s;animation-duration:${az(9, 16)}s"></i>`;
    h += '<svg viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true"><path fill="#3b2a63" d="M0 70Q70 20 150 62T300 50T400 66V140H0Z"/><path fill="#241a47" d="M0 100Q90 55 190 96T400 84V140H0Z"/><path fill="#140f2d" d="M0 122Q110 98 220 118T400 112V140H0Z"/>';
    for (const [x, y] of [[52, 112], [70, 108], [300, 110], [322, 116], [350, 108]]) h += `<path fill="#0d0a20" d="M${x - 9} ${y + 14}V${y}l9-9 9 9v14Z"/><rect class="vent" x="${x - 3}" y="${y + 2}" width="6" height="6" fill="#ffd27a"/>`;
    f.innerHTML = h + "</svg>"; cont.prepend(f);
  }
  ["habitacionD20", "luciernagasD20", "rompecabezasD20", "cofreD20", "sombrasD20", "gangleD20"].forEach(n => {
    const original = FX[n]; if (!original) return;
    FX[n] = function () {
      const r = original.apply(this, arguments), capas = document.querySelectorAll(".d20"), ov = capas[capas.length - 1];
      if (ov && /hab|luci|puz/.test(ov.className) && !ov.querySelector(".d20-ambiente")) {
        const m = el("div", "d20-ambiente"); let h = '<b></b>';
        for (let i = 0; i < 11; i++) h += `<i style="left:${i * 10}%;top:${Math.sin(i / 10 * Math.PI * 2) ** 2 * 14}px;animation-delay:-${i * .37}s"></i>`;
        for (let i = 0; i < 12; i++) h += `<span style="left:${Math.random() * 100}%;animation-delay:-${Math.random() * 14}s">${i % 3 ? "✦" : "♥"}</span>`;
        m.innerHTML = h; ov.appendChild(m);
      }
      if (ov && !ov.querySelector(".d20-fondo")) { paisaje(ov, /cof|som/.test(ov.className)); const j = ov.querySelector(".d20-jardin"); if (j) paisaje(j, true); }
      return r;
    };
  });

  /* ===== LUCIÉRNAGAS: palabra nítida, cazar la dorada y destellos al tocar ===== */
  const DORADAS = ["Esta lucecita dice que me encanta tu sonrisa, mi niña.", "Esta otra dice que contigo me siento muy tranquilo.", "Dice que estoy orgulloso de ti, de verdad.", "Dice que ojalá descanses bonito hoy.", "Y esta última dice que te quiero muchísimo, mi bella niña. ♥"];
  function juegaLuces(ov) {
    const panel = ov.querySelector(".d20-escribe"), nota = el("p", "d20-nota"), nit = el("div", "d20-palabra"), oro = el("button", "d20-oro", "✦");
    oro.type = "button"; oro.setAttribute("aria-label", "Luciérnaga dorada"); nota.setAttribute("aria-live", "polite"); nota.textContent = "Atrapa la luciérnaga dorada ✦ 0 / 5"; ov.append(nit, nota, oro);
    let n = 0, t = 0;
    const vuela = () => { oro.style.left = 10 + Math.random() * 78 + "%"; oro.style.top = 17 + Math.random() * 40 + "%"; };
    const chispas = (x, y, s) => { for (let i = 0; i < 9; i++) { const c = el("i", "d20-chispa", s); c.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(i * .7) * 70}px;--dy:${Math.sin(i * .7) * 70}px`; ov.appendChild(c); setTimeout(() => c.remove(), 900); } };
    vuela(); const iv = setInterval(vuela, 2600); alCerrar(() => clearInterval(iv));
    oro.onclick = () => { const r = oro.getBoundingClientRect(); chispas(r.x + r.width / 2, r.y + r.height / 2, "✦"); nota.textContent = DORADAS[n % 5] + " ✦ " + Math.min(++n, 5) + " / 5"; campanita(4); if (n === 5) { arpegio(); flotan(ov, ["💛", "✨"], 18); } vuela(); };
    ov.addEventListener("pointerdown", e => { if (!e.target.closest("button,input") && Date.now() - t > 250) { t = Date.now(); chispas(e.clientX, e.clientY, "♥"); } });
    return (txt) => { nit.textContent = txt; nit.style.fontSize = Math.min(150, innerWidth * .82 / (txt.length * .5)) + "px"; nit.classList.remove("on"); void nit.offsetWidth; nit.classList.add("on"); };
  }

  /* ---- PARTES 2 a 6: todavía se están preparando ---- */
  const pendiente = (txt) => function () {
    const ov = abrirCapa("d20 d20-hab", txt); musica();
    ov.appendChild(el("div", "d20-aviso", "<span>🔎</span><p>Este rincón todavía se está preparando…</p>"));
  };
  FX.luciernagasD20 = FX.luciernagasD20 || pendiente("Luciérnagas");
  FX.rompecabezasD20 = FX.rompecabezasD20 || pendiente("Rompecabezas");
  FX.cofreD20 = FX.cofreD20 || pendiente("Llave y cofre");
  FX.sombrasD20 = FX.sombrasD20 || pendiente("Teatrito de sombras");
})();

/* Reemplaza el minijuego antiguo del día 20 por «¿Dónde quedó mi corazón?» */
(function () {
  "use strict";
  const PREMIOS = ["Lo encontraste, mi niña. Igual ya era tuyo, solo te lo quería ver buscar con esa carita.", "Otra vez lo hallaste. Será que mi corazón se deja encontrar solito cuando eres tú.", "Y ya no lo escondo más: quédatelo, que contigo está bien cuidado. Te quiero muchísimo. ♥"];
  function juego() {
    const g = document.createElement("div"); g.className = "d20-caja";
    g.innerHTML = '<h3>¿Dónde quedó mi corazón?</h3><p aria-live="polite">Míralo bien antes de que las cajitas empiecen a bailar.</p><div class="mesa"></div><button type="button" class="d20-btn">💝 Empezar</button>';
    const msg = g.querySelector("p"), mesa = g.querySelector(".mesa"), ir = g.querySelector(".d20-btn");
    let ronda = 0, con = 1, listo = false; const pos = [0, 1, 2];
    const cajas = pos.map(i => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Cajita"); b.innerHTML = "<span>💗</span><b>🎁</b>"; mesa.appendChild(b); return b; });
    const acomoda = () => cajas.forEach((b, i) => b.style.left = pos[i] * 34 + "%");
    const ver = (i, si) => cajas[i].classList.toggle("abre", si);
    acomoda();
    ir.onclick = () => {
      ir.hidden = true; listo = false; cajas.forEach((b, i) => { b.classList.toggle("tiene", i === con); ver(i, false); }); ver(con, true); msg.textContent = "Aquí está… no lo pierdas de vista.";
      setTimeout(() => {
        ver(con, false); msg.textContent = "Bailan las cajitas…"; let k = 0; const total = 5 + ronda * 2;
        const paso = () => {
          if (k++ >= total) { listo = true; msg.textContent = "¿Dónde quedó? Toca una cajita."; return; }
          const a = Math.floor(Math.random() * 3), c = (a + 1 + Math.floor(Math.random() * 2)) % 3; [pos[a], pos[c]] = [pos[c], pos[a]]; acomoda(); setTimeout(paso, 520 - ronda * 90);
        };
        setTimeout(paso, 400);
      }, 1300);
    };
    cajas.forEach((b, i) => b.onclick = () => {
      if (!listo) return; ver(i, true);
      if (i !== con) { msg.textContent = "Casi, mi niña. Prueba otra cajita, yo te espero."; return; }
      listo = false; msg.textContent = PREMIOS[ronda]; ronda = (ronda + 1) % 3; ir.textContent = ronda ? "💝 Otra ronda" : "💝 Jugar de nuevo"; ir.hidden = false;
      if (navigator.vibrate) navigator.vibrate(60);
    });
    return g;
  }
  function cambia() {
    if (!document.body.textContent.includes("La búsqueda escondida")) return;
    const media = [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "🧦");
    if (!media || !media.parentElement.textContent.includes("🎁")) return;
    const caja = media.parentElement.parentElement;
    if (caja.dataset.d20) return;
    caja.dataset.d20 = "1"; caja.style.display = "none"; caja.after(juego());
    [...caja.parentElement.children].forEach(n => { if (n !== caja && /minijuego/i.test(n.textContent) && !n.querySelector("button")) n.style.display = "none"; });
  }
  new MutationObserver(cambia).observe(document.documentElement, { childList: true, subtree: true });
  cambia();
})();
