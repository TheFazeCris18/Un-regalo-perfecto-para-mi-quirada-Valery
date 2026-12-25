/* DÍA 25 · Parte 3: corazón de estrellas y carta sellada */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6;
  const RAZONES = [
    "Amo cómo tu risa me desarma: llego cansado, preocupado, lo que sea, y basta escucharla para volver a estar bien.",
    "Amo tus ojitos cuando me miran sin decir nada, porque ahí entiendo todo lo que las palabras no alcanzan.",
    "Amo que me cuentes tu día, desde lo más grande hasta lo más chiquito, como si yo fuera tu lugar seguro.",
    "Amo tus besitos, los que avisan y los que llegan de sorpresa, porque cada uno me recuerda la suerte que tengo.",
    "Amo tu esfuerzo y tu valentía, incluso cuando dudas de ti, porque yo nunca he dudado de todo lo que puedes.",
    "Amo tus manos junto a las mías, porque desde ahí cualquier problema se ve mucho más pequeño.",
    "Amo la forma en que te detienes a mirar lo bonito, y me enseñas a verlo yo también.",
    "Y te amo por ser tú, sin condiciones ni adornos. Eres el amor de mi vida, y te elegiría mil veces más."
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
        cont.innerHTML = `<div class="d25-hoja"><p>Hola, mi niña, feliz Navidad, quería que hoy leyeras esto despacito y sin apuro, como cuando estamos juntos y el tiempo se nos pasa sin darnos cuenta,</p><p>quiero darte las gracias por estar conmigo, por tus sonrisas, por tu cariño y por esa manera tan tuya de hacerme sentir tranquilo, porque a veces basta con pensar en ti para que se me acomode el día entero y me vuelva esa felicidad tan enorme que solo tú me das,</p><p>y quiero que sepas que así como tú me haces bien, yo también quiero ser ese lugar bonito para ti, así que si hoy estás cansada puedes descansar en mí, si algo te preocupa me lo puedes contar a tu ritmo, que yo te escucho, y si estás feliz cuéntamelo todo con lujo de detalles, porque me encanta alegrarme contigo y verte brillar,</p><p>no te prometo que todos los días vayan a ser perfectos, pero sí te prometo que voy a cuidar lo que tenemos, con paciencia y con mucho amor, y que quiero seguir aprendiendo a quererte como tú te mereces, en los días grandes y también en los más sencillos,</p><p>eres la razón de muchas de mis sonrisas, mi querida Valery, y cuando no estoy a tu lado pienso en ti y ya quiero volver a verte, abrazarte fuerte y quedarme así un buen ratito,</p><p>así que quédate con esto en tu corazón, que te quiero muchísimo, que te voy a seguir queriendo como lo he estado haciendo hasta ahora y todavía mucho más, feliz Navidad, mi amor, mi bella niña, no sabes cuánto te quiero 💗</p></div><button type="button" class="d25-btn">La escena que falta 🎬</button>`;
        cont.querySelector(".d25-btn").onclick = () => FX.valesD25(ov, cont, seguir, escena);
      };
    }
  };
})();
