/* DÍA 6 · fondos de pantalla y efectos extra para los cuadraditos (se carga después de dia6.js).
 * Añade a cada animación un fondo propio y un lienzo con partículas (corazones, pétalos, brasas, estrellas, confeti, ondas). */
(function () {
  "use strict";
  const FX = window.ValeryFX; if (!FX) return;
  const TAU = Math.PI * 2, REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0];
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const COLS = ["#ffd98a", "#ff8fc7", "#fff4dd", "#9fe9ff", "#c3a6ff", "#ffb86b"], RAY = ["#ff4d6d", "#ff9a3c", "#ffe14d", "#5ee08a", "#4dc9ff", "#6a7bff", "#c06bff"];
  const ROSAS = ["#ff8fb8", "#ffb3cf", "#ff6f9f", "#ffd1e1"], FUEGO = ["#ffd36b", "#ff9a3c", "#fff4dd"];

  /* ---------- fondos ---------- */
  const bombillas = () => { let h = ""; for (let i = 0; i < 14; i++) h += `<u style="--x:${((i + .5) / 14 * 100).toFixed(1)}%;--y:${(6 + Math.sin((i % 7) / 6 * Math.PI) * 18).toFixed(0)}px;--c:${COLS[i % 6]};--d:${(i * .27).toFixed(2)}s"></u>`; return h; };
  const pasto = () => { let p = ""; for (let i = 0; i < 90; i++) { const x = i * 11.2 + rnd(-4, 4), h = rnd(40, 120), b = rnd(-18, 18); p += `<path d="M${x.toFixed(0)} 200Q${(x + b * .3).toFixed(0)} ${(200 - h * .6).toFixed(0)} ${(x + b).toFixed(0)} ${(200 - h).toFixed(0)}Q${(x + b * .4 + 3).toFixed(0)} ${(200 - h * .55).toFixed(0)} ${(x + 5).toFixed(0)} 200Z"/>`; } return `<svg class="gr" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">${p}</svg>`; };
  const facetas = () => { let h = ""; for (let i = 0; i < 8; i++) h += `<u class="ft" style="--x:${rnd(2, 90).toFixed(0)}%;--y:${rnd(4, 80).toFixed(0)}%;--s:${rnd(40, 120).toFixed(0)}px;--d:${rnd(5, 10).toFixed(1)}s;--r:${rnd(-40, 40).toFixed(0)}deg"></u>`; return h; };
  const BG = {
    cajaLuz: ["caja", '<i class="st"></i><i class="st b"></i><i class="au"></i><i class="au two"></i><i class="rg"></i><i class="fl"></i>'],
    velas: ["velas", () => '<i class="wl"></i><i class="vn"><b class="mn"></b></i><i class="cu l"></i><i class="cu r"></i><div class="gl">' + bombillas() + '</div><i class="ms"></i><i class="lz"></i><i class="vg"></i>'],
    tarjetas: ["tarj", '<i class="wp"></i><i class="sp"></i><i class="cu l"></i><i class="cu r"></i><i class="tb"></i><i class="vg"></i>'],
    luciernagas: ["luci", () => '<i class="im"></i><i class="mo"></i><i class="fg"></i><i class="fg b"></i>' + pasto() + '<i class="vg"></i>'],
    prisma: ["pris", () => '<i class="cv"></i><i class="sp"></i>' + facetas() + '<i class="fz"></i>']
  };

  /* ---------- motor de partículas extra ---------- */
  function motor(ov, tema) {
    const cv = el("canvas", "d6-fx2"); ov.appendChild(cv); const cx = cv.getContext("2d"); let W = 0, H = 0, dpr = 1;
    const med = () => { dpr = Math.min(window.devicePixelRatio || 1, 2); W = ov.clientWidth; H = ov.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
    med(); window.addEventListener("resize", med);
    const P = [];
    const add = (o) => { if (P.length < 650) P.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 1, s: 4, c: "#fff", sh: "c", rot: 0, vr: 0, dr: .99, al: 1, glow: true, sw: 0, ph: rnd(0, TAU) }, o, { m: o.life || 1 })); };
    const M = {
      add, W: () => W, H: () => H,
      burst(x, y, n, sh, cols, v, g, s, life) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), sp = rnd(.25, 1) * v; add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: g || 0, sh, c: pick(cols), s: rnd(s * .6, s * 1.3), life: rnd(.6, 1) * (life || 1.6), vr: rnd(-6, 6), glow: sh === "c" || sh === "s" }); } },
      ring(x, y, c, R) { add({ sh: "ring", x, y, R: R || 120, c: c || "#fff", life: .9, dr: 1, al: .85 }); },
      lluvia(sh, cols, n, s) { for (let i = 0; i < n; i++) add({ x: rnd(0, W), y: -10 - rnd(0, H * .4), vx: rnd(-15, 15), vy: rnd(40, 100), sh, c: pick(cols), s: rnd(s * .7, s * 1.3), life: rnd(5, 8), vr: rnd(-2, 2), sw: 26, dr: 1, glow: false }); },
      humo(x, y) { for (let i = 0; i < 9; i++) add({ x: x + rnd(-4, 4), y: y - i * 4, vx: rnd(-8, 8), vy: -rnd(24, 50), sh: "sm", c: "#d8d0e0", s: rnd(6, 11), life: rnd(1.6, 2.6), dr: .99, al: .35, glow: false, sw: 14 }); }
    };
    const U = (t) => 1 - Math.pow(1 - t, 3);
    const amb = { shoot: rnd(2, 5) };
    const ambiente = (dt) => {
      if (REDUCED) return;
      if (tema === "cajaLuz") { if (Math.random() < dt * 7) add({ x: rnd(0, W), y: H + 8, vx: rnd(-8, 8), vy: -rnd(18, 50), life: rnd(4, 7), s: rnd(1, 2.4), c: "#ffe6a8", al: .8, dr: 1 }); }
      if (tema === "velas" && Math.random() < dt * 5) add({ x: rnd(0, W), y: rnd(H * .2, H), vx: rnd(-6, 6), vy: -rnd(4, 14), life: rnd(5, 9), s: rnd(.8, 1.8), c: "#ffd9a0", al: .5, dr: 1 });
      if (tema === "tarjetas" && Math.random() < dt * 2.5) M.lluvia("p", ROSAS, 1, 8);
      if (tema === "luciernagas" && Math.random() < dt * 4) add({ x: rnd(0, W), y: rnd(H * .3, H), vx: rnd(-8, 8), vy: -rnd(3, 12), life: rnd(5, 9), s: rnd(.8, 1.6), c: "#e8ffd0", al: .45, dr: 1 });
      if (tema === "prisma" && Math.random() < dt * 6) add({ x: rnd(0, W), y: rnd(0, H), life: rnd(.8, 1.6), s: rnd(4, 9), c: pick(RAY), sh: "s", vr: rnd(-1, 1), dr: 1, al: .8 });
      if (tema === "cajaLuz" || tema === "luciernagas") { amb.shoot -= dt; if (amb.shoot <= 0) { amb.shoot = rnd(3, 7); add({ x: rnd(W * .3, W), y: rnd(0, H * .3), vx: -rnd(380, 520), vy: rnd(150, 230), life: .9, c: "#fff", sh: "st", dr: 1 }); } }
    };
    let last = 0;
    const loop = (ts) => {
      if (!ov.isConnected) { window.removeEventListener("resize", med); return; } requestAnimationFrame(loop);
      const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); ambiente(dt);
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.life -= dt; if (p.life <= 0 || p.y > H + 40 || p.y < -80 && p.vy < 0) { P.splice(i, 1); continue; }
        const k = Math.pow(p.dr, dt * 60); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt + (p.sw ? Math.sin(p.life * 3 + p.ph) * p.sw * dt : 0); p.y += p.vy * dt; p.rot += p.vr * dt;
        const u = 1 - p.life / p.m, al = p.al * Math.min(1, u * 10, (1 - u) * 2.5);
        cx.globalAlpha = al; cx.fillStyle = cx.strokeStyle = p.c;
        if (p.sh === "ring") { cx.globalCompositeOperation = "lighter"; cx.lineWidth = 4 * (1 - u) + 1; cx.beginPath(); cx.arc(p.x, p.y, p.R * U(u), 0, TAU); cx.stroke(); continue; }
        if (p.sh === "st") { cx.globalCompositeOperation = "lighter"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .14, p.y - p.vy * .14); cx.stroke(); continue; }
        cx.globalCompositeOperation = p.glow ? "lighter" : "source-over"; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); const s = p.s;
        if (p.sh === "c") { cx.globalAlpha = al * .3; cx.beginPath(); cx.arc(0, 0, s * 3, 0, TAU); cx.fill(); cx.globalAlpha = al; cx.beginPath(); cx.arc(0, 0, s, 0, TAU); cx.fill(); }
        else if (p.sh === "sm") { cx.beginPath(); cx.arc(0, 0, s * (1 + u * 2.5), 0, TAU); cx.fill(); }
        else if (p.sh === "h") { cx.beginPath(); cx.moveTo(0, s * .45); cx.bezierCurveTo(-s * 1.1, -s * .2, -s * .55, -s * 1.05, 0, -s * .45); cx.bezierCurveTo(s * .55, -s * 1.05, s * 1.1, -s * .2, 0, s * .45); cx.fill(); }
        else if (p.sh === "p") { cx.scale(1, .5 + .5 * Math.abs(Math.sin(p.life * 4 + p.ph))); cx.beginPath(); cx.ellipse(0, 0, s, s * .55, 0, 0, TAU); cx.fill(); }
        else if (p.sh === "r") { cx.scale(1, Math.sin(p.life * 9 + p.ph)); cx.fillRect(-s / 2, -s / 4, s, s / 2); }
        else if (p.sh === "s") { cx.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? s * .22 : s; cx.lineTo(Math.cos(j * TAU / 8) * r, Math.sin(j * TAU / 8) * r); } cx.closePath(); cx.fill(); }
        cx.restore();
      }
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    };
    requestAnimationFrame(loop); return M;
  }

  /* ---------- reacciones a lo que pasa en cada animación ---------- */
  const ctr = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
  function vigila(ov, tema, M) {
    const nuevo = (r, cls) => r.type === "attributes" && r.target.classList && r.target.classList.contains(cls) && !(r.oldValue || "").split(/\s+/).includes(cls);
    const luz = () => ov.style.setProperty("--luz", ov.querySelectorAll(".d6-vela.on").length / 5);
    new MutationObserver((rs) => rs.forEach((r) => {
      if (r.type === "childList") { r.addedNodes.forEach((n) => { if (n.classList && n.classList.contains("d6-humo")) { const [x, , rc] = ctr(r.target); M.humo(x, rc.top); M.burst(x, rc.top, 10, "c", FUEGO, 60, -20, 1.6, 2); } }); return; }
      const t = r.target; if (!t.classList) return;
      if (nuevo(r, "vuela")) { const [x, y] = ctr(ov.querySelector(".d6-escena") || ov); for (let k = 0; k < 3; k++) setTimeout(() => M.ring(x, y - 60, pick(COLS), 260 + k * 60), k * 220); M.burst(x, y - 60, 130, "r", COLS, 460, 330, 8, 2.8); M.burst(x, y - 60, 26, "h", ["#ff8fc7", "#ffd98a", "#ff5e97"], 300, 120, 11, 2.6); }
      if (t.classList.contains("d6-orbe") && nuevo(r, "abierta")) { const [x, y] = ctr(t); M.ring(x, y, "#fff0b8", 110); M.burst(x, y, 22, "s", COLS, 200, 20, 9, 1.3); M.burst(x, y, 8, "h", ["#ff8fc7"], 120, -20, 9, 1.6); }
      if (t.classList.contains("d6-final") && nuevo(r, "on")) for (let k = 0; k < 5; k++) setTimeout(() => M.lluvia("h", ["#ff8fc7", "#ffd98a", "#ff5e97"], 10, 11), k * 380);
      if (t.classList.contains("d6-vela")) { luz(); if (nuevo(r, "on")) { const [x, , rc] = ctr(t); M.burst(x, rc.top, 18, "c", FUEGO, 90, -30, 1.8, 1.6); M.burst(x, rc.top, 5, "s", FUEGO, 80, -20, 8, 1.2); M.ring(x, rc.top, "#ffcf7a", 80); } }
      if (t.classList.contains("d6-velas") && nuevo(r, "completa")) { for (let i = 0; i < 14; i++) M.add({ x: rnd(W0(M) * .08, W0(M) * .92), y: H0(M) + 20, vx: rnd(-10, 10), vy: -rnd(40, 80), sh: "h", s: rnd(10, 18), c: "#ffcf8a", life: rnd(6, 9), sw: 20, dr: 1, al: .9 }); M.burst(M.W() / 2, M.H() * .4, 90, "c", COLS, 300, 70, 2.2, 2.2); }
      if (t.classList.contains("d6-mesa") && nuevo(r, "suelto")) { const [x, y] = ctr(t); M.ring(x, y, "#ffd98a", 220); M.burst(x, y, 60, "p", ROSAS, 340, 160, 8, 3); M.burst(x, y, 40, "c", COLS, 300, 40, 2.2, 2); }
      if (t.classList.contains("d6-carta") && nuevo(r, "gira")) { const [x, y] = ctr(t); M.ring(x, y, "#ffe9b0", 200); M.burst(x, y, 24, "s", COLS, 240, 20, 9, 1.4); M.burst(x, y, 20, "p", ROSAS, 220, 120, 7, 2.6); }
    })).observe(ov, { attributes: true, attributeOldValue: true, attributeFilter: ["class"], subtree: true, childList: true });
    // toque general: onda y chispas del color de cada escena
    ov.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return; const x = e.clientX, y = e.clientY;
      if (tema === "prisma") { const dx = x - M.W() * .5, dy = y - M.H() * .44; if (Math.hypot(dx, dy) < Math.min(M.W(), M.H()) * .22) { RAY.forEach((c, i) => setTimeout(() => M.ring(M.W() * .5, M.H() * .44, c, 90 + i * 26), i * 60)); M.burst(M.W() * .5, M.H() * .44, 26, "s", RAY, 320, 0, 10, 1.6); return; } }
      M.ring(x, y, tema === "luciernagas" ? "#fff0a8" : tema === "prisma" ? pick(RAY) : pick(COLS), 56); M.burst(x, y, 8, tema === "luciernagas" ? "c" : "s", tema === "prisma" ? RAY : COLS, 120, 10, tema === "luciernagas" ? 1.8 : 7, 1);
    });
    if (tema === "luciernagas" || tema === "prisma") { let t0 = 0; ov.addEventListener("pointermove", (e) => { const n = performance.now(); if (n - t0 < 45) return; t0 = n; M.add({ x: e.clientX, y: e.clientY, vx: rnd(-14, 14), vy: rnd(-14, 14), life: rnd(.5, .9), s: rnd(1.4, 2.6), c: tema === "prisma" ? pick(RAY) : "#fff0a8", dr: .95 }); }); }
  }
  const W0 = (M) => M.W(), H0 = (M) => M.H();


  /* ---------- música suave de fondo + recuerdo con foto (Entrega 27) ---------- */
  const RECUERDO = { foto: "media/fotos/dia6-nosotros.jpg", musica: "media/musica/musica-suave.mp3", titulo: "Nuestro recuerdo",
    frase: "Entre todas las luces que existen, la tuya es la que mi corazón reconoce con los ojos cerrados. Gracias por ser mi hogar, mi calma y mi sonrisa favorita, mi querida Valery." };
  let audioFondo = null;
  function musica(ov) {
    try {
      if (!audioFondo) { audioFondo = new Audio(RECUERDO.musica); audioFondo.loop = true; audioFondo.volume = 0; }
      const a = audioFondo; a.play().catch(() => {});
      const id = setInterval(() => {
        const mudo = (ov.querySelector(".d6-snd") || {}).textContent === "🔇";
        if (!ov.isConnected) { clearInterval(id); if (!document.querySelector(".d6-ov")) { a.pause(); a.currentTime = 0; } return; }
        a.volume = Math.max(0, Math.min(.4, a.volume + (mudo ? -.05 : .02)));
        if (mudo && a.volume === 0) a.pause(); else if (!mudo && a.paused) a.play().catch(() => {});
      }, 150);
    } catch (e) {}
  }
  function recuerdo(ov, M) {
    const btns = ov.querySelector(".d6-btns"); if (!btns || btns.querySelector(".d6x-rec")) return;
    const b = el("button", "d6-btn d6x-rec", "📷 Ver nuestro recuerdo"); b.type = "button"; btns.appendChild(b);
    b.addEventListener("click", () => {
      const c = el("div", "d6x-recuerdo", '<div class="d6x-pol"><img alt="Nosotros" src="' + RECUERDO.foto + '"><p></p></div><button type="button" class="d6x-cerrar" aria-label="Cerrar">✕</button>');
      c.querySelector("p").textContent = RECUERDO.frase; ov.appendChild(c); requestAnimationFrame(() => c.classList.add("in"));
      M.lluvia("h", ["#ff8fc7", "#ffd98a", "#ff5e97"], 22, 12); M.ring(M.W() / 2, M.H() * .4, "#ffe9b0", 260);
      c.querySelector(".d6x-cerrar").addEventListener("click", () => { c.classList.remove("in"); setTimeout(() => c.remove(), 500); });
    });
  }

  /* ---------- se engancha a cada animación ---------- */
  Object.keys(BG).forEach((k) => {
    const o = FX[k]; if (typeof o !== "function") return;
    FX[k] = function () {
      const r = o.apply(this, arguments);
      try {
        const lista = document.querySelectorAll(".d6-ov"), ov = lista[lista.length - 1];
        if (ov && !ov.querySelector(".d6-bg")) { const b = BG[k], bg = el("div", "d6-bg b-" + b[0], typeof b[1] === "function" ? b[1]() : b[1]); ov.insertBefore(bg, ov.firstChild); const M = motor(ov, k); vigila(ov, k, M); musica(ov); if (k === "cajaLuz") new MutationObserver(() => recuerdo(ov, M)).observe(ov, { childList: true, subtree: true }); }
      } catch (e) { if (window.console) console.warn("dia6-extra:", e); }
      return r;
    };
  });
})();
