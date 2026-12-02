/* Escenas 3D de la Entrega 12: Jax (personaje 3D que habla) y rosa que florece con carta.
 * Modelos procedurales hechos con Three.js. Si no hay conexión o WebGL, se usa una versión sencilla de respaldo. */
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
let T = null;
async function getThree() {
  if (T) return T;
  try { T = await import(THREE_URL); } catch (e) { console.warn("No se pudo cargar Three.js", e); T = null; }
  return T;
}

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const synth = window.speechSynthesis || null;

/* ---------- panel superpuesto ---------- */
let current = null;
export function closeAll() {
  if (!current) return;
  const c = current; current = null; c.dispose();
}
function openOverlay(kind, html, onClose) {
  closeAll();
  const el = document.createElement("div");
  el.className = `fx3d-overlay fx3d-${kind}`;
  el.innerHTML = `<button class="fx3d-close" type="button" aria-label="Cerrar">×</button>${html}`;
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
  const onKey = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); closeAll(); } };
  document.addEventListener("keydown", onKey, true);
  const handle = {
    el, tasks: [], token: { stop: false },
    dispose() {
      this.token.stop = true;
      document.removeEventListener("keydown", onKey, true);
      this.tasks.forEach((f) => { try { f(); } catch (e) { /* ignorar */ } });
      el.classList.remove("is-in");
      setTimeout(() => el.remove(), 380);
      if (onClose) onClose();
    }
  };
  el.querySelector(".fx3d-close").addEventListener("click", closeAll);
  current = handle;
  return handle;
}

/* ---------- bucle de render ---------- */
function startLoop(inst, state, handle) {
  let raf = 0, last = performance.now(), t = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    inst.tick(t, dt, state);
    inst.renderer.render(inst.scene, inst.cam);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  const onResize = () => inst.resize();
  window.addEventListener("resize", onResize);
  handle.tasks.push(() => {
    cancelAnimationFrame(raf); window.removeEventListener("resize", onResize);
    inst.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); });
    inst.renderer.dispose();
  });
}
function makeRenderer(wrap) {
  const w = wrap.clientWidth || 340, h = wrap.clientHeight || 380;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.domElement.className = "fx3d-canvas";
  wrap.appendChild(renderer.domElement);
  return { renderer, w, h };
}
const mat = (color, rough = 0.55, metal = 0) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

/* =========================================================
 * JAX 3D
 * ========================================================= */
function buildJax() {
  const purple = mat(0x9b5fd8, 0.5), purpleLight = mat(0xc197ef, 0.6), purpleDark = mat(0x6d38a8, 0.55);
  const pink = mat(0xf6a6cf, 0.65), white = mat(0xffffff, 0.35), black = mat(0x16101f, 0.3), yellow = mat(0xf4c63d, 0.45);
  const root = new T.Group(), body = new T.Group(); root.add(body);

  const torso = new T.Mesh(new T.CapsuleGeometry(0.42, 0.5, 10, 24), purple);
  torso.position.set(0, -0.35, 0); torso.scale.set(1, 1, 0.85); body.add(torso);
  const belly = new T.Mesh(new T.SphereGeometry(0.34, 24, 18), purpleLight);
  belly.scale.set(1, 1.25, 0.45); belly.position.set(0, -0.38, 0.3); body.add(belly);

  const head = new T.Group(); head.position.set(0, 0.55, 0); body.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(0.62, 40, 30), purple); skull.scale.set(1.08, 0.96, 1); head.add(skull);
  const muzzle = new T.Mesh(new T.SphereGeometry(0.3, 28, 20), purpleLight); muzzle.scale.set(1.2, 0.8, 0.8); muzzle.position.set(0, -0.14, 0.5); head.add(muzzle);
  const nose = new T.Mesh(new T.SphereGeometry(0.07, 16, 12), pink); nose.scale.set(1.2, 0.85, 0.9); nose.position.set(0, -0.03, 0.75); head.add(nose);
  for (const s of [-1, 1]) {
    const cheek = new T.Mesh(new T.SphereGeometry(0.09, 16, 12), pink); cheek.scale.set(1.2, 0.8, 0.4); cheek.position.set(s * 0.4, -0.12, 0.46); cheek.material = mat(0xf08bbd, 0.8); head.add(cheek);
  }
  const mouth = new T.Mesh(new T.SphereGeometry(0.12, 20, 14), black); mouth.scale.set(1.15, 0.06, 0.4); mouth.position.set(0, -0.22, 0.72); head.add(mouth);
  for (const s of [-1, 1]) {
    const tooth = new T.Mesh(new T.BoxGeometry(0.095, 0.14, 0.035), white); tooth.position.set(s * 0.052, -0.3, 0.725); head.add(tooth);
  }
  const eyes = [], pupils = [];
  for (const s of [-1, 1]) {
    const eg = new T.Group(); eg.position.set(s * 0.25, 0.15, 0.5);
    const ball = new T.Mesh(new T.SphereGeometry(0.2, 24, 18), white); ball.scale.set(1, 1.2, 0.55); eg.add(ball);
    const pupil = new T.Mesh(new T.SphereGeometry(0.085, 16, 12), black); pupil.position.set(0, -0.005, 0.1); pupil.scale.set(1, 1.15, 0.6); eg.add(pupil);
    const glint = new T.Mesh(new T.SphereGeometry(0.024, 10, 8), white); glint.position.set(0.03, 0.04, 0.145); eg.add(glint);
    head.add(eg); eyes.push(eg); pupils.push(pupil);
    const brow = new T.Mesh(new T.CapsuleGeometry(0.03, 0.14, 6, 10), purpleDark);
    brow.rotation.z = Math.PI / 2 + s * 0.28; brow.position.set(s * 0.27, 0.4, 0.42); head.add(brow);
  }
  /* orejas largas; la derecha doblada */
  const earInner = (len) => { const m = new T.Mesh(new T.CapsuleGeometry(0.085, len, 8, 14), pink); m.scale.set(1, 1, 0.4); m.position.z = 0.045; return m; };
  const earL = new T.Group(); earL.position.set(-0.3, 0.46, 0); earL.rotation.z = 0.18; head.add(earL);
  const eL = new T.Mesh(new T.CapsuleGeometry(0.15, 0.9, 8, 16), purple); eL.scale.set(1, 1, 0.5); eL.position.y = 0.55; earL.add(eL);
  const eLi = earInner(0.7); eLi.position.y = 0.55; earL.add(eLi);
  const earR = new T.Group(); earR.position.set(0.3, 0.46, 0); earR.rotation.z = -0.1; head.add(earR);
  const eR1 = new T.Mesh(new T.CapsuleGeometry(0.15, 0.4, 8, 16), purple); eR1.scale.set(1, 1, 0.5); eR1.position.y = 0.3; earR.add(eR1);
  const jointR = new T.Group(); jointR.position.y = 0.58; earR.add(jointR);
  const eR2 = new T.Mesh(new T.CapsuleGeometry(0.15, 0.5, 8, 16), purple); eR2.scale.set(1, 1, 0.5); eR2.position.y = 0.3; jointR.add(eR2);
  const eR2i = earInner(0.34); eR2i.position.y = 0.3; jointR.add(eR2i);

  /* gorguera de bufón */
  const collar = new T.Group(); collar.position.set(0, 0.02, 0); body.add(collar);
  const cols = [yellow, purpleDark, pink, yellow, purpleDark, pink, yellow, purpleDark, pink, yellow];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, g = new T.Group();
    g.position.set(Math.sin(a) * 0.36, 0.05, Math.cos(a) * 0.32);
    const cone = new T.Mesh(new T.ConeGeometry(0.13, 0.34, 12), cols[i]); cone.rotation.x = Math.PI / 2; cone.position.z = 0.17; g.add(cone);
    const ball = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), white); ball.position.z = 0.35; g.add(ball);
    g.lookAt(Math.sin(a) * 1.4, -0.35, Math.cos(a) * 1.3); collar.add(g);
  }
  /* brazos con guantes blancos */
  const mkArm = (s) => {
    const sh = new T.Group(); sh.position.set(s * 0.5, -0.08, 0);
    const up = new T.Mesh(new T.CapsuleGeometry(0.085, 0.4, 8, 14), purple); up.position.y = -0.3; sh.add(up);
    const cuff = new T.Mesh(new T.TorusGeometry(0.1, 0.035, 8, 18), yellow); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.56; sh.add(cuff);
    const hand = new T.Mesh(new T.SphereGeometry(0.15, 20, 16), white); hand.position.y = -0.68; sh.add(hand);
    const thumb = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), white); thumb.position.set(-s * 0.12, -0.64, 0.05); sh.add(thumb);
    body.add(sh); return sh;
  };
  const shoulderL = mkArm(-1), shoulderR = mkArm(1);
  /* piernas y zapatos */
  for (const s of [-1, 1]) {
    const leg = new T.Mesh(new T.CapsuleGeometry(0.11, 0.28, 8, 14), purpleDark); leg.position.set(s * 0.21, -1.12, 0); body.add(leg);
    const shoe = new T.Mesh(new T.SphereGeometry(0.17, 18, 14), white); shoe.scale.set(1, 0.6, 1.45); shoe.position.set(s * 0.21, -1.42, 0.09); body.add(shoe);
  }
  return { root, head, mouth, eyes, pupils, earL, earR, jointR, shoulderL, shoulderR };
}

function initJax(wrap) {
  const { renderer, w, h } = makeRenderer(wrap);
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(32, w / h, 0.1, 50);
  cam.position.set(0, 0.5, 8.6); cam.lookAt(0, 0.32, 0);
  scene.add(new T.HemisphereLight(0xfff2e6, 0x5a3a86, 1.25));
  const key = new T.DirectionalLight(0xfff0dd, 2.4); key.position.set(2.5, 3.5, 5); scene.add(key);
  const rim = new T.DirectionalLight(0xb27bff, 2.2); rim.position.set(-3.5, 2.2, -2.5); scene.add(rim);
  const fill = new T.PointLight(0xff9ad0, 6, 12, 2); fill.position.set(-2, 0.4, 3); scene.add(fill);
  const jax = buildJax(); scene.add(jax.root);
  let blinkAt = 2.2, blinkT = -1, open = 0;
  const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  return {
    renderer, scene, cam,
    resize() { const ww = wrap.clientWidth || w, hh = wrap.clientHeight || h; renderer.setSize(ww, hh); cam.aspect = ww / hh; cam.updateProjectionMatrix(); },
    tick(t, dt, st) {
      const sp = st.speaking;
      const pop = easeOutBack(clamp(t / 0.85, 0, 1));
      jax.root.scale.setScalar(Math.max(0.001, pop));
      jax.root.position.y = Math.sin(t * 2) * 0.04 - (1 - pop) * 0.6;
      jax.root.rotation.y = Math.sin(t * 0.7) * (sp ? 0.16 : 0.32);
      jax.head.rotation.x = sp ? Math.sin(t * 5.2) * 0.05 : Math.sin(t * 1.1) * 0.03;
      jax.head.rotation.z = Math.sin(t * 1.3) * 0.05;
      const target = sp ? 0.3 + 0.7 * Math.abs(Math.sin(t * 12 + Math.sin(t * 3) * 2)) : 0;
      open += (target - open) * Math.min(1, dt * 18);
      jax.mouth.scale.y = 0.06 + open * 1.05; jax.mouth.position.y = -0.22 - open * 0.035;
      if (t > blinkAt && blinkT < 0) { blinkT = 0; blinkAt = t + rand(2.4, 4.6); }
      let by = 1;
      if (blinkT >= 0) { blinkT += dt; by = 1 - Math.sin(clamp(blinkT / 0.16, 0, 1) * Math.PI) * 0.9; if (blinkT > 0.16) blinkT = -1; }
      jax.eyes.forEach((e) => { e.scale.y = by; });
      jax.pupils.forEach((p) => { p.position.x = Math.sin(t * 0.9) * 0.015; });
      jax.earL.rotation.z = 0.18 + Math.sin(t * 2.2) * 0.06;
      jax.earR.rotation.z = -0.1 + Math.sin(t * 2 + 1) * 0.06;
      jax.jointR.rotation.z = -1.05 + Math.sin(t * 3) * 0.12;
      const wave = t < 2.4;
      jax.shoulderR.rotation.z += ((wave ? 2.5 + Math.sin(t * 10) * 0.35 : 0.28 + Math.sin(t * 1.6) * 0.04) - jax.shoulderR.rotation.z) * Math.min(1, dt * 8);
      const gl = -(0.32 + (sp ? (0.5 + 0.5 * Math.sin(t * 3.2)) * 0.8 : 0));
      jax.shoulderL.rotation.z += (gl - jax.shoulderL.rotation.z) * Math.min(1, dt * 6);
      jax.shoulderL.rotation.x = sp ? Math.sin(t * 2.1) * 0.35 : 0;
    },
    dispose() { /* la limpieza común la hace startLoop */ }
  };
}

/* ---------- voz ---------- */
function pickVoice() {
  if (!synth) return null;
  const vs = synth.getVoices() || [];
  for (const p of ["es-pe", "es-mx", "es-us", "es-419", "es-es", "es"]) {
    const v = vs.find((x) => (x.lang || "").replace("_", "-").toLowerCase().startsWith(p));
    if (v) return v;
  }
  return null;
}
function speak(text) {
  return new Promise((resolve) => {
    let done = false, tm = 0;
    const words = text.split(/\s+/).length;
    const fin = () => { if (!done) { done = true; clearTimeout(tm); resolve(); } };
    if (!synth) { setTimeout(fin, words * 420 + 900); return; }
    tm = setTimeout(fin, words * 600 + 6000);
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "es-PE";
    u.rate = 0.98; u.pitch = 0.9; u.onend = fin; u.onerror = fin;
    synth.speak(u);
  });
}

const DEFAULT_JAX = [
  "¡Hola, Valery! Hoy es dos de diciembre y ya faltan 23 días para que sea Navidad.",
  "Te deseo un hermoso día y que la pases muy bien. Diviértete, y mucho éxito en la exposición de hoy.",
  "Sé que lo harás muy bien, así como expusiste en el escenario de la facultad, frente a todos y, en especial, frente a mí.",
  "Me sentí muy orgulloso de ti cuando te vi subir. No sabes las ganas que tenía de gritar en ese momento… y lo hice.",
  "Pero no quería opacar los aplausos del público, que te animaban a darlo todo, y eso fue justo lo que hiciste.",
  "Que tengas un bonito y maravilloso día.",
  "Te quiero muchísimo, mi queridísima Valery.",
  "Ya falta poco para la gran sorpresa. Solo ten paciencia, shi."
];

export async function showJax(opts) {
  const lines = Array.isArray(opts && opts.lines) && opts.lines.length ? opts.lines : DEFAULT_JAX;
  const h = openOverlay("jax", `
    <div class="fx3d-stage">
      <p class="fx3d-name">✦ JAX ✦</p>
      <div class="fx3d-canvas-wrap" data-wrap></div>
      <div class="fx3d-subtitle" aria-live="polite"><span>…</span></div>
      <button class="fx3d-replay" type="button" hidden>🔁 Escuchar otra vez</button>
    </div>`, opts && opts.onClose);
  const wrap = h.el.querySelector("[data-wrap]"), sub = h.el.querySelector(".fx3d-subtitle span"), replay = h.el.querySelector(".fx3d-replay");
  const state = { speaking: false };
  const three = await getThree();
  let ok = false;
  if (three) {
    try { const inst = initJax(wrap); startLoop(inst, state, h); ok = true; } catch (e) { console.warn("WebGL no disponible", e); }
  }
  if (!ok) {
    wrap.innerHTML = `<img class="fx3d-fallback-jax" src="media/personajes/cameos/jax.svg" alt="Jax">`;
    wrap.classList.add("fx3d-fallback");
  }
  /* la música de fondo baja mientras Jax habla */
  const bg = document.getElementById("backgroundMusicPlayer");
  let prevVol = null;
  if (bg) { prevVol = bg.volume; bg.volume = Math.min(prevVol, 0.1); h.tasks.push(() => { bg.volume = prevVol; }); }
  h.tasks.push(() => { if (synth) synth.cancel(); });

  async function run() {
    replay.hidden = true;
    await sleep(1500);
    for (let i = 0; i < lines.length; i++) {
      if (h.token.stop) return;
      sub.textContent = lines[i]; sub.classList.remove("swap"); void sub.offsetWidth; sub.classList.add("swap");
      state.speaking = true; wrap.classList.toggle("is-talking", true);
      await speak(lines[i]);
      state.speaking = false; wrap.classList.remove("is-talking");
      if (h.token.stop) return;
      await sleep(380);
    }
    if (h.token.stop) return;
    sub.textContent = "♥";
    replay.hidden = false;
    if (bg) bg.volume = prevVol;
  }
  replay.addEventListener("click", () => { if (bg) bg.volume = Math.min(prevVol, 0.1); run(); });
  if (synth && synth.getVoices().length === 0) await sleep(250);
  run();
}

/* =========================================================
 * ROSA 3D
 * ========================================================= */
function petalGeo(Wd, Ht, cup, curl, pal) {
  const geo = new T.PlaneGeometry(1, 1, 10, 14);
  const pos = geo.attributes.position, cols = [];
  const c0 = new T.Color(pal[0]), c1 = new T.Color(pal[1]), c2 = new T.Color(pal[2]), tmp = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getY(i) + 0.5, v = pos.getX(i) * 2;
    const prof = Math.pow(Math.sin(Math.PI * (0.05 + 0.9 * Math.pow(u, 1.4))), 0.55);
    const x = v * prof * Wd * 0.5, y = u * Ht;
    const z = -cup * v * v * prof + curl * Math.pow(u, 3);
    pos.setXYZ(i, x, y, z);
    if (u < 0.5) tmp.copy(c0).lerp(c1, u * 2); else tmp.copy(c1).lerp(c2, (u - 0.5) * 2);
    cols.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildRose() {
  const root = new T.Group(), head = new T.Group(); root.add(head);
  const red = [0x4a0714, 0xa80f2b, 0xe3274f], green = [0x123d1c, 0x2c7a3a, 0x58b05a];
  const redMat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.42, metalness: 0.05, emissive: 0x2a0008, emissiveIntensity: 0.6 });
  const greenMat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.55 });
  const layers = [
    { n: 3, R: 0.03, H: 0.75, W: 0.55, cup: 0.35, curl: 0.0, closed: 0.02, open: 0.35, delay: 0.0 },
    { n: 5, R: 0.08, H: 0.95, W: 0.7, cup: 0.3, curl: 0.05, closed: 0.06, open: 0.65, delay: 0.08 },
    { n: 7, R: 0.14, H: 1.1, W: 0.85, cup: 0.28, curl: 0.1, closed: 0.1, open: 0.95, delay: 0.16 },
    { n: 9, R: 0.2, H: 1.2, W: 0.95, cup: 0.25, curl: 0.16, closed: 0.14, open: 1.25, delay: 0.26 },
    { n: 11, R: 0.27, H: 1.25, W: 1.0, cup: 0.22, curl: 0.22, closed: 0.18, open: 1.55, delay: 0.38 }
  ];
  const petals = [];
  layers.forEach((L, li) => {
    const geo = petalGeo(L.W, L.H, L.cup, L.curl, red);
    for (let k = 0; k < L.n; k++) {
      const pivot = new T.Group(); pivot.rotation.y = (k / L.n) * Math.PI * 2 + li * 0.55 + rand(-0.08, 0.08);
      const mesh = new T.Mesh(geo, redMat); mesh.position.z = L.R; pivot.add(mesh); head.add(pivot);
      petals.push({ mesh, L, jit: rand(-0.12, 0.12) });
    }
  });
  const bud = new T.Mesh(new T.SphereGeometry(0.1, 16, 12), mat(0x5a0a1a, 0.5)); bud.position.y = 0.3; head.add(bud);
  const cup = new T.Mesh(new T.SphereGeometry(0.17, 18, 14), new T.MeshStandardMaterial({ color: 0x2c7a3a, roughness: 0.6 })); cup.scale.set(1, 0.8, 1); cup.position.y = -0.08; head.add(cup);
  const sepalGeo = petalGeo(0.3, 0.6, 0.1, 0, green);
  for (let i = 0; i < 5; i++) {
    const pv = new T.Group(); pv.rotation.y = (i / 5) * Math.PI * 2; pv.position.y = -0.05;
    const m = new T.Mesh(sepalGeo, greenMat); m.position.z = 0.08; m.rotation.x = 1.9; pv.add(m); head.add(pv);
  }
  const curve = new T.CatmullRomCurve3([new T.Vector3(0, -0.1, 0), new T.Vector3(0.05, -0.7, 0.05), new T.Vector3(-0.06, -1.4, -0.02), new T.Vector3(0.02, -2.1, 0.04)]);
  const stem = new T.Mesh(new T.TubeGeometry(curve, 40, 0.045, 10, false), new T.MeshStandardMaterial({ color: 0x2a7a38, roughness: 0.55 }));
  root.add(stem);
  const leafGeo = petalGeo(0.55, 0.9, 0.12, 0.08, green);
  [[-1.0, 0.5, 1.0], [-1.55, -2.3, -1.0]].forEach(([y, ry, s]) => {
    const pv = new T.Group(); pv.position.set(0, y, 0); pv.rotation.y = ry;
    const m = new T.Mesh(leafGeo, greenMat); m.position.z = 0.04; m.rotation.x = 1.15; m.scale.setScalar(0.85); pv.add(m); root.add(pv);
  });
  return { root, head, petals, layers };
}

function initRose(wrap, onBloomed) {
  const { renderer, w, h } = makeRenderer(wrap);
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(35, w / h, 0.1, 50);
  cam.position.set(0, 0.25, 6.8); cam.lookAt(0, -0.3, 0);
  scene.add(new T.HemisphereLight(0xffeedd, 0x331122, 1.1));
  const key = new T.DirectionalLight(0xfff0e0, 2.6); key.position.set(3, 5, 4); scene.add(key);
  const rim = new T.DirectionalLight(0xff88aa, 1.8); rim.position.set(-4, 2, -3); scene.add(rim);
  const glow = new T.PointLight(0xff5577, 6, 10, 2); glow.position.set(0, 0.7, 1.5); scene.add(glow);
  const rose = buildRose(); scene.add(rose.root);
  /* destellos que suben alrededor de la rosa */
  const N = 90, arr = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) { seeds.push({ a: rand(0, 6.28), r: rand(0.6, 1.8), y: rand(-1.6, 1.6), s: rand(0.15, 0.5) }); }
  const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(arr, 3));
  const pm = new T.PointsMaterial({ color: 0xffd9b0, size: 0.07, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
  const pts = new T.Points(pg, pm); scene.add(pts);
  let notified = false;
  return {
    renderer, scene, cam,
    resize() { const ww = wrap.clientWidth || w, hh = wrap.clientHeight || h; renderer.setSize(ww, hh); cam.aspect = ww / hh; cam.updateProjectionMatrix(); },
    tick(t, dt) {
      const p = clamp((t - 0.9) / 4.6, 0, 1);
      rose.petals.forEach(({ mesh, L, jit }) => {
        const lt = clamp((p - L.delay) / (1 - L.delay), 0, 1), e = lt * lt * (3 - 2 * lt);
        mesh.rotation.x = L.closed + (L.open - L.closed) * e + jit * e;
        mesh.position.z = L.R * (1 + 0.9 * e);
      });
      const grow = 0.75 + 0.25 * Math.min(1, t / 1.2);
      rose.root.scale.setScalar(grow);
      rose.root.rotation.y = t * 0.35; rose.root.position.y = Math.sin(t * 1.5) * 0.05;
      glow.intensity = 3 + p * 5 + Math.sin(t * 3) * 0.6;
      pm.opacity = clamp(p * 1.2, 0, 0.9);
      const pa = pg.attributes.position;
      for (let i = 0; i < N; i++) {
        const s = seeds[i]; s.y += dt * s.s; if (s.y > 1.9) s.y = -1.6;
        pa.setXYZ(i, Math.cos(s.a + t * 0.4) * s.r, s.y, Math.sin(s.a + t * 0.4) * s.r);
      }
      pa.needsUpdate = true;
      if (p >= 1 && !notified) { notified = true; onBloomed(); }
    },
    dispose() {}
  };
}

const DEFAULT_LETTER = "Mi querida Valery:\n\nComo esta rosa, tú floreces despacito y haces que todo a tu alrededor se vuelva más bonito. Gracias por tu ternura, por tu risa y por dejarme ser parte de tus días.\n\nQuiero que recuerdes que eres valiente, capaz y muy querida. Que todo lo que te propongas te salga hermoso.\n\nCon todo mi cariño.";

export async function showRose(opts) {
  const letter = (opts && opts.letter) || DEFAULT_LETTER;
  const h = openOverlay("rose", `
    <div class="fx3d-stage fx3d-rose-stage">
      <div class="fx3d-canvas-wrap fx3d-rose-wrap" data-wrap></div>
      <div class="fx3d-letter" hidden>
        <div class="fx3d-seal">♥</div>
        <div class="fx3d-letter-body"></div>
      </div>
    </div>`, opts && opts.onClose);
  const wrap = h.el.querySelector("[data-wrap]"), box = h.el.querySelector(".fx3d-letter");
  h.el.querySelector(".fx3d-letter-body").textContent = letter;
  const reveal = () => {
    if (h.token.stop) return;
    box.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("is-in")));
  };
  const three = await getThree();
  let ok = false;
  if (three) {
    try { const inst = initRose(wrap, reveal); startLoop(inst, {}, h); ok = true; } catch (e) { console.warn("WebGL no disponible", e); }
  }
  if (!ok) {
    wrap.innerHTML = `<div class="fx3d-emoji-rose">🌹</div>`;
    setTimeout(reveal, 3600);
  }
}
