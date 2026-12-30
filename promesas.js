/* Siete personajes propios para las promesas, sorpresas de regalos y árbol. Puedes cambiar las frases. */
(function () {
  const az = (a, b) => a + Math.random() * (b - a);
  /* [nombre, color, adorno, animación, lluvia, frase] */
  const AMIGOS = [["", "#ffd54a", "", "gira", "✨", "Prometo ser tu equipo en lo grande y en lo pequeño, y cuidar esos detalles que hacen que te sientas amada."], ["", "#bfe6ff", "", "flota", "🤍", "Cuando no estemos de acuerdo, te tomaré de la mano y conversaremos: nunca seremos tú contra mí."], ["", "#6fc3ff", "", "mece", "💧", "Cuando el día te pese, apoya tu corazón en el mío. Te escucharé sin prisa, las veces que haga falta."], ["", "#8fe08a", "", "crece", "🌱", "Tus sueños tienen en mí a su primer aplauso. Vuela alto, mi amor, que yo celebro cada paso tuyo."], ["", "#ff8a4c", "", "salta", "🎉", "Guardaré tu risa como mi canción favorita y haré lo posible para que nunca deje de sonar."], ["", "#c9a6ff", "", "columpia", "🌙", "Te elijo con la verdad en la mano, en los días fáciles y en los difíciles, hoy y todas las mañanas."], ["", "#ffb3d1", "", "abraza", "💗", "Mi ternura es para ti: en cada palabra, en cada abrazo y en la forma en que aprendo a amarte."]];
  const ADORNOS = {
    estrella: '<path d="M100 8l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#fff3a8"/>',
    nube: '<g fill="#fff"><circle cx="72" cy="52" r="20"/><circle cx="100" cy="40" r="27"/><circle cx="130" cy="52" r="20"/></g>',
    gota: '<path d="M100 6C130 46 126 68 100 68S70 46 100 6z" fill="#d9f2ff"/>',
    brote: '<path d="M100 66V34" stroke="#2f8a45" stroke-width="7"/><path d="M100 38C66 40 60 14 62 10c26-2 40 10 38 28zM100 36c4-22 20-30 40-26 0 20-18 30-40 26z" fill="#3fbf62"/>',
    llama: '<path d="M100 4c6 26 36 30 30 62H74C62 40 90 36 100 4z" fill="#ffd34d"/>',
    luna: '<path d="M118 10a32 32 0 1 0 22 54 26 26 0 0 1-22-54z" fill="#fff0b8"/>',
    "moño": '<path d="M100 48C60 14 56 74 100 56c44 18 40-42 0-8z" fill="#e0315a"/><circle cx="100" cy="52" r="9" fill="#ff6b8a"/>' };
  const dibujo = (c, a) => `<svg viewBox="0 0 200 220"><g class="brazo izq"><ellipse cx="36" cy="140" rx="14" ry="26" fill="${c}"/></g><g class="brazo der"><ellipse cx="164" cy="140" rx="14" ry="26" fill="${c}"/></g><ellipse cx="76" cy="206" rx="20" ry="11" fill="${c}"/><ellipse cx="124" cy="206" rx="20" ry="11" fill="${c}"/><ellipse cx="100" cy="132" rx="66" ry="72" fill="${c}"/><ellipse cx="80" cy="96" rx="22" ry="14" fill="#fff" opacity=".35"/>${ADORNOS[a]}<g class="ojos" fill="#2a1433"><ellipse cx="76" cy="124" rx="9" ry="12"/><ellipse cx="124" cy="124" rx="9" ry="12"/></g><g fill="#fff"><circle cx="79" cy="119" r="4"/><circle cx="127" cy="119" r="4"/></g><g fill="#ff5c8a" opacity=".45"><circle cx="58" cy="146" r="10"/><circle cx="142" cy="146" r="10"/></g><path class="boca" d="M84 148q16 22 32 0z" fill="#7a1030"/></svg>`;
  const lluvia = (s, x, y, n) => { for (let i = 0; i < n; i++) { const e = document.createElement("i"); e.className = "magia"; e.textContent = s[i % s.length]; e.style.cssText = `left:${x}px;top:${y}px;--x:${az(-200, 200)}px;--y:${az(-260, 160)}px;font-size:${az(16, 34)}px;animation-delay:${az(0, .5)}s`; document.body.appendChild(e); setTimeout(() => e.remove(), 2400); } };

  function escena(clase, html, texto) {
    document.querySelectorAll(".amigo").forEach(v => v.remove());
    const d = document.createElement("div"); d.className = "amigo " + clase;
    d.innerHTML = `<div class="tarjeta">${html}<p></p><button type="button">Guardar en mi corazón 💜</button></div>`; document.body.appendChild(d);
    const p = d.querySelector("p"); let i = 0;
    const iv = setInterval(() => { p.textContent = texto.slice(0, ++i); if (i >= texto.length || !d.isConnected) { clearInterval(iv); d.classList.remove("habla"); } }, 34);
    d.classList.add("habla");
    d.onclick = e => { if (e.target === d || e.target.tagName === "BUTTON") d.remove(); };
  }

  function tarjetaFirmada() {
    const p = document.querySelector(".amigo p");
    if (p) p.insertAdjacentHTML("afterend", '<em class="firma-t">— con todo mi amor, Cristhian</em>');
  }
  const REGALOS = [
    ["faroles", ["🏮", "✨", "💛"], ["Solté un farol por cada deseo, y en todos estabas tú: verte feliz, cuidarte y seguir caminando a tu lado.", "Si mis ganas de quererte fueran luces, esta noche nadie en la ciudad podría dormir de tanto brillo."]],
    ["rosa", ["🌹", "🌸", "❤️"], ["No te regalo una rosa que se apaga, te regalo una que se abre cada vez que pienso en ti.", "Como esta flor, mi amor por ti se abre despacio, sin apuro, para durar."]],
    ["anillo", ["💫", "⭐", "💜"], ["Dentro no hay oro: hay mi promesa de respetarte, cuidarte y elegirte con todo el corazón.", "Si el universo me diera a escoger otra vez, volvería a buscar tu mirada entre todas las estrellas."]]];
  const vueltas = [0, 0, 0];
  function premio(tipo) {
    if (tipo === "faroles") return `<div class="gran faroles">${Array.from({ length: 11 }, (_, i) => `<b style="left:${5 + (i * 37) % 88}%;animation-delay:${i * .22}s;scale:${.6 + (i % 4) * .18}"></b>`).join("")}</div>`;
    if (tipo === "rosa") return `<div class="gran flor">${Array.from({ length: 24 }, (_, i) => `<b style="--a:${i * 47}deg;--s:${1.25 - i * .042};animation-delay:${(23 - i) * .07}s"></b>`).join("")}</div>`;
    return `<div class="gran joya"><s></s><b class="anillo"></b><b class="gema"></b>${Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36}deg;animation-delay:-${i * .3}s">✦</i>`).join("")}</div>`;
  }
  let toques = 0;
  document.addEventListener("click", e => {
    const li = e.target.closest(".hoja li");
    if (li) {
      const n = [...li.parentNode.children].indexOf(li) % 7, [nombre, color, adorno, anim, s, frase] = AMIGOS[n];
      li.classList.add("vista");
      escena("foto-bts " + anim, `<div class="retrato" style="--c:${color}"><img src="bts-${n + 1}.jpg" alt=""></div><h4>Promesa ${n + 1} de 7</h4>`, frase);
      tarjetaFirmada();
      return lluvia([s, "💜", "✨"], innerWidth / 2, innerHeight * .35, 26);
    }
    const g = e.target.closest(".regalos i");
    if (g) {
      e.stopPropagation();
      const n = [...g.parentNode.children].indexOf(g) % 3, [tipo, s, frases] = REGALOS[n];
      escena("regalo r-" + tipo, premio(tipo), frases[vueltas[n]++ % frases.length]);
      tarjetaFirmada();
      return lluvia(s, innerWidth / 2, innerHeight * .4, 34);
    }
    if (e.target.closest(".arbol svg")) {                       /* además de su animación, cada toque trae algo distinto */
      const r = e.target.closest(".arbol").getBoundingClientRect(), tipo = toques++ % 3, x = r.left + r.width / 2, y = r.top + r.height * .4;
      if (tipo === 0) for (let i = 0; i < 18; i++) { const o = document.createElement("i"); o.className = "orbe"; o.style.cssText = `left:${x}px;top:${y}px;--a:${i * 20}deg;animation-delay:${i * .06}s`; document.body.appendChild(o); setTimeout(() => o.remove(), 3200); }
      else lluvia(tipo === 1 ? ["🦋", "🌸"] : ["🎆", "🌠", "💛"], x, y, 24);
    }
  }, true);
})();
