/* DÍA 23 · La víspera de la gran sorpresa. PARTE 1: la marquesina de la gran función */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el, rnd, pick, TAU } = U;
  const YEAR = 2026, OPENED = `valery-advent-opened-${YEAR}`, MELODIA = "valery-d23-melodia";
  const LIMA_MEDIANOCHE = Date.UTC(YEAR, 11, 24, 5, 0, 0); /* 00:00 del 24 de diciembre, hora de Lima (UTC-5), igual que app.js */
  const F = {
    intro: "Cada foco es un día que abriste, mi niña. Pasa el dedo por encima y escucha cómo suenan.",
    falta: "Falta poquito para mañana, y yo ya estoy con una ilusión enorme por todo lo bonito que todavía nos queda.",
    aun: "Todavía no, mi bella niña. Aguanta un poquito más, que ese foco se enciende a medianoche.",
    dormido: "Ese día lo dejaste dormido, pero acá sigue esperándote.",
    melodia: "Cada día que abriste me fue acercando un poquito más a ti, y no necesito buscar razones nuevas para enamorarme: cada día encuentro una sin esperarla.",
    ya: "Ya es mañana, mi niña. Abre el día 24. ✨ Y mira: todavía queda un foco por encender."
  };
  const abiertos = () => { try { return new Set(JSON.parse(localStorage.getItem(OPENED) || "[]")); } catch (_) { return new Set(); } };
  const pad = (n) => String(n).padStart(2, "0");
  /* ?hora=23:59:50 simula la hora de Lima del 23 para probar la medianoche sin esperar */
  function reloj() {
    const q = new URLSearchParams(location.search).get("hora"), m = q && q.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    const off = m ? Date.UTC(YEAR, 11, 23, +m[1] + 5, +m[2], +(m[3] || 0)) - Date.now() : 0;
    return () => Date.now() + off;
  }
  function musica23() {
    const son = new Audio("media/musica/musica-dia-23.mp3"); son.loop = true; son.volume = .35; if (!U.silencio()) son.play().catch(() => {});
    const iv = setInterval(() => { son.muted = U.silencio(); }, 500); U.alCerrar(() => { clearInterval(iv); son.pause(); });
  }
  /* fondo de circo nocturno: reflectores que barren, confeti y luces desenfocadas; P recibe chispas desde los focos */
  function fondo(ov, P) {
    const c = el("canvas", "d23-bg"); ov.insertBefore(c, ov.firstChild); const x = c.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, t = 0, ult = performance.now(), vivo = true;
    const col = ["#ff6fa5", "#ffd45c", "#5fe3d0", "#a98bff", "#ff9a5c"];
    const conf = Array.from({ length: 46 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), w: rnd(4, 8), h: rnd(7, 13), v: rnd(.03, .09), r: rnd(0, TAU), vr: rnd(-2, 2), c: pick(col), f: rnd(0, TAU) }));
    const bok = Array.from({ length: 16 }, () => ({ x: rnd(0, 1), y: rnd(.15, 1), r: rnd(18, 60), c: pick(col), f: rnd(0, TAU) }));
    const glow = (X, Y, r, c, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c + a); g.addColorStop(1, c + "00"); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
    U.alCerrar(() => { vivo = false; });
    (function paso(now) {
      if (!vivo || !ov.isConnected) return; requestAnimationFrame(paso);
      const dt = Math.min(.05, (now - ult) / 1000); ult = now; t += dt;
      const r = ov.getBoundingClientRect(); if (r.width !== W || r.height !== H) { W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter";
      bok.forEach(b => glow(b.x * W, b.y * H, b.r * (1 + .1 * Math.sin(t + b.f)), b.c, "20"));
      [[0, 1], [1, 1]].forEach(([s], i) => { const bx = s * W, by = H * 1.02, a = -Math.PI / 2 + Math.sin(t * .5 + i * 2.2) * .55 + (s ? .25 : -.25), L = H * 1.2, w = .13;
        const g = x.createLinearGradient(bx, by, bx + Math.cos(a) * L, by + Math.sin(a) * L); g.addColorStop(0, "rgba(255,240,200,.26)"); g.addColorStop(1, "rgba(255,240,200,0)");
        x.fillStyle = g; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(a - w) * L, by + Math.sin(a - w) * L); x.lineTo(bx + Math.cos(a + w) * L, by + Math.sin(a + w) * L); x.closePath(); x.fill(); });
      x.globalCompositeOperation = "source-over";
      conf.forEach(k => { k.y += k.v * dt; k.r += k.vr * dt; if (k.y > 1.05) { k.y = -.05; k.x = rnd(0, 1); } x.save(); x.translate(k.x * W + Math.sin(t + k.f) * 16, k.y * H); x.rotate(k.r); x.globalAlpha = .55; x.fillStyle = k.c; x.fillRect(-k.w / 2, -k.h / 2, k.w, k.h * Math.abs(Math.cos(t + k.f))); x.restore(); });
      x.globalCompositeOperation = "lighter";
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= dt; if (p.l <= 0) { P.splice(i, 1); continue; } p.vy += 140 * dt; p.x += p.vx * dt; p.y += p.vy * dt; glow(p.x, p.y, p.s * 4, p.c, Math.round(Math.min(1, p.l * 1.6) * 255).toString(16).padStart(2, "0")); }
      x.globalCompositeOperation = "source-over";
    })(ult);
  }
  FX.marquesinaD23 = function () {
    const ov = U.abrirCapa("d23", "La marquesina de la gran función"), decir = U.narrador(ov), ahora = reloj(), P = [], reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let vivo = true, tocando = false, ya = false; U.alCerrar(() => { vivo = false; });
    musica23(); fondo(ov, P);
    const hoy = abiertos();
    /* letrero con 24 focos repartidos por el borde, en el sentido del reloj, empezando arriba a la izquierda */
    const AR = .8, L = 2 * (1 + AR), foco = [];
    const letrero = el("div", "d23-letrero"), marco = el("div", "d23-marco"), pizarra = el("div", "d23-pizarra");
    const rotulo = el("p", "d23-rotulo", "LA GRAN FUNCIÓN EMPIEZA EN"), tab = el("div", "d23-tab"), pie = el("p", "d23-pie", "mañana, 24 de diciembre · 00:00");
    const etq = el("div", "d23-etq", "<span>HORAS</span><span>MIN</span><span>SEG</span>");
    pizarra.append(rotulo, tab, etq, pie); marco.appendChild(pizarra); letrero.appendChild(marco);
    for (let i = 0; i < 25; i++) {
      let d = i / 25 * L, X, Y; if (d < 1) { X = d; Y = 0; } else if (d < 1 + AR) { X = 1; Y = d - 1; } else if (d < 2 + AR) { X = 1 - (d - 1 - AR); Y = AR; } else { X = 0; Y = AR - (d - 2 - AR); }
      const dia = i + 1, b = el("button", "d23-foco"); b.type = "button"; b.dataset.d = dia; b.setAttribute("aria-label", "Día " + dia);
      b.style.cssText = `left:${(X * 100).toFixed(2)}%;top:${(Y / AR * 100).toFixed(2)}%;--d:${(i * .12).toFixed(2)}s`;
      if (dia === 25) b.classList.add("tarde"); else if (dia === 24) b.classList.add("late", "dulce"); else if (dia === 23 || hoy.has(dia)) b.classList.add("on"); else b.classList.add("dormido");
      if (dia === 23) b.classList.add("now"); letrero.appendChild(b); foco.push(b);
    }
    /* tablero de letras que giran */
    const celdas = Array.from({ length: 6 }, (_, i) => { if (i && i % 2 === 0) tab.appendChild(el("span", "d23-dos", ":")); const c = el("span", "d23-dig", "0"); c.dataset.v = "0"; tab.appendChild(c); return c; });
    const poner = (txt) => celdas.forEach((c, i) => { if (c.dataset.v === txt[i]) return; c.dataset.v = txt[i]; if (reduce) { c.textContent = txt[i]; return; } c.classList.remove("flip"); void c.offsetWidth; c.classList.add("flip"); setTimeout(() => { c.textContent = txt[i]; }, 150); });
    const chispas = (b, n, cols) => { const r = b.getBoundingClientRect(), o = ov.getBoundingClientRect(); for (let k = 0; k < n; k++) { const a = rnd(0, TAU), s = rnd(40, 200); P.push({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, l: rnd(.6, 1.3), s: rnd(1.5, 3), c: pick(cols || ["#ffd45c", "#ff6fa5", "#5fe3d0", "#ffffff"]) }); } };
    const suena = (b, i) => { b.classList.remove("toca"); void b.offsetWidth; b.classList.add("toca"); U.campanita(i); chispas(b, 5); };
    /* arpa de luces: se desliza el dedo por encima de los focos */
    let ultimo = null;
    const barre = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest && t.closest(".d23-foco"); if (!b || b === ultimo || !letrero.contains(b)) return; ultimo = b; if (b.dataset.d !== "24") suena(b, +b.dataset.d - 1); };
    letrero.addEventListener("pointerdown", (e) => { ultimo = null; barre(e); }); letrero.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") barre(e); }); letrero.addEventListener("pointerup", () => { ultimo = null; });
    const avisos = [F.aun, "Ese foco es el de mañana. Todavía duerme, pero ya está soñando con encenderse.", "Ya casi, mi niña. Cuando den las doce, ese foco se prende solito."];
    let nAviso = 0;
    foco.forEach((b, i) => b.addEventListener("click", () => {
      if (tocando) return; const dia = i + 1;
      if (dia === 25) { b.classList.remove("tiembla"); void b.offsetWidth; b.classList.add("tiembla"); U.tono(220, 0, .25, "triangle", .04, 140); chispas(b, 3, ["#ffd45c"]); decir("Ese foco todavía no se enciende, mi niña. Pero tranquila: ya llegará su momento."); return; }
      if (dia === 24) { if (ya) { abrir24(); return; } b.classList.remove("tiembla"); void b.offsetWidth; b.classList.add("tiembla"); U.tono(180, 0, .25, "triangle", .05, 120); chispas(b, 4, ["#ff6fa5"]); decir(avisos[nAviso++ % avisos.length]); if (navigator.vibrate) navigator.vibrate(40); return; }
      if (b.classList.contains("dormido")) decir(F.dormido); else decir(F.intro);
    }));
    const btn = el("button", "d23-btn", "🎶 Tocar nuestra melodía"), acc = el("div", "d23-acc"); btn.type = "button"; acc.appendChild(btn);
    ov.append(letrero, acc);
    const abrir24 = () => { ov.querySelector(".d6-x").click(); setTimeout(() => { const d = document.querySelectorAll("#doorGrid .door")[23]; if (d) { d.scrollIntoView({ block: "center", behavior: "smooth" }); d.classList.add("d23-llama"); setTimeout(() => d.classList.remove("d23-llama"), 6000); } }, 700); };
    btn.addEventListener("click", () => {
      if (ya) { abrir24(); return; } if (tocando) return; tocando = true; btn.disabled = true; decir("");
      const dias = foco.slice(0, 23); let k = 0;
      (function sig() { if (!vivo) return; if (k < dias.length) { const b = dias[k]; if (b.classList.contains("dormido")) b.classList.add("despierta"); suena(b, k); k++; setTimeout(sig, 210); }
        else { const b = foco[23]; b.classList.add("tiembla"); U.arpegio(); chispas(b, 26); decir(F.melodia); try { localStorage.setItem(MELODIA, "1"); } catch (_) {} setTimeout(() => { if (!vivo) return; tocando = false; btn.disabled = false; btn.textContent = "🎶 Otra vez"; b.classList.remove("tiembla"); }, 3500); } })();
    });
    /* cuenta regresiva en hora de Lima: si ya pasó la medianoche, no hay cuenta, hay invitación */
    const medianoche = (enVivo) => {
      ya = true; foco.slice(0, 24).forEach(b => { b.classList.remove("dormido", "dulce"); b.classList.add("on"); }); foco[23].classList.add("late", "listo");
      rotulo.textContent = "LA GRAN FUNCIÓN YA EMPEZÓ"; pie.textContent = "hoy, 24 de diciembre"; etq.style.visibility = "hidden"; tab.classList.add("manana"); poner("MAÑANA".split("")); btn.textContent = "✨ Ir al día 24"; btn.disabled = false; btn.classList.add("grande");
      decir(F.ya); if (enVivo) { foco.slice(0, 24).forEach((b, i) => setTimeout(() => { if (vivo) { suena(b, i); chispas(b, 3); } }, i * 45)); setTimeout(() => { if (vivo) { U.arpegio(); chispas(foco[23], 60); } }, 1200); if (navigator.vibrate) navigator.vibrate([90, 60, 90, 60, 220]); }
    };
    let prev = null;
    const tic = () => {
      if (!vivo || ya) return; const rem = LIMA_MEDIANOCHE - ahora();
      if (rem <= 0) { medianoche(prev !== null); return; }
      const s = Math.floor(rem / 1000), h = Math.min(99, Math.floor(s / 3600)); poner(pad(h) + pad(Math.floor(s / 60) % 60) + pad(s % 60)); prev = rem;
    };
    tic(); if (!ya) { poner(celdas.map(c => c.dataset.v).join("")); } const iv = setInterval(tic, 250); U.alCerrar(() => clearInterval(iv));
    if (!ya) { decir(F.intro); setTimeout(() => { if (vivo && !tocando && !ya) decir(F.falta); }, 9000); }
  };
  /* =====================================================================
     PARTE 2 · el regalo que se hace esperar (sala de teatro, pistas dulces, latido y desbloqueo a medianoche)
     ===================================================================== */
  const PIS = "valery-d23-pistas";
  const PISTAS = [
    "Mañana se abre una ventana muy especial, y te prometo que todavía hay más por venir: es otra forma de decirte lo mucho que me importas.",
    "Todo lo que hay detrás lo fui armando pensando en tu sonrisa, esa que me alegra el día sin que tú lo sepas.",
    "No hace falta que adivines nada, mi niña. Solo ven con calma y con el corazón tranquilo, que yo me encargo de lo demás.",
    "Antes de dormir quédate con esto: eres de las personas más bonitas que me ha dado la vida, y quería que lo supieras hoy."
  ];
  const SUSURROS = [
    "Toca el regalo. Si lo mantienes presionado, lo sientes latir.",
    "Qué ganas de verte sonreír cuando llegue mañana.",
    "Eres la razón de muchas de mis sonrisas diarias, y cuando no estoy a tu lado, pienso en ti y vuelve esa felicidad tan enorme.",
    "Contigo hasta esperar se vuelve bonito, mi niña.",
    "Sabes que yo te seguiré queriendo como lo he estado haciendo hasta ahora, y lo haré mucho más.",
    "Duerme tranquila, mi querida Valery, que lo bonito apenas está empezando."
  ];
  const FIN = "Ya no te puedo contar más, mi bella niña, que si no se me escapa la sorpresa. Lo demás es mañana. ❤️";
  const LISTO = "Tu regalo ya te espera, mi niña. Es el día 24. Ábrelo sin prisa, que está hecho con todo mi cariño. ❤️";
  function irDia24(ov) { ov.querySelector(".d6-x").click(); setTimeout(() => { const d = document.querySelectorAll("#doorGrid .door")[23]; if (d) { d.scrollIntoView({ block: "center", behavior: "smooth" }); d.classList.add("d23-llama"); setTimeout(() => d.classList.remove("d23-llama"), 6000); } }, 700); }
  /* motitas de polvo dentro del haz, corazoncitos que suben y las chispas que sueltan el regalo y los focos */
  function fondoSala(ov, P) {
    const c = el("canvas", "d23-bg"); ov.insertBefore(c, ov.firstChild); const x = c.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, t = 0, ult = performance.now(), vivo = true; U.alCerrar(() => { vivo = false; });
    const m = Array.from({ length: 55 }, () => ({ x: rnd(.26, .74), y: rnd(0, 1), r: rnd(.8, 2.4), v: rnd(.01, .04), f: rnd(0, TAU) }));
    const h = Array.from({ length: 12 }, () => ({ x: rnd(0, 1), y: rnd(.5, 1.1), s: rnd(10, 18), v: rnd(.02, .05), f: rnd(0, TAU) }));
    (function paso(now) {
      if (!vivo || !ov.isConnected) return; requestAnimationFrame(paso);
      const dt = Math.min(.05, (now - ult) / 1000); ult = now; t += dt; const r = ov.getBoundingClientRect();
      if (r.width !== W || r.height !== H) { W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter";
      m.forEach(d => { d.y -= d.v * dt * .5; if (d.y < -.02) d.y = 1.02; x.fillStyle = `rgba(255,236,190,${(.15 + .4 * Math.sin(t * 1.2 + d.f) ** 2).toFixed(2)})`; x.beginPath(); x.arc(d.x * W + Math.sin(t * .5 + d.f) * 8, d.y * H, d.r, 0, TAU); x.fill(); });
      x.globalCompositeOperation = "source-over"; x.textAlign = "center";
      h.forEach(k => { k.y -= k.v * dt; if (k.y < -.05) { k.y = 1.05; k.x = rnd(0, 1); } x.globalAlpha = .22; x.fillStyle = "#ff8fb4"; x.font = k.s + "px serif"; x.fillText("♥", k.x * W + Math.sin(t * .7 + k.f) * 14, k.y * H); });
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= dt; if (p.l <= 0) { P.splice(i, 1); continue; } p.vy += 120 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = Math.min(1, p.l * 1.5);
        if (p.h) { x.fillStyle = p.c; x.font = p.s * 5 + "px serif"; x.fillText("♥", p.x, p.y); } else { x.globalCompositeOperation = "lighter"; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.s, 0, TAU); x.fill(); x.globalCompositeOperation = "source-over"; } }
      x.globalAlpha = 1;
    })(ult);
  }
  FX.regaloD23 = function () {
    const ov = U.abrirCapa("d23 d23s", "El regalo que se hace esperar"), decir = U.narrador(ov), ahora = reloj(), P = [];
    let vivo = true, ya = false, abierto = false, n = 0, rep = 0, prev = null, nSus = 0, latiendo = null, tmr = null, mant = false, tCarta = null;
    U.alCerrar(() => { vivo = false; clearInterval(latiendo); clearTimeout(tCarta); });
    try { n = Math.min(4, +localStorage.getItem(PIS) || 0); } catch (_) {}
    musica23();
    ov.insertAdjacentHTML("afterbegin", '<div class="d23-sala" aria-hidden="true"><i class="haz"></i><i class="piso"></i><i class="charco"></i><i class="cenefa"></i><i class="tel l"></i><i class="tel r"></i></div>');
    fondoSala(ov, P);
    const box = el("button", "d23-regalo", '<i class="sombra"></i><i class="cuerpo"></i><i class="cinta"></i><i class="luz"></i><i class="tapa"></i><i class="cintat"></i><i class="mono"><b class="l"></b><b class="r"></b><b class="c1"></b><b class="c2"></b><b class="n"></b></i><span class="etiq">Para Valery<small>no abrir antes de las 00:00</small></span>');
    box.type = "button"; box.setAttribute("aria-label", "El regalo de la víspera");
    const meta = el("p", "d23-meta"), cuenta = el("p", "d23-cuenta"), acc = el("div", "d23-acc"), btn = el("button", "d23-btn", "✨ Abrir el regalo"); btn.type = "button"; btn.hidden = true; acc.appendChild(btn);
    ov.append(meta, box, cuenta, acc);
    const verMeta = () => { meta.textContent = "💌 " + n + " de 4 pistas"; };
    const mono = box.querySelector(".mono");
    const chispas = (hearts, k) => { const r = box.getBoundingClientRect(), o = ov.getBoundingClientRect(); for (let i = 0; i < k; i++) { const a = rnd(-Math.PI, 0), s = rnd(50, 210); P.push({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height * .25, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, l: rnd(.9, 1.8), s: rnd(1.6, 3.2), h: hearts && i % 2 === 0, c: pick(["#ffd45c", "#ff8fb4", "#fff4d6", "#ff6fa5"]) }); } };
    const carta = (txt) => { ov.querySelectorAll(".d23-carta").forEach(c => c.remove()); clearTimeout(tCarta); const c = el("button", "d23-carta", "<span>💌</span><p></p>"); c.type = "button"; c.querySelector("p").textContent = txt; ov.appendChild(c); const quita = () => { c.classList.add("va"); setTimeout(() => c.remove(), 500); }; c.onclick = quita; tCarta = setTimeout(quita, 11000); };
    const anim = (e, k, ms) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); setTimeout(() => e.classList.remove(k), ms); };
    const abrirCaja = () => {
      if (abierto) return; abierto = true; box.classList.add("abierto"); U.arpegio(); U.whoosh(); chispas(true, 70); if (navigator.vibrate) navigator.vibrate([90, 60, 90, 60, 220]);
      setTimeout(() => { if (!vivo) return; carta(LISTO); decir(""); btn.textContent = "✨ Ir al día 24"; btn.classList.add("grande"); }, 900);
    };
    const toca = () => {
      if (abierto) return; if (ya) { abrirCaja(); return; }
      anim(box, "tiembla", 650); anim(mono, "tiembla", 900); anim(box, "asoma", 1500); U.tono(150, 0, .22, "triangle", .06, 95); if (navigator.vibrate) navigator.vibrate(30);
      const i = n < 4 ? n : rep++ % 4; carta(PISTAS[i]); U.campanita(i * 2 + 1); chispas(true, 16);
      if (n < 4) { n++; try { localStorage.setItem(PIS, String(n)); } catch (_) {} verMeta(); if (n === 4) setTimeout(() => { if (vivo && !ya) decir(FIN); }, 2600); } else decir(FIN);
    };
    const latido = (on) => {
      clearInterval(latiendo); box.classList.toggle("latido", on); if (!on) return;
      const tum = () => { U.tono(110, 0, .16, "sine", .09, 70); U.tono(95, .2, .16, "sine", .07, 60); if (navigator.vibrate) navigator.vibrate([35, 90, 35]); chispas(true, 3); };
      tum(); latiendo = setInterval(tum, 900); decir("¿Lo sientes? Late como yo cuando pienso en ti, mi niña.");
    };
    box.addEventListener("pointerdown", () => { mant = false; clearTimeout(tmr); tmr = setTimeout(() => { mant = true; latido(true); }, 550); });
    const suelta = () => { clearTimeout(tmr); if (mant) { mant = false; latido(false); } };
    box.addEventListener("pointerup", () => { const fue = mant; suelta(); if (!fue) toca(); }); box.addEventListener("pointerleave", suelta); box.addEventListener("pointercancel", suelta);
    box.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toca(); } });
    box.addEventListener("contextmenu", (e) => e.preventDefault());
    btn.addEventListener("click", () => { if (abierto) irDia24(ov); else abrirCaja(); });
    const desbloquea = (enVivo) => {
      ya = true; box.classList.add("listo"); box.querySelector(".etiq small").textContent = "ya se puede abrir ✨"; cuenta.textContent = "ya es mañana, mi niña ✨"; btn.hidden = false; verMeta();
      decir("Ya es mañana. Toca el regalo, mi niña, que ya se puede abrir."); if (enVivo) { U.arpegio(); chispas(true, 40); if (navigator.vibrate) navigator.vibrate([60, 40, 60]); }
    };
    const tic = () => { if (!vivo || ya) return; const rem = LIMA_MEDIANOCHE - ahora(); if (rem <= 0) { desbloquea(prev !== null); return; } const s = Math.floor(rem / 1000); cuenta.textContent = "se abre en " + pad(Math.min(99, Math.floor(s / 3600))) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60); prev = rem; };
    verMeta(); tic(); const iv = setInterval(tic, 500); U.alCerrar(() => clearInterval(iv));
    if (!ya) { decir(SUSURROS[0]); const su = setInterval(() => { if (!vivo || ya || mant || ov.querySelector(".d23-carta")) return; nSus = (nSus + 1) % SUSURROS.length; decir(SUSURROS[nSus]); }, 9500); U.alCerrar(() => clearInterval(su)); }
    const salto = setInterval(() => { if (vivo && !abierto && !mant) anim(box, "salta", 900); }, 7000); U.alCerrar(() => clearInterval(salto));
  };
  /* =====================================================================
     PARTE 3 · la tira de nuestros días (cine con proyector: desliza la cinta y cada cuadrito se proyecta en la pantalla)
     ===================================================================== */
  const TIRA = "valery-d23-tira";
  const LIN = [
    "Todo gran amor tiene una primera escena. En la nuestra haces la señal de paz y sonríes bajito, sin saber que ya eras mi lugar favorito del mundo.",
    "Me pusiste dos vasos delante y el viento te despeinó sin permiso. Yo solo pensaba: que me toque compartir contigo todos los sabores que la vida tenga guardados.",
    "Hay personas que iluminan una fiesta entera; tú iluminas hasta un ascensor. Bastó esa media sonrisa de rojo para que yo quisiera quedarme entre pisos.",
    "Un salón, un panetón y el ruido de siempre. Y en medio de todo, esta certeza calladita: la Navidad sabe distinto desde que existes en mis días.",
    "Tus besos quedaron pintados en mi cara como medallas. Que se borre el labial, amor, pero que nunca se borren las ganas de reírnos así.",
    "Si me preguntan cómo se ve la felicidad, enseño esta foto: tú de lila al otro lado de la mesa y yo sonriendo como quien se ganó el premio mayor.",
    "Guardas árboles en tu celular; yo te guardo a ti mirándolos. Quiero una vida entera para descubrir todo lo que tus ojos encuentran bonito.",
    "Cierras los ojitos y sonríes, y el mundo se me pone en pausa. Mi mayor antojo, amor mío, siempre será verte así de contenta.",
    "Entre tantas butacas, yo solo necesitaba una: la que estaba junto a ti. Ninguna película tiene un final que me guste más que tu cabecita cerca de la mía.",
    "Tú mirabas la pantalla del celular y yo te miraba a ti. Hay amores que se declaran con grandes discursos; el mío también se declara entre tacos y papitas.",
    "Aquella huaca ha visto pasar siglos, y aun así apuesto a que pocas veces vio algo tan lindo como tu risa despeinada por el viento.",
    "Ni el cielo más despejado ni el jardín entero pudieron competir contigo. Eres esa belleza serena que uno mira y agradece en silencio.",
    "Las buganvilias florecen un tiempo; lo que siento por ti florece todo el año, y cada vez con más color.",
    "Dos bandejas, dos platitos de arroz, dos personas felices. Me encanta esa palabra cuando habla de nosotros: dos.",
    "Con el escudo de la facultad en el pecho y el cansancio encima, sigues siendo preciosa. Algún día celebraremos tus logros, y yo estaré aplaudiendo más fuerte que nadie.",
    "Apoyé la cabeza en tu hombro y sentí que había llegado a casa. No era un lugar, amor: eras tú.",
    "Te seguí unos pasos atrás, mirando tu blusa roja y tu cabello. Te seguiría así cualquier camino, hasta que me des la mano y lo andemos a la par.",
    "Perlitas en el vaso, rojo en las uñas y tú en tu mundo. Qué suerte la mía, que me dejas vivir en él.",
    "Casi no había luz, y no hizo falta. Entre colores y sombras, tu carita junto a la mía brillaba más que todo lo demás.",
    "Debajo de esa carpa de rayas me apoyé en ti y sonreí sin esfuerzo. Contigo la alegría no se posa ni se ensaya: simplemente sucede.",
    "Mira esos ojitos tranquilos junto a los míos. Si pudiera pedirle algo al tiempo, sería seguir encontrándolos a mi lado, año tras año.",
    "Volteaste sonriendo y me robaste el corazón otra vez. Puedes hacerlo las veces que quieras; es tuyo y no lo pienso reclamar.",
    "Un beso tuyo en mi mejilla y el resto de la feria dejó de existir. Eres el amor de mi vida, y te quiero muchísimo más de lo que cabe en toda esta película.",
    "Este cuadrito está en blanco porque lo más bonito aún no nos ha pasado.",
    "Aquí guardo sitio para mañana, y para todas las mañanas en las que quiero seguir eligiéndote."
  ];
  const CIERRE = "Veintitrés recuerdos y una sola verdad: eres el amor de mi vida. Gracias por existir, por quedarte y por dejarme quererte tanto. Esta película no tiene final, porque quiero seguir filmándola contigo. Te quiero muchísimo. 💗";
  /* La foto N va en el día N; los cuadritos 24 y 25 quedan en blanco. */
  const FOTOS = Object.fromEntries(Array.from({ length: 23 }, (_, i) => [i + 1, `media/fotos/d23-${i + 1}.jpg`]));
  function fondoCine(ov, P) {
    const c = el("canvas", "d23-bg"); ov.insertBefore(c, ov.firstChild); const x = c.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    const g = document.createElement("canvas"); g.width = g.height = 96; const gx = g.getContext("2d"), im = gx.createImageData(96, 96);
    let W = 0, H = 0, t = 0, ult = performance.now(), vivo = true, tg = 0, sc = null, th = 3; U.alCerrar(() => { vivo = false; });
    const m = Array.from({ length: 60 }, () => ({ u: rnd(-1, 1), y: rnd(.1, 1), r: rnd(.8, 2.2), v: rnd(.01, .035), f: rnd(0, TAU) }));
    (function paso(now) {
      if (!vivo || !ov.isConnected) return; requestAnimationFrame(paso);
      const dt = Math.min(.05, (now - ult) / 1000); ult = now; t += dt; const r = ov.getBoundingClientRect();
      if (r.width !== W || r.height !== H) { W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingEnabled = false; }
      x.clearRect(0, 0, W, H);
      x.globalCompositeOperation = "lighter";
      m.forEach(d => { d.y -= d.v * dt; if (d.y < .08) d.y = 1; const X = W * (.5 + d.u * (.06 + .3 * (1 - d.y))) + Math.sin(t * .6 + d.f) * 6; x.fillStyle = `rgba(255,236,190,${(.15 + .45 * Math.sin(t * 1.3 + d.f) ** 2).toFixed(2)})`; x.beginPath(); x.arc(X, d.y * H, d.r, 0, TAU); x.fill(); });
      x.globalCompositeOperation = "source-over";
      tg -= dt; if (tg <= 0) { tg = .09; for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() * 46; } gx.putImageData(im, 0, 0); }
      x.drawImage(g, 0, 0, W, H);
      if (!sc && Math.random() < .012) sc = { x: rnd(0, W), l: .14 }; if (sc) { sc.l -= dt; x.fillStyle = "rgba(255,255,255,.22)"; x.fillRect(sc.x, 0, 1, H); if (sc.l <= 0) sc = null; }
      th -= dt; if (th <= 0) { th = rnd(5, 9); P.push({ x: W * .09 + 28, y: H - 44, vx: rnd(-6, 6), vy: -rnd(40, 60), l: 3, s: 3, h: true, g: -4, c: "#ff8fb4" }); }
      x.textAlign = "center";
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= dt; if (p.l <= 0) { P.splice(i, 1); continue; } p.vy += (p.g == null ? 120 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = Math.min(1, p.l * 1.5);
        if (p.h) { x.fillStyle = p.c; x.font = p.s * 5 + "px serif"; x.fillText("♥", p.x, p.y); } else { x.globalCompositeOperation = "lighter"; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.s, 0, TAU); x.fill(); x.globalCompositeOperation = "source-over"; } }
      x.globalAlpha = 1;
    })(ult);
  }
  FX.tiraD23 = function () {
    const ov = U.abrirCapa("d23 d23c", "La tira de nuestros días"), decir = U.narrador(ov), P = [], G = window.ADVENT_CONTENT || [], hoy = abiertos();
    let vivo = true, foc = -1, tocado = false, auto = null, tVista = null, raf = 0, vistos = [], fin = false;
    try { vistos = JSON.parse(localStorage.getItem(TIRA) || "[]"); fin = localStorage.getItem(TIRA + "-fin") === "1"; } catch (_) {}
    U.alCerrar(() => { vivo = false; clearInterval(auto); clearTimeout(tVista); cancelAnimationFrame(raf); });
    musica23();
    ov.insertAdjacentHTML("afterbegin", '<div class="d23-cine" aria-hidden="true"><i class="haz"></i><i class="apl l"></i><i class="apl r"></i><i class="asientos"></i><i class="cab a"></i><i class="cab b"></i></div>');
    fondoCine(ov, P);
    const col = el("div", "d23-col"), pant = el("div", "d23-pantalla"), proy = el("div", "d23-proy"), caja = el("div", "d23-caja"), rollo = el("div", "d23-rollo"), meta = el("p", "d23-meta"), acc = el("div", "d23-acc"), btn = el("button", "d23-btn", "▶ Proyectar nuestros días");
    btn.type = "button"; acc.appendChild(btn); pant.appendChild(proy); caja.append(rollo, el("i", "d23-mira")); col.append(pant, caja); ov.append(meta, col, acc);
    const fr = Array.from({ length: 25 }, (_, i) => {
      const d = G[i] || {}, futuro = i > 22, b = el("button", "d23-fr" + (futuro ? " futuro" : !(i === 22 || hoy.has(i + 1)) ? " dormido" : ""), `<span class="i">${futuro ? "?" : d.icon || "✦"}</span><span class="n">${i + 1}</span><b class="v">♥</b>`);
      b.type = "button"; b.setAttribute("aria-label", futuro ? "Cuadrito " + (i + 1) + ", todavía en blanco" : "Día " + (i + 1) + ": " + (d.title || "")); if (vistos.includes(i + 1)) b.classList.add("vista"); rollo.appendChild(b); return b;
    });
    const verMeta = () => { meta.textContent = "🎞️ " + vistos.filter(d => d <= 23).length + " de 23 recuerdos"; };
    const chispas = (k) => { const r = pant.getBoundingClientRect(), o = ov.getBoundingClientRect(); for (let i = 0; i < k; i++) { const a = rnd(0, TAU), s = rnd(50, 200); P.push({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, l: rnd(.9, 1.7), s: rnd(1.6, 3), h: i % 2 === 0, c: pick(["#ffd45c", "#ff8fb4", "#fff4d6", "#ff6fa5"]) }); } };
    const intro = () => { proy.className = "d23-proy cambia"; proy.replaceChildren(el("span", "ico", "🎞️"), el("span", "tit", "Nuestros días"), el("span", "lin", "Cada cuadrito es un día que abriste. Desliza la tira, o toca uno, y te cuento qué pensaba yo en ese momento.")); };
    const proyecta = (i) => {
      const d = G[i] || {}, futuro = i > 22, num = el("span", "num", i === 22 ? "HOY · DÍA 23" : futuro ? "DÍA " + (i + 1) + " · POR FILMAR" : "DÍA " + (i + 1));
      const dibujo = () => el("span", "ico", futuro ? "✨" : d.icon || "✦");
      let ico = dibujo();
      if (!futuro && FOTOS[i + 1]) { ico = el("span", "foto d23-recuerdo", '<img alt="Un recuerdo de nosotros" src="' + FOTOS[i + 1] + '">'); ico.querySelector("img").onerror = () => ico.replaceWith(dibujo()); }
      const tit = el("span", "tit"), lin = el("span", "lin"); tit.textContent = futuro ? "Todavía en blanco" : d.title || ""; lin.textContent = LIN[i];
      proy.className = "d23-proy"; void proy.offsetWidth; proy.className = "d23-proy cambia"; proy.replaceChildren(num, ico, tit, lin);
      if (fr[i].classList.contains("dormido")) proy.appendChild(el("span", "nota", "Este día lo dejaste dormido, mi niña, pero acá sigue esperándote."));
    };
    const completo = () => { for (let d = 1; d <= 23; d++) if (!vistos.includes(d)) return false; return true; };
    const enfoca = (i) => {
      if (i === foc) return; foc = i; fr.forEach((f, k) => f.classList.toggle("foco", k === i)); U.tono(i > 22 ? 330 : 880, 0, .05, "square", .018); if (i < 23) U.campanita(i); proyecta(i); chispas(i > 22 ? 4 : 8); decir("");
      clearTimeout(tVista); if (i < 23) tVista = setTimeout(() => {
        if (!vivo || vistos.includes(i + 1)) return; vistos.push(i + 1); fr[i].classList.add("vista"); try { localStorage.setItem(TIRA, JSON.stringify(vistos)); } catch (_) {} verMeta();
        if (!fin && completo()) { fin = true; try { localStorage.setItem(TIRA + "-fin", "1"); } catch (_) {} U.arpegio(); chispas(50); decir(CIERRE); if (navigator.vibrate) navigator.vibrate([60, 40, 60]); }
      }, 1200);
    };
    const al = (i, suave) => { const f = fr[i]; rollo.scrollTo({ left: f.offsetLeft - (rollo.clientWidth - f.offsetWidth) / 2, behavior: suave && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" }); };
    const medio = () => { const c = rollo.getBoundingClientRect(), mid = c.left + c.width / 2; let b = 0, bd = 1e9; fr.forEach((f, k) => { const r = f.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - mid); if (dd < bd) { bd = dd; b = k; } }); return b; };
    rollo.addEventListener("scroll", () => { if (!tocado || raf) return; raf = requestAnimationFrame(() => { raf = 0; if (vivo) enfoca(medio()); }); }, { passive: true });
    const manual = () => { tocado = true; paraAuto(); };
    ["pointerdown", "wheel", "touchstart"].forEach(ev => rollo.addEventListener(ev, manual, { passive: true }));
    fr.forEach((f, i) => f.addEventListener("click", () => { tocado = true; paraAuto(); enfoca(i); al(i, true); }));
    function paraAuto() { if (!auto) return; clearInterval(auto); auto = null; btn.textContent = "▶ Proyectar nuestros días"; }
    const ir = (i) => { tocado = true; enfoca(i); al(i, true); };
    btn.addEventListener("click", () => {
      if (auto) { paraAuto(); return; } btn.textContent = "⏸ Pausar"; ir(foc < 0 || foc >= 22 ? 0 : foc + 1);
      auto = setInterval(() => { if (!vivo) return; if (foc >= 22) { paraAuto(); decir(completo() ? CIERRE : "Y esta película todavía no termina, mi niña."); return; } ir(foc + 1); }, 5200);
    });
    verMeta(); intro(); al(0, false);
    decir("Desliza la tira con el dedo, o toca un cuadrito. Cada uno es un día nuestro.");
  };
  /* =====================================================================
     PARTE 4 · el deseo de la víspera (lago de noche, farolito que se enciende y queda guardado en valery-d23-deseo)
     ===================================================================== */
  const DESEO = "valery-d23-deseo", BORR = "valery-d23-deseo-borrador", FECHA = "valery-d23-deseo-fecha";
  const leer = (k) => { try { return localStorage.getItem(k) || ""; } catch (_) { return ""; } }, guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  FX.deseoGuardadoD23 = () => leer(DESEO); /* para que el día 24 lo recupere */
  const CHIPS = ["Que sigamos teniendo momentos bonitos", "Paz, salud y mucha felicidad", "Que todo lo que sueño se cumpla"];
  const SUS4 = [
    "Si los deseos dependieran solo de mí, todos los tuyos ya estarían cumplidos.",
    "Ojalá tu deseo y el mío se parezcan muchísimo, mi niña.",
    "No sé cuántos deseos tiene una vida, pero ojalá en todos estés tú, mi bella niña.",
    "Lo que más deseo es seguir descubriendo cosas bonitas de ti, cada día un poquito más.",
    "Y si algún día se te olvida cuánto vales, acá hay una lucecita que te lo recuerda.",
    "Cada vez que pienso en ti, me nace pedir algo bonito para los dos."
  ];
  const FA = '<div class="bal"><i class="cap t"></i><div class="cuerpo"><i class="luz"></i><span class="texto"></span><i class="llama"></i></div><i class="cap b"></i><i class="borla"></i></div>';
  /* lago: cielo con luna, montañas lejanas, farolitos que suben, reflejos en el agua, hilo hasta la barquita, juncos y luciérnagas */
  function fondoLago(ov, P, S) {
    const c = el("canvas", "d23-bg"); ov.insertBefore(c, ov.firstChild); const x = c.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, t = 0, ult = performance.now(), vivo = true, tr = 1.5; const R = []; U.alCerrar(() => { vivo = false; });
    const est = Array.from({ length: 90 }, () => ({ x: rnd(0, 1), y: rnd(0, .55), r: rnd(.4, 1.5), f: rnd(0, TAU), v: rnd(.6, 2) }));
    const lej = Array.from({ length: 28 }, () => ({ x: rnd(0, 1), y: rnd(.1, .6), s: rnd(3, 7), v: rnd(.004, .012), f: rnd(0, TAU), c: pick(["255,190,110", "255,160,120", "255,210,150", "255,150,170"]) }));
    const canas = Array.from({ length: 16 }, (_, i) => ({ x: i < 8 ? rnd(0, .2) : rnd(.8, 1), h: rnd(80, 160), f: rnd(0, TAU) }));
    const luc = Array.from({ length: 20 }, () => ({ x: rnd(0, 1), y: rnd(.7, .98), f: rnd(0, TAU), v: rnd(.03, .08) }));
    const glow = (X, Y, r, cc, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${cc},${a})`); g.addColorStop(1, `rgba(${cc},0)`); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
    const rel = (e) => { const r = e.getBoundingClientRect(), o = ov.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width, h: r.height }; };
    (function paso(now) {
      if (!vivo || !ov.isConnected) return; requestAnimationFrame(paso);
      const dt = Math.min(.05, (now - ult) / 1000); ult = now; t += dt; const r0 = ov.getBoundingClientRect();
      if (r0.width !== W || r0.height !== H) { W = r0.width; H = r0.height; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
      const hz = H * .615; x.clearRect(0, 0, W, H);
      est.forEach(s => { x.fillStyle = `rgba(255,250,230,${(.2 + .65 * Math.sin(t * s.v + s.f) ** 2).toFixed(2)})`; x.beginPath(); x.arc(s.x * W, s.y * H, s.r, 0, TAU); x.fill(); });
      const mx = W * .78, my = H * .17, mr = Math.min(W, H) * .05 + 10;
      glow(mx, my, mr * 5, "255,240,200", .28); x.fillStyle = "#fff3c4"; x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.fill();
      [["#241648", 46, 1.3, 0], ["#170f33", 26, 2.2, 2]].forEach(([col, a, fr, ph]) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, hz); for (let i = 0; i <= W + 10; i += 10) x.lineTo(i, hz - 14 - (Math.sin(i / W * fr * TAU + ph) * .5 + .5) * a); x.lineTo(W, hz); x.closePath(); x.fill(); });
      x.globalCompositeOperation = "lighter";
      lej.forEach(l => { l.y -= l.v * dt; l.x += Math.sin(t * .3 + l.f) * .0003; if (l.y < .04) { l.y = .6; l.x = rnd(0, 1); } const X = l.x * W, Y = l.y * H; glow(X, Y, l.s * 4, l.c, .3); x.fillStyle = `rgba(${l.c},.9)`; x.beginPath(); x.ellipse(X, Y, l.s * .6, l.s * .85, 0, 0, TAU); x.fill(); });
      for (let i = 0; i < 12; i++) { const k = i / 12; x.fillStyle = `rgba(255,240,200,${(.2 * (1 - k)).toFixed(3)})`; const w = mr * 1.7 * (1 - k * .6) * (.7 + .3 * Math.sin(t * 2 + i)); x.fillRect(mx - w / 2 + Math.sin(t + i) * 4, hz + 6 + i * 11, w, 2.5); }
      x.globalCompositeOperation = "source-over";
      for (let i = 1; i <= 8; i++) { x.fillStyle = "rgba(255,255,255,.035)"; const w = W * (.25 + .1 * Math.sin(i * 3)), yy = hz + i * (H - hz) / 9; x.fillRect((W - w) / 2 + Math.sin(t * .5 + i) * 30, yy, w, 1.5); }
      tr -= dt; if (tr <= 0) { tr = rnd(1.5, 3.5); R.push({ x: rnd(.15, .85) * W, y: rnd(hz + 20, H - 40), r: 0, l: 2.6 }); }
      for (let i = R.length - 1; i >= 0; i--) { const q = R[i]; q.l -= dt; q.r += 26 * dt; if (q.l <= 0) { R.splice(i, 1); continue; } x.strokeStyle = `rgba(255,255,255,${(.16 * q.l / 2.6).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.ellipse(q.x, q.y, q.r, q.r * .28, 0, 0, TAU); x.stroke(); }
      x.globalCompositeOperation = "lighter";
      [[S.fa, S.fa.classList.contains("enc") ? 1 : .12, "255,170,80"], [S.mio, S.mio.classList.contains("ve") ? 1 : 0, "255,150,190"]].forEach(([e, lit, cc]) => {
        if (!lit) return; const f = rel(e), ry = Math.min(H - 24, hz + Math.max(20, (hz - f.y) * .9));
        for (let j = 0; j < 6; j++) { const w = f.w * (.5 - j * .07); x.fillStyle = `rgba(${cc},${(.2 * lit * (1 - j / 7)).toFixed(3)})`; x.fillRect(f.x - w / 2 + Math.sin(t * 3 + j) * 5, ry + j * 11, w, 5); }
      });
      x.globalCompositeOperation = "source-over";
      if (S.guardado) {
        const f = rel(S.fa), bx = W * .5 + Math.sin(t * .7) * 10, by = H * .8 + Math.sin(t * 1.3) * 3;
        x.strokeStyle = "rgba(255,214,120,.7)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(f.x, f.y + f.h * .5); x.quadraticCurveTo((f.x + bx) / 2 + Math.sin(t) * 14, (f.y + by) / 2 + 36, bx, by - 30); x.stroke();
        x.fillStyle = "#f3e6cf"; x.beginPath(); x.moveTo(bx - 28, by); x.lineTo(bx + 28, by); x.lineTo(bx + 17, by + 11); x.lineTo(bx - 17, by + 11); x.closePath(); x.fill();
        x.fillStyle = "#fff7ea"; x.beginPath(); x.moveTo(bx, by - 30); x.lineTo(bx + 22, by - 2); x.lineTo(bx, by - 2); x.closePath(); x.fill(); glow(bx, by - 6, 26, "255,200,120", .22);
      }
      canas.forEach(k => { const bx = k.x * W, s = Math.sin(t * .9 + k.f) * 10; x.strokeStyle = "#0a0618"; x.lineWidth = 3; x.beginPath(); x.moveTo(bx, H + 4); x.quadraticCurveTo(bx + s * .3, H - k.h * .5, bx + s, H - k.h); x.stroke(); x.fillStyle = "#2a160f"; x.fillRect(bx + s - 3, H - k.h - 6, 6, 20); });
      x.globalCompositeOperation = "lighter";
      luc.forEach(l => { l.x += Math.cos(t * .5 + l.f * 3) * l.v * dt * .4; l.y += Math.sin(t * .4 + l.f * 2) * l.v * dt * .3; if (l.x < 0) l.x = 1; if (l.x > 1) l.x = 0; glow(l.x * W, l.y * H, 11, "255,235,130", (.25 + .55 * Math.sin(t * 1.6 + l.f) ** 2).toFixed(2)); });
      x.textAlign = "center";
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= dt; if (p.l <= 0) { P.splice(i, 1); continue; } p.vy += (p.g == null ? 100 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = Math.min(1, p.l * 1.5);
        if (p.h) { x.globalCompositeOperation = "source-over"; x.fillStyle = p.c; x.font = p.s * 5 + "px serif"; x.fillText("♥", p.x, p.y); x.globalCompositeOperation = "lighter"; } else { x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.s, 0, TAU); x.fill(); } }
      x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    })(ult);
  }
  FX.vigiliaD23 = function () {
    const ov = U.abrirCapa("d23 d23l", "El deseo de la víspera"), decir = U.narrador(ov), ahora = reloj(), P = [];
    let vivo = true, ya = false, prev = null, modo = "e", deseo = leer(DESEO), nSus = 0, tBorr = null, tCarta = null; U.alCerrar(() => { vivo = false; clearTimeout(tBorr); clearTimeout(tCarta); });
    const fa = el("div", "d23-fa", FA), mio = el("div", "d23-fa mio", FA), S = { fa, mio, guardado: false };
    musica23(); fondoLago(ov, P, S);
    const card = el("div", "d23-escribe", '<label>Escribe un deseo bonito para lo que viene</label><textarea rows="2" maxlength="140" placeholder="Mi deseo es…" aria-label="Tu deseo"></textarea><div class="chips"></div><small class="cnt">0/140</small>');
    const ta = card.querySelector("textarea"), cnt = card.querySelector(".cnt"), chips = card.querySelector(".chips"), meta = el("p", "d23-meta"), acc = el("div", "d23-acc"), btn = el("button", "d23-btn", "🕯️ Encender mi deseo"); btn.type = "button"; acc.appendChild(btn);
    const txtFa = fa.querySelector(".texto"), txtMio = mio.querySelector(".texto"); txtMio.textContent = "♥";
    fa.setAttribute("role", "button"); fa.tabIndex = 0; mio.setAttribute("role", "button"); mio.tabIndex = 0; fa.setAttribute("aria-label", "Tu farolito"); mio.setAttribute("aria-label", "Mi farolito");
    CHIPS.forEach(t => { const b = el("button", "chip", t); b.type = "button"; b.onclick = () => { ta.value = t; ta.dispatchEvent(new Event("input")); }; chips.appendChild(b); });
    ov.append(meta, card, fa, mio, acc);
    const chispas = (el0, hearts, k) => { const r = el0.getBoundingClientRect(), o = ov.getBoundingClientRect(); for (let i = 0; i < k; i++) { const a = rnd(0, TAU), s = rnd(40, 170); P.push({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, l: rnd(.9, 1.8), s: rnd(1.6, 3.2), h: hearts && i % 2 === 0, c: pick(["#ffd45c", "#ff8fb4", "#fff4d6", "#ffb347"]) }); } };
    const carta = (txt) => { ov.querySelectorAll(".d23-carta").forEach(c => c.remove()); clearTimeout(tCarta); const c = el("button", "d23-carta", "<span>🏮</span><p></p>"); c.type = "button"; c.querySelector("p").textContent = txt; ov.appendChild(c); const q = () => { c.classList.add("va"); setTimeout(() => c.remove(), 500); }; c.onclick = q; tCarta = setTimeout(q, 12000); };
    ta.value = leer(BORR); const sync = () => { txtFa.textContent = ta.value; cnt.textContent = ta.value.length + "/140"; btn.disabled = modo === "e" && ta.value.trim().length < 3; clearTimeout(tBorr); tBorr = setTimeout(() => guarda(BORR, ta.value), 300); };
    ta.addEventListener("input", sync);
    const verBtn = () => { btn.classList.toggle("grande", ya && modo === "g"); btn.textContent = modo === "e" ? "🕯️ Encender mi deseo" : ya ? "✨ Ir al día 24" : "✏️ Cambiar mi deseo"; btn.disabled = modo === "e" && ta.value.trim().length < 3; };
    const escribir = () => {
      modo = "e"; S.guardado = false; fa.classList.remove("enc", "arriba"); mio.classList.remove("ve"); card.hidden = false; ta.value = deseo || leer(BORR); sync(); verBtn(); meta.textContent = "🏮 Escribe tu deseo";
      decir(ya ? "Ya es mañana, mi niña. Todavía puedes pedir tu deseo aquí; después abre el día 24." : "Pide un deseo bonito para lo que viene, mi niña. Yo lo guardo en esta luz hasta mañana.");
    };
    const guardado = (anima) => {
      modo = "g"; S.guardado = true; card.hidden = true; txtFa.textContent = deseo; fa.classList.add("enc", "arriba"); verBtn(); meta.textContent = "🏮 Tu deseo está guardado";
      setTimeout(() => { if (!vivo) return; mio.classList.add("ve"); chispas(mio, true, 10); }, anima ? 3000 : 0);
      decir(anima ? "Tu deseo ya quedó guardado, mi niña. Mañana, cuando abras el día 24, va a volver a aparecer. Y yo también pedí uno, ya verás cuál es cuando se cumpla." : "Tu deseo sigue aquí, bien cuidadito. Tócalo si quieres volver a leerlo.");
    };
    const enciende = () => {
      deseo = ta.value.trim(); if (deseo.length < 3) return; guarda(DESEO, deseo); guarda(FECHA, String(Date.now())); guarda(BORR, ""); btn.disabled = true;
      fa.classList.add("enc"); U.ruido(0, .5, 600, 2400, .12); U.tono(240, 0, .35, "triangle", .05, 520); setTimeout(() => U.campanita(4), 300); chispas(fa, true, 24); if (navigator.vibrate) navigator.vibrate([40, 60, 80]); decir("Listo. Tu deseo ya es una lucecita, y desde ahora yo cuido que no se apague. ❤️");
      setTimeout(() => { if (!vivo) return; U.whoosh(); U.arpegio(); guardado(true); }, 1700);
    };
    btn.addEventListener("click", () => { if (modo === "e") enciende(); else if (ya) irDia24(ov); else escribir(); });
    const toca = (e, txt) => () => { U.campanita(e === fa ? 5 : 3); chispas(e, true, 10); if (modo === "g" || e === mio) carta(txt()); };
    fa.addEventListener("click", toca(fa, () => "Tu deseo:\n“" + deseo + "”")); mio.addEventListener("click", () => { if (!mio.classList.contains("ve")) return; U.campanita(3); chispas(mio, true, 10); carta("Este es el mío, mi niña. Es un secreto, pero lo que sí te digo es que pienso en ti al pedirlo."); });
    [fa, mio].forEach(e => e.addEventListener("keydown", (k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); e.click(); } }));
    const tic = () => { if (!vivo || ya) return; const rem = LIMA_MEDIANOCHE - ahora(); if (rem > 0) { prev = rem; return; }
      ya = true; verBtn(); if (modo === "g") { decir("Ya es mañana, mi niña. Tu deseo te está esperando en el día 24. ✨"); if (prev !== null) { U.arpegio(); chispas(fa, true, 40); if (navigator.vibrate) navigator.vibrate([60, 40, 60]); } } else decir("Ya es mañana, mi niña. Todavía puedes pedir tu deseo aquí; después abre el día 24."); };
    if (deseo) guardado(false); else escribir(); tic(); const iv = setInterval(tic, 500); U.alCerrar(() => clearInterval(iv));
    const su = setInterval(() => { if (!vivo || modo !== "g" || ya || ov.querySelector(".d23-carta")) return; nSus = (nSus + 1) % SUS4.length; decir(SUS4[nSus]); }, 10000); U.alCerrar(() => clearInterval(su));
  };
  /* visitas por rincón (el cierre «Día 23 completo» llega en la última parte) */
  const VIS = "valery-d23-visitas", RINCONES = ["marquesinaD23", "regaloD23", "tiraD23", "vigiliaD23", "nocheD23"];
  const visitas = () => { try { return JSON.parse(localStorage.getItem(VIS) || "[]"); } catch (_) { return []; } };
  RINCONES.forEach(k => { const f = FX[k]; if (typeof f !== "function") return; FX[k] = function () { const v = visitas(); if (!v.includes(k)) { v.push(k); try { localStorage.setItem(VIS, JSON.stringify(v)); } catch (_) {} } return f.apply(this, arguments); }; });
})();
