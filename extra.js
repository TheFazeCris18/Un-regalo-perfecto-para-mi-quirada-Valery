/* Pétalos con frases, entrada a los recuerdos y fuegos del final */
(function () {
  const az = (a, b) => a + Math.random() * (b - a);
  const FRASES = ["Eres la flor que mi corazón escogió", "Cada día contigo es mi primavera", "Te quiero con raíces, no de paso", "Tu sonrisa hace florecer mis días", "Cuidarte es mi forma de amarte", "Contigo quiero todas las estaciones", "Eres mi casualidad más bonita", "Mi cariño por ti no se marchita", "Gracias por dejarme quererte", "Tu felicidad también es la mía", "Te elijo hoy, y mañana otra vez", "Te amo más de lo que sé decir"];
  const ANIM = ["p-gira", "p-sube", "p-late", "p-vuela", "p-cae", "p-espiral"];
  let n = 0, inicio = null;
  document.addEventListener("pointerdown", e => { inicio = [e.clientX, e.clientY]; }, true);
  document.addEventListener("click", e => {
    if (!e.target.closest(".ramo canvas") || (inicio && Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) > 12)) return;   /* deslizar gira; tocar suelta un pétalo */
    document.querySelectorAll(".petalo").forEach(p => p.remove());
    const p = document.createElement("div"); p.className = "petalo " + ANIM[n % ANIM.length];
    p.style.setProperty("--x", e.clientX - innerWidth / 2 + "px"); p.style.setProperty("--y", e.clientY - innerHeight * .4 + "px");
    p.innerHTML = `<i></i><p>${FRASES[n % FRASES.length]}</p><small>${n % 12 + 1} de 12</small>`; document.body.appendChild(p); n++;
    setTimeout(() => p.remove(), 5000);
    const seguir = document.querySelector(".ramo .seguir"); if (seguir) seguir.addEventListener("click", () => p.remove(), { once: true });
  }, true);

  new MutationObserver(() => {
    /* después del ramo: la puerta a los recuerdos */
    const b = document.querySelector(".d31-ini button");
    if (b && b.textContent === "▶ Comenzar") {
      b.textContent = "¿Lista para recordar nuestros días más hermosos, mi amor? ✨"; b.classList.add("recordar");
      const esc = b.closest(".d31-esc"), fotos = ["d23-23", "d23-12", "d23-20", "d23-13", "d23-16", "d23-21", "d25x-5", "dia25-3", "d23-9", "d23-3"];
      esc.classList.add("portal");
      esc.insertAdjacentHTML("afterbegin", `<div class="tunel"><b class="anillos"></b>${Array.from({ length: 20 }, (_, i) => `<img src="media/fotos/${fotos[i % 10]}.jpg" alt="" style="--a:${i * 137}deg;animation-delay:-${i * .45}s">`).join("")}<h3>Entrando a nuestros recuerdos<br><span>2026</span></h3></div>`);
    }
    /* fuegos artificiales en el final */
    const fin = document.querySelector(".gf.fu");
    if (fin && !fin.dataset.fuegos) {
      fin.dataset.fuegos = 1;
      const cv = document.createElement("canvas"), c = cv.getContext("2d"); cv.className = "cielo-fin"; fin.appendChild(cv);
      let P = [], sig = 0, antes = 0;
      requestAnimationFrame(function paso(t) {
        if (!cv.isConnected) return; requestAnimationFrame(paso);
        const d = Math.min(.05, (t - antes) / 1000) || 0; antes = t;
        if (cv.width !== cv.clientWidth || cv.height !== cv.clientHeight) { cv.width = cv.clientWidth; cv.height = cv.clientHeight; }
        c.globalCompositeOperation = "destination-out"; c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = "lighter";
        if ((sig -= d) <= 0) {
          sig = az(.25, .7); const x = az(.08, .92) * cv.width, y = az(.06, .5) * cv.height, h = az(0, 360), forma = Math.random() * 3 | 0;
          for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283, v = forma === 0 ? az(40, 210) : forma === 1 ? 160 : (i % 2 ? 90 : 190); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: az(.9, 1.8), h: h + az(-30, 30) }); }
          if (Math.random() < .5) P.push({ x: az(0, cv.width), y: 0, vx: -420, vy: 260, l: 1.2, h: 45, fugaz: 1 });
        }
        P = P.filter(p => (p.l -= d) > 0);
        P.forEach(p => { if (!p.fugaz) { p.vx *= .97; p.vy = p.vy * .97 + 1.6; } p.x += p.vx * d; p.y += p.vy * d; c.fillStyle = `hsla(${p.h},100%,70%,${Math.min(1, p.l)})`; c.beginPath(); c.arc(p.x, p.y, p.fugaz ? 4 : 2.3, 0, 6.283); c.fill(); });
      });
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
