/* DÍA 24 · Parte 3: fotos escarchadas y créditos de nuestros días */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el } = U;
  const F = [
    [4, "Si pudiera guardar un instante en una cajita, guardaría tu sonrisa, para abrirla cada vez que te extrañe y volver a sentir esa felicidad tan enorme que solo tú me das."],
    [6, "Me gustan hasta nuestros ratitos más sencillos, un postre, una mesa y tú al frente, porque contigo lo más pequeño se vuelve algo que quiero recordar siempre."],
    [1, "A veces te miro sin que te des cuenta y pienso en la suerte tan bonita que tengo, mi niña, de poder estar justo ahí, a tu ladito."],
    [3, "Tu cabecita cerca de la mía es de mis lugares favoritos en el mundo, y ojalá me dejes quedarme ahí muchísimo tiempo más."],
    [2, "Eres la razón de muchas de mis sonrisas diarias, mi querida Valery, y cuando miro esta foto se me vuelve a escapar una."],
    [5, "Si me preguntan qué quiero para mañana y para todos los días que vengan, es esto: seguir siendo tuyo, cuidarte mucho y que nunca te falte mi cariño."]
  ];
  FX.momentosD24 = function (ov, cont, seguir) {
    let k = 0;
    function foto() {
      cont.innerHTML = `<p class="d24-txt" aria-live="polite">Frota la escarcha con tu dedito ❄️ <small>Recuerdo ${k + 1} de ${F.length}</small></p><figure class="d24-hielo"><img src="media/fotos/dia24-${F[k][0]}.jpg" alt="Nuestro recuerdo ${k + 1}"><canvas width="300" height="400"></canvas></figure><button type="button" class="d20-btn d24-btn">Revelar ✨</button>`;
      const c = cont.querySelector("canvas"), g = c.getContext("2d"), b = cont.querySelector("button"), t = cont.querySelector("p");
      const gr = g.createLinearGradient(0, 0, 300, 400); gr.addColorStop(0, "#eaf6ff"); gr.addColorStop(.5, "#b9d6f2"); gr.addColorStop(1, "#e4d4f7");
      g.fillStyle = gr; g.fillRect(0, 0, 300, 400); g.fillStyle = "#fff"; g.font = "22px serif";
      for (let i = 0; i < 45; i++) g.fillText("❄", Math.random() * 290, Math.random() * 400);
      let trazos = 0, listo = false;
      const revela = () => {
        if (listo) return; listo = true; c.classList.add("fuera"); U.campanita(k + 2);
        t.textContent = F[k][1]; b.textContent = k < F.length - 1 ? "Siguiente recuerdo ▸" : "Ver los créditos 🎞️";
      };
      const frota = e => {
        if (!e.buttons && e.pointerType === "mouse") return;
        const r = c.getBoundingClientRect();
        g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc((e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 400 / r.height, 36, 0, 7); g.fill();
        if (++trazos > 28) revela();
      };
      c.onpointerdown = frota; c.onpointermove = frota;
      b.onclick = () => { if (!listo) revela(); else if (++k < F.length) foto(); else creditos(); };
    }
    function creditos() {
      U.arpegio();
      let n = 0;
      try { const d = JSON.parse(localStorage.getItem("valery-advent-opened-2026")) || []; n = (Array.isArray(d) ? d : Object.keys(d)).length; } catch (e) {}
      const dias = (window.ADVENT_CONTENT || window.CALENDAR_CONTENT || []).slice(0, 23).map((d, i) => `<li><b>Día ${i + 1}</b> ${d.title}</li>`).join("");
      cont.innerHTML = `<div class="d24-rollo"><div><h3>Nuestro diciembre</h3><p>Protagonista: mi querida Valery</p><p>Invitada especial: Fryda 🐾</p><ul>${dias}</ul>${n ? `<p>Ventanitas que abriste: ${n} 💗</p>` : ""}<p>Hecho con todo mi amor, pensando en ti en cada detalle.</p><p>Y esta historia todavía continúa…</p></div></div><button type="button" class="d20-btn d24-btn">Una dedicatoria para ti 💌</button>`;
      cont.querySelector("button").onclick = seguir;
    }
    foto();
  };
})();
