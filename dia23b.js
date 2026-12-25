/* DÍA 23 · extra: el árbol de las luces (botón central) y la fábrica de regalos de Caine (invitado).
   Animaciones propias del día 23: noche nevada de bosque, no hablan del día 24. Requiere dia6.js y dia23.js (opcional). */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el, rnd, pick, TAU } = U;
  const sdd = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const COL = ["#ff6f91", "#ffd45c", "#5fe3d0", "#a98bff", "#ff9a5c", "#7fd0ff"];
  /* fondo: bosque nevado de noche con aurora suave, nieve en dos capas y siluetas de pinos */
  function bosque(ov, P, luz) {
    const c = el("canvas", "d23b-bg"); ov.insertBefore(c, ov.firstChild); const x = c.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, t = 0, ult = performance.now(), vivo = true; U.alCerrar(() => { vivo = false; });
    const nieve = Array.from({ length: 90 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(.8, 3), v: rnd(.03, .1), f: rnd(0, TAU) }));
    const est = Array.from({ length: 70 }, () => ({ x: rnd(0, 1), y: rnd(0, .5), r: rnd(.4, 1.3), f: rnd(0, TAU) }));
    const pinos = Array.from({ length: 14 }, (_, i) => ({ x: i / 13, h: rnd(.18, .34), w: rnd(.08, .15) }));
    const glow = (X, Y, r, cc, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${cc},${a})`); g.addColorStop(1, `rgba(${cc},0)`); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
    (function paso(now) {
      if (!vivo || !ov.isConnected) return; requestAnimationFrame(paso);
      const dt = Math.min(.05, (now - ult) / 1000); ult = now; t += dt; const r = ov.getBoundingClientRect();
      if (r.width !== W || r.height !== H) { W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
      x.clearRect(0, 0, W, H);
      est.forEach(s => { x.fillStyle = `rgba(255,250,230,${(.2 + .7 * Math.sin(t * 1.2 + s.f) ** 2).toFixed(2)})`; x.beginPath(); x.arc(s.x * W, s.y * H, s.r, 0, TAU); x.fill(); });
      x.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) { const g = x.createLinearGradient(0, H * .05, 0, H * .45); const cc = ["90,255,200", "140,160", "255,120,200"][i] || "90,255,200"; g.addColorStop(0, `rgba(${i === 1 ? "140,160,255" : cc},0)`); g.addColorStop(.5, `rgba(${i === 1 ? "140,160,255" : cc},.07)`); g.addColorStop(1, `rgba(${i === 1 ? "140,160,255" : cc},0)`); x.fillStyle = g; x.beginPath(); x.moveTo(0, H * .3); for (let k = 0; k <= W; k += 14) x.lineTo(k, H * (.22 + i * .05) + Math.sin(k / 90 + t * .5 + i * 2) * 26); x.lineTo(W, H * .5); x.lineTo(0, H * .5); x.fill(); }
      glow(W * .5, H * .62, Math.min(W, H) * (.5 + .45 * luz.v), "255,200,120", (.08 + .22 * luz.v).toFixed(2));
      x.globalCompositeOperation = "source-over";
      pinos.forEach((p, i) => { const bx = p.x * W, base = H * .86; x.fillStyle = i % 2 ? "#0b1a2a" : "#0f2236"; for (let k = 0; k < 4; k++) { const hh = H * p.h * (1 - k * .2), ww = W * p.w * (1 - k * .15); x.beginPath(); x.moveTo(bx, base - hh - k * H * .05); x.lineTo(bx + ww / 2, base - k * H * .05); x.lineTo(bx - ww / 2, base - k * H * .05); x.fill(); } });
      x.fillStyle = "#e9f2ff"; x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .9); for (let k = 0; k <= W; k += 20) x.lineTo(k, H * .89 + Math.sin(k / 70) * 6); x.lineTo(W, H); x.fill();
      nieve.forEach(n => { n.y += n.v * dt * (n.r > 2 ? 1.6 : 1); n.x += Math.sin(t + n.f) * .0004; if (n.y > 1) { n.y = -.02; n.x = rnd(0, 1); } x.fillStyle = `rgba(255,255,255,${n.r > 2 ? .85 : .5})`; x.beginPath(); x.arc(n.x * W, n.y * H, n.r, 0, TAU); x.fill(); });
      x.globalCompositeOperation = "lighter";
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= dt; if (p.l <= 0) { P.splice(i, 1); continue; } p.vy += 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt; glow(p.x, p.y, p.s * 4, p.c, Math.min(1, p.l * 1.5).toFixed(2)); }
      x.globalCompositeOperation = "source-over";
    })(ult);
  }
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return `${n >> 16},${(n >> 8) & 255},${n & 255}`; };

  /* ===== BOTÓN CENTRAL · el árbol de las luces ===== */
  const LUCES = [[.5, .2], [.42, .3], [.6, .31], [.34, .42], [.5, .44], [.68, .43], [.27, .56], [.42, .58], [.58, .57], [.74, .56], [.34, .7], [.5, .72], [.66, .7]];
  const FR = ["Esta luz es por las veces que me hiciste reír sin querer.", "Esta, por tu manera de decir mi nombre.", "Esta, por tus abrazos que arreglan el día.", "Esta, por tu paciencia conmigo, mi niña.", "Esta, por tus ganas de ser mejor cada día.", "Esta, por las tardes tranquilas a tu lado.", "Esta, por lo bonita que te ves cuando estás concentrada.", "Esta, por tu risa, que se me queda sonando.", "Esta, por tu forma de cuidar a los demás.", "Esta, por cada mensaje tuyo que me alegra.", "Esta, por lo que aprendo de ti.", "Esta, porque contigo todo es hogar.", "Y esta, la última, porque te quiero muchísimo."];
  FX.arbolD23 = function () {
    const ov = U.abrirCapa("d23b", "El árbol de las luces"), decir = U.narrador(ov), P = [], luz = { v: 0 };
    let vivo = true, n = 0, fin = false; U.alCerrar(() => { vivo = false; });
    const son = new Audio("media/musica/musica-dia-23.mp3"); son.loop = true; son.volume = .35; if (!U.silencio()) son.play().catch(() => {}); U.alCerrar(() => son.pause());
    bosque(ov, P, luz);
    const arbol = el("div", "d23b-arbol", '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"><g fill="#145a3a"><path d="M50 8 L74 40 H60 L84 68 H66 L92 94 H8 L34 68 H16 L40 40 H26Z"/></g><g fill="#1c7a4c" opacity=".8"><path d="M50 14 L68 40 H56 L76 66 H24 L44 40 H32Z"/></g><rect x="45" y="92" width="10" height="8" fill="#6b3f22"/></svg><i class="d23b-estrella">★</i>');
    ov.appendChild(arbol);
    const cuenta = el("p", "d23b-cuenta", "0 / 13 luces"); ov.appendChild(cuenta);
    decir("Está oscuro y tiene frío, mi niña. Ayúdame a encender las luces del árbol, toca cada bolita.");
    const orden = LUCES.map((_, i) => i);
    LUCES.forEach(([lx, ly], i) => {
      const b = el("button", "d23b-bola"); b.type = "button"; b.setAttribute("aria-label", "Luz " + (i + 1)); b.style.left = lx * 100 + "%"; b.style.top = ly * 100 + "%"; b.style.setProperty("--c", COL[i % COL.length]); b.style.animationDelay = (i * .15) + "s";
      b.onclick = () => {
        if (b.classList.contains("on")) return; b.classList.add("on"); n++; luz.v = n / LUCES.length; cuenta.textContent = n + " / 13 luces";
        const r = b.getBoundingClientRect(), o = ov.getBoundingClientRect(); for (let k = 0; k < 10; k++) { const a = rnd(0, TAU), s = rnd(30, 120); P.push({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, l: rnd(.7, 1.4), s: rnd(1.4, 2.6), c: rgb(COL[i % COL.length]) }); }
        U.campanita(n % 6); if (navigator.vibrate) navigator.vibrate(15); decir(FR[n - 1]);
        if (n === LUCES.length && !fin) { fin = true; setTimeout(final, 1400); }
      };
      arbol.appendChild(b);
    });
    function final() {
      if (!vivo) return; arbol.classList.add("completo"); U.arpegio(); U.whoosh(); sdd("valery-d23-arbol", "1");
      for (let k = 0; k < 70; k++) { const a = rnd(0, TAU), s = rnd(60, 260); P.push({ x: ov.clientWidth / 2, y: ov.clientHeight * .25, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rnd(1.2, 2.4), s: rnd(1.6, 3.4), c: rgb(pick(COL)) }); }
      cuenta.textContent = "★ el árbol está encendido ★";
      decir("Mira qué bonito quedó, mi niña. Cada luz es algo tuyo que me hace feliz, y todavía me faltaron muchas.");
      setTimeout(() => { if (vivo) FX.granFinal(ov, { e: ["🎄", "⭐", "💡"], titulo: "Nuestro árbol encendido", texto: "Trece luces y ninguna alcanza para todo lo que me haces sentir. Gracias por iluminar mis días, mi niña." }); }, 4500);
    }
  };

  /* ===== INVITADO · Caine y la fábrica de regalos ===== */
  const REG = [["🧣", "Una bufanda para que nunca tengas frío, ni de abrazos."], ["📖", "Un libro lleno de tardes tranquilas contigo."], ["🍫", "Chocolate caliente y tu risa, la mejor mezcla."], ["🧸", "Un peluche que guarde tus ganas de descansar."], ["🎶", "Una canción que suene cuando pienses en mí."], ["💌", "Una carta pequeña que dice: aquí estoy, mi niña."], ["🌟", "Una estrella para tus días difíciles."], ["🏡", "Un hogar chiquito donde siempre cabes."]];
  FX.caineD23 = FX.cainefabricaD23 = function () {
    const ov = U.abrirCapa("d23b fab", "La fábrica de regalos de Caine"), decir = U.narrador(ov), P = [], luz = { v: .6 };
    let vivo = true, n = 0, activo = null; U.alCerrar(() => { vivo = false; });
    bosque(ov, P, luz);
    const cinta = el("div", "d23b-cinta", "<i></i>"), bolsa = el("div", "d23b-trineo", "🛷"), cnt = el("p", "d23b-cuenta", "0 / " + REG.length + " regalos");
    ov.append(cinta, bolsa, cnt);
    decir("¡Pasen, pasen! Soy Caine, y esta es la fábrica de regalos para Valery. Toca cada regalo para envolverlo y mandarlo al trineo.");
    const cola = REG.map((r, i) => i); 
    function suelta() {
      if (!vivo || activo || !cola.length) return; const i = cola.shift(), [em, tx] = REG[i];
      const g = el("button", "d23b-regalo", em); g.type = "button"; g.style.setProperty("--c", COL[i % COL.length]); ov.appendChild(g); activo = g;
      g.onclick = () => {
        g.disabled = true; const L = g.getBoundingClientRect().left; g.style.animation = "none"; g.style.left = L + "px"; g.classList.add("env"); U.campanita(i % 6); decir(tx); n++; cnt.textContent = n + " / " + REG.length + " regalos"; if (navigator.vibrate) navigator.vibrate(20);
        setTimeout(() => { g.classList.add("vuela"); }, 450);
        setTimeout(() => { g.remove(); activo = null; bolsa.classList.add("rebota"); setTimeout(() => bolsa.classList.remove("rebota"), 400); if (n === REG.length) cierre(); else setTimeout(suelta, 700); }, 1300);
      };
    }
    setTimeout(suelta, 1800);
    function cierre() {
      if (!vivo) return; U.arpegio(); bolsa.classList.add("parte"); sdd("valery-d23-caine", "1");
      decir("¡Listo, todo entregado! Día 23 completo 🎄 Mañana es Nochebuena, pero esta noche ya hiciste feliz a quien te quiere.");
      setTimeout(() => { if (vivo) FX.granFinal(ov, { e: ["🎁", "🎀", "🌟"], titulo: "¡Función cumplida!", texto: "Todos los regalos llegaron a su trineo. Y el que más quiero entregarte es mi cariño, hoy y siempre." }); }, 4500);
      for (let k = 0; k < 60; k++) { const a = rnd(0, TAU), s = rnd(50, 220); P.push({ x: ov.clientWidth / 2, y: ov.clientHeight * .5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, l: rnd(1, 2.2), s: rnd(1.5, 3), c: rgb(pick(COL)) }); }
    }
  };
  /* ===== mini-escenas con animación propia (props del día 23 y del día 24, y el invitado Bubble) ===== */
  function mini(clase, aria, o) {
    return function () {
      const ov = U.abrirCapa("d23b mini " + clase, aria), decir = U.narrador(ov), P = [], luz = { v: o.luz == null ? .5 : o.luz };
      let vivo = true, n = 0; U.alCerrar(() => { vivo = false; });
      bosque(ov, P, luz);
      const cnt = el("p", "d23b-cuenta", "0 / " + o.l.length); ov.appendChild(cnt);
      decir(o.intro);
      const cae = () => { if (!vivo) return; const e = el("i", "d23b-cae", pick(o.llueve)); e.style.left = rnd(2, 94) + "%"; e.style.fontSize = rnd(16, 30) + "px"; e.style.animationDuration = rnd(5, 9) + "s"; ov.appendChild(e); setTimeout(() => e.remove(), 9500); };
      const iv = setInterval(cae, 450); U.alCerrar(() => clearInterval(iv));
      const poner = () => {
        if (!vivo || n >= o.l.length) return; const b = el("button", "d23b-obj", o.e[n % o.e.length]); b.type = "button"; b.style.left = rnd(14, 74) + "%"; b.style.top = rnd(24, 54) + "%"; b.setAttribute("aria-label", o.aria || "Toca");
        b.onclick = () => { const r = b.getBoundingClientRect(), q = ov.getBoundingClientRect(); for (let k = 0; k < 14; k++) { const a = rnd(0, TAU), v = rnd(40, 150); P.push({ x: r.left - q.left + r.width / 2, y: r.top - q.top + r.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: rnd(.8, 1.5), s: rnd(1.5, 3), c: rgb(pick(COL)) }); }
          U.campanita(n % 6); if (navigator.vibrate) navigator.vibrate(15); b.classList.add("pop"); setTimeout(() => b.remove(), 350); decir(o.l[n]); n++; cnt.textContent = n + " / " + o.l.length;
          if (n >= o.l.length) { setTimeout(() => { if (!vivo) return; U.arpegio(); decir(o.fin); setTimeout(() => { if (vivo) FX.granFinal(ov, { e: o.e, titulo: aria, texto: o.fin }); }, 2200); }, 2600); } else setTimeout(poner, 900); };
        ov.appendChild(b); };
      setTimeout(poner, 1500);
    };
  }
  FX.nocheD23 = mini("estrellas", "Estrellas fugaces", { e: ["🌠", "⭐", "✨"], llueve: ["❄️", "✨"], luz: .3, intro: "Cae una estrella tras otra, mi niña. Toca cada una y pide un deseo bonito.", fin: "Siete deseos pedidos. Ojalá se cumpla el que más guardas en el corazón.", l: ["Primer deseo: que siempre tengas días tranquilos.", "Segundo: que te sobren motivos para sonreír.", "Tercero: que nunca te falten abrazos.", "Cuarto: que tus metas se acomoden a tu favor.", "Quinto: que siempre tengas con quién reírte.", "Sexto: que cuides tu corazón tanto como cuidas el de los demás.", "Y el séptimo, el mío: que sigamos así, mi bella niña."] });
  FX.galletasD23 = mini("galletas", "Galletas", { e: ["🍪"], llueve: ["❄️"], luz: .8, intro: "Recién salidas del horno. Toca cada galleta.", fin: "Se acabaron, pero el cariño sigue caliente.", l: ["Galleta de risas compartidas.", "Galleta de tardes de estudio.", "Galleta de mensajes de buenas noches.", "Galleta de abrazos largos."] });
  FX.luzD24 = mini("luces", "Luces de Nochebuena", { e: ["💡", "🌟"], llueve: ["✨", "🎄"], luz: 1, intro: "Es Nochebuena, mi niña. Enciende las luces del pueblito, una por una.", fin: "Todo el pueblo brilla. Y la luz más bonita eres tú.", l: ["Esta luz es por tu sonrisa de hoy.", "Esta, por todo lo que lograste este año.", "Esta, por las veces que me cuidaste.", "Esta, porque llegaste hasta la Nochebuena."] });
  FX.galletaD24 = mini("galleta", "Galleta de Nochebuena", { e: ["🍪", "🥛"], llueve: ["❄️", "🍪"], luz: .8, intro: "Leche y galletas para esperar la medianoche. Toca para servirlas.", fin: "Provecho, mi niña. Que esta noche sea dulce.", l: ["Para ti, la más grande: la de chispas de cariño.", "Un vasito de leche tibia, para el frío.", "Y una última galleta, que es para compartir conmigo."] });
  FX.calcetinD24 = mini("calcetin", "Calcetines de Navidad", { e: ["🧦", "🎁"], llueve: ["❄️", "⭐"], luz: .7, intro: "Cuelgo tus calcetines en la chimenea. Toca cada uno para ver qué trae.", fin: "Eso es todo lo que cabía, pero lo mejor no se guarda en un calcetín.", l: ["Un calcetín lleno de paciencia, que te la mereces.", "Otro con muchas risas para el año que viene.", "Y uno lleno de cosas buenas que todavía no te cuento."] });
  FX.campanaD24 = mini("campanas", "Campanas", { e: ["🔔"], llueve: ["❄️", "🎶"], luz: .6, intro: "Suenan las campanas de Nochebuena. Toca cada una.", fin: "Que el sonido de esta noche te acompañe hasta mañana.", l: ["Esta campana suena por la paz.", "Esta suena por la salud.", "Esta por la felicidad.", "Y esta suena por nosotros dos."] });
  FX.bubbleD24 = mini("burbujas", "Burbujas de Bubble", { e: ["🫧"], llueve: ["🫧", "✨"], luz: .5, intro: "¡Hola, Valery, soy Bubble! Revienta mis burbujas, que cada una trae algo para ti. ¡Pop!", fin: "¡Pop pop pop! Feliz Nochebuena de parte de todo el circo.", l: ["¡Pop! Esta burbuja tenía un abrazo.", "¡Pop! Esta tenía una sonrisa.", "¡Pop! Esta era un beso volador.", "¡Pop! Esta tenía un «gracias por existir».", "¡Pop! Y esta era para decirte que eres muy querida."] });
})();