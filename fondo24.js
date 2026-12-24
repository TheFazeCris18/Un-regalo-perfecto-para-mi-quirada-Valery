/* DÍA 24 · Fondos animados, uno por escena */
(function () {
  "use strict";
  const FX = window.ValeryFX;
  FX.fondoD24 = function (ov, cont) {
    const bg = document.createElement("div"); bg.setAttribute("aria-hidden", "true"); ov.insertBefore(bg, ov.firstChild);
    const azar = (a, b) => a + Math.random() * (b - a);
    const piezas = (clase, n, texto) => Array.from({ length: n }, () => `<i class="${clase}" style="left:${azar(0, 96)}%;top:${azar(4, 92)}%;--d:${azar(5, 11)}s;--r:${-azar(0, 10)}s;--t:${azar(.6, 1.4)}">${texto || ""}</i>`).join("");
    const luces = `<div class="bg-luces">${Array.from({ length: 14 }, (_, i) => `<i style="--c:${["#ff5d7a", "#ffd34d", "#5fe0a0", "#6fc6ff"][i % 4]};--r:${-i * .2}s;top:${8 + Math.sin(i / 2) * 7}px"></i>`).join("")}</div>`;
    let actual = "";
    function cambia() {
      const e = cont.querySelector(".d24-juegos") ? "parque" : cont.querySelector(".d24-hielo") ? "hielo" : cont.querySelector(".d24-rollo") ? "cine" : cont.querySelector(".d24-bur") ? "mar" : cont.querySelector(".d24-carta,.d24-resp") ? "aurora" : cont.querySelector(".d24-polaroid,.d24-mosaico") ? "fiesta" : "regalo";
      if (e === actual) return; actual = e; bg.className = "d24-bg " + e;
      const extra = { regalo: piezas("copo", 26, "❄") + piezas("luz", 10), fiesta: piezas("luz", 22) + piezas("sube", 10, "💗"), parque: piezas("copo", 30, "❄") + '<span class="pino a">🎄</span><span class="pino b">🎄</span><span class="pino c">⛄</span>', hielo: piezas("copo", 36, "❄") + piezas("chispa", 14, "✦"), cine: piezas("chispa", 30, "✦") + piezas("luz", 8), aurora: piezas("chispa", 24, "✦") + piezas("sube", 8, "✨"), mar: piezas("sube", 24, "🫧") + piezas("luz", 8) };
      bg.innerHTML = '<b class="onda"></b><b class="onda dos"></b>' + extra[e] + luces;
    }
    const obs = new MutationObserver(cambia); obs.observe(cont, { childList: true }); FX._d6.alCerrar(() => obs.disconnect()); cambia();
  };
})();
