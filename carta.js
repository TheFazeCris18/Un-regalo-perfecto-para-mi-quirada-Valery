/* LA CARTA y las canciones. Puedes cambiar el texto entre las comillas. */
(function () {
  "use strict";
  const PARA = "Para VALERY,";
  const IZQUIERDA = [
    "¡Feliz Año Nuevo, mi amor! 💜",
    "Gracias por hacer mis días más bonitos. Leí tu carta y quise responderte con algo hecho por mí, para que sepas lo especial e importante que eres.",
    "No sé todo lo que traerá este año, pero sí sé con quién quiero caminarlo. Contigo aprendí que querer bonito es posible.",
    "Me gusta tu risa, tu forma de mirar y hasta esos silencios en los que solo estamos juntos.", "Eres mi parte favorita del día, mi niña bonita.", "Te amo, y quiero demostrártelo cada día."
  ];
  const TITULO = "Siete promesas moradas, como los siete que tanto te gustan:";
  const PROMESAS = ["Ser un equipo y cuidar los detalles", "Resolver todo conversando, juntos", "Escucharte cuando el día pese", "Celebrar tus sueños como si fueran míos", "No perder nuestras risas", "Elegirte con honestidad cada día", "Tratarte siempre con ternura"];
  const FIRMA = "Con todo mi corazón, Cristhian 💜";

  const nueva = n => { const a = new Audio(`media/musica/${n}.mp3`); a.loop = true; return a; };
  const intro = nueva("musica-intro"), cancion = nueva("musica-carta");
  const toca = a => a.play().catch(() => {});
  let abierta = false, sigue = true;
  /* canción de la portada: empieza al primer toque y se apaga al comenzar la cinemática */
  document.addEventListener("click", e => {
    const b = e.target.closest(".d31-ini button");
    if (b) { if (b.classList.contains("lista")) toca(intro); else { sigue = false; intro.pause(); } }
    else if (sigue && !abierta && !e.target.closest(".sobre")) toca(intro);
  }, true);

  const aviso = document.createElement("button"); aviso.type = "button"; aviso.textContent = "🔊 Toca para escuchar";
  aviso.style.cssText = "position:fixed;top:12px;right:12px;z-index:130;border:1px solid #fff8;border-radius:99px;padding:9px 14px;background:#2a0b52dd;color:#fff;font:600 14px sans-serif;cursor:pointer";
  document.body.appendChild(aviso);
  intro.onplaying = cancion.onplaying = () => { aviso.hidden = true; };
  intro.onerror = () => { aviso.hidden = false; aviso.textContent = "No se encontró musica-intro.mp3"; };

  window.abrirCarta = function () {
    abierta = true; intro.pause();
    const s = document.createElement("div"); s.className = "sobre";
    s.innerHTML = `<div class="lluvia">${Array.from({ length: 26 }, (_, k) => `<i style="left:${k * 3.9}%;animation-delay:-${(k * 1.7) % 9}s">${["💜", "✨", "❤️", "🌸", "❤️"][k % 5]}</i>`).join("")}</div>
      <button type="button" class="tapa"><b class="solapa"></b><u class="papel">Para ti 💌</u><b class="frente"></b><span class="sello">💜</span><small>Toca el sello, mi amor</small></button>
      <div class="hoja" hidden><section><span class="cinta"></span><figure class="foto"><img src="media/fotos/d23-23.jpg" alt=""><figcaption>nosotros ❤️</figcaption></figure><h2>${PARA}</h2>${IZQUIERDA.map((t, k) => `<p style="animation-delay:${1 + k * 1.4}s">${t}</p>`).join("")}</section>
      <div class="arbol"></div>
      <section><p>${TITULO}</p><ul>${PROMESAS.map((t, k) => `<li style="animation-delay:${6 + k * .5}s">${t}</li>`).join("")}</ul><div class="vale"><b>Vale por:</b> mil abrazos 🤗 · besos sin límite 😘 · una cita cuando tú quieras 🌹</div><p class="dulce">Si algún día dudas de cuánto te quiero, vuelve a abrir esta carta: aquí mi respuesta siempre será "muchísimo".</p><p class="firma">${FIRMA}</p><p class="pd">P. D.: todavía me pongo nervioso cuando me sonríes ❤️</p><div class="latidos">❤️ 🌷 ❤️ 🧸 ❤️ 🌷 ❤️</div><button type="button" class="seguir">Continuar 💜</button></section></div>`;
    document.body.appendChild(s);
    if (window.adornarCarta) window.adornarCarta(s);
    const tapa = s.querySelector(".tapa"), hoja = s.querySelector(".hoja");
    tapa.onclick = () => { if (tapa.classList.contains("abierto")) return; tapa.classList.add("abierto"); toca(cancion); setTimeout(() => { tapa.hidden = true; hoja.hidden = false; s.scrollTop = 0; }, 1700); };
    s.querySelector(".seguir").onclick = () => {
      s.remove();
      const fin = () => { cancion.pause(); abierta = false; toca(intro); };
      if (window.abrirRamo) window.abrirRamo(fin); else fin();
    };
  };
})();
