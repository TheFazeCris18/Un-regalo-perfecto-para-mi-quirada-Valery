/* DÍA 25 · Parte 4: vales de Navidad */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6;
  const V = [
    ["🤗", "Un abrazo larguísimo", "De esos en los que se te olvida el apuro y yo no te suelto hasta que me digas que ya recargaste tu corazoncito."],
    ["🍦", "Un antojo cumplido", "Eliges tú, sin pensarlo mucho, y yo encantado de acompañarte solo por ver esa carita de felicidad."],
    ["👂", "Una escucha sin reloj", "Cuando algo te pese, me lo cuentas a tu ritmo. Me quedo contigo, sin juzgarte y sin apurarte."],
    ["🎬", "Una tarde de película", "Tú escoges la historia y yo pongo el hombro, para que te acomodes todo lo que quieras."],
    ["🚶‍♀️", "Un paseo sin rumbo", "Caminamos de la mano, conversando de todo y de nada, porque lo bonito es ir contigo."],
    ["😂", "Una risa de emergencia", "En un día gris haré mis mejores tonterías hasta que se te escape esa risa que tanto amo."],
    ["📸", "Una foto nueva juntos", "Para que nuestra historia siga creciendo, aunque salgamos despeinados y muertos de risa."],
    ["💞", "Mi cariño sin vencimiento", "Este no se gasta ni caduca, mi querida Valery. Úsalo todos los días, las veces que quieras."]
  ];
  FX.valesD25 = function (ov, cont, seguir, escena) {
    escena("portada");
    let n = 0;
    cont.innerHTML = `<p class="d25-sub d25-razon" aria-live="polite">Te regalo ocho vales, mi niña. Toca cada uno para ver lo que te prometo 🎁</p><div class="d25-vales">${V.map((v, i) => `<button type="button" style="--i:${i}" aria-label="Vale ${i + 1}">🎁</button>`).join("")}</div><button type="button" class="d25-btn" hidden>Guardar mis vales 💝</button>`;
    const t = cont.querySelector(".d25-razon"), b = cont.querySelector(".d25-btn");
    cont.querySelectorAll(".d25-vales button").forEach((c, i) => {
      c.onclick = () => {
        const [icono, titulo, texto] = V[i];
        t.textContent = texto;
        if (c.classList.contains("on")) return;
        c.classList.add("on"); c.innerHTML = `<b>${icono}</b>${titulo}`; c.setAttribute("aria-label", titulo); U.campanita(++n);
        if (n === V.length) { b.hidden = false; U.arpegio(); }
      };
    });
    b.onclick = seguir;
  };
})();
