/* DÍA 16 · Una pequeña historia para Valery.
 * Película romántica en cinco momentos, sincronizada con la canción (pulsos reales de musica-dia-16.mp3).
 * Se integra mediante coreEffect "dia16Cine"; no modifica el motor general del calendario.
 * Todo el contenido de texto está en las constantes CAPITULOS, FRASES y RECUERDOS (arriba) para editarlo fácil.
 */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {});
  const U = FX._d6;
  if (!U) { console.warn("dia16.js: falta dia6.js"); return; }
  const { el, abrirCapa, alCerrar, tono, whoosh } = U;

  /* ------------------------------------------------------------ textos (edítalos a tu gusto) */
  const CAPITULOS = [
    { t: 2.5, n: "CAPÍTULO I", nombre: "La noche" },
    { t: 16, n: "CAPÍTULO II", nombre: "El encuentro" },
    { t: 44, n: "CAPÍTULO III", nombre: "Los pequeños detalles" },
    { t: 70, n: "CAPÍTULO IV", nombre: "El abrazo" },
    { t: 92, n: "EPÍLOGO", nombre: "Para ti" }
  ];
  const FRASES = [
    [3, "Había una vez una noche tranquila, de esas que parecen estar esperando algo bonito."],
    [9.5, "Dos pequeñas luces caminaban cada una por su lado, sin saber que iban a encontrarse."],
    [17, "Y entonces se vieron… y por un momento el mundo se quedó en silencio."],
    [25, "Desde ese instante, hasta lo cotidiano empezó a sentirse más bonito."],
    [34, "Contigo, un día cualquiera se convierte en un día que quiero recordar."],
    [45, "Tus risas, tus mensajes, tu forma de mirar: pequeños detalles que me hacen muy feliz."],
    [54, "Contigo aprendí que la felicidad cabe en una conversación, en una tarde sencilla, en un «aquí estoy»."],
    [63, "Y cada detalle tuyo es un lugar donde mi corazón se siente en casa."],
    [71, "Entonces se acercaron un poquito más…"],
    [78, "…y ese abrazo dijo lo que las palabras siempre se quedan cortas para decir."],
    [86, "No es solo una sorpresa, mi bella niña: es mi forma de decirte cuánto significas para mí."],
    [93, "Gracias por dejarme compartir mi vida contigo."],
    [100, "Y lo más bonito es que esta historia apenas está empezando."]
  ];
  const ESTRELLAS_FUGACES = [14, 41, 67, 90];
  const T_FINAL_LUCES = 93;     // aparece el corazón gigante de luces
  const T_GALERIA = 108;        // se abren los recuerdos
  const RECUERDOS = [
    { icon: "📷", title: "Un instante para guardar", image: "media/fotos/foto1.jpeg", text: "Hay instantes sencillos que, contigo, se vuelven de los que quiero guardar para siempre." },
    { icon: "🌷", title: "Un día lleno de color", image: "media/fotos/foto2.jpeg", text: "Contigo hasta los días normales se llenan de color. Ojalá vivamos muchos más como este." },
    { icon: "✨", title: "Tu sonrisa", image: "media/fotos/foto3.jpeg", text: "Tu sonrisa me alegra el día entero; verla es uno de mis momentos favoritos." },
    { icon: "🦋", title: "Pequeñas aventuras", image: "media/fotos/foto4.jpeg", text: "Cualquier plan, por simple que sea, se vuelve una aventura bonita si es a tu lado." },
    { icon: "💌", title: "Gracias por este tiempo", image: "media/fotos/foto5.jpeg", text: "Gracias por tus risas, tu paciencia y por dejarme ser parte de tu vida. Me haces muy feliz." },
    { icon: "🎁", title: "Lo que todavía falta vivir", image: "media/fotos/foto6.jpeg", text: "Todavía quedan muchas páginas por escribir, y quiero escribirlas contigo, mi bella niña." }
  ];

  /* ------------------------------------------------------------ sincronía con la canción */
  const SYNC = {"beats": [0.3, 1.07, 1.86, 2.6, 3.39, 4.16, 4.92, 5.69, 6.46, 7.22, 8.01, 8.75, 9.52, 10.31, 11.08, 11.84, 12.59, 13.37, 14.19, 14.93, 15.7, 16.46, 17.23, 18.0, 18.76, 19.53, 20.32, 21.08, 21.8, 22.62, 23.38, 24.15, 24.92, 25.7, 26.47, 27.21, 28.0, 28.77, 29.54, 30.3, 31.07, 31.83, 32.55, 33.39, 34.16, 34.92, 35.69, 36.46, 37.22, 37.99, 38.73, 39.54, 40.29, 41.08, 41.87, 42.61, 43.35, 44.16, 44.93, 45.7, 46.46, 47.23, 48.0, 48.76, 49.5, 50.32, 51.06, 51.85, 52.62, 53.38, 54.15, 54.94, 55.7, 56.47, 57.24, 58.0, 58.77, 59.54, 60.3, 61.07, 61.83, 62.62, 63.39, 64.16, 64.92, 65.67, 66.46, 67.24, 68.01, 68.78, 69.54, 70.31, 71.1, 71.84, 72.61, 73.38, 74.14, 74.91, 75.65, 76.46, 77.23, 78.0, 78.76, 79.53, 80.29, 81.06, 81.8, 82.62, 83.36, 84.15, 84.92, 85.68, 86.45, 87.17, 87.93, 88.68, 89.56, 90.3, 91.07, 91.83, 92.58, 93.37, 94.16, 94.92, 95.64, 96.46, 97.25, 98.01, 98.78, 99.54, 100.31, 101.08, 101.84, 102.61, 103.38, 104.14, 104.91, 105.67, 106.44, 107.23, 108.0, 108.76, 109.53, 110.27, 111.06, 111.83, 112.55, 113.38, 114.13, 114.92, 115.68, 116.45, 117.24, 118.0, 118.77, 119.54, 120.33, 121.09, 121.86, 122.62, 123.37, 124.16, 124.92, 125.69, 126.46, 127.22, 128.01, 128.78, 129.54, 130.31, 131.08, 131.84, 132.61, 133.38, 134.14, 134.93, 135.7, 136.46, 137.23, 138.0, 138.76, 139.51, 140.32, 141.08, 141.85, 142.62, 143.38, 144.15, 144.94, 145.71, 146.47, 147.24, 148.0, 148.77, 149.49, 150.3, 151.07, 151.84, 152.6, 153.39, 154.13, 154.92, 155.69, 156.46, 157.22, 157.99, 158.64, 159.29, 160.06, 160.82, 161.56, 162.35, 163.14, 163.93, 164.7, 165.49, 166.46, 167.25, 168.02, 168.76, 169.51, 170.32, 171.11, 171.87, 172.62, 173.38, 174.15, 174.94, 175.68, 176.47, 177.24, 178.0, 178.77, 179.54, 180.3, 181.07, 181.84, 182.62, 183.39, 184.16, 184.92, 185.69, 186.43, 187.22, 188.01, 188.78, 189.52, 190.26, 191.08, 191.84, 192.63, 193.4, 194.17, 194.93, 195.72, 196.46, 197.23, 198.0, 198.76, 199.53, 200.27, 201.06, 201.85, 202.62, 203.38, 204.15, 204.92, 205.68, 206.43, 207.24, 208.0, 208.77, 209.54, 210.3, 211.09, 211.88, 212.63, 213.41, 214.16, 214.95, 215.74, 216.48, 217.27, 218.04, 218.78, 219.54, 220.29, 221.08, 221.84, 222.61, 223.38], "str": [0.92, 0.39, 0.19, 0.43, 0.91, 0.38, 0.21, 0.41, 0.94, 0.36, 0.2, 0.36, 0.94, 0.38, 0.95, 0.34, 0.39, 0.52, 0.48, 0.44, 0.5, 0.36, 0.16, 0.37, 0.42, 0.58, 0.47, 0.54, 0.52, 0.39, 0.15, 0.59, 1.0, 0.74, 0.62, 0.71, 0.96, 0.55, 0.61, 0.71, 0.87, 0.71, 0.64, 0.71, 0.97, 0.58, 0.58, 0.72, 0.9, 0.61, 0.58, 0.59, 0.55, 0.55, 0.47, 0.38, 0.79, 0.7, 0.69, 0.57, 0.57, 0.68, 0.7, 0.74, 0.91, 0.74, 0.93, 0.69, 0.92, 0.75, 0.94, 0.73, 0.93, 0.75, 0.89, 0.65, 0.94, 0.7, 0.89, 0.68, 0.9, 0.71, 0.96, 0.68, 0.91, 0.76, 0.88, 0.71, 0.99, 0.71, 0.95, 0.65, 0.94, 0.72, 0.91, 0.68, 0.95, 0.69, 0.86, 0.71, 0.92, 0.74, 0.95, 0.7, 0.84, 0.71, 0.88, 0.68, 0.91, 0.69, 0.93, 0.63, 0.6, 0.68, 0.73, 0.65, 0.63, 0.59, 0.61, 0.67, 0.67, 0.7, 0.68, 0.71, 0.67, 0.61, 0.59, 0.72, 0.91, 0.75, 0.69, 0.74, 0.93, 0.62, 0.6, 0.72, 0.95, 0.77, 0.68, 0.72, 0.92, 0.68, 0.63, 0.75, 0.88, 0.72, 0.71, 0.74, 0.67, 0.7, 0.6, 0.61, 0.73, 0.73, 0.71, 0.57, 0.6, 0.71, 0.69, 0.74, 0.92, 0.72, 0.87, 0.7, 0.94, 0.74, 0.96, 0.69, 0.91, 0.69, 0.83, 0.66, 0.95, 0.68, 0.91, 0.7, 0.87, 0.72, 0.93, 0.71, 0.94, 0.75, 0.91, 0.68, 0.95, 0.71, 0.92, 0.65, 0.87, 0.72, 0.94, 0.67, 0.91, 0.69, 0.86, 0.7, 0.9, 0.68, 0.92, 0.69, 0.86, 0.71, 0.91, 0.69, 0.91, 0.68, 0.85, 0.97, 0.63, 0.42, 0.42, 0.51, 0.04, 0.4, 0.48, 0.45, 0.45, 0.44, 0.46, 0.44, 0.42, 0.18, 0.5, 0.42, 0.53, 0.6, 0.91, 0.8, 0.9, 0.78, 0.98, 0.76, 0.9, 0.68, 0.92, 0.77, 0.93, 0.72, 0.96, 0.66, 0.95, 0.79, 0.91, 0.79, 0.97, 0.77, 0.96, 0.78, 0.9, 0.72, 0.93, 0.78, 0.92, 0.74, 0.92, 0.78, 0.92, 0.8, 0.93, 0.71, 0.92, 0.73, 0.95, 0.73, 0.9, 0.71, 0.85, 0.72, 0.9, 0.72, 0.96, 0.76, 0.95, 0.69, 0.62, 0.57, 0.35, 0.29, 0.35, 0.34, 0.23, 0.32, 0.32, 0.18, 0.25, 0.0, 0.33, 0.2, 0.21, 0.16, 0.1], "env": [0.37, 0.23, 0.26, 0.25, 0.23, 0.28, 0.4, 0.26, 0.28, 0.49, 0.45, 0.37, 0.39, 0.36, 0.28, 0.24, 0.27, 0.26, 0.17, 0.46, 0.3, 0.25, 0.51, 0.53, 0.15, 0.5, 0.47, 0.54, 0.47, 0.47, 0.3, 0.49, 0.47, 0.15, 0.2, 0.25, 0.18, 0.32, 0.47, 0.59, 0.49, 0.57, 0.43, 0.4, 0.47, 0.24, 0.18, 0.49, 0.56, 0.62, 0.74, 0.78, 0.79, 0.75, 0.74, 0.76, 0.78, 0.65, 0.71, 0.76, 0.86, 0.76, 0.76, 0.72, 0.73, 0.74, 0.75, 0.71, 0.81, 0.73, 0.7, 0.69, 0.83, 0.76, 0.81, 0.66, 0.55, 0.5, 0.32, 0.56, 0.61, 0.44, 0.63, 0.58, 0.36, 0.28, 0.54, 0.81, 0.8, 0.78, 0.76, 0.71, 0.72, 0.76, 0.78, 0.81, 0.84, 0.83, 0.8, 0.87, 0.77, 0.83, 0.85, 0.79, 0.68, 0.87, 0.85, 0.9, 0.87, 0.89, 0.77, 0.89, 0.84, 0.84, 0.87, 0.78, 0.7, 0.8, 0.74, 0.86, 0.92, 0.9, 0.75, 0.84, 0.78, 0.8, 0.93, 0.78, 0.78, 0.78, 0.83, 0.78, 0.87, 0.88, 0.82, 0.8, 0.87, 0.84, 0.89, 0.9, 0.78, 0.71, 0.92, 0.84, 0.85, 0.87, 0.86, 0.77, 0.84, 0.77, 0.83, 0.84, 0.75, 0.73, 0.85, 0.85, 0.82, 0.93, 0.8, 0.81, 0.85, 0.75, 0.79, 0.88, 0.69, 0.76, 0.81, 0.81, 0.78, 0.87, 0.84, 0.7, 0.69, 0.75, 0.79, 0.84, 0.74, 0.72, 0.65, 0.77, 0.64, 0.58, 0.7, 0.71, 0.68, 0.75, 0.78, 0.82, 0.83, 0.75, 0.74, 0.77, 0.72, 0.6, 0.69, 0.83, 0.77, 0.82, 0.73, 0.82, 0.74, 0.81, 0.84, 0.83, 0.74, 0.64, 0.75, 0.87, 0.78, 0.84, 0.7, 0.77, 0.75, 0.76, 0.81, 0.86, 0.79, 0.78, 0.76, 0.72, 0.87, 0.76, 0.84, 0.8, 0.74, 0.77, 0.71, 0.76, 0.78, 0.7, 0.79, 0.69, 0.69, 0.67, 0.78, 0.85, 0.79, 0.81, 0.78, 0.73, 0.74, 0.85, 0.83, 0.78, 0.75, 0.8, 0.87, 0.77, 0.79, 0.9, 0.81, 0.8, 0.75, 0.86, 0.87, 0.91, 0.87, 0.86, 0.76, 0.88, 0.82, 0.84, 0.85, 0.76, 0.68, 0.84, 0.8, 0.88, 0.88, 0.87, 0.77, 0.86, 0.78, 0.85, 0.88, 0.85, 0.76, 0.81, 0.79, 0.73, 0.9, 0.88, 0.78, 0.84, 0.85, 0.83, 0.95, 0.82, 0.75, 0.79, 0.84, 0.79, 0.9, 0.84, 0.82, 0.78, 0.86, 0.81, 0.83, 0.8, 0.72, 0.73, 0.74, 0.73, 0.82, 0.83, 0.85, 0.81, 0.85, 0.8, 0.84, 0.83, 0.69, 0.73, 0.8, 0.75, 0.76, 0.85, 0.83, 0.74, 0.7, 0.58, 0.47, 0.52, 0.51, 0.35, 0.23, 0.43, 0.36, 0.51, 0.46, 0.4, 0.18, 0.55, 0.48, 0.52, 0.51, 0.51, 0.24, 0.47, 0.4, 0.56, 0.56, 0.57, 0.59, 0.64, 0.69, 0.7, 0.91, 0.83, 0.9, 0.92, 0.85, 0.81, 0.86, 0.89, 0.87, 0.95, 0.89, 0.82, 0.95, 0.94, 0.91, 1.0, 0.85, 0.84, 0.92, 0.77, 0.8, 0.97, 0.94, 0.87, 0.82, 0.84, 0.89, 0.89, 0.85, 0.89, 0.8, 0.84, 0.85, 0.86, 0.85, 0.93, 0.77, 0.92, 0.93, 0.95, 0.95, 0.89, 0.82, 0.92, 0.92, 0.9, 0.96, 0.98, 0.91, 0.95, 0.85, 0.85, 0.92, 0.71, 0.79, 0.85, 0.64, 0.76, 0.9, 0.86, 0.79, 0.85, 0.81, 0.82, 0.87, 0.75, 0.8, 0.77, 0.98, 0.9, 0.91, 0.87, 0.86, 0.7, 0.68, 0.48, 0.31, 0.34, 0.33, 0.2, 0.35, 0.38, 0.24, 0.31, 0.25, 0.27, 0.42, 0.29, 0.26, 0.32, 0.2, 0.09, 0.23, 0.34, 0.26, 0.29, 0.29, 0.21, 0.13, 0.15, 0.08, 0.05, 0.04, 0.03, 0.02, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0]};
  const BEATS = SYNC.beats, STR = SYNC.str, ENV = SYNC.env;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const ease = x => x * x * (3 - 2 * x);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const PETALOS = ["#ffc2d6", "#ffffff", "#ffb0c8", "#ffe3a8", "#f7a8cf"];
  const LUCES = ["#ffe3a8", "#ffc2d6", "#fff3d6", "#ffb0c8"];

  function sonidoNota(i) { try { tono([523, 659, 784, 988][i % 4], 0, .55, "sine", .035); } catch (_) {} }

  function trazoCorazon(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * .35);
    c.bezierCurveTo(x - s * .9, y - s * .25, x - s * .45, y - s * .95, x, y - s * .45);
    c.bezierCurveTo(x + s * .45, y - s * .95, x + s * .9, y - s * .25, x, y + s * .35); c.closePath();
  }

  FX.dia16Cine = function () {
    const ov = abrirCapa("d16-ov", "Una pequeña película para Valery");
    const scene = el("section", "d16-film");
    const personaje = (cls, extra) => `<div class="d16-character ${cls}" aria-hidden="true"><i class="d16-arm"></i><i class="d16-eye e1"></i><i class="d16-eye e2"></i><i class="d16-mouth"></i><i class="d16-cheek c1"></i><i class="d16-cheek c2"></i>${extra || ""}</div>`;
    scene.innerHTML = `
      <div class="d16-sky" aria-hidden="true"><i class="d16-moon"></i><div class="d16-stars"></div><i class="d16-hill d16-hill-a"></i><i class="d16-hill d16-hill-b"></i></div>
      <div class="d16-heading"><span>UNA HISTORIA HECHA PARA TI</span><h2>Para ti, Valery</h2><p class="d16-subtitle">Hay momentos que merecen quedarse un poquito más.</p></div>
      <div class="d16-character-stage" role="button" tabindex="0" aria-label="Pulsa para comenzar la película y reproducir la música">
        <div class="d16-stage-stars" aria-hidden="true"></div>
        <i class="d16-shoot" aria-hidden="true"></i>
        <div class="d16-warm" aria-hidden="true"></div>
        <div class="d16-aura" aria-hidden="true"></div>
        <canvas class="d16-fx" aria-hidden="true"></canvas>
        ${personaje("d16-blue")}
        ${personaje("d16-pink", '<i class="d16-starclip">✦</i>')}
        <div class="d16-bar d16-bar-top" aria-hidden="true"></div><div class="d16-bar d16-bar-bottom" aria-hidden="true"></div>
        <div class="d16-chapter" aria-hidden="true"><small></small><b></b></div>
        <p class="d16-sub" aria-live="polite"></p>
        <div class="d16-stage-prompt"><span class="d16-stage-play">▶</span><span>Toca aquí para comenzar</span><small>La historia y la música empiezan juntas</small></div>
      </div>
      <div class="d16-film-actions"><button class="d16-start" type="button">▶ Comenzar la historia</button><button class="d16-skip" type="button">Saltar a los recuerdos</button></div>
      <section class="d16-memory-area" hidden><div class="d16-memory-heading"><span>UN PEQUEÑO ÁLBUM</span><h3>Momentos que quiero conservar</h3><p>Toca cada recuerdo para abrirlo.</p></div><div class="d16-memory-grid"></div><p class="d16-end-note">Y esta historia sigue… porque contigo cada día es una página nueva. ♥</p></section>`;
    ov.appendChild(scene);

    const soundtrack = document.createElement("audio");
    soundtrack.className = "d16-soundtrack"; soundtrack.src = "media/musica/musica-dia-16.mp3";
    soundtrack.preload = "auto"; soundtrack.loop = false;
    soundtrack.setAttribute("aria-label", "Música de la película del día 16");
    scene.appendChild(soundtrack);

    const $ = s => scene.querySelector(s);
    const stage = $(".d16-character-stage"), sub = $(".d16-sub"), start = $(".d16-start"), skip = $(".d16-skip");
    const memoryArea = $(".d16-memory-area"), blue = $(".d16-blue"), pink = $(".d16-pink");
    const aura = $(".d16-aura"), shoot = $(".d16-shoot"), chap = $(".d16-chapter");
    const cv = $(".d16-fx"), cx = cv.getContext("2d");

    /* ---------- estado ---------- */
    let started = false, finished = false, raf = 0, vivo = true, last = 0;
    let fallback = false;                 // si el navegador bloquea el audio, la historia sigue con reloj propio
    let A = 0, T = 0, shift = 0;          // A: tiempo de animación · T: tiempo de la canción · shift: salto al saltar
    let bi = 0, lastBeat = -9, pulse = 0, env = .3, ei = 0, lucesLanzadas = false, aviso = 0;
    let W = 0, H = 0, dpr = 1, S = 120;
    const P = [], anillos = [];

    function medir() {
      const r = stage.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); S = blue.offsetWidth || 120;
    }
    medir();
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(medir); ro.observe(stage); } else window.addEventListener("resize", medir);
    for (let i = 0; i < 26; i++) P.push({ k: "f", x: rnd(0, W), y: rnd(H * .1, H * .85), ph: rnd(0, 6.28), sp: rnd(.3, .9), r: rnd(1.4, 2.8), ax: rnd(14, 40) });

    /* ---------- eventos de la historia ---------- */
    function decir(texto) { sub.classList.remove("on"); void sub.offsetWidth; sub.textContent = texto; if (texto) sub.classList.add("on"); }
    function capitulo(c) {
      chap.firstElementChild.textContent = c.n; chap.lastElementChild.textContent = c.nombre;
      chap.classList.remove("on"); void chap.offsetWidth; chap.classList.add("on");
    }
    function estrellaFugaz() { shoot.classList.remove("go"); void shoot.offsetWidth; shoot.classList.add("go"); }
    const EV = [];
    CAPITULOS.forEach(c => EV.push({ t: c.t, f: () => capitulo(c) }));
    FRASES.forEach(f => EV.push({ t: f[0], f: () => decir(f[1]) }));
    ESTRELLAS_FUGACES.forEach(t => EV.push({ t, f: estrellaFugaz }));
    EV.push({ t: T_FINAL_LUCES, f: lanzarLuces });
    EV.push({ t: T_GALERIA, f: showMemories });
    EV.sort((a, b) => a.t - b.t);

    /* ---------- partículas ---------- */
    function centroPareja() { return { x: W / 2, y: H * .58 }; }
    function lanzarLuces() {
      if (lucesLanzadas) return; lucesLanzadas = true;
      const c = centroPareja(), k = Math.min(W / 40, H * .016), cy = H * .4, N = 250;
      const hp = th => ({ x: 16 * Math.pow(Math.sin(th), 3), y: 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th) });
      for (let i = 0; i < N + 70; i++) {
        const borde = i < N, th = borde ? i / N * Math.PI * 2 : rnd(0, 6.28), q = hp(th), f = borde ? 1 : Math.sqrt(rnd(.2, .9));
        P.push({ k: "l", x: c.x + rnd(-14, 14), y: c.y + rnd(-14, 14), tx: W / 2 + q.x * k * f, ty: cy - q.y * k * f, d: i * .014, s: rnd(1.5, 3.2), ph: rnd(0, 6.28), c: pick(LUCES), vivo: 0 });
      }
      for (let i = 0; i < 26; i++) P.push({ k: "h", x: c.x + rnd(-30, 30), y: c.y - 20, vx: rnd(-40, 40), vy: -rnd(60, 150), s: rnd(8, 18), life: rnd(2.5, 4), m: 4, ph: rnd(0, 6.28), c: pick(PETALOS) });
      anillos.push({ x: c.x, y: c.y, r: 0, life: 1.8 });
    }
    function nuevoPetalo() { if (P.length < 420) P.push({ k: "p", x: rnd(-20, W + 20), y: -16, vx: rnd(-10, 14), vy: rnd(26, 58), rot: rnd(0, 6.28), vr: rnd(-1.6, 1.6), s: rnd(5, 10), ph: rnd(0, 6.28), c: pick(PETALOS), life: 12 }); }
    function nuevoCorazon(x, y, tam) { if (P.length < 420) P.push({ k: "h", x, y, vx: rnd(-18, 18), vy: -rnd(34, 80), s: tam || rnd(8, 16), life: rnd(2.6, 4), m: 4, ph: rnd(0, 6.28), c: pick(PETALOS) }); }
    function chispas(x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(40, 190); P.push({ k: "s", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.6, 1.4), m: 1.4, s: rnd(1.4, 3), c: pick(LUCES) }); } }

    function alLatido(fuerza, V) {
      pulse = Math.max(pulse, .55 + .45 * fuerza);
      const c = centroPareja();
      if (V >= 44 && Math.random() < .75) nuevoPetalo();
      if (V >= 70 && V < T_GALERIA + 30) {
        if (Math.random() < .6) nuevoCorazon(c.x + rnd(-S * .5, S * .5), c.y - S * .5, rnd(8, 15));
        if (fuerza > .55) anillos.push({ x: c.x, y: c.y - S * .1, r: S * .5, life: 1.4 });
      }
    }

    function dibujar(dt, V) {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = "lighter";
      for (let i = anillos.length - 1; i >= 0; i--) {
        const a = anillos[i]; a.life -= dt; a.r += dt * S * 2.2; if (a.life <= 0) { anillos.splice(i, 1); continue; }
        cx.globalAlpha = clamp(a.life / 1.4, 0, 1) * .45; cx.strokeStyle = "#ffd0e0"; cx.lineWidth = 2; cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, 6.283); cx.stroke();
      }
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        if (p.k === "f") {
          p.ph += dt * p.sp; p.x += Math.sin(p.ph * 1.3) * p.ax * dt; p.y += Math.cos(p.ph) * p.ax * .5 * dt;
          if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; p.y = clamp(p.y, H * .06, H * .9);
          const al = (.3 + .5 * Math.abs(Math.sin(p.ph * 1.7))) * (.55 + env * .7);
          cx.globalAlpha = al * .3; cx.fillStyle = "#ffe9b0"; cx.beginPath(); cx.arc(p.x, p.y, p.r * 4, 0, 6.283); cx.fill();
          cx.globalAlpha = al; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
        } else if (p.k === "p") {
          p.life -= dt; p.ph += dt; p.x += (p.vx + Math.sin(p.ph * 1.6) * 28) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (p.y > H + 20 || p.life <= 0) { P.splice(i, 1); continue; }
          cx.globalCompositeOperation = "source-over"; cx.globalAlpha = .85; cx.fillStyle = p.c;
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, .55 + .45 * Math.abs(Math.sin(p.ph * 2))); cx.beginPath(); cx.ellipse(0, 0, p.s, p.s * .55, 0, 0, 6.283); cx.fill(); cx.restore();
          cx.globalCompositeOperation = "lighter";
        } else if (p.k === "h") {
          p.life -= dt; if (p.life <= 0) { P.splice(i, 1); continue; }
          p.ph += dt * 2; p.x += (p.vx * .5 + Math.sin(p.ph) * 22) * dt; p.y += p.vy * dt; p.vy *= Math.pow(.985, dt * 60);
          const al = clamp(p.life / p.m * 1.6, 0, 1);
          cx.fillStyle = p.c; cx.globalAlpha = al * .28; trazoCorazon(cx, p.x, p.y, p.s * 1.9); cx.fill();
          cx.globalAlpha = al * .95; trazoCorazon(cx, p.x, p.y, p.s); cx.fill();
        } else if (p.k === "s") {
          p.life -= dt; if (p.life <= 0) { P.splice(i, 1); continue; }
          p.vx *= Math.pow(.97, dt * 60); p.vy = p.vy * Math.pow(.97, dt * 60) + 50 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          const al = clamp(p.life / p.m * 1.6, 0, 1); cx.fillStyle = p.c; cx.globalAlpha = al; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.283); cx.fill();
        } else if (p.k === "l") {
          if (p.d > 0) { p.d -= dt; continue; }
          p.vivo = Math.min(1, p.vivo + dt * 1.6);
          const m = Math.min(1, dt * 2.4); p.x += (p.tx - p.x) * m; p.y += (p.ty - p.y) * m;
          p.ph += dt * 2.4; const tw = .55 + .45 * Math.sin(p.ph) + pulse * .6, al = clamp(tw, 0, 1) * p.vivo * (finished ? .9 : 1);
          cx.fillStyle = p.c; cx.globalAlpha = al * .3; cx.beginPath(); cx.arc(p.x, p.y, p.s * (3 + pulse * 2), 0, 6.283); cx.fill();
          cx.globalAlpha = al; cx.beginPath(); cx.arc(p.x, p.y, p.s * (1 + pulse * .4), 0, 6.283); cx.fill();
        }
      }
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    }

    /* ---------- reloj, movimiento y escena ---------- */
    function reloj(dt) {
      if (fallback) return T + dt;
      return soundtrack.currentTime || 0;
    }

    function frame(ts) {
      if (!vivo) return; raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; A += dt;
      soundtrack.muted = !!U.silencio();
      if (started) T = reloj(dt);
      const V = started ? T + shift : 0;

      while (started && bi < BEATS.length && BEATS[bi] <= T) { alLatido(STR[bi], V); lastBeat = BEATS[bi]; bi++; }
      while (started && ei < EV.length && EV[ei].t <= V) { EV[ei].f(); ei++; }
      pulse *= Math.pow(.88, dt * 60);
      const eIdx = clamp(Math.floor(T * 2), 0, ENV.length - 1); env = lerp(env, started ? ENV[eIdx] : .3, Math.min(1, dt * 3));

      // distancia entre los dos personajes según el momento de la historia
      const Dfar = Math.max(W - S - 28, S * 3.2);
      const prog = ease(seg(V, 16, 70)), hug = ease(seg(V, 72, 82));
      let D;
      if (V < 16) D = Dfar;
      else if (V < 40) D = lerp(Dfar, 1.75 * S, ease(seg(V, 16, 40)));
      else if (V < 70) D = lerp(1.75 * S, 1.3 * S, ease(seg(V, 40, 70)));
      else D = lerp(1.3 * S, .82 * S, ease(seg(V, 70, 80)));
      const phase = clamp((T - lastBeat) / .77, 0, 1), salto = Math.sin(phase * Math.PI);
      const caminando = V >= 16 && V < 40 ? 1 : (V >= 40 && V < 70 ? .35 : 0);
      const y0 = H * .6, cxm = W / 2;
      const flota = (ph) => Math.sin(A * 1.3 + ph) * S * .05;
      const sx = 1 + .04 * pulse, sy = 1 - .035 * pulse;
      const yB = y0 - S / 2 + flota(0) - salto * S * .15 * caminando, yP = y0 - S / 2 + flota(2) - salto * S * .15 * caminando * (V < 40 ? .85 : 1);
      const lean = (-3 + 11 * prog) * (1 - hug) + 12 * hug;
      blue.style.transform = `translate3d(${cxm - D / 2 - S / 2}px,${yB}px,0) rotate(${lean + Math.sin(A * 1.2) * 2}deg) scale(${sx},${sy})`;
      pink.style.transform = `translate3d(${cxm + D / 2 - S / 2}px,${yP}px,0) rotate(${-lean + Math.sin(A * 1.1 + 1) * 2}deg) scale(${sx},${sy})`;
      stage.style.setProperty("--hug", hug.toFixed(3));
      stage.style.setProperty("--look", V >= 16 ? 1 : 0);
      stage.style.setProperty("--smile", (.8 + .8 * prog + .6 * hug).toFixed(2));
      stage.style.setProperty("--blush", clamp(.3 + .7 * prog + pulse * .25, 0, 1).toFixed(2));
      stage.style.setProperty("--pulse", pulse.toFixed(3));
      stage.style.setProperty("--warm", ease(seg(V, 70, 92)).toFixed(3));
      stage.classList.toggle("d16-happy", hug > .6);
      aura.style.cssText = `left:${cxm}px;top:${y0}px;width:${S * (2.6 + 2.4 * hug)}px;height:${S * (2.6 + 2.4 * hug)}px;opacity:${clamp(.12 + .5 * prog + .3 * env, 0, .95).toFixed(2)};transform:translate(-50%,-50%) scale(${(1 + pulse * .12).toFixed(3)})`;

      if (aviso && A > aviso) { aviso = 0; }
      dibujar(dt, V);
    }

    alCerrar(() => {
      vivo = false; cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); else window.removeEventListener("resize", medir);
      soundtrack.pause(); soundtrack.currentTime = 0;
    });

    function showMemories() {
      if (finished) return; finished = true;
      scene.classList.add("d16-finished");
      lanzarLuces();
      decir("Cada cuadro guarda un recuerdo. Ábrelos con calma, a tu ritmo.");
      memoryArea.hidden = false; start.hidden = true; skip.hidden = true;
      memoryArea.scrollIntoView({ behavior: "smooth", block: "nearest" });
      sonidoNota(2);
    }

    function playFilm() {
      if (started) return; started = true;
      start.disabled = true; start.hidden = true;
      stage.classList.add("d16-stage-started");
      whoosh();
      soundtrack.currentTime = 0;
      const pr = soundtrack.play();
      if (pr && pr.catch) pr.catch(() => { fallback = true; decir("Tu navegador bloqueó la música. Revisa el volumen o el permiso de sonido del sitio."); });
      scene.classList.add("d16-playing");
    }

    function saltar() {
      if (!started) playFilm();
      // salta al final: los personajes se abrazan y se abren los recuerdos (la música sigue)
      shift = Math.max(shift, T_GALERIA + .2 - T);
      ei = EV.length; bi = BEATS.findIndex(b => b > T); if (bi < 0) bi = BEATS.length;
      showMemories();
    }

    /* ---------- recuerdos ---------- */
    const grid = $(".d16-memory-grid");
    RECUERDOS.forEach((item, i) => {
      const card = el("button", "d16-memory-card"); card.type = "button";
      card.innerHTML = `<span class="d16-card-icon">${item.icon}</span><span class="d16-card-title"></span><span class="d16-card-hint">Abrir recuerdo ↗</span>`;
      card.querySelector(".d16-card-title").textContent = item.title;
      card.style.setProperty("--card-delay", `${i * 80}ms`);
      card.addEventListener("click", () => {
        sonidoNota(i);
        const old = scene.querySelector(".d16-memory-detail"); if (old) old.remove();
        const detail = el("article", "d16-memory-detail");
        const img = document.createElement("img"); img.src = item.image; img.alt = item.title; img.loading = "lazy"; img.onerror = () => { img.hidden = true; };
        const title = el("h4", "", item.title), text = el("p", "", item.text);
        const close = el("button", "d16-detail-close", "Cerrar recuerdo ×"); close.type = "button"; close.addEventListener("click", () => detail.remove());
        detail.append(img, title, text, close); memoryArea.appendChild(detail);
        detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      grid.appendChild(card);
    });

    start.addEventListener("click", playFilm);
    stage.addEventListener("click", e => {
      if (!started) { playFilm(); return; }
      // al tocar la escena salen corazones y chispas de ese punto
      const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = 0; i < 4; i++) nuevoCorazon(x + rnd(-14, 14), y, rnd(8, 15));
      chispas(x, y, 14); sonidoNota(Math.floor(rnd(0, 4)));
    });
    stage.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); playFilm(); } });
    skip.addEventListener("click", saltar);

    raf = requestAnimationFrame(frame);
    requestAnimationFrame(() => scene.classList.add("d16-ready"));
  };
})();
