/* Final: nuestra galaxia de Año Nuevo */
window.finalUnico = function (ov, fotos) {
  "use strict";
  const TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a);
  const g = document.createElement("div"); g.className = "gf fu"; g.dataset.fuegos = 1; g.innerHTML = "<canvas></canvas>"; ov.appendChild(g);
  const cv = g.firstChild, c = cv.getContext("2d");
  const FRASES = ["Aquí empieza mi parte favorita: tú", "Guardé este instante para volver a quererlo", "Tu ternura me desarma sin que lo notes", "Eres la dulzura que le faltaba a mis días", "Mírate: así de bonita te ve mi corazón", "Quiero cuidar esa sonrisa como algo sagrado", "En ti encontré un cariño que abriga", "Cada gesto tuyo me enseña a querer mejor", "Si pudiera, abrazaría este recuerdo", "Tienes la magia de volver especial lo sencillo", "Mi alma descansa cuando te piensa", "Qué suave se siente la vida contigo", "Te llevo en el pecho como una canción", "No hay versión de ti que no me enamore", "Tu nombre me sabe a hogar", "Ese día mi amor creció otro poquito", "Gracias por regalarme tu tiempo", "Eres mi pedacito de cielo en la tierra", "Me derrito cuando eres tú sin intentarlo", "Quiero ser el lugar donde te sientas segura", "Tus ojos cuentan historias que quiero escuchar", "Contigo aprendí que el amor también es calma", "Eres el detalle más lindo de mi año", "Mi cariño te sigue a donde vayas", "Hay besos que aún te debo, y los pienso", "Cuánta paz cabe en una tarde contigo", "Ojalá sientas lo mucho que te valoro", "Eres mi ternura favorita", "De tu mano, lo difícil pesa menos", "Me gustas en silencio y a carcajadas", "Qué orgullo decir que te quiero", "Tu alegría es mi recompensa", "Por ti vale la pena esperar y cuidar", "Eres poema aunque yo no sepa escribirlo", "Mi deseo es verte florecer", "Te amo con paciencia y sin condiciones", "Un minuto a tu lado endulza la semana", "Qué bonito coincidir en esta vida", "Tu abrazo me devuelve las fuerzas", "Eres la razón de mi sonrisa distraída", "Prometo tratarte siempre con delicadeza", "Te admiro más de lo que alcanzo a decir", "Contigo, hasta el cansancio se siente bonito", "Mi amor por ti no necesita ocasión", "Eres el regalo que no sabía pedir", "Que nunca te falte mi mano", "Te elijo con el corazón entero", "Lo nuestro se cuida con amor, y lo cuidaré", "Gracias por existir, mi niña hermosa", "Y esta historia recién comienza: te amo"];
  const SUSURROS = ["Ven, mira lo que guardé para ti", "Despacito, cada recuerdo tiene su momento", "Eres mi galaxia entera", "Aquí todo gira alrededor de ti", "Mi amor cabe en este universo y sobra", "Toca un cofre, mi vida", "Cada lucecita es un te quiero", "Qué bonito es soñarte", "Tú le das color a mi cielo", "Te quiero hasta la última estrella"];
  const fondo = Array.from({ length: 140 }, () => [Math.random(), Math.random(), az(.4, 1.6), az(0, TAU)]);
  const galaxia = Array.from({ length: 450 }, (_, i) => { const r = Math.pow(Math.random(), 1.5); return { r, a: (i % 3) * TAU / 3 + r * 6 + az(-.3, .3), col: ["#c99bff", "#ff9bd8", "#9fc8ff", "#fff"][i % 4], s: az(1, 2.6) }; });
  let n = 0, carta = false, W, H, antes = 0;
  g.insertAdjacentHTML("beforeend", '<h2 class="fu-oro">Nuestro universo</h2><p class="fu-susurro"></p><div class="fu-cajas">' + Array.from({ length: 6 }, (_, i) => `<button type="button" style="animation-delay:${i * .25}s,${-i * .5}s" aria-label="Abrir un recuerdo">💌</button>`).join("") + '</div><p class="fu-cuenta">Toca un cofre 💌 para abrir un recuerdo · desliza para girar</p><button type="button" class="fu-ir" hidden>Tengo una pregunta para ti 💍</button>');
  const oro = g.querySelector(".fu-oro"), susurro = g.querySelector(".fu-susurro"), cuenta = g.querySelector(".fu-cuenta"), ir = g.querySelector(".fu-ir");
  let s = 0, o = 0;
  const TITULOS = ["Nuestro universo", "Te amo", "Feliz Año Nuevo 2027", "Valery, mi amor"];
  const gira = () => {
    if (!g.isConnected) return;
    susurro.textContent = s < SUSURROS.length ? SUSURROS[s++] : ""; susurro.classList.remove("ve"); void susurro.offsetWidth; susurro.classList.add("ve");
    oro.textContent = TITULOS[o++ % TITULOS.length]; oro.classList.remove("ve"); void oro.offsetWidth; oro.classList.add("ve");
    setTimeout(gira, 4600);
  };
  gira();
  const terminar = () => { if (carta) return; carta = true; g.querySelectorAll(".fu-nota,.fu-cajas,.fu-cuenta,.fu-susurro").forEach(e => e.remove()); ir.remove(); pregunta(); };
  ir.onclick = terminar;
  g.querySelectorAll(".fu-cajas button").forEach(b => b.onclick = () => {
    if (n >= fotos.length) return terminar();
    const i = n++, pepito = fotos[i] === "nueva-3.jpg";
    const d = document.createElement("div"); d.className = "fu-nota foto-g";
    d.innerHTML = `<img src="${fotos[i]}" alt=""><p>${pepito ? "Pepito, el pequeño que tú bautizaste con tanto cariño" : FRASES[i]} 💗</p><small>${n} de ${fotos.length}</small><br><button type="button">Guardar en mi corazón 💜</button>`;
    g.appendChild(d);
    d.querySelector("button").onclick = () => { d.remove(); cuenta.textContent = `Llevas ${n} de ${fotos.length} recuerdos`; if (n >= 3) ir.hidden = false; if (n >= fotos.length) terminar(); };
  });
  /* brillos dibujados una sola vez: se ven intensos y pesan poco */
  const brillo = col => { const k = document.createElement("canvas"); k.width = k.height = 128; const q = k.getContext("2d"), r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, col); r.addColorStop(1, "transparent"); q.fillStyle = r; q.fillRect(0, 0, 128, 128); return k; };
  const nubes = ["#ff3fa466", "#4f7bff55", "#a53cff66", "#ff9a3c44"].map(brillo), nucleo = brillo("#fff4dcee"), rosado = brillo("#ff9bd855");
  const brazos = Array.from({ length: 1100 }, (_, i) => { const r = Math.pow(Math.random(), 1.6), a = (i % 4) * TAU / 4 + r * 5.5 + az(-.3, .3); return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: az(-.04, .04) * (1.1 - r), col: r < .2 ? "#fff1cc" : ["#d3a8ff", "#ff93d4", "#8fc4ff", "#ffffff"][i % 4], s: az(1, 2.8) }; });
  const corazon = Array.from({ length: 380 }, () => { const t = az(0, TAU), k = Math.pow(Math.random(), .25); return { x: k * Math.sin(t) ** 3, y: -k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16, f: az(0, TAU) }; });
  let giro = 0, previo = null, chispas = [], inicio = 0;
  cv.style.touchAction = "none";
  cv.onpointerdown = e => { previo = e.clientX; const b = cv.getBoundingClientRect(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, v = az(50, 150); chispas.push({ x: e.clientX - b.left, y: e.clientY - b.top, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: az(.5, 1) }); } };
  cv.onpointermove = e => { if (previo !== null) { giro += (e.clientX - previo) * .007; previo = e.clientX; } };
  cv.onpointerup = cv.onpointercancel = () => { previo = null; };
  /* todo lo que gira se dibuja una sola vez y luego solo se mueve: así no se traba */
  const sello = (w, h, pinta) => { const k = document.createElement("canvas"); k.width = w; k.height = h; const q = k.getContext("2d"); q.textAlign = "center"; q.textBaseline = "middle"; pinta(q, w / 2, h / 2); return k; };
  const texto = t => sello(520, 70, (q, x, y) => { q.font = "700 30px sans-serif"; q.shadowColor = "#ff5fd0"; q.shadowBlur = 14; q.fillStyle = "#fff0fb"; q.fillText(t, x, y, 500); });
  const emoji = e => sello(120, 120, (q, x, y) => { q.font = "84px serif"; q.shadowColor = "#ffd98a"; q.shadowBlur = 16; q.fillText(e, x, y + 4); });
  const cofre = sello(130, 130, (q, x, y) => { const l = q.createLinearGradient(0, 0, 130, 130); l.addColorStop(0, "#8a2fd0"); l.addColorStop(1, "#ff4f9a"); q.shadowColor = "#ffd98a"; q.shadowBlur = 18; q.fillStyle = l; q.beginPath(); q.roundRect ? q.roundRect(18, 18, 94, 94, 22) : q.rect(18, 18, 94, 94); q.fill(); q.shadowBlur = 0; q.strokeStyle = "#ffd98a"; q.lineWidth = 4; q.stroke(); q.font = "52px serif"; q.fillText("💌", x, y + 4); });
  const gira3d = [];
  ["Siempre juntos 💕", "Contigo todo brilla ✨", "Eres mi estrella favorita ⭐", "Mi hogar eres tú 🏡", "Te amo con toda el alma 💗", "Mi sueño hecho realidad 🌙", "Gracias por este año 🤍", "Hoy, mañana y siempre 💛", "Mi deseo de medianoche 💫", "2027 a tu lado 🥂", "Eres mi paz 🕊️", "Te elijo siempre 💍"].forEach((t, i, l) => gira3d.push({ img: texto(t), a: i / l.length * TAU, r: .75 + (i % 3) * .2, y: [-.34, .12, .42, -.12][i % 4], w: .62 }));
  ["❄️", "🧸", "🌹", "🎁", "❄️", "🌺", "🔴", "⭐", "❄️", "🌹", "🧸", "🎁"].forEach((e, i) => gira3d.push({ img: emoji(e), a: i / 12 * TAU + .26, r: .55 + (i % 4) * .18, y: [.02, -.2, .26, .36][i % 4], w: .17 }));
  for (let i = 0; i < 8; i++) gira3d.push({ img: cofre, a: i / 8 * TAU, r: .72, y: .24 + (i % 2) * .09, w: .2, cofre: true });
  let tocables = [], recorrido = 0;
  cv.addEventListener("pointerdown", () => { recorrido = 0; });
  cv.addEventListener("pointermove", e => { if (previo !== null) recorrido += Math.abs(e.movementX) + Math.abs(e.movementY); });
  cv.addEventListener("click", e => {
    if (recorrido > 14) return;
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (tocables.some(p => Math.hypot(p.x - x, p.y - y) < p.r)) { const caja = g.querySelector(".fu-cajas button"); if (caja) caja.click(); }
  });
  (function dibuja(ms) {
    if (!g.isConnected) return; requestAnimationFrame(dibuja);
    if (ms - antes < 32 || g.querySelector(".fu-nota")) return;                /* 30 cuadros; en pausa con una foto abierta */
    const d = Math.min(.05, (ms - antes) / 1000); antes = ms; inicio = inicio || ms;
    if (W !== cv.clientWidth || H !== cv.clientHeight) { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; }
    const t = (ms - inicio) / 1000, X = W / 2, Y = H * .47, R = Math.min(W * .6, H * .5), nace = 1 - Math.pow(1 - Math.min(1, t / 3), 3);
    const luz = (img, x, y, r) => c.drawImage(img, x - r, y - r, r * 2, r * 2);
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.fillStyle = "#07021a"; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "lighter";
    nubes.forEach((n, i) => luz(n, X + Math.cos(t * .13 + i * 1.6) * W * .36, H * (.2 + i * .2) + Math.sin(t * .2 + i) * 40, Math.max(W, H) * .33));
    fondo.forEach(([a, b, r, k]) => { c.globalAlpha = .3 + .7 * Math.sin(t * 1.5 + k) ** 2; c.fillStyle = "#fff"; c.fillRect(a * W, b * H, r, r); });
    const ang = t * .22 + giro, cos = Math.cos(ang), sin = Math.sin(ang);
    c.globalAlpha = .9;
    brazos.forEach(p => { const rx = p.x * cos - p.z * sin, rz = p.x * sin + p.z * cos, k = 2.4 / (2.4 + rz); c.fillStyle = p.col; c.fillRect(X + rx * R * k * nace, Y + (p.y + rz * .34) * R * k * nace, p.s * k, p.s * k); });
    c.globalAlpha = 1; luz(nucleo, X, Y, R * (.3 + .02 * Math.sin(t * 3)) * nace);
    const lat = 1 + .1 * Math.pow(Math.max(0, Math.sin(t * 4)), 6), hr = R * .2 * lat * nace, hy = Y - R * .46;
    luz(rosado, X, hy, hr * 2);
    c.fillStyle = "#ff74c8"; corazon.forEach(p => { c.globalAlpha = .45 + .55 * Math.sin(t * 3 + p.f) ** 2; c.fillRect(X + p.x * hr, hy + p.y * hr, 2.4, 2.4); });
    [0, 1.9, 3.3].forEach((des, i) => { const q = ((t + des) % 4) / .8; if (q > 1) return; const x = W * (1.05 - q * (.7 + i * .2)), y = H * (.05 + i * .18 + q * .2); c.globalAlpha = 1 - q; c.strokeStyle = "#fff"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 110, y - 34); c.stroke(); luz(nucleo, x, y, 14); });
    c.fillStyle = "#ffd1ec"; chispas = chispas.filter(p => (p.l -= d) > 0); chispas.forEach(p => { p.x += p.vx * d; p.y += (p.vy += 60 * d) * d; c.globalAlpha = Math.min(1, p.l); c.fillRect(p.x, p.y, 3.4, 3.4); });
    /* frases, adornos y cofres girando con la galaxia */
    c.globalCompositeOperation = "source-over"; tocables = [];
    const vuelta = t * .26 + giro;
    gira3d.map(o => ({ o, z: Math.sin(o.a + vuelta) * o.r })).sort((a, b) => b.z - a.z).forEach(({ o, z }) => {
      const k = 2.4 / (2.4 + z), x = X + Math.cos(o.a + vuelta) * o.r * R * k * nace, y = Y + (o.y + z * .22) * R * k * nace, w = R * o.w * k * (o.cofre ? 1 : nace), h = w * o.img.height / o.img.width;
      let alfa = Math.max(.3, Math.min(1, k * k * .85));
      if (!o.cofre) alfa *= Math.max(0, Math.min(1, (y - H * .2) / 50));      /* el título queda despejado */
      c.globalAlpha = alfa; c.drawImage(o.img, x - w / 2, y - h / 2, w, h);
      if (o.cofre && !carta) tocables.push({ x, y, r: Math.max(26, w * .45) });
    });
    c.globalAlpha = 1;
  })(0);
  function pregunta() {
    g.insertAdjacentHTML("beforeend", '<div class="fu-carta"><h3>¿Pasas el 2027 conmigo?</h3><p>Entre todas las estrellas, mi corazón te eligió a ti. Déjame quererte bonito todo el año que viene.</p><button type="button" class="gf-b">Sí, quiero 💜</button></div>');
    g.querySelector(".gf-b").onclick = () => {
      const caja = g.querySelector(".fu-carta");
      caja.innerHTML = '<h3>Ahora te leo yo, mi amor 💌</h3><p>Escribe todo lo que sientes en este momento.</p><textarea rows="4" placeholder="Mi amor, yo siento que…"></textarea><button type="button" class="gf-b">Enviar mi mensaje 💜</button>';
      const area = caja.querySelector("textarea");
      caja.querySelector("button").onclick = () => {
        if (!area.value.trim()) return area.focus();
        window.open("https://wa.me/?text=" + encodeURIComponent("Sí, quiero pasar el 2027 contigo 💜\n\n" + area.value.trim()), "_blank", "noopener");
      };
    };
  }
};
