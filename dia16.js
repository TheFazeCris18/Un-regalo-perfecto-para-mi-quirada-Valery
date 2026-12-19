/* DÍA 16 · Una pequeña historia para Valery (versión 2).
 * Personajes dibujados en SVG con brazos, pies y expresiones; paisaje nocturno por capas que se vuelve cálido;
 * animaciones sincronizadas con la canción (pulsos reales de musica-dia-16.mp3).
 * Se integra mediante coreEffect "dia16Cine"; no modifica el motor general del calendario.
 * Los textos están arriba (CAPITULOS, FRASES, RECUERDOS) para editarlos fácil.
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

  FX._d16recuerdos = RECUERDOS;   // lo usa la cámara 📷 de los cuadritos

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
  const FLORES = ["#ffd1e3", "#fff3c9", "#c9e4ff", "#ffc2a8", "#e6d1ff"];
  const semilla = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function sonidoNota(i) { try { tono([523, 659, 784, 988][i % 4], 0, .55, "sine", .035); } catch (_) {} }
  function trazoCorazon(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * .35);
    c.bezierCurveTo(x - s * .9, y - s * .25, x - s * .45, y - s * .95, x, y - s * .45);
    c.bezierCurveTo(x + s * .45, y - s * .95, x + s * .9, y - s * .25, x, y + s * .35); c.closePath();
  }

  /* ------------------------------------------------------------ personajes en SVG (miran hacia la derecha; la rosada se voltea por CSS) */
  const PAL = {
    blue: { b1: "#e4faff", b2: "#7fcff2", b3: "#3d82c2", rim: "#c9f3ff", belly: "#f4ffff", limb: "#5db5e3", limb2: "#3f93c8", foot: "#3a7fb8" },
    pink: { b1: "#fff4f9", b2: "#f9aecc", b3: "#cf6c9f", rim: "#ffdcea", belly: "#fffafd", limb: "#f391ba", limb2: "#d9709f", foot: "#c3608f" }
  };
  const BRILLO_FLOR = '<g class="d16-glowfx"><circle r="14" fill="#fff3c9" opacity=".35"/><g fill="#ffd1e3"><circle cy="-9" r="6.5"/><circle cy="-9" r="6.5" transform="rotate(72)"/><circle cy="-9" r="6.5" transform="rotate(144)"/><circle cy="-9" r="6.5" transform="rotate(216)"/><circle cy="-9" r="6.5" transform="rotate(288)"/></g><circle r="4.6" fill="#ffd166"/></g>';
  const BRILLO_ESTRELLA = '<g class="d16-glowfx"><circle r="15" fill="#fff3c9" opacity=".35"/><path d="M0-14L4-4 14-4 6 3 9 13 0 7-9 13-6 3-14-4-4-4Z" fill="#ffe08a" stroke="#fff6d4" stroke-width="1.2"/></g>';
  function svgPersonaje(id, p, acc, item) {
    const tronco = "M100 26C150 26 178 66 178 118C178 174 146 206 100 206C54 206 22 174 22 118C22 66 50 26 100 26Z";
    return `<svg class="d16-svg" viewBox="0 -14 200 238" aria-hidden="true" focusable="false"><defs>
      <radialGradient id="${id}b" cx="34%" cy="26%" r="88%"><stop offset="0" stop-color="${p.b1}"/><stop offset=".48" stop-color="${p.b2}"/><stop offset="1" stop-color="${p.b3}"/></radialGradient>
      <radialGradient id="${id}v" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${p.belly}" stop-opacity=".95"/><stop offset="1" stop-color="${p.belly}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${p.limb2}"/><stop offset=".5" stop-color="${p.limb}"/><stop offset="1" stop-color="${p.limb2}"/></linearGradient>
      <filter id="${id}f" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs>
      <g class="a-far"><rect x="28" y="134" width="24" height="56" rx="12" fill="url(#${id}l)"/><circle cx="40" cy="190" r="13" fill="${p.limb}"/></g>
      <g class="f-l"><ellipse cx="72" cy="209" rx="25" ry="13" fill="${p.foot}"/></g><g class="f-r"><ellipse cx="128" cy="209" rx="25" ry="13" fill="${p.foot}"/></g>
      <path d="${tronco}" fill="url(#${id}b)"/>
      <ellipse cx="100" cy="150" rx="56" ry="44" fill="url(#${id}v)"/>
      <path d="${tronco}" fill="none" stroke="${p.rim}" stroke-opacity=".55" stroke-width="3"/>
      <ellipse cx="66" cy="56" rx="22" ry="11" transform="rotate(-32 66 56)" fill="#fff" fill-opacity=".55"/><circle cx="44" cy="84" r="4.5" fill="#fff" fill-opacity=".45"/>
      <ellipse class="ck" cx="46" cy="134" rx="17" ry="10" fill="#ff7fa6" filter="url(#${id}f)"/><ellipse class="ck" cx="154" cy="134" rx="17" ry="10" fill="#ff7fa6" filter="url(#${id}f)"/>
      <g class="brows" fill="none" stroke="#27304d" stroke-width="3.2" stroke-linecap="round" opacity=".7"><path d="M58 82Q71 75 84 81"/><path d="M116 81Q129 75 142 82"/></g>
      <g class="e-l" transform="translate(72 108)"><ellipse rx="12" ry="16" fill="#1f2640"/><circle cx="-3.5" cy="-6" r="4.8" fill="#fff"/><circle cx="4" cy="6" r="2.3" fill="#fff" opacity=".85"/></g>
      <g class="e-r" transform="translate(128 108)"><ellipse rx="12" ry="16" fill="#1f2640"/><circle cx="-3.5" cy="-6" r="4.8" fill="#fff"/><circle cx="4" cy="6" r="2.3" fill="#fff" opacity=".85"/></g>
      <path class="h-l" d="M58 114Q72 96 86 114" fill="none" stroke="#1f2640" stroke-width="4.6" stroke-linecap="round" opacity="0"/><path class="h-r" d="M114 114Q128 96 142 114" fill="none" stroke="#1f2640" stroke-width="4.6" stroke-linecap="round" opacity="0"/>
      <path class="m-smile" d="M86 136Q100 150 114 136" fill="none" stroke="#6b3a55" stroke-width="4" stroke-linecap="round"/>
      <g class="m-open" opacity="0"><path d="M85 134Q100 166 115 134Z" fill="#5e2540"/><ellipse cx="100" cy="151" rx="8" ry="5" fill="#ff8aa6"/></g>
      ${acc}
      <g class="a-near"><rect x="148" y="134" width="24" height="58" rx="12" fill="url(#${id}l)"/><circle cx="160" cy="192" r="14" fill="${p.limb}"/><g class="item" opacity="0" transform="translate(160 198)">${item}</g></g></svg>`;
  }
  const ACC_AZUL = '<g class="sprout"><path d="M100 28Q97 10 108 -2" stroke="#3aa85c" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="119" cy="-3" rx="15" ry="8" fill="#6fdc8c" transform="rotate(-25 119 -3)"/><ellipse cx="92" cy="13" rx="13" ry="7" fill="#58cc7a" transform="rotate(30 92 13)"/></g>';
  const ACC_ROSA = '<g class="sprout"><path d="M72 36Q50 14 45 37Q50 53 72 39Z" fill="#ff6f9f"/><path d="M72 36Q93 16 99 37Q93 53 72 39Z" fill="#ff86ad"/><circle cx="72" cy="38" r="7" fill="#e84d86"/></g><path class="d16-clip" d="M140 36l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="#ffe08a"/>';

  function refs(root) {
    const q = s => root.querySelector(s);
    return { root, near: q(".a-near"), far: q(".a-far"), fl: q(".f-l"), fr: q(".f-r"), el: q(".e-l"), er: q(".e-r"), hl: q(".h-l"), hr: q(".h-r"), brows: q(".brows"), smile: q(".m-smile"), open: q(".m-open"), ck: root.querySelectorAll(".ck"), item: q(".item"), sprout: q(".sprout") };
  }
  function pose(R, s) {
    R.near.setAttribute("transform", `rotate(${s.near.toFixed(1)} 160 138)`);
    R.far.setAttribute("transform", `rotate(${s.far.toFixed(1)} 40 138)`);
    R.fl.setAttribute("transform", `translate(0 ${(-s.lL).toFixed(1)})`); R.fr.setAttribute("transform", `translate(0 ${(-s.lR).toFixed(1)})`);
    R.el.setAttribute("transform", `translate(${(72 + s.lx).toFixed(1)} ${(108 + s.ly).toFixed(1)}) scale(1 ${s.blink.toFixed(2)})`);
    R.er.setAttribute("transform", `translate(${(128 + s.lx).toFixed(1)} ${(108 + s.ly).toFixed(1)}) scale(1 ${s.blink.toFixed(2)})`);
    R.el.setAttribute("opacity", (1 - s.happy).toFixed(2)); R.er.setAttribute("opacity", (1 - s.happy).toFixed(2));
    R.hl.setAttribute("opacity", s.happy.toFixed(2)); R.hr.setAttribute("opacity", s.happy.toFixed(2));
    R.brows.setAttribute("transform", `translate(0 ${(-s.brow).toFixed(1)})`);
    R.smile.setAttribute("opacity", (1 - s.open).toFixed(2)); R.smile.setAttribute("transform", `translate(100 136) scale(${s.smile.toFixed(2)} ${(s.smile * .9).toFixed(2)}) translate(-100 -136)`);
    R.open.setAttribute("opacity", s.open.toFixed(2)); R.open.setAttribute("transform", `translate(100 134) scale(1 ${(.6 + .6 * s.open).toFixed(2)}) translate(-100 -134)`);
    R.ck.forEach(c => c.setAttribute("opacity", (s.blush * .75).toFixed(2)));
    if (R.sprout) R.sprout.setAttribute("transform", `rotate(${s.sway.toFixed(1)} 100 28)`);
    R.item.setAttribute("opacity", s.item.toFixed(2));
  }

  FX.dia16Cine = function () {
    const ov = abrirCapa("d16-ov", "Una pequeña película para Valery");
    const scene = el("section", "d16-film");
    scene.innerHTML = `
      <div class="d16-sky" aria-hidden="true"><i class="d16-moon"></i><div class="d16-stars"></div><i class="d16-hill d16-hill-a"></i><i class="d16-hill d16-hill-b"></i></div>
      <div class="d16-heading"><span>UNA HISTORIA HECHA PARA TI</span><h2>Para ti, Valery</h2><p class="d16-subtitle">Hay momentos que merecen quedarse un poquito más.</p></div>
      <div class="d16-character-stage" role="button" tabindex="0" aria-label="Pulsa para comenzar la película y reproducir la música">
        <canvas class="d16-bg" aria-hidden="true"></canvas>
        <i class="d16-shoot" aria-hidden="true"></i>
        <div class="d16-aura" aria-hidden="true"></div>
        <div class="d16-character d16-blue" aria-hidden="true">${svgPersonaje("d16bl", PAL.blue, ACC_AZUL, BRILLO_FLOR)}</div>
        <div class="d16-character d16-pink" aria-hidden="true">${svgPersonaje("d16pk", PAL.pink, ACC_ROSA, BRILLO_ESTRELLA)}</div>
        <canvas class="d16-fx" aria-hidden="true"></canvas>
        <div class="d16-vig" aria-hidden="true"></div><div class="d16-scrim" aria-hidden="true"></div>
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
    const cv = $(".d16-fx"), cx = cv.getContext("2d"), bgv = $(".d16-bg"), bg = bgv.getContext("2d");
    const RB = refs(blue), RP = refs(pink);

    /* ---------- estado ---------- */
    let started = false, finished = false, raf = 0, vivo = true, last = 0;
    let fallback = false;
    let A = 0, T = 0, shift = 0;
    let bi = 0, lastBeat = -9, pulse = 0, env = .3, ei = 0, lucesLanzadas = false;
    let W = 0, H = 0, dpr = 1, S = 120, prevD = null, walk = 0, xB = 0, xP = 0, intercambio = false;
    const P = [], anillos = [], faroles = [], flores = [], estrellas = [];
    let skyN, skyW, landN, landW;

    function capa(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr)); const g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); return { c, g }; }
    const hillY = x => H * .745 + Math.sin(x / W * 3.1 + .4) * H * .014;
    const arbol = () => ({ x: W * .88, base: hillY(W * .88) + 4 });

    function pintarCielo(calido) {
      const { c, g } = capa(W, H);
      const gr = g.createLinearGradient(0, 0, 0, H * .82);
      (calido ? [[0, "#2a1c4c"], [.38, "#6b3c7c"], [.7, "#d9708f"], [1, "#ffbf8c"]] : [[0, "#070a24"], [.4, "#151b46"], [.72, "#2d2c66"], [1, "#5a4a86"]]).forEach(s => gr.addColorStop(s[0], s[1]));
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const r = g.createRadialGradient(W * .5, H * .66, 0, W * .5, H * .66, W * .6);
      r.addColorStop(0, calido ? "rgba(255,205,150,.7)" : "rgba(140,120,200,.22)"); r.addColorStop(1, "rgba(255,160,150,0)");
      g.fillStyle = r; g.fillRect(0, 0, W, H); return c;
    }
    function pintarTierra(calido) {
      const { c, g } = capa(W, H), rn = semilla(calido ? 7 : 7);
      [[.6, .075, calido ? "#74497f" : "#272e63", 1], [.665, .06, calido ? "#5a3668" : "#1e2552", 2.3], [.72, .05, calido ? "#432a57" : "#161c3e", 4.1]].forEach(L => {
        g.beginPath(); g.moveTo(0, H);
        for (let x = 0; x <= W + 6; x += 6) { const u = x / W; g.lineTo(x, H * L[0] - H * L[1] * (.55 * Math.sin(u * 5.2 + L[3]) + .3 * Math.sin(u * 11.7 + L[3] * 2.1) + .15 * Math.sin(u * 23 + L[3] * .7))); }
        g.lineTo(W, H); g.closePath(); g.fillStyle = L[2]; g.fill();
        const nb = g.createLinearGradient(0, H * (L[0] - .03), 0, H * (L[0] + .1)); nb.addColorStop(0, calido ? "rgba(255,200,180,.22)" : "rgba(150,160,230,.12)"); nb.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = nb; g.fill();
      });
      g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, hillY(x)); g.lineTo(W, H); g.closePath();
      const hg = g.createLinearGradient(0, H * .72, 0, H); hg.addColorStop(0, calido ? "#5a3a66" : "#1b3248"); hg.addColorStop(1, calido ? "#22152f" : "#09111f"); g.fillStyle = hg; g.fill();
      g.strokeStyle = calido ? "rgba(255,190,200,.35)" : "rgba(130,190,220,.22)"; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W + 6; x += 6) x ? g.lineTo(x, hillY(x)) : g.moveTo(x, hillY(x)); g.stroke();
      g.lineCap = "round"; g.lineWidth = 1.3;
      for (let i = 0; i < 170; i++) { const x = rn() * W, y = hillY(x) + rn() * H * .2, l = 4 + rn() * 7; g.strokeStyle = calido ? "rgba(255,170,190,.35)" : "rgba(90,160,190,.28)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rn() * 3 - 1.5, y - l); g.stroke(); }
      const t = arbol(), top = t.base - H * .24;
      g.strokeStyle = calido ? "#3b2339" : "#1a1730"; g.lineCap = "round"; g.lineWidth = H * .032; g.beginPath(); g.moveTo(t.x, t.base); g.quadraticCurveTo(t.x + 6, t.base - H * .12, t.x - 5, top); g.stroke();
      g.lineWidth = H * .013; [[-1, .08], [1, .06], [-1, .15]].forEach(b => { g.beginPath(); g.moveTo(t.x - 3, t.base - H * b[1] * 1.6); g.quadraticCurveTo(t.x + b[0] * H * .06, t.base - H * (b[1] + .08), t.x + b[0] * H * .11, top + H * .04); g.stroke(); });
      const R = H * .14;
      for (let i = 0; i < 26; i++) { const a = rn() * 6.28, d = Math.sqrt(rn()) * R, bx = t.x - 4 + Math.cos(a) * d * 1.15, by = top - R * .25 + Math.sin(a) * d * .8, rr = R * (.2 + rn() * .22); g.fillStyle = calido ? `rgba(255,${170 + Math.floor(rn() * 40)},${200 + Math.floor(rn() * 30)},.72)` : `rgba(${205 + Math.floor(rn() * 30)},${130 + Math.floor(rn() * 40)},${175 + Math.floor(rn() * 30)},.58)`; g.beginPath(); g.arc(bx, by, rr, 0, 6.283); g.fill(); }
      for (let i = 0; i < 40; i++) { const a = rn() * 6.28, d = Math.sqrt(rn()) * R * 1.1; g.fillStyle = calido ? "rgba(255,240,245,.85)" : "rgba(255,225,240,.55)"; g.beginPath(); g.arc(t.x - 4 + Math.cos(a) * d * 1.15, top - R * .25 + Math.sin(a) * d * .8, 1.6 + rn() * 2.2, 0, 6.283); g.fill(); }
      return c;
    }
    function construirFondos() { if (W < 20 || H < 20) return; skyN = pintarCielo(false); skyW = pintarCielo(true); landN = pintarTierra(false); landW = pintarTierra(true); }

    function medir() {
      const r = stage.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = bgv.width = Math.round(W * dpr); cv.height = bgv.height = Math.round(H * dpr); S = blue.offsetWidth || 120;
      construirFondos();
      if (!estrellas.length) { const rn = semilla(11); for (let i = 0; i < 90; i++) estrellas.push({ x: rn(), y: rn() * .62, r: .5 + rn() * 1.3, ph: rn() * 6.28, sp: .6 + rn() * 1.6, c: rn() < .25 ? 1 : 0 }); }
    }
    medir();
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(medir); ro.observe(stage); } else window.addEventListener("resize", medir);
    for (let i = 0; i < 22; i++) P.push({ k: "f", x: rnd(0, W), y: rnd(H * .12, H * .8), ph: rnd(0, 6.28), sp: rnd(.3, .9), r: rnd(1, 2), ax: rnd(14, 40) });

    /* ---------- eventos de la historia ---------- */
    function decir(texto) { sub.classList.remove("on"); void sub.offsetWidth; sub.textContent = texto; if (texto) sub.classList.add("on"); }
    function capitulo(c) { chap.firstElementChild.textContent = c.n; chap.lastElementChild.textContent = c.nombre; chap.classList.remove("on"); void chap.offsetWidth; chap.classList.add("on"); }
    function estrellaFugaz() { shoot.classList.remove("go"); void shoot.offsetWidth; shoot.classList.add("go"); }
    const gyF = () => H * .77, hcF = () => S * 1.19;
    function corazonesPrimeraMirada() { const y = gyF() - hcF() * .95; [xB, xP].forEach(x => { for (let i = 0; i < 3; i++) nuevoCorazon(x + rnd(-12, 12), y + rnd(0, 12), rnd(9, 15)); }); sonidoNota(1); }
    function intercambiarRegalos() {
      if (intercambio) return; intercambio = true;
      const y = gyF() - hcF() * .31; chispas(xB + S * .6, y, 22); chispas(xP - S * .6, y, 22);
      for (let i = 0; i < 6; i++) { P.push({ k: "p", x: (xB + xP) / 2 + rnd(-S * .4, S * .4), y: y + rnd(-20, 10), vx: rnd(-20, 20), vy: rnd(-30, 10), rot: rnd(0, 6.28), vr: rnd(-2, 2), s: rnd(5, 9), ph: rnd(0, 6.28), c: pick(PETALOS), life: 8 }); }
      sonidoNota(3);
    }
    const EV = [];
    CAPITULOS.forEach(c => EV.push({ t: c.t, f: () => capitulo(c) }));
    FRASES.forEach(f => EV.push({ t: f[0], f: () => decir(f[1]) }));
    ESTRELLAS_FUGACES.forEach(t => EV.push({ t, f: estrellaFugaz }));
    EV.push({ t: 16.7, f: corazonesPrimeraMirada }, { t: 62, f: intercambiarRegalos }, { t: T_FINAL_LUCES, f: lanzarLuces }, { t: T_GALERIA, f: showMemories });
    EV.sort((a, b) => a.t - b.t);

    /* ---------- partículas ---------- */
    function centroPareja() { return { x: W / 2, y: gyF() - hcF() * .45 }; }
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
    function nuevoPetalo(desdeArbol) {
      if (P.length > 420) return; const t = arbol();
      if (desdeArbol) P.push({ k: "p", x: t.x + rnd(-H * .14, H * .14), y: t.base - H * .3 + rnd(-H * .06, H * .1), vx: rnd(-48, -14), vy: rnd(18, 42), rot: rnd(0, 6.28), vr: rnd(-1.6, 1.6), s: rnd(4, 8), ph: rnd(0, 6.28), c: pick(PETALOS), life: 14 });
      else P.push({ k: "p", x: rnd(-20, W + 20), y: -16, vx: rnd(-10, 14), vy: rnd(26, 58), rot: rnd(0, 6.28), vr: rnd(-1.6, 1.6), s: rnd(5, 10), ph: rnd(0, 6.28), c: pick(PETALOS), life: 12 });
    }
    function nuevoCorazon(x, y, tam) { if (P.length < 420) P.push({ k: "h", x, y, vx: rnd(-18, 18), vy: -rnd(34, 80), s: tam || rnd(8, 16), life: rnd(2.6, 4), m: 4, ph: rnd(0, 6.28), c: pick(PETALOS) }); }
    function chispas(x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(40, 190); P.push({ k: "s", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.6, 1.4), m: 1.4, s: rnd(1.4, 3), c: pick(LUCES) }); } }
    function nuevaFlor(x) { if (flores.length < 80) flores.push({ x, y: gyF() + rnd(3, 14), g: 0, h: rnd(9, 17), c: pick(FLORES), ph: rnd(0, 6.28) }); }
    function nuevoFarol() { if (faroles.length < 14) faroles.push({ x: rnd(W * .08, W * .92), y: H * 1.02, vy: -rnd(20, 38), w: rnd(11, 19), ph: rnd(0, 6.28), c: pick(["#ffcf8a", "#ffb3a0", "#ffd9a0"]) }); }

    function alLatido(fuerza, V) {
      pulse = Math.max(pulse, .55 + .45 * fuerza);
      const c = centroPareja();
      if (V >= 6 && V < 44 && Math.random() < .25) nuevoPetalo(true);
      if (V >= 44 && Math.random() < .8) nuevoPetalo(Math.random() < .6);
      if (V >= 2.5 && V < 42 && walk > .3) nuevaFlor((bi & 1 ? xP : xB) + rnd(-S * .2, S * .2));
      if (V >= 44 && V < 70 && Math.random() < .35) nuevaFlor(W / 2 + rnd(-S * 1.4, S * 1.4));
      if (V >= 70 && V < T_GALERIA + 40) {
        if (Math.random() < .6) nuevoCorazon(c.x + rnd(-S * .5, S * .5), c.y - S * .5, rnd(8, 15));
        if (Math.random() < .4) nuevoFarol();
        if (fuerza > .55) anillos.push({ x: c.x, y: c.y - S * .1, r: S * .5, life: 1.4 });
      }
    }

    /* ---------- dibujo del fondo (detrás de los personajes) ---------- */
    function dibujarFondo(dt, V, warm, shadows) {
      bg.setTransform(dpr, 0, 0, dpr, 0, 0); bg.clearRect(0, 0, W, H);
      if (!skyN) return;
      bg.drawImage(skyN, 0, 0, W, H);
      if (warm > .01) { bg.globalAlpha = warm; bg.drawImage(skyW, 0, 0, W, H); bg.globalAlpha = 1; }
      const noche = 1 - warm * .75;
      // estrellas
      for (const s of estrellas) {
        const a = (.35 + .65 * Math.abs(Math.sin(A * s.sp + s.ph))) * noche, x = s.x * W, y = s.y * H;
        bg.globalAlpha = a; bg.fillStyle = s.c ? "#ffe6a9" : "#fff"; bg.beginPath(); bg.arc(x, y, s.r * (1 + pulse * .25 * s.c), 0, 6.283); bg.fill();
        if (s.c && a > .6) { bg.strokeStyle = bg.fillStyle; bg.lineWidth = .8; bg.beginPath(); bg.moveTo(x - 4 * s.r, y); bg.lineTo(x + 4 * s.r, y); bg.moveTo(x, y - 4 * s.r); bg.lineTo(x, y + 4 * s.r); bg.stroke(); }
      }
      bg.globalAlpha = 1;
      // aurora suave
      bg.globalCompositeOperation = "lighter";
      [["94,227,197", .16, .22, .55, 1], ["169,139,255", .14, .3, .75, 1.7], ["255,154,209", .11, .38, .95, 2.4]].forEach((a, i) => {
        const base = H * a[2], alto = H * .2, g = bg.createLinearGradient(0, base - alto, 0, base + alto);
        const al = a[1] * noche * (.7 + env * .6);
        g.addColorStop(0, `rgba(${a[0]},0)`); g.addColorStop(.5, `rgba(${a[0]},${al.toFixed(3)})`); g.addColorStop(1, `rgba(${a[0]},0)`);
        bg.fillStyle = g; bg.beginPath(); bg.moveTo(0, base + alto);
        for (let x = 0; x <= W; x += 16) bg.lineTo(x, base - alto + Math.sin(x / W * 5 + A * .22 * a[4] + i) * H * .06 + Math.sin(x / W * 11 + A * .4 + i * 2) * H * .02);
        bg.lineTo(W, base + alto); bg.closePath(); bg.fill();
      });
      bg.globalCompositeOperation = "source-over";
      // luna
      const mx = W * .8, my = H * .2, mr = Math.min(W, H) * .07 * (1 + pulse * .03), mh = mr * (3.2 + pulse * .8);
      const hg = bg.createRadialGradient(mx, my, mr * .6, mx, my, mh); hg.addColorStop(0, `rgba(255,236,190,${(.5 * noche).toFixed(2)})`); hg.addColorStop(1, "rgba(255,236,190,0)");
      bg.fillStyle = hg; bg.beginPath(); bg.arc(mx, my, mh, 0, 6.283); bg.fill();
      bg.globalAlpha = .35 + .65 * noche; bg.fillStyle = "#fff1cf"; bg.beginPath(); bg.arc(mx, my, mr, 0, 6.283); bg.fill();
      bg.fillStyle = "rgba(200,170,120,.25)"; [[-.3, -.25, .22], [.25, .1, .16], [-.1, .38, .12]].forEach(c => { bg.beginPath(); bg.arc(mx + c[0] * mr, my + c[1] * mr, c[2] * mr, 0, 6.283); bg.fill(); });
      bg.globalAlpha = 1;
      // tierra
      bg.drawImage(landN, 0, 0, W, H);
      if (warm > .01) { bg.globalAlpha = warm; bg.drawImage(landW, 0, 0, W, H); bg.globalAlpha = 1; }
      // flores que brotan por donde pasan
      for (let i = flores.length - 1; i >= 0; i--) {
        const f = flores[i]; f.g = Math.min(1, f.g + dt * .9); f.ph += dt * 2;
        const h = f.h * ease(f.g), sw = Math.sin(f.ph) * 1.5, r = 3.2 * ease(f.g);
        bg.strokeStyle = warm > .5 ? "#7ec28f" : "#4fbf7a"; bg.lineWidth = 1.5; bg.beginPath(); bg.moveTo(f.x, f.y); bg.lineTo(f.x + sw, f.y - h); bg.stroke();
        bg.globalCompositeOperation = "lighter"; bg.globalAlpha = .35 * f.g * (.7 + pulse * .6); bg.fillStyle = f.c; bg.beginPath(); bg.arc(f.x + sw, f.y - h, r * 3.4, 0, 6.283); bg.fill(); bg.globalCompositeOperation = "source-over";
        bg.globalAlpha = 1; bg.fillStyle = f.c; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + f.ph * .1; bg.beginPath(); bg.arc(f.x + sw + Math.cos(a) * r, f.y - h + Math.sin(a) * r, r * .8, 0, 6.283); bg.fill(); }
        bg.fillStyle = "#ffd166"; bg.beginPath(); bg.arc(f.x + sw, f.y - h, r * .6, 0, 6.283); bg.fill();
      }
      // sombras de los personajes
      const gy = gyF();
      shadows.forEach(s => { bg.globalAlpha = .38 - s.up / (S * 1.2); bg.fillStyle = "#000"; bg.beginPath(); bg.ellipse(s.x, gy + 3, S * .36 * (1 - s.up / (S * 2)), S * .07, 0, 0, 6.283); bg.fill(); });
      bg.globalAlpha = 1;
    }

    /* ---------- dibujo de partículas (delante) ---------- */
    function dibujar(dt, V, warm) {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = "lighter";
      for (let i = anillos.length - 1; i >= 0; i--) {
        const a = anillos[i]; a.life -= dt; a.r += dt * S * 2.2; if (a.life <= 0) { anillos.splice(i, 1); continue; }
        cx.globalAlpha = clamp(a.life / 1.4, 0, 1) * .45; cx.strokeStyle = "#ffd0e0"; cx.lineWidth = 2; cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, 6.283); cx.stroke();
      }
      for (let i = faroles.length - 1; i >= 0; i--) {
        const f = faroles[i]; f.ph += dt; f.y += f.vy * dt; f.x += Math.sin(f.ph * .9) * 9 * dt;
        if (f.y < -30) { faroles.splice(i, 1); continue; }
        const al = clamp(f.y / (H * .25), 0, 1) * clamp((H * 1.02 - f.y) / 30, 0, 1), fl = .85 + .15 * Math.sin(f.ph * 7 + i), w = f.w, h = w * 1.3;
        const g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, w * 3.4); g.addColorStop(0, "rgba(255,200,130,.5)"); g.addColorStop(1, "rgba(255,160,120,0)");
        cx.globalAlpha = al * fl; cx.fillStyle = g; cx.beginPath(); cx.arc(f.x, f.y, w * 3.4, 0, 6.283); cx.fill();
        cx.globalCompositeOperation = "source-over"; cx.globalAlpha = al * .95; cx.fillStyle = f.c; cx.beginPath(); cx.ellipse(f.x, f.y, w * .55, h * .55, 0, 0, 6.283); cx.fill();
        cx.fillStyle = "#fff6dc"; cx.globalAlpha = al * fl * .8; cx.beginPath(); cx.ellipse(f.x, f.y + h * .08, w * .28, h * .3, 0, 0, 6.283); cx.fill();
        cx.fillStyle = "#6b4a3a"; cx.globalAlpha = al; cx.fillRect(f.x - w * .3, f.y - h * .6, w * .6, 2); cx.fillRect(f.x - w * .3, f.y + h * .55, w * .6, 2);
        cx.globalCompositeOperation = "lighter";
      }
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        if (p.k === "f") {
          p.ph += dt * p.sp; p.x += Math.sin(p.ph * 1.3) * p.ax * dt; p.y += Math.cos(p.ph) * p.ax * .5 * dt;
          if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; p.y = clamp(p.y, H * .08, H * .86);
          const al = (.3 + .6 * Math.abs(Math.sin(p.ph * 1.7))) * (.55 + env * .7);
          cx.fillStyle = "#ffe9b0"; cx.globalAlpha = al * .2; cx.beginPath(); cx.arc(p.x, p.y, p.r * 3, 0, 6.283); cx.fill();
          cx.globalAlpha = al; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
        } else if (p.k === "p") {
          p.life -= dt; p.ph += dt; p.x += (p.vx + Math.sin(p.ph * 1.6) * 28) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (p.y > H * .93 || p.life <= 0 || p.x < -30) { P.splice(i, 1); continue; }
          cx.globalCompositeOperation = "source-over"; cx.globalAlpha = .88; cx.fillStyle = p.c;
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
          p.ph += dt * 2.4; const tw = .55 + .45 * Math.sin(p.ph) + pulse * .6, al = clamp(tw, 0, 1) * p.vivo;
          cx.fillStyle = p.c; cx.globalAlpha = al * .3; cx.beginPath(); cx.arc(p.x, p.y, p.s * (3 + pulse * 2), 0, 6.283); cx.fill();
          cx.globalAlpha = al; cx.beginPath(); cx.arc(p.x, p.y, p.s * (1 + pulse * .4), 0, 6.283); cx.fill();
        }
      }
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    }

    /* ---------- reloj, movimiento y escena ---------- */
    const reloj = dt => fallback ? T + dt : (soundtrack.currentTime || 0);

    function estadoPersonaje(esAzul, V, st) {
      const sg = esAzul ? 1 : -1, par = bi & 1;
      const sw = st.walk * Math.sin(st.phase * Math.PI) * (par ? 1 : -1) * 16 * sg;
      let near = -12 + sw, far = 12 - sw;
      const saludo = seg(V, 19, 19.6) * (1 - seg(V, 22.4, 23));
      near = lerp(near, -150 + 22 * Math.sin(A * 11 + (esAzul ? 0 : 1.5)), saludo);
      const itemK = esAzul ? ease(seg(V, 47, 48)) * (1 - seg(V, 61.5, 62.5)) : ease(seg(V, 54, 55)) * (1 - seg(V, 61.5, 62.5));
      near = lerp(near, -80 + 4 * Math.sin(A * 3), itemK);
      near = lerp(near, -106, st.hug); far = lerp(far, 34 + 8 * Math.sin(A * 5 + (esAzul ? 0 : 2)), st.hug);
      const happy = st.hug > .55 ? 1 : 0;
      return {
        near, far, lL: st.walk * st.stepK * S * .09 * (par ? 0 : 1), lR: st.walk * st.stepK * S * .09 * (par ? 1 : 0),
        lx: (V < 16 ? .3 : 1) * 5 * (st.hug > .3 ? .3 : 1), ly: itemK > .5 ? -3 : (V >= 16 && V < 20 ? -1 : 0),
        blink: ((A + (esAzul ? 0 : 2.3)) % 4.4) < .13 ? .1 : 1, happy, brow: st.surprise * 5,
        open: Math.max(st.surprise * .7, st.hug * (.3 + .5 * pulse)), smile: .8 + .5 * st.prog + .5 * st.hug,
        blush: clamp(.3 + .7 * st.prog + pulse * .25, 0, 1), sway: Math.sin(A * 2 + (esAzul ? 0 : 1)) * 6 + pulse * 8 * sg, item: itemK
      };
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
      env = lerp(env, started ? ENV[clamp(Math.floor(T * 2), 0, ENV.length - 1)] : .3, Math.min(1, dt * 3));

      const gy = gyF(), Hc = hcF();
      const Dfar = Math.max(W - S - 28, S * 3.2), D0 = Dfar * .86, ap = Math.min(1.75 * S, D0 * .8), cl = Math.min(1.3 * S, ap * .78), hugD = .8 * S;
      const prog = ease(seg(V, 16, 70)), hug = ease(seg(V, 72, 82)), warm = ease(seg(V, 70, 92));
      let D;
      if (V < 16) D = lerp(Dfar, D0, ease(seg(V, 0, 16)));
      else if (V < 40) D = lerp(D0, ap, ease(seg(V, 16, 40)));
      else if (V < 70) D = lerp(ap, cl, ease(seg(V, 40, 70)));
      else D = lerp(cl, hugD, ease(seg(V, 70, 80)));
      const speed = prevD == null ? 0 : Math.abs(D - prevD) / Math.max(dt, .001); prevD = D;
      walk = lerp(walk, clamp(speed / (S * .12), 0, 1), Math.min(1, dt * 8));
      const phase = clamp((T - lastBeat) / .77, 0, 1), stepK = Math.sin(phase * Math.PI);
      const surprise = ease(seg(V, 16.4, 16.9)) * (1 - ease(seg(V, 18.2, 19)));
      const hopS = V >= 16.6 && V < 17.9 ? Math.sin((V - 16.6) / 1.3 * Math.PI) * S * .28 : 0;
      const st = { walk, phase, stepK, hug, prog, surprise };
      const cxm = W / 2; xB = cxm - D / 2; xP = cxm + D / 2;
      const bob = walk * stepK * S * .035, flota = ph => Math.sin(A * 1.4 + ph) * S * .018;
      const hB = hopS + bob + Math.max(0, flota(0)), hP = hopS + bob + Math.max(0, flota(2));
      const sx = 1 + .035 * pulse, sy = 1 - .03 * pulse, top0 = gy - Hc * .992;
      const lean = (-2 + 8 * prog) * (1 - hug) + 10 * hug, rock = Math.sin(A * 1.3) * 2.2 * (hug > .3 ? 1.6 : 1);
      blue.style.transform = `translate3d(${xB - S / 2}px,${top0 - hB}px,0) rotate(${lean + rock}deg) scale(${sx},${sy})`;
      pink.style.transform = `translate3d(${xP - S / 2}px,${top0 - hP}px,0) rotate(${-lean - rock}deg) scale(${sx},${sy})`;
      pose(RB, estadoPersonaje(true, V, st)); pose(RP, estadoPersonaje(false, V, st));
      stage.style.setProperty("--pulse", pulse.toFixed(3));
      stage.style.setProperty("--hug", hug.toFixed(3));
      aura.style.cssText = `left:${cxm}px;top:${gy - Hc * .45}px;width:${S * (2.6 + 2.4 * hug)}px;height:${S * (2.6 + 2.4 * hug)}px;opacity:${clamp(.1 + .5 * prog + .3 * env, 0, .95).toFixed(2)};transform:translate(-50%,-50%) scale(${(1 + pulse * .12).toFixed(3)})`;
      dibujarFondo(dt, V, warm, [{ x: xB, up: hB }, { x: xP, up: hP }]);
      dibujar(dt, V, warm);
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
      shift = Math.max(shift, T_GALERIA + .2 - T);
      ei = EV.length; intercambio = true; bi = BEATS.findIndex(b => b > T); if (bi < 0) bi = BEATS.length;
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

/* ============================================================================
 * DÍA 16 · Los cuatro cuadritos de la escena (📷 🌷 ✨ 💌) · animaciones base
 * Se conectan con content.js > día 16 > "propEffects": ["camaraD16","tulipanD16","destellosD16","cartaD16"].
 * Los textos están en las constantes de abajo (TULIPANES, DESTELLOS, CARTA...). Las fotos del 📷 salen de RECUERDOS.
 * ============================================================================ */
(function () {
  "use strict";
  const FX = (window.ValeryFX = window.ValeryFX || {}), U = FX._d6;
  if (!U) return;
  const { el, rnd, pick, clamp, TAU, COLS, tono, ruido, campanita, arpegio, whoosh, abrirCapa, narrador, lienzo, esperar, alCerrar } = U;

  /* ---------------- textos (edítalos a tu gusto) ---------------- */
  const CAMARA_PISTA = "Toca la cámara para tomar una foto 📷";
  const CAMARA_FINAL = "Ya están todas. Y todavía quedan muchísimas por tomar a tu lado, mi bella niña. ♥";
  const TULIPANES = [
    { c: "#ff8fb8", c2: "#d9588f", texto: "Este tulipán es por tu sonrisa, que le cambia el color a cualquier día." },
    { c: "#ff6b6b", c2: "#c53d4f", texto: "Este, por tu paciencia y por la forma tan bonita en que escuchas." },
    { c: "#ffd66b", c2: "#e0a52f", texto: "Este, por las risas que se nos escapan sin motivo." },
    { c: "#c9a6ff", c2: "#8f66d6", texto: "Este, por todo lo que me enseñas sin darte cuenta." },
    { c: "#fff4f8", c2: "#e9b7cf", texto: "Y este, por ti… simplemente por ser tú, mi bella niña." }
  ];
  const JARDIN_PISTA = "Toca cada tulipán y míralo florecer 🌷";
  const JARDIN_FINAL = "Un jardín entero que nació de tu forma de ser. Gracias por dejarme verlo florecer. ♥";
  const DESTELLOS_PISTA = "Toca las estrellas brillantes: cada una es un destello ✨";
  const DESTELLOS = [
    "Un destello: tu risa llegando de repente.",
    "Un destello: tu mensaje justo cuando más lo necesitaba.",
    "Un destello: las conversaciones que se alargan sin darnos cuenta.",
    "Un destello: tu forma de hacer fácil lo difícil.",
    "Un destello: saber que estás ahí, aunque no digas nada.",
    "Un destello: todo lo que todavía nos falta por vivir.",
    "Un destello: las tardes sencillas que contigo valen el doble.",
    "Y el más brillante: tú, mi bella niña."
  ];
  const DESTELLOS_FINAL = "Con tus destellos se formó un corazón en el cielo. Pide un deseo… yo ya pedí el mío. ♥";
  const CARTA_PISTA = "Toca el sello para abrir la carta 💌";
  const CARTA = [
    "Mi bella niña:",
    "No sé en qué momento empezaste a hacer tan bonitos mis días, pero me alegra muchísimo que haya pasado.",
    "Contigo aprendí que la felicidad no siempre llega en cosas grandes: a veces viene en una risa, en un mensaje, en una conversación que no queremos terminar.",
    "Gracias por tu cariño, por tu paciencia y por dejarme compartir mi vida contigo. Cada detalle tuyo me hace sentir en casa.",
    "Esta carta es pequeña, pero lo que siento es enorme. Te quiero muchísimo, Valery.",
    "Con todo mi cariño,\nCristhian ♥"
  ].join("\n\n");

  /* ---------------- ayudas comunes ---------------- */
  function musica() {                       // la canción del día 16, suave, de fondo
    try {
      const a = new Audio("media/musica/musica-dia-16.mp3"); a.loop = true; a.volume = .4; a.muted = !!U.silencio();
      const p = a.play(); if (p && p.catch) p.catch(() => {});
      const iv = setInterval(() => { a.muted = !!U.silencio(); }, 400);
      alCerrar(() => { clearInterval(iv); a.pause(); });
    } catch (_) {}
  }
  function abrir(clase, aria) { const ov = abrirCapa("d16p " + clase, aria); musica(); return ov; }
  function corazon(ov, x, y, txt) {
    const h = el("i", "d16p-h", txt || pick(["💗", "💖", "💕", "🩷"]));
    h.style.cssText = `left:${x}px;top:${y}px;font-size:${rnd(16, 30).toFixed(0)}px;--dx:${rnd(-45, 45).toFixed(0)}px`;
    ov.appendChild(h); setTimeout(() => h.remove(), 3300);
  }
  const centro = (ov, nodo) => { const r = nodo.getBoundingClientRect(), o = ov.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; };

  /* =====================================================================
     📷 LA CÁMARA · toma fotos instantáneas que se revelan y se cuelgan
     ===================================================================== */
  FX.camaraD16 = function () {
    const R = (FX._d16recuerdos && FX._d16recuerdos.length ? FX._d16recuerdos : [{ icon: "📷", title: "Un instante", image: "", text: "Un instante para guardar." }]);
    const ov = abrir("d16p-camara", "La cámara de los recuerdos");
    const S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const decir = narrador(ov);
    const pista = el("p", "d6-pista", CAMARA_PISTA);
    const cam = el("button", "d16p-cam", '<i class="cuerda"></i><i class="visor"></i><i class="boton"></i><i class="flashl"></i><span class="cuerpo"><i class="franja"></i><i class="ranura"></i><i class="lente"><i class="cristal"></i></i></span>');
    cam.type = "button"; cam.setAttribute("aria-label", "Tomar una foto");
    const flash = el("div", "d16p-flash");
    ov.append(pista, cam, flash);
    let n = 0, ocupada = false;

    function tomar() {
      if (ocupada) return;
      if (n >= R.length) { decir("Toca cualquier foto para recordarla ♥"); return; }
      ocupada = true; pista.classList.add("off");
      const it = R[n], i = n++;
      flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); cam.classList.remove("click"); void cam.offsetWidth; cam.classList.add("click");
      ruido(0, .09, 3200, 1200, .16, "highpass"); tono(240, .03, .2, "square", .035, 90);
      const W = ov.clientWidth, H = ov.clientHeight, cols = W < 560 ? 3 : 6, gap = 12;
      const pw = clamp((W - 24) / cols - gap, 84, 150), ph = pw * 1.3;
      const cr = cam.getBoundingClientRect(), orr = ov.getBoundingClientRect();
      const sx = cr.left - orr.left + cr.width / 2 - pw / 2, sy = cr.top - orr.top + cr.height * .3;
      const pol = el("figure", "d16p-pol", '<div class="ph"><span class="em"></span><img alt=""><i class="vel"></i></div><figcaption></figcaption>');
      pol.querySelector(".em").textContent = it.icon; pol.querySelector("figcaption").textContent = it.title;
      const img = pol.querySelector("img"); img.onerror = () => img.remove(); if (it.image) img.src = it.image; else img.remove();
      pol.style.cssText = `width:${pw}px;left:${sx}px;top:${sy}px;--r:0deg`; ov.appendChild(pol);
      requestAnimationFrame(() => requestAnimationFrame(() => { pol.style.top = (sy - ph * .78) + "px"; pol.classList.add("sale"); }));
      ruido(.35, .6, 500, 1700, .05);
      esperar(ov, () => pol.classList.add("rev"), 900);
      const col = i % cols, row = Math.floor(i / cols), total = Math.min(cols, R.length), x0 = (W - (total * pw + (total - 1) * gap)) / 2;
      const tx = x0 + col * (pw + gap), ty = H * .1 + row * (ph + gap + 12);
      esperar(ov, () => {
        pol.classList.add("vuela"); pol.style.left = tx + "px"; pol.style.top = ty + "px"; pol.style.setProperty("--r", rnd(-6, 6).toFixed(1) + "deg");
        campanita(i); S.sys.burst(tx + pw / 2, ty + ph / 2, 26, ["#ffe3a8", "#ffc2d6", "#fff"], 160, 30); decir(it.text);
      }, 3500);
      esperar(ov, () => {
        ocupada = false;
        if (i === R.length - 1) { arpegio(); whoosh(); decir(CAMARA_FINAL); S.sys.burst(S.W / 2, S.H * .3, 110, COLS, 300, 60); for (let k = 0; k < 8; k++) corazon(ov, rnd(S.W * .1, S.W * .9), rnd(S.H * .3, S.H * .7)); }
      }, 4500);
      pol.addEventListener("click", () => {
        if (!pol.classList.contains("vuela")) return;
        pol.classList.remove("pop"); void pol.offsetWidth; pol.classList.add("pop"); campanita(i + 2); decir(it.text);
        const [x, y] = centro(ov, pol); S.sys.burst(x, y, 16, ["#ffe3a8", "#ffc2d6"], 120, 20); corazon(ov, x, y);
      });
    }
    cam.addEventListener("click", tomar);
  };

  /* =====================================================================
     🌷 EL JARDÍN · cada tulipán florece y guarda una razón
     ===================================================================== */
  const TULIPAN_SVG = '<svg viewBox="0 0 80 230" aria-hidden="true" focusable="false"><g class="planta">' +
    '<path class="tallo" d="M40 226C38 170 43 130 40 88"/><path class="hoja" d="M40 202C14 192 8 162 14 136C30 150 38 172 40 202Z"/><path class="hoja" d="M40 188C66 180 74 152 68 128C52 140 42 160 40 188Z"/>' +
    '<g class="flor"><path class="pet pd" d="M40 94C22 90 20 58 40 36C60 58 58 90 40 94Z"/><path class="pet pl" d="M40 94C20 94 14 64 28 42C38 58 44 76 40 94Z"/><path class="pet pr" d="M40 94C60 94 66 64 52 42C42 58 36 76 40 94Z"/><path class="pet pc" d="M40 94C26 88 26 60 40 44C54 60 54 88 40 94Z"/></g></g></svg>';
  FX.tulipanD16 = function () {
    const ov = abrir("d16p-jardin", "Un jardín para ti");
    const S = lienzo(ov, (cx, dt, t, S) => { if (Math.random() < dt * 6) S.sys.rise(rnd(0, S.W), S.H * rnd(.5, .95), pick(["#fff3c9", "#ffd1e8", "#ffe3a8"])); S.sys.draw(cx, dt); });
    const decir = narrador(ov), pista = el("p", "d6-pista", JARDIN_PISTA), fila = el("div", "d16p-fila"), mar = el("div", "d16p-mar");
    ov.append(pista, mar, fila);
    let abiertos = 0;
    TULIPANES.forEach((tu, i) => {
      const b = el("button", "d16p-tul", TULIPAN_SVG); b.type = "button"; b.setAttribute("aria-label", "Tulipán " + (i + 1) + ": tócalo para que florezca");
      b.style.cssText = `--c:${tu.c};--c2:${tu.c2};--d:${(i * .45).toFixed(2)}s`;
      b.addEventListener("click", () => {
        const [x, y] = centro(ov, b);
        if (b.classList.contains("abierto")) { decir(tu.texto); campanita(i + 1); S.sys.burst(x, y - 40, 10, [tu.c, "#fff"], 110, 20); return; }
        b.classList.add("abierto"); abiertos++; pista.classList.add("off"); campanita(i); tono(660 + i * 90, .05, .5, "triangle", .03);
        S.sys.burst(x, y - b.clientHeight * .22, 36, [tu.c, "#fff", "#ffe3a8"], 170, 20); for (let k = 0; k < 3; k++) corazon(ov, x + rnd(-20, 20), y - 20);
        decir(tu.texto);
        if (abiertos === TULIPANES.length) esperar(ov, () => {
          arpegio(); whoosh(); decir(JARDIN_FINAL); S.sys.burst(S.W / 2, S.H * .45, 130, COLS, 320, 60);
          for (let k = 0; k < 9; k++) { const m = el("span", "d16p-bicho", "🦋"); m.style.cssText = `top:${rnd(8, 62).toFixed(0)}%;animation-duration:${rnd(9, 15).toFixed(1)}s;animation-delay:${rnd(0, 3.5).toFixed(1)}s;font-size:${rnd(22, 38).toFixed(0)}px;--f:${rnd(.25, .5).toFixed(2)}s`; if (k % 2) m.classList.add("inv"); mar.appendChild(m); }
          setTimeout(() => mar.replaceChildren(), 21000);
        }, 2600);
      });
      fila.appendChild(b);
    });
  };

  /* =====================================================================
     ✨ LOS DESTELLOS · ocho estrellas que, al encenderse, dibujan un corazón
     ===================================================================== */
  const TH = [0, .75, 1.6, 2.45, Math.PI, 3.84, 4.7, 5.53];
  const hx = th => 16 * Math.pow(Math.sin(th), 3);
  const hy = th => 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
  FX.destellosD16 = function () {
    const ov = abrir("d16p-cielo", "Los destellos");
    const N = TH.length, enc = Array(N).fill(0), lin = Array(N).fill(0), fug = [], fond = [];
    for (let i = 0; i < 130; i++) fond.push({ x: Math.random(), y: Math.random(), r: rnd(.5, 1.7), ph: rnd(0, TAU), sp: rnd(.6, 2) });
    let orden = 0, fin = false, tFug = 2, ult = { x: -99, y: -99 }, nuevos = 0;
    const pos = (i, S) => { const k = Math.min(S.W * .9 / 34, S.H * .44 / 24); return { x: S.W / 2 + hx(TH[i]) * k, y: S.H * .47 - (hy(TH[i]) + 2.5) * k }; };
    const botones = TH.map((_, i) => {
      const b = el("button", "d16p-wish", "<i></i>"); b.type = "button"; b.setAttribute("aria-label", "Destello " + (i + 1)); b.style.setProperty("--d", (i * .37).toFixed(2) + "s"); ov.appendChild(b); return b;
    });
    const lanzaFugaz = S => fug.push({ x: rnd(S.W * .1, S.W * .8), y: rnd(0, S.H * .3), vx: rnd(380, 520), vy: rnd(160, 260), vida: 1 });
    const S = lienzo(ov, (cx, dt, t, S) => {
      fond.forEach(s => { cx.globalAlpha = .3 + .7 * Math.abs(Math.sin(t * s.sp + s.ph)); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(s.x * S.W, s.y * S.H, s.r, 0, TAU); cx.fill(); });
      cx.globalAlpha = 1; const P = TH.map((_, i) => pos(i, S));
      botones.forEach((b, i) => { b.style.left = P[i].x + "px"; b.style.top = P[i].y + "px"; });
      cx.globalCompositeOperation = "lighter"; cx.lineCap = "round";
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N; if (enc[i] && enc[j]) lin[i] = Math.min(1, lin[i] + dt * 1.8);
        if (lin[i] > 0) { const a = P[i], b = P[j]; cx.strokeStyle = `rgba(255,226,150,${(.55 + .25 * Math.sin(t * 3 + i)).toFixed(2)})`; cx.lineWidth = 2.2; cx.shadowColor = "#ffd36b"; cx.shadowBlur = 12; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(a.x + (b.x - a.x) * lin[i], a.y + (b.y - a.y) * lin[i]); cx.stroke(); cx.shadowBlur = 0; }
      }
      if (fin) {
        const g = cx.createRadialGradient(S.W / 2, S.H * .47, 0, S.W / 2, S.H * .47, S.W * .42), al = .16 + .1 * Math.sin(t * 2.2);
        g.addColorStop(0, `rgba(255,150,190,${al})`); g.addColorStop(1, "rgba(255,150,190,0)");
        cx.fillStyle = g; cx.beginPath(); for (let k = 0; k <= 60; k++) { const th = k / 60 * TAU, kk = Math.min(S.W * .9 / 34, S.H * .44 / 24), x = S.W / 2 + hx(th) * kk, y = S.H * .47 - (hy(th) + 2.5) * kk; k ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.closePath(); cx.fill();
        if (Math.random() < dt * 1.6) S.sys.burst(rnd(S.W * .2, S.W * .8), rnd(S.H * .12, S.H * .4), 40, COLS, 190, 70);
      }
      tFug -= dt; if (tFug <= 0) { tFug = rnd(4, 8); lanzaFugaz(S); }
      for (let i = fug.length - 1; i >= 0; i--) {
        const f = fug[i]; f.x += f.vx * dt; f.y += f.vy * dt; f.vida -= dt * .8; if (f.vida <= 0) { fug.splice(i, 1); continue; }
        const g = cx.createLinearGradient(f.x, f.y, f.x - f.vx * .18, f.y - f.vy * .18); g.addColorStop(0, `rgba(255,247,220,${f.vida})`); g.addColorStop(1, "rgba(255,247,220,0)");
        cx.strokeStyle = g; cx.lineWidth = 2.4; cx.beginPath(); cx.moveTo(f.x, f.y); cx.lineTo(f.x - f.vx * .18, f.y - f.vy * .18); cx.stroke();
      }
      cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;
      if (S.ptr.in && Math.hypot(S.ptr.x - ult.x, S.ptr.y - ult.y) > 10) { ult = { x: S.ptr.x, y: S.ptr.y }; S.sys.rise(ult.x, ult.y, pick(["#fff3c9", "#ffd1e8", "#cfe0ff"])); }
      S.sys.draw(cx, dt);
    });
    const decir = narrador(ov), pista = el("p", "d6-pista", DESTELLOS_PISTA); ov.appendChild(pista);
    botones.forEach((b, i) => b.addEventListener("click", () => {
      const p = pos(i, S); pista.classList.add("off");
      if (enc[i]) { decir(DESTELLOS[enc[i] - 1]); campanita(enc[i]); S.sys.burst(p.x, p.y, 14, ["#fff3c9", "#ffd66b"], 120, 10); return; }
      enc[i] = ++orden; b.classList.add("on"); campanita(orden - 1); tono(880 + orden * 60, .05, .6, "sine", .03);
      S.sys.burst(p.x, p.y, 46, ["#fff3c9", "#ffd66b", "#ffc2d6", "#fff"], 210, 20); decir(DESTELLOS[orden - 1]);
      if (orden === N && !fin) esperar(ov, () => { fin = true; ov.classList.add("completo"); arpegio(); whoosh(); decir(DESTELLOS_FINAL); lanzaFugaz(S); S.sys.burst(S.W / 2, S.H * .47, 150, COLS, 330, 60); for (let k = 0; k < 7; k++) corazon(ov, rnd(S.W * .2, S.W * .8), rnd(S.H * .3, S.H * .65)); }, 2400);
    }));
  };

  /* =====================================================================
     💌 LA CARTA · se rompe el sello, se abre el sobre y la carta se escribe sola
     ===================================================================== */
  FX.cartaD16 = function () {
    const ov = abrir("d16p-carta", "Una carta para ti");
    const S = lienzo(ov, (cx, dt, t, S) => { if (Math.random() < dt * 3.5) S.sys.rise(rnd(0, S.W), S.H * 1.02, pick(["#ffb3c8", "#ffd9a0", "#ffe3a8"])); S.sys.draw(cx, dt); });
    const pista = el("p", "d6-pista", CARTA_PISTA);
    const sobre = el("button", "d16p-sobre", '<span class="atras"></span><span class="papelito"></span><span class="frente"></span><span class="solapa"></span><i class="sello">♥</i>');
    sobre.type = "button"; sobre.setAttribute("aria-label", "Abrir la carta");
    const hoja = el("div", "d16p-hoja", '<div class="texto" aria-live="polite"></div><button type="button" class="d16p-btn">💌 Guardar la carta</button>');
    ov.append(pista, sobre, hoja);
    const caja = hoja.querySelector(".texto"), btn = hoja.querySelector(".d16p-btn");
    let abierta = false, rapido = false, k = 0;
    function escribe() {
      const id = setInterval(() => {
        const paso = rapido ? 6 : 1; k = Math.min(CARTA.length, k + paso); caja.textContent = CARTA.slice(0, k); hoja.scrollTop = hoja.scrollHeight;
        const c = CARTA[k - 1]; if (c === "\n" && CARTA[k - 2] === "\n") { const r = hoja.getBoundingClientRect(), o = ov.getBoundingClientRect(); corazon(ov, r.left - o.left + rnd(20, r.width - 20), r.top - o.top + r.height * .8); tono(660, 0, .4, "sine", .02); }
        if (k >= CARTA.length) { clearInterval(id); caja.classList.add("listo"); btn.classList.add("on"); arpegio(); S.sys.burst(S.W / 2, S.H * .5, 90, ["#ffb3c8", "#ffe3a8", "#fff"], 260, 40); for (let j = 0; j < 8; j++) corazon(ov, rnd(S.W * .2, S.W * .8), rnd(S.H * .3, S.H * .7)); }
      }, 36);
      alCerrar(() => clearInterval(id));
    }
    sobre.addEventListener("click", () => {
      if (abierta) return; abierta = true; pista.classList.add("off");
      sobre.classList.add("roto"); ruido(0, .12, 2400, 800, .12, "highpass"); tono(300, 0, .25, "triangle", .04, 150);
      const [x, y] = centro(ov, sobre.querySelector(".sello")); S.sys.burst(x, y, 40, ["#ff9ab6", "#ffd9a0", "#fff"], 190, 30);
      esperar(ov, () => { sobre.classList.add("abre"); whoosh(); }, 550);
      esperar(ov, () => { sobre.classList.add("saca"); campanita(2); }, 1600);
      esperar(ov, () => { sobre.classList.add("fuera"); hoja.classList.add("on"); campanita(4); escribe(); }, 2700);
    });
    hoja.addEventListener("click", e => { if (e.target === btn) return; rapido = true; });
    btn.addEventListener("click", () => { hoja.classList.remove("on"); sobre.classList.remove("fuera", "saca", "abre", "roto"); abierta = false; rapido = false; k = 0; caja.textContent = ""; caja.classList.remove("listo"); btn.classList.remove("on"); pista.classList.remove("off"); pista.textContent = "Toca el sello para leerla otra vez 💌"; });
  };

  /* =====================================================================
     MEJORAS VISUALES · fondos animados por escena (cv + DIB) y detalles en dia16.css
     ===================================================================== */
  const quieto = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function cv(host, z, dibuja, alFinal) {
    const c = el("canvas", "d16x-bg"); c.style.zIndex = z; c.setAttribute("aria-hidden", "true");
    if (alFinal) host.appendChild(c); else host.insertBefore(c, host.firstChild);
    const x = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2), est = {}; let W = 0, H = 0, t = 0, ult = performance.now();
    (function paso(now) {
      if (!host.isConnected) return;
      const dt = Math.min(.05, (now - ult) / 1000); ult = now; t += dt;
      const r = host.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
      if (w !== W || h !== H) { W = w; H = h; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      try { dibuja(x, W, H, t, dt, est); } catch (_) {}
      if (!quieto) requestAnimationFrame(paso);
    })(ult);
  }
  const brilla = (x, X, Y, r, rgb, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
  const estrellas = (x, W, H, t, e, n, rgb, hMax) => {
    if (!e.s) e.s = Array.from({ length: n }, () => ({ x: rnd(0, 1), y: rnd(0, hMax || 1), r: rnd(.4, 1.6), f: rnd(0, TAU), v: rnd(.6, 2) }));
    e.s.forEach(s => { x.fillStyle = `rgba(${rgb},${(.2 + .65 * Math.sin(t * s.v + s.f) ** 2).toFixed(2)})`; x.beginPath(); x.arc(s.x * W, s.y * H, s.r, 0, TAU); x.fill(); });
  };
  const fugaz = (x, W, H, dt, e) => {
    e.n = (e.n === undefined ? rnd(2, 6) : e.n) - dt; if (e.n < 0 && !e.e) e.e = { x: rnd(.1, .7), y: rnd(0, .3), p: 0 };
    if (e.e) { const s = e.e; s.p += dt * 1.1; const X = (s.x + s.p * .25) * W, Y = (s.y + s.p * .12) * H, g = x.createLinearGradient(X, Y, X - 100, Y - 50); g.addColorStop(0, `rgba(255,255,240,${Math.max(0, 1 - s.p).toFixed(2)})`); g.addColorStop(1, "rgba(255,255,240,0)"); x.strokeStyle = g; x.lineWidth = 2; x.lineCap = "round"; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 100, Y - 50); x.stroke(); if (s.p > 1) { e.e = null; e.n = rnd(6, 13); } }
  };
  const luciernagas = (x, W, H, t, dt, e, n, y0, y1) => {
    if (!e.f) e.f = Array.from({ length: n }, () => ({ x: rnd(0, 1), y: rnd(y0, y1), f: rnd(0, TAU), v: rnd(.03, .09) }));
    x.globalCompositeOperation = "lighter";
    e.f.forEach(f => { f.x += Math.cos(t * .5 + f.f * 3) * f.v * dt * .4; f.y += Math.sin(t * .4 + f.f * 2) * f.v * dt * .3; if (f.x < 0) f.x = 1; if (f.x > 1) f.x = 0; if (f.y < y0) f.y = y1; if (f.y > y1) f.y = y0;
      brilla(x, f.x * W, f.y * H, 12, "255,235,130", (.25 + .55 * Math.sin(t * 1.6 + f.f) ** 2).toFixed(2)); });
    x.globalCompositeOperation = "source-over";
  };

  const DIB = {
    /* 🎞️ cielo de la película: luciérnagas y estrellas fugaces sobre las colinas */
    film(x, W, H, t, dt, e) { fugaz(x, W, H, dt, e); luciernagas(x, W, H, t, dt, e, 18, .55, .95); },
    /* 📷 cuarto cálido: guirnalda de lucecitas, luces desenfocadas y motitas de polvo */
    camara(x, W, H, t, dt, e) {
      if (!e.b) { const col = ["255,170,200", "255,220,150", "190,160,255", "150,220,255"]; e.b = Array.from({ length: 18 }, () => ({ x: rnd(0, 1), y: rnd(.1, 1.1), r: rnd(20, 70), c: pick(col), f: rnd(0, TAU), v: rnd(.004, .012) }));
        e.p = Array.from({ length: 40 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(.8, 2.4), v: rnd(.01, .03), f: rnd(0, TAU) })); }
      x.globalCompositeOperation = "lighter";
      e.b.forEach(b => { b.y -= b.v * dt; if (b.y < -.1) { b.y = 1.1; b.x = rnd(0, 1); } brilla(x, b.x * W, b.y * H, b.r * (1 + .1 * Math.sin(t + b.f)), b.c, (.07 + .05 * Math.sin(t * .7 + b.f)).toFixed(3)); });
      e.p.forEach(p => { p.y -= p.v * dt; if (p.y < -.02) { p.y = 1.02; p.x = rnd(0, 1); } p.x += Math.sin(t * .4 + p.f) * .0004; brilla(x, p.x * W, p.y * H, p.r * 3, "255,225,180", (.1 + .22 * Math.sin(t + p.f) ** 2).toFixed(2)); });
      x.globalCompositeOperation = "source-over";
      const col2 = ["255,120,160", "255,215,120", "140,200,255", "200,160,255"];
      [[.02, 46], [.1, 36]].forEach(([y0, sag], k) => {
        x.strokeStyle = "rgba(70,45,60,.85)"; x.lineWidth = 1.6; x.beginPath();
        for (let i = 0; i <= 40; i++) { const u = i / 40, X = u * W, Y = H * y0 + Math.sin(u * Math.PI) * sag; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke();
        for (let i = 1; i < 14; i++) { const u = i / 14, X = u * W, Y = H * y0 + Math.sin(u * Math.PI) * sag + 5, on = .55 + .45 * Math.sin(t * 2 + i * 1.7 + k), c = col2[(i + k) % 4];
          x.globalCompositeOperation = "lighter"; brilla(x, X, Y + 4, 16, c, (.55 * on).toFixed(2)); x.globalCompositeOperation = "source-over";
          x.fillStyle = `rgba(${c},${(.5 + .5 * on).toFixed(2)})`; x.beginPath(); x.ellipse(X, Y + 3, 3, 5, 0, 0, TAU); x.fill(); }
      });
    },
    /* 🌷 noche rosada: estrellas arriba, nubes, luciérnagas, colinas y pasto que se mece (capa delantera aparte) */
    jardinFondo(x, W, H, t, dt, e) {
      estrellas(x, W, H, t, e, 70, "255,250,230", .5);
      if (!e.c) e.c = [{ x: .15, y: .22, w: .4, v: .004 }, { x: .65, y: .12, w: .35, v: .003 }, { x: .9, y: .38, w: .3, v: .005 }];
      e.c.forEach(c => { c.x += c.v * dt; if (c.x > 1.3) c.x = -.4; for (let k = 0; k < 4; k++) brilla(x, (c.x + k * c.w * .22) * W, c.y * H + Math.sin(k * 2) * 9, c.w * W * .26, "255,190,210", .1); });
      fugaz(x, W, H, dt, e); luciernagas(x, W, H, t, dt, e, 22, .4, .9);
    },
    jardinFrente(x, W, H, t, dt, e) {
      [[.77, "#3a5a6a", .012, 1.2, 0], [.83, "#2a5a4a", .014, 1.9, 1.5], [.9, "#1d4a3a", .012, 1.5, 3]].forEach(([y0, c, amp, fr, ph]) => {
        x.fillStyle = c; x.beginPath(); x.moveTo(0, H);
        for (let i = 0; i <= W + 12; i += 12) x.lineTo(i, H * y0 + Math.sin(i / W * fr * TAU + ph) * H * amp * 3);
        x.lineTo(W, H); x.closePath(); x.fill();
      });
      if (!e.g) e.g = Array.from({ length: 150 }, () => ({ x: rnd(0, 1), y: rnd(.9, 1.01), h: rnd(12, 38), f: rnd(0, TAU), c: pick(["#2f7a4d", "#3f9a5f", "#1f5a3c", "#58a37a"]) }));
      x.lineCap = "round"; x.lineWidth = 2;
      e.g.forEach(g => { const bx = g.x * W, by = g.y * H, s = Math.sin(t * 1.3 + g.f + g.x * 5) * g.h * .3; x.strokeStyle = g.c; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + s * .4, by - g.h * .6, bx + s, by - g.h); x.stroke(); });
    },
    /* ✨ vía láctea inclinada, nebulosas que derivan, polvo estelar y cometas */
    cielo(x, W, H, t, dt, e) {
      if (!e.d) e.d = Array.from({ length: 220 }, () => ({ u: rnd(-.8, .8), v: (rnd(-1, 1) + rnd(-1, 1)) * .06, r: rnd(.3, 1.2), f: rnd(0, TAU) }));
      x.save(); x.translate(W / 2, H / 2); x.rotate(-.5);
      for (let i = -6; i <= 6; i++) brilla(x, i * W * .14, Math.sin(i * .8 + t * .05) * H * .03, H * .26, "150,140,230", .07);
      e.d.forEach(s => { x.fillStyle = `rgba(230,225,255,${(.25 + .5 * Math.sin(t * 1.3 + s.f) ** 2).toFixed(2)})`; x.beginPath(); x.arc(s.u * W * 1.3, s.v * H, s.r, 0, TAU); x.fill(); });
      x.restore();
      [[.25, .3, "140,100,220"], [.78, .65, "255,120,180"], [.5, .15, "100,160,255"]].forEach(([px, py, c], i) => brilla(x, W * (px + .06 * Math.sin(t * .1 + i * 2)), H * (py + .04 * Math.cos(t * .13 + i)), Math.max(W, H) * .32, c, .09));
      fugaz(x, W, H, dt, e);
    },
    /* 💌 luz de velas, resplandor que parpadea y pétalos de rosa que caen */
    carta(x, W, H, t, dt, e) {
      const fl = .85 + .1 * Math.sin(t * 9) * Math.sin(t * 3.1) + .05 * Math.sin(t * 17);
      brilla(x, W * .5, H * .46, Math.max(W, H) * .5, "255,190,120", (.16 * fl).toFixed(3));
      brilla(x, W * .1, H * .86, Math.max(W, H) * .22, "255,170,90", (.22 * fl).toFixed(3)); brilla(x, W * .9, H * .86, Math.max(W, H) * .22, "255,170,90", (.22 * (2 - fl - .8)).toFixed(3));
      if (!e.p) e.p = Array.from({ length: 22 }, () => ({ x: rnd(0, 1), y: rnd(-.1, 1), s: rnd(5, 11), r: rnd(0, TAU), vr: rnd(-1.5, 1.5), vy: rnd(25, 55), f: rnd(0, TAU), c: pick(["255,120,160", "255,160,185", "230,80,130"]) }));
      e.p.forEach(p => { p.y += p.vy * dt / H; p.r += p.vr * dt; if (p.y > 1.05) { p.y = -.05; p.x = rnd(0, 1); } const X = p.x * W + Math.sin(t * .8 + p.f) * 22, Y = p.y * H;
        x.fillStyle = `rgba(${p.c},.6)`; x.beginPath(); x.ellipse(X, Y, p.s, p.s * (.35 + .65 * Math.abs(Math.sin(t + p.f))), p.r, 0, TAU); x.fill(); });
    }
  };

  const CLASE16 = { camaraD16: "camara", tulipanD16: "jardin", destellosD16: "cielo", cartaD16: "carta" };
  const MEJORAS16 = {
    camara: ov => cv(ov, 0, DIB.camara),
    jardin: ov => { cv(ov, 0, DIB.jardinFondo); cv(ov, 2, DIB.jardinFrente); },
    cielo: ov => cv(ov, 0, DIB.cielo),
    carta: ov => { ov.insertAdjacentHTML("afterbegin", '<i class="d16p-vela l" aria-hidden="true"><b></b></i><i class="d16p-vela r" aria-hidden="true"><b></b></i>'); cv(ov, 0, DIB.carta); }
  };
  Object.keys(CLASE16).forEach(k => {
    const orig = FX[k]; if (typeof orig !== "function") return;
    FX[k] = function () {
      const r = orig.apply(this, arguments);
      try { const l = document.querySelectorAll(".d16p.d16p-" + CLASE16[k]); const ov = l[l.length - 1]; if (ov) MEJORAS16[CLASE16[k]](ov); } catch (_) {}
      return r;
    };
  });
  const cine = FX.dia16Cine;
  if (typeof cine === "function") FX.dia16Cine = function () {
    const r = cine.apply(this, arguments);
    try { const l = document.querySelectorAll(".d16-sky"); const sky = l[l.length - 1]; if (sky) cv(sky, 0, DIB.film, true); } catch (_) {}
    return r;
  };
})();
