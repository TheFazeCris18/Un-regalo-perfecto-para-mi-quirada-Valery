/* DÍA 31 · Momentos de 2026: cinemática al ritmo de la canción */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el } = U;
  const INICIO = 32.0, B = 0.4876;                          /* la canción entra en 0:32 y explota en 0:40 */
  const s = (p, a) => a.map(x => p + x);
  const N = a => Array.from({ length: a }, (_, i) => i + 1);
  const NOMBRES = [...s("dia25-", N(5)), ...s("dia24-", N(6)), ...s("d25x-", N(20)), ...s("d23-", N(20)),
    "dia7-nosotros", "dia18-nosotros", ...s("dia18-cita", N(5)), "dia20-abrazo", "dia20-clase", "dia20-noche", "dia20-parqueo", "dia10-buganvilias", "dia14-foto", "dia12-foto"];
  const RUTAS = [...NOMBRES.map(n => `media/fotos/${n}.jpg`), ...N(6).map(i => `media/fotos/foto${i}.jpeg`)];
  const COL = ["#8b2cff", "#c77dff", "#5a189a", "#e0aaff", "#ff6fd8", "#7b5cff"];

  function abrir() {
    document.querySelectorAll('iframe[src*="youtube"]').forEach(f => f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', "*"));
    const ov = U.abrirCapa("d31", "Momentos de 2026"), esc = el("div", "d31-esc"); ov.appendChild(esc);
    const son = new Audio("media/musica/musica-dia-31.mp3"); son.preload = "auto";
    let vivo = true; U.alCerrar(() => { vivo = false; son.pause(); });
    const fotos = [];
    const carga = Promise.all(RUTAS.map(r => new Promise(ok => { const i = new Image(); i.onload = () => { fotos.push(r); ok(); }; i.onerror = ok; i.src = r; })))
      .then(() => fotos.sort((a, b) => RUTAS.indexOf(a) - RUTAS.indexOf(b)));
    esc.innerHTML = '<div class="d31-ini"><b>💜</b><h2>Borahae, mi amor</h2><p>Nuestro 2026, edición BTS.<br>Sube el volumen.</p><button type="button" disabled>Cargando recuerdos…</button></div>';
    const boton = esc.querySelector("button");
    const ABRE = Date.UTC(2027, 0, 1, 5, 0, 0);       /* 1 ene 2027, 00:00 de Lima */
    carga.then(() => {
      (function candado() {
        const f = /[?&]probar31/.test(location.search) ? 0 : ABRE - Date.now();
        if (!boton.isConnected) return;
        if (f <= 0) { boton.disabled = false; boton.textContent = "▶ Comenzar"; return; }
        const t = Math.ceil(f / 1000), d = n => String(n).padStart(2, "0");
        boton.textContent = `🔒 ${Math.floor(t / 86400)}d ${d(Math.floor(t / 3600) % 24)}:${d(Math.floor(t / 60) % 60)}:${d(t % 60)}`;
        setTimeout(candado, 500);
      })();
    });
    boton.onclick = () => { son.currentTime = INICIO; son.muted = U.silencio(); son.play().catch(() => {}); pelicula(); };

    function pelicula() {
      let k = 0;
      const foto = () => fotos.length ? fotos[k++ % fotos.length] : "";
      const img = (c, css) => `<div class="${c}" style="${css || ""}"><img src="${foto()}" alt=""></div>`;
      const pon = h => { esc.innerHTML = h; };
      const mas = h => esc.insertAdjacentHTML("beforeend", h);
      const flash = () => mas(`<i class="d31-flash" style="--c:${COL[k % 6]}"></i>`);
      const ev = []; let t = 0;
      const paso = (beats, f) => { ev.push([t, f]); t += beats * B; };
      /* 1. títulos */
      paso(3, () => pon('<h2 class="d31-num">2026</h2>'));
      paso(4, () => pon('<h2 class="d31-num glitch">2026</h2><p class="d31-peq">MOMENTOS DE</p>'));
      paso(4, () => pon('<i class="d31-barra"></i><p class="d31-peq">MOMENTOS DE</p><h2 class="d31-num">2026</h2><p class="d31-peq">💜 I PURPLE YOU 💜</p>'));
      paso(5.4, () => pon('<div class="d31-cian"><p>MOMENTOS DE</p><h2>2026</h2><p>BORAHAE · VALERY 💜</p></div>'));
      /* 2. una foto cada dos golpes */
      for (let i = 0; i < 12; i++) paso(2, () => { const f = foto(); pon(`<div class="d31-full a${i % 4}"><img class="fondo" src="${f}" alt=""><img src="${f}" alt=""></div>`); flash(); });
      /* 3. ventanas que se apilan */
      const POS = [[4, 8], [46, 20], [12, 38], [50, 52], [6, 62], [30, 4], [40, 66], [2, 28], [24, 30]];
      POS.forEach(([x, y], i) => paso(1, () => { if (!i) pon(""); mas(img("d31-vent", `left:${x}%;top:${y}%;--g:${(i % 2 ? 1 : -1) * (3 + i % 3 * 3)}deg;--c:${COL[i % 6]}`)); }));
      /* 4. mosaicos */
      [[2, 2], [2, 3], [3, 3], [3, 4]].forEach(([c, f]) => paso(4, () => { pon(`<div class="d31-grid" style="--c:${c};--f:${f}">${N(c * f).map(i => img("", `animation-delay:${i * .07}s`)).join("")}</div>`); flash(); }));
      /* 5. ráfaga */
      for (let i = 0; i < 20; i++) paso(1, () => { pon(img("d31-full zoom")); if (i % 4 === 0) flash(); });
      /* 6. recuerdos lentos en polaroid */
      ["Cada risa, morada 💜", "Mi bias eres tú.", "Cada tarde contigo.", "Eres mi ARMY favorita.", "Mi mejor comeback: volver a verte.", "Borahae, hoy y siempre."].forEach((txt, i) =>
        paso(6, () => { pon(img("d31-polaroid", `--g:${i % 2 ? 3 : -3}deg`)); esc.querySelector(".d31-polaroid").insertAdjacentHTML("beforeend", `<p>${txt}</p>`); }));
      /* 7. corazón de fotos y cuenta al 2027 */
      paso(10, () => { const M = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].join(""); pon(`<div class="d31-cora">${[...M].map((v, i) => v === "1" ? img("", `animation-delay:${i * .08}s`) : "<div></div>").join("")}</div><p class="d31-pie">365 días diciéndote borahae</p>`); });
      ["3", "2", "1"].forEach(n => paso(2, () => { pon(`<h2 class="d31-num salta">${n}</h2>`); flash(); U.campanita(+n); }));
      paso(4, () => pon('<h2 class="d31-num salta">2027</h2><p class="d31-peq">CONTIGO</p>'));
      paso(0, () => FX.granFinal(ov, { e: ["💜", "✨", "💜", "🌙"], titulo: "¡Feliz Año Nuevo, mi amor!", texto: "Gracias por ser lo más bonito de mi 2026. No sé qué traiga el 2027, pero ya sé con quién quiero vivirlo: contigo, mi Valery. Borahae: te voy a querer por muchísimo tiempo." }));

      let i = 0; const t0 = performance.now();
      (function reloj() {
        if (!vivo || !ov.isConnected) return;
        son.muted = U.silencio();
        const ahora = !son.paused && son.currentTime > INICIO ? son.currentTime - INICIO : (performance.now() - t0) / 1000;
        while (i < ev.length && ev[i][0] <= ahora) ev[i++][1]();
        if (i < ev.length) requestAnimationFrame(reloj);
      })();
    }
  }
  abrir();
})();
