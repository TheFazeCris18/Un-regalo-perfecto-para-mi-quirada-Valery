/* Fondo de la portada: noche morada con un mar de luces */
window.fondoPortada = function (esc) {
  const cv = document.createElement("canvas"); cv.className = "cielo"; esc.prepend(cv);
  const c = cv.getContext("2d"), TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a);
  const estrellas = Array.from({ length: 220 }, () => [Math.random(), Math.random() * .8, az(.3, 1.7), az(0, TAU)]);
  const publico = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.pow(Math.random(), .8), f: az(0, TAU) })).sort((a, b) => a.y - b.y);
  const faroles = Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random(), v: az(.012, .03), s: az(5, 13), f: az(0, TAU) }));
  let W, H, visto = false;
  const luz = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, "transparent"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  requestAnimationFrame(function paso(ms) {
    if (!cv.isConnected) { if (visto) return; } else visto = true;
    const t = ms / 1000, d = Math.min(2, window.devicePixelRatio || 1);
    if (W !== cv.clientWidth || H !== cv.clientHeight) { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; }
    c.setTransform(d, 0, 0, d, 0, 0);
    const f = c.createLinearGradient(0, 0, 0, H); ["#05010f", "#1b0840", "#4a1670", "#8a2a7c", "#1a0426"].forEach((col, i) => f.addColorStop([0, .35, .65, .8, 1][i], col)); c.fillStyle = f; c.fillRect(0, 0, W, H);
    luz(W * (.2 + .05 * Math.sin(t * .2)), H * .25, W * .55, "#7b3cff3a"); luz(W * .82, H * (.45 + .03 * Math.sin(t * .3)), W * .5, "#ff4fb82e"); luz(W * .5, H * .82, W * .7, "#ff9ad544");
    estrellas.forEach(([x, y, r, k]) => { c.fillStyle = `rgba(255,240,255,${.2 + .8 * Math.sin(t * 1.4 + k) ** 2})`; c.beginPath(); c.arc(x * W, y * H, r, 0, TAU); c.fill(); });
    const m = Math.min(W, H) * .07; luz(W * .86, H * .13, m * 3, "#e9c8ff55"); c.fillStyle = "#f6e9ff"; c.beginPath(); c.arc(W * .86, H * .13, m, 0, TAU); c.fill(); c.fillStyle = "#1b0840"; c.beginPath(); c.arc(W * .86 + m * .45, H * .13 - m * .2, m * .9, 0, TAU); c.fill();
    const s = (t % 5) / .9; if (s < 1) { const x = W * (.9 - s * .7), y = H * (.05 + s * .25), g = c.createLinearGradient(x, y, x + 120, y - 45); g.addColorStop(0, "#fff"); g.addColorStop(1, "transparent"); c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 120, y - 45); c.stroke(); }
    faroles.forEach(o => { const y = (((o.y - t * o.v) % 1) + 1) % 1 * H, x = o.x * W + Math.sin(t * .7 + o.f) * 18; luz(x, y, o.s * 3, "#ffb46a55"); c.fillStyle = "#ffd59acc"; c.beginPath(); c.ellipse(x, y, o.s * .55, o.s * .75, 0, 0, TAU); c.fill(); });
    publico.forEach(p => {
      const esc2 = .4 + p.y, x = p.x * W + Math.sin(t * 2 + p.f * .3) * 9 * esc2, y = H * (.83 + p.y * .17);
      c.fillStyle = "#0b0214"; c.beginPath(); c.arc(p.x * W, y + 20 * esc2, 9 * esc2, 0, TAU); c.fill();
      c.strokeStyle = "#2a1140"; c.lineWidth = 2 * esc2; c.beginPath(); c.moveTo(p.x * W, y + 16 * esc2); c.lineTo(x, y); c.stroke();
      luz(x, y, 11 * esc2, "#b46cff99"); c.fillStyle = "#f3dcff"; c.beginPath(); c.arc(x, y, 2.1 * esc2, 0, TAU); c.fill();
    });
    requestAnimationFrame(paso);
  });
};
