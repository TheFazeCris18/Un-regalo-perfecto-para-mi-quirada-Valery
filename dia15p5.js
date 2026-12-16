/* DÍA 15 · PARTE 5 · 🎪 Caine, la foto y el final (se abre con las 4 lamparitas encendidas).
   Va DESPUÉS de dia15p4.js. Textos en content.js > día 15 > effects > "cierre". */
(function () {
  "use strict";
  const FX = window.ValeryFX || {}, U = FX._d6, arbol = FX.arbolDeseos15;
  if (!U || !arbol) return;
  const { el, rnd, abrirCapa, lienzo, alCerrar, audio, campanita, arpegio, whoosh } = U;

  FX.arbolDeseos15 = function (fx) {
    arbol.apply(this, arguments);
    const todas = document.querySelectorAll(".d15-arbol-ov"), ov = todas[todas.length - 1];
    if (!ov) return;
    const btn = el("button", "d15-btn d15f-abrir off", "🎪 Caine tiene una sorpresa"); btn.type = "button";
    const C = (fx && fx.cierre) || (fx && fx.effects && fx.effects.cierre) || {};
    btn.onclick = () => { audio(); final(C); };
    ov.appendChild(btn);
    if (FX.d15Progreso().length === 4) btn.classList.remove("off");
  };

  function final(C) {
    const ov = abrirCapa("d15 d15f", "El final del día 15"), S = lienzo(ov, (cx, dt, t, S) => S.sys.draw(cx, dt));
    const timers = [], later = (f, ms) => timers.push(setTimeout(f, ms));
    alCerrar(() => timers.forEach(clearTimeout));
    const lineas = C.caine || [];
    const telon = el("div", "d15f-telon", "<i></i><i></i>");
    const globo = el("button", "d15f-globo", "<b>🎪 Caine</b><p></p><small>Toca para seguir</small>"); globo.type = "button";
    const foto = el("figure", "d15f-foto", '<img src="media/fotos/valery-dia15.jpg" alt="Valery sonriendo al sol"><figcaption></figcaption>');
    const carta = el("p", "d15f-carta");
    foto.querySelector("figcaption").textContent = C.pie || ""; carta.textContent = C.carta || "";
    let i = 0;
    const brillo = (n) => ov.isConnected && S.sys.burst(S.W * rnd(.12, .88), S.H * rnd(.1, .5), n, ["#ffe27a", "#fff", "#ff4d6d", "#4de1ff"], 300, 52);
    const habla = () => {
      globo.querySelector("p").textContent = lineas[i] || "";
      globo.classList.remove("ver"); void globo.offsetWidth; globo.classList.add("ver");
    };
    globo.onclick = () => {
      audio(); campanita(1); i++;
      if (i < lineas.length) { brillo(30); habla(); return; }
      globo.remove(); ov.classList.add("revela"); whoosh(); arpegio(); campanita(4);
      for (let k = 0; k < 8; k++) later(() => brillo(80), k * 320);
    };
    ov.append(el("div", "d15f-escena"), globo, telon);
    ov.firstElementChild && ov.querySelector(".d15f-escena").append(foto, carta);
    habla(); later(() => { ov.classList.add("abierto"); whoosh(); }, 300);
  }
})();
