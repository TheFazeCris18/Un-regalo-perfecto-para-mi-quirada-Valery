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
  /* una rosa dibujada una sola vez */
  const rosa = document.createElement("canvas"); rosa.width = rosa.height = 96; const r = rosa.getContext("2d");
  /* pétalos en espiral con borde iluminado */
  for (let k = 0; k < 17; k++) {
    const a = k * 2.4, d = 20 * (1 - k / 17), t = 27 - k * 1.35, x = 48 + Math.cos(a) * d, y = 48 + Math.sin(a) * d;
    const g = r.createRadialGradient(48, 48, 0, x, y, t);
    g.addColorStop(0, "#4a000c"); g.addColorStop(.7, k % 2 ? "#c40a26" : "#e3172f"); g.addColorStop(1, "#ff5566");
    r.fillStyle = g; r.beginPath(); r.arc(x, y, t, a - 2.1, a + 2.1); r.quadraticCurveTo(48, 48, x + Math.cos(a - 2.1) * t, y + Math.sin(a - 2.1) * t); r.fill();
    r.strokeStyle = "#ff8a9555"; r.lineWidth = 1.2; r.beginPath(); r.arc(x, y, t - .8, a - 1.6, a + 1.6); r.stroke();
  }
  const flor = Array.from({ length: 60 }, () => ({ a: az(0, TAU), d: az(.82, 1.1), h: az(-.08, .2), f: az(0, TAU) }));
  const chispas = Array.from({ length: 110 }, () => ({ a: az(0, TAU), h: Math.random(), v: az(.04, .12) }));
  let fuegos = [], sig = 0, giro = 0, previo = null, antes = 0;
  cv.style.touchAction = "none";
  cv.onpointerdown = e => { previo = e.clientX; };
  cv.onpointermove = e => { if (previo !== null) { giro += (e.clientX - previo) * .012; previo = e.clientX; } };
  cv.onpointerup = cv.onpointerleave = () => { previo = null; };
  const rosas = Array.from({ length: 95 }, (_, i) => ({ d: Math.sqrt((i + .5) / 95), a: i * 2.39996, t: 3.2 + i * .045, g: az(0, TAU), hoja: i % 6 === 3 }));
  const polvo = Array.from({ length: 1500 }, () => ({ a: az(0, TAU), h: Math.random(), t: az(0, 1.6), x: az(-1.5, 1.5), y: az(.6, 1.9) }));
  const estrellas = Array.from({ length: 90 }, () => [Math.random(), Math.random(), az(.4, 1.6)]);
  const petalos = Array.from({ length: 45 }, () => ({ x: Math.random(), y: Math.random(), v: az(.03, .1), f: az(0, TAU) }));
  let W, H, R, cx, cy; const t0 = performance.now();
  /* punto del cono: ángulo y altura (0 = borde, 1 = punta) */
  const cono = (a, h) => [cx + Math.cos(a) * R * (1 - .84 * h), cy + Math.sin(a) * R * .4 * (1 - .84 * h) + h * R * 1.45];
  function envoltorio(desde, rot, al) {
    c.globalAlpha = al;
    for (let i = 0; i < 24; i++) {
      const a = desde + i / 24 * Math.PI, b = desde + (i + 1) / 24 * Math.PI;
      c.fillStyle = `hsl(285,20%,${7 + 9 * Math.abs(Math.sin((a + rot) * 9))}%)`; c.beginPath();
      [cono(a, 0), cono(b, 0), cono(b, 1), cono(a, 1)].forEach(p => c.lineTo(...p)); c.fill();
      const m = cono((a + b) / 2, -.15);
      c.fillStyle = "#181019"; c.strokeStyle = "#f2cf63"; c.lineWidth = R * .022; c.beginPath(); c.moveTo(...cono(a, 0)); c.lineTo(...m); c.lineTo(...cono(b, 0)); c.fill(); c.stroke();
    }
    c.globalAlpha = 1;
  }
  (function paso(ahora) {
    if (!caja.isConnected) return;
    const t = Math.max(0, (ahora - t0) / 1000);
    if (W !== cv.clientWidth || H !== cv.clientHeight) { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; }
    const dt = Math.min(.05, t - antes); antes = t;
    R = Math.min(W * .42, H * .25) * (1 + .22 * (1 - suave((t - 6) / 4))); cx = W / 2; cy = H * .42;
    const rot = t * .25 + giro;
    const fondo = c.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, H * .7); fondo.addColorStop(0, `rgb(${20 + 45 * suave((t - 3) / 5)},6,${32 + 30 * suave((t - 3) / 5)})`); fondo.addColorStop(1, "#05030a"); c.fillStyle = fondo; c.fillRect(0, 0, W, H);
    estrellas.forEach(([x, y, s], i) => { c.fillStyle = `rgba(255,255,255,${.3 + .6 * Math.sin(t * 2 + i) ** 2})`; c.fillRect(x * W, y * H, s, s); });
    c.save(); c.shadowColor = "#fff"; c.shadowBlur = 50; c.fillStyle = "#d9d6de"; c.beginPath(); c.arc(W * .2, H * .13, R * .36, 0, TAU); c.fill(); c.shadowBlur = 0; c.fillStyle = "#b9b4c255"; [[-.1, -.05, .1], [.12, .1, .07], [.05, -.16, .05]].forEach(([x, y, s]) => { c.beginPath(); c.arc(W * .2 + x * R, H * .13 + y * R, s * R, 0, TAU); c.fill(); }); c.restore();
    const solido = suave((t - 2.2) / 1.2);
    envoltorio(Math.PI, rot, solido);                       /* parte de atrás */
    if (solido < 1) polvo.forEach(p => {                    /* el viento de partículas lo forma */
      const k = suave((t - p.t) / 1.4), [x, y] = cono(p.a + rot + (1 - k) * 4, p.h);
      c.fillStyle = `rgba(225,220,230,${(1 - solido) * .8})`; c.fillRect(x + (1 - k) * p.x * W, y + (1 - k) * (p.y * H - y) * .5, 2.2, 2.2);
    });
    rosas.map(o => { const a = o.a + rot; return { o, x: Math.cos(a) * o.d, z: Math.sin(a) * o.d }; }).sort((m, n) => m.z - n.z).forEach(({ o, x, z }) => {
      const k = suave((t - o.t) / .8); if (!k) return;
      const px = cx + x * R * .9 + (1 - k) * (z > 0 ? 1 : -1) * W, py = cy + z * R * .36 - (1 - o.d * o.d) * R * .55, s = R * .34 * (.4 + .6 * k);
      if (o.hoja) { c.fillStyle = "#1f6b34"; c.beginPath(); c.ellipse(px + s * .4, py - s * .2, s * .5, s * .2, o.g, 0, TAU); c.fill(); }
      c.save(); c.translate(px, py); c.rotate(o.g + (1 - k) * 8); c.drawImage(rosa, -s / 2, -s / 2, s, s); c.restore();
    });
    flor.forEach(f => {                                     /* florecitas blancas */
      const k = suave((t - 6 - f.f * .2) / .8); if (!k) return;
      const a = f.a + rot, x = cx + Math.cos(a) * f.d * R, y = cy + Math.sin(a) * f.d * R * .38 - (1 - f.d * f.d * .7) * R * .5 - f.h * R;
      for (let j = 0; j < 5; j++) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x + Math.cos(j * 1.256) * 3 * k, y + Math.sin(j * 1.256) * 3 * k, 2 * k, 0, TAU); c.fill(); }
      c.fillStyle = "#ffd76a"; c.fillRect(x - 1, y - 1, 2, 2);
    });
    envoltorio(0, rot, solido);                             /* parte de adelante */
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
    c.globalCompositeOperation = "source-over";
    const lazo = suave((t - 7.8) / 1);
    if (lazo) {
      c.save(); c.translate(cx, cy + R * 1.02); c.scale(lazo, lazo); c.strokeStyle = "#e3132f"; c.lineWidth = R * .09; c.lineCap = "round"; c.shadowColor = "#ff5468"; c.shadowBlur = 16;
      [-1, 1].forEach(l => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * R * .5, -R * .36, l * R * .62, R * .2, 0, 0); c.moveTo(0, 0); c.quadraticCurveTo(l * R * .12, R * .25, l * R * .34, R * .5); c.stroke(); });
      c.restore();
    }
    const lluvia = suave((t - 5) / 2);
    petalos.forEach(p => { c.fillStyle = `rgba(255,50,80,${lluvia * .85})`; c.beginPath(); c.ellipse(p.x * W + Math.sin(t + p.f) * 25, ((p.y + t * p.v) % 1) * H, 6, 3.5, t * 2 + p.f, 0, TAU); c.fill(); });
    if (t > 9.5 && pie.hidden) pie.hidden = false;
    requestAnimationFrame(paso);
  })(t0);
};
