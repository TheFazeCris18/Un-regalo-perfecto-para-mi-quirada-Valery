/* DÍA 22 · Un mundo diminuto. PARTE 1: la bola de nieve del destino */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el, rnd } = U;
  const FRASES = [
    "Entre tantas personas y tantos caminos, terminamos coincidiendo tú y yo.",
    "Quizás ninguno imaginaba lo que iba a surgir, pero poco a poco te volviste alguien muy importante para mí.",
    "Cada paso, y hasta cada error, fue parte de mi historia antes de llegar a conocerte.",
    "No sé si todo estaba escrito o si tuvimos suerte, pero quiero aprovechar esta oportunidad tan bonita que tenemos.",
    "No quiero que seamos solo una coincidencia bonita. Quiero seguir construyendo nuestra historia contigo, mi niña. ❤️"
  ];
  const casa = (x, y, c) => `<g><path fill="${c}" d="M${x - 16} ${y}v-20h32v20Z"/><path fill="#fff" d="M${x - 21} ${y - 19}l21-17 21 17Z"/><rect class="vent" x="${x - 7}" y="${y - 14}" width="8" height="8"/></g>`;
  const pino = (x, y) => `<path fill="#1f6b5c" d="M${x} ${y - 42}l15 24h-7l12 18h-40l12-18h-7Z"/>`;
  const muneco = (id, c) => `<g id="${id}" class="yo"><path fill="${c}" d="M-9 0l4-19h10l4 19Z"/><circle cy="-26" r="8" fill="#f1c9a5"/><path fill="#2a1a22" d="M-8-27q8-13 16 0q-8-5-16 0Z"/></g>`;
  const FOTOS = [
    ["media/fotos/dia20-noche.jpg", "Esa noche la radio sonaba bajito y yo no tenía apuro por llegar."],
    ["media/fotos/dia20-clase.jpg", "Mírate, mi niña. No sabes lo orgulloso que me siento de ti."],
    ["media/fotos/dia20-abrazo.jpg", "Mírame la cara: así se ve alguien tranquilito. ❤️"]
  ];
  /* ÁLBUM · fotos de todo el calendario, flotando y en grande */
  const ALBUM = ["media/fotos/foto1.jpeg", "media/fotos/foto2.jpeg", "media/fotos/foto3.jpeg", "media/fotos/foto4.jpeg", "media/fotos/foto5.jpeg", "media/fotos/foto6.jpeg", "media/fotos/dia7-nosotros.jpg", "media/fotos/dia9-rompecabezas.jpg", "media/fotos/dia10-buganvilias.jpg", "media/fotos/dia11-final.jpg", "media/fotos/dia12-foto.jpg", "media/fotos/dia13-cofre.jpg", "media/fotos/dia14-foto.jpg", "media/fotos/dia18-nosotros.jpg", "media/fotos/dia18-cita1.jpg", "media/fotos/dia18-cita2.jpg", "media/fotos/dia18-cita3.jpg", "media/fotos/dia18-cita4.jpg", "media/fotos/dia18-cita5.jpg", "media/fotos/dia20-abrazo.jpg", "media/fotos/dia20-clase.jpg", "media/fotos/dia20-noche.jpg", "media/fotos/dia20-parqueo.jpg", "media/videos/dia5-poster.jpg"];
  const PIES = ["Este me saca una sonrisa.", "Aquí me quedaría un ratito más.", "Qué bonito haberlo vivido contigo.", "Para mirarlo cuando me extrañes.", "Un pedacito de nosotros. 💗", "Todavía nos faltan muchas fotos."];
  function album(ov, fondo) {
    ALBUM.slice().sort(() => Math.random() - .5).slice(0, 7).forEach((src, i) => { const m = el("img", "d22-vuela"); m.alt = ""; m.src = src; m.onerror = () => m.remove(); m.style.cssText = `left:${(i * 14 + rnd(0, 6)) % 88}%;animation-delay:-${i * 3.1}s`; fondo.appendChild(m); });
    const abre = el("button", "d22-abrir", "📷 Álbum"); abre.type = "button";
    abre.onclick = () => {
      const a = el("div", "d22-album", '<button type="button" class="d20-btn">Cerrar álbum</button><div></div>'), rej = a.lastChild; a.firstChild.onclick = () => a.remove();
      ALBUM.forEach((src, i) => { const b = el("button"), m = el("img"); b.type = "button"; m.src = src; m.alt = "Recuerdo " + (i + 1); m.loading = "lazy"; m.onerror = () => b.remove(); b.appendChild(m); b.onclick = () => { if (b.classList.toggle("grande")) { b.dataset.t = PIES[i % PIES.length]; U.campanita(3); } }; rej.appendChild(b); });
      ov.appendChild(a);
    };
    ov.appendChild(abre);
  }
  function paisaje(ov) {
    const f = el("div", "d22-fondo", '<b class="aurora"></b><b class="luna22"></b><i class="fugaz"></i>');
    for (let i = 0; i < 45; i++) { const e = el("i", "est"); e.style.cssText = `left:${rnd(0, 100)}%;top:${rnd(0, 60)}%;animation-delay:-${rnd(0, 4)}s`; f.appendChild(e); }
    let h = '<svg viewBox="0 0 400 160" preserveAspectRatio="none"><path fill="#4a4a8f" d="M0 90L60 30 110 80 180 15 250 85 320 40 400 95V160H0Z"/><path fill="#fff" opacity=".8" d="M180 15l-22 22 14-5 9 9 8-10 14 6ZM60 30l-16 16 17-6 13 8Z"/><path fill="#c9dcff" d="M0 110Q100 80 200 112T400 100V160H0Z"/><path fill="#eef5ff" d="M0 140Q120 112 240 140T400 132V160H0Z"/>';
    for (const x of [18, 48, 340, 372, 390]) h += `<path fill="#17423f" d="M${x} 86l14 24h-7l12 20h-38l12-20h-7Z"/>`;
    for (const x of [112, 262, 292]) h += `<path fill="#4a2b3f" d="M${x - 13} 132v-17h26v17Z"/><path fill="#fff" d="M${x - 18} 116l18-15 18 15Z"/><rect class="luzc" x="${x - 5}" y="120" width="9" height="8" fill="#ffd45c"/>`;
    f.insertAdjacentHTML("beforeend", h + "</svg>");
    for (let i = 0; i < 40; i++) { const c = el("i", "copo", i % 4 ? "•" : "❄"); c.style.cssText = `left:${rnd(0, 100)}%;font-size:${rnd(9, 22)}px;opacity:${rnd(.4, 1)};animation-duration:${rnd(7, 15)}s;animation-delay:-${rnd(0, 15)}s`; f.appendChild(c); }
    let l = ""; for (let i = 0; i < 13; i++) l += `<i class="foco" style="left:${i * 8.3}%;top:${Math.sin(i / 12 * Math.PI * 3) ** 2 * 16}px;animation-delay:-${i * .3}s"></i>`;
    for (let i = 0; i < 10; i++) l += `<i class="cora" style="left:${rnd(0, 96)}%;animation-delay:-${rnd(0, 12)}s">♥</i>`;
    f.insertAdjacentHTML("beforeend", l);
    ov.appendChild(f); album(ov, f);
  }
  function recuerdo(ov, k, clase) {
    const b = el("button", "d22-foto " + clase, `<img alt="Recuerdo" src="${FOTOS[k][0]}">`); b.type = "button"; b.querySelector("img").onerror = () => b.remove();
    b.onclick = () => { if (b.classList.toggle("grande")) { U.campanita(4); b.dataset.t = FOTOS[k][1]; } };
    ov.appendChild(b);
  }
  function musica22(ov) {
    const son = new Audio("media/musica/musica-dia-22.mp3"); son.loop = true; son.volume = .35; if (!U.silencio()) son.play().catch(() => {});
    const iv = setInterval(() => { son.muted = U.silencio(); }, 500); U.alCerrar(() => { clearInterval(iv); son.pause(); });
  }
  FX.bolaD22 = function () {
    const ov = U.abrirCapa("d22", "La bola de nieve"), decir = U.narrador(ov);
    musica22(ov); paisaje(ov);
    const bola = el("div", "d22-bola", `<svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="150" fill="#1b2a63"/><circle cx="220" cy="70" r="22" fill="#ffe9a8"/><path fill="#dbe9ff" d="M8 200Q90 165 160 198T292 195A150 150 0 0 1 8 200Z"/><path fill="none" stroke="#e8a9c0" stroke-width="3" stroke-dasharray="4 7" d="M45 252Q90 215 150 232M255 252Q210 215 150 232"/>${pino(50, 208)}${pino(252, 210)}${casa(100, 195, "#c4506b")}${casa(197, 198, "#7a5bb5")}${casa(150, 180, "#d98a45")}${muneco("el", "#3f6fb0")}${muneco("ella", "#e0608a")}<text class="amor" x="150" y="196" text-anchor="middle" font-size="30" fill="#ff5c86">♥</text></svg><canvas width="300" height="300"></canvas>`);
    const base = el("div", "d22-base", "Nuestro mundo diminuto"), meta = el("p", "d22-meta"), btn = el("button", "d20-btn d22-btn", "❄️ Agitar");
    btn.type = "button"; ov.append(meta, bola, base, btn);
    const cx = bola.querySelector("canvas").getContext("2d");
    const copos = Array.from({ length: 130 }, () => ({ x: rnd(0, 300), y: rnd(0, 300), r: rnd(1, 3.2), vx: 0, vy: 0 }));
    let n = 0, ult = 0, vivo = true, raf;
    const pon = () => {
      const p = n / FRASES.length;
      bola.querySelector("#el").style.transform = `translate(${45 + 90 * p}px,${252 - 20 * p}px)`;
      bola.querySelector("#ella").style.transform = `translate(${255 - 90 * p}px,${252 - 20 * p}px)`;
      bola.style.setProperty("--luz", .2 + .8 * p); bola.classList.toggle("juntos", p === 1); meta.textContent = "✨ " + n + " de " + FRASES.length + " pasos para encontrarnos";
    };
    function agita() {
      if (Date.now() - ult < 1400) return; ult = Date.now();
      if (n === FRASES.length) n = 0;
      n++; pon(); decir(FRASES[n - 1]); U.campanita(3);
      if (n % 2 === 1 && !ov.querySelector(".f" + (n - 1) / 2)) recuerdo(ov, (n - 1) / 2, "f" + (n - 1) / 2);
      copos.forEach(c => { c.vx = rnd(-7, 7); c.vy = rnd(-9, 3); });
      bola.classList.remove("tiembla"); void bola.offsetWidth; bola.classList.add("tiembla");
      btn.textContent = n === FRASES.length ? "🔁 Volver a encontrarnos" : "❄️ Agitar";
      if (n === FRASES.length) { U.arpegio(); if (navigator.vibrate) navigator.vibrate([40, 60, 40]); }
    }
    (function nieve() {
      if (!vivo) return; cx.clearRect(0, 0, 300, 300); cx.fillStyle = "#fff";
      copos.forEach(c => { c.vx *= .96; c.vy = c.vy * .96 + .03; c.x = (c.x + c.vx + Math.sin(c.y / 25) * .3 + 300) % 300; c.y = (c.y + c.vy + .25 + 300) % 300; cx.beginPath(); cx.arc(c.x, c.y, c.r, 0, 7); cx.fill(); });
      raf = requestAnimationFrame(nieve);
    })();
    U.alCerrar(() => { vivo = false; cancelAnimationFrame(raf); });
    let ax = null;
    bola.onpointerdown = e => { ax = e.clientX; bola.setPointerCapture(e.pointerId); };
    bola.onpointermove = e => { if (ax !== null && Math.abs(e.clientX - ax) > 55) { ax = e.clientX; agita(); } };
    bola.onpointerup = bola.onpointercancel = () => { ax = null; };
    btn.onclick = agita; pon(); decir("Aquí guardé un mundo chiquito, mi niña. Agítalo y mira cómo dos caminos se van acercando.");
  };
  /* PARTE 2 · un muñeco de nieve para cada uno */
  const PASOS = [
    ["⚪ La base", "Empecemos por abajo, como lo nuestro: de a poquitos y con confianza."],
    ["⚪ La pancita", "Cada momento contigo le va sumando algo bonito a mi vida."],
    ["🙂 La carita", "Les pongo una sonrisa, porque así me dejas tú cuando pienso en ti."],
    ["🧣 La bufanda", "Para que no tengas frío, mi niña. Si pudiera, te abrigaba yo."],
    ["🎩 El sombrero", "Listos. Mira qué lindos quedamos los dos juntitos."],
    ["🫂 Que se abracen", "¡Se abrazaron! Guárdame uno igual para cuando nos veamos, ¿ya? 🫂"]
  ];
  const mono = (x, id, buf) => `<g class="mono ${id}" transform="translate(${x} 0)"><g class="p p1"><circle cy="190" r="42"/></g><g class="p p2"><circle cy="128" r="31"/><path stroke="#6b432b" stroke-width="4" d="M-28 126l-24-16M28 126l24-16"/></g><g class="p p3"><circle cy="80" r="24"/><g fill="#222"><circle cx="-8" cy="74" r="3"/><circle cx="8" cy="74" r="3"/></g><path fill="#ff8a30" d="M0 80l18 5-18 4Z"/><path fill="none" stroke="#222" stroke-width="2.5" d="M-9 91q9 7 18 0"/></g><g class="p p4" fill="${buf}"><rect x="-22" y="98" width="44" height="11" rx="5"/><rect x="6" y="104" width="11" height="30" rx="4"/></g><g class="p p5" fill="#33244f"><rect x="-27" y="55" width="54" height="7" rx="3"/><rect x="-17" y="28" width="34" height="30" rx="4"/><rect x="-17" y="49" width="34" height="6" fill="${buf}"/></g></g>`;
  FX.munecoD22 = function () {
    const ov = U.abrirCapa("d22", "Muñecos de nieve"), decir = U.narrador(ov);
    musica22(ov); paisaje(ov);
    const esc = el("div", "d22-monos", `<svg viewBox="0 0 300 240">${mono(75, "a", "#3f7fd0")}${mono(225, "b", "#e0507f")}<text x="150" y="40" text-anchor="middle" font-size="44" fill="#ff5c86">♥</text></svg>`);
    const meta = el("p", "d22-meta", "⛄ 0 de 6"), btn = el("button", "d20-btn d22-btn", PASOS[0][0]); btn.type = "button";
    let n = 0;
    btn.onclick = () => {
      if (n === 6) { n = 0; esc.className = "d22-monos"; ov.querySelectorAll(".d22-foto").forEach(f => f.remove()); meta.textContent = "⛄ 0 de 6"; btn.textContent = PASOS[0][0]; return; }
      esc.classList.add("n" + ++n); meta.textContent = "⛄ " + n + " de 6"; decir(PASOS[n - 1][1]); U.tono(400 + n * 90, 0, .2, "triangle", .05);
      btn.textContent = n < 6 ? PASOS[n][0] : "🔁 Armarlos otra vez";
      if (n === 6) { U.arpegio(); FOTOS.forEach((_, k) => recuerdo(ov, k, "f" + k)); if (navigator.vibrate) navigator.vibrate([40, 60, 40]); }
    };
    ov.append(meta, esc, btn); decir("Vamos a hacer un muñeco para ti y otro para mí, mi amor.");
  };
  /* PARTE 3 · pista de hielo: dibuja con el dedo; un corazón enciende la frase especial */
  const TRAZOS = ["Mira qué bonito patinas, mi niña. Cada línea tuya deja luz.", "Así es contigo: hasta lo más sencillo se vuelve especial.", "Si te resbalas, me agarras la mano. Yo te sostengo.", "Prueba dibujar un corazón, mi amor. Grande y de un solo trazo. 💗"];
  function esCorazon(t) {
    if (t.length < 15) return false;
    const xs = t.map(p => p[0]), ys = t.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    if (w < 90 || h < 80) return false;
    const n = t.map(p => [(p[0] - x0) / w, (p[1] - y0) / h]);
    const techo = (a, b) => Math.min(1, ...n.filter(p => p[0] >= a && p[0] <= b).map(p => p[1]));
    const cierra = Math.hypot(n[0][0] - n[n.length - 1][0], n[0][1] - n[n.length - 1][1]) < .4;
    const punta = n.find(p => p[1] > .97);
    return cierra && punta && punta[0] > .25 && punta[0] < .75 && techo(.42, .58) > Math.max(techo(.12, .35), techo(.65, .88)) + .06;
  }
  FX.pistaD22 = function () {
    const ov = U.abrirCapa("d22", "Pista de hielo"), decir = U.narrador(ov);
    musica22(ov); paisaje(ov);
    const pista = el("div", "d22-pista", '<b class="guia">♡</b><canvas></canvas><span>⛸️</span>'), meta = el("p", "d22-meta", "⛸️ Dibuja con tu dedo"), btn = el("button", "d20-btn d22-btn", "💗 Muéstrame cómo"); btn.type = "button";
    ov.append(meta, pista, btn);
    const cv = pista.querySelector("canvas"), cx = cv.getContext("2d"), pat = pista.querySelector("span"), guia = pista.querySelector(".guia"); guia.hidden = true;
    cv.width = pista.clientWidth; cv.height = pista.clientHeight;
    let t = null, n = 0, chispas = [], luz = [], vivo = true;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const punto = p => { luz.push([p, t.length ? t[t.length - 1] : p, 1]); t.push(p); pat.style.left = p[0] + "px"; pat.style.top = p[1] + "px"; chispas.push([p[0], p[1], rnd(-1, 1), rnd(-1.5, .5), 1]); };
    function logra() {
      decir("¡Te salió un corazón! El mío ya lo tenías dibujado desde hace rato, preciosa. 💗"); U.arpegio(); U.campanita(5); meta.textContent = "💗 ¡Lo lograste!"; pista.classList.add("amor");
      for (let i = 0; i < 90; i++) chispas.push([cv.width / 2, cv.height / 2, rnd(-4, 4), rnd(-5, 3), 1]);
      if (!ov.querySelector(".d22-foto")) recuerdo(ov, 2, "f2");
    }
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); t = []; guia.hidden = true; pista.classList.remove("amor"); punto(pos(e)); };
    cv.onpointermove = e => { if (t) punto(pos(e)); };
    cv.onpointerup = () => { if (!t) return; if (esCorazon(t)) logra(); else if (t.length > 5) { decir(TRAZOS[n++ % TRAZOS.length]); U.campanita(3); } t = null; };
    btn.onclick = () => { guia.hidden = false; decir("Sigue la sombra del corazón con tu dedo, sin levantarlo."); };
    (function pinta() {
      if (!vivo) return; cx.clearRect(0, 0, cv.width, cv.height); cx.lineCap = "round";
      const fijo = pista.classList.contains("amor");
      luz = luz.filter(l => l[2] > 0);
      luz.forEach(l => { if (!fijo) l[2] -= .004; cx.strokeStyle = fijo ? `rgba(255,95,145,${l[2]})` : `rgba(90,170,255,${l[2]})`; cx.shadowColor = cx.strokeStyle; cx.shadowBlur = 12; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(...l[1]); cx.lineTo(...l[0]); cx.stroke(); });
      chispas = chispas.filter(c => c[4] > 0);
      chispas.forEach(c => { c[0] += c[2]; c[1] += c[3]; c[3] += .06; c[4] -= .02; cx.globalAlpha = Math.max(0, c[4]); cx.fillStyle = fijo ? "#ff7fa8" : "#fff"; cx.fillRect(c[0], c[1], 4, 4); }); cx.globalAlpha = 1;
      requestAnimationFrame(pinta);
    })();
    U.alCerrar(() => { vivo = false; });
    decir("Esta pista es solo nuestra, mi niña. Patina con tu dedo y mira lo que dejas.");
  };

  /* PARTE 4 · la aurora: ella pinta el cielo y cada color dice algo que admiro */
  const COLORES = [
    ["Verde", "77,255,170", "Admiro tu fuerza de voluntad. Poco a poco vas saliendo adelante, y eso me inspira muchísimo."],
    ["Rosa", "255,120,180", "Admiro tu forma de querer. Me haces sentir que puedo ser yo mismo."],
    ["Celeste", "90,200,255", "Admiro cómo buscas otra solución cuando algo no sale a la primera."],
    ["Morado", "185,120,255", "Admiro que planeas tantas cosas a la vez y todavía te queda cariño para dar."],
    ["Dorado", "255,205,90", "Admiro que seas tú misma siempre. No cambies para nadie, mi niña."]
  ];
  FX.auroraD22 = function () {
    const ov = U.abrirCapa("d22", "Pinta la aurora"), decir = U.narrador(ov);
    musica22(ov); paisaje(ov);
    const cv = el("canvas", "d22-cielo"), meta = el("p", "d22-meta", "🌌 0 de 5 colores"), paleta = el("div", "d22-paleta");
    ov.append(cv, meta, paleta);
    cv.width = cv.clientWidth; cv.height = cv.clientHeight; const cx = cv.getContext("2d");
    const velos = COLORES.map(([, rgb]) => { const c = document.createElement("canvas"); c.width = 60; c.height = 180; const x = c.getContext("2d"); x.translate(30, 90); x.scale(1, 3); const g = x.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, `rgba(${rgb},.55)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(-30, -30, 60, 60); return c; });
    let color = 0, pintando = false, vivo = true; const trazos = [], usados = new Set();
    COLORES.forEach(([nombre, rgb], i) => {
      const b = el("button", i ? "" : "on"); b.type = "button"; b.setAttribute("aria-label", nombre); b.style.background = `rgb(${rgb})`;
      b.onclick = () => { color = i; [...paleta.children].forEach(x => x.classList.toggle("on", x === b)); decir(nombre + ": ahora pinta el cielo con este color."); U.tono(420 + i * 110, 0, .3, "sine", .05); };
      paleta.appendChild(b);
    });
    const pinta = e => {
      const r = cv.getBoundingClientRect(), u = trazos[trazos.length - 1], px = e.clientX - r.left, py = e.clientY - r.top; if (u && u[2] === color && Math.hypot(px - u[0], py - u[1]) < 16) return; trazos.push([px, py, color, rnd(0, 6)]); if (trazos.length > 260) trazos.shift();
      if (!usados.has(color) && trazos.filter(t => t[2] === color).length > 8) {
        usados.add(color); meta.textContent = "🌌 " + usados.size + " de 5 colores"; decir(COLORES[color][2]); U.campanita(4); paleta.children[color].textContent = "✓";
        if (usados.size === 5) { cv.classList.add("lleno"); U.arpegio(); U.esperar(ov, () => { decir("Qué cielo tan lindo pintaste. Me quedaría mirándolo contigo, sin decir nada, abrigaditos. 🌌"); if (!ov.querySelector(".d22-foto")) recuerdo(ov, 0, "f0"); }, 4500); }
      }
    };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pintando = true; pinta(e); };
    cv.onpointermove = e => { if (pintando) pinta(e); };
    cv.onpointerup = cv.onpointercancel = () => { pintando = false; };
    (function baila(t) {
      if (!vivo) return; cx.clearRect(0, 0, cv.width, cv.height); cx.globalAlpha = .34;
      trazos.forEach(([x, y, c, f]) => { const s = Math.sin((t || 0) / 900 + x / 60 + f); cx.drawImage(velos[c], x - 30 + s * 9, y - 90 + s * 6, 60, 180 + s * 22); });
      requestAnimationFrame(baila);
    })();
    U.alCerrar(() => { vivo = false; });
    decir("El cielo está esperándote, mi niña. Elige un color y píntalo con tu dedo.");
  };

  /* PARTE 5 · el trencito de invierno: cinco estaciones de la historia */
  const ESTACIONES = [
    ["✨ Coincidir", "Entre tantas personas y tantos caminos, justo coincidimos tú y yo."],
    ["💬 Me animé", "Aquí decidí ser fuerte y hablarte siendo yo mismo. Qué bueno que lo hice, mi niña."],
    ["🫂 Tus abrazos", "Esta parada es mi favorita, porque tus abrazos me tranquilizan todo."],
    ["🌷 Hoy", "Hoy sigo descubriendo cosas de ti, y cada una me da otra razón para quererte."],
    ["💗 Lo que viene", "Última parada por hoy. El próximo boleto lo escogemos juntos: tú dices a dónde y yo te sigo, mi niña."]
  ];
  const vagon = c => `<div class="vagon" style="--c:${c}"><i></i><i></i><b></b><b></b></div>`;
  FX.trenD22 = function () {
    const ov = U.abrirCapa("d22", "Trencito de invierno"), decir = U.narrador(ov);
    musica22(ov); paisaje(ov);
    const via = el("div", "d22-via", `<div class="rotulo">🚉 Salida</div><div class="pinos">${"<span>🌲</span><span>🌨️</span><span>🎄</span><span>🏡</span>".repeat(4)}</div><div class="tren">${vagon("#e0507f")}${vagon("#3f7fd0")}<div class="loco"><u></u><i></i><b></b><b></b></div></div><div class="riel"></div>`);
    const meta = el("p", "d22-meta", "🚂 0 de 5 estaciones"), btn = el("button", "d20-btn d22-btn", "🚂 ¡Todos a bordo!"); btn.type = "button";
    const humo = setInterval(() => { const h = el("span", "humo"); via.querySelector(".loco").appendChild(h); setTimeout(() => h.remove(), 1800); }, 350);
    U.alCerrar(() => clearInterval(humo));
    let n = 0;
    btn.onclick = () => {
      if (n === 5) n = 0;
      btn.disabled = true; via.classList.add("anda"); decir("Chu chuuu… agárrate de mi mano."); ov.querySelectorAll(".d22-foto").forEach(f => f.remove());
      U.tono(520, 0, .5, "square", .03); U.tono(660, .1, .5, "square", .03);
      U.esperar(ov, () => {
        const [nombre, texto] = ESTACIONES[n++];
        via.classList.remove("anda"); btn.disabled = false; via.querySelector(".rotulo").textContent = nombre; meta.textContent = "🚂 " + n + " de 5 estaciones"; decir(texto); U.campanita(4);
        btn.textContent = n === 5 ? "🔁 Volver a viajar" : "Siguiente estación ▸";
        if (n === 2 || n === 3 || n === 5) recuerdo(ov, n === 2 ? 0 : n === 3 ? 2 : 1, "f1");
        if (n === 5) { U.arpegio(); for (let i = 0; i < 26; i++) { const c = el("i", "d22-fiesta", i % 3 ? "💗" : "✨"); c.style.cssText = `left:${rnd(0, 95)}%;animation-delay:${rnd(0, 2)}s`; ov.appendChild(c); setTimeout(() => c.remove(), 7000); } }
      }, 2600);
    };
    ov.append(meta, via, btn); decir("Sube, mi niña. Este trencito pasa por nuestra historia.");
  };
  /* PARTE 6 · Zooble, el secreto en la nieve y el cierre */
  const ZOOBLE = ["A ver… no soy de decir cursilerías. Que conste.", "Bueno. Él se esforzó bastante en este mundito, eh.", "Se nota que te quiere de verdad. Ya, lo dije.", "Está bien, me ablandé: cuídense mucho los dos. 💗"];
  const VIS = "valery-d22-visitas", RINCONES = ["bolaD22", "munecoD22", "pistaD22", "auroraD22", "trenD22"];
  const visitas = () => { try { return JSON.parse(localStorage.getItem(VIS) || "[]"); } catch (_) { return []; } };
  RINCONES.forEach(k => { const f = FX[k]; FX[k] = function () { const v = visitas(); if (!v.includes(k)) { v.push(k); try { localStorage.setItem(VIS, JSON.stringify(v)); } catch (_) {} } return f.apply(this, arguments); }; });
  FX.zoobleD22 = function () {
    const ov = U.abrirCapa("d22", "Zooble"), decir = U.narrador(ov);
    musica22(ov); paisaje(ov);
    const zoo = el("button", "d22-zooble", "🧩"), meta = el("p", "d22-meta", "🧩 " + visitas().length + " de 5 rincones"), acc = el("div", "d22-acc"), secreto = el("button", "d22-secreto", "✦");
    zoo.type = secreto.type = "button"; zoo.setAttribute("aria-label", "Zooble"); secreto.setAttribute("aria-label", "Un brillo en la nieve");
    let i = 0;
    const lluvia = (s, cant) => { for (let k = 0; k < cant; k++) { const c = el("i", "d22-fiesta", k % 3 ? s : "✨"); c.style.cssText = `left:${rnd(0, 95)}%;animation-delay:${rnd(0, 2)}s`; ov.appendChild(c); setTimeout(() => c.remove(), 7000); } };
    const habla = () => { decir(ZOOBLE[i % ZOOBLE.length]); if (++i % ZOOBLE.length === 0) lluvia("💗", 14); U.campanita(3); zoo.classList.remove("salta"); void zoo.offsetWidth; zoo.classList.add("salta"); };
    zoo.onclick = habla;
    secreto.onclick = () => { decir("Encontraste lo que escondí en la nieve: mi deseo de pasar muchos inviernos, veranos y días cualquiera contigo. ⭐"); U.arpegio(); lluvia("⭐", 18); secreto.remove(); };
    const boton = (t, f) => { const b = el("button", "d20-btn", t); b.type = "button"; b.onclick = f; acc.appendChild(b); };
    boton("🧩 Otra cosa, Zooble", habla);
    if (visitas().length >= 5) boton("✨ Ver el cierre", () => {
      const c = el("div", "d22-cierre", '<div><img alt="" src="media/fotos/dia20-abrazo.jpg" onerror="this.remove()"><h3>Día 22 completo 💗</h3><p>Mi queridísima Valery, este mundo es chiquito, pero el cariño que te tengo no. Gracias por coincidir conmigo y por dejarme quedarme a tu lado. Te amo muchísimo, mi hermosa niña.</p></div>'), x = el("button", "d20-btn", "Guardar en mi corazón"); x.type = "button"; x.onclick = () => c.remove();
      c.firstChild.appendChild(x); ov.appendChild(c); U.arpegio(); decir(""); lluvia("💗", 14);
    });
    ov.append(meta, zoo, secreto, acc); habla();
  };
})();
