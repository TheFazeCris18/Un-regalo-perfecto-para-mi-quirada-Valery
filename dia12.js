/*
 * DÍA 12 · Un invierno en miniatura  — COMPLETO: la esfera, las mejoras, los 4 cuadritos, Gangle y el pulido final
 *
 * Se añade a window.ValeryFX, igual que los días 2–11 (reutiliza las utilidades de dia6.js, que debe cargarse antes):
 *   coreEffect  "esferaNieve"  → ❄️ esfera de nieve a pantalla completa: paisaje nocturno con casita, muñeco y árbol,
 *                                 que se "gira" con el dedo (efecto de capas) y se agita al tocarla.
 *     · frases distintas en cada sacudida; con cada una la casita se ilumina más
 *     · "Escribir en la nieve": dibujas con el dedo y el trazo se borra solo
 *     · al llegar a la sacudida "sorpresaEn" (3) aparece el recuerdo: foto de ustedes + carta
 *     · canción de fondo (effects.musica) y un trineo que cruza el cielo de vez en cuando
 *
 * Todos los textos se editan en content.js, día 12, propiedad "effects" (pista, frases, placa).
 * Sin Three.js: SVG + lienzo 2D + CSS, funciona sin conexión.
 *
 *   propEffects "casitaLuces"  → 🏠 la casita de las luces: repite la melodía de luces (3 rondas) y se enciende la guirnalda
 *               "munecoArma"   → ⛄ armas el muñeco de nieve (3 bolas + 5 accesorios) y cobra vida
 *               "arbolDeseos"  → 🎄 cuelgas 6 adornos (un deseo cada uno) y el árbol se ilumina
 *               "copoPropio"   → 🌨️ dibujas tu propio copo (simetría de 6 puntas) y lo sueltas al cielo
 *   En la esfera: tocar al muñeco o al árbol los hace reaccionar, saludo según la hora y la nieve se acumula en el suelo.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const B = FX._d6;
  if (!B) { console.warn("dia12.js necesita dia6.js cargado antes."); return; }
  const { el, rnd, pick, clamp, TAU, tono, ruido, arpegio, whoosh, abrirCapa, narrador, lienzo, esperar, alCerrar, silencio } = B;
  const REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ------------------------------------------------------------ textos por defecto (se editan en content.js) */
  const DEF = {
    pista: "Toca la esfera para despertar la nieve ❄️",
    pista2: "Sigue agitándola: con cada sacudida la casita se ilumina más ✨",
    pistaDibujo: "Dibuja con el dedo en la nieve ✍️ (el trazo se borra solo)",
    frases: [
      "Dentro de esta esfera cabe un invierno pequeño, hecho para ti.",
      "Que cada copo te traiga un poquito de calma, mi querida Valery.",
      "Afuera puede hacer frío, pero aquí dentro todo se siente tibio, como cuando estás cerca.",
      "La Navidad también es esto: luces tibias, nieve suave y alguien pensando en ti.",
      "Si pudiera guardar un momento en una esfera, sería este: tú sonriendo y la nieve cayendo despacito.",
      "Que este diciembre te abrace con calma, mi bella niña.",
      "Cada lucecita de esta casa es un deseo bonito para ti."
    ],
    placa: "Para Valery · Navidad",
    sorpresaAviso: "Mira… la casita guardaba algo para ti.",
    cartaTitulo: "Para ti, mi querida Valery",
    carta: [
      "Diciembre huele a luces, a chocolate caliente y a ganas de abrazar fuerte a quien uno quiere. Y cuando pienso en todo eso, apareces tú.",
      "Este año tuvimos días cansados, exámenes y mil cosas por hacer, pero también risas, momentos pequeños y fotos como esta que no cambiaría por nada.",
      "Ojalá esta esfera te recuerde que, aunque afuera haga frío o el día pese, siempre puedes volver a un lugar tranquilo… y que ese lugar también puedo ser yo.",
      "Gracias por ser mi calma en medio del invierno. Feliz Navidad, mi bella niña. Te quiero muchísimo."
    ],
    firma: "Con todo mi cariño, Cristhian ♥",
    pie: "Nosotros ♥",
    foto: "media/fotos/dia12-foto.jpg",
    musica: "media/musica/musica-dia-12.mp3",
    gangle: ["¡Hola, Valery! Soy Gangle… y perdí mi máscara feliz en la nieve.", "¿Me ayudas? Agita la esfera y seguro aparece."],
    gangleGracias: "¡La encontraste! Ahora sí puedo sonreír. Con razón dicen que contigo todo mejora. 🎭",
    gangleFeliz: ["Alguien me contó que tu sonrisa es su parte favorita del día.", "Aquí entre nos: este invierno lo armaron pensando en ti.", "Si un día te sientes apagadita, vuelve: te presto mi máscara feliz."],
    todoCompleto: "Completaste los cuatro rincones de este invierno. Ahora toda la esfera brilla por ti, mi bella niña. ♥",
    saludoManana: "Buenos días, mi querida Valery. Que hoy empiece suave y bonito, como esta nieve.",
    saludoTarde: "Buenas tardes, Valery. Ojalá hoy te hayan sonreído un poquito.",
    saludoNoche: "Buenas noches, mi bella niña. Qué bonito que cierres el día en esta esfera.",
    munecoGlobo: ["¡Hola, Valery! Me hicieron con mucho cariño.", "¡Brrr! Qué frío… pero contigo se siente tibio.", "Dicen que los muñecos de nieve no duran… yo me quedo contigo en esta esfera.", "¿Viste mi bufanda? La eligió alguien que te quiere mucho."],
    arbolGlobo: ["Pide un deseo… yo lo guardo entre mis luces ✨", "Mis lucecitas brillan más cuando sonríes.", "Feliz Navidad, mi querida Valery 🎄"],
    casita: ["Una luz por cada vez que me haces sonreír.", "Otra por cada vez que me haces sentir en casa.", "Y la última, por todas las veces que me haces querer ser mejor."],
    casitaFinal: "Toda la casita brilla… como brillo yo cuando estoy contigo. Feliz Navidad, mi bella niña. ♥",
    casitaPista: "Mira la melodía de luces… y repítela",
    munecoBolas: ["Primero la base: firme y redondita.", "Ahora el centro, donde cabe un corazón bien tibio.", "Y la cabeza… ¡ya parece alguien!"],
    munecoPiezas: ["Una nariz de zanahoria: para olfatear el chocolate caliente.", "Una bufanda roja, para que no sienta frío (ni tú tampoco).", "Un sombrero elegante, porque merece verse bien.", "Botones de carbón: uno por cada abrazo que te debo.", "Y dos ramitas por brazos, para abrazarte cuando quieras."],
    munecoFinal: "¡Está vivo! Y dice que eres la mejor amiga que un muñeco de nieve podría tener… bueno, y algo más. ♥",
    munecoDice: ["¡Hola, Valery! Gracias por armarme.", "Me siento muy bien hecho. Tienes buenas manos.", "No me derritas con tanta ternura, ¿sí?", "Cristhian dice que eres lo más bonito de este invierno.", "¡Otra vez, otra vez! Me encanta que me toques."],
    arbol: ["Deseo que nunca te falte calma, ni en los días más cargados.", "Deseo que tus sueños se acomoden a tu ritmo, sin prisa.", "Deseo que siempre tengas a alguien que te abrace cuando todo pese.", "Deseo que tu sonrisa siga iluminando todo lo que toca.", "Deseo que este diciembre te regale descanso y muchas risas.", "Y deseo estar ahí para verlo, mi querida Valery."],
    arbolFinal: "El árbol ya brilla: cada luz es un deseo que lleva tu nombre. ♥",
    copo: "Ningún copo de nieve es igual a otro… y tampoco hay nadie como tú.",
    copoSuelta: "Tu copo subió al cielo y se quedó brillando: así de única eres para mí, mi bella niña. ♥"
  };
  const T = (fx, k) => (fx && Array.isArray(fx[k]) && fx[k].length ? fx[k] : fx && typeof fx[k] === "string" && fx[k] ? fx[k] : DEF[k]);

  /* ------------------------------------------------------------ progreso: qué cuadritos ya completó */
  const CLAVE = "valery-dia12";
  const hechos = () => { try { const v = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(v) ? v : []; } catch (_) { return []; } };
  const logro = (k) => { try { const v = hechos(); if (!v.includes(k)) localStorage.setItem(CLAVE, JSON.stringify(v.concat(k))); } catch (_) {} };
  const completo = () => ["casita", "muneco", "arbol", "copo"].every((k) => hechos().includes(k));

  /* ------------------------------------------------------------ paisaje (SVG por capas, para el efecto de giro) */
  // todas las capas usan viewBox "-48 0 496 400": la esfera muestra la zona 0..400 y el resto queda para el desplazamiento
  const VB = "-48 0 496 400";
  const svg = (defs, body) => `<svg viewBox="${VB}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>${defs}</defs>${body}</svg>`;
  const f1 = (n) => n.toFixed(1);

  function cielo() {
    let est = "";
    for (let i = 0; i < 36; i++) est += `<circle class="d12-estr" style="--d:${rnd(0, 3).toFixed(2)}s" cx="${f1(rnd(-30, 430))}" cy="${f1(rnd(8, 200))}" r="${rnd(.7, 1.9).toFixed(2)}" fill="#fff"/>`;
    const defs = `<linearGradient id="d12sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#091a38"/><stop offset=".55" stop-color="#1b3d6d"/><stop offset="1" stop-color="#3c6a9e"/></linearGradient>
      <radialGradient id="d12luna"><stop offset="0" stop-color="#fff6d8" stop-opacity=".9"/><stop offset=".45" stop-color="#fff0c0" stop-opacity=".25"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></radialGradient>
      <linearGradient id="d12aur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7affc8" stop-opacity="0"/><stop offset=".5" stop-color="#7affc8" stop-opacity=".5"/><stop offset="1" stop-color="#9a8cff" stop-opacity="0"/></linearGradient>`;
    const body = `<rect x="-48" y="0" width="496" height="400" fill="url(#d12sky)"/>
      <ellipse class="d12-aurora" cx="130" cy="74" rx="190" ry="32" transform="rotate(-10 130 74)" fill="url(#d12aur)"/>
      ${est}
      <circle cx="300" cy="88" r="52" fill="url(#d12luna)"/><circle cx="300" cy="88" r="21" fill="#fff6dc"/>
      <circle cx="292" cy="82" r="4" fill="#efe0b8"/><circle cx="308" cy="95" r="5.5" fill="#efe0b8"/><circle cx="302" cy="76" r="2.6" fill="#efe0b8"/>
      <g class="d12-trineo"><g transform="scale(1.25)">
        <path d="M-70 5 Q-40 3 -10 0" stroke="#ffe9b0" stroke-opacity=".4" stroke-width="2" fill="none" stroke-linecap="round"/>
        <circle cx="-34" cy="4" r="1.2" fill="#fff6d8"/><circle cx="-52" cy="5" r="1" fill="#fff6d8"/><circle cx="-22" cy="2" r="1.4" fill="#fff6d8"/>
        <path d="M-9 1.5 H9 Q12 1.5 12 -3" stroke="#ffd98a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <path d="M-8 -2 H6 Q9 -2 9 -6 L7 -6 Q6 -4 4 -4 H-8 Z" fill="#ffd98a"/>
        <circle cx="-1" cy="-6.5" r="2.4" fill="#ff6b6b"/><circle cx="-6" cy="-5.5" r="2.6" fill="#fff"/>
        <path d="M9 -3 H17 M26 -3 H33" stroke="#ffe9b0" stroke-width=".7"/>
        <ellipse cx="22" cy="-3" rx="4.6" ry="2.2" fill="#ffd98a"/><circle cx="27" cy="-5.2" r="1.7" fill="#ffd98a"/><circle cx="28.4" cy="-5" r=".7" fill="#ff6b6b"/>
        <path d="M26 -6.5 L25 -9.5 M26 -6.5 L28 -9.5 M19 -1 L18 2.5 M24 -1 L25 2.5" stroke="#ffd98a" stroke-width=".9" fill="none" stroke-linecap="round"/>
        <ellipse cx="37" cy="-3" rx="4.6" ry="2.2" fill="#ffd98a"/><circle cx="42" cy="-5.2" r="1.7" fill="#ffd98a"/>
        <path d="M41 -6.5 L40 -9.5 M41 -6.5 L43 -9.5 M34 -1 L33 2.5 M39 -1 L40 2.5" stroke="#ffd98a" stroke-width=".9" fill="none" stroke-linecap="round"/>
      </g></g>`;
    return svg(defs, body);
  }

  const pinoChico = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -90 L24 -54 H-24 Z M0 -68 L32 -28 H-32 Z M0 -44 L40 4 H-40 Z" fill="${c}"/><path d="M0 -90 L9 -76 Q0 -72 -9 -76 Z" fill="#e9f3ff"/></g>`;

  function lejos() {
    let p = "";
    [[-20, 292, .5], [18, 288, .42], [72, 284, .36], [268, 282, .38], [340, 288, .46], [392, 292, .52], [430, 290, .4]].forEach((a) => { p += pinoChico(a[0], a[1], a[2], "#16405a"); });
    const body = `<path d="M-60 292 Q30 238 120 276 T268 262 T470 282 V420 H-60 Z" fill="#2a4d7c"/>
      <path d="M-60 304 Q70 262 170 292 T330 284 T470 298 V420 H-60 Z" fill="#35608f"/>${p}`;
    return svg("", body);
  }

  function medio() {
    // luces de la guirnalda en el borde del tejado
    const cols = ["#ff6b6b", "#ffd45e", "#7fe3ff", "#9dff9d", "#ff9ff3"];
    let luces = "";
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const a = [128 + 62 * t, 246 - 51 * t], b = [252 - 62 * t, 246 - 51 * t];
      luces += `<circle class="d12-luz" style="--d:${(i * .31).toFixed(2)}s" cx="${f1(a[0])}" cy="${f1(a[1])}" r="2.6" fill="${cols[i % 5]}"/>`;
      if (i > 0 && i < 6) luces += `<circle class="d12-luz" style="--d:${(i * .31 + .15).toFixed(2)}s" cx="${f1(b[0])}" cy="${f1(b[1])}" r="2.6" fill="${cols[(i + 2) % 5]}"/>`;
    }
    const defs = `<radialGradient id="d12glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
      <linearGradient id="d12cono" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></linearGradient>`;
    const body = `${pinoChico(112, 304, .62, "#1b5a47")}${pinoChico(262, 304, .56, "#1d604b")}
      <polygon points="178,302 202,302 232,346 148,346" fill="url(#d12cono)"/>
      <rect x="140" y="240" width="100" height="62" rx="3" fill="#a65a45" stroke="#6e3528" stroke-width="1.5"/>
      <rect x="218" y="198" width="14" height="32" fill="#7b4a3a"/><rect x="215" y="195" width="20" height="7" rx="3" fill="#f3f8ff"/>
      <circle class="d12-humo" style="--d:0s" cx="225" cy="192" r="5" fill="#fff"/><circle class="d12-humo" style="--d:1.7s" cx="225" cy="192" r="5" fill="#fff"/><circle class="d12-humo" style="--d:3.4s" cx="225" cy="192" r="5" fill="#fff"/>
      <polygon points="128,246 190,194 252,246" fill="#5a3144"/>
      <path d="M122 249 L190 190 L258 249 Q250 238 240 243 Q228 234 216 241 Q204 231 190 239 Q176 231 164 241 Q152 234 140 243 Q130 240 122 249 Z" fill="#f3f8ff"/>
      ${luces}
      <circle class="d12-vent" cx="161" cy="266" r="26" fill="url(#d12glow)"/><circle class="d12-vent" cx="219" cy="266" r="26" fill="url(#d12glow)"/>
      <rect class="d12-vent" x="150" y="256" width="22" height="20" rx="2" fill="#ffd27a"/><path d="M161 256 V276 M150 266 H172" stroke="#8a5a3a" stroke-width="1.6"/>
      <rect class="d12-vent" x="208" y="256" width="22" height="20" rx="2" fill="#ffd27a"/><path d="M219 256 V276 M208 266 H230" stroke="#8a5a3a" stroke-width="1.6"/>
      <path d="M178 302 V274 Q190 258 202 274 V302 Z" fill="#4a2a22"/><circle cx="198" cy="286" r="2" fill="#ffd27a"/>
      <path d="M170 255 Q190 246 210 255" stroke="#2f7a4e" stroke-width="3" fill="none" stroke-linecap="round" opacity=".0"/>`;
    return svg(defs, body);
  }

  function cerca() {
    const defs = `<linearGradient id="d12nieve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#dbe9fb"/><stop offset="1" stop-color="#b9d0ee"/></linearGradient>
      <linearGradient id="d12verde" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a9468"/><stop offset="1" stop-color="#16583f"/></linearGradient>`;
    // árbol de Navidad (izquierda)
    const orn = [[-8, -92, "#7fe3ff"], [10, -70, "#ff5d73"], [-20, -46, "#ffd45e"], [18, -40, "#ff9ff3"], [-30, -14, "#ff5d73"], [28, -10, "#7fe3ff"], [0, -26, "#ffd45e"], [40, 2, "#9dff9d"], [-44, 0, "#ffd45e"], [-8, -4, "#ff9ff3"]];
    let o = ""; orn.forEach((a, i) => { o += `<circle class="d12-luz" style="--d:${(i * .27).toFixed(2)}s" cx="${a[0]}" cy="${a[1]}" r="3.3" fill="${a[2]}"/>`; });
    const arbol = `<g transform="translate(72 296)"><g class="d12-arbol">
      <rect x="-7" y="4" width="14" height="16" fill="#5a3524"/>
      <path d="M0 -122 L24 -84 H-24 Z M0 -100 L34 -54 H-34 Z M0 -76 L44 -24 H-44 Z M0 -50 L54 6 H-54 Z" fill="url(#d12verde)"/>
      <path d="M-54 6 Q-45 -4 -36 4 Q-27 -5 -18 3 Q-9 -5 0 3 Q9 -5 18 3 Q27 -5 36 4 Q45 -4 54 6 M-44 -24 Q-33 -32 -22 -24 Q-11 -32 0 -24 Q11 -32 22 -24 Q33 -32 44 -24 M-34 -54 Q-17 -62 0 -54 Q17 -62 34 -54 M-24 -84 Q-12 -91 0 -84 Q12 -91 24 -84" stroke="#eef6ff" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M0 -122 L8 -111 Q0 -107 -8 -111 Z" fill="#eef6ff"/>
      ${o}
      <path class="d12-estrella" d="M0 -142 L4.2 -130 L17 -130 L6.8 -122 L10.6 -110 L0 -117 L-10.6 -110 L-6.8 -122 L-17 -130 L-4.2 -130 Z" fill="#ffd45e"/></g></g>
      <rect x="92" y="303" width="15" height="12" rx="1.5" fill="#d94a5a"/><path d="M99.5 303 V315 M92 309 H107" stroke="#ffd45e" stroke-width="2"/>
      <rect x="50" y="306" width="13" height="10" rx="1.5" fill="#4c86d9"/><path d="M56.5 306 V316 M50 311 H63" stroke="#ffe7a0" stroke-width="2"/>`;
    // muñeco de nieve (derecha)
    const muneco = `<g class="d12-muneco">
      <circle cx="318" cy="292" r="22" fill="#fff" stroke="#cfe0f7"/><circle cx="318" cy="262" r="16" fill="#fff" stroke="#cfe0f7"/><circle cx="318" cy="238" r="12" fill="#fff" stroke="#cfe0f7"/>
      <path d="M303 262 L286 250 M333 262 L350 250" stroke="#6b4a2f" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="314" cy="236" r="1.7" fill="#222"/><circle cx="322" cy="236" r="1.7" fill="#222"/><polygon points="318,240 333,242.5 318,244" fill="#ff8a3c"/>
      <circle cx="318" cy="258" r="1.9" fill="#2a2a3a"/><circle cx="318" cy="266" r="1.9" fill="#2a2a3a"/><circle cx="318" cy="288" r="1.9" fill="#2a2a3a"/><circle cx="318" cy="297" r="1.9" fill="#2a2a3a"/>
      <path d="M305 248 Q318 257 331 248 L331 254 Q318 263 305 254 Z" fill="#d94a5a"/><rect x="326" y="252" width="6" height="19" rx="3" fill="#d94a5a"/>
      <rect x="307" y="226" width="22" height="4" rx="1.5" fill="#222"/><rect x="311" y="211" width="14" height="16" rx="2" fill="#222"/><rect x="311" y="220" width="14" height="4" fill="#d94a5a"/></g>`;
    const suelo = `<path d="M-60 312 Q60 292 170 306 T400 300 T470 308 V420 H-60 Z" fill="url(#d12nieve)"/>
      <ellipse cx="200" cy="326" rx="150" ry="9" fill="#fff" opacity=".55"/><ellipse cx="120" cy="338" rx="90" ry="6" fill="#fff" opacity=".4"/><ellipse cx="300" cy="334" rx="80" ry="6" fill="#fff" opacity=".4"/>`;
    return svg(defs, suelo + arbol + muneco);
  }

  /* ------------------------------------------------------------ cuadrito central (aspecto en reposo) */
  function decorar(core) {
    if (core.hasAttribute("data-d12")) return; core.setAttribute("data-d12", "1");
    const icono = (core.textContent || "").trim() || "❄️"; core.textContent = "";
    core.append(el("span", "d12-aro"), el("span", "d12-brillo"), el("span", "d12-emoji", icono));
    [[-14, 8, 14, 0], [98, 2, 11, .8], [104, 56, 15, 1.5], [-16, 62, 11, 2.1], [86, 98, 13, .4], [8, 104, 11, 1.2], [48, -22, 13, 1.9]].forEach((c, i) => {
      const s = el("span", "d12-chispa", i % 2 ? "✧" : "❄");
      s.style.setProperty("--x", c[0] + "%"); s.style.setProperty("--y", c[1] + "%"); s.style.setProperty("--s", c[2] + "px"); s.style.setProperty("--r", c[3] + "s");
      core.appendChild(s);
    });
    core.appendChild(el("span", "d12-play", "▶"));
  }
  let pend = false;
  const buscar = () => { pend = false; document.querySelectorAll(".scene-day-12 .diorama-core:not([data-d12])").forEach(decorar); };
  const vigilar = () => { if (!pend) { pend = true; requestAnimationFrame(buscar); } };
  if (window.MutationObserver) new MutationObserver(vigilar).observe(document.body, { childList: true, subtree: true });
  vigilar();

  /* música del día en cada animación; si el navegador la bloquea, arranca al primer toque */
  function musica(ov, fx) {
    const src = T(fx, "musica"); if (!src) return null;
    let a; try { a = new Audio(src); } catch (_) { return null; }
    a.loop = true; a.volume = 0; a.muted = silencio();
    const toca = () => { const p = a.play(); if (p && p.catch) p.catch(() => {}); };
    toca(); let v = 0, baja = 0;
    const sube = setInterval(() => { v = Math.min(.6, v + .04); a.volume = v; if (v >= .6) clearInterval(sube); }, 120);
    ov.addEventListener("pointerdown", () => { if (a.paused && !baja) toca(); });
    const sn = ov.querySelector(".d6-snd"); if (sn) sn.addEventListener("click", () => { a.muted = silencio(); });
    alCerrar(() => { clearInterval(sube); let w = a.volume; baja = setInterval(() => { w -= .08; if (w <= 0) { clearInterval(baja); a.pause(); } else a.volume = w; }, 60); });
    return a;
  }

  /* magia: estela de chispas al tocar y fuegos artificiales al lograr algo */
  function magia(ov) {
    const c = el("canvas", "d12-magia"), g = c.getContext("2d"), COL = ["#ffd45e", "#ff8fb1", "#7fe3ff", "#b8ff9d", "#ffffff"];
    ov.appendChild(c); let P = [], cola = [], last = performance.now();
    const chispa = (x, y, vx, vy, color, vida, r) => { if (P.length < 700) P.push({ x, y, vx, vy, color, vida, max: vida, r }); };
    const estela = (e) => { const b = c.getBoundingClientRect(); for (let i = 0; i < (REDUCED ? 1 : 3); i++) chispa(e.clientX - b.left, e.clientY - b.top, rnd(-40, 40), rnd(-60, 20), pick(COL), rnd(.4, .9), rnd(2, 5)); };
    ov.addEventListener("pointerdown", estela); ov.addEventListener("pointermove", (e) => { if (e.buttons) estela(e); });
    (function paso(now) {
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
      if (c.width !== c.clientWidth || c.height !== c.clientHeight) { c.width = c.clientWidth; c.height = c.clientHeight; }
      g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = "lighter";
      cola = cola.filter((k) => {
        if ((k.t -= dt) > 0) return true;
        const x = rnd(.15, .85) * c.width, y = rnd(.12, .45) * c.height, color = pick(COL), n = REDUCED ? 20 : 64;
        for (let i = 0; i < n; i++) { const a = i / n * TAU, v = i % 2 ? rnd(150, 190) : rnd(60, 110); chispa(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 5 ? color : "#ffffff", rnd(1, 1.7), rnd(1.8, 3)); }
        tono(rnd(500, 900), 0, .35, "sine", .04, 200); return false;
      });
      P = P.filter((p) => (p.vida -= dt) > 0);
      for (const p of P) {
        p.vy += 70 * dt; p.vx *= .985; p.vy *= .985; p.x += p.vx * dt; p.y += p.vy * dt;
        g.globalAlpha = p.vida / p.max; g.strokeStyle = p.color; g.lineWidth = p.r; g.lineCap = "round";
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .05, p.y - p.vy * .05 - .1); g.stroke();
      }
      if (ov.isConnected) requestAnimationFrame(paso);
    })(last);
    return { fuegos() { for (let i = 0; i < (REDUCED ? 2 : 8); i++) cola.push({ t: i * .45 }); } };
  }

  /* fondo a pantalla completa, distinto para cada animación */
  function fondo(ov, tema) {
    const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
    const cielo = (a, b) => `<linearGradient id="d12f-${tema}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    const base = `<rect width="400" height="800" fill="url(#d12f-${tema})"/>`;
    const estrellas = () => rep(60, () => `<circle class="d12-estr" style="--d:${rnd(0, 3).toFixed(2)}s" cx="${f1(rnd(0, 400))}" cy="${f1(rnd(0, 460))}" r="${rnd(.5, 1.6).toFixed(1)}" fill="#fff"/>`);
    const monte = (y, c) => `<path d="M0 ${y} Q80 ${y - 70} 170 ${y - 15} T400 ${y - 40} V800 H0Z" fill="${c}"/>`;
    const pinos = (y, c) => rep(14, (i) => pinoChico(i * 31 + rnd(-8, 8), y + rnd(-14, 14), rnd(.5, .95), c));
    let d, b;
    if (tema === "sala") {
      d = cielo("#2a1420", "#5a2a24") + `<radialGradient id="d12fuego"><stop offset="0" stop-color="#ffb04a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>`;
      b = base + rep(10, (i) => `<rect x="${i * 42}" width="16" height="800" fill="#fff" opacity=".035"/>`)
        + `<rect x="24" y="90" width="112" height="150" rx="56" fill="#10254a" stroke="#c9974a" stroke-width="7"/><path d="M80 90V240M24 170H136" stroke="#c9974a" stroke-width="4"/>`
        + rep(14, () => `<circle class="d12-estr" style="--d:${rnd(0, 3).toFixed(2)}s" cx="${f1(rnd(36, 124))}" cy="${f1(rnd(120, 230))}" r="1.8" fill="#fff"/>`)
        + `<rect y="690" width="400" height="110" fill="#4a2a1a"/>` + rep(5, (i) => `<path d="M0 ${705 + i * 22}H400" stroke="#2e180e" stroke-width="2"/>`)
        + `<ellipse cx="330" cy="660" rx="170" ry="150" fill="url(#d12fuego)" class="d12-vent"/><path d="M278 700V590H400V700Z" fill="#7a3b2c"/><rect x="268" y="576" width="140" height="18" fill="#d9b48a"/><path d="M300 700V640Q345 605 390 640V700Z" fill="#160a08"/>`
        + rep(3, (i) => `<path class="d12-llama" style="--d:${i * .23}s" d="M${318 + i * 20} 698q-16-22 4-48q2 16 12 22q10 14-2 26Z" fill="${["#ff6b2c", "#ffc13d", "#ff8a2c"][i]}"/>`);
    } else if (tema === "bosque") {
      d = cielo("#31518c", "#f2b7a0"); b = base + `<circle cx="310" cy="130" r="34" fill="#fff3d6"/>` + monte(560, "#8ea6d2") + pinos(575, "#35607c") + monte(660, "#c9d9f2") + pinos(690, "#1f4a52") + monte(760, "#f4f8ff");
    } else if (tema === "aurora") {
      d = cielo("#020818", "#12335c"); b = base + estrellas() + rep(3, (i) => `<path class="d12-aurora" style="animation-delay:${-i * 3}s;filter:blur(14px)" d="M-20 ${150 + i * 70}Q100 ${60 + i * 80} 210 ${160 + i * 60}T420 ${110 + i * 70}V${200 + i * 70}Q300 ${270 + i * 60} 200 ${220 + i * 60}T-20 ${250 + i * 70}Z" fill="${["#5dffb8", "#58d6ff", "#a98cff"][i]}"/>`) + monte(700, "#16294a") + monte(770, "#cfe0fa");
    } else {
      d = cielo("#050d24", "#284a80"); b = base + estrellas() + `<circle cx="62" cy="110" r="24" fill="#fff6dc" style="filter:drop-shadow(0 0 18px #fff0c0)"/>` + monte(590, "#27497a") + pinos(610, "#143850") + monte(690, "#5779ad")
        + rep(7, (i) => `<g transform="translate(${i * 62 - 6} ${700 + (i % 2) * 18})"><path d="M0 30V8L22-12L44 8V30Z" fill="#3a2a45"/><path d="M-4 10L22-16L48 10" stroke="#f3f8ff" stroke-width="6" fill="none"/><rect class="d12-vent" x="16" y="10" width="12" height="11" fill="#ffd27a"/></g>`) + monte(790, "#eaf2ff");
    }
    b += `<path d="M-5 8Q100 62 200 14T405 8" stroke="#1f5a3c" stroke-width="5" fill="none"/>` + rep(17, (i) => { const x = i * 25, t = (x % 200) / 200, y = 12 + Math.sin(t * Math.PI) * 27, col = ["#ff5d73", "#ffd45e", "#7fe3ff", "#9dff9d"][i % 4]; return `<ellipse class="d12-luz" style="--d:${(i * .2).toFixed(1)}s;filter:drop-shadow(0 0 6px ${col})" cx="${x}" cy="${f1(y + 8)}" rx="4" ry="7" fill="${col}"/>`; });
    if (tema === "sala") b += [["#c8414f", 14, 660, 56], ["#3f7fd0", 66, 682, 40], ["#3f9d6b", 108, 694, 30]].map((r) => `<g transform="translate(${r[1]} ${r[2]})"><rect width="${r[3]}" height="${r[3]}" rx="4" fill="${r[0]}"/><path d="M${r[3] / 2} 0V${r[3]}M0 ${r[3] / 2}H${r[3]}" stroke="#ffe29a" stroke-width="6"/><path d="M${r[3] / 2} 0q-18-20-4-18t4 18q4-18 18-16t-18 16" fill="#ffe29a"/></g>`).join("")
      + [292, 330, 368].map((x) => `<path d="M${x} 594h16v26q0 14-16 14t-10-10l10-8Z" fill="#c8414f"/><rect x="${x - 1}" y="592" width="19" height="8" rx="3" fill="#fff"/>`).join("");
    else b += `<path class="d12-fugaz" d="M0 0l-60-26" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
    ov.insertBefore(el("div", "d12-fondo", `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${d}</defs>${b}</svg>`), ov.firstChild);
  }

  /* =====================================================================
     ❄️ LA ESFERA DE NIEVE (cuadrito central)
     ===================================================================== */
  FX.esferaNieve = function (fx) {
    fx = fx || {};
    const frases = T(fx, "frases"), pistaTxt = T(fx, "pista"), placaTxt = T(fx, "placa");
    const sorpresaEn = clamp(Math.round(+fx.sorpresaEn || 3), 1, 10);
    const ov = abrirCapa("d12-ov", "Un invierno en miniatura");
    ov.appendChild(el("p", "d6-sub", "❄ UN INVIERNO EN MINIATURA ❄"));

    const aud = musica(ov, fx);
    fondo(ov, "esfera"); const mg = magia(ov);

    // estructura: escena > objeto (se sacude) > globo (cristal) + base de madera
    const esc = el("div", "d12-escena"), obj = el("div", "d12-obj");
    const globo = el("div", "d12-globo"); globo.tabIndex = 0; globo.setAttribute("role", "button"); globo.setAttribute("aria-label", "Esfera de nieve: tócala para agitarla");
    const capas = [[cielo(), .08], [lejos(), .25], [medio(), .55], [cerca(), 1]].map((a) => { const c = el("div", "d12-capa", a[0]); globo.appendChild(c); return { c, f: a[1] }; });
    const cvs = el("canvas", "d12-copos"); globo.appendChild(cvs);
    const trz = el("canvas", "d12-trazo"); globo.appendChild(trz);
    globo.appendChild(el("div", "d12-calido"));
    globo.appendChild(el("div", "d12-vidrio"));
    const base = el("div", "d12-base"); const placa = el("span", "d12-placa"); placa.textContent = placaTxt; base.appendChild(placa);
    obj.append(globo, base); esc.appendChild(obj); ov.appendChild(esc);

    const decir = narrador(ov);
    const pista = el("p", "d6-pista", pistaTxt); ov.appendChild(pista);
    { const h = new Date().getHours(); decir(T(fx, completo() ? "todoCompleto" : h >= 5 && h < 12 ? "saludoManana" : h >= 12 && h < 19 ? "saludoTarde" : "saludoNoche")); }
    if (completo()) { globo.classList.add("brilla"); globo.style.setProperty("--luz", "1"); }
    const btns = el("div", "d6-btns", '<button type="button" class="d6-btn d12-bsac">❄️ Agitar la esfera</button><button type="button" class="d6-btn d12-bdib">✍️ Escribir en la nieve</button><button type="button" class="d6-btn d12-brec" hidden>📷 Ver el recuerdo</button>'); ov.appendChild(btns);
    esperar(ov, () => btns.classList.add("on"), 700);
    const bSac = btns.querySelector(".d12-bsac"), bDib = btns.querySelector(".d12-bdib"), bRec = btns.querySelector(".d12-brec");

    /* ---- copos dentro de la esfera (coordenadas 0..1 respecto al cristal) ---- */
    const N = REDUCED ? 70 : 150, AMB = REDUCED ? 8 : 16;
    const gy = (x) => .755 + Math.sin(x * 8) * .01;            // altura de la nieve del suelo
    const F = Array.from({ length: N }, () => ({ x: .5, y: .5, vx: 0, vy: 0, r: rnd(1.2, 3.3), w: rnd(.6, 1.8), ph: rnd(0, TAU), viva: false, a: 1 }));
    function nace(f, alto) {
      for (let i = 0; i < 20; i++) { const x = rnd(.12, .88), y = alto ? rnd(.08, .17) : rnd(.1, .7); if (Math.hypot(x - .5, y - .5) < .44) { f.x = x; f.y = y; break; } f.x = .5; f.y = .2; }
      f.vx = 0; f.vy = rnd(.02, .05); f.viva = true; f.a = alto ? 0 : 1;
    }
    F.forEach((f, i) => { if (i < AMB) nace(f, false); });
    let A = 0;                                                  // "agitación" (1 = recién sacudida, decae sola)

    /* ---- nieve suave fuera de la esfera ---- */
    const EX = Array.from({ length: REDUCED ? 25 : 70 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.8, 2.3), v: rnd(.02, .06), ph: rnd(0, TAU) }));

    /* ---- sacudir ---- */
    let ultimo = 0, veces = 0, off = 0, offT = 0, drag = null, moved = 0, lastX = 0, lastT = 0, S = null;
    let modoDib = false, actual = null, trazos = [], sorpresa = false, acum = 0, nMun = 0, nArb = 0;
    function sacudir() {
      const ahora = performance.now(); if (ahora - ultimo < 700) return; ultimo = ahora;
      if (!REDUCED) { obj.classList.remove("sacude"); void obj.offsetWidth; obj.classList.add("sacude"); }
      A = 1; esperar(ov, asomaMascara, 1100);
      F.forEach((f) => {
        if (!f.viva) { const x = rnd(.2, .8); f.x = x; f.y = gy(x) - rnd(0, .03); f.a = 1; f.viva = true; }
        f.vx = rnd(-.8, .8); f.vy = -rnd(.25, 1) * (f.y > .5 ? 1 : .4);
      });
      ruido(0, 1.2, 500, 2600, .13, "bandpass"); tono(1760, 0, .5, "sine", .03, 1400); tono(1320, .08, .6, "sine", .02, 1100);
      esperar(ov, arpegio, 350);
      if (S) { const r = globo.getBoundingClientRect(); S.sys.burst(r.left + r.width / 2, r.top + r.height / 2, 34, ["#ffffff", "#cfe8ff", "#ffe9b0"], 170, 10); }
      decir(frases[veces % frases.length]); veces++;
      globo.style.setProperty("--luz", Math.min(1, veces / sorpresaEn).toFixed(2));          // la casita se ilumina más con cada sacudida
      if (veces === 1 && sorpresaEn > 1) { pista.textContent = T(fx, "pista2"); pista.classList.remove("off"); esperar(ov, () => pista.classList.add("off"), 7500); }
      else pista.classList.add("off");
      if (veces >= sorpresaEn && !sorpresa) { sorpresa = true; esperar(ov, revelar, 5200); }
    }
    bSac.addEventListener("click", () => { if (modoDib) alternarDibujo(); sacudir(); });

    /* ---- Gangle, la invitada: perdió su máscara feliz en la nieve ---- */
    const gan = el("button", "d12-gan"); gan.type = "button"; gan.setAttribute("aria-label", "Hablar con Gangle");
    const gimg = el("img"); gimg.alt = ""; gimg.src = fx.gangleImg || "media/personajes/cameos/gangle.svg";
    gimg.addEventListener("error", () => { gimg.remove(); gan.textContent = "🎀"; });
    gan.appendChild(gimg); esc.appendChild(gan);
    let gEst = 0, gk = 0, mascara = null;                     // 0 saluda · 1 busca · 2 feliz
    gan.addEventListener("click", () => {
      const l = [].concat(T(fx, gEst === 2 ? "gangleFeliz" : "gangle"));
      decir(l[gk % l.length]); gk++; tono(gEst === 2 ? 880 : 440, 0, .25, "triangle", .05, gEst === 2 ? 1175 : 392);
      if (!gEst && gk >= l.length) { gEst = 1; pista.textContent = "Agita la esfera para encontrar la máscara 🎭"; pista.classList.remove("off"); }
    });
    function asomaMascara() {
      if (gEst !== 1 || mascara) return;
      mascara = el("button", "d12-mascara", "🎭"); mascara.type = "button"; mascara.setAttribute("aria-label", "Recoger la máscara");
      mascara.style.left = rnd(34, 58).toFixed(1) + "%"; esc.appendChild(mascara);
      mascara.addEventListener("click", () => {
        mascara.remove(); gEst = 2; gk = 0; gan.classList.add("feliz"); arpegio(); decir(T(fx, "gangleGracias"));
        if (S) S.sys.burst(S.W / 2, S.H * .55, 60, ["#ffd45e", "#ff9ff3", "#ffffff"], 220, 30);
      });
    }

    /* ---- tocar al muñeco o al árbol dentro de la esfera ---- */
    function bocadillo(txt, nx, ny) {
      esc.querySelectorAll(".d12-boc").forEach((b) => b.remove());
      const b = el("div", "d12-boc"); b.textContent = txt; b.style.left = clamp(nx, .3, .72) * 100 + "%"; b.style.top = "calc(var(--D) * " + ny + ")"; esc.appendChild(b);
      setTimeout(() => b.remove(), 3400);
    }
    function reaccion(que) {
      const g = capas[3].c.querySelector(que === "muneco" ? ".d12-muneco" : ".d12-arbol"); if (!g) return;
      g.classList.remove("salta", "brilla"); void g.getBoundingClientRect(); g.classList.add(que === "muneco" ? "salta" : "brilla"); setTimeout(() => g.classList.remove("salta", "brilla"), 900);
      const r = globo.getBoundingClientRect();
      if (que === "muneco") { const d = T(fx, "munecoGlobo"); bocadillo(d[nMun++ % d.length], .795, .5); tono(660, 0, .2, "triangle", .05, 880); tono(990, .12, .25, "triangle", .04, 1200); if (S) S.sys.burst(r.left + r.width * .795, r.top + r.height * .6, 18, ["#ffffff", "#cfe8ff"], 120, 30); }
      else { const d = T(fx, "arbolGlobo"); bocadillo(d[nArb++ % d.length], .18, .22); arpegio(); if (S) S.sys.burst(r.left + r.width * .18, r.top + r.height * .3, 30, ["#ffd45e", "#ff9ff3", "#7fe3ff", "#fff"], 150, 20); }
    }

    /* ---- escribir en la nieve ---- */
    function alternarDibujo() {
      modoDib = !modoDib; globo.classList.toggle("dibuja", modoDib); actual = null;
      bDib.textContent = modoDib ? "🌀 Volver a girar" : "✍️ Escribir en la nieve";
      if (modoDib) { pista.textContent = T(fx, "pistaDibujo"); pista.classList.remove("off"); } else pista.classList.add("off");
    }
    bDib.addEventListener("click", alternarDibujo);

    /* ---- la sorpresa: el recuerdo (foto + carta) ---- */
    let recuerdo = null;
    function revelar() {
      decir(T(fx, "sorpresaAviso")); arpegio(); mg.fuegos(); globo.classList.add("brilla");
      if (S) S.sys.burst(S.W / 2, S.H * .42, 90, ["#fff0c0", "#ffd98a", "#ffffff", "#ffb3d1"], 260, 40);
      esperar(ov, mostrarRecuerdo, 2400);
    }
    function mostrarRecuerdo() {
      if (recuerdo) return;
      const wrap = el("div", "d12-recuerdo"); recuerdo = wrap;
      const pol = el("div", "d12-polaroid"); pol.appendChild(el("div", "d12-cinta"));
      const img = el("img"); img.alt = "Una foto de nosotros"; img.draggable = false; img.src = T(fx, "foto");
      const pie = el("p", "d12-pie"); pie.textContent = T(fx, "pie");
      img.addEventListener("error", () => { img.style.display = "none"; pie.textContent = "Aquí va nuestra foto ♥"; });
      pol.append(img, pie);
      const carta = el("div", "d12-carta"); const h = el("h3"); h.textContent = T(fx, "cartaTitulo"); carta.appendChild(h);
      T(fx, "carta").forEach((t, i) => { const p = el("p", "d12-p"); p.textContent = t; p.style.setProperty("--i", i); carta.appendChild(p); });
      const fir = el("p", "d12-firma"); fir.textContent = T(fx, "firma"); fir.style.setProperty("--i", T(fx, "carta").length); carta.appendChild(fir);
      const volver = el("button", "d6-btn d12-volver", "Volver a la esfera"); volver.type = "button";
      const caja = el("div", "d12-recuerdo-in"); caja.append(pol, carta, volver); wrap.appendChild(caja);
      volver.addEventListener("click", cerrarRecuerdo); ov.appendChild(wrap); ov.classList.add("d12-ver");
      requestAnimationFrame(() => wrap.classList.add("on"));
      decir(""); arpegio(); whoosh(); bRec.hidden = false;
      if (S) S.sys.burst(S.W / 2, S.H * .3, 110, ["#fff0c0", "#ffd98a", "#ffffff", "#ffb3d1"], 300, 50);
    }
    function cerrarRecuerdo() {
      if (!recuerdo) return; const w = recuerdo; recuerdo = null; ov.classList.remove("d12-ver"); w.classList.remove("on"); setTimeout(() => w.remove(), 500);
    }
    bRec.addEventListener("click", mostrarRecuerdo);

    /* ---- arrastre: gira el paisaje por capas; un toque (sin arrastrar) agita ---- */
    const punto = (e) => { const r = globo.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, t: performance.now() / 1000 }; };
    globo.addEventListener("pointerdown", (e) => {
      try { globo.setPointerCapture(e.pointerId); } catch (_) {}
      if (modoDib) { actual = [punto(e)]; trazos.push(actual); return; }
      const q = punto(e); drag = { x: e.clientX, off: offT, nx: q.x, ny: q.y }; moved = 0; lastX = e.clientX; lastT = performance.now();
    });
    globo.addEventListener("pointermove", (e) => {
      if (modoDib) { if (actual) actual.push(punto(e)); return; }
      if (!drag) return; const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx));
      const lim = globo.clientWidth * .11; offT = clamp(drag.off + dx * .4, -lim, lim);
      const now = performance.now(), vel = Math.abs(e.clientX - lastX) / Math.max(1, now - lastT) * 1000; lastX = e.clientX; lastT = now;
      if (moved > 8 && vel > 350) { A = clamp(A + vel * .00012, 0, .7); F.forEach((f) => { if (f.viva && Math.random() < .08) { f.vx += rnd(-.25, .25); f.vy -= rnd(0, .15); } }); }
    });
    const suelta = () => {
      if (modoDib) { actual = null; return; }
      if (drag && moved < 8) {
        const nx = drag.nx - off / (globo.clientWidth || 1), ny = drag.ny;                     // posición sobre la capa de delante
        if (nx > .69 && nx < .9 && ny > .5 && ny < .8) reaccion("muneco");
        else if (nx > .04 && nx < .32 && ny > .32 && ny < .8) reaccion("arbol");
        else sacudir();
      }
      drag = null;
    };
    globo.addEventListener("pointerup", suelta); globo.addEventListener("pointercancel", () => { drag = null; actual = null; });
    globo.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !modoDib) { e.preventDefault(); sacudir(); } });

    /* ---- bucle de animación ---- */
    const gcx = cvs.getContext("2d"), tcx = trz.getContext("2d"); let gD = 0, gdpr = 1;
    S = lienzo(ov, (cx, dt, t, S) => {
      // capas del paisaje
      if (!drag) offT += (0 - offT) * Math.min(1, dt * 1.4);
      off += (offT - off) * Math.min(1, dt * 10);
      const D = globo.clientWidth, sway = Math.sin(t * .35) * D * .012;
      capas.forEach((c) => { c.c.style.transform = `translate3d(${((off + sway) * c.f).toFixed(2)}px,0,0)`; });

      // copos de dentro
      if (D !== gD) { gD = D; gdpr = Math.min(window.devicePixelRatio || 1, 2); cvs.width = cvs.height = trz.width = trz.height = Math.round(D * gdpr); }
      gcx.setTransform(gdpr, 0, 0, gdpr, 0, 0); gcx.clearRect(0, 0, D, D);
      if (acum > .004) {                                                        // nieve acumulada en el suelo
        const gr = gcx.createLinearGradient(0, D * .7, 0, D); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#dbe9fb");
        gcx.globalAlpha = Math.min(1, acum * 30); gcx.fillStyle = gr; gcx.beginPath(); gcx.moveTo(0, D);
        for (let i = 0; i <= 24; i++) { const x = i / 24; gcx.lineTo(x * D, (gy(x) + .022 - acum * Math.pow(Math.sin(Math.PI * x), .5)) * D); }
        gcx.lineTo(D, D); gcx.closePath(); gcx.fill(); gcx.globalAlpha = 1;
      }
      A *= Math.exp(-dt / 3.4);
      const sw = A * 5, sc = D / 400; let vivas = 0;
      for (const f of F) {
        if (!f.viva) continue; vivas++;
        const dx = f.x - .5, dy = f.y - .5;
        f.vx += -dy * sw * dt; f.vy += dx * sw * dt - A * A * .12 * dt;          // torbellino + un poco de empuje hacia arriba
        f.vx += (Math.sin(t * f.w + f.ph) * .025 - f.vx) * Math.min(1, dt * .9);
        f.vy += ((.035 + f.r * .012) - f.vy) * Math.min(1, dt * .7);
        f.x += f.vx * dt; f.y += f.vy * dt;
        const d = Math.hypot(f.x - .5, f.y - .5);                                 // rebote contra el cristal
        if (d > .465) { const nx = (f.x - .5) / d, ny = (f.y - .5) / d, dot = f.vx * nx + f.vy * ny; f.x = .5 + nx * .465; f.y = .5 + ny * .465; if (dot > 0) { f.vx -= 1.4 * dot * nx; f.vy -= 1.4 * dot * ny; } }
        if (f.y > gy(f.x)) { f.a -= dt * 2.5; f.vx *= .9; f.vy *= .5; if (f.a <= 0) { f.viva = false; acum = Math.min(.04, acum + .00012); continue; } }   // se posa y se funde con la nieve
        else if (f.a < 1) f.a = Math.min(1, f.a + dt * 1.5);
        const px = f.x * D, py = f.y * D, r = f.r * sc, al = clamp(f.a, 0, 1) * (.65 + .35 * Math.sin(t * 2 + f.ph));
        gcx.globalAlpha = al * .2; gcx.fillStyle = "#cfe6ff"; gcx.beginPath(); gcx.arc(px, py, r * 2.4, 0, TAU); gcx.fill();
        gcx.globalAlpha = al; gcx.fillStyle = "#fff"; gcx.beginPath(); gcx.arc(px, py, r, 0, TAU); gcx.fill();
      }
      gcx.globalAlpha = 1;

      // trazos en la nieve (se desvanecen solos)
      tcx.setTransform(gdpr, 0, 0, gdpr, 0, 0); tcx.clearRect(0, 0, D, D);
      if (trazos.length) {
        tcx.lineCap = "round"; tcx.lineJoin = "round";
        trazos = trazos.filter((s) => s === actual || (s.length && t - s[s.length - 1].t < 4.5));
        for (const s of trazos) for (let i = 1; i < s.length; i++) {
          const a = s[i - 1], b = s[i], al = clamp(1 - (t - b.t) / 4.5, 0, 1); if (al <= 0) continue;
          tcx.beginPath(); tcx.moveTo(a.x * D, a.y * D); tcx.lineTo(b.x * D, b.y * D);
          tcx.globalAlpha = al * .35; tcx.strokeStyle = "#a9d4ff"; tcx.lineWidth = 9 * sc; tcx.stroke();
          tcx.globalAlpha = al; tcx.strokeStyle = "#ffffff"; tcx.lineWidth = 3.2 * sc; tcx.stroke();
        }
        tcx.globalAlpha = 1;
      }
      if (vivas < AMB && A < .08 && Math.random() < dt * 2.5) { const d = F.find((f) => !f.viva); if (d) nace(d, true); }   // nevada suave de fondo

      // nieve de fuera (sin pasar por delante de la esfera)
      const r = globo.getBoundingClientRect(), R = r.width / 2 + 2;
      cx.save(); cx.beginPath(); cx.rect(0, 0, S.W, S.H); cx.arc(r.left + r.width / 2, r.top + r.height / 2, R, 0, TAU, true); cx.clip("evenodd");
      cx.fillStyle = "#fff";
      for (const e of EX) {
        e.y += e.v * (1 + A * 2.2) * dt; if (e.y > 1.02) { e.y = -.02; e.x = Math.random(); }
        cx.globalAlpha = .22 + e.r * .12; cx.beginPath(); cx.arc(e.x * S.W + Math.sin(t * .6 + e.ph) * 12, e.y * S.H, e.r, 0, TAU); cx.fill();
      }
      cx.restore(); cx.globalAlpha = 1;
      S.sys.draw(cx, dt);
    });
  };

  /* =====================================================================
     LOS 4 CUADRITOS (parte 3)
     ===================================================================== */
  function juego(fx, titulo, pistaTxt, tema) {
    const ov = abrirCapa("d12-ov", titulo);
    ov.appendChild(el("p", "d6-sub", "❄ " + titulo.toUpperCase() + " ❄"));
    musica(ov, fx); fondo(ov, tema); const mg = magia(ov);
    const st = el("div", "d12-juego"); ov.appendChild(st);
    const decir = narrador(ov);
    const pista = el("p", "d6-pista", pistaTxt); ov.appendChild(pista);
    const copos = Array.from({ length: REDUCED ? 20 : 60 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.8, 2.4), v: rnd(.02, .07), ph: rnd(0, TAU) }));
    const S = lienzo(ov, (cx, dt, t, S) => {
      cx.fillStyle = "#fff";
      for (const c of copos) { c.y += c.v * c.r * .8 * dt; c.x = (c.x + Math.sin(t * .25) * .012 * c.r * dt + 1) % 1; if (c.y > 1.02) c.y = -.02; cx.globalAlpha = .2 + c.r * .1; cx.beginPath(); cx.arc(c.x * S.W + Math.sin(t * .6 + c.ph) * 12, c.y * S.H, c.r, 0, TAU); cx.fill(); }
      cx.globalAlpha = 1; S.sys.draw(cx, dt);
    });
    const fiesta = () => { mg.fuegos(); arpegio(); if (S) S.sys.burst(S.W / 2, S.H * .42, 100, ["#fff0c0", "#ffd98a", "#ffffff", "#ffb3d1"], 280, 40); };
    const boton = (cls, txt, fn, label) => { const b = el("button", cls, txt); b.type = "button"; if (label) b.setAttribute("aria-label", label); b.addEventListener("click", fn); return b; };
    return { ov, st, decir, pista, fiesta, boton, S: () => S };
  }
  const lista = (fx, k) => [].concat(T(fx, k));

  FX.casitaLuces = function (fx) {
    const J = juego(fx, "La casita de las luces", T(fx, "casitaPista"), "pueblo"), frases = lista(fx, "casita");
    const casa = el("div", "d12-casa", '<svg viewBox="0 0 200 170" aria-hidden="true"><defs><pattern id="d12lad" width="20" height="12" patternUnits="userSpaceOnUse"><rect width="20" height="12" fill="#a65a45"/><path d="M0 0H20M0 6H20M5 0V6M15 6V12" stroke="#7a3b2c" stroke-width="1"/></pattern></defs><rect x="138" y="24" width="16" height="40" fill="#7b4a3a"/><circle class="d12-humo" cx="146" cy="22" r="6" fill="#fff"/><circle class="d12-humo" style="--d:1.7s" cx="146" cy="22" r="6" fill="#fff"/><circle class="d12-humo" style="--d:3.4s" cx="146" cy="22" r="6" fill="#fff"/><path d="M30 82 H170 V165 H30Z" fill="url(#d12lad)"/><path d="M14 88 L100 18 L186 88Z" fill="#5a3144"/><path d="M8 90 L100 12 L192 90 L180 92 L100 26 L20 92Z" fill="#f3f8ff"/><g class="d12-vent" fill="#ffd27a" stroke="#4a2a22" stroke-width="3"><rect x="86" y="52" width="28" height="24" rx="12"/></g><path d="M34 90l3 14 3-14M62 90l3 10 3-10M132 90l3 12 3-12M158 90l3 9 3-9" fill="#dff0ff"/><ellipse cx="100" cy="166" rx="96" ry="6" fill="#f3f8ff"/><path d="M86 165 V128 Q100 110 114 128 V165Z" fill="#4a2a22"/></svg>');
    J.st.appendChild(casa);
    const COL = ["#ff6b6b", "#ffd45e", "#7fe3ff", "#9dff9d"], NOTA = [523, 659, 784, 988];
    let seq = [], paso = 0, ronda = 0, libre = false;
    const luces = COL.map((c, i) => { const b = J.boton("d12-foco", "", () => tocar(i), "Luz " + (i + 1)); b.style.setProperty("--c", c); b.style.left = (i % 2 ? 64 : 22) + "%"; b.style.top = (i < 2 ? 50 : 70) + "%"; casa.appendChild(b); return b; });
    const enciende = (i) => { luces[i].classList.add("on"); tono(NOTA[i], 0, .35, "triangle", .07); esperar(J.ov, () => luces[i].classList.remove("on"), 380); };
    function mostrar() {
      libre = false; paso = 0;
      seq.forEach((n, k) => esperar(J.ov, () => { enciende(n); if (k === seq.length - 1) esperar(J.ov, () => { libre = true; }, 420); }, 900 + k * 620));
    }
    function nueva() { seq = Array.from({ length: 3 + ronda }, () => Math.floor(Math.random() * 4)); mostrar(); }
    const otra = J.boton("d6-btn d12-otra", "👀 Ver otra vez", () => { if (libre) mostrar(); }); J.st.appendChild(otra);
    function tocar(i) {
      if (!libre) return; enciende(i);
      if (i !== seq[paso]) { J.decir("Casi… mira otra vez, sin prisa."); mostrar(); return; }
      if (++paso < seq.length) return;
      libre = false; J.decir(frases[ronda % frases.length]); ronda++; casa.style.setProperty("--g", ronda);
      if (ronda < 3) { esperar(J.ov, nueva, 2600); return; }
      otra.hidden = true; J.pista.classList.add("off");
      logro("casita"); esperar(J.ov, () => { casa.classList.add("fin"); J.fiesta(); J.decir(T(fx, "casitaFinal")); }, 2600);
    }
    for (let i = 0; i < 11; i++) { const g = el("i", "d12-guir"); g.style.left = 8 + i * 8.3 + "%"; g.style.top = (52 - (5 - Math.abs(5 - i)) * 8.6) + "%"; g.style.setProperty("--c", COL[i % 4]); g.style.setProperty("--n", i < 4 ? 1 : i < 8 ? 2 : 3); casa.appendChild(g); }
    nueva();
  };

  FX.munecoArma = function (fx) {
    const J = juego(fx, "Armemos un muñeco de nieve", "Toca el botón para juntar la nieve ⛄", "bosque");
    const bolas = lista(fx, "munecoBolas"), piezas = lista(fx, "munecoPiezas"), dice = lista(fx, "munecoDice");
    const P = [
      ["🥕", "Nariz", '<polygon points="100,58 128,64 100,68" fill="#ff8a3c"/><circle cx="90" cy="50" r="3" fill="#222"/><circle cx="110" cy="50" r="3" fill="#222"/>'],
      ["🧣", "Bufanda", '<path d="M75 76 Q100 92 125 76 V88 Q100 104 75 88Z M112 88 h13 v38 h-13Z" fill="#d94a5a"/>'],
      ["🎩", "Sombrero", '<path d="M70 32 h60 v7 h-60Z M82 2 h36 v30 h-36Z" fill="#222"/><path d="M82 23 h36 v8 h-36Z" fill="#d94a5a"/>'],
      ["⚫", "Botones", '<g fill="#2a2a3a"><circle cx="100" cy="112" r="4"/><circle cx="100" cy="128" r="4"/><circle cx="100" cy="174" r="4"/></g>'],
      ["🌿", "Brazos", '<path d="M68 112 L24 84 M40 94 L36 76 M132 112 L176 84 M160 94 L164 76" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round" fill="none"/>']
    ];
    const lienzoM = el("div", "d12-armado", '<svg viewBox="0 0 200 225" role="img" aria-label="Muñeco de nieve"><defs><radialGradient id="d12sn" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".65" stop-color="#e3eefc"/><stop offset="1" stop-color="#9fbbe0"/></radialGradient></defs><ellipse cx="100" cy="212" rx="90" ry="10" fill="#dbe9fb"/></svg>');
    const s = lienzoM.firstChild, band = el("div", "d12-bandeja"); J.st.append(lienzoM, band);
    const pon = (html) => { s.insertAdjacentHTML("beforeend", '<g class="d12-pone">' + html + "</g>"); };
    let n = 0, puestas = 0, vivo = false, k = 0;
    const bola = J.boton("d6-btn", "❄️ Juntar nieve", () => {
      const b = [[175, 42], [119, 32], [61, 28]][n]; pon('<ellipse cx="100" cy="' + (b[0] + b[1] * .9) + '" rx="' + b[1] * .8 + '" ry="5" fill="#7f9cc4" opacity=".35"/><circle cx="100" cy="' + b[0] + '" r="' + b[1] + '" fill="url(#d12sn)"/>' + Array.from({ length: 22 }, () => { const a = rnd(0, TAU), d = rnd(0, b[1] * .85); return '<circle cx="' + f1(100 + Math.cos(a) * d) + '" cy="' + f1(b[0] + Math.sin(a) * d) + '" r="' + f1(rnd(.5, 1.4)) + '" fill="#fff"/>'; }).join(""));
      esperar(J.ov, () => { const r = s.getBoundingClientRect(); if (J.S()) J.S().sys.burst(r.left + r.width / 2, r.top + r.height * (b[0] + b[1]) / 225, 22, ["#ffffff", "#cfe8ff"], 110, 20); ruido(0, .25, 300, 900, .08, "lowpass"); }, 420);
      tono(300 + n * 120, 0, .25, "sine", .08, 500 + n * 120); J.decir(bolas[n % bolas.length]); if (++n < 3) return;
      bola.remove(); J.pista.textContent = "Ahora elige cada accesorio 🎩";
      P.forEach((p, i) => { const btn = J.boton("d12-chip", p[0], () => {
        btn.disabled = true; pon(p[2]); tono(880, 0, .2, "triangle", .06, 1180); J.decir(piezas[i % piezas.length]);
        if (++puestas < P.length) return;
        J.pista.textContent = "Tócalo, quiere decirte algo"; logro("muneco"); esperar(J.ov, () => { vivo = true; lienzoM.classList.add("vivo"); pon('<g fill="#ff8fa3" opacity=".7"><ellipse cx="82" cy="62" rx="6" ry="4"/><ellipse cx="118" cy="69" rx="5" ry="3"/></g><path d="M86 72q12 12 28 2" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>'); band.remove(); J.fiesta(); J.decir(T(fx, "munecoFinal")); }, 2200);
      }, p[1]); band.appendChild(btn); });
    });
    band.appendChild(bola);
    s.addEventListener("click", () => { if (!vivo) return; lienzoM.classList.remove("salta"); void lienzoM.offsetWidth; lienzoM.classList.add("salta"); tono(660, 0, .2, "triangle", .06, 990); J.decir(dice[k++ % dice.length]); });
  };

  function agujas() {
    let o = "";
    for (let y = 36; y <= 194; y += 5) {
      const w = 6 + (y - 24) * .4 + ((y - 36) % 45) * .35;
      for (let x = -w; x <= w; x += 6) {
        const px = 100 + x + rnd(-3, 3), py = y + rnd(-3, 3) + Math.abs(x) * .06;
        o += `<path d="M${f1(px - 8)} ${f1(py + 7)}Q${f1(px)} ${f1(py - 9)} ${f1(px + 8)} ${f1(py + 7)}Q${f1(px)} ${f1(py + 1)} ${f1(px - 8)} ${f1(py + 7)}Z" fill="${pick(["#14563c", "#1f7a55", "#2a9468", "#186447"])}"/>`;
        if (Math.random() < .09) o += `<circle cx="${f1(px)}" cy="${f1(py)}" r="2" fill="#eef6ff"/>`;
      }
    }
    return o;
  }

  FX.arbolDeseos = function (fx) {
    const J = juego(fx, "El árbol de los deseos", "Cuelga los adornos: cada uno guarda un deseo 🎄", "sala"), deseos = lista(fx, "arbol");
    const a = el("div", "d12-armado d12-pino", '<svg viewBox="0 0 200 225" role="img" aria-label="Árbol de Navidad"><path d="M88 190 h24 v26 h-24Z" fill="#5a3524"/><defs><radialGradient id="d12vid" cx=".32" cy=".28" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>' + agujas() + '<path class="d12-cima" d="M100 2 L106 19 L124 19 L110 30 L115 47 L100 37 L85 47 L90 30 L76 19 L94 19Z" fill="#ffd45e"/></svg>');
    const band = el("div", "d12-bandeja"); J.st.append(a, band);
    const POS = [[100, 68], [76, 124], [126, 118], [52, 176], [104, 164], [150, 174]], COL = ["#ff5d73", "#ffd45e", "#7fe3ff", "#ff9ff3", "#b79cff", "#ffffff"];
    let n = 0;
    COL.forEach((c, i) => { const b = J.boton("d12-chip d12-bola", "", () => {
      b.disabled = true; const p = POS[n];
      a.firstChild.insertAdjacentHTML("beforeend", '<g class="d12-pone"><g class="d12-colg"><path d="M' + p[0] + ' ' + (p[1] - 20) + 'v10" stroke="#e8c877" stroke-width="1.2"/><rect x="' + (p[0] - 4) + '" y="' + (p[1] - 13) + '" width="8" height="5" fill="#e8c877"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="' + c + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="url(#d12vid)"/></g></g>');
      tono(784 + n * 110, 0, .4, "sine", .07); J.decir(deseos[n % deseos.length]);
      if (++n < 6) return;
      J.pista.classList.add("off"); logro("arbol"); esperar(J.ov, () => { a.classList.add("fin"); a.firstChild.insertAdjacentHTML("beforeend", '<g class="d12-oro" fill="none" stroke="#ffe29a" stroke-width="3" stroke-linecap="round"><path d="M78 74Q104 98 130 80"/><path d="M62 120Q104 156 148 128"/><path d="M38 170Q106 212 170 164"/></g>'); band.remove(); J.fiesta(); J.decir(T(fx, "arbolFinal")); }, 3200);
    }, "Adorno " + (i + 1)); b.style.setProperty("--c", c); band.appendChild(b); });
  };

  FX.copoPropio = function (fx) {
    const J = juego(fx, "Tu propio copo", "Dibuja con el dedo: se repite en las seis puntas ❄️", "aurora");
    const caja = el("div", "d12-lamina"), c = el("canvas"), g = c.getContext("2d"), W = 600; c.width = c.height = W; c.setAttribute("aria-label", "Lienzo para dibujar tu copo"); caja.appendChild(c);
    const band = el("div", "d12-bandeja"); J.st.append(caja, band); J.decir(T(fx, "copo"));
    let prev = null, largo = 0, ido = false, vuelo = 0;
    const pt = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W - W / 2, (e.clientY - r.top) / r.height * W - W / 2]; };
    function linea(a, b) {
      g.save(); g.translate(W / 2, W / 2); g.strokeStyle = "#eaf6ff"; g.lineWidth = 6; g.lineCap = "round"; g.shadowColor = "#8fc6ff"; g.shadowBlur = 12;
      for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); for (const m of [1, -1]) { g.beginPath(); g.moveTo(a[0], a[1] * m); g.lineTo(b[0], b[1] * m); g.stroke(); } }
      g.restore();
    }
    let rama = 0;
    function cristal(a, b) {
      rama += Math.hypot(b[0] - a[0], b[1] - a[1]); if (rama < 34) return; rama = 0;
      const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (const k of [-1, 1]) linea(b, [b[0] + Math.cos(d + k * 1.05) * 26, b[1] + Math.sin(d + k * 1.05) * 26]);
    }
    c.addEventListener("pointerdown", (e) => { if (ido) return; try { c.setPointerCapture(e.pointerId); } catch (_) {} prev = pt(e); linea(prev, prev); tono(1320, 0, .2, "sine", .03); });
    c.addEventListener("pointermove", (e) => { if (!prev || ido) return; const p = pt(e); linea(prev, p); cristal(prev, p); largo += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; });
    ["pointerup", "pointercancel"].forEach((n) => c.addEventListener(n, () => { prev = null; }));
    const borrar = J.boton("d6-btn", "🧽 Borrar", () => { if (ido) { ido = false; caja.classList.remove("vuela"); soltar.disabled = false; borrar.textContent = "🧽 Borrar"; } g.clearRect(0, 0, W, W); largo = 0; });
    const soltar = J.boton("d6-btn", "✨ Soltar al cielo", () => {
      if (largo < 60) { J.decir("Dibuja un poquito más y lo soltamos."); return; }
      ido = true; prev = null; logro("copo"); const este = ++vuelo; soltar.disabled = true; borrar.textContent = "❄️ Hacer otro"; caja.classList.add("vuela"); whoosh(); J.pista.classList.add("off");
      esperar(J.ov, () => { if (!ido || este !== vuelo) return; J.fiesta(); J.decir(T(fx, "copoSuelta")); }, 2400);
    });
    band.append(borrar, soltar);
  };

  // para pruebas en el navegador / equipo de desarrollo
  FX._d12 = { cielo, lejos, medio, cerca };
})();
