/* DÍA 25 · Parte 3: corazón de estrellas y carta sellada */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6;
  const RAZONES = [
    "Amo la paz que siento cuando sé que estás bien, porque tu tranquilidad se volvió parte de la mía.",
    "Amo tu forma de mirar, mi Valery, porque en tus ojitos encuentro un lugar donde siempre quiero volver.",
    "Amo escucharte, aunque me cuentes la cosita más pequeña, porque todo lo que viene de ti me importa.",
    "Amo que seas tal como eres, con tus risas, tus silencios y tus ocurrencias; no te cambiaría nada.",
    "Amo tomar tu mano y sentir que no necesito decir nada para que sepas que estoy contigo.",
    "Amo las ganas que me das de ser mejor, para darte el cariño bonito que tú te mereces.",
    "Amo imaginar lo que viene, porque en todos mis planes hay un espacio enorme con tu nombre.",
    "Y te amo a ti, entera, más de lo que me alcanzan las palabras. Eres mi regalo más grande."
  ];
  const P = [[50, 32], [68, 12], [90, 22], [82, 55], [50, 90], [18, 55], [10, 22], [32, 12]];
  FX.amorD25 = function (ov, cont, seguir, escena) {
    escena("fiesta");
    let n = 0;
    cont.innerHTML = `<p class="d25-sub d25-razon" aria-live="polite">Mi amor, encendí ocho estrellas en el cielo. Tócalas una por una y descubre lo que guarda cada una ✨</p><div class="d25-cielo"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M${P.map(p => p.join(" ")).join("L")}Z"/></svg></div><button type="button" class="d25-btn" hidden>Abrir mi carta 💌</button>`;
    const t = cont.querySelector(".d25-razon"), cielo = cont.querySelector(".d25-cielo"), b = cont.querySelector(".d25-btn");
    P.forEach(([x, y], i) => {
      const s = document.createElement("button"); s.type = "button"; s.className = "d25-estrella"; s.textContent = "★"; s.style.cssText = `left:${x}%;top:${y}%`; s.setAttribute("aria-label", "Estrella " + (i + 1)); cielo.appendChild(s);
      s.onclick = () => {
        if (s.classList.contains("on")) { t.textContent = s.dataset.t; return; }
        s.dataset.t = RAZONES[n++]; s.classList.add("on"); t.textContent = s.dataset.t; U.campanita(n);
        if (n === RAZONES.length) { cielo.classList.add("lleno"); b.hidden = false; U.arpegio(); }
      };
    });
    b.onclick = carta;
    function carta() {
      cont.innerHTML = `<button type="button" class="d25-sobre" aria-label="Abrir la carta">💌<small>Toca el sello, mi vida</small></button>`;
      cont.querySelector("button").onclick = () => {
        U.arpegio();
        cont.innerHTML = `<div class="d25-hoja"><p><b>Mi querida Valery:</b></p><p>Esta mañana de Navidad quiero que despiertes sabiendo algo: mi amor por ti no cabe en un calendario. Lo intenté repartir en ventanitas, y todavía me sobra muchísimo.</p><p>Quiero celebrarte cuando estés feliz y abrazarte cuando no lo estés. Quiero aprender de ti, cuidar lo nuestro con paciencia y seguir escogiéndote en los días bonitos y en los difíciles.</p><p>Gracias por existir tan cerca de mi corazón. Feliz Navidad, mi amor. Aquí estoy, y aquí quiero quedarme.</p></div><button type="button" class="d25-btn">La escena que falta 🎬</button>`;
        cont.querySelector(".d25-btn").onclick = () => FX.valesD25(ov, cont, seguir, escena);
      };
    }
  };
})();
