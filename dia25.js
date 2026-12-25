/* DÍA 25 · Navidad: nuestra película (casilla sorpresa, oculta hasta el 25 en Lima) */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el } = U;
  const ABRE = Date.UTC(2026, 11, 25, 5, 0, 0);
  const ESC = [
    [4, "¡Luces, cámara y esa sonrisa tuya! Con ella empieza mi película favorita, mi amor, porque cuando te ríes así todo se me pone de fiesta por dentro."],
    ["25-3", "Mírate brillando más que el sol y que toda la feria junta. ¡Qué bonito es verte feliz! Ojalá me toque provocarte muchísimas risas como esta."],
    [6, "Tú, un postre gigante y yo encantado de la vida. ¡Qué rico es compartir contigo! Aunque lo más dulce de esa mesa, sin ninguna duda, eras tú."],
    ["25-4", "Pizza, carrito y la mejor compañía del mundo. ¿Para qué pedir más? Contigo cualquier sitio se vuelve mi lugar preferido, mi niña hermosa."],
    ["25-2", "¡Foto movida y con dedo invitado! Igual me encanta, porque salió como somos: sin poses, con risas y con esas ganas tan bonitas de estar juntos."],
    [1, "Calladita con tu celular y yo mirándote como tonto, feliz de la vida. Hasta cuando no haces nada, mi amor, consigues enamorarme un poquito más."],
    [3, "Cabecita con cabecita, así quiero ver muchas películas más. La mejor parte nunca estuvo en la pantalla, siempre estuvo sentada a mi ladito."],
    ["25-5", "¡Pulgar arriba para nosotros! Porque nos queremos, nos cuidamos y todavía tenemos un montón de aventuras lindas esperándonos, mi bella niña."],
    ["fryda"],
    [2, "¡Miren qué pareja tan bonita! Mi querida Valery, contigo sonrío con todo, y esa alegría que me das es el regalo más lindo que pude recibir."],
    ["25-1", "Otra juntitos, y que vengan mil más. Quiero celebrar contigo los días grandes y también los chiquitos, abrazándote fuerte en cada uno de ellos."],
    [5, "Y para el final, ese besito que me llena el corazón. ¡Feliz Navidad, mi amor! Te amo muchísimo, hoy y todos los días que sigan viniendo."]
  ];
  function pelicula() {
    const ov = U.abrirCapa("d25", "Nuestra película");
    const son = new Audio("media/musica/musica-dia-25.mp3"); son.loop = true; son.volume = .35;
    const iv = setInterval(() => { son.muted = U.silencio() || !!window.vozFryda; }, 400); U.alCerrar(() => { clearInterval(iv); son.pause(); });
    const cont = el("div", "d25-cont"); ov.appendChild(cont);
    const fondo = el("div", "d25-fondo"); fondo.setAttribute("aria-hidden", "true"); ov.insertBefore(fondo, cont);
    const az = (a, b) => a + Math.random() * (b - a);
    const piezas = (c, n, t) => Array.from({ length: n }, (_, i) => `<i class="${c}" style="left:${az(2, 94)}%;top:${az(5, 85)}%;--r:${-az(0, 9)}s;--d:${az(5, 10)}s;--h:${i * 47 % 360}">${t || ""}</i>`).join("");
    function escena(e) {
      if (fondo.dataset.e === e) return; fondo.dataset.e = e; fondo.className = "d25-fondo " + e;
      fondo.innerHTML = piezas("copo", 24, "❄") + piezas("luz", 14) + (e === "cine" ? piezas("corazon", 10, "💗") : piezas("fuego", e === "fiesta" ? 12 : 6)) + (e === "juego" ? '<span class="a">🎄</span><span class="b">🎁</span>' : "");
    }
    escena("portada");
    let k = -1, giro = 0;
    cont.innerHTML = `<div class="d25-pantalla"><div class="d25-portada"><b>🎄✨</b><h2>¡Feliz Navidad, mi amor!</h2><h3>Mi Navidad eres tú</h3><b>💝</b></div></div><p class="d25-sub" aria-live="polite">¡Despierta, que hoy es Navidad! Preparé una película donde la protagonista eres tú. Gira la manivela con tu dedito y que empiece la función 🎬</p><button type="button" class="d25-rueda" aria-label="Manivela del proyector"><i></i></button>`;
    const pant = cont.querySelector(".d25-pantalla"), sub = cont.querySelector(".d25-sub"), rueda = cont.querySelector(".d25-rueda"), aspa = rueda.querySelector("i");
    function avanza() {
      if (!U.silencio() && son.paused) son.play().catch(() => {});
      if (++k >= ESC.length) return FX.amorD25(ov, cont, final, escena);
      const [n, t] = ESC[k]; U.campanita(k);
      if (n === "fryda") {
        escena("juego"); cont.hidden = true;
        const sala = el("div", "d24-cont d25-sala"); ov.appendChild(sala);
        FX.frydaD24(ov, sala, () => { sala.remove(); cont.hidden = false; escena("cine"); avanza(); }, true);
      } else { escena("cine"); pant.innerHTML = `<img class="e${k % 4}" src="media/fotos/${String(n).includes('-') ? 'dia' + n : 'dia24-' + n}.jpg" alt="Escena ${k + 1}">`; sub.textContent = t; }
    }
    function final() {
      U.arpegio(); escena("fiesta");
      cont.innerHTML = `<h2 class="d25-titulo">¡Feliz Navidad, mi amor!</h2><p class="d25-sub">La siguiente escena todavía no la filmamos, es la que nos falta vivir. ¿Qué quieres que grabemos juntos?</p><textarea rows="5" aria-label="Nuestra próxima escena" placeholder="Escríbelo aquí…"></textarea><button type="button" class="d25-btn">Enviármelo por WhatsApp 💚</button><p class="d25-sub">¡Feliz Navidad, mi amor! Te amo muchísimo. Continuará… ❤️</p><p class="d25-sub">Protagonista: mi querida Valery · Con Fryda 🐾 · Hecho con todo mi corazón</p>`;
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
