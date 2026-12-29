/* Ramo que se arma desde cero */
window.abrirRamo = function (alTerminar) {
  "use strict";
  const TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a);
  const suave = v => { v = Math.max(0, Math.min(1, v)); return 1 - (1 - v) ** 3; };
  const caja = document.createElement("div"); caja.className = "sobre ramo";
  caja.innerHTML = '<canvas></canvas><div class="pie" hidden><h2>Para ti, mi Valery</h2><p>Flores que nunca se marchitan. Desliza para girarlas.</p><button type="button" class="seguir">Continuar 💜</button></div>';
  document.body.appendChild(caja);
  const cv = caja.querySelector("canvas"), c = cv.getContext("2d"), pie = caja.querySelector(".pie");
  caja.querySelector(".seguir").onclick = () => { caja.remove(); alTerminar(); };
  /* rosa en 12 etapas: del capullo a la flor abierta */
  const ETAPAS = Array.from({ length: 12 }, (_, e) => {
    const ab = e / 11, cv2 = document.createElement("canvas"); cv2.width = cv2.height = 192; const r = cv2.getContext("2d"); r.translate(96, 96);
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .3, L = 62 + 30 * ab; r.fillStyle = "#2c7a3d"; r.beginPath(); r.moveTo(0, 0); r.quadraticCurveTo(Math.cos(a - .5) * L * .6, Math.sin(a - .5) * L * .6, Math.cos(a) * L, Math.sin(a) * L); r.quadraticCurveTo(Math.cos(a + .5) * L * .6, Math.sin(a + .5) * L * .6, 0, 0); r.fill(); }
    const esc = .5 + .5 * ab, total = 26;
    for (let k = 0; k < total; k++) {
      const q = k / total, a = k * 2.39996, d = 44 * (1 - q) * (.35 + .65 * ab), t = (50 - 40 * q) * esc + 6, x = Math.cos(a) * d, y = Math.sin(a) * d, ancho = 1.9 - .5 * ab + q * .5;
      const g = r.createRadialGradient(0, 0, 2, x, y, t + d * .4); g.addColorStop(0, "#36000a"); g.addColorStop(.55, k % 2 ? "#8a0219" : "#a90620"); g.addColorStop(.88, "#cc122d"); g.addColorStop(1, "#f0505f");
      r.shadowColor = "#20000699"; r.shadowBlur = 7; r.fillStyle = g; r.beginPath(); r.arc(x, y, t, a - ancho, a + ancho);
      r.quadraticCurveTo(x * .2, y * .2, x + Math.cos(a - ancho) * t, y + Math.sin(a - ancho) * t); r.fill(); r.shadowBlur = 0;
      r.strokeStyle = "#ffa0a866"; r.lineWidth = 1.4; r.beginPath(); r.arc(x, y, t - 1, a - ancho * .7, a + ancho * .7); r.stroke();
      r.strokeStyle = "#5a001055"; r.lineWidth = .8; for (const v of [-.45, 0, .45]) { r.beginPath(); r.moveTo(x, y); r.lineTo(x + Math.cos(a + v) * t * .8, y + Math.sin(a + v) * t * .8); r.stroke(); }
    }
    r.strokeStyle = "#ff5a6a"; r.lineWidth = 1.6; r.beginPath(); for (let i = 0; i < 70; i++) { const a = i * .22, d = i * .2 * esc; r.lineTo(Math.cos(a) * d, Math.sin(a) * d); } r.stroke();
    if (ab > .7) for (const [x, y] of [[28, -20], [-34, 16]]) { r.fillStyle = "#ffffffcc"; r.beginPath(); r.arc(x, y, 2.6, 0, TAU); r.fill(); }
    return cv2;
  });
  const corazones = Array.from({ length: 12 }, () => ({ x: Math.random(), y: Math.random(), v: az(.03, .07), t: az(14, 26), f: az(0, TAU) }));
  const flor = Array.from({ length: 60 }, () => ({ a: az(0, TAU), d: az(.82, 1.1), h: az(-.08, .2), f: az(0, TAU) }));
  const chispas = Array.from({ length: 110 }, () => ({ a: az(0, TAU), h: Math.random(), v: az(.04, .12) }));
  let fuegos = [], sig = 0, giro = 0, previo = null, antes = 0;
  cv.style.touchAction = "none";
  cv.onpointerdown = e => { previo = e.clientX; };
  cv.onpointermove = e => { if (previo !== null) { giro += (e.clientX - previo) * .012; previo = e.clientX; } };
  cv.onpointerup = cv.onpointerleave = () => { previo = null; };
  const rosas = Array.from({ length: 68 }, (_, i) => ({ d: Math.sqrt((i + .5) / 68), a: i * 2.39996, t: 3 + i * .08, tam: az(.86, 1.18), g: az(0, TAU), hoja: i % 6 === 3 }));
  const polvo = Array.from({ length: 1500 }, () => ({ a: az(0, TAU), h: Math.random(), t: az(0, 1.6), x: az(-1.5, 1.5), y: az(.6, 1.9) }));
  const estrellas = Array.from({ length: 90 }, () => [Math.random(), Math.random(), az(.4, 1.6)]);
  const petalos = Array.from({ length: 45 }, () => ({ x: Math.random(), y: Math.random(), v: az(.03, .1), f: az(0, TAU) }));
  let W, H, R, cx, cy; const t0 = performance.now();
  /* punto del cono: ángulo y altura (0 = borde, 1 = punta) */
  const cono = (a, h) => [cx + Math.cos(a) * R * (1 - .84 * h), cy + Math.sin(a) * R * .4 * (1 - .84 * h) + h * R * 1.45];
  /* hojas de papel curvadas, una sobre otra */
  function envoltorio(frente, rot, al) {
    c.globalAlpha = al;
    [[11, 1.17, -.34, 0, "#4a2a52", "#120a18"], [9, 1.04, -.12, .35, "#2e2233", "#08050c"]].forEach(([n, ancho, alto, fase, luz, sombra], capa) => {
      Array.from({ length: n }, (_, i) => i / n * TAU + fase + rot).filter(a => (Math.sin(a) >= -.12) === frente).sort((a, b) => Math.sin(a) - Math.sin(b)).forEach(a => {
        const p = (d, r, h) => [cx + Math.cos(a + d) * R * r, cy + Math.sin(a + d) * R * r * .4 + h * R];
        const izq = p(-.52, ancho * .98, alto * .25), pico = p(0, ancho * 1.08, alto), der = p(.52, ancho * .98, alto * .25);
        const forma = () => { c.beginPath(); c.moveTo(...p(-.2, .17, 1.22)); c.bezierCurveTo(...p(-.42, .5, .9), ...p(-.6, .86, .42), ...izq); c.quadraticCurveTo(...p(-.3, ancho * 1.02, alto * 1.1), ...pico); c.quadraticCurveTo(...p(.3, ancho * 1.02, alto * .35), ...der); c.bezierCurveTo(...p(.6, .86, .42), ...p(.42, .5, .9), ...p(.2, .17, 1.22)); c.closePath(); };
        const g = c.createLinearGradient(izq[0], izq[1], der[0], der[1] + R * .5), brillo = .5 + .5 * Math.cos(a - 2.3);
        g.addColorStop(0, sombra); g.addColorStop(.3 + brillo * .3, luz); g.addColorStop(1, sombra);
        c.save(); c.shadowColor = "#000b"; c.shadowBlur = 16; c.shadowOffsetY = 5; forma(); c.fillStyle = g; c.fill(); c.restore();
        c.strokeStyle = capa ? "#e9c46a" : "#c9a0e855"; c.lineWidth = R * (capa ? .012 : .006); c.beginPath(); c.moveTo(...izq); c.quadraticCurveTo(...p(-.3, ancho * 1.02, alto * 1.1), ...pico); c.quadraticCurveTo(...p(.3, ancho * 1.02, alto * .35), ...der); c.stroke();
        for (const [d, col] of [[-.18, "#ffffff17"], [.14, "#00000066"]]) { c.strokeStyle = col; c.lineWidth = R * .012; c.beginPath(); c.moveTo(...p(d * .3, .18, 1.2)); c.quadraticCurveTo(...p(d, .66, .66), ...p(d * 1.9, ancho * .95, alto * .5)); c.stroke(); }
      });
    });
    c.globalAlpha = 1;
  }
  function hoja(x, y, l, ang) {
    c.save(); c.translate(x, y); c.rotate(ang + Math.sin(x * .05 + performance.now() / 900) * .06);
    const g = c.createLinearGradient(0, -l * .3, 0, l * .3); g.addColorStop(0, "#5c9a62"); g.addColorStop(.5, "#2c6b3b"); g.addColorStop(1, "#123d22");
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * .25, -l * .38, l * .7, -l * .3, l, 0); c.bezierCurveTo(l * .7, l * .3, l * .25, l * .38, 0, 0); c.fill();
    c.strokeStyle = "#a9d6a066"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(l * .92, 0); for (let k = .2; k < .75; k += .18) { c.moveTo(l * k, 0); c.lineTo(l * (k + .14), -l * .15); c.moveTo(l * k, 0); c.lineTo(l * (k + .14), l * .15); } c.stroke(); c.restore();
  }
  function lazoSaten(t) {
    const g = c.createLinearGradient(-R * .5, -R * .2, R * .5, R * .3);
    ["#7d0316", "#ff3b50", "#a80620", "#ff5c6c", "#8c041b"].forEach((col, i) => g.addColorStop(i / 4, col));
    c.fillStyle = g; c.strokeStyle = "#ff9aa477"; c.lineWidth = 1; c.shadowColor = "#000a"; c.shadowBlur = 10; c.shadowOffsetY = 4;
    const cinta = f => { c.beginPath(); f(); c.closePath(); c.fill(); c.stroke(); };
    [-1, 1].forEach(l => {
      const v = Math.sin(t * 2.2 + l) * R * .06;
      cinta(() => { c.moveTo(0, 0); c.bezierCurveTo(l * R * .12, R * .2, l * R * .16 + v, R * .36, l * R * .24 + v, R * .48); c.lineTo(l * R * .31 + v, R * .42); c.lineTo(l * R * .4 + v, R * .46); c.bezierCurveTo(l * R * .32 + v, R * .34, l * R * .28, R * .16, l * R * .08, -R * .02); });
      cinta(() => { c.moveTo(0, -R * .04); c.bezierCurveTo(l * R * .22, -R * .32, l * R * .58, -R * .26, l * R * .54, -R * .02); c.bezierCurveTo(l * R * .5, R * .18, l * R * .2, R * .14, 0, R * .05); });
      c.fillStyle = "#4d000d99"; cinta(() => { c.moveTo(l * R * .04, 0); c.quadraticCurveTo(l * R * .28, -R * .14, l * R * .42, -R * .05); c.quadraticCurveTo(l * R * .25, R * .01, l * R * .04, R * .03); }); c.fillStyle = g;
    });
    cinta(() => c.ellipse(0, 0, R * .085, R * .11, 0, 0, TAU));
  }
  (function paso(ahora) {
    if (!caja.isConnected) return;
    const t = Math.max(0, (ahora - t0) / 1000) * .62;          /* velocidad: más bajo = más lento */
    const dpr = Math.min(2, window.devicePixelRatio || 1);      /* nitidez en pantallas finas */
    if (W !== cv.clientWidth || H !== cv.clientHeight) { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingQuality = "high";
    const dt = Math.min(.05, t - antes); antes = t;
    R = Math.min(W * .42, H * .25) * (1 + .22 * (1 - suave((t - 6) / 4))); cx = W / 2; cy = H * .42;
    const rot = t * .25 + giro;
    const fondo = c.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, H * .7); fondo.addColorStop(0, `rgb(${20 + 45 * suave((t - 3) / 5)},6,${32 + 30 * suave((t - 3) / 5)})`); fondo.addColorStop(1, "#05030a"); c.fillStyle = fondo; c.fillRect(0, 0, W, H);
    estrellas.forEach(([x, y, s], i) => { c.fillStyle = `rgba(255,255,255,${.3 + .6 * Math.sin(t * 2 + i) ** 2})`; c.fillRect(x * W, y * H, s, s); });
    c.save(); c.shadowColor = "#fff"; c.shadowBlur = 50; c.fillStyle = "#d9d6de"; c.beginPath(); c.arc(W * .2, H * .13, R * .36, 0, TAU); c.fill(); c.shadowBlur = 0; c.fillStyle = "#b9b4c255"; [[-.1, -.05, .1], [.12, .1, .07], [.05, -.16, .05]].forEach(([x, y, s]) => { c.beginPath(); c.arc(W * .2 + x * R, H * .13 + y * R, s * R, 0, TAU); c.fill(); }); c.restore();
    const solido = suave((t - 2.2) / 1.2);
    c.save(); c.translate(cx, cy + R * 1.2); c.rotate(Math.sin(t * 1.1) * .035); c.translate(-cx, -cy - R * 1.2);   /* balanceo */
    envoltorio(false, rot, solido);                       /* parte de atrás */
    if (solido < 1) polvo.forEach(p => {                    /* el viento de partículas lo forma */
      const k = suave((t - p.t) / 1.4), [x, y] = cono(p.a + rot + (1 - k) * 4, p.h);
      c.fillStyle = `rgba(225,220,230,${(1 - solido) * .8})`; c.fillRect(x + (1 - k) * p.x * W, y + (1 - k) * (p.y * H - y) * .5, 2.2, 2.2);
    });
    rosas.map(o => { const a = o.a + rot; return { o, x: Math.cos(a) * o.d, z: Math.sin(a) * o.d }; }).sort((m, n) => m.z - n.z).forEach(({ o, x, z }) => {
      const k = Math.max(0, Math.min(1, (t - o.t) / 2.2)); if (!k) return;
      const sube = suave(k), px = cx + x * R * .9 * (.25 + .75 * sube), fin = cy + z * R * .36 - (1 - o.d * o.d) * R * .55 + Math.sin(t * 2 + o.g) * R * .008, py = fin + (1 - sube) * R * .85, s = R * .46 * o.tam * (.25 + .75 * sube);
      if (k < 1) { c.strokeStyle = "#2c7a3d"; c.lineWidth = R * .018; c.beginPath(); c.moveTo(cx, cy + R * .9); c.quadraticCurveTo(cx, py + R * .3, px, py); c.stroke(); }
      if (o.hoja) { hoja(px, py, s * .85 * sube, o.g); hoja(px, py, s * .7 * sube, o.g + 2.4); }
      c.fillStyle = "#14000866"; c.beginPath(); c.arc(px + s * .04, py + s * .08, s * .34, 0, TAU); c.fill();   /* sombra entre flores */
      c.save(); c.translate(px, py); c.rotate(o.g + (1 - sube) * 1.6); c.drawImage(ETAPAS[Math.round(k * 11)], -s / 2, -s / 2, s, s); c.restore();
      const osc = Math.max(0, x * .22 + z * .1 + o.d * .2 - .08); if (osc) { c.fillStyle = `rgba(25,0,20,${osc})`; c.beginPath(); c.arc(px, py, s * .33, 0, TAU); c.fill(); }
    });
    flor.forEach(f => {                                     /* florecitas blancas */
      const k = suave((t - 6 - f.f * .2) / .8); if (!k) return;
      const a = f.a + rot, x = cx + Math.cos(a) * f.d * R, y = cy + Math.sin(a) * f.d * R * .38 - (1 - f.d * f.d * .7) * R * .5 - f.h * R;
      for (let j = 0; j < 5; j++) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x + Math.cos(j * 1.256) * 3 * k, y + Math.sin(j * 1.256) * 3 * k, 2 * k, 0, TAU); c.fill(); }
      c.fillStyle = "#ffd76a"; c.fillRect(x - 1, y - 1, 2, 2);
    });
    envoltorio(true, rot, solido);                             /* parte de adelante */
    c.globalCompositeOperation = "lighter";
    chispas.forEach(p => {                                  /* espiral dorada */
      const h = (p.h + t * p.v) % 1, a = p.a + t * 1.3 + h * 8, x = cx + Math.cos(a) * R * (1.25 - h * .4), y = cy + R * 1.4 - h * R * 2.5 + Math.sin(a) * R * .25;
      c.fillStyle = `rgba(255,205,90,${suave(t - 2) * Math.sin(h * Math.PI)})`; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill();
    });
    if (t > 8.6 && (sig -= dt) <= 0) {                      /* fuegos en forma de corazón */
      sig = az(.5, 1); const x = az(W * .15, W * .85), y = az(H * .08, H * .35), col = [345, 45, 285][Math.random() * 3 | 0];
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; fuegos.push({ x, y, vx: 6 * 16 * Math.sin(a) ** 3, vy: -6 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)), l: 1.4, col }); }
    }
    fuegos = fuegos.filter(f => (f.l -= dt) > 0);
    fuegos.forEach(f => { f.x += f.vx * dt; f.y += (f.vy + 25) * dt; c.fillStyle = `hsla(${f.col},100%,68%,${Math.min(1, f.l)})`; c.beginPath(); c.arc(f.x, f.y, 2.5, 0, TAU); c.fill(); });
    const brillo = c.createRadialGradient(cx, cy - R * .3, 0, cx, cy - R * .3, R * 2);   /* halo del ramo */
    brillo.addColorStop(0, `rgba(255,150,110,${.2 * suave((t - 4) / 3)})`); brillo.addColorStop(1, "rgba(255,120,120,0)"); c.fillStyle = brillo; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "source-over";
    const lazo = suave((t - 7.8) / 1);
    if (lazo) {
      c.save(); c.translate(cx, cy + R * 1.04); c.scale(lazo, lazo); lazoSaten(t); c.restore();
    }
    c.restore();
    const lluvia = suave((t - 5) / 2);
    petalos.forEach(p => { c.fillStyle = `rgba(255,50,80,${lluvia * .85})`; c.beginPath(); c.ellipse(p.x * W + Math.sin(t + p.f) * 25, ((p.y + t * p.v) % 1) * H, 6, 3.5, t * 2 + p.f, 0, TAU); c.fill(); });
    c.fillStyle = "#ff1f3d"; c.textAlign = "center";      /* corazones rojos */
    corazones.forEach(h => { const y = (((h.y - t * h.v) % 1) + 1) % 1; c.globalAlpha = suave(t - 4) * Math.sin(y * Math.PI); c.font = h.t + "px serif"; c.fillText("\u2665\uFE0E", h.x * W + Math.sin(t * 1.5 + h.f) * 18, y * H); });
    c.globalAlpha = 1;
    if (t > 9.5 && pie.hidden) pie.hidden = false;
    requestAnimationFrame(paso);
  })(t0);
};
