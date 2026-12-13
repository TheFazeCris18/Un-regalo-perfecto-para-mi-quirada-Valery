/*
 * DÍA 11 · Una charla con Pomni — «El camerino de Pomni»   (VERSIÓN BASE)
 *
 *   Pomni se dibuja aquí mismo con 6 caras (normal, feliz, nerviosa, sonrojada, sorprendida, enamorada): "animo" en cada paso.
 *   Voces opcionales: "voz" en cada paso de la charla y "telonVoz" para el final (si el archivo falta, no suena nada).
 *   coreEffect  "charlaPomni" → 💬 conversación con Pomni con respuestas que Valery elige (cada elección abre otro camino)
 *   propEffects "entrevista"  → 🎙️ Pomni entrevista a Cristhian: tarjetas que se voltean (pregunta / respuesta)
 *               "burbujas"    → 💭 burbujas de pensamiento que suben; al reventarlas dicen lo que él piensa de ella
 *               "dadoTierno"  → 🎲 dado de retos tiernos (cada tirada, un reto distinto)
 *               "telonFinal"  → 🎪 se abre el telón y Pomni lee el mensaje final (pieza final)
 * Todos los textos se editan en content.js > día 11 > "effects". Reutiliza dia6.js: va DESPUÉS de dia10.js en index.html.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia11.js: falta dia6.js"); return; }
  const { el, rnd, pick, tono, campanita, arpegio, whoosh, abrirCapa, narrador, lienzo, esperar, alCerrar, audio } = U;
  const MUSICA = "media/musica/indila-love-story.mp3", VOL = .4;
  const PAL = [["#ff4d6d", "#4d8bff", "#ffd98a"], ["#ff8fc7", "#c3a6ff", "#fff4dd"], ["#ffd23f", "#ff4d6d", "#fff"]];
  const DEF = {
    charla: { inicio: { t: "¡Hola, Valery! Soy Pomni.", op: [["¡Hola!", "fin"]] }, fin: { t: "♥", op: [] } },
    entrevista: [{ p: "¿Qué sientes por Valery?", r: "Que la quiero muchísimo." }],
    burbujas: ["Pienso en ti."], burbujasFinal: "Todas mis burbujas tenían tu nombre. ♥",
    dado: ["Sonríe 😊"], telon: ["Te quiero muchísimo, Valery. ♥"]
  };
  const G = (fx, k) => (fx && fx[k] != null && (fx[k].length || typeof fx[k] === "object") ? fx[k] : DEF[k]);
  /* confeti de papel que cae girando */
  function confeti(ov, n) {
    if (!ov || !ov.isConnected || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < n; i++) {
      const c = el("i", "d11-conf");
      c.style.cssText = `left:${rnd(0, 100)}%;background:${pick(["#ff4d6d", "#4d8bff", "#ffd98a", "#7fe3b0", "#c3a6ff"])};--t:${rnd(2.6, 5)}s;--r:${rnd(0, 1.2)}s;--dx:${rnd(-70, 70) | 0}px`;
      ov.appendChild(c); setTimeout(() => c.remove(), 6500);
    }
  }
  /* decorado propio de cada escena */
  function decorado(clase) {
    const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
    const luces = (cls, n) => `<div class="${cls}">${rep(n, (i) => `<b style="--i:${i % 6}"></b>`)}</div>`;
    const estrellas = (n) => rep(n, () => `<em class="d11-estr" style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(4, 82).toFixed(1)}%;--r:${rnd(0, 3).toFixed(2)}s">✦</em>`);
    const banderas = `<div class="d11-banderas">${rep(14, (i) => `<b style="--c:${["#ff4d6d", "#ffd98a", "#4d8bff"][i % 3]};--i:${i}"></b>`)}</div>`;
    if (clase === "d11-charla") return banderas + `<div class="d11-espejo">${luces("d11-marco", 22)}</div>` + estrellas(14);
    if (clase === "d11-entrev") return `<div class="d11-aire">● EN VIVO</div><div class="d11-onda">${rep(28, (i) => `<b style="--i:${i}"></b>`)}</div>` + estrellas(10);
    if (clase === "d11-burb") return `<div class="d11-luna"></div>` + estrellas(60) + rep(3, (i) => `<div class="d11-nube" style="--i:${i}"></div>`);
    if (clase === "d11-dado") return `<div class="d11-rayos"></div><div class="d11-mesa-juego"></div>` + banderas + estrellas(16);
    return banderas + luces("d11-candilejas", 12) + estrellas(20);
  }
  const conf = (S, n) => { confeti(S.cv.parentNode, (n || 4) * 20); for (let i = 0; i < (n || 4); i++) setTimeout(() => S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.15, .45), 80, pick(PAL), 380, 60), i * 350); };

  /* 🎭 Pomni dibujada con caras distintas: normal, feliz, nerviosa, sonrojada, sorprendida, enamorada */
  const POMNI_SVG = '<svg class="d11-svg" viewBox="0 0 100 122" aria-hidden="true">' +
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
    '<path class="a-nerviosa d11-gota" d="M76 40 Q81 48 76 52 Q71 48 76 40Z" fill="#8fd3ff" stroke="#fff" stroke-width="1"/></svg>';
  const ANIMOS = ["normal", "feliz", "nerviosa", "sonrojada", "sorprendida", "enamorada"];
  function pomni(fx, clase, animo) {
    const img = fx && fx.pomniImagen, n = el("div", clase, img ? `<img src="${img}" alt="Pomni">` : POMNI_SVG);
    n.dataset.animo = ANIMOS.includes(animo) ? animo : "normal"; n.setAttribute("role", "img"); n.setAttribute("aria-label", "Pomni"); return n;
  }
  /* 🎙️ voz grabada (opcional): si el archivo no existe, no pasa nada */
  let vozA = null;
  function voz(src) {
    try { if (vozA) vozA.pause(); vozA = null; if (!src || U.silencio()) return; const a = new Audio(src); vozA = a;
      a.addEventListener("play", () => { if (musa) musa.volume = .08; }); a.addEventListener("ended", () => { if (musa) musa.volume = VOL; });
      a.addEventListener("error", () => { if (musa) musa.volume = VOL; }); a.play().catch(() => {}); alCerrar(() => { a.pause(); if (musa) musa.volume = VOL; });
    } catch (e) {}
  }

  /* 🎵 música suave de fondo (content.js > día 11 > effects > "musica") */
  let musa = null;
  function musica(fx) {
    try {
      const src = fx && fx.musica && !/musica-suave/.test(fx.musica) ? fx.musica : MUSICA;
      if (!musa || musa.__o !== src) { if (musa) musa.pause(); musa = new Audio(src); musa.__o = src; musa.loop = true; }
      musa.volume = VOL;
      if (!U.silencio()) musa.play().catch(() => {});
      alCerrar(() => { if (musa) musa.pause(); });
    } catch (e) {}
  }
  function capa(fx, clase, aria) {
    const ov = abrirCapa("d11 " + clase, aria); musica(fx);
    ov.appendChild(el("div", "d11-bg", '<i class="carpa"></i><i class="foco"></i><i class="foco b"></i><i class="suelo"></i>' + decorado(clase)));
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return; const r = ov.getBoundingClientRect();
      const f = el("i", "d7-flota", pick(["⭐", "🎈", "💗", "✨"])); f.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;--dx:${rnd(-30, 30) | 0}px`;
      ov.appendChild(f); setTimeout(() => f.remove(), 1700);
    });
    return ov;
  }
  /* texto que se escribe solo; devuelve una promesa */
  function escribe(n, t) {
    return new Promise((res) => { n.textContent = ""; let i = 0; const iv = setInterval(() => { if (!n.isConnected) { clearInterval(iv); return res(); } n.textContent = t.slice(0, ++i); if (i % 3 === 0) tono(rnd(620, 820), 0, .04, "triangle", .015); if (i >= t.length) { clearInterval(iv); res(); } }, 28); alCerrar(() => clearInterval(iv)); });
  }

  /* =====================================================================
     1. 💬 LA CHARLA CON POMNI (cuadrito central)
     ===================================================================== */
  FX.charlaPomni = function (fx) {
    const T = G(fx, "charla"), ov = capa(fx, "d11-charla", "Charla con Pomni"), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const KEY = "valery-d11-charla"; let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
    const pom = pomni(fx, "d11-pomni", "nerviosa");
    const caja = el("div", "d11-dialogo", '<b>Pomni</b><p aria-live="polite"></p><div class="d11-op"></div>');
    ov.append(pom, caja); const txt = caja.querySelector("p"), ops = caja.querySelector(".d11-op");
    let pasos = 0;
    async function ir(id, eleccion) {
      const n = T[id] || T.inicio; ops.innerHTML = ""; pasos++;
      pom.classList.remove("habla", "salta"); void pom.offsetWidth; pom.classList.add(pasos % 2 ? "habla" : "salta");
      pom.dataset.animo = ANIMOS.includes(n.animo) ? n.animo : "normal"; voz(n.voz);
      let t = n.t.replace("{eleccion}", eleccion || mem.ultima || "");
      if (id === "inicio" && mem.ultima && fx && fx.charlaRecuerdo) t = fx.charlaRecuerdo.replace("{eleccion}", mem.ultima) + " " + t;
      await escribe(txt, t); if (!ov.isConnected) return;
      if (!n.op || !n.op.length) { campanita(3); arpegio(); conf(S, 6); ops.appendChild(Object.assign(el("button", "d11-btn otra", "↺ Charlar otra vez"), { type: "button", onclick: () => ir("inicio") }));
        const num = String((fx && fx.whatsapp) || "").replace(/\D/g, "");
        if (num.length >= 8) { const w = el("a", "d11-btn wa", "📲 Enviárselo a Cristhian"); w.href = "https://wa.me/" + num + "?text=" + encodeURIComponent(((fx && fx.whatsappTexto) || "Pomni me preguntó qué te diría y elegí: «{eleccion}» 💗").replace("{eleccion}", mem.ultima || eleccion || "")); w.target = "_blank"; w.rel = "noopener"; ops.appendChild(w); }
        return; }
      n.op.forEach(([lab, sig], i) => {
        const b = el("button", "d11-btn", lab); b.type = "button"; b.style.animationDelay = i * .12 + "s";
        b.onclick = () => { audio(); tono(880, 0, .12, "sine", .04); if (n.guardar) { mem.ultima = lab; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} } const r = b.getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top, 24, pick(PAL), 180, 30); const emo = pick(["💗", "✨", "🎈", "⭐"]); for (let j = 0; j < 9; j++) { const f = el("i", "d7-flota", emo); f.style.cssText = `left:${rnd(15, 85)}%;top:${rnd(30, 62)}%;--dx:${rnd(-40, 40) | 0}px;animation-delay:${j * .07}s`; ov.appendChild(f); setTimeout(() => f.remove(), 2400); } ir(sig, lab); };
        ops.appendChild(b);
      });
    }
    pom.addEventListener("click", () => { pom.classList.remove("salta"); void pom.offsetWidth; pom.classList.add("salta"); tono(rnd(500, 700), 0, .15, "square", .02); });
    esperar(ov, () => ir("inicio"), 500);
  };

  /* 📖 ventana de lectura para respuestas largas de la entrevista */
  function lee(ov, q, i, alCerrarFn) {
    if (!document.getElementById("d11-lee-css")) {
      const st = document.createElement("style"); st.id = "d11-lee-css";
      st.textContent = ".d11-lee{position:absolute;inset:0;z-index:40;display:flex;overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 56px) 4vw calc(env(safe-area-inset-bottom,0px) + 24px);background:rgba(10,4,20,.94);opacity:0;transition:opacity .35s}.d11-lee.on{opacity:1}" +
        ".d11-papel{margin:auto;box-sizing:border-box;width:min(92vw,480px);padding:1.3rem 1.4rem 1.5rem;border-radius:20px;color:#fff;background:linear-gradient(160deg,#c2183c,#8a4a9a 55%,#4d86f0);box-shadow:0 0 40px rgba(255,140,200,.35),0 14px 40px rgba(0,0,0,.55)}" +
        ".d11-papel small{display:block;margin-bottom:.4rem;font:700 .8rem/1 'DM Sans',system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#ffd6e3}.d11-papel h4{margin:0 0 1rem;font:700 1.3rem/1.25 'DM Sans',system-ui,sans-serif}" +
        ".d11-papel p{margin:0 0 .9rem;font:500 1.06rem/1.6 'DM Sans',system-ui,sans-serif;transition:opacity .9s,transform .9s}.d11-papel p.tapada{opacity:0;transform:translateY(8px)}" +
        ".d11-lx{position:absolute;right:14px;top:calc(env(safe-area-inset-top,0px) + 12px);width:44px;height:44px;border-radius:50%;border:2px solid #ffd6e3;background:rgba(20,8,30,.85);color:#ffd6e3;font-size:1.1rem;cursor:pointer;z-index:2}" +
        ".d11-tarj.leida{box-shadow:0 0 0 2px #ffd98a,0 0 18px rgba(255,217,138,.5)}";
      document.head.appendChild(st);
    }
    const v = el("div", "d11-lee", '<button type="button" class="d11-lx" aria-label="Cerrar">✕</button><article class="d11-papel"><small></small><h4></h4></article>');
    v.querySelector("small").textContent = "Pregunta " + (i + 1); v.querySelector("h4").textContent = q.p;
    const art = v.querySelector(".d11-papel"); String(q.r).split(/\n+/).forEach((t) => { const p = el("p", "tapada"); p.textContent = t; art.appendChild(p); setTimeout(() => p.classList.remove("tapada"), 450); });
    ov.appendChild(v); requestAnimationFrame(() => v.classList.add("on")); whoosh();
    let hecho = false; const tecla = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); cierra(); } };
    const cierra = () => { if (hecho) return; hecho = true; document.removeEventListener("keydown", tecla, true); v.classList.remove("on"); setTimeout(() => v.remove(), 350); if (alCerrarFn) alCerrarFn(); };
    document.addEventListener("keydown", tecla, true); v.querySelector(".d11-lx").onclick = cierra; v.addEventListener("click", (e) => { if (e.target === v) cierra(); });
    try { v.querySelector(".d11-lx").focus({ preventScroll: true }); } catch (x) {}
  }

  /* =====================================================================
     2. 🎙️ POMNI ENTREVISTA A CRISTHIAN (tarjetas que se voltean)
     ===================================================================== */
  FX.entrevista = function (fx) {
    const L = G(fx, "entrevista"), ov = capa(fx, "d11-entrev", "La entrevista"), di = narrador(ov), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    ov.appendChild(el("p", "d6-pista", "🎙️ Pomni entrevistó a Cristhian sobre ti. Voltea cada tarjeta"));
    const mesa = el("div", "d11-mesa"); let vistas = 0;
    L.forEach((q, i) => {
      const c = el("button", "d11-tarj", `<span class="f"><small>Pregunta ${i + 1}</small>${q.p}</span><span class="b">${q.r}</span>`); c.type = "button"; c.style.animationDelay = i * .1 + "s";
      if (/\[PERSONAL/.test(q.r)) c.classList.add("pers");
      const larga = String(q.r).length > 150, marca = () => { vistas++; if (vistas === L.length) esperar(ov, () => { di((fx && fx.entrevistaFinal) || "Fin de la entrevista: todas sus respuestas terminan en ti. ♥"); conf(S, 4); arpegio(); }, 1400); };
      /* respuestas largas: se leen en una ventana aparte (la tarjeta es pequeña) */
      c.onclick = () => {
        if (larga) { lee(ov, q, i, () => { if (!c.classList.contains("leida")) { c.classList.add("leida"); marca(); } }); return; }
        if (c.classList.contains("vuelta")) return; c.classList.add("vuelta"); whoosh(); marca();
      };
      mesa.appendChild(c);
    });
    ov.appendChild(mesa); di("");
  };

  /* =====================================================================
     3. 💭 BURBUJAS DE PENSAMIENTO
     ===================================================================== */
  FX.burbujas = function (fx) {
    const L = G(fx, "burbujas"), ov = capa(fx, "d11-burb", "Burbujas de pensamiento"), di = narrador(ov), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    ov.appendChild(el("p", "d6-pista", "💭 Revienta las burbujas: son pensamientos de Cristhian"));
    let n = 0, iv = 0;
    const sale = () => {
      if (!ov.isConnected || ov.querySelectorAll(".d11-burbuja").length > 5) return;
      const b = el("button", "d11-burbuja", "💭"); b.type = "button"; const t = rnd(7, 11);
      b.style.cssText = `left:${rnd(8, 82)}%;--t:${t}s;--dx:${rnd(-40, 40) | 0}px;--s:${rnd(64, 96) | 0}px`;
      b.onclick = () => {
        const r = b.getBoundingClientRect(), o = ov.getBoundingClientRect(); S.sys.burst(r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, 40, ["#bfe9ff", "#ffffff", "#ff8fc7"], 240, 40);
        tono(rnd(900, 1300), 0, .08, "sine", .05); b.remove();
        const pop = el("i", "d11-pop"); pop.style.cssText = `left:${r.left - o.left + r.width / 2}px;top:${r.top - o.top + r.height / 2}px;--s:${r.width}px`; ov.appendChild(pop); setTimeout(() => pop.remove(), 700); di(L[n % L.length]); n++;
        if (n === L.length) { clearInterval(iv); esperar(ov, () => { di(G(fx, "burbujasFinal")); conf(S, 5); campanita(3); }, 3600); }
      };
      ov.appendChild(b); setTimeout(() => b.remove(), t * 1000);
    };
    iv = setInterval(sale, 1100); alCerrar(() => clearInterval(iv)); sale(); di("");
  };

  /* =====================================================================
     4. 🎲 EL DADO DE RETOS TIERNOS
     ===================================================================== */
  FX.dadoTierno = function (fx) {
    const L = G(fx, "dado"), ov = capa(fx, "d11-dado", "El dado tierno"), di = narrador(ov), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    ov.appendChild(el("p", "d6-pista", "🎲 Toca el dado: cada cara es un reto tierno"));
    const PIPS = [[5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
    const GIRO = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]]; let vueltas = 0;
    const d = el("button", "d11-cubo", '<span class="d11-3d">' + PIPS.map((p, i) => `<span class="c${i}">${p.map((q) => `<i style="grid-area:${Math.ceil(q / 3)}/${(q - 1) % 3 + 1}"></i>`).join("")}</span>`).join("") + "</span>"); d.setAttribute("aria-label", "Lanzar el dado"); d.type = "button"; ov.appendChild(d); let ult = -1, girando = false;
    d.onclick = () => {
      if (girando) return; girando = true; audio(); d.classList.remove("gira"); void d.offsetWidth; d.classList.add("gira");
      const cara = Math.floor(Math.random() * 6); vueltas += 2; d.firstChild.style.transform = `rotateX(${GIRO[cara][0] + vueltas * 360}deg) rotateY(${GIRO[cara][1] + vueltas * 360}deg)`;
      for (let i = 0; i < 6; i++) tono(rnd(200, 400), i * .1, .05, "square", .02);
      setTimeout(() => { if (!ov.isConnected) return; let k; do { k = Math.floor(Math.random() * L.length); } while (k === ult && L.length > 1); ult = k; di(L[k]); if (k % 6 === 5) confeti(ov, 40); S.sys.burst(S.W / 2, S.H * .4, 50, pick(PAL), 260, 40); campanita(1); girando = false; }, 900);
    };
    di("");
  };

  /* =====================================================================
     5. 🎪 EL TELÓN FINAL (pieza final)
     ===================================================================== */
  FX.telonFinal = function (fx) {
    const L = G(fx, "telon"), ov = capa(fx, "d11-telon", "El telón final"), di = narrador(ov), S = lienzo(ov, (cx, dt, t, S) => { if (Math.random() < .2) S.sys.rise(rnd(0, S.W), S.H + 4, pick(pick(PAL))); S.sys.draw(cx, dt); });
    const esc = pomni(fx, "d11-escenario", "feliz"); esc.appendChild(el("i", "mic", "🎤"));
    const foto = (fx && fx.fotoFinal) || "";
    if (foto) { const im = new Image(); im.onload = () => { const f = el("div", "d11-fotofin", `<i class="cor"></i><img src="${foto}" alt="Nosotros">`); ov.insertBefore(f, esc); }; im.src = foto; }
    const tel = el("div", "d11-cortina", '<i class="l"></i><i class="r"></i>'); ov.append(esc, tel);
    ov.appendChild(el("p", "d6-pista", "🎪 Toca el telón para abrirlo"));
    let abierto = false;
    tel.onclick = () => {
      if (abierto) return; abierto = true; tel.classList.add("abre"); esc.classList.add("on"); whoosh(); arpegio(); ov.querySelector(".d6-pista").classList.add("off"); voz(fx && fx.telonVoz);
      esperar(ov, () => { const f = ov.querySelector(".d11-fotofin"); if (f) f.classList.add("on"); esc.dataset.animo = "enamorada"; }, (L.length - 1) * 4800 + 1800);
      L.forEach((t, i) => esperar(ov, () => { di(t); if (i === L.length - 1) { conf(S, 8); campanita(4); } }, 1800 + i * 4800));
    };
    di("");
  };

  /* escena en reposo: el 💬 central brilla */
  const buscar = () => document.querySelectorAll(".scene-day-11 .diorama-core:not([data-d11])").forEach((c) => { c.setAttribute("data-d11", "1"); c.appendChild(el("span", "d6-play", "▶")); });
  if (window.MutationObserver) new MutationObserver(() => requestAnimationFrame(buscar)).observe(document.body, { childList: true, subtree: true });
  buscar();
  const prev = FX.stopAll;
  FX.stopAll = function () { if (musa) musa.pause(); if (typeof prev === "function") return prev.apply(this, arguments); };
})();
