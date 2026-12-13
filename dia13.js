/*
 * DÍA 13 · El cofre de las pistas — «La cámara del tesoro»   (PARTE 1: el cofre y la cerradura)
 *
 *   coreEffect  "cofreCerradura" → 🗝️ cofre de madera con candado de combinación. Se giran las ruedas (botones ▲▼, arrastrando,
 *                                  rueda del ratón o teclado) y se pulsa «Probar». Si la clave es incorrecta, el cofre tiembla y
 *                                  las gemas dicen cuántas cifras están bien puestas; si es correcta, cae el candado, se abre la
 *                                  tapa y aparece el tesoro. Queda abierto (se guarda en el dispositivo).
 *                                  La clave puede ser un NÚMERO (ruedas) o una FRASE (campo de texto con casillas por palabra; se ignoran
 *                                  mayúsculas, tildes y la ñ). Con frase, las gemas cuentan las palabras que ya encajan.
 *   propEffects (PARTE 2 · las pistas, una por cuadrito; todas hablan de la frase)
 *               "pistaVela"      → 🕯️ la vela: cada toque proyecta una sombra en el muro; al final, las letras con que empieza cada palabra
 *               "pistaPergamino" → 📜 el pergamino: se desenrolla y trae una adivinanza por cada palabra de la frase
 *               "pistaBrujula"   → 🧭 la brújula: la aguja gira y se detiene tres veces; cada parada dice qué papel tiene cada palabra
 *               "pistaMoneda"    → 🪙 la moneda: tres tiradas, cada una cuenta algo sobre la frase; al final, «dila en voz alta»
 *   
 *   PARTE 3 · EL TESORO: al abrirse, el cofre suelta una foto (polaroid) y una carta (sobre). Al tocar la foto se ve grande con su texto;
 *             al tocar el sobre se lee la carta, párrafo a párrafo. Cuando ha visto las dos, aparece el mensaje final con fuegos artificiales.
 *             Todo se edita en content.js > día 13 > effects > tesoro (foto, fotoTexto, cartaTitulo, carta, firma, final).
 *   PARTE 4 · LA AYUDA (solo con clave en forma de frase): botón «💡 Pista» bajo el candado. Cada pista se desbloquea tras unos segundos de espera
 *             (cada intento fallido acorta la espera) y va de menos a más: señala la pista que aún no ha mirado, cuenta la estructura de la frase,
 *             escribe la primera palabra, luego las dos primeras y, al final, la frase entera para que pueda abrir el cofre sin frustrarse.
 *             Textos y tiempos en content.js > día 13 > effects > ayuda, ayudaVistas, ayudaEspera.
 *   PARTE 5 · PULIDO: ajustes para celular (columna con scroll seguro, botones de 44 px, foto 3:4 completa en el visor, pergamino sin cortes,
 *             Escape cierra el visor, movimiento reducido). La foto del cofre es media/fotos/dia13-cofre.jpg.
 *
 * Clave, textos y tesoro se editan en content.js > día 13 > "effects". Para volver a cerrar el cofre al probar: abre la página con ?probar
 * y usa el botón «volver a cerrar». Reutiliza dia6.js: va DESPUÉS de dia11.js en index.html.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia13.js: falta dia6.js"); return; }
  const { el, rnd, pick, tono, ruido, campanita, arpegio, whoosh, abrirCapa, lienzo, esperar, alCerrar, audio } = U;
  const KEY = "valery-d13-abierto", MUSICA = "media/musica/musica-dia-13.mp3", PAL = [["#ffd23f", "#ff9d2e", "#fff4dd"], ["#ffe9a6", "#ff8fc7", "#fff"]];
  const DEF = {
    clave: "mi bella niña",
    cercaFrase: ["El cofre ni se inmuta…", "Una palabra encajó por dentro. ¡Vas bien!", "Dos palabras en su lugar… ¡solo falta una!"],
    pista: "La clave es una frase que él siempre te dice. Busca las pistas en la escena.",
    cerca: ["El cofre ni se inmuta…", "Algo hizo clic por dentro. ¡Sigue buscando pistas!", "Cada vez más cerca… una cifra más y cede.", "¡Casi! Solo falta una cifra en su lugar."],
    abre: "¡Clic! El candado cede y el cofre se abre para ti.",
    ayuda: [
      { t: "Todavía no has mirado: {faltan}. Cada uno guarda una parte de la frase." },
      { t: "Son tres palabras, de 2, 5 y 4 letras. Es lo que él siempre te dice." },
      { t: "La primera palabra es «mi». Te la dejé escrita.", llena: 1 },
      { t: "Ya van dos: «mi bella». Solo falta una palabra de 4 letras que empieza con n.", llena: 2 },
      { t: "Te regalo la frase completa. Solo tienes que pulsar Probar. 💗", llena: 3 }
    ],
    ayudaVistas: "Ya miraste todas las pistas: léelas juntas, en orden, como si fueran una sola frase.",
    tesoro: {
      titulo: "Lo que guardé para ti", foto: "media/fotos/dia13-cofre.jpg", fotoTexto: "[PERSONAL: qué foto es y por qué la guardaste en el cofre]",
      cartaTitulo: "Para mi bella niña", carta: ["[PERSONAL: aquí irá tu carta]"], firma: "Con todo mi cariño, Cristhian ♥",
      final: "Eso es todo lo que guardé para ti. Gracias por abrir el cofre hasta el final. ♥"
    }
  };
  const G = (fx, k) => (fx && fx[k] != null && fx[k] !== "" ? fx[k] : DEF[k]);
  const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const PK = "valery-d13-pistas";
  const hallas = () => { try { return JSON.parse(localStorage.getItem(PK) || "[]"); } catch (e) { return []; } };
  const halla = (n) => { try { const a = hallas(); if (!a.includes(n)) { a.push(n); localStorage.setItem(PK, JSON.stringify(a)); } } catch (e) {} };
  const probando = /[?&]probar/.test(location.search);
  const abierto = () => { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  const guarda = (v) => { try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) {} };

  let musa = null;
  function musica(fx) {
    try {
      const src = (fx && fx.musica) || MUSICA;
      if (!musa || musa.__o !== src) { if (musa) musa.pause(); musa = new Audio(src); musa.__o = src; musa.loop = true; musa.volume = .25; }
      if (!U.silencio()) musa.play().catch(() => {});
      alCerrar(() => { if (musa) musa.pause(); });
    } catch (e) {}
  }

  const CERRADURA = (n) => {
    let r = ""; for (let i = 0; i < n; i++) r += `<div class="rueda" role="spinbutton" tabindex="0" aria-label="Cifra ${i + 1}" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0"><button type="button" class="up" aria-label="Subir">▲</button><b>0</b><button type="button" class="dn" aria-label="Bajar">▼</button></div>`;
    return r;
  };

  /* =====================================================================
     1. 🗝️ EL COFRE Y LA CERRADURA (cuadrito central)
     ===================================================================== */
  FX.cofreCerradura = function (fx) {
    const raw = String(G(fx, "clave")), texto = /[a-zñáéíóú]/i.test(raw), palabras = texto ? norm(raw).split(" ") : [];
    const clave = texto ? palabras.join("") : (raw.replace(/\D/g, "").slice(0, 6) || "0412"), N = texto ? palabras.length : Math.max(3, clave.length);
    const cerca = texto ? (fx && fx.cercaFrase && fx.cercaFrase.length ? fx.cercaFrase : DEF.cercaFrase) : (fx && fx.cerca && fx.cerca.length ? fx.cerca : DEF.cerca);
    const ov = abrirCapa("d13 d13-cofre", "El cofre secreto"); musica(fx);
    const S = lienzo(ov, (cx, dt, t, S) => { if (Math.random() < .1) S.sys.rise(rnd(0, S.W), S.H + 4, "#ffd98a"); S.sys.draw(cx, dt); });
    ov.appendChild(el("div", "d13-bg", '<i class="muro"></i><i class="antorcha"></i><i class="antorcha b"></i><i class="suelo"></i>'));
    ov.appendChild(el("p", "d6-pista", G(fx, "pista")));
    const col = el("div", "d13-col");
    col.innerHTML = '<div class="d13-cofre-c" aria-hidden="true"><div class="luz"></div><div class="tapa"><i class="fl a"></i><i class="fl b"></i></div><div class="cuerpo"><i class="fl a"></i><i class="fl b"></i><div class="placa"><span class="candado">🔒</span></div></div></div>' +
      '<div class="d13-panel"><div class="gemas">' + "<i></i>".repeat(N) + '</div><div class="d13-pistas" aria-label="Pistas encontradas">' + ["🕯️", "📜", "🧭", "🪙"].map((e, i) => `<span class="${hallas().includes(i) ? "on" : ""}">${e}</span>`).join("") + '</div>' + (texto ? '<input class="d13-frase" type="text" placeholder="Escribe la clave…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Clave del cofre"><p class="d13-patron">' + raw.trim().split(/\s+/).map((w) => "_ ".repeat(w.length).trim()).join("&nbsp;&nbsp;&nbsp;") + '</p>' : '<div class="ruedas">' + CERRADURA(N) + '</div>') + '<button type="button" class="d13-probar">🔑 Probar</button><p class="d13-msg" aria-live="polite"></p>' + (texto ? '<p class="d13-hint" aria-live="polite"></p><button type="button" class="d13-ayuda" hidden></button>' : '') + '</div>';
    ov.appendChild(col);
    /* cuadro de música (abajo): play/pausa, barra y tiempo; comparte el mismo audio de fondo */
    const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
    const dock = el("div", "d13-dock", '<button type="button" class="dk-play" aria-label="Reproducir o pausar la música">▶</button><div class="dk-info"><b></b><input type="range" class="dk-bar" min="0" max="1000" value="0" aria-label="Posición de la canción"></div><span class="dk-t">0:00</span>');
    dock.querySelector("b").textContent = "♫ " + ((fx && fx.musicaTitulo) || "Música para ti");
    ov.appendChild(dock);
    (function () {
      const pb = dock.querySelector(".dk-play"), bar = dock.querySelector(".dk-bar"), tt = dock.querySelector(".dk-t"); let arrastra = false;
      const pinta = () => { if (!musa) return; const d = musa.duration || 0; pb.textContent = musa.paused ? "▶" : "❚❚"; if (!arrastra) bar.value = d ? Math.round(musa.currentTime / d * 1000) : 0; tt.textContent = fmt(musa.currentTime) + (d ? " / " + fmt(d) : ""); };
      pb.onclick = () => { if (!musa) return; if (musa.paused) musa.play().catch(() => {}); else musa.pause(); pinta(); };
      bar.addEventListener("input", () => { arrastra = true; if (musa && musa.duration) musa.currentTime = bar.value / 1000 * musa.duration; tt.textContent = fmt(musa && musa.currentTime); });
      bar.addEventListener("change", () => { arrastra = false; pinta(); });
      ["play", "pause", "timeupdate", "loadedmetadata", "ended"].forEach((e) => musa && musa.addEventListener(e, pinta));
      alCerrar(() => { ["play", "pause", "timeupdate", "loadedmetadata", "ended"].forEach((e) => musa && musa.removeEventListener(e, pinta)); });
      pinta();
    })();
    const cofre = col.querySelector(".d13-cofre-c"), panel = col.querySelector(".d13-panel"), msg = col.querySelector(".d13-msg"), ruedas = [...col.querySelectorAll(".rueda")], gemas = [...col.querySelectorAll(".gemas i")], btn = col.querySelector(".d13-probar"), inp = col.querySelector(".d13-frase");
    if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });
    let falla = null, ivA = null; const val = ruedas.map(() => 0);
    const pon = (i, v) => { val[i] = (v + 10) % 10; const r = ruedas[i]; r.querySelector("b").textContent = val[i]; r.setAttribute("aria-valuenow", val[i]); r.classList.remove("gira"); void r.offsetWidth; r.classList.add("gira"); audio(); tono(640 + val[i] * 30, 0, .04, "square", .02); };
    ruedas.forEach((r, i) => {
      r.querySelector(".up").onclick = () => pon(i, val[i] + 1); r.querySelector(".dn").onclick = () => pon(i, val[i] - 1);
      r.addEventListener("keydown", (e) => { if (e.key === "ArrowUp") { e.preventDefault(); pon(i, val[i] + 1); } else if (e.key === "ArrowDown") { e.preventDefault(); pon(i, val[i] - 1); } else if (/^\d$/.test(e.key)) { pon(i, +e.key); if (ruedas[i + 1]) ruedas[i + 1].focus(); } else if (e.key === "Enter") btn.click(); });
      r.addEventListener("wheel", (e) => { e.preventDefault(); pon(i, val[i] + (e.deltaY < 0 ? 1 : -1)); }, { passive: false });
      let y0 = null; r.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; y0 = e.clientY; try { r.setPointerCapture(e.pointerId); } catch (x) {} });
      r.addEventListener("pointermove", (e) => { if (y0 == null) return; const d = e.clientY - y0; if (Math.abs(d) > 18) { pon(i, val[i] + (d < 0 ? 1 : -1)); y0 = e.clientY; } });
      const suelta = () => { y0 = null; }; r.addEventListener("pointerup", suelta); r.addEventListener("pointercancel", suelta);
    });

    /* PARTE 3 · lo que guarda el cofre: una foto y una carta */
    const VK = "valery-d13-visto"; let visto = {}; try { visto = JSON.parse(localStorage.getItem(VK) || "{}"); } catch (e) {}
    const marcaVisto = (k) => { visto[k] = 1; try { localStorage.setItem(VK, JSON.stringify(visto)); } catch (e) {} };
    function visor(clase, html) {
      const v = el("div", "d13-visor " + clase, '<button type="button" class="d13-vx" aria-label="Cerrar">✕</button>' + html); v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); ov.appendChild(v); requestAnimationFrame(() => { v.classList.add("on"); try { v.querySelector(".d13-vx").focus({ preventScroll: true }); } catch (x) {} }); whoosh();
      const tecla = (e) => { if (!v.isConnected) { document.removeEventListener("keydown", tecla, true); return; } if (e.key === "Escape") { e.stopImmediatePropagation(); v.querySelector(".d13-vx").click(); } }; document.addEventListener("keydown", tecla, true);
      return { v, cierra: (fn) => { let hecho = false; const c = () => { if (hecho) return; hecho = true; document.removeEventListener("keydown", tecla, true); v.classList.remove("on"); setTimeout(() => v.remove(), 400); if (fn) fn(); }; v.querySelector(".d13-vx").onclick = c; v.addEventListener("click", (e) => { if (e.target === v) c(); }); } };
    }
    function joyas(fx0, rapido) {
      const T = Object.assign({}, DEF.tesoro, G(fx0, "tesoro")), pers = (t) => /\[PERSONAL/.test(t || "");
      const box = el("div", "d13-joyas", `<h3>${T.titulo}</h3><div class="fila"><button type="button" class="joya jfoto" aria-label="Ver la foto"><span class="pol"><img alt=""><i>🖼️</i></span><small>📷 Una foto</small></button><button type="button" class="joya jcarta" aria-label="Leer la carta"><span class="sobre">💌</span><small>Una carta</small></button></div><p class="d13-final"></p>`);
      const im = box.querySelector(".pol img"), pol = box.querySelector(".pol"), fin = box.querySelector(".d13-final");
      im.decoding = "async"; im.onerror = () => { im.remove(); pol.classList.add("falta"); }; im.src = T.foto;
      const termina = (primera) => { if (!(visto.foto && visto.carta)) return; fin.textContent = T.final; fin.classList.add("on"); if (primera) { arpegio(); campanita(4); for (let i = 0; i < 6; i++) setTimeout(() => { if (ov.isConnected) S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.12, .45), 80, pick(PAL), 360, 60); }, i * 400); } };
      box.querySelector(".jfoto").onclick = () => {
        audio(); const ph = el("div", "gr", `<span class="pol grande${im.isConnected ? "" : " falta"}">${im.isConnected ? `<img src="${T.foto}" alt="Foto del cofre">` : "<i>🖼️</i>"}</span><p class="${pers(T.fotoTexto) ? "pers" : ""}">${T.fotoTexto}</p>`);
        const w = visor("vfoto", ""); w.v.appendChild(ph); const nuevo = !visto.foto; marcaVisto("foto"); campanita(2); S.sys.burst(S.W / 2, S.H * .4, 40, PAL[1], 240, 40);
        w.cierra(() => termina(nuevo && visto.carta));
      };
      box.querySelector(".jcarta").onclick = () => {
        audio(); const ps = (T.carta || []).map((p) => `<p>${p}</p>`).join(""), todo = (T.carta || []).join(" ");
        const w = visor("vcarta", `<article class="papel${pers(todo) ? " pers" : ""}"><h4>${T.cartaTitulo}</h4>${ps}<p class="firma">${T.firma}</p></article>`);
        const lista = [...w.v.querySelectorAll(".papel p")], nuevo = !visto.carta; lista.forEach((p) => p.classList.add("tapada"));
        lista.forEach((p, i) => esperar(ov, () => { p.classList.remove("tapada"); if (i > 0) p.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 500 + i * 1500));
        marcaVisto("carta"); w.cierra(() => termina(nuevo && visto.foto));
      };
      if (probando) { const b = el("button", "d13-reset", "↺ volver a cerrar (modo prueba)"); b.type = "button"; b.onclick = () => { guarda(false); try { localStorage.removeItem(VK); localStorage.removeItem(PK); } catch (e) {} ov.remove(); FX.stopAll && FX.stopAll(); location.reload(); }; box.appendChild(b); }
      col.appendChild(box); requestAnimationFrame(() => box.classList.add("on")); if (rapido) termina(false);
    }
    function abre(rapido) {
      ruedas.forEach((r, i) => { r.classList.add("ok"); r.querySelector("b").textContent = clave[i] || val[i]; }); btn.disabled = true; if (inp) { inp.value = raw; inp.disabled = true; inp.classList.add("ok"); } ov.classList.add("abierto");
      const dur = rapido ? 0 : 1; if (ivA) { clearInterval(ivA); ivA = null; }
      if (!rapido) { campanita(3); ruido(0, .7, 600, 1, .1, "lowpass"); tono(180, .1, .5, "sine", .08, 90); arpegio(); }
      setTimeout(() => { cofre.classList.add("abre"); msg.textContent = G(fx, "abre"); S.sys.burst(S.W / 2, S.H * .3, rapido ? 0 : 140, PAL[0], 420, 70); if (!rapido) for (let i = 0; i < 5; i++) setTimeout(() => { if (ov.isConnected) S.sys.burst(S.W * rnd(.15, .85), S.H * rnd(.12, .4), 80, pick(PAL), 360, 60); }, 500 + i * 380); }, 700 * dur);
      setTimeout(() => { if (ov.isConnected) { panel.classList.add("fin"); joyas(fx, rapido); } }, rapido ? 100 : 3000);
    }
    btn.onclick = () => {
      audio(); let ok, bien;
      if (texto) { const t = norm(inp.value), tw = t.split(" ").filter(Boolean); ok = t.replace(/ /g, "") === clave; bien = palabras.filter((w, i) => tw[i] === w || (tw.length !== palabras.length && t.includes(w))).length; }
      else { ok = val.every((v, i) => String(v) === (clave[i] || "0")); bien = val.filter((v, i) => String(v) === (clave[i] || "0")).length; }
      gemas.forEach((g, i) => g.classList.toggle("on", i < bien));
      if (ok) { guarda(true); abre(false); return; }
      msg.textContent = texto ? cerca[Math.min(cerca.length - 1, bien)] : cerca[Math.min(cerca.length - 1, Math.round(bien / (N - 1) * (cerca.length - 1)))];
      if (falla) falla();
      cofre.classList.remove("tiembla"); void cofre.offsetWidth; cofre.classList.add("tiembla"); tono(120, 0, .3, "sawtooth", .05, 70); ruido(0, .2, 300, 1, .08, "lowpass");
      const r = col.querySelector(".placa").getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top + r.height / 2, 14, ["#ff6b6b", "#ffb3b3"], 150, 20);
    };
    /* PARTE 4 · la ayuda */
    if (texto) {
      const AY = fx && fx.ayuda && fx.ayuda.length ? fx.ayuda : DEF.ayuda, ESP = fx && fx.ayudaEspera && fx.ayudaEspera.length ? fx.ayudaEspera : [20, 35];
      const orig = raw.trim().split(/\s+/), ab = col.querySelector(".d13-ayuda"), hint = col.querySelector(".d13-hint"), NOM = ["la vela", "el pergamino", "la brújula", "la moneda"];
      let nivel = 0, lista = Date.now() + ESP[0] * 1000;
      const pinta = () => {
        if (nivel >= AY.length) { ab.disabled = true; ab.classList.remove("lista"); ab.textContent = "💡 Ya no quedan pistas"; return; }
        const f = Math.ceil((lista - Date.now()) / 1000);
        if (f > 0) { ab.disabled = true; ab.textContent = `💡 Pista ${nivel + 1}/${AY.length} en ${f} s`; } else { ab.disabled = false; ab.classList.add("lista"); ab.textContent = `💡 Pedir la pista ${nivel + 1}/${AY.length}`; }
      };
      ab.hidden = false; ivA = setInterval(pinta, 500); alCerrar(() => clearInterval(ivA)); pinta();
      falla = () => { lista -= 10000; pinta(); };
      ab.onclick = () => {
        if (ab.disabled) return; audio(); const it = AY[nivel], o = typeof it === "string" ? { t: it } : it; let t = o.t;
        if (t.indexOf("{faltan}") >= 0) { const f = NOM.filter((n, i) => !hallas().includes(i)); t = f.length ? t.replace("{faltan}", f.join(", ")) : ((fx && fx.ayudaVistas) || DEF.ayudaVistas); }
        hint.textContent = "💡 " + t; hint.classList.remove("on"); void hint.offsetWidth; hint.classList.add("on");
        if (o.llena) { inp.value = orig.slice(0, o.llena).join(" ") + (o.llena < orig.length ? " " : ""); inp.focus(); }
        nivel++; lista = Date.now() + ESP[Math.min(nivel, ESP.length - 1)] * 1000; ab.classList.remove("lista"); campanita(1); pinta();
      };
    }
    alCerrar(() => { if (musa) musa.pause(); });
    if (abierto()) abre(true); else msg.textContent = texto ? "Escribe la frase y prueba." : "Gira las ruedas y prueba una clave.";
  };


  /* =====================================================================
     PARTE 2 · LAS PISTAS (los 4 cuadritos de la escena)
     ===================================================================== */
  const DEFP = {
    vela: ["Hay una clave, y es una frase.", "Son tres palabras. Las ha dicho muchas veces… sobre todo al empezar a escribirte.", "Las tres empiezan así: m_  b_ _ _ _  n_ _ _ _", "Ahora la llama lo sabe todo. ¿Tú también?"],
    pergamino: [
      { t: "Soy muy pequeña, pero digo de quién es su cariño: suyo, para ti. (2 letras)", p: "_ _" },
      { t: "Soy lo que ve cada vez que te mira, y lo dice con el corazón. (5 letras)", p: "_ _ _ _ _" },
      { t: "Con ternura te llama así, como a alguien muy querida, aunque ya seas toda una mujer admirable. (4 letras)", p: "_ _ _ _" }
    ],
    pergaminoFinal: "Léelas en orden: eso es lo que siempre te dice. ♥",
    brujula: ["Al norte, lo que es suyo: la palabra que dice «de él, para ti».", "Al este, lo que ve: la palabra que habla de tu belleza.", "Al sur, lo que eres para él: la palabra que habla de tu ternura."],
    brujulaFinal: "Norte, este, sur: ya tienes la frase completa. Pruébala en el cofre.",
    moneda: ["Cara: es una frase corta, de tres palabras.", "Sello: no es un número ni una fecha; son palabras de cariño.", "Cara: casi siempre la lees en tu celular."],
    monedaFinal: "Dila en voz alta, como la oyes en tus mensajes… y pruébala en el cofre. ♥"
  };
  function capa13(fx, clase, aria, pista) {
    const ov = abrirCapa("d13 " + clase, aria); musica(fx);
    ov.appendChild(el("div", "d13-bg", '<i class="muro"></i><i class="antorcha"></i><i class="antorcha b"></i><i class="suelo"></i>'));
    if (pista) ov.appendChild(el("p", "d6-pista", pista));
    const S = lienzo(ov, (cx, dt, t, S) => { if (Math.random() < .08) S.sys.rise(rnd(0, S.W), S.H + 4, "#ffd98a"); S.sys.draw(cx, dt); });
    const di = U.narrador(ov); const f = ov.querySelector(".d6-frase"); if (f) f.classList.add("d13-fr");
    return { ov, S, di };
  }
  const hecho = (n, ov) => { halla(n); ov.classList.add("hecha"); };

  /* 🕯️ la vela: cada toque, una sombra en el muro */
  FX.pistaVela = function (fx) {
    const L = fx && fx.vela && fx.vela.length ? fx.vela : DEFP.vela;
    const { ov, S, di } = capa13(fx, "d13-vela", "La vela", "🕯️ Toca la vela");
    const v = el("button", "d13-vela-b", '<i class="llama"></i><i class="cera"></i>'); v.type = "button"; v.setAttribute("aria-label", "Vela"); ov.appendChild(v);
    let n = 0; di("");
    v.onclick = () => {
      audio(); const k = Math.min(n, L.length - 1); di(L[k]); n++; ov.style.setProperty("--fuerza", Math.min(1, .35 + n * .22)); v.classList.remove("sopla"); void v.offsetWidth; v.classList.add("sopla");
      const r = v.getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top, 18, ["#ffd23f", "#ff9d2e", "#fff4dd"], 160, 30); tono(rnd(300, 420), 0, .3, "sine", .03, 600);
      ov.querySelector(".d6-pista").classList.add("off"); if (n >= L.length) { hecho(0, ov); arpegio(); }
    };
  };

  /* 📜 el pergamino: una adivinanza por palabra */
  FX.pistaPergamino = function (fx) {
    const L = (fx && fx.pergamino && fx.pergamino.length ? fx.pergamino : DEFP.pergamino), fin = (fx && fx.pergaminoFinal) || DEFP.pergaminoFinal;
    const { ov, S, di } = capa13(fx, "d13-perg", "El pergamino", "📜 Toca el pergamino");
    const p = el("button", "d13-pergamino", '<i class="rodillo"></i><div class="hoja"></div><i class="rodillo b"></i>'); p.type = "button"; ov.appendChild(p); const hoja = p.querySelector(".hoja"); let n = 0;
    p.onclick = () => {
      audio(); if (n === 0) { p.classList.add("abre"); whoosh(); ov.querySelector(".d6-pista").classList.add("off"); }
      if (n < L.length) { const r = el("p", "d13-riddle", `<b>${n + 1}.</b> ${L[n].t}<span>${L[n].p || ""}</span>`); hoja.appendChild(r); requestAnimationFrame(() => r.classList.add("on")); tono(rnd(500, 700), 0, .12, "triangle", .03); n++; if (n === L.length) { hecho(1, ov); esperar(ov, () => { di(fin); campanita(2); S.sys.burst(S.W / 2, S.H * .3, 60, ["#ffd23f", "#fff4dd"], 260, 40); }, 700); } }
    };
  };

  /* 🧭 la brújula: la aguja se detiene tres veces */
  FX.pistaBrujula = function (fx) {
    const L = (fx && fx.brujula && fx.brujula.length ? fx.brujula : DEFP.brujula), fin = (fx && fx.brujulaFinal) || DEFP.brujulaFinal, RUM = [0, 90, 180];
    const { ov, S, di } = capa13(fx, "d13-bruj", "La brújula", "🧭 Toca la brújula");
    const b = el("button", "d13-brujula", '<span class="n">N</span><span class="e">E</span><span class="s">S</span><span class="o">O</span><i class="aguja"></i><i class="eje"></i>'); b.type = "button"; ov.appendChild(b); const ag = b.querySelector(".aguja"); let n = 0, giro = 0, ocupada = false; di("");
    b.onclick = () => {
      if (ocupada || n >= L.length) return; ocupada = true; audio(); ov.querySelector(".d6-pista").classList.add("off");
      const k = n; n++; giro += 720 + ((RUM[k] - (giro % 360)) + 360) % 360; ag.style.transform = `translate(-50%,-100%) rotate(${giro}deg)`;
      for (let i = 0; i < 8; i++) tono(300 + i * 40, i * .08, .05, "square", .015);
      esperar(ov, () => { ocupada = false; di(L[k]); campanita(1); const r = b.getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top + r.height / 2, 30, ["#ffd23f", "#fff4dd"], 200, 30); if (n >= L.length) { hecho(2, ov); b.classList.add("fin"); esperar(ov, () => di(fin), 4200); } }, 1500);
    };
  };

  /* 🪙 la moneda: tres tiradas */
  FX.pistaMoneda = function (fx) {
    const L = (fx && fx.moneda && fx.moneda.length ? fx.moneda : DEFP.moneda), fin = (fx && fx.monedaFinal) || DEFP.monedaFinal;
    const { ov, S, di } = capa13(fx, "d13-mon", "La moneda", "🪙 Toca la moneda para lanzarla");
    const m = el("button", "d13-moneda", '<span class="c">♥</span><span class="s">✦</span>'); m.type = "button"; ov.appendChild(m); let n = 0, cara = true, vuelo = false; di("");
    m.onclick = () => {
      if (vuelo || n >= L.length) return; vuelo = true; audio(); ov.querySelector(".d6-pista").classList.add("off"); m.classList.remove("lanza"); void m.offsetWidth; m.classList.add("lanza");
      tono(900, 0, .08, "triangle", .04, 1500); tono(1400, .9, .25, "sine", .05);
      esperar(ov, () => { cara = !cara; m.classList.toggle("sello", !cara); di(L[n]); campanita(1); S.sys.burst(S.W / 2, S.H * .55, 24, ["#ffd23f", "#fff4dd"], 200, 30); n++; vuelo = false; if (n >= L.length) { hecho(3, ov); esperar(ov, () => { di(fin); arpegio(); }, 3800); } }, 1000);
    };
  };

  /* escena en reposo: el cofre central brilla */
  const buscar = () => document.querySelectorAll(".scene-day-13 .diorama-core:not([data-d13])").forEach((c) => { c.setAttribute("data-d13", "1"); c.appendChild(el("span", "d6-play", "▶")); });
  if (window.MutationObserver) new MutationObserver(() => requestAnimationFrame(buscar)).observe(document.body, { childList: true, subtree: true });
  buscar();
  const prev = FX.stopAll;
  FX.stopAll = function () { if (musa) musa.pause(); if (typeof prev === "function") return prev.apply(this, arguments); };
})();
