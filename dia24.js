/* DÍA 24 · Parte 1: el regalo grande (lazo, papel, tapa y nuestras fotos) */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el, rnd } = U;
  const FOTOS = [
    [4, "Cuando volteas y me sonríes así, mi niña, de verdad se me olvida todo lo demás. Esa sonrisa tuya es la razón de muchas de las mías, y yo quisiera cuidarla siempre para que nunca se te apague."],
    [6, "Mírate ahí, tan seriecita frente a ese postre enorme. Hasta en las cosas más sencillas me pareces la niña más linda, y yo feliz de estar al otro lado de la mesa, mirándote y queriéndote un poquito más."],
    [1, "Aunque estés distraída en tu celular, yo me puedo quedar mirándote un buen rato sin aburrirme, porque me basta con tenerte cerquita para sentir que todo está bien y que soy muy afortunado."],
    [3, "Contigo a mi lado no importa tanto qué película pongan, mi bella niña, porque mi parte favorita es estar juntitos, sentir tu cabecita cerca de la mía y saber que ese momento es de los dos."],
    [2, "Míranos, mi querida Valery, pegaditos y sonriendo. Esta es la felicidad de la que siempre te hablo, esa que vuelve cada vez que pienso en ti, incluso cuando no te tengo conmigo y te extraño muchísimo."],
    [5, "Y ese besito tuyo… no sabes todo lo que me haces sentir, mi niña hermosa. Lo guardo en mi corazón, y quiero que sepas que te voy a seguir queriendo como hasta ahora, y mucho más todavía."]
  ];
  const PASOS = ["Desliza el dedo sobre el lazo para desatarlo 🎀", "Ahora desliza para romper el papel ✨", "Toca la caja para abrirla 🎁"];
  const src = n => `media/fotos/dia24-${n}.jpg`;
  FX.regaloD24 = function () {
    const ov = U.abrirCapa("d24", "El regalo grande");
    const son = new Audio("media/musica/musica-dia-24.mp3"); son.loop = true; son.volume = .35;
    const toca = () => { if (!U.silencio() && son.paused) son.play().catch(() => {}); }; toca();
    const iv = setInterval(() => { son.muted = U.silencio() || !!window.vozFryda; }, 400); U.alCerrar(() => { clearInterval(iv); son.pause(); });
    const cont = el("div", "d24-cont"); ov.appendChild(cont); FX.fondoD24(ov, cont);
    function lluvia(cant) { for (let i = 0; i < cant; i++) { const c = el("i", "d24-cae", i % 3 ? "❄" : "💗"); c.style.cssText = `left:${rnd(0, 96)}%;animation-delay:${rnd(0, 1.5)}s`; ov.appendChild(c); setTimeout(() => c.remove(), 6000); } }
    function regalo() {
      let paso = 0, x = null, y = 0;
      cont.innerHTML = `<p class="d24-txt" aria-live="polite">Feliz Nochebuena, mi niña. Envolví este regalo con todo mi cariño.<br><small>${PASOS[0]}</small></p><button type="button" class="d24-caja" aria-label="Regalo"><i class="tapa"></i><i class="cuerpo"></i><i class="cinta"></i><i class="lazo">🎀</i></button>`;
      const caja = cont.querySelector(".d24-caja"), pista = cont.querySelector("small");
      const avanza = () => {
        toca(); paso++; U.campanita(paso * 2);
        if (paso < 3) { caja.classList.add("p" + paso); pista.textContent = PASOS[paso]; return; }
        caja.classList.add("p3"); caja.disabled = true; U.arpegio(); lluvia(24); U.esperar(ov, () => foto(0), 900);
      };
      let gesto = false;
      caja.onpointerdown = e => { x = e.clientX; y = e.clientY; gesto = false; caja.setPointerCapture(e.pointerId); };
      caja.onpointerup = e => { if (x !== null && paso < 2 && Math.hypot(e.clientX - x, e.clientY - y) > 40) { gesto = true; avanza(); } x = null; };
      /* un toque simple también sirve, para que nunca se quede trabada */
      caja.onclick = () => { if (gesto) gesto = false; else avanza(); };
    }
    function foto(k) {
      const [n, texto] = FOTOS[k]; U.campanita(k);
      cont.innerHTML = `<figure class="d24-polaroid"><img src="${src(n)}" alt="Nuestra foto ${k + 1}"><figcaption>${texto}</figcaption></figure><button type="button" class="d20-btn d24-btn">${k < FOTOS.length - 1 ? "Otra foto nuestra ▸" : "Juntarlas todas 💗"}</button>`;
      cont.querySelector("img").onerror = e => e.target.remove();
      cont.querySelector("button").onclick = () => k < FOTOS.length - 1 ? foto(k + 1) : mosaico();
    }
    function mosaico() {
      U.arpegio(); lluvia(30);
      cont.innerHTML = `<div class="d24-mosaico">${FOTOS.map(([n], i) => `<img src="${src(n)}" alt="" style="animation-delay:${i * .25}s">`).join("")}</div><p class="d24-txt">Cada ventanita que abriste fue mi manera de decirte que te quiero muchísimo, y que quiero seguir a tu lado hoy y siempre. Feliz Nochebuena, mi bella niña.</p><button type="button" class="d20-btn d24-btn">Alguien te espera 🐾</button>`;
      cont.querySelector("button").onclick = () => FX.frydaD24(ov, cont, () => FX.momentosD24(ov, cont, carta));
    }
    function carta() {
      U.arpegio(); lluvia(30);
      cont.innerHTML = `<div class="d24-carta"><p>Quiero dedicarte esta canción porque me recuerda a algo que deseo mucho: que lo bonito que estamos construyendo nunca pierda su magia.</p><p>Quiero seguir compartiendo contigo momentos especiales, pero también los días más sencillos, las risas inesperadas y todas esas pequeñas cosas que hacen que estar a tu lado sea tan bonito.</p><p>No quiero que lo nuestro sea algo que solamente brille en determinadas temporadas. Quiero seguir eligiéndote, cuidando lo que tenemos y encontrando nuevas razones para enamorarme de ti.</p><p>Si pudiera pedir algo esta Nochebuena, sería que la vida nos permita compartir muchísimos momentos más y que nunca nos falten motivos para hacernos felices.</p><p>Te quiero muchísimo. Feliz Nochebuena 💗</p></div><button type="button" class="d20-btn d24-btn">Mis deseos para ti 🫧</button>`;
      cont.querySelector("button").onclick = () => FX.finalD24(ov, cont, regalo);
    }
    regalo();
  };
})();
