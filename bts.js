/* DÍA 31 · Momentos de 2026: cinemática al ritmo de la canción */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el } = U;
  const INICIO = 32.0, B = 0.4876;                          /* la canción entra en 0:32 y explota en 0:40 */
  const s = (p, a) => a.map(x => p + x);
  const N = a => Array.from({ length: a }, (_, i) => i + 1);
  const CAP = [["Capítulo 1", "Así eres tú", [["d23-3", "De rojo, y el mundo entero se apagó alrededor"], ["d23-12", "Ni el paisaje sabe competir con tu perfil"], ["d23-13", "Entre tantas flores, yo solo veo una"], ["foto3", "Esos lentes esconden mi mirada favorita"], ["valery-dia15", "El sol te busca, y lo entiendo"], ["d23-17", "Hasta de espaldas te reconocería mi corazón"], ["d25x-9", "Daría todo por saber si el mar te habló de mí"], ["d23-7", "Me enamora cómo miras las cosas bonitas"], ["foto5", "Tu carita traviesa es mi debilidad"], ["d25x-18", "Camina tranquila: yo voy siempre contigo"]]], ["Capítulo 2", "Nuestras aventuras", [["d23-10", "Frente a ti, cualquier mesa es un banquete"], ["d23-14", "Lo más rico de ese día fue tu compañía"], ["d23-15", "Entre tanta gente, mis ojos solo te eligen"], ["d25x-15", "Contigo, lo mío y lo tuyo ya es nuestro"], ["d23-8", "Tu risa es el mejor plato de la casa"], ["dia24-6", "El postre era dulce, pero nunca como tú"], ["d25x-16", "Bajaría mil escaleras siguiendo tus pasos"], ["d25x-17", "Había palmeras, y yo mirando tu paz"], ["d23-11", "Hasta en la arena quiero dejar nuestra huella"], ["dia25-3", "El cielo brillaba menos que tu forma de estar"], ["dia25-5", "Mi voto es repetir contigo toda la vida"], ["dia25-4", "Cualquier viaje es bonito si vas a mi lado"], ["d23-18", "La mejor película era verte a ti"], ["d25x-20", "Iré rojo de amor detrás de ti"], ["d25x-19", "Que el camino sea largo si lo hacemos juntos"]]], ["Capítulo 3", "Días de universidad", [["d23-4", "Entre clases y amigos, tú eres mi recreo"], ["dia20-clase", "Qué orgullo verte brillar con lo que sabes"], ["foto4", "Aun tras una pantalla, te buscaba a ti"], ["foto1", "Tu guiño aprueba cualquier mal día"], ["dia25-2", "Una foto movida, un amor muy firme"]]], ["Capítulo 4", "Tú y yo", [["d23-1", "Tu señal de paz le ganó a todas mis guerras"], ["d23-6", "Estiro el brazo para que nunca salgas de mi vida"], ["d25x-11", "Sonrío como bobo, y la culpa es tuya"], ["d23-20", "Cabecita con cabecita, corazón con corazón"], ["d23-21", "Así quiero verme contigo dentro de muchos años"], ["d23-23", "Un beso tuyo y se me olvida el mundo"], ["d23-16", "Tu abrazo es el lugar donde descanso"], ["d23-9", "Nuestras risas juntas son mi sonido favorito"], ["d25x-5", "Recostado en ti, encontré mi casa"], ["dia13-cofre", "Hasta tu sueño quiero cuidar"], ["d25x-13", "Con el sol en la cara y tú en mi pecho"], ["d23-19", "En plena oscuridad, tú eres mi luz"], ["d25x-6", "No necesito luz para saber que te amo"], ["foto6", "Desde aquí te pienso, aunque no estés"], ["cinta-final", "Este es mi final feliz: nosotros"]]]];
  const RUTA = n => `media/fotos/${n}.${/^foto/.test(n) ? "jpeg" : "jpg"}`;
  const RUTAS = CAP.flatMap(c => c[2].map(p => RUTA(p[0])));
  const COL = ["#8b2cff", "#c77dff", "#5a189a", "#e0aaff", "#ff6fd8", "#7b5cff"];

  function abrir() {
    document.querySelectorAll('iframe[src*="youtube"]').forEach(f => f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', "*"));
    const ov = U.abrirCapa("d31", "Momentos de 2026"), esc = el("div", "d31-esc"); ov.appendChild(esc);
    const son = new Audio("media/musica/musica-dia-31.mp3"); son.preload = "auto"; son.loop = true;
    let vivo = true; U.alCerrar(() => { vivo = false; son.pause(); });
    const fotos = [];
    const carga = Promise.all(RUTAS.map(r => new Promise(ok => { const i = new Image(); i.onload = () => { fotos.push(r); ok(); }; i.onerror = ok; i.src = r; })))
      .then(() => fotos.sort((a, b) => RUTAS.indexOf(a) - RUTAS.indexOf(b)));
    esc.innerHTML = '<div class="haces"><i></i><i></i><i></i><i></i></div><div class="d31-ini portada"><p class="arriba">✦ EL CONCIERTO DE ✦</p><h2>NUESTRO AMOR</h2><figure class="banda"><img src="media/bts-banda.jpg" alt="BTS"></figure><figure class="ella"><span>👑</span><div class="orbita"><i>💜</i><i>✨</i><i>💜</i><i>⭐</i><i>💜</i><i>✨</i></div><img src="media/fotos/dia24-4.jpg" alt="Valery"><figcaption>VALERY<small>mi artista favorita 💜</small></figcaption></figure><button type="button" disabled>Cargando recuerdos…</button></div><div class="barras"><i style="left:2%;animation-delay:-0.00s"></i><i style="left:11%;animation-delay:-0.27s"></i><i style="left:20%;animation-delay:-0.54s"></i><i style="left:29%;animation-delay:-0.81s"></i><i style="left:38%;animation-delay:-1.08s"></i><i style="left:47%;animation-delay:-1.35s"></i><i style="left:56%;animation-delay:-1.62s"></i><i style="left:65%;animation-delay:-1.89s"></i><i style="left:74%;animation-delay:-2.16s"></i><i style="left:83%;animation-delay:-2.43s"></i><i style="left:92%;animation-delay:-2.70s"></i></div>';
    if (window.fondoPortada) window.fondoPortada(esc);
    const boton = esc.querySelector("button");
    const ABRE = Date.UTC(2027, 0, 1, 5, 0, 0);       /* 1 ene 2027, 00:00 de Lima */
    carga.then(() => {
      (function candado() {
        const f = /[?&]probar31/.test(location.search) ? 0 : ABRE - Date.now();
        if (!boton.isConnected) return;
        if (f <= 0) { const r = esc.querySelector(".reloj"); if (r) r.remove(); boton.hidden = false; boton.disabled = false; boton.textContent = "¿Estás lista, mi amor? 💜"; boton.classList.add("lista"); return; }
        const t = Math.ceil(f / 1000);
        let r = esc.querySelector(".reloj");
        if (!r) {
          boton.hidden = true;
          boton.insertAdjacentHTML("beforebegin", '<div class="reloj" role="timer"><p>✨ Tu sorpresa despierta en ✨</p><div>' + ["días", "horas", "min", "seg"].map(n => `<span class="esfera"><b></b><small>${n}</small></span>`).join("") + '</div></div>');
          r = esc.querySelector(".reloj");
        }
        const v = [Math.floor(t / 86400), Math.floor(t / 3600) % 24, Math.floor(t / 60) % 60, t % 60];
        r.querySelectorAll(".esfera").forEach((e, i) => {
          const b = e.firstChild, txt = String(v[i]).padStart(2, "0");
          e.style.setProperty("--p", v[i] / [7, 24, 60, 60][i]);
          if (b.textContent !== txt) { b.textContent = txt; b.classList.remove("late"); void b.offsetWidth; b.classList.add("late"); }
        });
        setTimeout(candado, 500);
      })();
    });
    boton.onclick = () => { if (window.abrirCarta && boton.classList.contains("lista")) { boton.classList.remove("lista"); boton.textContent = "▶ Comenzar"; window.abrirCarta(); return; } son.currentTime = INICIO; son.muted = U.silencio(); son.play().catch(() => {}); pelicula(); };

    function pelicula() {
      let estalla = null;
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
      /* 2. capítulos: cada foto una sola vez */
      CAP.forEach(([num, titulo, lista], c) => {
        paso(6, () => { pon(`<div class="capitulo"><p>${num}</p><h2>${titulo}</h2><i></i></div>`); if (estalla) estalla(); });
        lista.forEach(([n, frase], j) => {
          const f = RUTA(n);
          if (!fotos.includes(f)) return;
          paso(7, () => {
            if (!esc.querySelector(".escena")) pon("");
            const viejas = [...esc.children], t = (c * 2 + j) % 6;
            mas(`<div class="escena t${t}"><img class="fondo" src="${f}" alt=""><div class="marco k${j % 3}"><img src="${f}" alt=""></div><i class="barrido"></i><p class="frase">${frase.split(" ").map((w, m) => `<span style="animation-delay:${.35 + m * .11}s">${w}</span>`).join(" ")} <span style="animation-delay:1.5s">💜</span></p></div>`);
            setTimeout(() => viejas.forEach(v => v.remove()), 900);
            if (estalla) estalla();
          });
        });
      });
      /* 3. cuenta al 2027 */
      ["3", "2", "1"].forEach(x => paso(2, () => { pon(`<h2 class="d31-num salta">${x}</h2>`); flash(); U.campanita(+x); }));
      paso(5, () => { pon('<h2 class="d31-num salta">2027</h2><p class="d31-peq">CONTIGO</p>'); if (estalla) estalla(); });
      /* 4. ella enciende la luz */
      paso(0, () => {
        pon('<p class="d31-pie">Mantén presionada la luz, mi amor</p><button type="button" class="luz">💜</button><p class="d31-peq">ENCIÉNDELA</p>');
        const luz = esc.querySelector(".luz"); let espera;
        const suelta = () => { clearTimeout(espera); luz.classList.remove("cargando"); };
        luz.onpointerdown = () => { suelta(); luz.classList.add("cargando"); espera = setTimeout(encender, 2200); };
        luz.onpointerup = luz.onpointerleave = luz.onpointercancel = suelta;
        luz.onclick = e => { if (e.detail === 0) encender(); };
      });
      let encendida = false;
      function encender() {
        if (encendida) return; encendida = true;
        const voz = new Audio("media/carta.mp3");          /* tu audio (opcional) */
        voz.onplaying = () => { son.volume = .15; }; voz.onended = () => { son.volume = 1; };
        voz.play().catch(() => {});
        U.alCerrar(() => voz.pause());
        FX.granFinal(ov, { e: ["💜", "✨", "💜", "🌙"], titulo: "¿Pasas el 2027 conmigo?", texto: "Gracias por ser lo más bonito de mi 2026. No sé qué traiga el año nuevo, pero quiero vivirlo contigo, mi Valery. Borahae." });
        setTimeout(() => { const b = ov.querySelector(".gf-b"); if (!b) return; b.textContent = "Sí, quiero 💜"; b.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent("Sí, quiero pasar el 2027 contigo 💜"), "_blank", "noopener"); }, 3900);
      }

      /* partículas por encima de toda la cinemática */
      const cv = el("canvas", "polvo"), c = cv.getContext("2d"); ov.appendChild(cv);
      const az = (a, b) => a + Math.random() * (b - a);
      let P = [];
      const nueva = (x, y, vx, vy, vida) => P.push({ x, y, vx, vy, vida, t: az(9, 24), e: ["💜", "✨", "💜", "⭐"][Math.random() * 4 | 0] });
      estalla = () => { const x = az(.2, .8) * cv.width, y = az(.15, .7) * cv.height; for (let n = 0; n < 18; n++) { const g = n / 18 * 6.283; nueva(x, y, Math.cos(g) * az(80, 190), Math.sin(g) * az(80, 190), az(.7, 1.3)); } };
      let antes = performance.now();
      (function pinta(t) {
        if (!cv.isConnected || ov.querySelector(".gf")) return cv.remove();
        const d = Math.min(.05, Math.max(0, (t - antes) / 1000)) || 0; antes = t;
        if (cv.width !== cv.clientWidth || cv.height !== cv.clientHeight) { cv.width = cv.clientWidth; cv.height = cv.clientHeight; }
        c.clearRect(0, 0, cv.width, cv.height);
        if (Math.random() < d * 7) nueva(az(0, cv.width), cv.height + 20, az(-15, 15), -az(50, 120), 6);
        P = P.filter(p => (p.vida -= d) > 0);
        P.forEach(p => { p.x += p.vx * d; p.y += p.vy * d; c.globalAlpha = Math.min(1, p.vida); c.font = p.t + "px sans-serif"; c.fillText(p.e, p.x, p.y); });
        requestAnimationFrame(pinta);
      })(antes);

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
