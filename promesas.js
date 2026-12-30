/* Siete personajes propios para las promesas, sorpresas de regalos y árbol. Puedes cambiar las frases. */
(function () {
  const az = (a, b) => a + Math.random() * (b - a);
  /* [nombre, color, adorno, animación, lluvia, frase] */
  const AMIGOS = [
    ["Lumi, la estrellita", "#ffd54a", "estrella", "gira", "✨", "¡Tilín, tilín! Ser tu equipo es mi brillo favorito. Yo cuido los detalles y tú me cuidas la sonrisa."],
    ["Nubi, la nubecita", "#bfe6ff", "nube", "flota", "☁️", "Despacito y conversando… así se va toda tormenta. Siempre habrá un ratito para escucharnos, mi cielo."],
    ["Gotita", "#6fc3ff", "gota", "mece", "💧", "Si el día pesa, déjalo caer en mí. No hace falta que seas fuerte todo el tiempo: aquí estoy."],
    ["Brotecito", "#8fe08a", "brote", "crece", "🌱", "¡Mira cómo crecen tus sueños! Yo los riego con aplausos, hoy, mañana y cuando den flores."],
    ["Chispi", "#ff8a4c", "llama", "salta", "🎉", "¡Ja, ja! ¡Prohibido apagar las risas! Haré mil tonterías con tal de ver esa carita feliz."],
    ["Lunita", "#c9a6ff", "luna", "columpia", "🌙", "Shhh… te digo un secreto: te elijo de verdad, cada noche y cada mañana, sin dudarlo."],
    ["Algodoncito", "#ffb3d1", "moño", "abraza", "💗", "Ven, un abrazo suavecito. Tratarte bonito no es un detalle: es mi manera de amarte."]];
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

  const REGALOS = [
    ["🎈", ["🎈", "🎈", "💜"], "Un globo por cada vez que me haces volar. Son tantos que ya toco el cielo contigo."],
    ["🌹", ["🌹", "🌸", "🌷"], "Una rosa que no se marchita, como las ganas que tengo de cuidarte."],
    ["💍", ["💫", "✨", "⭐"], "Aquí guardo una promesa: quererte con paciencia, respeto y todo mi corazón."]];
  let toques = 0;
  document.addEventListener("click", e => {
    const li = e.target.closest(".hoja li");
    if (li) {
      const n = [...li.parentNode.children].indexOf(li) % 7, [nombre, color, adorno, anim, s, frase] = AMIGOS[n];
      li.classList.add("vista");
      escena(anim, `<div class="bicho" style="--c:${color}">${dibujo(color, adorno)}</div><h4>${nombre}</h4>`, frase);
      return lluvia([s, "💜", "✨"], innerWidth / 2, innerHeight * .35, 26);
    }
    const g = e.target.closest(".regalos i");
    if (g) {
      e.stopPropagation();
      const [obj, s, frase] = REGALOS[[...g.parentNode.children].indexOf(g) % 3];
      escena("regalo", `<div class="caja"><b class="premio">${obj}</b><b class="tapa-r"></b><b class="base"></b></div>`, frase);
      return lluvia(s, innerWidth / 2, innerHeight * .4, 34);
    }
    if (e.target.closest(".arbol svg")) {                       /* además de su animación, cada toque trae algo distinto */
      const r = e.target.closest(".arbol").getBoundingClientRect(), tipo = toques++ % 3, x = r.left + r.width / 2, y = r.top + r.height * .4;
      if (tipo === 0) for (let i = 0; i < 18; i++) { const o = document.createElement("i"); o.className = "orbe"; o.style.cssText = `left:${x}px;top:${y}px;--a:${i * 20}deg;animation-delay:${i * .06}s`; document.body.appendChild(o); setTimeout(() => o.remove(), 3200); }
      else lluvia(tipo === 1 ? ["🦋", "🌸"] : ["🎆", "🌠", "💛"], x, y, 24);
    }
  }, true);
})();
