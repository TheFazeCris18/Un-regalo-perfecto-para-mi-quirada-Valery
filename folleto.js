/* Tarjeta: arbolito interactivo y adornos */
window.adornarCarta = function (s) {
  "use strict";
  if (window.fondoCarta) window.fondoCarta(s);
  const hoja = s.querySelector(".hoja"), arbol = s.querySelector(".arbol");
  const az = (a, b) => a + Math.random() * (b - a);
  const piso = [[44, 88, 46], [72, 138, 62], [108, 192, 78], [150, 250, 94]];   /* [arriba, abajo, medio ancho] */
  const capas = piso.map(([y, b, w]) => {
    let nieve = `M${100 - w} ${b}`; for (let k = 0; k < 8; k++) nieve += `q${w / 8} 10 ${w / 4} 0`;
    return `<g><path d="M100 ${y}L${100 - w} ${b}H100Z" fill="url(#v1)"/><path d="M100 ${y}L${100 + w} ${b}H100Z" fill="url(#v2)"/><path d="M100 ${y}L${100 - w * .45} ${b}H100Z" fill="#fff" opacity=".12"/><path d="M100 ${y}L${100 + w * .5} ${b}H100Z" fill="#000" opacity=".22"/><path d="${nieve}" fill="none" stroke="#f4f7ef" stroke-width="4" stroke-linecap="round"/></g>`;
  }).reverse().join("");
  const focos = [[100, 70], [82, 118], [120, 128], [66, 172], [104, 165], [138, 180], [50, 232], [88, 220], [126, 236], [156, 226]]
    .map(([x, y], i) => `<circle class="foco" cx="${x}" cy="${y}" r="5" style="--h:${i * 71};animation-delay:-${i * .23}s"/>`).join("");
  arbol.innerHTML = `<svg viewBox="0 0 200 320" aria-hidden="true"><defs><linearGradient id="v1" x1="0" x2="1"><stop stop-color="#0d4a27"/><stop offset="1" stop-color="#2a9a55"/></linearGradient><linearGradient id="v2" x1="0" x2="1"><stop stop-color="#083a1d"/><stop offset="1" stop-color="#16703b"/></linearGradient></defs>
    <ellipse cx="100" cy="292" rx="70" ry="13" fill="#d9435f55"/><g class="copa"><rect x="88" y="245" width="24" height="46" rx="3" fill="#4a2a18"/>${capas}${focos}<path class="estrella" d="M100 8l10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z" fill="#ffd93d" stroke="#c8920f" stroke-width="2"/></g></svg>
    <div class="regalos"><i>🎁</i><i>🎁</i><i>🎁</i></div><p class="globo" aria-live="polite">Toca el arbolito ✨</p>`;
  arbol.setAttribute("role", "button"); arbol.tabIndex = 0;
  const frases = ["Mi único deseo: que sigas siendo feliz a mi lado 💜", "Guardé para ti un abrazo donde cabe todo mi cariño 🤗", "Ningún regalo se compara con tenerte en mi vida ❤️", "Cada beso que te debo lleva un te amo dentro 😘", "Este árbol brilla mucho, pero tú me iluminas más ✨"];
  const efectos = ["saltar", "girar", "temblar", "brillar", "crecer"];
  let n = 0;
  const lluvia = (simbolos, cuantos) => {
    const r = arbol.getBoundingClientRect();
    for (let i = 0; i < cuantos; i++) {
      const e = document.createElement("i"); e.className = "chispa"; e.textContent = simbolos[i % simbolos.length];
      e.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * .35}px;--x:${az(-170, 170)}px;--y:${az(-200, 120)}px;font-size:${az(14, 30)}px`;
      s.appendChild(e); setTimeout(() => e.remove(), 1500);
    }
  };
  const toque = () => {
    const ef = efectos[n % 5];
    arbol.classList.remove(...efectos); void arbol.offsetWidth; arbol.classList.add(ef);
    arbol.style.setProperty("--tono", n * 70 + "deg");
    arbol.querySelector(".globo").textContent = frases[n % 5];
    lluvia([["❤️", "💜"], ["⭐", "✨"], ["❄️"], ["✨", "🌟", "💫"], ["🌹", "❤️", "🎁"]][n % 5], 22);
    n++;
  };
  arbol.onclick = toque; arbol.onkeydown = e => { if (e.key === "Enter") toque(); };
  hoja.insertAdjacentHTML("beforeend", '<span class="esquina a">❦</span><span class="esquina b">❦</span><span class="esquina c">❦</span><span class="esquina d">❦</span><span class="timbre">CON AMOR<br><b>❤</b><br>2027</span>');
};
