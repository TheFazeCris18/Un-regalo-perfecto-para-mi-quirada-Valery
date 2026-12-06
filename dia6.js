/*
 * DÍA 6 · La caja que guarda luz  (versión base: solo animaciones; el contraste se afina después)
 *
 * Se añade a window.ValeryFX, igual que los días 2–5:
 *   coreEffect  "cajaLuz"      → 🎁 caja 3D que giras con el dedo; al tocarla tiembla, vuela la tapa, sale una columna de
 *                                 luz y orbes de luz con frases; al abrirlos todos aparece el corazón de luz final
 *   propEffects "velas"        → 🕯️ cinco velitas que se encienden una a una (una frase por vela) y se pueden soplar
 *               "tarjetas"     → 🎀 un mazo atado con lazo: se desata y cada tarjeta se voltea y revela una frase
 *               "luciernagas"  → 🪄 luciérnagas que siguen tu dedo y forman un corazón al tocar
 *               "prisma"       → 💎 un cristal que parte la luz en colores; al tocarlo revela frases y un arcoíris
 *   guestEffect "zooble"       → Zooble te dice piropos “a su manera”, uno por toque (con voz del navegador, silenciable)
 *
 * Todos los textos se editan en content.js, día 6, propiedad "effects".
 * Sin Three.js: todo es CSS 3D + lienzo 2D + DOM, funciona sin conexión.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const TAU = Math.PI * 2;
  const REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const COLS = ["#ffd98a", "#ff8fc7", "#fff4dd", "#9fe9ff", "#c3a6ff", "#ffb86b"];

  /* ------------------------------------------------------------ textos por defecto (se editan en content.js) */
  const DEF = {
    orbes: ["Esta caja no guardaba un objeto: guardaba lo que siento cuando te veo sonreír.", "Hay personas que iluminan una habitación; tú iluminas hasta los días más cansados.", "Si la luz tuviera un nombre, sería el tuyo, mi querida Valery.", "Contigo aprendí que lo sencillo también puede ser lo más bonito.", "Tu voz es mi calma, y tu risa, mi parte favorita del día.", "Gracias por quedarte, por confiar en mí y por dejarme quererte.", "Cada vez que pienso en ti, algo dentro de mí se enciende."],
    cajaFinal: "Esta caja guardaba luz, y esa luz eres tú. Feliz día 6, mi enamorada. ♥",
    velas: ["Una vela por tu sonrisa, que me cambia el día.", "Una por tu mirada, donde me encantaría perderme.", "Una por tu ternura, que se siente aunque no la digas.", "Una por los días de estudio que a tu lado se vuelven más ligeros.", "Y una más por ti, simplemente por ser tú."],
    velasFinal: "Cinco velitas encendidas y mil razones más para quererte. Pide un deseo, mi querida Valery; yo ya pedí el mío: seguir a tu lado.",
    tarjetas: ["Eres la persona con la que mi corazón se siente en casa.", "Hay promesas pequeñas que quiero cumplirte cada día: abrazarte fuerte, escucharte con calma y cuidarte siempre.", "Gracias por tu cariño, por tus detalles y por tu forma de ser.", "Si pudiera elegir de nuevo, te elegiría otra vez, y otra vez más.", "Que nunca te falten abrazos, risas ni motivos para sonreír.", "Te quiero hoy, te querré mañana y pasado también."],
    tarjetasFinal: "El lazo vuelve a su lugar: todo esto va envuelto en mi cariño para ti.",
    luciernagas: ["Cada luz es un pensamiento que vuela hacia ti.", "Estas lucecitas me recuerdan a ti: pequeñas, brillantes e imposibles de ignorar.", "Contigo hasta la noche más oscura tiene estrellas.", "Mi corazón también se enciende cuando apareces.", "Aquí dentro cabe todo lo que siento por ti, y todavía sobra.", "Que cada luz te recuerde cuánto te quiero, mi bella niña."],
    luciernagasFinal: "Mil luces, un solo corazón, y todo por ti.",
    prisma: ["La luz blanca esconde todos los colores, igual que tú escondes mil cosas bonitas.", "Tú eres mi arcoíris después de los días grises.", "Hay colores que solo existen cuando tú sonríes.", "Contigo todo tiene más brillo, hasta lo cotidiano.", "Un cristal, siete colores y una sola razón: tú."],
    prismaFinal: "Si el amor tuviera color, tendría todos los que acabas de ver. Y todos llevan tu nombre.",
    zooble: ["Mira, no soy de decir cosas bonitas. Pero eres de las pocas personas que me hacen querer intentarlo.", "Sí, te estoy mirando. Es que sonríes y se me descoloca algo… no me preguntes qué.", "Técnicamente soy un montón de piezas que no encajan. Contigo, todas encajan raro, pero bien.", "Él me pidió que te dijera algo lindo. Le dije que no… y aquí estoy, diciéndolo.", "Eres preciosa. No lo voy a repetir una tercera vez. Bueno, quizá sí.", "Si la caja guarda luz, tú eres quien la enciende.", "Dicen que soy gruñón. Contigo se me olvida.", "Cuídate mucho, ¿sí? Y sonríe más, que te queda increíble.", "Última frase: te quiere muchísimo. Yo solo soy el mensajero, con las piezas muy confundidas."]
  };
  const T = (fx, k) => (fx && Array.isArray(fx[k]) && fx[k].length ? fx[k] : fx && typeof fx[k] === "string" && fx[k] ? fx[k] : DEF[k]);

  /* ------------------------------------------------------------ sonido (Web Audio, sin archivos) */
  let ac = null, mute = false, nbuf = null;
  function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { ac = null; } return ac; }
  function tono(f, t0, d, tipo, v, f2) {
    if (mute) return; const a = audio(); if (!a) return;
    try { const t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain(); o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .06, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .05); } catch (e) {}
  }
  function ruido(t0, d, f1, f2, v, tipo) {
    if (mute) return; const a = audio(); if (!a) return;
    try { if (!nbuf) { nbuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const dd = nbuf.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1; }
      const t = a.currentTime + t0, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = nbuf; f.type = tipo || "bandpass"; f.frequency.setValueAtTime(f1, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .25); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, Math.random()); s.stop(t + d + .05); } catch (e) {}
  }
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
  const campanita = (i) => { const f = PENTA[i % PENTA.length]; tono(f, 0, 1.4, "sine", .07); tono(f * 2, 0, .8, "sine", .025); };
  const arpegio = () => PENTA.slice(0, 7).forEach((f, i) => tono(f, i * .07, 1, "sine", .05));
  const whoosh = () => ruido(0, 1, 300, 3200, .18);
  const chasquido = () => { ruido(0, .12, 2500, 900, .12, "highpass"); tono(900, 0, .14, "triangle", .05, 300); };

  /* ------------------------------------------------------------ capa a pantalla completa */
  let capa = null, limp = [];
  const alCerrar = (fn) => limp.push(fn);
  function esperar(ov, fn, ms) { const id = setTimeout(() => { if (capa && capa.ov === ov) fn(); }, ms); alCerrar(() => clearTimeout(id)); }
  function abrirCapa(clase, aria) {
    cerrarCapa(true);
    const ov = el("div", "d6-ov " + clase); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", aria);
    const x = el("button", "d6-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "Cerrar"); x.addEventListener("click", (e) => { e.stopPropagation(); cerrarCapa(); });
    const sn = el("button", "d6-snd", mute ? "🔇" : "🔊"); sn.type = "button"; sn.setAttribute("aria-label", "Sonido");
    sn.addEventListener("click", (e) => { e.stopPropagation(); mute = !mute; sn.textContent = mute ? "🔇" : "🔊"; if (mute && window.speechSynthesis) window.speechSynthesis.cancel(); });
    ov.append(x, sn); document.body.appendChild(ov); document.documentElement.classList.add("d6-activo");
    capa = { ov }; limp = []; audio(); requestAnimationFrame(() => ov.classList.add("in")); return ov;
  }
  function cerrarCapa(rapido) {
    if (!capa) return; const o = capa.ov; capa = null; limp.forEach((f) => { try { f(); } catch (e) {} }); limp = [];
    document.documentElement.classList.remove("d6-activo");
    if (rapido) o.remove(); else { o.classList.remove("in"); o.classList.add("sale"); setTimeout(() => o.remove(), 600); }
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && capa) { e.stopImmediatePropagation(); cerrarCapa(); } }, true);

  /* texto grande que cambia con fundido */
  function narrador(ov) { const p = el("p", "d6-frase"); p.setAttribute("aria-live", "polite"); ov.appendChild(p); return (t) => { p.classList.remove("on"); void p.offsetWidth; p.textContent = t; p.style.visibility = t ? "" : "hidden"; if (t) p.classList.add("on"); }; }

  /* partículas de luz (chispas brillantes) */
  function sistema() {
    const P = [];
    return {
      burst(x, y, n, cols, v, g) { for (let i = 0; i < n; i++) { if (P.length > 900) break; const a = rnd(0, TAU), s = rnd(.2, 1) * (v || 200); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.8, 1.7), m: 1.7, c: pick(cols || COLS), s: rnd(1.5, 3.2), g: g == null ? 60 : g }); } },
      rise(x, y, c) { if (P.length < 900) P.push({ x, y, vx: rnd(-14, 14), vy: -rnd(18, 55), life: rnd(2, 4), m: 4, c: c || pick(COLS), s: rnd(1, 2.6), g: -6 }); },
      draw(cx, dt) {
        cx.globalCompositeOperation = "lighter";
        for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.life -= dt; if (p.life <= 0) { P.splice(i, 1); continue; }
          p.vx *= Math.pow(.985, dt * 60); p.vy = p.vy * Math.pow(.985, dt * 60) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          const al = clamp(p.life / p.m * 1.8, 0, 1); cx.globalAlpha = al * .35; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.s * 3, 0, TAU); cx.fill(); cx.globalAlpha = al; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, TAU); cx.fill(); }
        cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
      }
    };
  }
  function lienzo(ov, paso) {
    const cv = el("canvas", "d6-fx"); ov.insertBefore(cv, ov.firstChild); const cx = cv.getContext("2d");
    const S = { W: 0, H: 0, dpr: 1, cv, cx, ptr: { x: 0, y: 0, in: false }, sys: sistema() };
    const med = () => { S.dpr = Math.min(window.devicePixelRatio || 1, 2); S.W = ov.clientWidth; S.H = ov.clientHeight; cv.width = Math.round(S.W * S.dpr); cv.height = Math.round(S.H * S.dpr); };
    med(); window.addEventListener("resize", med); let raf = 0, last = 0, vivo = true;
    const loop = (ts) => { if (!vivo) return; raf = requestAnimationFrame(loop); const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; cx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); cx.clearRect(0, 0, S.W, S.H); paso(cx, dt, ts / 1000, S); };
    raf = requestAnimationFrame(loop); alCerrar(() => { vivo = false; cancelAnimationFrame(raf); window.removeEventListener("resize", med); });
    ov.addEventListener("pointermove", (e) => { const r = ov.getBoundingClientRect(); S.ptr.x = e.clientX - r.left; S.ptr.y = e.clientY - r.top; S.ptr.in = true; });
    return S;
  }
  const HEART_SVG = '<svg viewBox="0 0 100 90" aria-hidden="true"><defs><linearGradient id="d6g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".5" stop-color="#ff8fc7"/><stop offset="1" stop-color="#ff5e97"/></linearGradient></defs><path d="M50 84C10 56 2 34 14 18 26 4 44 10 50 26 56 10 74 4 86 18 98 34 90 56 50 84Z" fill="url(#d6g)"/></svg>';

  /* =====================================================================
     1. 🎁 LA CAJA DE LUZ (cuadrito central)
     ===================================================================== */
  function cubo(w, h, d, cls) {
    const c = el("div", "d6-cubo " + cls); c.style.cssText = `--w:${w}px;--h:${h}px;--d:${d}px`;
    ["f", "b", "l", "r", "t", "u"].forEach((k) => c.appendChild(el("i", "d6-cara " + k))); return c;
  }
  FX.cajaLuz = function (fx) {
    fx = fx || {}; const frases = T(fx, "orbes"), final = T(fx, "cajaFinal");
    const ov = abrirCapa("d6-caja", "La caja de luz");
    const w = el("div", "", '<div class="d6-escena"><div class="d6-haz"></div><div class="d6-suelo"></div><div class="d6-caja3d"></div><div class="d6-hit" role="button" tabindex="0" aria-label="Girar o abrir la caja"></div></div>' +
      '<div class="d6-orbes"></div><p class="d6-pista">Gira la caja con el dedo… y tócala para abrirla ✨</p><div class="d6-tarjeta" aria-live="polite"></div>' +
      '<div class="d6-final">' + HEART_SVG + '<p></p></div><div class="d6-btns"><button type="button" class="d6-btn">🎁 Volver a cerrar la caja</button></div>');
    ov.appendChild(w);
    const escena = w.querySelector(".d6-escena"), caja = w.querySelector(".d6-caja3d"), hit = w.querySelector(".d6-hit"), haz = w.querySelector(".d6-haz"), orbesBox = w.querySelector(".d6-orbes");
    const tarj = w.querySelector(".d6-tarjeta"), fin = w.querySelector(".d6-final"), pista = w.querySelector(".d6-pista"), btns = w.querySelector(".d6-btns");
    const tapa = el("div", "d6-tapa"); tapa.appendChild(cubo(186, 40, 186, "lid"));
    const lazo = el("div", "d6-lazo", '<i class="t1"></i><i class="t2"></i><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i><i class="k"></i>'); lazo.style.top = "-30px"; tapa.appendChild(lazo);
    caja.append(cubo(170, 112, 170, "base"), tapa);
    w.querySelector(".d6-btn").addEventListener("click", () => FX.cajaLuz(fx));
    let ry = -32, rx = -20, vr = 24, drag = null, moved = 0, abierta = false, orbes = [], restantes = 0, tAbre = 0, enFinal = false, tFuego = 0;
    const ajusta = (S) => { escena.style.transform = `scale(${clamp(Math.min(S.W / 460, S.H / 640), .62, 1.25)})`; escena.style.top = (S.H < S.W ? 62 : 60) + "%"; };

    const S = lienzo(ov, (cx, dt, t, S) => {
      ajusta(S);
      if (!drag) ry += vr * dt * (abierta ? .6 : 1);
      caja.style.transform = `translateY(${Math.sin(t * 1.6) * 5}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      if (Math.random() < (abierta ? .3 : .2)) S.sys.rise(S.W * rnd(.1, .9), S.H + 6, pick(COLS));
      if (abierta) { const base = escena.getBoundingClientRect(); const bx = base.left, by = base.top; if (Math.random() < .6) S.sys.rise(bx + rnd(-60, 60), by - 40, "#fff0b8"); }
      // órbitas de los orbes
      const cx0 = S.W / 2, cy0 = S.H * .3, ox = Math.min(S.W * .4, 300), oy = Math.min(S.H * .14, 110), by = escena.getBoundingClientRect().top - 60;
      orbes.forEach((o, i) => {
        if (o.abierto) return; const p = easeOut((t - o.t0) / 1.6); if (p <= 0) { o.el.style.opacity = 0; return; }
        const a = o.a + t * o.v, tx = cx0 + Math.cos(a) * ox, ty = cy0 + Math.sin(a) * oy + Math.sin(t * 1.3 + i) * 10, z = (Math.sin(a) + 1) / 2;
        const x = cx0 + (tx - cx0) * p, y = by + (ty - by) * p; o.x = x; o.y = y;
        o.el.style.opacity = p; o.el.style.zIndex = Math.round(z * 10); o.el.style.transform = `translate(${x}px,${y}px) scale(${(.75 + z * .45) * (.3 + .7 * p)})`;
      });
      if (enFinal) { tFuego -= dt; if (tFuego <= 0) { tFuego = rnd(.5, 1.1); S.sys.burst(rnd(S.W * .15, S.W * .85), rnd(S.H * .12, S.H * .45), 46, COLS, 190, 70); if (!mute) tono(rnd(500, 900), 0, .5, "sine", .03, 200); } }
      S.sys.draw(cx, dt);
    });
    // girar con el dedo; un toque (sin arrastrar) abre
    hit.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, ry, rx }; moved = 0; try { hit.setPointerCapture(e.pointerId); } catch (_) {} });
    hit.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); ry = drag.ry + dx * .6; rx = clamp(drag.rx + dy * .25, -50, -4); });
    const suelta = () => { if (drag && moved < 8 && !abierta) abrir(); drag = null; };
    hit.addEventListener("pointerup", suelta); hit.addEventListener("pointercancel", () => { drag = null; });
    hit.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !abierta) { e.preventDefault(); abrir(); } });

    function abrir() {
      abierta = true; pista.classList.add("off"); rx = -22;
      caja.classList.add("tiembla"); ruido(0, .9, 90, 180, .3, "lowpass"); tono(110, 0, .9, "sine", .12, 70); for (let i = 0; i < 6; i++) tono(300 + i * 90, .1 * i, .3, "triangle", .03);
      esperar(ov, () => {
        caja.classList.remove("tiembla"); tapa.classList.add("vuela"); haz.classList.add("on"); escena.classList.add("abierta"); whoosh(); arpegio();
        const r = escena.getBoundingClientRect(); S.sys.burst(r.left, r.top - 50, 90, COLS, 330, 120);
        ov.style.transition = "none"; ov.style.filter = "brightness(1.8)"; setTimeout(() => { ov.style.transition = "filter 1s"; ov.style.filter = ""; }, 60);
      }, 900);
      esperar(ov, lanzar, 1900);
    }
    function lanzar() {
      restantes = frases.length;
      frases.forEach((txt, i) => {
        const b = el("button", "d6-orbe", i % 2 ? "✦" : "✧"); b.type = "button"; b.setAttribute("aria-label", "Abrir una luz"); orbesBox.appendChild(b);
        const o = { el: b, a: i / frases.length * TAU, v: .2, t0: 0, x: 0, y: 0, abierto: false }; orbes.push(o);
        b.addEventListener("click", () => {
          if (o.abierto) return; o.abierto = true; b.classList.add("abierta"); campanita(i); S.sys.burst(o.x, o.y, 36, COLS, 160, 30);
          tarj.innerHTML = txt + "<small>luz " + (frases.length - restantes + 1) + " de " + frases.length + "</small>"; tarj.classList.add("on");
          if (--restantes === 0) esperar(ov, mostrarFinal, 4200);
        });
      });
      // reloj del lienzo
      const ahora = performance.now() / 1000; orbes.forEach((o, i) => { o.t0 = ahora + i * .22; });
      tarj.innerHTML = "Toca cada luz para abrirla ✨"; tarj.classList.add("on");
    }
    function mostrarFinal() {
      tarj.classList.remove("on"); escena.classList.add("fin"); fin.querySelector("p").textContent = final; fin.classList.add("on"); btns.classList.add("on"); enFinal = true; arpegio(); whoosh();
      S.sys.burst(S.W / 2, S.H * .35, 140, COLS, 380, 90);
    }
  };

  /* =====================================================================
     2. 🕯️ LAS VELITAS
     ===================================================================== */
  FX.velas = function (fx) {
    fx = fx || {}; const frases = T(fx, "velas"), final = T(fx, "velasFinal");
    const ov = abrirCapa("d6-ov-velas", "Las velitas");
    const cols = [["#ffd1e1", "#e68fb2", "rgba(255,150,190,.4)", 150], ["#fff1c9", "#e9c36a", "rgba(255,214,140,.4)", 190], ["#e6dcff", "#a994e6", "rgba(190,160,255,.4)", 130], ["#d3fff0", "#6fd9b4", "rgba(120,230,190,.35)", 175], ["#ffe4cf", "#f0a36a", "rgba(255,170,110,.4)", 150]];
    const wrap = el("div", "d6-velas"); const fila = el("div", "d6-fila"); wrap.appendChild(fila);
    const vel = frases.slice(0, 5).map((_, i) => { const c = cols[i % 5], b = el("button", "d6-vela", '<i class="d6-llama"></i><i class="d6-mecha"></i><i class="d6-cuerpo"></i><i class="d6-plato"></i>'); b.type = "button"; b.setAttribute("aria-label", "Encender la vela " + (i + 1));
      b.style.cssText = `--c1:${c[0]};--c2:${c[1]};--glow:${c[2]};--h:${c[3]}px`; fila.appendChild(b); return b; });
    ov.appendChild(wrap); const decir = narrador(ov); const pista = el("p", "d6-pista", "Enciende cada velita 🕯️"); ov.appendChild(pista);
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">💨 Soplar las velas</button>'); ov.appendChild(btns);
    let on = 0, completa = false;
    const S = lienzo(ov, (cx, dt, t, S) => { vel.forEach((v) => { if (v.classList.contains("on") && Math.random() < .35) { const r = v.getBoundingClientRect(); S.sys.rise(r.left + r.width / 2 + rnd(-4, 4), r.top - 6, "#ffcf7a"); } }); if (completa && Math.random() < .5) S.sys.rise(rnd(0, S.W), S.H + 4, pick(COLS)); S.sys.draw(cx, dt); });
    vel.forEach((v, i) => v.addEventListener("click", () => {
      if (v.classList.contains("on")) return; v.classList.add("on"); on++; wrap.style.setProperty("--luz", on / vel.length); pista.classList.add("off");
      chasquido(); campanita(i * 2); const r = v.getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top, 22, ["#ffd36b", "#ff9a3c", "#fff4dd"], 110, 20); decir(frases[i]);
      if (on === vel.length) esperar(ov, () => { completa = true; wrap.classList.add("completa"); decir(final); arpegio(); btns.classList.add("on"); S.sys.burst(S.W / 2, S.H * .4, 120, COLS, 300, 70); }, 2600);
    }));
    btns.querySelector("button").addEventListener("click", () => {
      whoosh(); completa = false; wrap.classList.remove("completa"); btns.classList.remove("on");
      vel.forEach((v) => { v.classList.remove("on"); const h = el("i", "d6-humo"); v.appendChild(h); setTimeout(() => h.remove(), 2100); }); on = 0; wrap.style.setProperty("--luz", 0);
      decir("Pide un deseo… y vuelve a encenderlas cuando quieras."); pista.classList.remove("off");
    });
  };

  /* =====================================================================
     3. 🎀 EL LAZO Y LAS TARJETAS
     ===================================================================== */
  FX.tarjetas = function (fx) {
    fx = fx || {}; const frases = T(fx, "tarjetas"), final = T(fx, "tarjetasFinal"), n = frases.length;
    const ov = abrirCapa("d6-tarj", "El lazo y las tarjetas");
    const mesa = el("div", "d6-mesa"); const mazo = el("div", "d6-mazo"); mesa.appendChild(mazo);
    const cartas = frases.map((txt, i) => { const c = el("div", "d6-carta", '<div class="d6-ci"><div class="d6-cc fr">✦</div><div class="d6-cc re">' + txt + "</div></div>");
      const rot = (i - n / 2) * 1.2 + rnd(-1.5, 1.5); c.style.setProperty("--rot", rot + "deg"); c.style.setProperty("--ox", rnd(-3, 3) + "px"); c.style.setProperty("--oy", (n - i) * -1.5 + "px"); c.style.setProperty("--z", String(n - i)); mazo.appendChild(c); return c; });
    mazo.appendChild(el("div", "d6-cinta-v")); mazo.appendChild(el("div", "d6-cinta-h")); mazo.appendChild(el("div", "d6-lz", '<i class="t1"></i><i class="t2"></i><i class="a"></i><i class="b"></i><i class="k"></i>'));
    ov.appendChild(mesa); const decir = narrador(ov); const pista = el("p", "d6-pista", "Toca el lazo para desatarlo 🎀"); ov.appendChild(pista);
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn">🎀 Volver a atar el lazo</button>'); ov.appendChild(btns); btns.querySelector("button").addEventListener("click", (e) => { e.stopPropagation(); FX.tarjetas(fx); });
    let suelto = false, idx = 0, actual = -1, archivadas = 0, bloq = false;
    const S = lienzo(ov, (cx, dt, t, S) => { if (Math.random() < .25) S.sys.rise(rnd(0, S.W), S.H + 4, pick(COLS)); S.sys.draw(cx, dt); });
    const alArco = (i) => {
      const c = cartas[i], k = archivadas++, W = ov.clientWidth, H = ov.clientHeight, sp = Math.min(W * .84 / n, 78), x = (k - (n - 1) / 2) * sp, y = -H * .54 + 62 + Math.abs(k - (n - 1) / 2) * 5;
      c.classList.add("arco"); c.style.setProperty("--ox", x + "px"); c.style.setProperty("--oy", y + "px"); c.style.setProperty("--sc", ".26"); c.style.setProperty("--rot", (k - (n - 1) / 2) * 6 + "deg"); whoosh();
    };
    const revela = (i) => { const c = cartas[i], H = ov.clientHeight; c.style.setProperty("--ox", "0px"); c.style.setProperty("--oy", -H * .02 + "px"); c.style.setProperty("--sc", "1.12"); c.style.setProperty("--rot", rnd(-2, 2) + "deg"); c.style.setProperty("--z", "100"); c.classList.add("gira"); campanita(i); S.sys.burst(S.W / 2, S.H * .5, 30, COLS, 170, 30); decir(""); };
    mesa.addEventListener("click", () => {
      if (bloq) return;
      if (!suelto) { suelto = true; mesa.classList.add("suelto"); pista.classList.add("off"); whoosh(); arpegio(); S.sys.burst(S.W / 2, S.H * .5, 70, COLS, 260, 90); bloq = true; setTimeout(() => { bloq = false; if (capa && capa.ov === ov) { pista.textContent = "Toca para ver la primera tarjeta"; pista.classList.remove("off"); } }, 1100); return; }
      pista.classList.add("off");
      if (actual >= 0) { alArco(actual); actual = -1; bloq = true; setTimeout(() => { bloq = false; if (idx < n) { actual = idx; revela(idx++); } else cierra(); }, 600); return; }
      if (idx < n) { actual = idx; revela(idx++); } else cierra();
    });
    function cierra() { decir(final); btns.classList.add("on"); arpegio(); S.sys.burst(S.W / 2, S.H * .45, 120, COLS, 320, 80); }
  };

  /* =====================================================================
     4. 🪄 LUCIÉRNAGAS
     ===================================================================== */
  FX.luciernagas = function (fx) {
    fx = fx || {}; const frases = T(fx, "luciernagas"), final = T(fx, "luciernagasFinal");
    const ov = abrirCapa("d6-ov luci", "Las luciérnagas"); const decir = narrador(ov);
    const cont = el("div", "d6-cont", "✨ luces 0/" + frases.length); const pista = el("p", "d6-pista", "Mueve el dedo: las luces te siguen. Toca para que formen un corazón 💛"); ov.append(cont, pista);
    const N = window.innerWidth < 700 ? 80 : 130, F = [];
    for (let i = 0; i < N; i++) F.push({ x: rnd(0, innerWidth), y: rnd(0, innerHeight), vx: rnd(-20, 20), vy: rnd(-20, 20), ph: rnd(0, TAU), s: rnd(1.3, 2.8), tx: 0, ty: 0, sk: i % 3 === 0 ? rnd(.5, .95) : 1, c: pick(["#fff0a8", "#ffe28a", "#cfffb0", "#ffd0e8"]) });
    let forma = false, hechas = 0, enfria = false;
    const S = lienzo(ov, (cx, dt, t, S) => {
            F.forEach((f, i) => {
        if (forma) { const ax = (f.tx - f.x) * 7 - f.vx * 2.6, ay = (f.ty - f.y) * 7 - f.vy * 2.6; f.vx += ax * dt; f.vy += ay * dt; }
        else {
          f.vx += Math.cos(f.ph + t * .8) * 34 * dt; f.vy += Math.sin(f.ph * 1.3 + t * .9) * 34 * dt;
          if (S.ptr.in) { const dx = S.ptr.x - f.x, dy = S.ptr.y - f.y, d = Math.hypot(dx, dy) + 1; if (d < 340) { const a = 110 / (d * .02 + 1); f.vx += dx / d * a * dt; f.vy += dy / d * a * dt; } }
          f.vx *= Math.pow(.992, dt * 60); f.vy *= Math.pow(.992, dt * 60); const sp = Math.hypot(f.vx, f.vy); if (sp > 150) { f.vx *= 150 / sp; f.vy *= 150 / sp; }
          if (f.x < -20) f.x = S.W + 20; if (f.x > S.W + 20) f.x = -20; if (f.y < -20) f.y = S.H + 20; if (f.y > S.H + 20) f.y = -20;
        }
        f.x += f.vx * dt; f.y += f.vy * dt;
        const br = .45 + .55 * Math.abs(Math.sin(t * 2 + f.ph)); cx.globalCompositeOperation = "lighter";
        cx.globalAlpha = br * .22; cx.fillStyle = f.c; cx.beginPath(); cx.arc(f.x, f.y, f.s * 5, 0, TAU); cx.fill(); cx.globalAlpha = br * .5; cx.beginPath(); cx.arc(f.x, f.y, f.s * 2.2, 0, TAU); cx.fill(); cx.globalAlpha = br; cx.fillStyle = "#fffbe6"; cx.beginPath(); cx.arc(f.x, f.y, f.s * .8, 0, TAU); cx.fill();
        // cuerpo oscuro y alitas que aletean, orientados según el vuelo
        const ang = Math.atan2(f.vy, f.vx), fl = Math.sin(t * 38 + f.ph) * .5 + .5, L = f.s * 2.6;
        cx.save(); cx.translate(f.x, f.y); cx.rotate(ang); cx.globalCompositeOperation = "source-over";
        cx.globalAlpha = .5; cx.fillStyle = "#2a2010"; cx.beginPath(); cx.ellipse(-L * .75, 0, L * .4, f.s * .4, 0, 0, TAU); cx.fill();
        cx.globalAlpha = .55; cx.fillStyle = "#dff4ff"; cx.beginPath(); cx.ellipse(-L * .3, -f.s * (.8 + fl * .9), L * .5, f.s * .45, -.5, 0, TAU); cx.fill(); cx.beginPath(); cx.ellipse(-L * .3, f.s * (.8 + fl * .9), L * .5, f.s * .45, .5, 0, TAU); cx.fill();
        cx.restore(); cx.globalCompositeOperation = "lighter";
      });
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; S.sys.draw(cx, dt);
    });
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return; S.ptr.x = e.clientX; S.ptr.y = e.clientY; S.ptr.in = true; if (forma || enfria || hechas >= frases.length + 1) return;
      forma = true; pista.classList.add("off"); const k = Math.min(S.W, S.H) * .021, hx = S.W / 2, hy = S.H * .4; F.forEach((f, i) => { const a = i / N * TAU; f.tx = hx + 16 * Math.pow(Math.sin(a), 3) * k * f.sk; f.ty = hy - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k * f.sk; });
      arpegio(); whoosh(); const i = hechas++; cont.textContent = "✨ luces " + Math.min(hechas, frases.length) + "/" + frases.length;
      decir(i < frases.length ? frases[i] : final);
      setTimeout(() => { if (!(capa && capa.ov === ov)) return; forma = false; enfria = true; F.forEach((f) => { const a = rnd(0, TAU), s = rnd(60, 160); f.vx = Math.cos(a) * s; f.vy = Math.sin(a) * s; }); S.sys.burst(S.W / 2, S.H * .4, 60, COLS, 240, 40); setTimeout(() => { enfria = false; }, 700);
        if (hechas === frases.length) setTimeout(() => { if (capa && capa.ov === ov) { decir(final); pista.textContent = "Toca otra vez para repetir la última luz"; pista.classList.remove("off"); } }, 2600); }, 4200);
    });
  };

  /* =====================================================================
     5. 💎 EL PRISMA
     ===================================================================== */
  FX.prisma = function (fx) {
    fx = fx || {}; const frases = T(fx, "prisma"), final = T(fx, "prismaFinal");
    const ov = abrirCapa("d6-ov pris", "El prisma"); const decir = narrador(ov);
    const cont = el("div", "d6-cont", "💎 colores 0/" + frases.length); const pista = el("p", "d6-pista", "Mueve el dedo para abrir la luz. Toca el cristal ✨"); ov.append(cont, pista);
    const RAYOS = ["#ff4d6d", "#ff9a3c", "#ffe14d", "#5ee08a", "#4dc9ff", "#6a7bff", "#c06bff"];
    let rot = 0, pulso = 0, hechas = 0, arco = 0;
    const S = lienzo(ov, (cx, dt, t, S) => {
      const W = S.W, H = S.H, px = W * .5, py = H * .44, r = Math.min(W, H) * .15, nx = S.ptr.in ? S.ptr.x / W : .5, ny = S.ptr.in ? S.ptr.y / H : .4;
      rot += dt * .9; pulso = Math.max(0, pulso - dt * 1.6);
      cx.globalCompositeOperation = "lighter";
      // haz blanco de entrada
      const gy = cx.createLinearGradient(0, 0, px - r, 0); gy.addColorStop(0, "rgba(255,255,255,0)"); gy.addColorStop(1, "rgba(255,255,255," + (.75 + pulso * .25) + ")");
      cx.strokeStyle = gy; cx.lineWidth = 8 + pulso * 8; cx.lineCap = "round"; cx.beginPath(); cx.moveTo(0, py + H * .08); cx.lineTo(px - r * .6, py + 2); cx.stroke();
      // abanico de colores
      const spread = .1 + ny * .22 + pulso * .12, base = (nx - .5) * .5 - .04;
      const L = Math.hypot(W, H) * 1.2, ox = px + r * .55, banda = spread / 3;
      RAYOS.forEach((c, k) => { const a0 = base + (k - 3) * banda - banda * .5, a1 = a0 + banda * .98, wv = .5 + .5 * Math.sin(t * 2 + k);
        const g = cx.createLinearGradient(ox, py, ox + Math.cos(base) * W * .95, py + Math.sin(base) * W * .95); g.addColorStop(0, c); g.addColorStop(.75, c + "99"); g.addColorStop(1, "rgba(0,0,0,0)");
        cx.globalAlpha = .62 + wv * .18 + pulso * .2; cx.fillStyle = g; cx.beginPath(); cx.moveTo(ox, py); cx.lineTo(ox + Math.cos(a0) * L, py + Math.sin(a0) * L); cx.lineTo(ox + Math.cos(a1) * L, py + Math.sin(a1) * L); cx.closePath(); cx.fill();
        cx.globalAlpha = .55; cx.strokeStyle = "rgba(255,255,255,.55)"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(ox, py); cx.lineTo(ox + Math.cos(a0) * L, py + Math.sin(a0) * L); cx.stroke();
        if (Math.random() < .4) { const d = Math.random() * W * .6, am = (a0 + a1) / 2; S.sys.rise(ox + Math.cos(am) * d, py + Math.sin(am) * d, c); } });
      cx.globalAlpha = 1;
      // cristal que gira
      const sx = .55 + .45 * Math.abs(Math.cos(rot)), pts = [[0, -1], [.62, -.38], [.62, .38], [0, 1], [-.62, .38], [-.62, -.38]];
      cx.save(); cx.translate(px, py); cx.scale(sx * (1 + pulso * .12), 1 + pulso * .12); cx.globalCompositeOperation = "source-over";
      const fc = ["rgba(255,255,255,.55)", "rgba(190,220,255,.35)", "rgba(255,200,240,.4)", "rgba(160,200,255,.25)", "rgba(255,255,255,.3)", "rgba(220,190,255,.4)"];
      for (let i = 0; i < 6; i++) { cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(pts[i][0] * r, pts[i][1] * r); cx.lineTo(pts[(i + 1) % 6][0] * r, pts[(i + 1) % 6][1] * r); cx.closePath(); cx.fillStyle = fc[(i + Math.floor(rot * 2)) % 6]; cx.fill(); }
      cx.fillStyle = "rgba(255,255,255,.28)"; cx.beginPath(); pts.forEach((p, i) => cx[i ? "lineTo" : "moveTo"](p[0] * r * .45, p[1] * r * .45)); cx.closePath(); cx.fill();
      cx.strokeStyle = "rgba(255,255,255,.7)"; cx.lineWidth = 1.2; cx.beginPath(); pts.forEach((p) => { cx.moveTo(p[0] * r * .45, p[1] * r * .45); cx.lineTo(p[0] * r, p[1] * r); }); cx.stroke();
      cx.lineJoin = "round"; cx.strokeStyle = "rgba(30,14,70,.85)"; cx.lineWidth = 6; cx.beginPath(); pts.forEach((p, i) => cx[i ? "lineTo" : "moveTo"](p[0] * r, p[1] * r)); cx.closePath(); cx.stroke();
      cx.strokeStyle = "#fff"; cx.lineWidth = 2.4; cx.shadowColor = "#fff"; cx.shadowBlur = 18 + pulso * 30; cx.stroke(); cx.restore();
      cx.shadowBlur = 0;
      // arcoíris final
      if (arco > 0) { arco = Math.min(1, arco + dt * .35); RAYOS.forEach((c, k) => { cx.strokeStyle = c; cx.globalAlpha = .6 * arco; cx.lineWidth = Math.min(W, H) * .035; cx.beginPath(); cx.arc(W / 2, H * .92, W * .46 - k * Math.min(W, H) * .036, Math.PI, Math.PI + Math.PI * arco); cx.stroke(); }); cx.globalAlpha = 1; }
      S.sys.draw(cx, dt);
    });
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return; const r = ov.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, px = S.W * .5, py = S.H * .44, rr = Math.min(S.W, S.H) * .22;
      if (Math.hypot(x - px, y - py) > rr) return; pulso = 1; pista.classList.add("off"); campanita(hechas * 2); S.sys.burst(px, py, 70, RAYOS, 260, 60);
      if (hechas < frases.length) { decir(frases[hechas]); hechas++; cont.textContent = "💎 colores " + hechas + "/" + frases.length; if (hechas === frases.length) esperar(ov, () => { arco = .02; arpegio(); whoosh(); decir(final); }, 3400); }
      else { decir(final); }
    });
  };

  /* =====================================================================
     6. 🧩 ZOOBLE (invitado)
     ===================================================================== */
  let zoo = null, zi = 0;
  FX.zooble = function (fx, guestBtn) {
    fx = fx || {}; const frases = T(fx, "zooble");
    if (guestBtn) { guestBtn.classList.remove("guest-greet"); void guestBtn.offsetWidth; guestBtn.classList.add("guest-greet"); }
    if (!zoo) {
      const img = guestBtn && guestBtn.querySelector("img"), src = img ? img.getAttribute("src") : "media/personajes/cameos/zooble.svg";
      zoo = el("div", "d6-zoo", '<button type="button" class="d6-zoo-x" aria-label="Cerrar a Zooble">✕</button><div class="d6-zoo-av"><img alt="Zooble" src="' + src + '"></div><div class="d6-zoo-t"><b>Zooble</b><p aria-live="polite"></p><small>toca a Zooble para oír otra frase</small></div>');
      zoo.querySelector("img").onerror = function () { this.replaceWith(document.createTextNode("🧩")); };
      zoo.querySelector(".d6-zoo-x").addEventListener("click", () => { zoo.classList.remove("in"); const z = zoo; zoo = null; if (window.speechSynthesis) window.speechSynthesis.cancel(); setTimeout(() => z.remove(), 600); });
      document.body.appendChild(zoo); requestAnimationFrame(() => zoo && zoo.classList.add("in")); zi = 0;
    }
    const txt = frases[zi++ % frases.length]; zoo.querySelector("p").textContent = txt; audio(); tono(330, 0, .18, "square", .03, 260); tono(495, .1, .25, "triangle", .04);
    for (let i = 0; i < 5; i++) { const s = el("i", "d6-zoo-chispa", pick(["✨", "💫", "🧩", "💗", "⭐"])), r = zoo.getBoundingClientRect(); s.style.left = r.left + 40 + rnd(0, 40) + "px"; s.style.top = r.top + 10 + "px"; s.style.setProperty("--dx", rnd(-40, 60) + "px"); document.body.appendChild(s); setTimeout(() => s.remove(), 1500); }
    if (!mute && "speechSynthesis" in window) { try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = "es-PE"; u.pitch = .95; u.rate = 1; window.speechSynthesis.speak(u); } catch (e) {} }
  };

  /* =====================================================================
     7. ESCENA EN REPOSO: el cuadrito central brilla (sin tocar app.js)
     ===================================================================== */
  function decorar(core) {
    if (core.hasAttribute("data-d6")) return; core.setAttribute("data-d6", "1");
    const icono = (core.textContent || "").trim() || "🎁"; core.textContent = "";
    core.append(el("span", "d6-rayos"), el("span", "d6-aro"), el("span", "d6-brillo"), el("span", "d6-emoji", icono));
    [[-14, 6, 15, 0], [96, 0, 12, .7], [102, 52, 16, 1.4], [-18, 60, 11, 2], [88, 96, 14, .3], [8, 104, 12, 1.1], [48, -22, 13, 1.8]].forEach((c, i) => {
      const s = el("span", "d6-chispa", i % 3 === 0 ? "✦" : i % 3 === 1 ? "✧" : "★"); s.style.setProperty("--x", c[0] + "%"); s.style.setProperty("--y", c[1] + "%"); s.style.setProperty("--s", c[2] + "px"); s.style.setProperty("--r", c[3] + "s"); s.style.setProperty("--d", 2 + (i % 3) * .5 + "s"); core.appendChild(s);
    });
    core.appendChild(el("span", "d6-play", "▶"));
  }
  let pend = false;
  const buscar = () => { pend = false; document.querySelectorAll(".scene-day-6 .diorama-core:not([data-d6])").forEach(decorar); };
  const vigilar = () => { if (!pend) { pend = true; requestAnimationFrame(buscar); } };
  if (window.MutationObserver) new MutationObserver(vigilar).observe(document.body, { childList: true, subtree: true });
  vigilar();

  /* utilidades compartidas con los días siguientes (dia7.js las reutiliza; no cambia nada del día 6) */
  FX._d6 = { el, rnd, pick, clamp, TAU, COLS, tono, ruido, campanita, arpegio, whoosh, abrirCapa, cerrarCapa, narrador, lienzo, esperar, alCerrar, audio, silencio: () => mute };

  const prev = FX.stopAll;
  FX.stopAll = function () { cerrarCapa(true); if (zoo) { zoo.remove(); zoo = null; } if (typeof prev === "function") return prev.apply(this, arguments); };
})();
