/* DÍA 25 · Navidad: nuestra película (casilla sorpresa, oculta hasta el 25 en Lima) */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el } = U;
  const ABRE = Date.UTC(2026, 11, 25, 5, 0, 0);
  const ESC = [
    [4, "Toda película bonita empieza con una sonrisa, y la mía empieza con la tuya, esa que me cambia el día entero sin que tengas que hacer nada más."],
    ["25-3", "Mírate riéndote así bajo el sol, mi bella niña, con toda la feria detrás. Ese día podía haber mil luces y juegos, pero yo no podía dejar de mirarte a ti."],
    [6, "Aquí salimos en las cosas sencillas, mi niña, que para mí son las más grandes, porque contigo hasta un ratito cualquiera se vuelve un recuerdo que quiero cuidar."],
    ["25-4", "Un poco de pizza, el carrito y tú mirándome de ladito. No necesito un lugar elegante para sentirme feliz, me basta con compartir mi ratito contigo."],
    ["25-2", "Esta salió movidita y con mi dedo colado, pero la quiero igual, porque ahí estás tú, haciéndome tu señal y sonriendo bonito."],
    [1, "Hay escenas en las que no te das cuenta de que te estoy mirando, y en todas ellas yo estoy pensando lo afortunado que soy."],
    [3, "Si pudiera poner pausa en algún momento, sería en uno así, contigo cerquita, sin apuro y sin querer estar en ningún otro lugar."],
    ["25-5", "Ese pulgarcito arriba me saca una sonrisa siempre. Ojalá yo sepa hacerte sentir así de bien muchas veces más, mi niña."],
    ["fryda"],
    [2, "Mi querida Valery, gracias por estar, por sonreírme y por dejarme quererte de la manera más sincera que sé."],
    ["25-1", "Juntos otra vez, cabecita con cabecita. Quiero seguir acumulando fotos así contigo, muchísimas, hasta que no nos alcance la memoria del celular."],
    [5, "Y si esta película tuviera que tener un título, sería tu nombre, porque mi Navidad más bonita eres tú."]
  ];
  function pelicula() {
    const ov = U.abrirCapa("d25", "Nuestra película");
    const son = new Audio("media/musica/musica-dia-25.mp3"); son.loop = true; son.volume = .35;
    const iv = setInterval(() => { son.muted = U.silencio(); }, 400); U.alCerrar(() => { clearInterval(iv); son.pause(); });
    const cont = el("div", "d25-cont"); ov.appendChild(cont);
    let k = -1, giro = 0;
    cont.innerHTML = `<div class="d25-pantalla"><h3>Mi Navidad eres tú</h3></div><p class="d25-sub" aria-live="polite">Feliz Navidad, mi bella niña. Gira la manivela con tu dedito para que empiece nuestra película.</p><button type="button" class="d25-rueda" aria-label="Manivela del proyector"><i></i></button>`;
    const pant = cont.querySelector(".d25-pantalla"), sub = cont.querySelector(".d25-sub"), rueda = cont.querySelector(".d25-rueda"), aspa = rueda.querySelector("i");
    function avanza() {
      if (!U.silencio() && son.paused) son.play().catch(() => {});
      if (++k >= ESC.length) return final();
      const [n, t] = ESC[k]; U.campanita(k);
      if (n === "fryda") {
        pant.innerHTML = `<h3>Intermedio</h3><button type="button" class="d25-fryda" aria-label="Fryda">🐕</button>`;
        sub.textContent = "Alguien se metió en la película… tócala antes de que se vaya 🐾";
        pant.querySelector("button").onclick = () => { sub.textContent = "¡Fryda quería salir en nuestra película! Gira la manivela para seguir."; U.arpegio(); };
      } else { pant.innerHTML = `<img src="media/fotos/${String(n).includes('-') ? 'dia' + n : 'dia24-' + n}.jpg" alt="Escena ${k + 1}">`; sub.textContent = t; }
    }
    function final() {
      U.arpegio();
      cont.innerHTML = `<p class="d25-sub">La siguiente escena todavía no la filmamos, es la que nos falta vivir. ¿Qué quieres que grabemos juntos?</p><textarea rows="5" aria-label="Nuestra próxima escena" placeholder="Escríbelo aquí…"></textarea><button type="button" class="d25-btn">Enviármelo por WhatsApp 💚</button><p class="d25-sub">Te quiero muchísimo. Continuará… ❤️</p>`;
      const a = cont.querySelector("textarea");
      try { a.value = localStorage.getItem("valery-d25-escena") || ""; } catch (e) {}
      a.oninput = () => { try { localStorage.setItem("valery-d25-escena", a.value); } catch (e) {} };
      cont.querySelector("button").onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(a.value.trim() || "Ya vi nuestra película 💗"), "_blank", "noopener");
    }
    /* cada vuelta casi completa pasa una escena; un toque también avanza */
    let ang = null, giro0 = 0;
    const de = e => { const r = rueda.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    rueda.onpointerdown = e => { ang = de(e); giro0 = 0; rueda.setPointerCapture(e.pointerId); };
    rueda.onpointermove = e => { if (ang === null) return; const a = de(e), d = ((a - ang + 540) % 360) - 180; ang = a; giro += d; giro0 += Math.abs(d); aspa.style.rotate = giro + "deg"; if (giro0 > 300) { giro0 = 0; ang = null; avanza(); } };
    rueda.onpointerup = () => { if (ang !== null && giro0 < 15) { giro += 120; aspa.style.rotate = giro + "deg"; avanza(); } ang = null; };
    rueda.onclick = e => { if (e.detail === 0) avanza(); };
  }
  /* casilla 25 dentro del calendario: visible siempre, se abre el 25 a las 00:00 de Lima */
  function casilla() {
    const marco = document.querySelector(".poster-wrap"); if (!marco) return;
    const b = el("button", "d25-casilla"); b.type = "button"; marco.appendChild(b);
    const libre = () => Date.now() >= ABRE || /[?&]preview=1/.test(location.search);
    const pinta = () => { const l = libre(); b.textContent = l ? "25 🎄" : "25 🔒"; b.classList.toggle("lista", l); b.setAttribute("aria-label", l ? "Abrir la sorpresa del día 25" : "Día 25, se abre el 25 de diciembre"); };
    b.onclick = () => { if (libre()) return pelicula(); const t = document.getElementById("toast"); if (t) { t.textContent = "Esta ventanita se abre el 25 a las 00:00 🎄"; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2800); } };
    pinta(); setInterval(pinta, 1000);
  }
  casilla();
})();
