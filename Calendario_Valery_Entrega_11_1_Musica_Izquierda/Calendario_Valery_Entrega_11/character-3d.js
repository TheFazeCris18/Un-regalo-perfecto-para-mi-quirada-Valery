/* Valery 3D Character — modelo procedural original con Three.js.
   Requiere conexión para cargar Three.js desde jsDelivr. Si falla, se conserva el SVG de respaldo. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const instances = new WeakMap();
const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const mat = (color, roughness = 0.72, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function makeCharacter() {
  const root = new THREE.Group();
  const parts = {};
  const facial = {};
  const materials = {
    skin: mat('#f2d9d2'), red: mat('#c94e62'), blue: mat('#5277b7'), dark: mat('#28243b'),
    white: mat('#fff0e8'), gold: mat('#f2c66d', .34, .45), eye: mat('#25243b', .25),
    shine: new THREE.MeshBasicMaterial({ color: '#ffffff' }), blush: mat('#e99ba5')
  };
  const sphere = (parent, name, scale, position, material) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), material);
    mesh.name = name; mesh.scale.set(...scale); mesh.position.set(...position); mesh.castShadow = true; parent.add(mesh); return mesh;
  };
  const cylinder = (parent, name, r1, r2, h, position, material) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 18), material);
    mesh.name = name; mesh.position.set(...position); mesh.castShadow = true; parent.add(mesh); return mesh;
  };
  // Cuerpo y cuello
  const body = new THREE.Group(); body.position.y = .78; root.add(body); parts.body = body;
  sphere(body, 'torso', [.34,.48,.24], [0,0,0], materials.red);
  const coatPanel = sphere(body, 'coat-blue-panel', [.16,.43,.245], [.17,.01,.035], materials.blue); coatPanel.rotation.z = -.08;
  sphere(body, 'collar', [.25,.11,.25], [0,.39,.01], materials.white);
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(.42,.32,24), materials.blue); skirt.position.set(0,-.31,0); skirt.rotation.x=Math.PI; skirt.castShadow=true; body.add(skirt);
  cylinder(body,'belt',.31,.31,.07,[0,-.18,.015],materials.gold);
  // Cabeza
  const head = new THREE.Group(); head.position.set(0,1.48,0); root.add(head); parts.head=head;
  sphere(head,'face',[.43,.48,.34],[0,0,0],materials.skin);
  facial.leftEye = sphere(head,'eye-left',[.075,.115,.045],[-.16,.035,.302],materials.eye);
  facial.rightEye = sphere(head,'eye-right',[.075,.115,.045],[.16,.035,.302],materials.eye);
  sphere(head,'eye-glint-left',[.022,.03,.012],[-.18,.075,.345],materials.shine);
  sphere(head,'eye-glint-right',[.022,.03,.012],[.14,.075,.345],materials.shine);
  sphere(head,'blush-left',[.075,.035,.018],[-.27,-.13,.286],materials.blush);
  sphere(head,'blush-right',[.075,.035,.018],[.27,-.13,.286],materials.blush);
  const smileCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.09,-.19,.322),new THREE.Vector3(0,-.27,.36),new THREE.Vector3(.09,-.19,.322));
  head.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve,16,.012,8,false),materials.dark));
  // Boca articulada: cambia de forma según la emoción.
  facial.mouth = sphere(head,'mouth',[.075,.018,.018],[0,-.225,.345],materials.dark);
  facial.mouth.visible = true;
  // Gorro de bufón: dos puntas curvas, diseño original rojo/azul.
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.38,24,16,0,Math.PI*2,0,Math.PI/2),materials.red); cap.position.y=.31; head.add(cap);
  const horn = (side, material, lean) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side*.22,.48,0), new THREE.Vector3(side*.36,.72,.015),
      new THREE.Vector3(side*(.48+lean),.88,.02), new THREE.Vector3(side*(.42+lean),1.04,.02)
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve,24,.105,12,false),material); tube.castShadow=true; head.add(tube);
    sphere(head,'hat-tip', [.095,.095,.095],[side*(.42+lean),1.04,.02],materials.gold);
  };
  horn(-1,materials.red,-.04); horn(1,materials.blue,.03);
  sphere(head,'hat-bell', [.09,.09,.09],[0,.42,.02],materials.gold);
  // Brazos articulados
  const arm = (side, material, key) => {
    const pivot = new THREE.Group(); pivot.position.set(side*.31,1.05,0); root.add(pivot); parts[key]=pivot;
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(.075,.34,4,10),material); upper.position.set(side*.12,-.18,0); upper.rotation.z=side*-.3; upper.castShadow=true; pivot.add(upper);
    const glove = sphere(pivot,'glove',[.105,.105,.10],[side*.23,-.39,.025],materials.white);
    for(let i=0;i<3;i++) sphere(pivot,'finger',[.035,.075,.035],[side*.23+(i-1)*.05,-.47,.03],materials.white);
    return pivot;
  };
  arm(-1,materials.red,'leftArm'); arm(1,materials.blue,'rightArm');
  // Piernas y zapatos
  const leg = (side, material, key) => {
    const pivot = new THREE.Group(); pivot.position.set(side*.16,.48,0); root.add(pivot); parts[key]=pivot;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(.085,.31,4,10),material); shin.position.y=-.18; shin.castShadow=true; pivot.add(shin);
    const shoe = sphere(pivot,'shoe',[.16,.09,.23],[side*.025,-.39,.09],materials.dark);
    sphere(pivot,'shoe-buckle',[.045,.045,.025],[side*.025,-.36,.28],materials.gold);
    return pivot;
  };
  leg(-1,materials.red,'leftLeg'); leg(1,materials.blue,'rightLeg');
  // Adorno flotante sobre el personaje
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(.09),materials.gold); star.position.set(0,2.72,0); root.add(star); parts.star=star;
  root.scale.setScalar(.78);
  return { root, parts, facial };
}

function mount(host, options = {}) {
  if (!host || instances.has(host)) return;
  try {
    const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true, powerPreference:'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className='valery-3d-canvas';
    renderer.domElement.setAttribute('aria-hidden','true');
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34,1,.1,30); camera.position.set(0,1.35,6.7); camera.lookAt(0,1.25,0);
    scene.add(new THREE.HemisphereLight(0xffe8d1,0x39445f,2.0));
    const key = new THREE.DirectionalLight(0xffe4bd,2.6); key.position.set(-3,5,5); key.castShadow=true; scene.add(key);
    const fill = new THREE.PointLight(0x9bbdff,18,12); fill.position.set(3,2,2); scene.add(fill);
    const {root,parts,facial} = makeCharacter(); scene.add(root);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(1.05,40),new THREE.MeshBasicMaterial({color:0x1c1930,transparent:true,opacity:.28})); ground.rotation.x=-Math.PI/2; ground.position.y=-.06; ground.scale.set(1.25,.45,1); scene.add(ground);
    const clock = new THREE.Clock(); let raf=0, visible=true, action='idle', actionStarted=0, resizeObserver;
    const baseEyeY = .115; const baseMouth = [.075,.018,.018]; let expressionTimer = 0;
    const size = () => { const r=host.getBoundingClientRect(); const w=Math.max(80,r.width),h=Math.max(80,r.height); renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); };
    size(); resizeObserver = new ResizeObserver(size); resizeObserver.observe(host);
    const observer = new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting ?? true; if(visible) start(); else stop();}); observer.observe(host);
    const start=()=>{if(!raf && visible) raf=requestAnimationFrame(tick);};
    const stop=()=>{if(raf){cancelAnimationFrame(raf);raf=0;}};
    function tick(){ raf=0; const t=clock.getElapsedTime();
      if(!reducedMotion){
        root.position.y=.04+Math.sin(t*2.2)*.055;
        root.rotation.y=Math.sin(t*.75)*.12;
        parts.head.rotation.z=Math.sin(t*1.35)*.035;
        parts.leftArm.rotation.z=-.12+Math.sin(t*2.1)*.08;
        parts.rightArm.rotation.z=.12-Math.sin(t*2.1)*.08;
        parts.leftLeg.rotation.x=Math.sin(t*2.1)*.045; parts.rightLeg.rotation.x=-Math.sin(t*2.1)*.045;
        parts.star.rotation.y=t*.8; parts.star.position.y=2.72+Math.sin(t*2.6)*.06;
      }
      if(action!=='idle'){
        const p=Math.min(1,(performance.now()-actionStarted)/650);
        const wave=Math.sin((1-p)*Math.PI);
        if(action==='head'||action==='greet') { parts.head.rotation.z=wave*.25; parts.rightArm.rotation.z=-wave*1.15; }
        if(action==='hand') { parts.rightArm.rotation.z=-wave*1.5; parts.rightArm.rotation.x=-wave*.3; }
        if(action==='body') { root.rotation.z=Math.sin((1-p)*Math.PI*4)*.08; }
        if(action==='feet'||action==='dance'||action==='walk') { parts.leftLeg.rotation.x=wave*.55; parts.rightLeg.rotation.x=-wave*.55; parts.leftArm.rotation.z=wave*.45; parts.rightArm.rotation.z=-wave*.45; }
        if(p>=1){action='idle';root.rotation.z=0;}
      }
      renderer.render(scene,camera); if(visible) raf=requestAnimationFrame(tick);
    }
    const api={ react(part='greet'){action=part;actionStarted=performance.now(); if(part==='greet') parts.rightArm.rotation.z=-.9;},
      express(mood='happy'){
        clearTimeout(expressionTimer);
        const moods={happy:1.18,surprised:1.42,curious:1.08,shy:.82,sad:.88,neutral:1};
        const factor=moods[mood]||1;
        facial.leftEye.scale.y=baseEyeY*factor; facial.rightEye.scale.y=baseEyeY*factor;
        facial.mouth.scale.set(...(mood==='surprised'?[.045,.07,.025]:mood==='happy'?[.09,.035,.025]:mood==='sad'?[.07,.012,.02]:mood==='shy'?[.055,.014,.02]:baseMouth));
        facial.mouth.position.y=mood==='sad' ? -.245 : -.225;
        parts.head.rotation.x=mood==='curious'?.12:(mood==='shy'?.08:mood==='sad'?.1:0);
        if(mood==='surprised'){parts.leftArm.rotation.z=.75;parts.rightArm.rotation.z=-.75;}
        expressionTimer=setTimeout(()=>{
          facial.leftEye.scale.y=baseEyeY; facial.rightEye.scale.y=baseEyeY;
          facial.mouth.scale.set(...baseMouth); facial.mouth.position.y=-.225; parts.head.rotation.x=0;
        },2200);
      }, dispose(){stop();observer.disconnect();resizeObserver.disconnect();renderer.dispose();renderer.domElement.remove();instances.delete(host);} };
    instances.set(host,api); host.classList.add('has-3d-character');
    const fallback=host.querySelector('img'); if(fallback) fallback.style.opacity='0';
    start();
  } catch(error) {
    console.warn('No se pudo iniciar el personaje 3D; se conserva la ilustración de respaldo.',error);
  }
}

window.Valery3D = {
  mount,
  react(host, part='greet'){ instances.get(host)?.react(part); },
  express(host, mood='happy'){ instances.get(host)?.express(mood); },
  available:true,
  engine:'Three.js r170'
};
