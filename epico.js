/* Prólogo, contraste de cine y chispas al tocar */
(function () {
  const az = (a, b) => a + Math.random() * (b - a);
  const nuevo = (cls, html) => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html || ""; document.body.appendChild(d); return d; };
  nuevo("epico", '<b class="negro"></b><b class="destello"></b><b class="destello dos"></b><b class="haz"></b>');
  document.addEventListener("pointerdown", e => {
    for (let i = 0; i < 14; i++) {
      const c = nuevo("toque"); c.textContent = ["✦", "✧", "♥", "✦"][i % 4];
      c.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--x:${az(-90, 90)}px;--y:${az(-110, 60)}px;font-size:${az(10, 24)}px;color:${["#fff", "#ffd98a", "#ff5c8a", "#c99bff"][i % 4]}`;
      setTimeout(() => c.remove(), 900);
    }
  });
  const carta = window.abrirCarta;
  if (!carta) return;
  window.abrirCarta = function () {
    const lineas = ["Antes de ti, no sabía que el corazón podía sonreír…", "Llegaste despacito, y le pusiste color a todo.", "Guardé cada risa y cada abrazo como mi tesoro más bonito.", "Hoy te los devuelvo, envueltos en todo mi amor."];
    const estrellas = Array.from({ length: 90 }, () => `<i style="left:${az(0, 100)}%;top:${az(0, 100)}%;animation-delay:-${az(0, 4)}s;scale:${az(.4, 1.6)}"></i>`).join("");
    const p = nuevo("prologo", `<div class="cosmos">${estrellas}</div><b class="aurora"></b><p></p><button type="button">Saltar ›</button>`);
    const texto = p.querySelector("p"); let n = 0, listo = false, reloj;
    const fin = () => { if (listo) return; listo = true; clearTimeout(reloj); p.classList.add("sale"); carta(); setTimeout(() => p.remove(), 900); };
    (function sigue() {
      if (n >= lineas.length) return fin();
      texto.classList.remove("ve"); void texto.offsetWidth; texto.textContent = lineas[n++]; texto.classList.add("ve");
      reloj = setTimeout(sigue, 3800);
    })();
    p.querySelector("button").onclick = fin;
  };
})();
