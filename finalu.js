/* Final: nuestra galaxia de Año Nuevo */
window.finalUnico = function (ov, fotos) {
  "use strict";
  const TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a);
  const g = document.createElement("div"); g.className = "gf fu"; g.dataset.fuegos = 1; g.innerHTML = "<canvas></canvas>"; ov.appendChild(g);
  const cv = g.firstChild, c = cv.getContext("2d");
  const FRASES = ["Siempre juntos 💕", "Contigo todo brilla ✨", "Eres mi estrella favorita ⭐", "Mi hogar eres tú 🏡", "Te amo con toda el alma 💗", "Mi sueño hecho realidad 🌙", "Gracias por este año 🤍", "Hoy, mañana y siempre 💛", "Mi deseo de medianoche 💫", "2027 a tu lado 🥂", "Mil momentos juntos 📸", "Eres mi paz 🕊️", "Brindo por nuestro amor 🍾", "Te elijo siempre 💍"];
  const NOTAS = [["Gracias por este año", "Gracias por cada risa, cada abrazo y cada día en que me elegiste. Contigo el 2026 valió la pena."], ["Promesas para 2027", "Cuidarte, escucharte, respetarte y celebrar tus sueños como si fueran míos."], ["Mi deseo de medianoche", "Que nunca te falten motivos para sonreír, y que me dejes ser uno de ellos."], ["Un secreto", "Todavía me late fuerte el corazón cuando sé que voy a verte."]];
  const estrellas = Array.from({ length: 1700 }, (_, i) => { const r = Math.pow(Math.random(), 1.6), a = (i % 3) * TAU / 3 + r * 6 + az(-.35, .35); return { x: Math.cos(a) * r, y: az(-.03, .03) * (1.2 - r), z: Math.sin(a) * r, col: r < .18 ? "#fff3d0" : ["#c99bff", "#ff9bd8", "#9fc8ff", "#fff"][i % 4], s: az(.5, 2.1) }; });
  const fondo = Array.from({ length: 260 }, () => [Math.random(), Math.random(), az(.3, 1.5), az(0, TAU)]);
  const corazon = Array.from({ length: 650 }, () => { const t = az(0, TAU), k = Math.pow(Math.random(), .25); return { x: k * Math.sin(t) ** 3, y: -k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16, f: az(0, TAU) }; });
  const flot = [];
  FRASES.forEach((t, i) => flot.push({ t, a: i / FRASES.length * TAU, r: az(.62, 1.05), y: az(-.48, .55), texto: 1 }));
  ["❄️", "🌹", "🧸", "🎁", "💌", "❄️", "🌺", "🔴", "🎁", "❄️", "💌", "🌹"].forEach((t, i) => flot.push({ t, a: i / 12 * TAU + .2, r: az(.5, .85), y: az(-.3, .4), n: i % 4 }));
  const img = fotos.map(r => { const i = new Image(); i.src = r; i.pepito = r === "nueva-3.jpg"; return i; });
  img.forEach((i, k) => flot.push({ im: i, k, a: k * 2.39996, r: [.52, .82, 1.12][k % 3], y: [-.06, .2, .46][k % 3] + az(-.04, .04) }));
  let W, H, giro = 0, previo = null, mov = 0, toques = [], fuegos = [], sig = 0, carta = false, antes = 0;
  const t0 = performance.now();
  cv.style.touchAction = "none";
  cv.onpointerdown = e => { previo = e.clientX; mov = 0; };
  cv.onpointermove = e => { if (previo !== null) { giro += (e.clientX - previo) * .006; mov += Math.abs(e.clientX - previo); previo = e.clientX; } };
  cv.onpointerup = cv.onpointercancel = () => { previo = null; };
  cv.onclick = e => {
    if (mov > 10) return;
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, o = toques.find(p => Math.hypot(p.x - x, p.y - y) < p.r);
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, v = az(60, 170); fuegos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: az(.6, 1.3), h: az(300, 370), e: i % 3 === 0 }); }
    if (!o) return;
    if (o.im) {                                                  /* la foto en grande */
      g.querySelectorAll(".fu-nota").forEach(n => n.remove());
      const d = document.createElement("div"); d.className = "fu-nota foto-g"; d.innerHTML = `<img src="${o.im.src}" alt=""><p>${o.im.pepito ? "Pepito, el que tú bautizaste 💛" : FRASES[o.k % FRASES.length]}</p><button type="button">Cerrar 💜</button>`; g.appendChild(d); d.querySelector("button").onclick = () => d.remove(); return;
    }
    g.querySelectorAll(".fu-nota").forEach(n => n.remove());
    const [t, p] = NOTAS[o.n], d = document.createElement("div"); d.className = "fu-nota"; d.innerHTML = `<b>❄️</b><h3>${t}</h3><p>${p}</p><button type="button">Cerrar 💜</button>`; g.appendChild(d); d.querySelector("button").onclick = () => d.remove();
  };
  function punto(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  (function dibuja(ms) {
    if (!g.isConnected) return; requestAnimationFrame(dibuja);
    const t = Math.max(0, (ms - t0) / 1000), d = Math.min(.05, t - antes); antes = t;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    if (W !== cv.clientWidth || H !== cv.clientHeight) { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    const X = W / 2, Y = H * .46, R = Math.min(W * .62, H * .55);
    if (t < 2.6) {                                              /* viaje de entrada */
      c.fillStyle = "rgba(6,2,18,.3)"; c.fillRect(0, 0, W, H);
      fondo.forEach(([a, b, , f]) => { const ang = a * TAU, q = (b + t * .9) % 1, r1 = q * q * Math.max(W, H), r0 = r1 * .7; c.strokeStyle = `rgba(230,215,255,${q})`; c.lineWidth = q * 2.5; c.beginPath(); c.moveTo(X + Math.cos(ang) * r0, Y + Math.sin(ang) * r0); c.lineTo(X + Math.cos(ang) * r1, Y + Math.sin(ang) * r1); c.stroke(); });
      return;
    }
    const nace = Math.min(1, (t - 2.6) / 2.5), ang = t * .16 + giro;
    const f = c.createRadialGradient(X, Y, 0, X, Y, Math.max(W, H) * .8); f.addColorStop(0, "#3a1560"); f.addColorStop(.45, "#14062b"); f.addColorStop(1, "#03010a"); c.fillStyle = f; c.fillRect(0, 0, W, H);
    fondo.forEach(([a, b, s, k]) => punto(a * W, b * H, s, `rgba(255,245,255,${.2 + .7 * Math.sin(t * 1.5 + k) ** 2})`));
    c.globalCompositeOperation = "lighter";
    ["#ff3fa433", "#4f7bff2e", "#a53cff38", "#ff9a3c22"].forEach((col, i) => { const x = X + Math.cos(t * .11 + i * 1.6) * W * .38, y = H * (.25 + i * .18) + Math.sin(t * .17 + i) * 40, rr = Math.max(W, H) * .32, nb = c.createRadialGradient(x, y, 0, x, y, rr); nb.addColorStop(0, col); nb.addColorStop(1, "transparent"); c.fillStyle = nb; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); });
    [0, 1.7, 3.1].forEach((des, i) => { const q = ((t + des) % 4.2) / .9; if (q > 1) return; const x = W * (1.05 - q * (.7 + i * .2)), y = H * (.04 + i * .17 + q * .2), tr = c.createLinearGradient(x, y, x + 130, y - 40); tr.addColorStop(0, "#fff"); tr.addColorStop(1, "transparent"); c.strokeStyle = tr; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 130, y - 40); c.stroke(); });
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const proyecta = (x, y, z) => { const rx = x * cos - z * sin, rz = x * sin + z * cos, p = 2.4 / (2.4 + rz); return [X + rx * R * p * nace, Y + (y + rz * .3) * R * p * nace, p, rz]; };
    c.globalCompositeOperation = "lighter";
    [.52, .82, 1.12].forEach((rad, k) => { c.strokeStyle = "rgba(230,190,255,.28)"; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, [x, y] = proyecta(Math.cos(a) * rad, [-.06, .2, .46][k], Math.sin(a) * rad); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
    estrellas.forEach(s => { const [x, y, p] = proyecta(s.x, s.y, s.z); c.globalAlpha = .75; punto(x, y, s.s * p, s.col); });
    const n = c.createRadialGradient(X, Y, 0, X, Y, R * .32); n.addColorStop(0, "#fff6dccc"); n.addColorStop(.35, "#ffb8ee55"); n.addColorStop(1, "transparent"); c.globalAlpha = 1; c.fillStyle = n; c.fillRect(X - R, Y - R, R * 2, R * 2);
    const lat = 1 + .07 * Math.pow(Math.max(0, Math.sin(t * 4)), 6), hr = R * .25 * lat * nace, hy = Y - R * .4;
    corazon.forEach(p => { c.globalAlpha = .45 + .5 * Math.sin(t * 3 + p.f) ** 2; punto(X + p.x * hr, hy + p.y * hr, 1.6, "#ff6fc4"); });
    if (t > 5 && (sig -= d) <= 0) { sig = az(.4, 1); const x = az(.1, .9) * W, y = az(.05, .4) * H, h = az(0, 360); for (let i = 0; i < 55; i++) { const a = i / 55 * TAU, v = az(30, 150); fuegos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: az(.7, 1.5), h }); } }
    fuegos = fuegos.filter(p => (p.l -= d) > 0); fuegos.forEach(p => { p.x += p.vx * d; p.y += (p.vy += 45 * d) * d; c.globalAlpha = Math.min(1, p.l); if (p.e) { c.fillStyle = `hsl(${p.h},100%,70%)`; c.font = "18px serif"; c.textAlign = "center"; c.fillText("\u2665\uFE0E", p.x, p.y); } else punto(p.x, p.y, 1.8, `hsl(${p.h},100%,72%)`); });
    c.globalCompositeOperation = "source-over"; toques = [];
    flot.map(o => ({ o, q: proyecta(Math.cos(o.a) * o.r, o.y + Math.sin(t + o.a * 3) * .025, Math.sin(o.a) * o.r) })).sort((a, b) => b.q[3] - a.q[3]).forEach(({ o, q: [x, y, p, z] }) => {
      c.globalAlpha = Math.max(.25, Math.min(1, p * p * .8)) * nace * (o.texto ? Math.max(0, Math.min(1, (y - H * .22) / 40)) : 1);
      if (o.texto) { c.font = `600 ${Math.min(17, 11.5 * p)}px sans-serif`; c.textAlign = "center"; c.fillStyle = "#ffe9fb"; c.shadowColor = "#ff6fd8"; c.shadowBlur = 10; c.fillText(o.t, x, y); c.shadowBlur = 0; }
      else if (o.im) { if (!o.im.naturalWidth) return; const r = R * (o.im.pepito ? .095 : .068) * p, l = Math.min(o.im.naturalWidth, o.im.naturalHeight); punto(x, y, r + 1.5, o.im.pepito ? "#ffd98a" : "#f0d6ff"); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.drawImage(o.im, (o.im.naturalWidth - l) / 2, (o.im.naturalHeight - l) / 2, l, l, x - r, y - r, r * 2, r * 2); c.restore(); if (z < .35) toques.unshift({ x, y, r: Math.max(20, r), im: o.im, k: o.k }); if (o.im.pepito) { c.font = "700 13px sans-serif"; c.textAlign = "center"; c.fillStyle = "#ffe9b0"; c.fillText("Pepito 💛", x, y + r + 15); } }
      else { const s = R * .11 * p; c.font = `${s}px serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.t, x, y); c.textBaseline = "alphabetic"; toques.unshift({ x, y, r: Math.max(24, s * .7), n: o.n }); }
    });
    if (t > 4.5) {                                              /* letras doradas */
      const fase = Math.floor((t - 4.5) / 5) % 3, k = ((t - 4.5) % 5) / 5, txt = [["FELIZ AÑO NUEVO", "2027"], ["TE AMO"], ["VALERY", "mi amor"]][fase];
      c.globalAlpha = Math.min(1, k * 5, (1 - k) * 5); c.textAlign = "center"; c.shadowColor = "#ffb52e"; c.shadowBlur = 22;
      const oro = c.createLinearGradient(0, H * .08, 0, H * .22); oro.addColorStop(0, "#fff7cf"); oro.addColorStop(.5, "#ffd35a"); oro.addColorStop(1, "#c98a12"); c.fillStyle = oro;
      txt.forEach((l, i) => { let s = Math.min(W * .13, 64) * (i ? .9 : 1); c.font = `700 ${s}px "Cormorant Garamond",serif`; const m = c.measureText(l).width; if (m > W * .92) c.font = `700 ${s * W * .92 / m}px "Cormorant Garamond",serif`; c.fillText(l, X, H * .11 + i * s); });
      c.shadowBlur = 0;
    }
    c.globalAlpha = 1;
    if (t > 8) { c.textAlign = "center"; c.font = "600 12px sans-serif"; c.fillStyle = "#fff9"; if (!carta) c.fillText("Desliza para girar · toca las fotos y adornos ✨", X, H - 14); }
    if (t > 22 && !carta) { carta = true; pregunta(); }
  })(t0);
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
