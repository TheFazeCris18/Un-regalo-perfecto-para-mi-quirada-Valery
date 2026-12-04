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
  const plat = new T.Mesh(new T.CylinderGeometry(1.35, 1.45, 0.14, 48), new T.MeshStandardMaterial({ color: 0xe8b64a, roughness: 0.35, metalness: 0.5, emissive: 0x3a2200, emissiveIntensity: 0.3 }));
  plat.position.y = -1.6; scene.add(plat);
  const ringM = new T.Mesh(new T.TorusGeometry(1.4, 0.03, 8, 64), mat(0xff4d6d, 0.4)); ringM.rotation.x = Math.PI / 2; ringM.position.y = -1.53; scene.add(ringM);
  const shadow = new T.Mesh(new T.CircleGeometry(0.75, 32), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.525; scene.add(shadow);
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
      const target = st.level != null ? clamp(st.level * 1.15, 0, 1) : (sp ? 0.3 + 0.7 * Math.abs(Math.sin(t * 12 + Math.sin(t * 3) * 2)) : 0);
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

/* =========================================================
 * RAGATHA 3D (muñeca de trapo con pelo de lana roja)
 * ========================================================= */
function buildRagatha() {
  const skin = mat(0xf0c2ab, 0.75), skinDark = mat(0xd9998a, 0.8), blush = mat(0xf59aa8, 0.85);
  const yarn = new T.MeshStandardMaterial({ color: 0xc4414f, roughness: 0.95, side: T.DoubleSide }), yarnLight = mat(0xdd6874, 0.95), yarnDark = mat(0x9c2f3d, 0.95);
  const dress = mat(0xd23a4b, 0.7), dressDark = mat(0xa82838, 0.75), white = mat(0xffffff, 0.4), cream = mat(0xfff0d8, 0.6);
  const black = mat(0x1d1420, 0.3), thread = mat(0x2a1d22, 0.6), buttonM = mat(0x6b4630, 0.4), bowPink = mat(0xff9ec4, 0.55), shoeM = mat(0x7a2f3a, 0.5), patchM = mat(0xf6c9a8, 0.8);
  const root = new T.Group(), body = new T.Group(); root.add(body);

  /* vestido */
  const torso = new T.Mesh(new T.CapsuleGeometry(0.36, 0.4, 10, 24), dress); torso.position.set(0, -0.34, 0); torso.scale.set(1, 1, 0.85); body.add(torso);
  const skirt = new T.Mesh(new T.CylinderGeometry(0.34, 0.66, 0.55, 36), dress); skirt.position.set(0, -0.78, 0); body.add(skirt);
  const hem = new T.Mesh(new T.TorusGeometry(0.655, 0.03, 8, 48), cream); hem.rotation.x = Math.PI / 2; hem.position.set(0, -1.05, 0); body.add(hem);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, y = -0.6 - ((i % 5) / 4) * 0.38, r = 0.34 + ((-0.505 - y) / 0.55) * 0.32 + 0.012;
    const dot = new T.Mesh(new T.SphereGeometry(0.04, 10, 8), white); dot.scale.set(1, 1, 0.5); dot.position.set(Math.sin(a) * r, y, Math.cos(a) * r); dot.lookAt(Math.sin(a) * 3, y, Math.cos(a) * 3); body.add(dot);
  }
  const collar = new T.Mesh(new T.TorusGeometry(0.25, 0.06, 10, 32), cream); collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.14, 0.02); collar.scale.set(1, 0.85, 1); body.add(collar);
  for (const s of [-1, 1]) { /* lacito del pecho */
    const wing = new T.Mesh(new T.ConeGeometry(0.1, 0.2, 14), bowPink); wing.rotation.z = s * Math.PI / 2; wing.position.set(s * 0.1, 0.0, 0.33); body.add(wing);
  }
  const knot = new T.Mesh(new T.SphereGeometry(0.05, 12, 10), bowPink); knot.position.set(0, 0.0, 0.34); body.add(knot);

  /* cabeza */
  const head = new T.Group(); head.position.set(0, 0.55, 0); body.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(0.6, 40, 30), skin); skull.scale.set(1.06, 0.98, 1); head.add(skull);
  const nose = new T.Mesh(new T.SphereGeometry(0.045, 12, 10), skinDark); nose.position.set(0, -0.07, 0.585); head.add(nose);
  for (const s of [-1, 1]) {
    const cheek = new T.Mesh(new T.SphereGeometry(0.1, 16, 12), blush); cheek.scale.set(1.3, 0.8, 0.4); cheek.position.set(s * 0.34, -0.14, 0.46); cheek.lookAt(s * 1.5, -0.14, 1.6); head.add(cheek);
  }
  const mouth = new T.Mesh(new T.SphereGeometry(0.12, 20, 14), mat(0x6a2430, 0.4)); mouth.scale.set(1.3, 0.06, 0.4); mouth.position.set(0, -0.26, 0.54); head.add(mouth);
  for (const s of [-1, 1]) { /* puntadas de la sonrisa */
    const st = new T.Mesh(new T.BoxGeometry(0.1, 0.018, 0.018), thread); st.position.set(s * 0.18, -0.23, 0.53); st.rotation.z = -s * 0.5; head.add(st);
  }
  /* remiendo con puntadas en la mejilla */
  const patch = new T.Mesh(new T.BoxGeometry(0.17, 0.17, 0.02), patchM); patch.position.set(0.42, -0.02, 0.4); patch.rotation.set(0, 0.8, 0.25); head.add(patch);
  for (const r of [0.785, -0.785]) { const x = new T.Mesh(new T.BoxGeometry(0.2, 0.014, 0.014), thread); x.position.set(0.425, -0.02, 0.405); x.rotation.set(0, 0.8, 0.25 + r); head.add(x); }

  /* ojos: uno normal y uno de botón */
  const eyes = [], pupils = [];
  for (const s of [-1, 1]) {
    const eg = new T.Group(); eg.position.set(s * 0.24, 0.1, 0.5);
    if (s === -1) {
      const bt = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.05, 28), buttonM); bt.rotation.x = Math.PI / 2; bt.position.z = 0.03; eg.add(bt);
      const rim = new T.Mesh(new T.TorusGeometry(0.15, 0.02, 8, 28), mat(0x8a5a3c, 0.4)); rim.position.z = 0.058; eg.add(rim);
      for (const r of [0.785, -0.785]) { const c = new T.Mesh(new T.BoxGeometry(0.2, 0.018, 0.018), black); c.position.z = 0.06; c.rotation.z = r; eg.add(c); }
    } else {
      const ball = new T.Mesh(new T.SphereGeometry(0.17, 24, 18), white); ball.scale.set(1, 1.15, 0.5); eg.add(ball);
      const pupil = new T.Mesh(new T.SphereGeometry(0.075, 16, 12), black); pupil.position.set(0, -0.005, 0.07); pupil.scale.set(1, 1.1, 0.6); eg.add(pupil);
      const glint = new T.Mesh(new T.SphereGeometry(0.022, 10, 8), white); glint.position.set(0.03, 0.04, 0.11); eg.add(glint);
      pupils.push(pupil);
    }
    head.add(eg); eyes.push(eg);
    const brow = new T.Mesh(new T.CapsuleGeometry(0.025, 0.12, 6, 10), yarnDark); brow.rotation.z = Math.PI / 2 - s * 0.22; brow.position.set(s * 0.25, 0.33, 0.5); head.add(brow);
  }

  /* pelo de lana: casquete + nuca + flequillo + dos coletas */
  const cap = new T.Mesh(new T.SphereGeometry(0.64, 36, 22, 0, Math.PI * 2, 0, 1.15), yarn); cap.scale.set(1.1, 1, 1.05); cap.position.set(0, 0.2, -0.1); head.add(cap);
  const nape = new T.Mesh(new T.SphereGeometry(0.58, 28, 20), yarn); nape.position.set(0, 0.1, -0.2); head.add(nape);
  for (let i = 0; i < 26; i++) { /* grumitos de lana */
    const th = 0.1 + (i / 26) * 1.0, ph = i * 2.4, b = new T.Mesh(new T.SphereGeometry(0.075, 10, 8), i % 3 ? yarnLight : yarnDark);
    b.position.set(Math.sin(th) * Math.cos(ph) * 0.66 * 1.1, 0.2 + Math.cos(th) * 0.66, -0.1 + Math.sin(th) * Math.sin(ph) * 0.66 * 1.05); head.add(b);
  }
  for (let i = 0; i < 7; i++) { /* flequillo */
    const x = -0.45 + i * 0.15, b = new T.Mesh(new T.SphereGeometry(0.11, 12, 10), i % 2 ? yarn : yarnLight);
    b.position.set(x, 0.5 - Math.abs(x) * 0.28, 0.46 - Math.abs(x) * 0.25); b.scale.set(1, 1.15, 0.9); head.add(b);
  }
  const mkPig = (s) => {
    const g = new T.Group(); g.position.set(s * 0.6, 0.5, -0.05); g.rotation.z = -s * 0.5; head.add(g);
    const top = new T.Mesh(new T.SphereGeometry(0.2, 18, 14), yarn); g.add(top);
    const tie = new T.Mesh(new T.TorusGeometry(0.17, 0.035, 8, 24), bowPink); tie.rotation.x = Math.PI / 2; tie.position.y = -0.12; g.add(tie);
    [[0.2, 0.2, 0], [0.18, 0.12, 0.2], [0.15, 0.12, 0.4], [0.12, 0.1, 0.58]].forEach(([r, dx, dy], i) => {
      const b = new T.Mesh(new T.SphereGeometry(r, 14, 12), i % 2 ? yarnLight : yarn); b.position.set(s * dx * (i ? 0.4 : 0), -0.2 - i * 0.2, 0); g.add(b);
    });
    return g;
  };
  const pigL = mkPig(-1), pigR = mkPig(1);

  /* brazos con mangas rojas y manitas de trapo */
  const mkArm = (s) => {
    const sh = new T.Group(); sh.position.set(s * 0.46, -0.06, 0);
    const up = new T.Mesh(new T.CapsuleGeometry(0.085, 0.4, 8, 14), dressDark); up.position.y = -0.3; sh.add(up);
    const cuff = new T.Mesh(new T.TorusGeometry(0.1, 0.03, 8, 18), cream); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.56; sh.add(cuff);
    const hand = new T.Mesh(new T.SphereGeometry(0.14, 20, 16), skin); hand.position.y = -0.67; sh.add(hand);
    const thumb = new T.Mesh(new T.SphereGeometry(0.055, 12, 10), skin); thumb.position.set(-s * 0.11, -0.63, 0.05); sh.add(thumb);
    body.add(sh); return sh;
  };
  const shoulderL = mkArm(-1), shoulderR = mkArm(1);

  /* piernas con medias a rayas y zapatitos */
  for (const s of [-1, 1]) {
    const leg = new T.Mesh(new T.CapsuleGeometry(0.09, 0.22, 8, 14), white); leg.position.set(s * 0.2, -1.2, 0); body.add(leg);
    for (const y of [-1.14, -1.27]) { const st = new T.Mesh(new T.TorusGeometry(0.092, 0.02, 8, 18), dress); st.rotation.x = Math.PI / 2; st.position.set(s * 0.2, y, 0); body.add(st); }
    const shoe = new T.Mesh(new T.SphereGeometry(0.17, 18, 14), shoeM); shoe.scale.set(1, 0.6, 1.45); shoe.position.set(s * 0.2, -1.42, 0.09); body.add(shoe);
  }
  return { root, head, mouth, eyes, pupils, earL: pigL, earR: pigR, shoulderL, shoulderR };
}

function initRagatha(wrap) {
  const { renderer, w, h } = makeRenderer(wrap);
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(32, w / h, 0.1, 50);
  cam.position.set(0, 0.5, 8.6); cam.lookAt(0, 0.32, 0);
  scene.add(new T.HemisphereLight(0xfff2e6, 0x7a3a66, 1.3));
  const key = new T.DirectionalLight(0xfff0dd, 2.4); key.position.set(2.5, 3.5, 5); scene.add(key);
  const rim = new T.DirectionalLight(0xff8fb8, 2.2); rim.position.set(-3.5, 2.2, -2.5); scene.add(rim);
  const fill = new T.PointLight(0xffc27a, 6, 12, 2); fill.position.set(-2, 0.4, 3); scene.add(fill);
  const rag = buildRagatha(); scene.add(rag.root);
  const plat = new T.Mesh(new T.CylinderGeometry(1.35, 1.45, 0.14, 48), new T.MeshStandardMaterial({ color: 0xf0a6c0, roughness: 0.35, metalness: 0.4, emissive: 0x3a0f22, emissiveIntensity: 0.3 }));
  plat.position.y = -1.6; scene.add(plat);
  const ringM = new T.Mesh(new T.TorusGeometry(1.4, 0.03, 8, 64), mat(0xffd166, 0.4)); ringM.rotation.x = Math.PI / 2; ringM.position.y = -1.53; scene.add(ringM);
  const shadow = new T.Mesh(new T.CircleGeometry(0.8, 32), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.525; scene.add(shadow);
  let blinkAt = 2.6, blinkT = -1, open = 0;
  const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  return {
    renderer, scene, cam,
    resize() { const ww = wrap.clientWidth || w, hh = wrap.clientHeight || h; renderer.setSize(ww, hh); cam.aspect = ww / hh; cam.updateProjectionMatrix(); },
    tick(t, dt, st) {
      const sp = st.speaking;
      const pop = easeOutBack(clamp(t / 0.85, 0, 1));
      rag.root.scale.setScalar(Math.max(0.001, pop));
      rag.root.position.y = Math.sin(t * 1.8) * 0.045 - (1 - pop) * 0.6;
      rag.root.rotation.y = Math.sin(t * 0.6) * (sp ? 0.14 : 0.28);
      rag.head.rotation.x = sp ? Math.sin(t * 4.6) * 0.045 : Math.sin(t * 1.1) * 0.03;
      rag.head.rotation.z = Math.sin(t * 1.2) * (sp ? 0.09 : 0.06);
      const target = st.level != null ? clamp(st.level * 1.15, 0, 1) : (sp ? 0.3 + 0.7 * Math.abs(Math.sin(t * 11 + Math.sin(t * 3) * 2)) : 0);
      open += (target - open) * Math.min(1, dt * 18);
      rag.mouth.scale.y = 0.06 + open * 1.0; rag.mouth.position.y = -0.26 - open * 0.03;
      if (t > blinkAt && blinkT < 0) { blinkT = 0; blinkAt = t + rand(2.4, 4.6); }
      let by = 1;
      if (blinkT >= 0) { blinkT += dt; by = 1 - Math.sin(clamp(blinkT / 0.16, 0, 1) * Math.PI) * 0.9; if (blinkT > 0.16) blinkT = -1; }
      rag.eyes.forEach((e) => { e.scale.y = by; });
      rag.pupils.forEach((p) => { p.position.x = Math.sin(t * 0.9) * 0.015; });
      rag.earL.rotation.z = 0.5 + Math.sin(t * 2.3) * 0.08; /* las coletas se balancean */
      rag.earR.rotation.z = -0.5 + Math.sin(t * 2.1 + 1) * 0.08;
      const wave = t < 2.4;
      rag.shoulderR.rotation.z += ((wave ? 2.5 + Math.sin(t * 10) * 0.35 : 0.26 + Math.sin(t * 1.5) * 0.04) - rag.shoulderR.rotation.z) * Math.min(1, dt * 8);
      const gl = -(0.3 + (sp ? (0.5 + 0.5 * Math.sin(t * 2.8)) * 0.7 : 0));
      rag.shoulderL.rotation.z += (gl - rag.shoulderL.rotation.z) * Math.min(1, dt * 6);
      rag.shoulderL.rotation.x = sp ? Math.sin(t * 2.0) * 0.3 : 0;
    },
    dispose() { /* la limpieza común la hace startLoop */ }
  };
}

/* ---------- voz ---------- */
let VOICE_KEY = "valery_jax_voice", VOICE_KIND = "male", VOICE_PITCH = 0;
function voiceScore(v) {
  const n = (v.name || "").toLowerCase(), l = (v.lang || "").toLowerCase().replace("_", "-");
  if (!l.startsWith("es")) return -100;
  let s = 0;
  if (/natural|neural|online/.test(n)) s += 50;
  if (/google/.test(n)) s += 25;
  if (/siri|premium|enhanced|mejorada|ampliada/.test(n)) s += 30;
  const isM = /jorge|alvaro|álvaro|diego|pablo|raul|raúl|alonso|gonzalo|andres|andrés|juan|jaime|carlos|male|hombre|enrique|miguel/.test(n);
  const isF = /sabina|helena|laura|paulina|monica|mónica|elvira|dalia|female|mujer|lucia|lucía|elena|paloma|marisol|camila|salome|salomé|valentina|catalina|renata|ximena/.test(n);
  if (VOICE_KIND === "female") { if (isF) s += 20; if (isM) s -= 15; } else { if (isM) s += 20; if (isF) s -= 15; }
  if (/desktop/.test(n)) s -= 12;
  if (l.startsWith("es-pe")) s += 6; else if (/^es-(mx|us|419|ar|co|cl)/.test(l)) s += 4; else if (l.startsWith("es-es")) s += 2;
  return s;
}
function spanishVoices() {
  if (!synth) return [];
  return (synth.getVoices() || []).filter((v) => voiceScore(v) > -50).sort((a, b) => voiceScore(b) - voiceScore(a));
}
function chosenVoice() {
  const list = spanishVoices();
  let saved = null;
  try { saved = localStorage.getItem(VOICE_KEY); } catch (e) { /* ignorar */ }
  return list.find((v) => v.name === saved) || list[0] || null;
}
/* Cada frase se divide en oraciones con su propia entonación (más natural que un tono plano). */
function speak(text) {
  return new Promise((resolve) => {
    let done = false, tm = 0;
    const words = text.split(/\s+/).length;
    const fin = () => { if (!done) { done = true; clearTimeout(tm); resolve(); } };
    if (!synth) { setTimeout(fin, words * 420 + 900); return; }
    tm = setTimeout(fin, words * 650 + 7000);
    const chunks = (text.replace(/…/g, "...").match(/[^.!?]+(?:\.\.\.|[.!?])*/g) || [text]).map((c) => c.trim()).filter(Boolean);
    const v = chosenVoice();
    chunks.forEach((c, i) => {
      const u = new SpeechSynthesisUtterance(c);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "es-MX";
      let rate = 1.04, pitch = 1.05 + VOICE_PITCH;
      if (/^¡|!$/.test(c)) { pitch += 0.1; rate += 0.04; }
      if (/\?$/.test(c)) pitch += 0.06;
      if (/\.\.\.$/.test(c)) rate -= 0.06;
      if (i === chunks.length - 1) rate -= 0.04;
      u.rate = clamp(rate + rand(-0.02, 0.02), 0.8, 1.3); u.pitch = clamp(pitch + rand(-0.025, 0.025), 0.6, 1.5); u.volume = 1;
      if (i === chunks.length - 1) { u.onend = fin; u.onerror = fin; } else u.onerror = fin;
      synth.speak(u);
    });
  });
}
/* Si existen grabaciones propias (mp3), Jax las reproduce moviendo la boca al ritmo del audio. */
let audioCtx = null;
function playFile(url, state, handle) {
  return new Promise((resolve) => {
    let done = false, iv = 0;
    const a = new Audio(url); a.preload = "auto";
    const fin = (ok) => { if (done) return; done = true; clearInterval(iv); state.level = null; resolve(ok); };
    let analyser = null;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const src = audioCtx.createMediaElementSource(a);
      analyser = audioCtx.createAnalyser(); analyser.fftSize = 256;
      src.connect(analyser); analyser.connect(audioCtx.destination);
    } catch (e) { analyser = null; }
    const buf = new Uint8Array(128);
    iv = setInterval(() => {
      if (!analyser) { state.level = null; return; }
      analyser.getByteTimeDomainData(buf);
      let m = 0; for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
      state.level = clamp(m / 55, 0, 1);
    }, 40);
    a.onended = () => fin(true); a.onerror = () => fin(false);
    handle.tasks.push(() => { a.pause(); fin(true); });
    a.play().catch(() => fin(false));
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

const DEFAULT_RAGATHA = [
  "¡Hola, Valery! Soy Ragatha, y hoy me tocó acompañarte en un día lleno de música.",
  "Hoy es tres de diciembre y solo faltan 22 días para Navidad. ¡Cómo vuela el tiempo!",
  "Dicen que cada nota guarda un sentimiento, y las que verás caer en el piano llevan mucho cariño para ti.",
  "Toca las teclas con calma, escucha cada una y deja que la melodía te abrace.",
  "Ojalá esta canción te regale una sonrisa, de esas que iluminan todo el cuarto.",
  "Mereces días suaves, bonitos y llenos de cosas que te hagan muy feliz.",
  "Gracias por ser quien eres, Valery. ¡Anda, ve a tocar ese piano, que las estrellas ya te esperan!"
];
const JAX_CFG = { kind: "jax", name: "JAX", init: () => initJax, lines: DEFAULT_JAX, img: "media/personajes/cameos/jax.svg", voice: "male", pitch: 0 };
const RAGATHA_CFG = { kind: "ragatha", name: "RAGATHA", init: () => initRagatha, lines: DEFAULT_RAGATHA, img: "media/personajes/cameos/ragatha.svg", voice: "female", pitch: 0.1 };
export const showJax = (opts) => showTalker(opts, JAX_CFG);
export const showRagatha = (opts) => showTalker(opts, RAGATHA_CFG);

async function showTalker(opts, cfg) {
  const lines = Array.isArray(opts && opts.lines) && opts.lines.length ? opts.lines : cfg.lines;
  const audioList = Array.isArray(opts && opts.audio) ? opts.audio : [];
  VOICE_KEY = `valery_${cfg.kind}_voice`; VOICE_KIND = cfg.voice; VOICE_PITCH = cfg.pitch;
  const h = openOverlay(cfg.kind, `
    ${circusEnv()}
    <div class="fx3d-stage">
      <p class="fx3d-name">✦ ${cfg.name} ✦</p>
      <div class="fx3d-canvas-wrap" data-wrap></div>
      <div class="fx3d-subtitle" aria-live="polite"><span>…</span></div>
      <label class="fx3d-voice-row" hidden>🎙 Voz <select class="fx3d-voice"></select></label>
      <button class="fx3d-replay" type="button" hidden>🔁 Escuchar otra vez</button>
    </div>`, opts && opts.onClose);
  const wrap = h.el.querySelector("[data-wrap]"), sub = h.el.querySelector(".fx3d-subtitle span"), replay = h.el.querySelector(".fx3d-replay");
  const row = h.el.querySelector(".fx3d-voice-row"), sel = h.el.querySelector(".fx3d-voice");
  const state = { speaking: false, level: null };
  const three = await getThree();
  let ok = false;
  if (three) {
    try { const inst = cfg.init()(wrap); startLoop(inst, state, h); ok = true; } catch (e) { console.warn("WebGL no disponible", e); }
  }
  if (!ok) {
    wrap.innerHTML = `<img class="fx3d-fallback-jax" src="${cfg.img}" alt="${cfg.name}">`;
    wrap.classList.add("fx3d-fallback");
  }
  /* selector de voz: la mejor voz depende del navegador y del dispositivo */
  const fillVoices = () => {
    const list = spanishVoices();
    if (audioList.some(Boolean) || list.length < 2) { row.hidden = true; return; }
    const cur = chosenVoice();
    sel.textContent = "";
    list.forEach((v) => { const o = document.createElement("option"); o.value = v.name; o.textContent = `${v.name} (${v.lang})`; sel.appendChild(o); });
    if (cur) sel.value = cur.name;
    row.hidden = false;
  };
  sel.addEventListener("change", () => { try { localStorage.setItem(VOICE_KEY, sel.value); } catch (e) { /* ignorar */ } });
  if (synth) { synth.onvoiceschanged = fillVoices; fillVoices(); }
  const bg = document.getElementById("backgroundMusicPlayer");
  let prevVol = null;
  if (bg) { prevVol = bg.volume; bg.volume = Math.min(prevVol, 0.1); h.tasks.push(() => { bg.volume = prevVol; }); }
  h.tasks.push(() => { if (synth) { synth.cancel(); synth.onvoiceschanged = null; } });

  async function run() {
    replay.hidden = true;
    await sleep(1500);
    for (let i = 0; i < lines.length; i++) {
      if (h.token.stop) return;
      sub.textContent = lines[i]; sub.classList.remove("swap"); void sub.offsetWidth; sub.classList.add("swap");
      state.speaking = true; wrap.classList.toggle("is-talking", true);
      let played = false;
      if (audioList[i]) played = await playFile(audioList[i], state, h);
      if (!played && !h.token.stop) await speak(lines[i]);
      state.speaking = false; wrap.classList.remove("is-talking");
      if (h.token.stop) return;
      await sleep(320);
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
 * AMBIENTES DE FONDO (HTML/CSS)
 * ========================================================= */
function jungleEnv() {
  let h = '<div class="fx3d-env fx3d-env-jungle"><div class="env-sun"></div><div class="env-rays"></div>';
  for (let i = 0; i < 18; i++) {
    const edge = Math.random() < 0.7, s = rand(180, 380);
    const x = edge ? (Math.random() < 0.5 ? rand(-14, 22) : rand(72, 106)) : rand(10, 90), y = rand(-12, 100);
    const hue = rand(92, 140), l = rand(22, 38);
    h += `<i class="env-leaf" style="width:${s}px;height:${(s * rand(0.5, 0.8)).toFixed(0)}px;left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;` +
      `background:radial-gradient(ellipse at 40% 40%,hsla(${hue.toFixed(0)},62%,${(l + 14).toFixed(0)}%,.92),hsla(${hue.toFixed(0)},55%,${l.toFixed(0)}%,.78) 60%,transparent 72%);` +
      `animation-delay:${(-rand(0, 8)).toFixed(1)}s;animation-duration:${rand(7, 13).toFixed(1)}s"></i>`;
  }
  for (let i = 0; i < 24; i++) {
    const s = rand(14, 60);
    h += `<b class="env-bokeh" style="width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;left:${rand(0, 100).toFixed(1)}%;top:${rand(30, 105).toFixed(1)}%;` +
      `animation-duration:${rand(10, 22).toFixed(1)}s;animation-delay:${(-rand(0, 20)).toFixed(1)}s"></b>`;
  }
  return h + "</div>";
}
function circusEnv() {
  let h = '<div class="fx3d-env fx3d-env-circus"><div class="env-circus-bg"></div><div class="env-spot"></div><div class="env-floor"></div>' +
    '<div class="env-curtain l"></div><div class="env-curtain r"></div><div class="env-valance"></div><div class="env-bulbs">';
  const cols = ["#ff4d6d", "#ffd166", "#6ee7ff", "#a7f070", "#ff9ee0"];
  for (let i = 0; i < 26; i++) {
    const c = cols[i % cols.length], x = (i / 25) * 100, y = 14 * Math.sin((Math.PI * i) / 25);
    h += `<i class="env-bulb" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}px;background:${c};box-shadow:0 0 12px 3px ${c};animation-delay:${(-rand(0, 1.6)).toFixed(2)}s"></i>`;
  }
  h += "</div>";
  const cc = ["#ff4d6d", "#ffd166", "#6ee7ff", "#a7f070", "#ff9ee0", "#ffffff"];
  for (let i = 0; i < 44; i++) {
    h += `<i class="env-confetti" style="left:${rand(0, 100).toFixed(1)}%;background:${cc[i % cc.length]};animation-duration:${rand(5, 11).toFixed(1)}s;animation-delay:${(-rand(0, 11)).toFixed(1)}s;transform:rotate(${rand(0, 360).toFixed(0)}deg)"></i>`;
  }
  return h + "</div>";
}

/* =========================================================
 * FLORIPONDIO (Brugmansia) 3D, florece colgando de una rama
 * ========================================================= */
const smooth = (x) => x * x * (3 - 2 * x);
function makeTube(cols, rows) {
  const n = (rows + 1) * (cols + 1), idx = [];
  const geo = new T.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + 1, c = a + cols + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  geo.setIndex(idx);
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.BufferAttribute(col, 3));
  return { geo, pos, col, cols, rows };
}
let PALE = null, GREEN = null;
const tmpC = () => (tmpC.c = tmpC.c || new T.Color());
function palette() {
  if (PALE) return;
  PALE = [0xcfd98a, 0xf1e6a0, 0xf7dc88, 0xfff1c6].map((h) => new T.Color(h));
  GREEN = [0x6f9a45, 0xb4d07a].map((h) => new T.Color(h));
}
function updateTrumpet(tb, L, open) {
  const { pos, col, cols, rows } = tb; let p = 0;
  const c0 = tmpC();
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    for (let j = 0; j <= cols; j++) {
      const th = (j / cols) * Math.PI * 2;
      const lobe = Math.pow(0.5 + 0.5 * Math.cos(5 * th), 2.4);
      const s = t * (1 + open * (0.07 * lobe - 0.12 * (1 - lobe)));
      let r = 0.035 + 0.05 * s + (0.03 + 0.44 * open) * Math.pow(Math.min(s, 1.04), 3.2);
      if (s > 0.88) { const f = Math.min(1, (s - 0.88) / 0.12); r += 0.14 * open * f * f * lobe; }
      const thT = th + (1 - open) * 3.2 * s;
      let y = -L * s;
      if (s > 0.9) y += 0.16 * open * lobe * Math.pow((s - 0.9) / 0.1, 2);
      pos[p] = r * Math.cos(thT); pos[p + 1] = y; pos[p + 2] = r * Math.sin(thT);
      const k3 = clamp(s, 0, 1) * 3, ci = Math.min(2, Math.floor(k3));
      c0.copy(PALE[ci]).lerp(PALE[ci + 1], k3 - ci);
      const rib = Math.pow(0.5 + 0.5 * Math.cos(5 * th), 10), sh = 1 - 0.1 * rib - 0.06 * (1 - lobe) * s;
      col[p] = c0.r * sh; col[p + 1] = c0.g * sh; col[p + 2] = c0.b * sh; p += 3;
    }
  }
  tb.geo.attributes.position.needsUpdate = true; tb.geo.attributes.color.needsUpdate = true; tb.geo.computeVertexNormals();
}
function updateCalyx(tb, L, open) {
  const { pos, col, cols, rows } = tb; let p = 0;
  const c0 = tmpC();
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    for (let j = 0; j <= cols; j++) {
      const th = (j / cols) * Math.PI * 2;
      const lobe = Math.pow(0.5 + 0.5 * Math.cos(5 * th), 3);
      const s = t * 0.34 * (1 - 0.3 * (1 - lobe));
      const r = 0.035 + 0.05 * s + (0.03 + 0.44 * open) * Math.pow(s, 3.2) + 0.02;
      const thT = th + (1 - open) * 3.2 * s;
      pos[p] = r * Math.cos(thT); pos[p + 1] = -L * s + 0.01; pos[p + 2] = r * Math.sin(thT);
      c0.copy(GREEN[0]).lerp(GREEN[1], t);
      col[p] = c0.r; col[p + 1] = c0.g; col[p + 2] = c0.b; p += 3;
    }
  }
  tb.geo.attributes.position.needsUpdate = true; tb.geo.attributes.color.needsUpdate = true; tb.geo.computeVertexNormals();
}
function makeFlower(scale) {
  palette();
  const group = new T.Group();
  const tb = makeTube(56, 34), cb = makeTube(30, 8);
  const mat1 = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.55, emissive: 0x3a2b00, emissiveIntensity: 0.25 });
  const mat2 = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.7 });
  const trumpet = new T.Mesh(tb.geo, mat1), calyx = new T.Mesh(cb.geo, mat2);
  trumpet.frustumCulled = false; calyx.frustumCulled = false;
  const ped = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 0.3, 0), new T.Vector3(0.025, 0.15, 0), new T.Vector3(0, 0, 0)]), 8, 0.026, 8),
    new T.MeshStandardMaterial({ color: 0x6f9a45, roughness: 0.7 }));
  group.add(trumpet, calyx, ped);
  group.scale.setScalar(scale);
  const f = { group, L: 1, p: -1,
    set(p) {
      if (Math.abs(p - f.p) < 0.0008) return;
      f.p = p;
      const L = 0.95 + 1.25 * smooth(clamp(p / 0.55, 0, 1)), open = smooth(clamp((p - 0.38) / 0.62, 0, 1));
      f.L = L; updateTrumpet(tb, L, open); updateCalyx(cb, L, open);
    } };
  f.set(0);
  return f;
}
function leafGeo(len, wid) {
  const geo = new T.PlaneGeometry(1, 1, 6, 10), pos = geo.attributes.position, cols = [];
  const a = new T.Color(0x2f6b2a), b = new T.Color(0x78b84c), c = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getY(i) + 0.5, v = pos.getX(i) * 2;
    const prof = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.7);
    pos.setXYZ(i, v * prof * wid * 0.5, u * len, -Math.abs(v) * prof * 0.08 * wid - 0.18 * u * u * len);
    c.copy(a).lerp(b, u * 0.8); if (Math.abs(v) < 0.07) c.offsetHSL(0, -0.1, 0.12);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return geo;
}

function initFlower(wrap, onBloomed) {
  const { renderer, w, h } = makeRenderer(wrap);
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(35, w / h, 0.1, 60);
  const place = () => { const asp = (wrap.clientWidth || w) / (wrap.clientHeight || h); cam.position.set(0, 0.8, 9.6 * Math.max(1, 0.95 / asp)); cam.lookAt(0, 0.65, 0); };
  place();
  scene.add(new T.HemisphereLight(0xd2ebff, 0x6c8f3c, 1.35));
  const sun = new T.DirectionalLight(0xfff1d0, 3.2); sun.position.set(4, 6, 5); scene.add(sun);
  const rim = new T.DirectionalLight(0xffe6a0, 2.4); rim.position.set(-3, 2, -4); scene.add(rim);
  const warm = new T.PointLight(0xffd27a, 7, 11, 2); warm.position.set(0, 1, 2.2); scene.add(warm);
  const root = new T.Group(); scene.add(root);
  const curve = new T.CatmullRomCurve3([new T.Vector3(-4.2, 2.3, -0.2), new T.Vector3(-2, 2.62, 0), new T.Vector3(0, 2.42, 0.05), new T.Vector3(2, 2.68, 0), new T.Vector3(4.2, 2.4, -0.1)]);
  const bark = new T.MeshStandardMaterial({ color: 0x5b4630, roughness: 0.95 });
  root.add(new T.Mesh(new T.TubeGeometry(curve, 60, 0.12, 10, false), bark));
  [[0.2, 0.6, 0.5], [0.58, 0.55, 0.4], [0.82, 0.6, 0.45]].forEach(([tt, dy, len]) => {
    const p = curve.getPoint(tt), tw = new T.CatmullRomCurve3([p, new T.Vector3(p.x + len * 0.4, p.y + dy * len, p.z - 0.1), new T.Vector3(p.x + len, p.y + dy * len * 1.8, p.z - 0.2)]);
    root.add(new T.Mesh(new T.TubeGeometry(tw, 10, 0.045, 8, false), bark));
  });
  const lg = leafGeo(1.5, 0.85), lg2 = leafGeo(1.1, 0.65);
  const leafMat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.6 });
  const leaves = [];
  for (let i = 0; i < 14; i++) {
    const tt = 0.04 + (i / 13) * 0.92, p = curve.getPoint(tt), pv = new T.Group();
    pv.position.copy(p); pv.rotation.order = "YZX";
    const base = Math.PI - rand(0.25, 1.05) * (i % 2 ? 1 : -1);
    pv.rotation.y = rand(0, 6.28); pv.rotation.z = base;
    const m = new T.Mesh(i % 3 ? lg : lg2, leafMat); m.scale.setScalar(rand(0.85, 1.2)); pv.add(m); root.add(pv);
    leaves.push({ pv, base, ph: rand(0, 6.28), sp: rand(0.8, 1.6) });
  }
  const flowers = [
    { f: makeFlower(1.0), tt: 0.5, delay: 0.9, ph: 0 }, { f: makeFlower(0.72), tt: 0.26, delay: 1.9, ph: 1.7 },
    { f: makeFlower(0.66), tt: 0.76, delay: 2.7, ph: 3.1 }
  ];
  flowers.forEach((o) => { const p = curve.getPoint(o.tt); o.f.group.position.set(p.x, p.y - 0.22, p.z + 0.05); root.add(o.f.group); });
  /* polen y luciérnagas */
  const AN = 100, ap = new Float32Array(AN * 3), as = [];
  for (let i = 0; i < AN; i++) as.push({ x: rand(-4, 4), y: rand(-2.4, 3.4), z: rand(-1.5, 2.5), vy: rand(0.05, 0.22), f: rand(0.3, 1), ph: rand(0, 6.28) });
  const ag = new T.BufferGeometry(); ag.setAttribute("position", new T.BufferAttribute(ap, 3));
  const am = new T.PointsMaterial({ color: 0xfff0b0, size: 0.09, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false });
  scene.add(new T.Points(ag, am));
  /* aroma dorado que cae de la flor principal al terminar de florecer */
  const SN = 90, sp = new Float32Array(SN * 3), ss = [];
  for (let i = 0; i < SN; i++) ss.push({ life: rand(0, 3), max: rand(2, 3.6), x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
  const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(sp, 3));
  const sm = new T.PointsMaterial({ color: 0xffe08a, size: 0.085, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
  scene.add(new T.Points(sg, sm));
  const mouth = new T.Vector3();
  let notified = false;
  return {
    renderer, scene, cam,
    resize() { const ww = wrap.clientWidth || w, hh = wrap.clientHeight || h; renderer.setSize(ww, hh); cam.aspect = ww / hh; place(); cam.updateProjectionMatrix(); },
    tick(t, dt) {
      flowers.forEach((o) => {
        const p = clamp((t - o.delay) / 5.4, 0, 1);
        o.f.set(p);
        o.f.group.rotation.z = Math.sin(t * 0.9 + o.ph) * 0.05; o.f.group.rotation.x = Math.sin(t * 0.7 + o.ph) * 0.03;
      });
      leaves.forEach((l) => { l.pv.rotation.z = l.base + Math.sin(t * l.sp + l.ph) * 0.06; });
      root.rotation.z = Math.sin(t * 0.5) * 0.006;
      warm.intensity = 5 + 2 * Math.sin(t * 1.6);
      for (let i = 0; i < AN; i++) {
        const s = as[i]; s.y += dt * s.vy; if (s.y > 3.5) s.y = -2.5;
        ap[i * 3] = s.x + Math.sin(t * s.f + s.ph) * 0.35; ap[i * 3 + 1] = s.y; ap[i * 3 + 2] = s.z + Math.cos(t * s.f + s.ph) * 0.25;
      }
      ag.attributes.position.needsUpdate = true;
      const main = flowers[0].f, done = clamp((t - flowers[0].delay) / 5.4, 0, 1) >= 1;
      sm.opacity += ((done ? 0.95 : 0) - sm.opacity) * Math.min(1, dt * 2);
      if (done) {
        main.group.updateMatrixWorld(true);
        for (let i = 0; i < SN; i++) {
          const s = ss[i]; s.life += dt;
          if (s.life > s.max) {
            mouth.set(rand(-0.25, 0.25), -main.L * 0.96, rand(-0.25, 0.25)); main.group.localToWorld(mouth);
            s.x = mouth.x; s.y = mouth.y; s.z = mouth.z; s.vx = rand(-0.12, 0.12); s.vy = rand(-0.5, -0.2); s.vz = rand(-0.1, 0.1); s.life = 0;
          }
          s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
          sp[i * 3] = s.x + Math.sin(t * 2 + i) * 0.03; sp[i * 3 + 1] = s.y; sp[i * 3 + 2] = s.z;
        }
        sg.attributes.position.needsUpdate = true;
      }
      if (done && !notified) { notified = true; onBloomed(); }
    },
    dispose() {}
  };
}

const DEFAULT_LETTER = "Mi querida Valery:\n\nComo esta flor que cuelga del árbol como una campana dorada, llegaste a mi vida con suavidad y la llenaste de luz. Gracias por tu ternura, por tu risa y por dejarme ser parte de tus días.\n\nQuiero que recuerdes que eres valiente, capaz y muy querida. Que todo lo que te propongas te salga hermoso, porque lo mereces.\n\nCon todo mi cariño.";

export async function showFlower(opts) {
  const letter = (opts && opts.letter) || DEFAULT_LETTER;
  const h = openOverlay("flower", `
    ${jungleEnv()}
    <div class="fx3d-stage fx3d-flower-stage">
      <div class="fx3d-canvas-wrap fx3d-flower-wrap" data-wrap></div>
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
    try { const inst = initFlower(wrap, reveal); startLoop(inst, {}, h); ok = true; } catch (e) { console.warn("WebGL no disponible", e); }
  }
  if (!ok) {
    wrap.innerHTML = `<div class="fx3d-emoji-rose">🌼</div>`;
    setTimeout(reveal, 3600);
  }
}
export const showRose = showFlower;
