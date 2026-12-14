/*
 * DÍA 14 · Un baile de luces — «La pista de baile»   (PARTES 1 · 2 · 3 · 4 · 5)
 *
 *   coreEffect "pistaBaile" → 🪩 el cuadro central abre una pista de baile a pantalla completa:
 *        · bola de disco que gira (tócala: cambia la paleta de colores)
 *        · haces de luz que barren el techo
 *        · suelo de baldosas que se encienden al ritmo (tócalas: suena una nota)
 *   PARTE 2 (nuevo):
 *        · las luces siguen la canción REAL: cada baldosa, cada pulso de la bola y el ecualizador salen de un
 *          análisis de musica-dia-14.mp3 (content.js > día 14 > effects > "compases" y "niveles")
 *        · ecualizador de barras (graves, medios y agudos) detrás del suelo
 *        · barra de progreso con tiempo y botón de pausa
 *        · cada frase aparece en su segundo exacto ("frasesTiempo") y al terminar la canción sale el mensaje final
 *        · botón «Bailar otra vez»
 *   Si el archivo de música no existe, la pista sigue funcionando con un ritmo suave propio (modo respaldo).
 *
 *   PARTE 3 (nuevo): 💃 «Sigue mi paso» (FX.baileSigue) y 🎶 «Notas al compás» (FX.notasCaen).
 *   PARTE 4 (nuevo): 🪩 «Gira la bola» (FX.bolaMini) · ✨ «Pide un deseo» (FX.deseoFuegos) · tres ritmos en las notas ·
 *        mensaje secreto de las notas · progreso guardado con lamparitas en la pista · globo de la bailarina · vibración.
 *   PARTE 5 (nuevo): 🧩 al terminar la canción, Zooble charla con Valery (ella elige) y, con las 4 luces encendidas, le enseña
 *        la foto de ustedes con un mensaje (effects.zooble). La tarjeta de música con frases es "musicPlayer" en content.js.
 *   Reutiliza dia6.js: va DESPUÉS de dia13.js en index.html.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia14.js: falta dia6.js"); return; }
  const { el, rnd, pick, tono, campanita, arpegio, whoosh, abrirCapa, narrador, lienzo, esperar, alCerrar, audio } = U;

  const MUSICA = "media/musica/musica-dia-14.mp3", VOL = .6, BPM = 118, BARRAS = 26;
  const PALETAS = [
    ["#ff4d9d", "#ffd23f", "#7a5cff"],
    ["#4de1ff", "#ff8fc7", "#fff4dd"],
    ["#7fe3b0", "#ffd98a", "#ff4d6d"],
    ["#c3a6ff", "#ff7ad9", "#6bd0ff"]
  ];
  const NOTAS = [523, 587, 659, 784, 880, 1047, 1175];   /* escala pentatónica: todo suena bonito */
  const DEF = {
    pista: "Toca la bola para cambiar los colores y las baldosas para tocar notas ✨",
    frases: ["Que empiece el baile, mi querida Valery. ♥"],
    final: "Gracias por bailar conmigo, aunque sea desde aquí. Te quiero muchísimo, Valery. ♥",
    finalCompleto: "Las cuatro luces están encendidas, Valery: bailaste, atrapaste notas, giraste la bola y pediste deseos. Eres lo más bonito de mi diciembre. Te quiero muchísimo. ♥"
  };
  const G = (fx, k) => (fx && fx[k] != null && (fx[k].length || typeof fx[k] === "object") ? fx[k] : DEF[k]);
  const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mmss = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  function confeti(ov, n) {
    if (!ov || !ov.isConnected || reducido()) return;
    for (let i = 0; i < n; i++) {
      const c = el("i", "d14-conf");
      c.style.cssText = `left:${rnd(0, 100)}%;background:${pick(pick(PALETAS))};--t:${rnd(2.6, 5)}s;--r:${rnd(0, 1.2)}s;--dx:${rnd(-70, 70) | 0}px`;
      ov.appendChild(c); setTimeout(() => c.remove(), 6500);
    }
  }

  /* ---------- música de la pista ---------- */
  let musa = null;
  function pararMusica() { try { if (musa) musa.pause(); } catch (e) {} }

  /* ---------- piezas compartidas por la pista y los cuadritos ---------- */
  const fondoHTML = () => '<i class="viga v1"></i><i class="viga v2"></i><i class="viga v3"></i><i class="viga v4"></i><i class="halo"></i>' +
    Array.from({ length: 36 }, () => `<em class="d14-estr" style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(2, 60).toFixed(1)}%;--r:${rnd(0, 3).toFixed(2)}s">✦</em>`).join("");
  function escena(clase, aria, pal) {                      /* capa a pantalla completa con el escenario encendido */
    const ov = abrirCapa("d14 viva " + clase, aria), p = PALETAS[(pal || 0) % PALETAS.length];
    ov.style.setProperty("--c1", p[0]); ov.style.setProperty("--c2", p[1]); ov.style.setProperty("--c3", p[2]);
    ov.appendChild(el("div", "d14-bg", fondoHTML())); return ov;
  }
  /* progreso guardado en el dispositivo: qué cuadritos ya completó Valery */
  const LS = "valery-d14", memoria = {};
  const leer = () => { try { return Object.assign({}, memoria, JSON.parse(localStorage.getItem(LS)) || {}); } catch (e) { return Object.assign({}, memoria); } };
  const marcar = (k) => { memoria[k] = 1; try { const p = leer(); p[k] = 1; localStorage.setItem(LS, JSON.stringify(p)); } catch (e) {} };
  const vibra = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  const LUCES = [["💃", "baile", "Sigue mi paso"], ["🎶", "notas", "Notas al compás"], ["🪩", "bola", "Gira la bola"], ["✨", "deseo", "Pide un deseo"]];
  const DIRS = [["⬅️", "izq", 523], ["⬇️", "abj", 659], ["⬆️", "arr", 784], ["➡️", "der", 880]];
  const COLORES_CARRIL = ["#ff4d9d", "#ffd23f", "#4de1ff", "#7fe3b0"];


  /* =====================================================================
     6. 🧩 ZOOBLE Y EL RECUERDO FINAL: al terminar la canción, Zooble charla con Valery (ella elige) y,
        si encendió las 4 luces, le enseña la foto de ustedes con un mensaje. Se edita en content.js > effects > "zooble".
     ===================================================================== */
  const ZOO_DEF = {
    inicio: { t: "¡Valery! Soy Zooble. Te estuve viendo bailar desde aquí y brillaste muchísimo. ¿Qué fue lo que más te gustó de la pista?", op: [["💃 Los pasos de baile", "pasos"], ["🎶 Atrapar las notas", "notas"], ["🪩 Girar la bola", "bola"], ["✨ Pedir deseos", "deseo"]] },
    pasos: { t: "¡Jaja! Esos pasos… hasta mis piezas sueltas se pusieron a bailar contigo. ♥", op: [["Sigue, Zooble", "cierre"]] },
    notas: { t: "Atrapar notas al compás… yo me habría enredado entero. Tú lo haces ver tan fácil, Valery. ✨", op: [["Sigue, Zooble", "cierre"]] },
    bola: { t: "La bola girando y las luces por todas partes… parecía que el cielo se había mudado a esta pista. 🪩", op: [["Sigue, Zooble", "cierre"]] },
    deseo: { t: "Los deseos son lo mejor. No sé qué pediste y no pienso preguntar… pero ojalá se cumplan todos. ✨", op: [["Sigue, Zooble", "cierre"]] },
    cierre: { t: "Y ahora lo importante: alguien que te quiere muchísimo me pidió que te guardara algo para cuando encendieras las cuatro luces. Y las encendiste todas. ¿Quieres verlo?", op: [["🎁 ¡Sí, quiero verlo!", "foto"]] },
    faltan: { t: "Todavía hay luces por encender: {faltan}. Cuando las enciendas todas, vuelve conmigo: te estoy guardando una sorpresa muy bonita. 🧩", op: [["Volver a la pista", "salir"]] },
    foto: { t: "Esto es lo que me pidió que te enseñara: un momento de ustedes dos, y un mensaje. «Contigo hasta un diciembre cualquiera se vuelve una fiesta. Gracias por bailar conmigo, Valery. Te quiero muchísimo.» ♥", foto: true, op: [] }
  };
  function zoobleCharla(ov, fx, S, hechos) {
    const Z = (fx && fx.zooble) || {}, T = Object.assign({}, ZOO_DEF, Z.charla || {});
    const faltan = LUCES.filter(([, k]) => !hechos[k]).map(([e]) => e).join(" "), completo = !faltan;
    const capa = el("div", "d14-zl", '<button type="button" class="d14-zx" aria-label="Cerrar">✕</button><div class="d14-zz"></div><div class="d14-zcaja"><b>Zooble</b><p aria-live="polite"></p><div class="d14-zop"></div></div>');
    const zz = capa.querySelector(".d14-zz"), txt = capa.querySelector("p"), ops = capa.querySelector(".d14-zop"); let pol = null, salto = null;
    const img = new Image(); img.alt = "Zooble"; img.draggable = false; img.src = Z.imagen || "media/personajes/cameos/zooble.svg";
    img.onerror = () => { zz.textContent = "🧩"; zz.classList.add("emoji"); }; zz.appendChild(img);
    ov.appendChild(capa); requestAnimationFrame(() => capa.classList.add("on")); whoosh();
    const cerrar = () => { capa.classList.remove("on"); setTimeout(() => capa.remove(), 350); };
    capa.querySelector(".d14-zx").onclick = cerrar;
    const escribe = (t) => new Promise((res) => {
      txt.textContent = ""; let i = 0; const id = setInterval(() => {
        if (!capa.isConnected) { clearInterval(id); return res(); }
        i += 1; txt.textContent = t.slice(0, i); if (i % 3 === 0) tono(rnd(480, 820), 0, .03, "square", .008); if (i >= t.length) { clearInterval(id); salto = null; res(); }
      }, 22); salto = () => { clearInterval(id); txt.textContent = t; salto = null; res(); };
    });
    capa.querySelector(".d14-zcaja").addEventListener("click", (e) => { if (salto && e.target.tagName !== "BUTTON") salto(); });
    async function ir(id) {
      if (id === "salir") return cerrar();
      if (id === "cierre" && !completo) id = "faltan";
      const n = T[id] || T.inicio; ops.innerHTML = ""; zz.classList.remove("habla"); void zz.offsetWidth; zz.classList.add("habla");
      let t = String(n.t || "").replace("{faltan}", faltan);
      if (id === "cierre" && hechos.perfecto && Z.perfecto) t = Z.perfecto + " " + t;
      if (n.foto) revela();
      await escribe(t); if (!capa.isConnected) return;
      if (!n.op || !n.op.length) {
        campanita(4); arpegio(); confeti(capa, 100); marcar("zooble");
        ops.appendChild(Object.assign(el("button", "d14-zb", "↺ Charlar otra vez"), { type: "button", onclick: () => { if (pol) { pol.remove(); pol = null; zz.classList.remove("pequeno"); } ir("inicio"); } }));
        ops.appendChild(Object.assign(el("button", "d14-zb", "Volver a la pista"), { type: "button", onclick: cerrar })); return;
      }
      n.op.forEach(([lab, sig], k) => {
        const b = el("button", "d14-zb", lab); b.type = "button"; b.style.animationDelay = k * .1 + "s";
        b.onclick = () => { audio(); tono(880, 0, .12, "sine", .04); vibra(15); ir(sig); }; ops.appendChild(b);
      });
    }
    function revela() {                                  /* la foto de ustedes, como una polaroid */
      zz.classList.add("pequeno"); pol = el("figure", "d14-polaroid", '<img alt="Nosotros" draggable="false"><figcaption></figcaption>');
      const im = pol.querySelector("img"), pie = pol.querySelector("figcaption"); pie.textContent = Z.pie || "Nosotros, en un diciembre mágico ♥";
      im.addEventListener("error", () => { im.style.display = "none"; pie.textContent = "Aquí va nuestra foto ♥"; }); im.src = Z.foto || "media/fotos/dia14-foto.jpg";
      capa.insertBefore(pol, capa.querySelector(".d14-zcaja")); setTimeout(() => pol && pol.classList.add("on"), 120);
      S.sys.burst(S.W * .5, S.H * .35, 90, pick(PALETAS), 320, 55);
    }
    zz.onclick = () => { zz.classList.remove("habla"); void zz.offsetWidth; zz.classList.add("habla"); tono(rnd(500, 700), 0, .15, "square", .02); };
    ir("inicio");
  }

  /* =====================================================================
     1. 🪩 LA PISTA DE BAILE (cuadro central)
     ===================================================================== */
  FX.pistaBaile = function (fx) {
    const frases = G(fx, "frases"), ov = abrirCapa("d14 d14-pista", "La pista de baile");
    const di = narrador(ov), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const bpm = (fx && Number(fx.bpm)) > 40 ? Number(fx.bpm) : BPM, ms = 60000 / bpm;
    /* datos del análisis de la canción (opcionales) */
    const compases = Array.isArray(fx && fx.compases) ? fx.compases : [];
    const nv = (fx && fx.niveles) || null, paso = (nv && Number(nv.paso)) || .25;
    const frasesT = (Array.isArray(fx && fx.frasesTiempo) ? fx.frasesTiempo : []).slice().sort((a, b) => a.t - b.t);
    let paleta = 0, latido = 0, vistas = 0, iv = 0, raf = 0, ci = 0, fi = 0;
    let encendida = false, sintetico = false, terminado = false, modoCancion = false, bajo = 0;

    /* escenario */
    ov.appendChild(el("div", "d14-bg", fondoHTML()));
    const eq = el("div", "d14-eq", Array.from({ length: BARRAS }, () => "<b></b>").join("")); const barras = Array.from(eq.children);
    const bola = el("button", "d14-bola", '<span class="cuerda"></span><span class="cuerpo"><i class="esp"></i><i class="brillo"></i></span>');
    bola.type = "button"; bola.setAttribute("aria-label", "Cambiar los colores de la pista");
    const suelo = el("div", "d14-suelo", '<div class="d14-rejilla"></div>'); const rej = suelo.firstChild;
    const baldosas = [];
    for (let i = 0; i < 24; i++) {
      const b = el("button", "d14-baldosa"); b.type = "button"; b.setAttribute("aria-label", "Baldosa de luz");
      b.onclick = () => tocar(b, i); rej.appendChild(b); baldosas.push(b);
    }
    const inicio = el("button", "d14-btn", "🪩 Encender la pista"); inicio.type = "button";
    const pista = el("p", "d6-pista", G(fx, "pista"));
    const ctrl = el("div", "d14-ctrl", '<button type="button" class="pp" aria-label="Pausar o continuar la música">❚❚</button><span class="tt">0:00</span><div class="barra"><i></i></div><span class="td">0:00</span>');
    const pp = ctrl.querySelector(".pp"), tt = ctrl.querySelector(".tt"), td = ctrl.querySelector(".td"), progreso = ctrl.querySelector(".barra i");
    const otra = el("button", "d14-btn otra off", "↺ Bailar otra vez"); otra.type = "button";
    const hechos = leer(), nLuces = LUCES.filter(([, k]) => hechos[k]).length;
    const luces = el("div", "d14-luces", LUCES.map(([e, k, n]) => `<span class="${hechos[k] ? "on" : ""}" title="${n}${hechos[k] ? " ✓" : ""}">${e}</span>`).join(""));
    ov.classList.add("l" + nLuces); if (nLuces === 4) ov.classList.add("completo");
    const zb = el("button", "d14-btn zoo off", "🧩 Hablar con Zooble"); zb.type = "button";
    zb.onclick = () => { audio(); zoobleCharla(ov, fx, S, leer()); };
    ov.append(eq, bola, suelo, inicio, pista, ctrl, otra, zb, luces);

    function aplicar() {
      const p = PALETAS[paleta % PALETAS.length];
      ov.style.setProperty("--c1", p[0]); ov.style.setProperty("--c2", p[1]); ov.style.setProperty("--c3", p[2]);
    }
    aplicar();
    const chispas = (x, y, n) => S.sys.burst(x, y, n, PALETAS[paleta % PALETAS.length], 260, 40);
    const centro = (n) => { const r = n.getBoundingClientRect(), o = ov.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; };

    function enciende(b, dur) {
      b.style.setProperty("--tc", pick(PALETAS[paleta % PALETAS.length]));
      b.classList.add("on"); setTimeout(() => b.classList.remove("on"), dur || ms * .8);
    }
    function tocar(b, i) {
      audio(); enciende(b, 700); tono(NOTAS[i % NOTAS.length], 0, .35, "triangle", .05);
      const [x, y] = centro(b); chispas(x, y, 22);
      const f = el("i", "d7-flota", pick(["💗", "✨", "⭐", "🎶"])); f.style.cssText = `left:${x}px;top:${y}px;--dx:${rnd(-30, 30) | 0}px`;
      ov.appendChild(f); setTimeout(() => f.remove(), 1700);
    }
    bola.onclick = () => {
      audio(); paleta++; aplicar(); whoosh(); campanita(1);
      const [x, y] = centro(bola); chispas(x, y + 30, 60); confeti(ov, 24);
      bola.classList.remove("gira"); void bola.offsetWidth; bola.classList.add("gira");
    };

    /* nivel (0-1) de una banda de la canción en el segundo t */
    const nivel = (banda, t) => {
      const s = nv && nv[banda]; if (!s) return 0;
      const i = Math.min(s.length - 1, Math.max(0, Math.floor(t / paso)));
      return (s.charCodeAt(i) - 48) / 9;
    };

    /* frases y final */
    function frase() {
      if (terminado) return;
      if (vistas < frases.length) { di(frases[vistas]); vistas++; if (vistas % 3 === 0) campanita(1); }
      else final();
    }
    function final() {
      if (terminado) return; terminado = true;
      di(nLuces === 4 ? G(fx, "finalCompleto") : G(fx, "final")); confeti(ov, 120);
      for (let i = 0; i < 5; i++) setTimeout(() => ov.isConnected && chispas(S.W * rnd(.15, .85), S.H * rnd(.15, .5), 80), i * 330);
      campanita(4); arpegio(); otra.classList.remove("off");
      zb.textContent = nLuces === 4 ? "🧩 Zooble quiere enseñarte algo" : "🧩 Hablar con Zooble"; zb.classList.remove("off");
    }

    /* un latido del compás (fuerza 0-1: cuántos graves suenan en ese momento) */
    function latir(fuerza) {
      if (!ov.isConnected) { clearInterval(iv); cancelAnimationFrame(raf); return; }
      latido++;
      ov.classList.remove("late"); void ov.offsetWidth; ov.classList.add("late");
      const f = typeof fuerza === "number" ? fuerza : .5;
      const cuantas = 2 + Math.round(f * 5);                  /* más graves = más baldosas encendidas */
      for (let k = 0; k < cuantas; k++) enciende(pick(baldosas));
      if (sintetico && !U.silencio()) {                       /* ritmo suave si no hay archivo de música */
        tono(120, 0, .16, "sine", .1); tono(62, .02, .24, "sine", .09);
        if (latido % 2 === 0) tono(rnd(5200, 7000), ms / 2000, .03, "square", .01);
        if (latido % 4 === 2) tono(NOTAS[(latido >> 1) % NOTAS.length] / 2, 0, .4, "triangle", .035);
      }
      if (latido % 2 === 0) { const [x, y] = centro(bola); chispas(x + rnd(-60, 60), y + rnd(10, 90), 10 + Math.round(f * 14)); }
      if (latido % 16 === 0) { paleta++; aplicar(); confeti(ov, 20); }
      if (sintetico && latido % 8 === 1) frase();
    }

    /* cuadro a cuadro, con la canción real: pulsos, frases, ecualizador y progreso */
    function cuadro() {
      if (!ov.isConnected) return; raf = requestAnimationFrame(cuadro);
      if (!musa || !modoCancion) return;
      const t = musa.currentTime || 0, dur = isFinite(musa.duration) ? musa.duration : 0;
      if (!musa.paused) {
        while (ci < compases.length && compases[ci] <= t + .02) { if (compases[ci] > t - .35) latir(nivel("graves", t)); ci++; }
        while (fi < frasesT.length && frasesT[fi].t <= t) { if (frasesT[fi].t > t - 3) { di(frasesT[fi].texto); if (fi % 3 === 2) campanita(1); } fi++; }
      }
      /* ecualizador: tres bandas de la canción repartidas en las barras */
      const gr = nivel("graves", t), me = nivel("medios", t), ag = nivel("agudos", t);
      bajo += (gr - bajo) * .35; ov.style.setProperty("--p", bajo.toFixed(2));
      if (!reducido()) for (let i = 0; i < BARRAS; i++) {
        const base = i < BARRAS * .3 ? gr : i < BARRAS * .7 ? me : ag, v = musa.paused ? .06 : Math.max(.06, Math.min(1, base * (.55 + .45 * Math.abs(Math.sin(i * 1.7 + t * 4.2)))));
        barras[i].style.transform = `scaleY(${v.toFixed(2)})`;
      }
      tt.textContent = mmss(t); if (dur) { td.textContent = mmss(dur); progreso.style.width = Math.min(100, t / dur * 100).toFixed(1) + "%"; }
    }

    function respaldo() {                                      /* sin canción: ritmo propio y frases cada 8 tiempos */
      if (sintetico) return; sintetico = true; modoCancion = false; ctrl.classList.add("off");
      iv = setInterval(latir, ms); esperar(ov, latir, 350);
    }

    function encender() {
      encendida = true; terminado = false; ci = 0; fi = 0; vistas = 0; latido = 0; di("");
      audio(); whoosh(); arpegio(); otra.classList.add("off"); zb.classList.add("off");
      inicio.classList.add("off"); pista.classList.add("off"); ov.classList.add("viva"); ctrl.classList.remove("off");
      try {
        const src = (fx && fx.musica) || MUSICA;
        document.querySelectorAll("audio").forEach((a) => { if (a !== musa) a.pause(); });   /* que no se encimen dos canciones */
        if (!musa || musa.__o !== src) {
          pararMusica(); musa = new Audio(src); musa.__o = src; musa.loop = false;
        }
        musa.onerror = () => { if (encendida && !sintetico) respaldo(); };     /* se reasigna en cada apertura de la pista */
        musa.currentTime = 0; musa.volume = VOL; modoCancion = true; pp.textContent = "❚❚";
        musa.onended = () => { pp.textContent = "▶"; final(); };
        if (!U.silencio()) musa.play().catch(() => respaldo());
      } catch (e) { respaldo(); }
      const [x, y] = centro(bola); chispas(x, y + 30, 90); confeti(ov, 50);
      cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro);
    }
    inicio.onclick = () => { if (!encendida) encender(); };
    otra.onclick = () => { clearInterval(iv); sintetico = false; encender(); };
    pp.onclick = () => {
      if (!musa || !modoCancion) return; audio();
      if (musa.paused) { musa.play().catch(() => {}); pp.textContent = "❚❚"; } else { musa.pause(); pp.textContent = "▶"; }
    };
    ctrl.classList.add("off");
    alCerrar(() => { clearInterval(iv); cancelAnimationFrame(raf); pararMusica(); });
    di("");
  };


  /* =====================================================================
     2. 💃 SIGUE MI PASO (cuadrito 💃): la bailarina baila una secuencia y Valery la repite
     ===================================================================== */
  FX.baileSigue = function (fx) {
    const B = (fx && fx.baile) || {}, rondas = Array.isArray(B.rondas) && B.rondas.length ? B.rondas : ["¡Muy bien, Valery! ♥"], total = rondas.length;
    const ov = escena("d14-baile", "Sigue mi paso", 0), di = narrador(ov), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const bail = el("div", "d14-bailarina", "<span>💃</span>"), puntos = el("div", "d14-puntos", Array.from({ length: total }, () => "<i></i>").join(""));
    const pads = el("div", "d14-pads"), botones = DIRS.map(([emo, id]) => { const b = el("button", "d14-pad", emo); b.type = "button"; b.setAttribute("aria-label", "Paso " + id); pads.appendChild(b); return b; });
    const inicio = el("button", "d14-btn", B.empezar || "💃 Empezar el baile"); inicio.type = "button";
    const otra = el("button", "d14-btn otra off", "↺ Bailar otra vez"); otra.type = "button";
    const pista = el("p", "d6-pista", B.pista || "Mira los pasos de la bailarina y repítelos tocando las flechas 💃");
    const globo = el("div", "d14-globo"), globos = Array.isArray(B.globos) && B.globos.length ? B.globos : ["¡Eso!", "¡Así!", "♥", "¡Olé!", "✨", "¡Bravo!"]; let gi = 0;
    ov.append(puntos, bail, globo, pads, inicio, otra, pista);
    function habla() { globo.textContent = globos[gi++ % globos.length]; globo.classList.remove("ver"); void globo.offsetWidth; globo.classList.add("ver"); vibra(25); }
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    let ronda = 0, sec = [], entrada = 0, turno = false, vivo = true;
    alCerrar(() => { vivo = false; pararMusica(); });
    const activo = () => vivo && ov.isConnected;

    function paso(i) {
      bail.dataset.pose = DIRS[i][1]; clearTimeout(bail.__t); bail.__t = setTimeout(() => { bail.dataset.pose = ""; }, 420);
      botones[i].classList.add("on"); setTimeout(() => botones[i].classList.remove("on"), 420);
      audio(); tono(DIRS[i][2], 0, .3, "triangle", .07);
      const r = botones[i].getBoundingClientRect(), o = ov.getBoundingClientRect(); S.sys.burst(r.left - o.left + r.width / 2, r.top - o.top, 16, pick(PALETAS), 170, 30);
    }
    async function mostrar() {
      turno = false; entrada = 0; ov.classList.remove("turno"); di("Mira mi paso…"); await espera(1000);
      for (const i of sec) { if (!activo()) return; paso(i); await espera(680); }
      if (!activo()) return; di("Ahora tú ✨"); turno = true; ov.classList.add("turno");
    }
    function nueva() {
      sec = []; const n = 2 + ronda;
      for (let k = 0; k < n; k++) { let d; do d = Math.floor(Math.random() * 4); while (k > 1 && sec[k - 1] === d && sec[k - 2] === d); sec.push(d); }
      mostrar();
    }
    function acierto() {
      turno = false; ov.classList.remove("turno"); puntos.children[ronda].classList.add("ok"); di(rondas[ronda]); campanita(2);
      confeti(ov, 40); S.sys.burst(S.W * rnd(.25, .75), S.H * .3, 70, pick(PALETAS), 300, 50); ronda++;
      setTimeout(() => { if (!activo()) return; if (ronda >= total) final(); else nueva(); }, ronda >= total ? 3600 : 3400);
    }
    function fallo() {
      turno = false; ov.classList.remove("turno"); bail.classList.add("tiembla"); di(B.fallo || "¡Casi! No importa, mira otra vez ✨"); tono(180, 0, .25, "sawtooth", .04);
      setTimeout(() => { bail.classList.remove("tiembla"); if (activo()) mostrar(); }, 1700);
    }
    function final() {
      di(B.final || "Bailaste cada paso sin fallar. Te quiero muchísimo, mi querida Valery. ♥"); confeti(ov, 140);
      for (let i = 0; i < 5; i++) setTimeout(() => ov.isConnected && S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.15, .5), 80, pick(PALETAS), 340, 60), i * 330);
      campanita(4); arpegio(); otra.classList.remove("off"); marcar("baile"); vibra([40, 40, 80]);
    }
    botones.forEach((b, i) => { b.onclick = () => { if (!turno) return; paso(i); if (i === sec[entrada]) { entrada++; habla(); if (entrada === sec.length) acierto(); } else { vibra([60, 40, 60]); fallo(); } }; });
    function empezar() {
      ronda = 0; Array.from(puntos.children).forEach((p) => p.classList.remove("ok")); otra.classList.add("off");
      inicio.classList.add("off"); pista.classList.add("off"); ov.classList.add("jugando"); whoosh(); arpegio();
      try {                                                  /* la canción suena bajito de fondo */
        const src = (fx && fx.musica) || MUSICA; document.querySelectorAll("audio").forEach((a) => { if (a !== musa) a.pause(); });
        if (!musa || musa.__o !== src) { pararMusica(); musa = new Audio(src); musa.__o = src; }
        musa.onended = null; musa.onerror = null; musa.loop = true; musa.volume = .3; musa.currentTime = 0; if (!U.silencio()) musa.play().catch(() => {});
      } catch (e) {}
      nueva();
    }
    inicio.onclick = () => { audio(); empezar(); };
    otra.onclick = () => { audio(); empezar(); };
    di("");
  };

  /* =====================================================================
     3. 🎶 NOTAS AL COMPÁS (cuadrito 🎶): las notas caen con los pulsos de tu canción y Valery las atrapa
        · tres ritmos: 🌙 tranquilo · ⭐ normal · 🔥 animado
        · si no falla ninguna y casi todas son «¡Perfecto!», se desbloquea un mensaje secreto
     ===================================================================== */
  const MODOS = [
    { txt: "🌙 Tranquilo", id: "tranquilo", fall: 2.1, vent: .34, cada: 2, extra: false },
    { txt: "⭐ Normal", id: "normal", fall: 1.8, vent: .26, cada: 1, extra: false },
    { txt: "🔥 Animado", id: "animado", fall: 1.5, vent: .22, cada: 1, extra: true }
  ];
  FX.notasCaen = function (fx) {
    const N = (fx && fx.notas) || {}, frases = Array.isArray(N.frases) && N.frases.length ? N.frases : ["¡Qué bien lo haces, Valery! ♥"], cada = Number(N.cada) > 0 ? Number(N.cada) : 8;
    const ov = escena("d14-notas", "Notas al compás", 1), di = narrador(ov), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const LEAD = 2.4, PERF = .09, ZONA = 90;
    const bpm = (fx && Number(fx.bpm)) > 40 ? Number(fx.bpm) : BPM, t0 = Number(N.desde) > 0 ? Number(N.desde) : 24, dur = Number(N.duracion) > 5 ? Number(N.duracion) : 48;
    let beats = Array.isArray(fx && fx.compases) ? fx.compases.slice() : [];
    if (!beats.length) for (let t = t0; t < t0 + dur; t += 60 / bpm) beats.push(t);
    const base = beats.filter((b) => b >= t0 && b <= t0 + dur);
    let notas = [], modo = MODOS[1], FALL = 1.8, VENT = .26;
    /* las notas: siguen los pulsos (con un respiro cada 8), siempre cambiando de carril */
    function armar(m) {
      modo = m; FALL = m.fall; VENT = m.vent; let sem = 7, prev = 1; const rand = () => (sem = (sem * 9301 + 49297) % 233280) / 233280, horas = [];
      base.forEach((h, k) => { if (m.cada === 2 && k % 2) return; if (k % 8 === 7) return; horas.push(h); if (m.extra && k % 4 === 1 && base[k + 1]) horas.push((h + base[k + 1]) / 2); });
      notas = horas.map((h) => { let l; do l = Math.floor(rand() * 4); while (l === prev && rand() < .85); prev = l; return { h, l, el: null, hit: false, miss: false }; });
    }
    const tablero = el("div", "d14-carriles"), carriles = [], teclas = [];
    DIRS.forEach(([emo], i) => {
      const c = el("div", "d14-carril"); c.style.setProperty("--lc", COLORES_CARRIL[i]);
      const k = el("button", "d14-tecla", emo); k.type = "button"; k.setAttribute("aria-label", "Carril " + (i + 1));
      k.addEventListener("pointerdown", (e) => { e.preventDefault(); pulsa(i); }); c.appendChild(k); tablero.appendChild(c); carriles.push(c); teclas.push(k);
    });
    tablero.appendChild(el("i", "d14-linea"));
    const marcador = el("p", "d14-marcador", "💗 0");
    const dif = el("div", "d14-dif", '<p>Elige tu ritmo</p>'); MODOS.forEach((m) => { const b = el("button", "", m.txt); b.type = "button"; b.onclick = () => { audio(); armar(m); cuentaAtras(); }; dif.appendChild(b); });
    const otra = el("button", "d14-btn otra off", "↺ Otra vez"); otra.type = "button";
    const pista = el("p", "d6-pista", N.pista || "Toca cada carril cuando la nota llegue a la línea 🎶 (también sirven las flechas del teclado)");
    ov.append(tablero, marcador, dif, otra, pista); armar(MODOS[1]);

    let raf = 0, ini = 0, propio = false, corriendo = false, fin = false, aciertos = 0, perfectos = 0, seguidos = 0, fraseI = 0, timers = [];
    const later = (f, ms) => { const id = setTimeout(f, ms); timers.push(id); return id; };
    const tiempo = () => propio ? t0 - LEAD + (performance.now() - ini) / 1000 : (musa && !musa.paused ? musa.currentTime : t0 - LEAD);
    const teclado = (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, i = ["ArrowLeft", "ArrowDown", "ArrowUp", "ArrowRight"].indexOf(k); const j = i >= 0 ? i : ["a", "s", "k", "l"].indexOf(k); if (j >= 0) { e.preventDefault(); pulsa(j); } };
    document.addEventListener("keydown", teclado);
    alCerrar(() => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); document.removeEventListener("keydown", teclado); pararMusica(); });

    function juicio(i, txt) { const j = el("i", "d14-juicio", txt); carriles[i].appendChild(j); later(() => j.remove(), 850); }
    function pulsa(i) {
      if (!corriendo || fin) return; audio(); teclas[i].classList.add("on"); later(() => teclas[i].classList.remove("on"), 130);
      const t = tiempo(); let mejor = null, d = 9;
      for (const n of notas) { if (n.l !== i || n.hit || n.miss) continue; const dd = Math.abs(n.h - t); if (dd < d) { d = dd; mejor = n; } }
      if (mejor && d <= VENT) {
        mejor.hit = true; aciertos++; seguidos++; if (d < PERF) perfectos++; if (mejor.el) { mejor.el.classList.add("atrapa"); const e = mejor.el; later(() => e.remove(), 400); }
        tono(NOTAS[(i * 2 + seguidos) % NOTAS.length], 0, .3, "triangle", .06); juicio(i, d < PERF ? "¡Perfecto!" : "¡Bien!"); vibra(d < PERF ? 28 : 14);
        const r = teclas[i].getBoundingClientRect(), o = ov.getBoundingClientRect(); S.sys.burst(r.left - o.left + r.width / 2, r.top - o.top, d < PERF ? 34 : 18, [COLORES_CARRIL[i], "#fff", "#ffd98a"], 220, 40);
        marcador.textContent = "💗 " + aciertos;
        if (aciertos % cada === 0) { di(frases[fraseI++ % frases.length]); campanita(1); }
      } else { seguidos = 0; tono(190, 0, .08, "triangle", .02); }
    }
    function cuadro() {
      if (!ov.isConnected) return; raf = requestAnimationFrame(cuadro);
      const t = tiempo();
      for (const n of notas) {
        if (n.hit || n.miss) continue;
        if (!n.el && n.h - t < FALL) { n.el = el("i", "d14-nota", "🎵"); carriles[n.l].appendChild(n.el); }
        if (n.el) n.el.style.top = ((1 - (n.h - t) / FALL) * ZONA).toFixed(1) + "%";
        if (t - n.h > VENT) { n.miss = true; seguidos = 0; if (n.el) { const e = n.el; e.classList.add("pierde"); later(() => e.remove(), 500); } }
      }
      if (t > t0 + dur + 1.2) terminar();
    }
    function terminar() {
      if (fin) return; fin = true; corriendo = false; cancelAnimationFrame(raf); pararMusica(); marcar("notas");
      const txt = String(N.final || "Atrapaste {a} de {n} notas, ¡y a mí me atrapaste el corazón! Te quiero muchísimo, Valery. ♥").replace("{a}", aciertos).replace("{n}", notas.length);
      di(txt); confeti(ov, 140); for (let i = 0; i < 5; i++) later(() => ov.isConnected && S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.15, .5), 80, pick(PALETAS), 340, 60), i * 330);
      campanita(4); arpegio(); vibra([40, 40, 80]); otra.classList.remove("off");
      /* 🔓 mensaje secreto: ninguna nota perdida y casi todas «¡Perfecto!» */
      const minimo = Number(N.perfectoMin) > 0 ? Number(N.perfectoMin) : .7;
      if (notas.length && aciertos === notas.length && perfectos >= Math.ceil(notas.length * minimo)) {
        marcar("perfecto");
        later(() => { di(N.secreto || "🔓 Mensaje secreto: ni una sola nota se te escapó, Valery. Así de perfecta eres para mí. ♥"); confeti(ov, 80); campanita(4); vibra([30, 30, 30, 30, 90]); }, 5200);
      }
    }
    function arrancar() {
      corriendo = true; fin = false; ini = performance.now(); propio = U.silencio();
      try {
        const src = (fx && fx.musica) || MUSICA; document.querySelectorAll("audio").forEach((a) => { if (a !== musa) a.pause(); });
        if (!musa || musa.__o !== src) { pararMusica(); musa = new Audio(src); musa.__o = src; }
        musa.loop = false; musa.onended = null; musa.volume = VOL; musa.onerror = () => { if (!propio) { propio = true; ini = performance.now(); } };
        musa.currentTime = Math.max(0, t0 - LEAD); if (!propio) musa.play().catch(() => { propio = true; ini = performance.now(); });
      } catch (e) { propio = true; }
      cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro);
    }
    function cuentaAtras() {
      dif.classList.add("off"); pista.classList.add("off"); otra.classList.add("off"); whoosh(); marcador.textContent = "💗 0";
      ["3", "2", "1", "¡Ya! 🎶"].forEach((x, k) => later(() => { di(x); tono(k < 3 ? 440 : 880, 0, .15, "sine", .05); }, k * 800));
      later(() => { di(""); arrancar(); }, 3000);
    }
    otra.onclick = () => {
      audio(); cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; pararMusica(); di("");
      notas.forEach((n) => { if (n.el) n.el.remove(); }); aciertos = 0; perfectos = 0; seguidos = 0; fraseI = 0; fin = false; corriendo = false; marcador.textContent = "💗 0";
      otra.classList.add("off"); dif.classList.remove("off");
    };
    di("");
  };

  /* =====================================================================
     4. 🪩 GIRA LA BOLA (cuadrito 🪩): al girarla salen luces; cada luz atrapada revela una palabra del mensaje
     ===================================================================== */
  FX.bolaMini = function (fx) {
    const Bo = (fx && fx.bola) || {}, palabras = String(Bo.mensaje || "Eres la luz que hace brillar todos mis días, mi bellísima Valery ♥").split(/\s+/).filter(Boolean), total = palabras.length;
    const ov = escena("d14-giro-ov", "Gira la bola", 3), di = narrador(ov), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const bola = el("div", "d14-bola d14-giro", '<span class="cuerda"></span><span class="cuerpo"><i class="esp"></i><i class="brillo"></i></span>');
    bola.setAttribute("aria-label", "Bola de disco: gírala con el dedo");
    const msg = el("p", "d14-mensaje"), spans = palabras.map((p) => { const sp = el("span"); sp.textContent = p; msg.appendChild(sp); msg.appendChild(document.createTextNode(" ")); return sp; });
    const pista = el("p", "d6-pista", Bo.pista || "Gira la bola con el dedo y atrapa las luces que salen ✨"), cont = el("p", "d14-marcador", "✨ 0/" + total);
    const otra = el("button", "d14-btn otra off", "↺ Otra vez"); otra.type = "button";
    ov.append(bola, msg, pista, cont, otra);
    let ox = 0, w = 0, raf = 0, last = performance.now(), acc = 0, tomadas = 0, fin = false, arrastre = null; const luces = [], timers = [];
    const later = (f, ms) => { const id = setTimeout(f, ms); timers.push(id); return id; };
    const centroBola = () => { const r = bola.getBoundingClientRect(), o = ov.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; };
    bola.addEventListener("pointerdown", (e) => { e.preventDefault(); arrastre = { x: e.clientX }; try { bola.setPointerCapture(e.pointerId); } catch (_) {} w += (w >= 0 ? 1 : -1) * 260; pista.classList.add("off"); audio(); });
    bola.addEventListener("pointermove", (e) => { if (!arrastre) return; const dx = e.clientX - arrastre.x; arrastre.x = e.clientX; w = Math.max(-1500, Math.min(1500, w + dx * 14)); });
    ["pointerup", "pointercancel"].forEach((n) => bola.addEventListener(n, () => { arrastre = null; }));
    function nueva() {
      const [cx, cy] = centroBola(), ang = rnd(-.2, Math.PI + .2), sp = rnd(70, 130), b = el("button", "d14-luz"), tam = rnd(34, 50);
      b.type = "button"; b.setAttribute("aria-label", "Luz"); b.style.cssText = `--c:${pick(pick(PALETAS))};width:${tam | 0}px;height:${tam | 0}px`; ov.appendChild(b);
      const l = { el: b, x: cx, y: cy + 20, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp + 24, t: 0, vida: rnd(3.8, 5.2) }; luces.push(l);
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); atrapa(l); });
    }
    function atrapa(l) {
      const k = luces.indexOf(l); if (k < 0 || fin) return; luces.splice(k, 1); l.el.remove(); tomadas++; audio();
      S.sys.burst(l.x, l.y, 40, PALETAS[tomadas % PALETAS.length], 240, 45); tono(NOTAS[tomadas % NOTAS.length], 0, .3, "triangle", .06); vibra(22);
      if (spans[tomadas - 1]) spans[tomadas - 1].classList.add("ya"); cont.textContent = "✨ " + tomadas + "/" + total;
      if (tomadas % 4 === 0) campanita(1); if (tomadas >= total) final();
    }
    function final() {
      fin = true; luces.splice(0).forEach((l) => l.el.remove()); marcar("bola"); vibra([40, 40, 80]);
      later(() => { di(Bo.final || "Cada luz que atrapaste dice lo que siento por ti. Te quiero muchísimo, mi querida Valery. ♥"); confeti(ov, 140); campanita(4); arpegio(); otra.classList.remove("off"); }, 900);
      for (let i = 0; i < 5; i++) later(() => ov.isConnected && S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.15, .5), 80, pick(PALETAS), 340, 60), 300 + i * 330);
    }
    function cuadro(now) {
      if (!ov.isConnected) return; raf = requestAnimationFrame(cuadro);
      const dt = Math.min(.05, (now - last) / 1000); last = now; ox += w * dt * .2; w *= Math.pow(.4, dt); if (Math.abs(w) < 8) w = 0;
      bola.style.setProperty("--ox", ox.toFixed(1)); bola.style.setProperty("--p", Math.min(1, Math.abs(w) / 900).toFixed(2));
      const W = ov.clientWidth || S.W, H = ov.clientHeight || S.H;
      if (!fin) { acc += Math.abs(w) / 260 * dt; while (acc >= 1) { acc -= 1; if (luces.length < 10) nueva(); } }
      for (let k = luces.length - 1; k >= 0; k--) {
        const l = luces[k]; l.t += dt; l.x += l.vx * dt; l.y += l.vy * dt; const f = l.t / l.vida;
        if (f >= 1 || l.x < -50 || l.x > W + 50 || l.y > H + 50) { l.el.remove(); luces.splice(k, 1); continue; }
        l.el.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) translate(-50%,-50%) scale(${(.4 + Math.min(1, f * 3) * .6).toFixed(2)})`; l.el.style.opacity = f > .75 ? ((1 - f) / .25).toFixed(2) : 1;
      }
    }
    otra.onclick = () => { audio(); tomadas = 0; fin = false; cont.textContent = "✨ 0/" + total; spans.forEach((s) => s.classList.remove("ya")); otra.classList.add("off"); di(""); };
    alCerrar(() => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); });
    raf = requestAnimationFrame(cuadro); di("");
  };

  /* =====================================================================
     5. ✨ PIDE UN DESEO (cuadrito ✨): el deseo sube como una estrella y explota en fuegos artificiales
        (lo que escriba Valery NO se guarda ni se envía: solo se ve en su pantalla)
     ===================================================================== */
  FX.deseoFuegos = function (fx) {
    const D = (fx && fx.deseo) || {}, resp = Array.isArray(D.respuestas) && D.respuestas.length ? D.respuestas : ["Ese deseo ya llegó al cielo. ♥"], meta = Number(D.cuantos) > 0 ? Number(D.cuantos) : 3;
    const sug = Array.isArray(D.sugerencias) ? D.sugerencias : ["Que seamos muy felices", "Más días contigo", "Que la música nunca se acabe"];
    const ov = escena("d14-deseo", "Pide un deseo", 2), di = narrador(ov), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const caja = el("div", "d14-caja", '<input type="text" maxlength="60" autocomplete="off" aria-label="Tu deseo"><button type="button">✨ Lanzar</button>'), input = caja.querySelector("input"), lanza = caja.querySelector("button");
    input.placeholder = D.placeholder || "Escribe tu deseo…";
    const chips = el("div", "d14-chips"); sug.forEach((t) => { const b = el("button"); b.type = "button"; b.textContent = t; b.onclick = () => lanzar(t); chips.appendChild(b); });
    const pista = el("p", "d6-pista", D.pista || "Escribe un deseo (o elige uno) y mándalo a las estrellas ✨"), cont = el("p", "d14-marcador", "⭐ 0/" + meta);
    const otra = el("button", "d14-btn otra off", "↺ Pedir más deseos"); otra.type = "button";
    ov.append(cont, caja, chips, pista, otra);
    let n = 0, ocupado = false, fin = false; const timers = [];
    const later = (f, ms) => { const id = setTimeout(f, ms); timers.push(id); return id; };
    alCerrar(() => timers.forEach(clearTimeout));
    function fuegos(x, y, veces) { for (let i = 0; i < (veces || 3); i++) later(() => ov.isConnected && S.sys.burst(x + rnd(-60, 60), y + rnd(-40, 40), 90, pick(PALETAS), 340, 60), i * 220); }
    function lanzar(texto) {
      if (ocupado || fin) return; texto = String(texto || "").trim(); if (!texto) { input.focus(); return; }
      ocupado = true; input.value = ""; input.blur(); audio(); whoosh(); pista.classList.add("off"); chips.classList.add("off");
      const W = ov.clientWidth || S.W, H = ov.clientHeight || S.H, x = W * rnd(.3, .7), y = H * rnd(.2, .36);
      const e = el("i", "d14-estrella", "✨"); e.style.left = W / 2 + "px"; e.style.top = H * .72 + "px"; ov.appendChild(e); void e.offsetWidth;
      e.style.left = x + "px"; e.style.top = y + "px"; e.classList.add("sube");
      const lema = el("p", "d14-lema"); lema.textContent = texto; lema.style.left = x + "px"; lema.style.top = (y + 40) + "px"; ov.appendChild(lema);
      later(() => { e.remove(); fuegos(x, y, 3); confeti(ov, 30); campanita(3); vibra([30, 40, 30]); }, 1300);
      later(() => lema.remove(), 4300);
      later(() => {
        n++; cont.textContent = "⭐ " + n + "/" + meta; di(resp[(n - 1) % resp.length]);
        if (n >= meta) later(final, 3600); else { ocupado = false; chips.classList.remove("off"); }
      }, 1700);
    }
    function final() {
      fin = true; marcar("deseo"); di(D.final || "Tres deseos al cielo… y mi único deseo ya lo tengo: seguir a tu lado. Te quiero muchísimo, Valery. ♥");
      confeti(ov, 140); for (let i = 0; i < 6; i++) later(() => ov.isConnected && S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.15, .5), 90, pick(PALETAS), 360, 60), i * 300);
      campanita(4); arpegio(); vibra([40, 40, 80]); caja.classList.add("off"); otra.classList.remove("off");
    }
    lanza.onclick = () => lanzar(input.value);
    input.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); lanzar(input.value); } });
    otra.onclick = () => { audio(); n = 0; fin = false; ocupado = false; cont.textContent = "⭐ 0/" + meta; otra.classList.add("off"); caja.classList.remove("off"); chips.classList.remove("off"); di(""); };
    di("");
  };

  /* escena en reposo: la 🪩 central brilla y muestra ▶ */
  const buscar = () => document.querySelectorAll(".scene-day-14 .diorama-core:not([data-d14])").forEach((c) => { c.setAttribute("data-d14", "1"); c.appendChild(el("span", "d6-play", "▶")); });
  if (window.MutationObserver) new MutationObserver(() => requestAnimationFrame(buscar)).observe(document.body, { childList: true, subtree: true });
  buscar();
  const prev = FX.stopAll;
  FX.stopAll = function () { pararMusica(); if (typeof prev === "function") return prev.apply(this, arguments); };
})();
