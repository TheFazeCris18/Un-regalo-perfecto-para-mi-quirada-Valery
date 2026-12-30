/* DÍA 31 · Momentos de 2026: cinemática al ritmo de la canción */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el } = U;
  const INICIO = 32.0, B = 0.4876;                          /* la canción entra en 0:32 y explota en 0:40 */
  const s = (p, a) => a.map(x => p + x);
  const N = a => Array.from({ length: a }, (_, i) => i + 1);
  const CAP = [["Capítulo 1", "La niña de mis ojos", [["d23-3", "De todo lo bonito que vi este año, tú eres lo que quiero seguir mirando"], ["d23-12", "Eres hermosa por fuera, y por dentro eres todavía más"], ["d23-13", "Ninguna flor me ha hecho sentir lo que siento al verte"], ["foto3", "Detrás de esos lentes está el lugar donde quiero quedarme"], ["valery-dia15", "El sol te acaricia, y yo quisiera cuidarte con esa misma dulzura"], ["d23-17", "Hasta de espaldas, mi corazón sabe que eres tú"], ["d25x-9", "El mar es inmenso, y aun así le queda pequeño a lo que siento"], ["d23-7", "Amo cómo miras el mundo; a mí me lo haces más bonito"], ["foto5", "Que esa risa traviesa nunca te falte, mi niña hermosa"], ["d25x-18", "Vayas donde vayas, mi cariño quiere acompañarte"]]], ["Capítulo 2", "Contigo todo es aventura", [["d23-10", "Cualquier comida sabe a hogar cuando estás frente a mí"], ["d23-14", "Me alimenta más tu risa que cualquier banquete"], ["d23-15", "En un lugar lleno de gente, mi mirada siempre vuelve a ti"], ["d25x-15", "Brindo por tus ojos, mi bebida favorita de mirar"], ["d23-8", "Ese día descubrí que la felicidad se sienta frente a mí"], ["dia24-6", "Lo más dulce que he probado es que me quieras"], ["d25x-16", "Contigo una tarde cualquiera se vuelve un recuerdo eterno"], ["d25x-17", "Eres la brisa suave que le da descanso a mi alma"], ["d23-11", "Escribiría tu nombre en la arena y también en mi futuro"], ["dia25-3", "Tu sola presencia abriga más que todo el sol"], ["dia25-5", "Entre todas las respuestas, mi corazón siempre dirá tú"], ["dia25-4", "Llévame donde quieras; mi lugar bonito es contigo"], ["d23-18", "La historia más linda no estaba en el cine, estaba a mi lado"], ["d25x-20", "Caminaría toda la vida con tal de no soltar tu mano"], ["d25x-19", "Que se alargue el camino, todavía quiero escucharte más"], ["nueva-4", "Pedalea, mi amor, que yo celebro cada metro a tu lado"], ["nueva-5", "Echada en el pasto, hasta el cielo te miraba bonito"]]], ["Capítulo 3", "Soñando entre clases", [["d23-4", "Qué bendición aprender, reír y soñar cerca de ti"], ["dia20-clase", "Me llenas de orgullo, mi amor: brillas con luz propia"], ["foto4", "Incluso a la distancia, tu voz me abraza"], ["foto1", "Con un guiño tuyo, mi día entero vuelve a sonreír"], ["dia25-2", "Movida o perfecta, cada foto tuya es un tesoro para mí"], ["nueva-1", "Verte sonreír en la universidad me llena de orgullo"], ["nueva-2", "Entre plastilina y risas, creábamos algo nuestro"], ["nueva-3", "Te presento otra vez a Pepito, el que tú bautizaste"]]], ["Capítulo 4", "Tú y yo, mi lugar favorito", [["d23-1", "Llegaste, y mi corazón por fin conoció la calma"], ["d23-6", "Quiero estirar los brazos y abrazar contigo toda la vida"], ["d25x-11", "Esta sonrisa mía tiene tu nombre escrito"], ["d23-20", "Juntitos así, el mundo puede esperar"], ["d23-21", "Quiero envejecer mirándote con la misma ternura"], ["d23-23", "Un beso tuyo y vuelvo a enamorarme desde el principio"], ["d23-16", "Tu abrazo es el rincón más bonito del universo"], ["d23-9", "Reír contigo es mi manera favorita de decir te amo"], ["d25x-5", "Apoyado en ti, no me hace falta nada más"], ["dia13-cofre", "Velaré tus sueños como quien cuida lo más sagrado"], ["d25x-13", "Tienes un sitio en mi pecho que nadie más podrá ocupar"], ["d23-19", "Aun en la noche más oscura, tú eres mi lucecita"], ["d25x-6", "No necesito verlo todo: me basta sentirte cerca"], ["foto6", "Si no estás, te pienso; si estás, te adoro"], ["cinta-final", "Eres mi amor, mi paz y mi deseo más bonito para siempre"]]]];
  const RUTA = n => n.startsWith("nueva") ? `${n}.jpg` : `media/fotos/${n}.${/^foto/.test(n) ? "jpeg" : "jpg"}`;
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
    esc.innerHTML = '<div class="haces"><i></i><i></i><i></i><i></i></div><div class="d31-ini portada"><p class="arriba">✦ EL CONCIERTO DE ✦</p><h2>NUESTRO AMOR</h2><figure class="ella"><span>👑</span><div class="orbita"><i>💜</i><i>✨</i><i>💜</i><i>⭐</i><i>💜</i><i>✨</i></div><img src="media/fotos/dia24-4.jpg" alt="Valery"><figcaption>VALERY<small>mi artista favorita 💜</small></figcaption></figure><button type="button" disabled>Cargando recuerdos…</button></div><div class="barras"><i style="left:2%;animation-delay:-0.00s"></i><i style="left:11%;animation-delay:-0.27s"></i><i style="left:20%;animation-delay:-0.54s"></i><i style="left:29%;animation-delay:-0.81s"></i><i style="left:38%;animation-delay:-1.08s"></i><i style="left:47%;animation-delay:-1.35s"></i><i style="left:56%;animation-delay:-1.62s"></i><i style="left:65%;animation-delay:-1.89s"></i><i style="left:74%;animation-delay:-2.16s"></i><i style="left:83%;animation-delay:-2.43s"></i><i style="left:92%;animation-delay:-2.70s"></i></div>';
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
          paso(9, () => {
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
        finalUnico(ov, fotos);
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
