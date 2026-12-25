/* DÍA 24 · Nochebuena: cielo vivo, medianoche, fuegos de corazón y frases escritas con luz */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX && FX._d6, base = FX && FX.regaloD24;
  if (!base) return;
  const TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a), uno = a => a[Math.random() * a.length | 0];
  const COL = ["#ffd66b", "#ff7fa8", "#fff4d6", "#8fd8ff", "#c99bff"];
  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function noche(ov) {
    const cont = ov.querySelector(".d24-cont"); if (!cont) return;
    const fondo = document.createElement("canvas"), frente = document.createElement("canvas");
    fondo.className = "n24-fondo"; frente.className = "n24-frente";
    [fondo, frente].forEach(c => c.setAttribute("aria-hidden", "true"));
    ov.insertBefore(fondo, cont); ov.appendChild(frente);
    const a = fondo.getContext("2d"), b = frente.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, t = 0, ult = performance.now(), vivo = true, fugaz = null, trineo = -0.4;
    const timers = [], luego = (f, ms) => timers.push(setTimeout(() => vivo && f(), ms));
    U.alCerrar(() => { vivo = false; timers.forEach(clearTimeout); });
    const estrellas = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * .7, r: az(.5, 1.7), f: az(0, TAU) }));
    const nieve = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), z: az(.3, 1), f: az(0, TAU) }));
    const casas = Array.from({ length: 9 }, (_, i) => ({ x: i / 9 + az(-.02, .02), w: az(.08, .12), h: az(26, 52), f: az(0, TAU) }));
    const P = [], frases = [];

    /* un fuego artificial que estalla en forma de corazón o de círculo */
    function fuego(x, y, corazon) {
      const c = uno(COL), n = corazon ? 60 : 44;
      for (let i = 0; i < n; i++) {
        const g = i / n * TAU;
        let vx = Math.cos(g), vy = Math.sin(g);
        if (corazon) { vx = Math.pow(Math.sin(g), 3); vy = -(13 * Math.cos(g) - 5 * Math.cos(2 * g) - 2 * Math.cos(3 * g) - Math.cos(4 * g)) / 16; }
        const s = az(95, 108);
        P.push({ x, y, vx: vx * s, vy: vy * s, l: az(1.3, 1.8), c, r: az(1.4, 2.6) });
      }
    }
    function chispas(x, y, n) { for (let i = 0; i < n; i++) { const g = az(0, TAU), s = az(30, 190); P.push({ x, y, vx: Math.cos(g) * s, vy: Math.sin(g) * s - 50, l: az(.6, 1.3), c: uno(COL), r: az(1, 2.4), cor: i % 5 === 0 }); } }
    function show(n) { if (quieto()) return; for (let i = 0; i < n; i++) luego(() => { fuego(az(W * .18, W * .82), az(H * .1, H * .42), i % 2 === 0); U.campanita(i % 8); }, i * 520); }

    /* la frase se forma con copos de luz que llegan volando y luego se deshacen */
    function escribe(lineas) {
      if (quieto() || !W) return;
      const m = document.createElement("canvas"); m.width = W; m.height = H; const g = m.getContext("2d");
      const tam = Math.min(W / 5.2, 76); g.font = `italic 700 ${tam}px Georgia, serif`; g.textAlign = "center"; g.fillStyle = "#fff";
      lineas.forEach((l, i) => g.fillText(l, W / 2, H * .34 + i * tam * 1.15, W * .92));
      const d = g.getImageData(0, 0, W, H).data, pts = [];
      for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (d[(y * W + x) * 4 + 3] > 128) pts.push({ tx: x, ty: y, x: az(0, W), y: az(0, H), c: uno(["#ffd66b", "#fff4d6", "#ffb6cf"]) });
      frases.length = 0; frases.push({ pts, t: 0 });
    }

    function aurora() {
      a.save(); a.globalCompositeOperation = "lighter";
      ["110,255,200", "160,120,255", "255,120,190"].forEach((c, k) => {
        for (let x = 0; x <= W; x += 14) {
          const y = H * (.12 + k * .07) + Math.sin(x / 70 + t * .5 + k * 2) * 22, al = 90 + Math.sin(x / 33 - t * .8 + k) * 34;
          const g = a.createLinearGradient(0, y, 0, y + al); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.35, `rgba(${c},.13)`); g.addColorStop(1, `rgba(${c},0)`);
          a.fillStyle = g; a.fillRect(x, y, 14, al);
        }
      });
      a.restore();
    }
    const faroles = [];
    function sueltaFaroles(n) { if (quieto()) return; for (let i = 0; i < n; i++) faroles.push({ x: az(0, 1), y: az(1.05, 1.9), z: az(.5, 1.2), f: az(0, TAU) }); }
    function pintaFaroles(dt) {
      for (let i = faroles.length - 1; i >= 0; i--) {
        const f = faroles[i]; f.y -= dt * .085 * f.z; if (f.y < -.1) { faroles.splice(i, 1); continue; }
        const x = f.x * W + Math.sin(t + f.f) * 12, y = f.y * H, w = 20 * f.z, h = 28 * f.z;
        a.shadowColor = "#ffb347"; a.shadowBlur = 24; const g = a.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#ff9a4a"); g.addColorStop(1, "#fff1b8"); a.fillStyle = g;
        a.beginPath(); a.moveTo(x - w * .5, y + h * .25); a.quadraticCurveTo(x, y - h * .3, x + w * .5, y + h * .25); a.lineTo(x + w * .34, y + h); a.lineTo(x - w * .34, y + h); a.closePath(); a.fill(); a.shadowBlur = 0;
      }
    }
    function cielo() {
      aurora();
      const luna = { x: W * .82, y: H * .13 };
      const halo = a.createRadialGradient(luna.x, luna.y, 8, luna.x, luna.y, 80); halo.addColorStop(0, "#fff3c4aa"); halo.addColorStop(1, "#fff3c400");
      a.fillStyle = halo; a.fillRect(luna.x - 80, luna.y - 80, 160, 160);
      a.fillStyle = "#fff6d5"; a.beginPath(); a.arc(luna.x, luna.y, 22, 0, TAU); a.fill();
      estrellas.forEach(s => { a.globalAlpha = .35 + .65 * Math.sin(t * 1.4 + s.f) ** 2; a.fillStyle = "#fff"; a.beginPath(); a.arc(s.x * W, s.y * H, s.r, 0, TAU); a.fill(); });
      a.globalAlpha = 1;
      /* la estrella de Belén, latiendo */
      const ex = W * .16, ey = H * .12, l = 16 + Math.sin(t * 2.4) * 5;
      a.strokeStyle = "#ffe9a8"; a.lineWidth = 2; a.shadowColor = "#ffd66b"; a.shadowBlur = 16; a.beginPath();
      a.moveTo(ex - l, ey); a.lineTo(ex + l, ey); a.moveTo(ex, ey - l * 1.6); a.lineTo(ex, ey + l * 1.6); a.moveTo(ex - l * .5, ey - l * .5); a.lineTo(ex + l * .5, ey + l * .5); a.moveTo(ex + l * .5, ey - l * .5); a.lineTo(ex - l * .5, ey + l * .5); a.stroke(); a.shadowBlur = 0;
      /* trineo que cruza el cielo dejando polvo dorado */
      trineo += .0009; if (trineo > 1.5) trineo = -.4;
      const tx = trineo * W, ty = H * .2 - Math.sin(trineo * Math.PI) * H * .08;
      a.font = "22px serif"; a.save(); a.translate(tx, ty); a.scale(-1, 1); a.fillText("🛷", 0, 0); a.fillText("🦌", 30, -4); a.fillText("🦌", 56, -8); a.restore();
      for (let i = 1; i < 18; i++) { a.fillStyle = `rgba(255,214,107,${.6 - i / 32})`; a.fillRect(tx - i * 9, ty - 4 + Math.sin(t * 8 + i) * 4, 2.5, 2.5); }
      if (!fugaz && Math.random() < .006) fugaz = { x: az(W * .1, W), y: az(0, H * .3), l: 1 };
      if (fugaz) { fugaz.l -= .02; fugaz.x -= 7; fugaz.y += 3.4; a.strokeStyle = `rgba(255,255,255,${fugaz.l})`; a.beginPath(); a.moveTo(fugaz.x, fugaz.y); a.lineTo(fugaz.x + 46, fugaz.y - 22); a.stroke(); if (fugaz.l <= 0) fugaz = null; }
    }
    function pueblo() {
      const piso = H - 8;
      a.fillStyle = "#dfe9ff"; a.beginPath(); a.moveTo(0, H); a.lineTo(0, piso - 14); for (let x = 0; x <= W; x += 20) a.lineTo(x, piso - 14 - Math.sin(x / 70) * 7); a.lineTo(W, H); a.fill();
      casas.forEach(c => {
        const x = c.x * W, w = c.w * W, y = piso - 18;
        a.fillStyle = "#1a1338"; a.fillRect(x, y - c.h, w, c.h);
        a.fillStyle = "#f4f7ff"; a.beginPath(); a.moveTo(x - 5, y - c.h); a.lineTo(x + w / 2, y - c.h - 18); a.lineTo(x + w + 5, y - c.h); a.fill();
        a.fillStyle = `rgba(255,205,100,${.65 + .35 * Math.sin(t * 2 + c.f)})`; a.shadowColor = "#ffb347"; a.shadowBlur = 10; a.fillRect(x + w / 2 - 5, y - c.h * .65, 10, 10); a.shadowBlur = 0;
      });
    }
    function guirnalda() {
      a.strokeStyle = "#ffffff55"; a.lineWidth = 1.5; a.beginPath(); for (let x = 0; x <= W; x += 10) a.lineTo(x, 52 + Math.abs(Math.sin(x / 48)) * 14); a.stroke();
      for (let i = 0, x = 12; x < W; x += 30, i++) { a.fillStyle = COL[i % COL.length]; a.shadowColor = a.fillStyle; a.shadowBlur = Math.sin(t * 3 + i) > 0 ? 16 : 3; a.beginPath(); a.ellipse(x, 58 + Math.abs(Math.sin(x / 48)) * 14, 4, 6, 0, 0, TAU); a.fill(); }
      a.shadowBlur = 0;
    }
    (function paso(now) {
      if (!vivo || !ov.isConnected) return; requestAnimationFrame(paso);
      const dt = Math.min(.05, (now - ult) / 1000 || 0); ult = now; t += dt;
      const w = ov.clientWidth, h = ov.clientHeight;
      if (w !== W || h !== H) { W = w; H = h; [fondo, frente].forEach(c => { c.width = W * dpr; c.height = H * dpr; }); a.setTransform(dpr, 0, 0, dpr, 0, 0); b.setTransform(dpr, 0, 0, dpr, 0, 0); }
      a.clearRect(0, 0, W, H); b.clearRect(0, 0, W, H);
      cielo(); pintaFaroles(dt); guirnalda(); pueblo();
      nieve.forEach(n => { n.y += dt * .05 * n.z; if (n.y > 1) n.y = 0; a.fillStyle = `rgba(255,255,255,${.35 + .5 * n.z})`; a.beginPath(); a.arc(n.x * W + Math.sin(t + n.f) * 14 * n.z, n.y * H, 2.4 * n.z, 0, TAU); a.fill(); });
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.l -= dt; if (p.l <= 0) { P.splice(i, 1); continue; }
        p.vx *= .975; p.vy = p.vy * .975 + 34 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        b.globalAlpha = Math.min(1, p.l * 1.4); b.fillStyle = p.c;
        if (p.cor) { b.font = "14px serif"; b.fillText("♥", p.x, p.y); } else { b.beginPath(); b.arc(p.x, p.y, p.r, 0, TAU); b.fill(); }
      }
      b.globalAlpha = 1;
      frases.forEach(f => {
        f.t += dt; const fuera = f.t > 3.4;
        b.globalAlpha = fuera ? Math.max(0, 1 - (f.t - 3.4)) : 1;
        const vivoAlfa = b.globalAlpha; b.fillStyle = `rgba(10,5,32,${(.78 * vivoAlfa * Math.min(1, f.t * 2.5)).toFixed(2)})`; b.fillRect(0, 0, W, H);
        f.pts.forEach((p, i) => { if (fuera) { p.y += 40 * dt; p.x += Math.sin(t * 3 + i) * .8; } else { p.x += (p.tx - p.x) * Math.min(1, dt * 3.6); p.y += (p.ty - p.y) * Math.min(1, dt * 3.6); } b.fillStyle = p.c; b.fillRect(p.x, p.y, 2.6, 2.6); });
        b.globalAlpha = 1;
      });
      if (frases[0] && frases[0].t > 4.4) frases.length = 0;
    })(ult);

    /* rastro de chispas al tocar */
    ov.addEventListener("pointerdown", e => { const r = ov.getBoundingClientRect(); chispas(e.clientX - r.left, e.clientY - r.top, 12); }, true);
    ov.addEventListener("pointermove", e => { if (!e.buttons || Math.random() > .35) return; const r = ov.getBoundingClientRect(); chispas(e.clientX - r.left, e.clientY - r.top, 2); }, true);

    /* al romperse la caja: destello y rayos */
    ov.addEventListener("click", e => {
      const caja = e.target.closest && e.target.closest(".d24-caja"); if (!caja || quieto()) return;
      luego(() => {
        if (!caja.classList.contains("p3") || ov.querySelector(".n24-rayos")) return;
        const r = document.createElement("div"); r.className = "n24-rayos"; r.innerHTML = "<i></i><b></b>"; ov.appendChild(r); setTimeout(() => r.remove(), 2200);
        chispas(W / 2, H * .55, 110); fuego(W / 2, H * .3, true); sueltaFaroles(6);
      }, 30);
    });

    /* cada escena del regalo tiene su propio momento */
    let antes = "";
    const escena = () => {
      const e = [".d24-caja", ".d24-polaroid", ".d24-mosaico", ".d24-juegos", ".d24-hielo", ".d24-rollo", ".d24-bur", ".d24-larga", ".d24-resp", ".d24-pez", ".d24-carta"].find(s => cont.querySelector(s)) || "";
      if (e === ".d24-polaroid") { luego(() => { chispas(W / 2, H * .42, 46); }, 120); }
      if (e === antes) return; antes = e; frases.length = 0;
      if (e === ".d24-mosaico") { show(5); escribe(["Te amo", "muchísimo"]); }
      else if (e === ".d24-rollo") { show(3); sueltaFaroles(14); }
      else if (e === ".d24-resp") { escribe(["Te leo,", "mi amor"]); sueltaFaroles(10); }
      else if (e === ".d24-pez") {
        show(10); sueltaFaroles(28); escribe(["Feliz", "Nochebuena,", "mi amor"]);
        const otra = document.createElement("button"); otra.type = "button"; otra.className = "d20-btn d24-btn"; otra.textContent = "Ver nuestro corazón 💗";
        otra.onclick = () => corazon(() => show(4)); cont.appendChild(otra);
      }
    };
    const obs = new MutationObserver(escena); obs.observe(cont, { childList: true }); U.alCerrar(() => obs.disconnect()); escena();

    const corazon = fin => corazonDeFotos(ov, U, { show, sueltaFaroles, escribe }, fin);
    medianoche(ov, () => corazon(() => { show(3); escribe(["Feliz", "Nochebuena"]); }));
  }

  /* nuestras fotos llegan volando y forman un corazón que late (ninguna se repite) */
  const FOTOS = [...Array.from({ length: 23 }, (_, i) => `d23-${i + 1}`), ...[9, 11, 13, 16, 17, 18, 19, 20].map(n => `d25x-${n}`)];
  function celdas(max) {
    let mejor = [];
    for (let col = 5; col <= 11; col++) {
      const paso = 2.3 / col, l = [];
      for (let y = 1.25; y >= -1.05; y -= paso) for (let i = 0; i < col; i++) { const x = -1.15 + paso * (i + .5), yy = y - paso / 2; if (Math.pow(x * x + yy * yy - 1, 3) - x * x * yy * yy * yy <= .02) l.push([x, yy, paso]); }
      if (l.length <= max && l.length > mejor.length) mejor = l;
    }
    return mejor;
  }
  function corazonDeFotos(ov, U, fx, fin) {
    const capa = document.createElement("div"); capa.className = "n24-cora";
    capa.innerHTML = '<p>Cada recuerdo contigo es un pedacito de mi corazón</p><div class="n24-latido"></div><h3>Valery, amor de mi vida</h3><button type="button" class="n24-sigue">Seguir a mi regalo 🎁</button>';
    ov.appendChild(capa);
    const caja = capa.querySelector(".n24-latido"), lista = celdas(FOTOS.length), lado = Math.min(ov.clientWidth * .96, ov.clientHeight * .6, 520);
    caja.style.width = lado + "px"; caja.style.height = lado + "px";
    lista.forEach(([x, y, paso], i) => {
      const f = document.createElement("button"); f.type = "button"; f.setAttribute("aria-label", "Ver recuerdo " + (i + 1));
      const t = paso / 2.3 * lado;
      f.style.cssText = `width:${t}px;height:${t}px;left:${(x + 1.15) / 2.3 * lado - t / 2}px;top:${(1.2 - y) / 2.3 * lado - t / 2}px;--dx:${az(-600, 600)}px;--dy:${az(-700, 700)}px;--g:${az(-220, 220)}deg;animation-delay:${.3 + i * .09}s`;
      f.innerHTML = `<img src="media/fotos/${FOTOS[i]}.jpg" alt="">`;
      f.querySelector("img").onerror = () => f.classList.add("vacia");
      f.onclick = () => { const g = document.createElement("button"); g.type = "button"; g.className = "n24-grande"; g.setAttribute("aria-label", "Cerrar foto"); g.innerHTML = `<img src="media/fotos/${FOTOS[i]}.jpg" alt="Nuestro recuerdo">`; g.onclick = () => g.remove(); capa.appendChild(g); U.campanita(i % 8); };
      caja.appendChild(f);
    });
    const listo = setTimeout(() => { if (!capa.isConnected) return; capa.classList.add("lleno"); U.arpegio(); fx.show(4); fx.sueltaFaroles(12); }, 1500 + lista.length * 90);
    U.alCerrar(() => clearTimeout(listo));
    capa.querySelector(".n24-sigue").onclick = () => { clearTimeout(listo); capa.classList.add("va"); setTimeout(() => { capa.remove(); fin && fin(); }, 600); };
  }

  /* reloj que marca las doce antes de entregar el regalo; un toque lo salta */
  function medianoche(ov, fin) {
    if (quieto()) return fin();
    const m = document.createElement("button"); m.type = "button"; m.className = "n24-reloj"; m.setAttribute("aria-label", "Saltar la cuenta a medianoche");
    m.innerHTML = '<span class="esfera"><i class="h"></i><i class="mi"></i><b>🎄</b></span><strong>11:59:55</strong><em>Espera conmigo la medianoche, mi amor…</em>';
    ov.appendChild(m);
    const num = m.querySelector("strong"), txt = m.querySelector("em"); let s = 55, listo = false;
    const acaba = () => { if (listo) return; listo = true; clearInterval(iv); m.classList.add("va"); setTimeout(() => { m.remove(); if (ov.isConnected) fin(); }, 700); };
    const iv = setInterval(() => {
      s++; U.campanita(s % 8);
      if (s < 60) num.textContent = "11:59:" + s;
      else { clearInterval(iv); num.textContent = "00:00"; txt.textContent = "¡Ya es Nochebuena!"; m.classList.add("doce"); U.arpegio(); setTimeout(acaba, 1100); }
    }, 850);
    m.onclick = acaba; U.alCerrar(() => clearInterval(iv));
  }

  FX.regaloD24 = function () {
    base.apply(this, arguments);
    const capas = document.querySelectorAll(".d24"); if (capas.length) noche(capas[capas.length - 1]);
  };
})();
