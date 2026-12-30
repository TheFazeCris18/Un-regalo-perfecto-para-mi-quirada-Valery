/* Rosa que brota al tocar el ramo y viaje espacial a 2026 */
(function () {
  const TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a);
  /* rosa dibujada una vez */
  const rc = document.createElement("canvas"); rc.width = rc.height = 360; const r = rc.getContext("2d"); r.translate(180, 180);
  for (let k = 0; k < 34; k++) {
    const q = k / 34, a = k * 2.39996, d = 62 * (1 - q), t = 104 - 84 * q, x = Math.cos(a) * d, y = Math.sin(a) * d, w = 1.5 + q * .8;
    const g = r.createRadialGradient(0, 0, 4, x, y, t + d * .5); g.addColorStop(0, "#3a000b"); g.addColorStop(.55, k % 2 ? "#99031f" : "#bd0828"); g.addColorStop(.88, "#e71b39"); g.addColorStop(1, "#ff7482");
    r.shadowColor = "#1a0004bb"; r.shadowBlur = 14; r.fillStyle = g; r.beginPath(); r.arc(x, y, t, a - w, a + w); r.quadraticCurveTo(x * .2, y * .2, x + Math.cos(a - w) * t, y + Math.sin(a - w) * t); r.fill();
    r.shadowBlur = 0; r.strokeStyle = "#ffb0b877"; r.lineWidth = 2; r.beginPath(); r.arc(x, y, t - 2, a - w * .75, a + w * .75); r.stroke();
  }
  const ROSA = rc.toDataURL();
  const flor = `<svg viewBox="0 0 200 320"><path class="tallo" d="M100 110C86 180 118 235 100 315" fill="none" stroke="#2f8a45" stroke-width="9" stroke-linecap="round" pathLength="1"/><g class="hojas" fill="#3fae5c"><path d="M99 215C50 215 32 188 30 172c40-10 66 12 69 43z"/><path d="M106 250c48 0 68-25 70-43-42-8-68 14-70 43z"/></g><image class="cabeza" href="${ROSA}" x="10" y="10" width="180" height="180"/></svg>`;

  function viaje(t) {
    const cv = document.createElement("canvas"), c = cv.getContext("2d"); cv.className = "warp"; t.prepend(cv);
    const S = Array.from({ length: 420 }, () => ({ a: az(0, TAU), z: Math.random(), h: [285, 320, 210, 45][Math.random() * 4 | 0] }));
    let antes = performance.now();
    (function paso(ms) {
      if (!cv.isConnected) return; requestAnimationFrame(paso);
      const d = Math.min(.05, Math.max(0, (ms - antes) / 1000)); antes = ms; const s = ms / 1000;
      if (cv.width !== cv.clientWidth || cv.height !== cv.clientHeight) { cv.width = cv.clientWidth; cv.height = cv.clientHeight; }
      const W = cv.width, H = cv.height, X = W / 2, Y = H / 2, M = Math.hypot(X, Y);
      c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(6,0,20,.3)"; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) { const a = s * .5 + i * 2.1, x = X + Math.cos(a) * W * .25, y = Y + Math.sin(a) * H * .2, g = c.createRadialGradient(x, y, 0, x, y, M * .6); g.addColorStop(0, ["#7b2cbf22", "#ff2f9222", "#2f6bff22"][i]); g.addColorStop(1, "transparent"); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      for (let brazo = 0; brazo < 4; brazo++) for (let i = 0; i < 60; i++) { const q = i / 60, a = brazo * TAU / 4 + q * 5 + s * .9, R = q * M * .75; c.fillStyle = `hsla(${270 + q * 70},100%,72%,${.5 * (1 - q)})`; c.beginPath(); c.arc(X + Math.cos(a) * R, Y + Math.sin(a) * R * .65, 1 + q * 3, 0, TAU); c.fill(); }
      S.forEach(p => { const z0 = p.z; p.z += d * (.25 + p.z * .9); if (p.z > 1) { p.z = .02; p.a = az(0, TAU); return; } const r0 = z0 * z0 * M, r1 = p.z * p.z * M; c.strokeStyle = `hsla(${p.h},100%,78%,${p.z})`; c.lineWidth = p.z * 3; c.beginPath(); c.moveTo(X + Math.cos(p.a) * r0, Y + Math.sin(p.a) * r0); c.lineTo(X + Math.cos(p.a) * r1, Y + Math.sin(p.a) * r1); c.stroke(); });
      const nucleo = c.createRadialGradient(X, Y, 0, X, Y, 90 + Math.sin(s * 4) * 18); nucleo.addColorStop(0, "#fff9"); nucleo.addColorStop(.4, "#e59bff55"); nucleo.addColorStop(1, "transparent"); c.fillStyle = nucleo; c.fillRect(0, 0, W, H);
    })(antes);
  }

  new MutationObserver(() => {
    const p = document.querySelector(".petalo:not(.rosa)");
    if (p) {
      p.classList.add("rosa"); p.querySelector("i").innerHTML = flor;
      for (let i = 0; i < 22; i++) { const e = document.createElement("b"), a = i / 22 * TAU, v = az(90, 190); e.textContent = i % 3 ? "✦" : "♥"; e.style.cssText = `--x:${Math.cos(a) * v}px;--y:${Math.sin(a) * v}px;animation-delay:${.7 + az(0, .25)}s`; p.appendChild(e); }
    }
    const t = document.querySelector(".tunel:not(.listo)");
    if (t) { t.classList.add("listo"); viaje(t); }
  }).observe(document.body, { childList: true, subtree: true });
})();
