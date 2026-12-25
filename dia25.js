/* DÍA 25 · Navidad: nuestra película (casilla sorpresa, oculta hasta el 25 en Lima) */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el } = U;
  const ABRE = Date.UTC(2026, 11, 25, 5, 0, 0);
  const ESC = [
    ["dia24-4", "Se abre el telón y apareces tú, volteando con esa sonrisa. Desde esa escena ya sabía que no querría mirar ninguna otra película."],
    ["d25x-14", "Señal de paz, lentes rosaditos y yo asomando a tu lado. Quién diría que en un pedacito de pasto cabía tanta felicidad."],
    ["d25x-18", "Caminabas delante con tu mochila y tu ganchito, sin posar. Así de sencilla me encantas: de espaldas también reconocería al amor de mi vida."],
    ["d25x-17", "Entre palmeras y amigos, tú sonreías mirando a lo lejos. Había mucha gente alrededor, pero mis ojos ya habían elegido dónde quedarse."],
    ["d25x-11", "Tú distraída en el pasto y yo sonriendo como bobo. Estar cerquita, sin hacer nada especial, es uno de mis planes preferidos."],
    ["d25x-9", "Mirando el mar con la carita en tu mano. Daría lo que fuera por saber qué pensabas, y ojalá en alguna de esas olas estuviera yo."],
    ["d25x-10", "Flores encendidas y tú cuidándolas con la mirada. Tienes una ternura que hace que todo lo que tocas parezca más bonito."],
    ["d25x-15", "Me acercas los dos vasos y sonríes. Lo mío, lo tuyo… me gusta cómo poquito a poco todo se va volviendo nuestro."],
    ["d25x-16", "Bajando la escalera, con la Navidad colgada en los techos. Yo no miraba las vitrinas: la única joya que me importaba iba delante de mí."],
    ["d25x-20", "Te veo adelantarte de rojo y sonrío. Camina tranquila, mi amor, que yo siempre voy a querer llegar a donde tú vayas."],
    ["dia25-2", "Foto movida y con dedo invitado, y aun así la adoro. Lo nuestro no necesita salir perfecto para ser perfecto para mí."],
    ["d25x-7", "Estiro el brazo para que entremos los dos. Si pudiera, lo estiraría hasta atrapar también cada tarde que nos falta."],
    ["dia24-6", "Tres cerezas sobre un postre gigante y tú pensando por dónde empezar. Yo, en cambio, lo tenía claro: mi parte dulce eres tú."],
    ["dia24-1", "Tu carita iluminada por el celular antes de la función. Se apagaron las luces y tú seguiste siendo lo más brillante de la sala."],
    ["dia24-3", "Cabecita con cabecita, y todo en su sitio. Hay abrazos que no usan los brazos y este es uno de mis favoritos."],
    ["d25x-5", "Me recosté en ti durante el camino. Ni siquiera saliste completa en la foto, pero la paz que me diste sí quedó entera."],
    ["d25x-19", "De noche, la radio prendida y los dos en el espejito. Algunas canciones se olvidan; ir a tu lado, jamás."],
    ["d25x-6", "Casi a oscuras y sonriendo igual. No me hace falta luz para saber que a tu lado estoy donde quiero estar."],
    ["d25x-8", "Mi cara quedó firmada con tus labios y tu risa lo dice todo. Fírmame cuantas veces quieras, que soy tuyo."],
    ["d25x-13", "Con el sol en la cara, esperando para entrar. Contigo hasta hacer la fila tiene algo de aventura."],
    ["dia25-3", "La feria tenía luces, juegos y colores, y ninguno le ganó a tu sonrisa. Quiero verte así de feliz muchísimas veces más."],
    ["dia25-4", "Pizza en el carrito y la rueda de la fortuna de fondo. Mi fortuna ya me había tocado: estaba sentada comiendo conmigo."],
    ["dia25-5", "Pulgar arriba bajo la carpa. Yo también doy mi voto: repetir contigo esta tarde, y todas las que la vida nos preste."],
    ["fryda"],
    ["dia24-2", "¡Qué pareja tan bonita salió aquí! Tus ojos, tu risa y mi cabeza en tu hombro: este es mi retrato de la felicidad."],
    ["dia25-1", "Tu mirada serena pegadita a la mía. Quiero envejecer encontrando esos ojos y sintiendo lo mismo que hoy."],
    ["dia24-5", "Y la última escena es un besito. Feliz Navidad, amor de mi vida. Te amo muchísimo, hoy y en cada película que nos quede por filmar."]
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
      } else { escena("cine"); pant.innerHTML = `<img class="e${k % 4}" src="media/fotos/${n}.jpg" alt="Escena ${k + 1}">`; sub.textContent = t; const sig = ESC[k + 1]; if (sig && sig[1]) new Image().src = `media/fotos/${sig[0]}.jpg`; }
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
