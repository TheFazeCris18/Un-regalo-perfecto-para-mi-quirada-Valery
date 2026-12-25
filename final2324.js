/* Gran final de los cuadritos 23 y 24: los objetos forman un corazón, estalla y aparece la dedicatoria */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el, rnd } = U, TAU = Math.PI * 2;
  FX.granFinal = function (ov, o) {
    if (!ov.isConnected || ov.querySelector(".gf")) return;
    const g = el("div", "gf"), cv = el("canvas"), x = cv.getContext("2d");
    g.appendChild(cv); ov.appendChild(g); U.whoosh();
    const azar = (n, f) => Array.from({ length: n }, f);
    const estrellas = azar(110, () => [Math.random(), Math.random() * .65, rnd(.5, 1.8), rnd(0, TAU)]);
    const nieve = azar(110, () => [Math.random(), Math.random(), rnd(1, 3.5), rnd(.03, .1)]);
    const pinos = azar(16, (_, i) => [i / 15 + rnd(-.02, .02), rnd(.08, .19)]);
    let fugaz = 0;
    function cielo(s, dt) {
      const f = x.createLinearGradient(0, 0, 0, H); ["#040620", "#1a1650", "#5a2a6e", "#c4607a"].forEach((c, i) => f.addColorStop(i / 3, c)); x.fillStyle = f; x.fillRect(0, 0, W, H);
      estrellas.forEach(([a, b, r, k]) => { x.fillStyle = `rgba(255,245,220,${.25 + .75 * Math.sin(s * 1.6 + k) ** 2})`; x.beginPath(); x.arc(a * W, b * H, r, 0, TAU); x.fill(); });
      /* aurora */
      x.globalCompositeOperation = "lighter";
      ["90,255,190", "120,150,255", "255,110,200"].forEach((c, i) => { for (let k = 0; k <= W; k += 9) { const y = H * (.12 + i * .08) + Math.sin(k / 110 + s * .6 + i * 2) * 34, g2 = x.createLinearGradient(0, y - 50, 0, y + 70); g2.addColorStop(0, `rgba(${c},0)`); g2.addColorStop(.5, `rgba(${c},${.07 + .04 * Math.sin(k / 45 + s + i)})`); g2.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g2; x.fillRect(k, y - 50, 9, 120); } });
      x.globalCompositeOperation = "source-over";
      /* luna y estrella fugaz */
      x.save(); x.shadowColor = "#ffe9b0"; x.shadowBlur = 45; x.fillStyle = "#fff3cf"; x.beginPath(); x.arc(W * .15, H * .13, Math.min(W, H) * .055, 0, TAU); x.fill(); x.restore();
      fugaz = (fugaz + dt) % 4; if (fugaz < .9) { const px = W * (1 - fugaz), py = H * (.05 + fugaz * .28), l = x.createLinearGradient(px, py, px + 90, py - 25); l.addColorStop(0, "#fff"); l.addColorStop(1, "#fff0"); x.strokeStyle = l; x.lineWidth = 2.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 90, py - 25); x.stroke(); }
      /* colinas, pinos con luces y nieve */
      const loma = (base, c, k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W + 12; i += 12) x.lineTo(i, H * base + Math.sin(i / 95 + k) * H * .025); x.lineTo(W, H); x.fill(); };
      loma(.83, "#8f86c4", 1);
      pinos.forEach(([a, h], i) => { const px = a * W, b = H * .9, al = H * h; x.fillStyle = "#0d2236"; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(px, b - al + k * al * .2); x.lineTo(px + al * (.18 + k * .07), b - al * .45 + k * al * .22); x.lineTo(px - al * (.18 + k * .07), b - al * .45 + k * al * .22); x.fill(); } x.fillStyle = `hsla(${i * 67 % 360},100%,70%,${.4 + .6 * Math.sin(s * 3 + i) ** 2})`; x.beginPath(); x.arc(px, b - al, 3, 0, TAU); x.fill(); });
      loma(.9, "#e8f0ff", 3);
      nieve.forEach(n => { n[1] = (n[1] + n[3] * dt) % 1; x.fillStyle = "#ffffffcc"; x.beginPath(); x.arc(n[0] * W + Math.sin(s + n[2] * 9) * 12, n[1] * H, n[2], 0, TAU); x.fill(); });
    }
    let vivo = true, W = 0, H = 0, ult = performance.now(), sig = 0, P = [], boom = false;
    U.alCerrar(() => { vivo = false; });
    /* 1. los objetos del cuadrito vuelan y arman un corazón */
    const N = 24, iconos = [];
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU, e = el("i", "gf-ic", o.e[i % o.e.length]);
      e.style.setProperty("--x", (16 * Math.sin(a) ** 3 * 2.4) + "vmin");
      e.style.setProperty("--y", (-(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 2.4) + "vmin");
      e.style.setProperty("--ix", rnd(-70, 70) + "vw"); e.style.setProperty("--iy", rnd(-70, 70) + "vh");
      e.style.animationDelay = i * .07 + "s"; g.appendChild(e); iconos.push(e);
      setTimeout(() => { if (vivo && i % 3 === 0) U.campanita(i % 6); }, i * 70);
    }
    const chispas = (cx, cy, n) => { const h = rnd(0, 360); for (let i = 0; i < n; i++) { const a = i / n * TAU, v = rnd(60, 220); P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(1, 1.9), h: h + rnd(-25, 25) }); } };
    (function paso(t) {
      if (!vivo || !g.isConnected) return; requestAnimationFrame(paso);
      const dt = Math.min(.05, (t - ult) / 1000) || 0; ult = t;
      if (cv.clientWidth !== W || cv.clientHeight !== H) { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; }
      cielo(t / 1000, dt);
      if (boom && (sig -= dt) <= 0) { sig = rnd(.5, 1); chispas(rnd(W * .1, W * .9), rnd(H * .08, H * .45), 40); }
      P = P.filter(p => (p.l -= dt) > 0);
      P.forEach(p => { p.vy += 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.fillStyle = `hsla(${p.h},100%,70%,${Math.min(p.l, 1)})`; x.beginPath(); x.arc(p.x, p.y, 3, 0, TAU); x.fill(); x.globalAlpha = .3; x.beginPath(); x.arc(p.x - p.vx * .06, p.y - p.vy * .06, 5, 0, TAU); x.fill(); x.globalAlpha = 1; });
    })(ult);
    /* 2. estallido y 3. dedicatoria */
    setTimeout(() => {
      if (!vivo) return; boom = true; U.arpegio(); if (navigator.vibrate) navigator.vibrate([40, 60, 90]);
      iconos.forEach(e => e.classList.add("fuera")); chispas(W / 2, H / 2, 110);
      const c = el("div", "gf-carta", `<div class="gf-em">${o.e[0]}</div><h3>${o.titulo}</h3><p></p><button type="button" class="gf-b" hidden>Guardar en mi corazón 💗</button>`);
      g.appendChild(c);
      /* guirnalda de luces y lluvia de corazones */
      const luces = el("div", "gf-luces"); for (let k = 0; k < 14; k++) { const l = el("i"); l.style.cssText = `--c:hsl(${k * 67 % 360} 100% 68%);top:${Math.sin(k / 13 * Math.PI * 3) ** 2 * 18}px;animation-delay:${k * .13}s`; luces.appendChild(l); } g.appendChild(luces);
      const lluvia = setInterval(() => { const h = el("i", "gf-cae", ["💗", "✨", o.e[0]][Math.random() * 3 | 0]); h.style.left = rnd(0, 94) + "%"; g.insertBefore(h, c); setTimeout(() => h.remove(), 5000); }, 350);
      U.alCerrar(() => clearInterval(lluvia));
      const p = c.querySelector("p"), b = c.querySelector("button"); let i = 0;
      const iv = setInterval(() => { p.textContent = o.texto.slice(0, ++i); if (i >= o.texto.length) { clearInterval(iv); b.hidden = false; } }, 32);
      U.alCerrar(() => clearInterval(iv));
      b.onclick = () => { const s = ov.querySelector(".d6-x"); if (s) s.click(); };
    }, 3600);
  };
})();
