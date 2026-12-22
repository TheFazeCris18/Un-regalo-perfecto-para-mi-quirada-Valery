(() => {
  "use strict";
  const YEAR = 2026;
  const TIME_ZONE = "America/Lima";
  // Añade ?preview=1 a la URL para probar las 24 casillas antes de diciembre.
  const PREVIEW_MODE = new URLSearchParams(window.location.search).get("preview") === "1";
  const $ = (id) => document.getElementById(id);
  const grid = $("doorGrid");
  const backdrop = $("modalBackdrop");
  const openedKey = `valery-advent-opened-${YEAR}`;
  let opened = new Set(JSON.parse(localStorage.getItem(openedKey) || "[]"));
  let activeDay = null;
  let countdownInterval = null;
  const draftKey = `valery-advent-content-draft-${YEAR}`;
  const ADMIN_MODE = new URLSearchParams(window.location.search).get("admin") === "1";
  let adminUnlocked = false; // true solo tras escribir la contraseña correcta del administrador
  let gifts = JSON.parse(JSON.stringify(window.ADVENT_CONTENT || []));
  /* el borrador del modo admin solo se usa si se guardó sobre ESTA versión de content.js;
     si subes un content.js nuevo, se ignora el borrador viejo y se ve lo nuevo */
  const baseHash = (() => { const s = JSON.stringify(window.ADVENT_CONTENT || []); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); })();
  const guardaBase = () => { try { localStorage.setItem(draftKey + "-base", baseHash); } catch (_) {} };
  try { const savedDraft = JSON.parse(localStorage.getItem(draftKey) || "null"); if (Array.isArray(savedDraft) && savedDraft.length === 24 && localStorage.getItem(draftKey + "-base") === baseHash) gifts = savedDraft; } catch (_) {}

  function limaParts(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    }).formatToParts(date);
    return Object.fromEntries(parts.filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
  }
  function limaToday() {
    const p = limaParts();
    return { year: p.year, month: p.month, day: p.day };
  }
  function availableDay() {
    if (PREVIEW_MODE) return 24;
    const t = limaToday();
    if (t.year < YEAR || (t.year === YEAR && t.month < 12)) return 0;
    if (t.year > YEAR || (t.year === YEAR && t.month > 12)) return 24;
    return Math.min(24, Math.max(0, t.day));
  }
  function nextMidnightLima() {
    const p = limaParts();
    const now = new Date();
    // Date.UTC is used only as a stable arithmetic base; Lima is UTC-5 year-round.
    return new Date(Date.UTC(p.year, p.month - 1, p.day + 1, 5, 0, 0));
  }
  function saveOpened() {
    localStorage.setItem(openedKey, JSON.stringify([...opened]));
    if (window.ValeryCloudSync?.ready) {
      window.ValeryCloudSync.save([...opened]).catch(() => showToast("No se pudo sincronizar; el progreso sigue guardado en este dispositivo."));
    }
  }
  function renderDoors() {
    const maxDay = availableDay();
    let previewNote = document.getElementById("previewNote");
    if (PREVIEW_MODE && !previewNote) {
      previewNote = document.createElement("div");
      previewNote.id = "previewNote";
      previewNote.className = "preview-note";
      previewNote.textContent = "VISTA PREVIA · Todas las casillas están habilitadas para probar. Quita ?preview=1 para ver el calendario real.";
      document.querySelector(".poster-wrap").before(previewNote);
    }
    grid.innerHTML = "";
    for (let day = 1; day <= 24; day++) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "door";
      const isFuture = day > maxDay && !PREVIEW_MODE;
      button.setAttribute("aria-label", isFuture ? `Día ${day}, consulta la cuenta regresiva para abrirlo` : `Abrir sorpresa del día ${day}`);
      button.title = isFuture ? `Consultar cuándo se abre el día ${day}` : `Abrir sorpresa del día ${day}`;
      // Las casillas futuras siguen siendo seleccionables: muestran su cuenta regresiva.
      if (isFuture) button.classList.add("is-locked");
      else {
        button.classList.add("available");
        if (opened.has(day)) button.classList.add("is-opened");
      }
      button.addEventListener("click", () => openDay(day, button));
      grid.appendChild(button);
    }
  }
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2600);
  }
  function playOpeningSound(kind = "sparkle") {
    // Efectos originales sintetizados localmente: papel, caja, madera, cámara o destello.
    // No utiliza voces ni grabaciones protegidas de la serie.
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain(); master.gain.value = 0.22; master.connect(ctx.destination);
      const now = ctx.currentTime;
      const tone = (freq, delay, duration, wave = "sine", volume = .12, endFreq = null) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = wave; osc.frequency.setValueAtTime(freq, now + delay);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + delay + duration);
        gain.gain.setValueAtTime(.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(volume, now + delay + .025);
        gain.gain.exponentialRampToValueAtTime(.0001, now + delay + duration);
        osc.connect(gain); gain.connect(master); osc.start(now + delay); osc.stop(now + delay + duration + .03);
      };
      const noise = (delay, duration, filterType, frequency, volume) => {
        const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i=0;i<data.length;i++) data[i] = (Math.random()*2-1) * (1-i/data.length);
        const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain();
        src.buffer=buffer; filter.type=filterType; filter.frequency.value=frequency;
        gain.gain.setValueAtTime(volume,now+delay); gain.gain.exponentialRampToValueAtTime(.0001,now+delay+duration);
        src.connect(filter); filter.connect(gain); gain.connect(master); src.start(now+delay); src.stop(now+delay+duration);
      };
      if (kind === "paper" || kind === "cinema") { noise(0,.34,"bandpass",1500,.16); tone(520,.24,.42,"triangle",.09,760); }
      else if (kind === "wood" || kind === "gift" || kind === "chest") { tone(105,.02,.24,"sine",.2,58); noise(.13,.22,"lowpass",520,.12); tone(660,.24,.55,"sine",.11,990); }
      else if (kind === "camera") { noise(0,.09,"highpass",2400,.11); tone(880,.08,.24,"sine",.08); }
      else if (kind === "pop") { tone(220,.01,.13,"triangle",.12,520); tone(740,.1,.32,"sine",.08,1100); }
      else if (kind === "music") { tone(523,.02,.32,"sine",.1); tone(659,.12,.34,"sine",.1); tone(784,.24,.5,"sine",.1); }
      else { tone(659,.02,.32,"sine",.1); tone(784,.1,.36,"sine",.1); tone(988,.2,.48,"sine",.09); }
      setTimeout(() => ctx.close().catch(() => {}), 1200);
    } catch (error) { console.info("El efecto de apertura no está disponible.", error); }
  }
  function floatWords() {
    const words = ["¡Sorpresa!", "✨", "Para ti ♥", "Magia navideña"];
    for (let i = 0; i < 8; i++) {
      const node = document.createElement("span");
      node.className = "floating-word";
      node.textContent = words[i % words.length];
      node.style.left = `${15 + Math.random() * 70}%`;
      node.style.top = `${42 + Math.random() * 28}%`;
      node.style.animationDelay = `${Math.random() * .45}s`;
      document.body.appendChild(node);
      setTimeout(() => node.remove(), 3000);
    }
  }
  // Fotos en movimiento: una cinta que se desplaza sola, con el texto debajo de cada foto.
  function buildPhotoMarquee(photos) {
    const marquee = document.createElement("div");
    marquee.className = "photo-marquee";
    const track = document.createElement("div");
    track.className = "photo-track";
    const makeCard = (photo, isClone) => {
      const figure = document.createElement("figure");
      figure.className = "photo-card";
      if (isClone) figure.setAttribute("aria-hidden", "true");
      const img = document.createElement("img");
      img.src = photo.src; img.alt = isClone ? "" : (photo.alt || "Recuerdo para Valery");
      img.loading = "lazy"; img.draggable = false;
      figure.appendChild(img);
      if (photo.caption) {
        const cap = document.createElement("figcaption");
        cap.textContent = photo.caption;
        figure.appendChild(cap);
      }
      return figure;
    };
    photos.forEach((p) => track.appendChild(makeCard(p, false)));
    photos.forEach((p) => track.appendChild(makeCard(p, true)));
    // ~8 segundos por foto: lento para poder leer cada texto con calma.
    track.style.setProperty("--marquee-duration", `${photos.length * 8}s`);
    marquee.appendChild(track);
    const hint = document.createElement("p");
    hint.className = "photo-marquee-hint";
    hint.textContent = "Toca las fotos para pausar o seguir";
    marquee.addEventListener("click", () => {
      const paused = marquee.classList.toggle("is-paused");
      hint.textContent = paused ? "En pausa · toca para seguir" : "Toca las fotos para pausar o seguir";
    });
    const box = document.createElement("div");
    box.appendChild(marquee); box.appendChild(hint);
    return box;
  }
  function addMedia(content) {
    const wrap = document.createElement("div");
    const photoList = content.photos || [];
    const useMarquee = photoList.length >= 3;
    if (useMarquee) wrap.appendChild(buildPhotoMarquee(photoList));
    if ((!useMarquee && photoList.length) || content.videos?.length) {
      const mediaGrid = document.createElement("div");
      mediaGrid.className = "media-grid";
      if (!useMarquee) photoList.forEach((photo) => {
        const figure = document.createElement("figure");
        figure.className = "media-card";
        const img = document.createElement("img");
        img.src = photo.src; img.alt = photo.alt || "Recuerdo para Valery"; img.loading = "lazy";
        figure.appendChild(img);
        if (photo.caption) { const cap = document.createElement("figcaption"); cap.textContent = photo.caption; figure.appendChild(cap); }
        mediaGrid.appendChild(figure);
      });
      (content.videos || []).forEach((video) => {
        const figure = document.createElement("figure");
        figure.className = "media-card";
        const player = document.createElement("video");
        player.src = video.src; player.controls = true; player.playsInline = true; player.preload = "metadata";
        if (video.poster) player.poster = video.poster;
        // Si hay una canción en la misma casilla, no suenan a la vez: al dar play al video se pausa la canción y la música de fondo.
        player.addEventListener("play", () => { const c = window.cancionDia4; if (c) { if (c.sonando) c.pause(); c.silenciarFondo(); } });
        player.addEventListener("pause", () => { if (window.cancionDia4) window.cancionDia4.reanudarFondo(); });
        player.addEventListener("ended", () => { if (window.cancionDia4) window.cancionDia4.reanudarFondo(); });
        figure.appendChild(player);
        if (video.caption) { const cap = document.createElement("figcaption"); cap.textContent = video.caption; figure.appendChild(cap); }
        mediaGrid.appendChild(figure);
      });
      wrap.appendChild(mediaGrid);
    }
    if (content.audio) {
      const audio = document.createElement("audio");
      audio.className = "gift-audio"; audio.src = content.audio; audio.controls = true;
      wrap.appendChild(audio);
    }
    if (!content.photos?.length && !content.videos?.length && !content.audio && !content.musicPlayer && !content.character && ["photos","gallery","video","music","finale"].includes(content.type)) {
      const empty = document.createElement("div");
      empty.className = "empty-media";
      const messages = {
        photos: "Esta galería está lista para tus fotografías. Añade tus imágenes en media/fotos y completa la lista photos en content.js.",
        gallery: "Aquí aparecerá una colección de recuerdos cuando agregues tus fotografías en media/fotos.",
        video: "Este marco está reservado para un video especial. Añade un MP4 en media/videos y completa la lista videos en content.js.",
        music: "Añade una canción propia en media/musica y completa el campo audio de este día.",
        finale: "Puedes completar este gran final con fotos, un video y una canción que elijas."
      };
      empty.textContent = messages[content.type] || "Esta sorpresa está preparada para que añadas tus propios recuerdos, videos o música.";
      wrap.appendChild(empty);
    }
    return wrap;
  }
  function addDayActivity(gift, content) {
    const type = gift.type || "";
    const activity = document.createElement("div");
    activity.className = "day-activity";
    const addButton = (label, message, emoji = "✨") => {
      const b = document.createElement("button"); b.type = "button"; b.className = "activity-button";
      b.textContent = `${emoji} ${label}`;
      b.addEventListener("click", () => { result.textContent = message; result.classList.add("activity-reveal"); });
      activity.appendChild(b);
    };
    const result = document.createElement("p"); result.className = "activity-result";
    if (type === "secret" || type === "heart") {
      addButton(type === "heart" ? "Abrir el corazón" : "Descubrir el secreto", gift.secretMessage || "Hay detalles pequeños que pueden iluminar un día entero. ¡Gracias por estar aquí!", "💗");
    } else if (type === "stars") {
      (gift.starMessages || ["Que nunca te falten motivos para sonreír.", "Que tus sueños encuentren su camino.", "Que siempre tengas momentos tranquilos."]).slice(0, 6).forEach((m, i) => addButton(`Estrella ${i+1}`, m, "⭐"));
    } else if (type === "wishes") {
      (gift.wishes || ["Un deseo de alegría.", "Un deseo de calma.", "Un deseo de aventuras bonitas."]).slice(0, 6).forEach((m, i) => addButton(`Deseo ${i+1}`, m, "🎄"));
    } else if (type === "star") {
      addButton("Pedir un deseo", gift.secretMessage || "Cierra los ojos un instante y guarda un deseo bonito.", "🌠");
    } else if (type === "gift" || type === "chest") {
      addButton("Abrir sorpresa", gift.secretMessage || "¡Sorpresa! Este regalo guarda un montón de cariño.", "🎁");
    } else if (type === "snowglobe") {
      addButton("Agitar la esfera", gift.secretMessage || "¡Mira cómo cae la nieve!", "❄️");
      activity.classList.add("snowglobe-activity");
    } else if (type === "game") {
      const targets = ["🎁", "⭐", "🧦", "🔔", "🍬", "🕯️"];
      const chosen = targets[Math.floor(Math.random() * targets.length)];
      const scene = document.createElement("div"); scene.className = "hidden-object-scene";
      const instruction = document.createElement("p"); instruction.textContent = `Encuentra el objeto escondido: ${chosen}`;
      const grid = document.createElement("div"); grid.className = "hidden-object-grid";
      const shuffled = [...targets].sort(() => Math.random() - .5);
      shuffled.forEach((emoji) => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = emoji;
        b.addEventListener("click", () => {
          if (emoji === chosen) { result.textContent = "¡Lo encontraste! Has completado el minijuego. 🎉"; result.classList.add("activity-reveal"); grid.querySelectorAll("button").forEach(x => x.disabled = true); }
          else { b.classList.add("wrong-choice"); b.disabled = true; instruction.textContent = "Ese no era. ¡Prueba con otro objeto!"; }
        });
        grid.appendChild(b);
      });
      scene.append(instruction, grid); activity.appendChild(scene);
    } else if (type === "puzzle") {
      const puzzle = document.createElement("div"); puzzle.className = "mini-puzzle";
      const status = document.createElement("p"); status.textContent = "Ordena los números del 1 al 8. El espacio vacío debe quedar al final.";
      if (window.ValeryFX && typeof window.ValeryFX.puzzleNumeros === "function") {
        // Puzzle bonito del día 9 (dia9.js > FX.puzzleNumeros): fichas con la foto, botón «Armar solito», fondo animado.
        puzzle.classList.add("d9n-host");
        window.ValeryFX.puzzleNumeros(puzzle, status, { foto: (gift.effects && gift.effects.rompecabezasImagen && gift.effects.rompecabezasImagen.foto) || "" });
        activity.appendChild(puzzle);
      } else {
        const status = document.createElement("p"); status.textContent = "Ordena los números del 1 al 8. El espacio vacío debe quedar al final.";
        const tiles = [1,2,3,4,5,6,7,0];
        for (let i=0;i<tiles.length;i++) { const j=Math.floor(Math.random()*(i+1)); [tiles[i],tiles[j]]=[tiles[j],tiles[i]]; }
        // Asegura que el tablero inicial sea resoluble.
        const inversions = tiles.filter(v=>v!==0).reduce((n,v,i,a)=>n+a.slice(i+1).filter(w=>w!==0&&w<v).length,0);
        if (inversions % 2) [tiles[0],tiles[1]]=[tiles[1],tiles[0]];
        const board=document.createElement("div"); board.className="puzzle-board";
        const draw=()=>{ board.innerHTML=""; tiles.forEach((v,i)=>{const b=document.createElement("button");b.type="button";b.textContent=v||"";b.className=v?"":"puzzle-empty";b.disabled=!v;b.addEventListener("click",()=>{const z=tiles.indexOf(0);if([z-3,z+3,z-1,z+1].includes(i)&&!(Math.abs(z-i)===1&&Math.floor(z/3)!==Math.floor(i/3))){[tiles[z],tiles[i]]=[tiles[i],tiles[z]];draw();if(tiles.every((x,k)=>x===((k+1)%9)))status.textContent="¡Rompecabezas completado! ⭐";}});board.appendChild(b);});};
        draw(); puzzle.append(status,board); activity.appendChild(puzzle);
      }
    } else if (type === "pet") {
      let mood=0; const pet=document.createElement("button");pet.type="button";pet.className="virtual-pet";pet.textContent="🐧";
      const moods=["¡Hola! Me alegra que hayas venido.","¡Estoy muy feliz! ¿Jugamos otra vez?","¡Gracias por cuidarme! 💗"];
      pet.addEventListener("click",()=>{mood=(mood+1)%moods.length;result.textContent=moods[mood];result.classList.add("activity-reveal");pet.classList.toggle("pet-bounce");});
      activity.append(pet);
    } else if (type === "dance") {
      addButton("¡Iniciar baile!", "¡Que comience la celebración! 💃🕺", "🎶");
      activity.classList.add("dance-activity");
    } else if (type === "world3d") {
      const world=document.createElement("div");world.className="mini-world";world.innerHTML="<span>🏠</span><span>🌲</span><span>🎄</span><span>❄️</span>";
      world.addEventListener("pointermove",e=>{const r=world.getBoundingClientRect();world.style.setProperty("--tiltX",`${((e.clientY-r.top)/r.height-.5)*10}deg`);world.style.setProperty("--tiltY",`${((e.clientX-r.left)/r.width-.5)*-12}deg`);});
      world.addEventListener("click",()=>{result.textContent="¡Has explorado un rincón del pequeño mundo navideño!";result.classList.add("activity-reveal");});
      activity.appendChild(world); if (gift.coreEffect) world.remove();
    } else if (type === "countdown") {
      addButton("Ver mensaje de espera", gift.secretMessage || "Cada día que pasa nos acerca un poquito más a Navidad. 🎄", "⏳");
    } else if (type === "finale") {
      addButton("Celebrar el final", gift.secretMessage || "¡Feliz Navidad, Valery! Que esta fecha esté llena de momentos bonitos. ✨", "🎉");
    } else if (type === "letter") {
      addButton("Volver a leer mi carta", gift.secretMessage || "Esta aventura está hecha de pequeños detalles y mucho cariño.", "💌");
    } else if (type === "photos" || type === "gallery") {
      if (!gift.photos?.length) addButton("Descubrir el recuerdo", "Pronto podrás añadir aquí fotografías especiales.", "📷");
    } else if (type === "music") {
      if (gift.musicPlayer && typeof window.activarReproductorDia3 === "function") {
        // Reproductor del día 3 (dia3-musica.js): piano con latido sincronizado a la escena.
        const box = document.createElement("div"); box.className = "mensaje-musical-dia3";
        activity.appendChild(box);
        window.activarReproductorDia3(box);
      } else if (!gift.audio) addButton("Mostrar mensaje musical", "Cuando añadas un archivo MP3, podrás escucharlo desde este regalo.", "🎵");
    } else if (type === "video") {
      if (!gift.videos?.length) addButton("Ver sorpresa", "Añade un video MP4 a este día para mostrarlo aquí.", "🎬");
    }
    if (gift.musicPlayer && type !== "music" && typeof window.activarReproductorCancion === "function") {
      // Canción de la casilla (dia4.js): reproductor con play/pausa y barra, al final de la ventana.
      const box = document.createElement("div"); box.className = "reproductor-cancion";
      activity.appendChild(box); window.activarReproductorCancion(box, gift.musicPlayer);
    }
    if (activity.childElementCount) { activity.appendChild(result); content.appendChild(activity); }
  }
  const SCENE_THEMES = [
    {name:"La carta encantada", items:["💌","🕯️","✨","🌹"], line:"Una carta viaja entre pequeñas luces."},
    {name:"El jardín de recuerdos", items:["📸","🌷","🦋","💫"], line:"Los recuerdos flotan como fotografías mágicas."},
    {name:"El rincón musical", items:["🎵","🎹","🎼","⭐"], line:"Las notas bailan a tu alrededor."},
    {name:"El escenario de Pomni", items:["🎪","🎭","🔔","🌟"], line:"El escenario despierta cuando saludas."},
    {name:"La sala de cine", items:["🎬","🍿","🎞️","✨"], line:"Se encienden las luces antes de la función."},
    {name:"La fábrica de regalos", items:["🎁","🎀","🧸","❄️"], line:"Un regalo gira lentamente en el aire."},
    {name:"El bosque de la mascota", items:["🐧","🍄","🌲","💗"], line:"Una pequeña compañera recorre el bosque."},
    {name:"El corazón secreto", items:["💗","🔐","🌸","✨"], line:"Un secreto espera detrás de una luz rosada."},
    {name:"El taller de piezas", items:["🧩","🖼️","🪄","⭐"], line:"Las piezas buscan su lugar."},
    {name:"La galaxia de deseos", items:["🌙","🪐","⭐","☄️"], line:"Las estrellas se acercan cuando las tocas."},
    {name:"El circo de las preguntas", items:["🎪","🎈","🎭","💬"], line:"Un personaje tiene algo que preguntarte."},
    {name:"La aldea nevada", items:["❄️","🏠","⛄","🌲"], line:"La nieve gira dentro de una esfera brillante."},
    {name:"La cámara del tesoro", items:["🗝️","📦","💎","🕯️"], line:"El cofre guarda una pista brillante."},
    {name:"La pista de baile", items:["💃","🎶","🪩","✨"], line:"Las luces siguen el ritmo de la celebración."},
    {name:"El árbol luminoso", items:["🎄","🔔","🎀","🌟"], line:"Cada adorno guarda un deseo."},
    {name:"La galería flotante", items:["🖼️","📷","🌷","🦋"], line:"Las fotografías recorren una pequeña galería."},
    {name:"El café de conversación", items:["☕","💬","💗","🌼"], line:"Hay una conversación esperándote."},
    {name:"El jardín del corazón", items:["💖","🌹","🫧","✨"], line:"Un corazón late en medio de destellos."},
    {name:"El cielo de estrellas", items:["🌠","🌌","⭐","🌙"], line:"Una estrella fugaz cruza el escenario."},
    {name:"La búsqueda navideña", items:["🔎","🎁","🔔","🍬"], line:"Los objetos se esconden entre los adornos."},
    {name:"El rincón de las palabras", items:["📜","🖋️","🕯️","🌹"], line:"Las palabras aparecen poco a poco."},
    {name:"El mundo de invierno", items:["🏰","🌲","🛷","❄️"], line:"Un pequeño mundo gira bajo la nieve."},
    {name:"La torre del tiempo", items:["⏳","🕰️","⭐","🎄"], line:"Cada segundo acerca la celebración."},
    {name:"La gran celebración", items:["🎉","🎄","🎁","💫"], line:"Todo el escenario se ilumina para el final."}
  ];

  function addScene(gift, day) {
    const theme = SCENE_THEMES[day - 1] || SCENE_THEMES[0];
    const scene = document.createElement("section");
    scene.className = `gift-scene scene-variant-${((day - 1) % 8) + 1} scene-day-${day} scene-type-${gift.type || "default"}`;
    scene.dataset.day = String(day);
    scene.style.setProperty("--day-index", String(day));
    scene.style.setProperty("--scene-hue", `${(day * 17) % 360}deg`);
    scene.setAttribute("aria-label", theme.name);
    const title = document.createElement("p"); title.className = "scene-title"; title.textContent = gift.sceneName || theme.name;
    const stage = document.createElement("div"); stage.className = "scene-stage diorama-stage";
    stage.setAttribute("aria-label", `Escena interactiva del día ${day}`);
    const backdrop = document.createElement("div"); backdrop.className = "diorama-backdrop";
    const halo = document.createElement("div"); halo.className = "scene-halo";
    const platform = document.createElement("div"); platform.className = "diorama-platform";
    const core = document.createElement("button"); core.type="button"; core.className=`diorama-core core-${gift.sound || "sparkle"}`;
    core.setAttribute("aria-label", "Activar la sorpresa central"); core.textContent = gift.icon || "✦";
    if (day === 3 && typeof window.decorarNucleoDia3 === "function") window.decorarNucleoDia3(core);
    const feedback = document.createElement("p"); feedback.className = "scene-feedback";
    feedback.textContent = gift.sceneIntro || theme.line;
    core.addEventListener("click", () => {
      core.classList.remove("core-activated"); void core.offsetWidth; core.classList.add("core-activated");
      // Efecto propio del centro (por ejemplo la cámara del día 2), definido en content.js > coreEffect.
      if (gift.coreEffect && window.ValeryFX && typeof window.ValeryFX[gift.coreEffect] === "function") {
        window.ValeryFX[gift.coreEffect](gift.effects || {}, core, gift);
        return;
      }
      feedback.textContent = gift.secretMessage || `¡Descubriste el detalle central del día ${day}!`;
      playOpeningSound(gift.sound || "sparkle");
    });
    stage.append(backdrop, halo, platform, core);
    if (gift.guest) {
      const guest = document.createElement("button"); guest.type = "button"; guest.className = "scene-guest";
      guest.innerHTML = `<img class="scene-guest-avatar" alt=""><span class="scene-guest-name"></span>`;
      const guestImage = guest.querySelector(".scene-guest-avatar");
      guestImage.src = gift.guest.image || "media/personajes/cameos/circus-guest.svg";
      guestImage.alt = gift.guest.name || "Personaje invitado";
      guestImage.onerror = () => { guestImage.replaceWith(document.createTextNode(gift.guest.icon || "🎭")); };
      guest.querySelector(".scene-guest-name").textContent = gift.guest.name || "Invitado";
      guest.setAttribute("aria-label", `Escuchar a ${gift.guest.name || "tu personaje"}`);
      guest.addEventListener("click", () => {
        if (gift.guestEffect && window.ValeryFX && typeof window.ValeryFX[gift.guestEffect] === "function") {
          window.ValeryFX[gift.guestEffect](gift.effects || {}, guest);
          return;
        }
        feedback.textContent = gift.guest.line || "¡Hola! Me alegra compartir esta sorpresa contigo.";
        guest.classList.remove("guest-greet"); void guest.offsetWidth; guest.classList.add("guest-greet");
        if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(gift.guest.line || "¡Hola!"); utterance.lang = "es-PE"; utterance.rate = .96; window.speechSynthesis.speak(utterance); }
        playOpeningSound("pop");
      });
      stage.appendChild(guest);
    }
    const items = (gift.sceneItems || theme.items).slice(0,4);
    items.forEach((symbol,index)=>{
      const prop=document.createElement("button"); prop.type="button";
      prop.className=`scene-prop scene-prop-${index+1}`; prop.textContent=symbol;
      prop.setAttribute("aria-label",`Descubrir detalle ${index+1}`);
      if (gift.cuadritos && gift.cuadritos[index]) prop.dataset.dia3Cuadrito = gift.cuadritos[index];
      prop.addEventListener("click",()=>{
        prop.classList.remove("prop-tap"); void prop.offsetWidth; prop.classList.add("prop-tap");
        const effectName = gift.propEffects && gift.propEffects[index];
        if (effectName && window.ValeryFX && typeof window.ValeryFX[effectName] === "function") {
          window.ValeryFX[effectName](gift.effects || {}, prop);
          return;
        }
        const lines = gift.reactions || ["¡Qué buen descubrimiento!","Este detalle también forma parte de la sorpresa.","¡Mira cómo se ilumina!","Todavía quedan cosas por descubrir."];
        feedback.textContent=lines[index % lines.length];
        playOpeningSound(gift.sound || "sparkle");
      });
      stage.appendChild(prop);
    });
    stage.addEventListener("pointermove",event=>{
      if(event.pointerType==="touch") return;
      const r=stage.getBoundingClientRect(), x=(event.clientX-r.left)/r.width-.5, y=(event.clientY-r.top)/r.height-.5;
      stage.style.setProperty("--tilt-x",`${-y*4}deg`); stage.style.setProperty("--tilt-y",`${x*6}deg`);
    });
    stage.addEventListener("pointerleave",()=>{stage.style.setProperty("--tilt-x","0deg");stage.style.setProperty("--tilt-y","0deg");});
    if (day === 4 && typeof window.decorarEscenaDia4 === "function") window.decorarEscenaDia4(stage);
    scene.append(title,stage,feedback);
    return scene;
  }

  function addCharacter(character, gift = {}) {
    // Todas las casillas reciben un personaje guía; los días con personaje propio
    // utilizan sus diálogos personalizados desde content.js.
    const data = character || {
      name: "Pomni", image: "media/personajes/pomni-placeholder.svg",
      greeting: "¡Hola, Valery! Soy tu guía de esta sorpresa. ¿Qué quieres explorar?",
      interactions: {
        head: "¡Mi gorrito está en su sitio! Gracias por saludarme, Valery.",
        hand: "¡Choca esos cinco! ¡Qué alegría verte!",
        body: "¡Jajaja! ¡Eso hace cosquillas!",
        feet: "¡Mis zapatos! ¡Hoy tienen ganas de bailar!"
      }
    };
    const panel = document.createElement("section"); panel.className = "character-panel";
    const name = document.createElement("p"); name.className = "character-name"; name.textContent = data.name || "Personaje";
    const avatar = document.createElement("div"); avatar.className = "character-avatar character-avatar-interactive";
    const image = document.createElement("img"); image.src = data.image || "media/personajes/pomni-placeholder.svg"; image.alt = `Ilustración de ${data.name || "tu personaje"}`;
    image.onerror = () => { image.remove(); const fallback = document.createElement("span"); fallback.className = "character-fallback"; fallback.textContent = "🎭"; avatar.prepend(fallback); };
    avatar.appendChild(image);
    if (window.Valery3D?.mount) window.Valery3D.mount(avatar, { panel: true });
    const speech = document.createElement("p"); speech.className = "character-speech"; speech.setAttribute("aria-live", "polite"); speech.textContent = data.greeting || `¡Hola, Valery! Soy ${data.name || "tu personaje"}. ¡Vamos a explorar!`;
    const controls = document.createElement("div"); controls.className = "character-controls character-hotspots";
    const parts = [
      ["head", "Cabeza", "👑", "¡Me saludaste la cabeza!"],
      ["hand", "Mano", "🖐️", "¡Choca esos cinco!"],
      ["body", "Cuerpo", "✨", "¡Eso hace cosquillas!"],
      ["feet", "Pies", "👟", "¡Mis pies quieren bailar!"]
    ];
    let currentReaction = "greet";
    function speak(message) {
      speech.textContent = message;
      avatar.classList.remove("character-react", "react-head", "react-hand", "react-body", "react-feet");
      window.Valery3D?.react(avatar, currentReaction || "greet");
      window.Valery3D?.express(avatar, currentReaction === "head" ? "curious" : currentReaction === "body" ? "surprised" : currentReaction === "feet" ? "happy" : "shy");
      void avatar.offsetWidth; avatar.classList.add("character-react");
      const speakWithBrowser = () => {
        if (!("speechSynthesis" in window)) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = "es-PE"; utterance.rate = .96; utterance.pitch = 1.12;
        window.speechSynthesis.speak(utterance);
      };
      if (gift.voice || data.voice) {
        const audio = new Audio(data.voice || gift.voice);
        audio.onerror = speakWithBrowser;
        audio.play().catch(speakWithBrowser);
      } else speakWithBrowser();
    }
    parts.forEach(([key, label, emoji, fallback]) => {
      const button = document.createElement("button"); button.type = "button"; button.textContent = `${emoji} ${label}`;
      button.addEventListener("click", () => { currentReaction = key; speak(data.interactions?.[key] || fallback); });
      controls.appendChild(button);
    });
    const chat = document.createElement("div"); chat.className = "character-chat-options";
    const prompts = [
      ["¿Cómo estás?", "¡Estoy genial! Me encanta compartir esta aventura contigo, Valery.", "happy"],
      ["¿Qué hacemos?", "¡Explora los objetos que flotan en el escenario y toca todo lo que te llame la atención!", "curious"],
      ["Cuéntame algo", "Tengo una misión para ti: encuentra un detalle que todavía no hayas descubierto.", "surprised"],
      ["¿Me acompañas?", `¡Claro! Vamos a recorrer juntos el escenario del día ${activeDay || "de hoy"}.`, "happy"]
    ];
    const memoryKey = "valery-pomni-conversation-v1";
    let conversationMemory = {};
    try { conversationMemory = JSON.parse(localStorage.getItem(memoryKey) || "{}"); } catch { conversationMemory = {}; }
    const previousTopic = conversationMemory.lastTopic || "";
    if (previousTopic) {
      const remembered = document.createElement("p");
      remembered.className = "memory-note";
      remembered.textContent = previousTopic === "acompanar"
        ? "¡Recuerdo que la última vez quisiste explorar conmigo!"
        : previousTopic === "actividad"
          ? "¡La última vez estuvimos buscando algo divertido!"
          : "¡Qué bueno que regresaste! Recuerdo nuestra charla anterior.";
      chat.appendChild(remembered);
    }
    prompts.forEach(([label, answer, mood], index) => {
      const b=document.createElement("button"); b.type="button"; b.textContent=label;
      b.addEventListener("click",()=>{
        currentReaction = "greet";
        const topic = index === 1 || index === 3 ? "acompanar" : index === 2 ? "actividad" : "saludo";
        const priorCount = Number(conversationMemory[topic] || 0);
        const contextualAnswer = previousTopic === topic
          ? (topic === "acompanar" ? "¡Sí! Como ya exploramos juntas antes, hoy podemos descubrir otro rincón. " : "¡Recuerdo que ya hablamos de esto! ") + answer
          : answer;
        conversationMemory[topic] = priorCount + 1;
        conversationMemory.lastTopic = topic;
        conversationMemory.lastDay = Number(activeDay || 0);
        try { localStorage.setItem(memoryKey, JSON.stringify(conversationMemory)); } catch {}
        speak(contextualAnswer); window.Valery3D?.express(avatar, mood);
      });
      chat.appendChild(b);
    });
    avatar.appendChild(controls);
    panel.append(name, avatar, speech, chat);
    return panel;
  }

  function showFullLetter(message) {
    document.querySelector(".full-letter-overlay")?.remove();
    const overlay = document.createElement("div");
    overlay.className = "full-letter-overlay";
    overlay.setAttribute("role", "presentation");
    const panel = document.createElement("section");
    panel.className = "full-letter-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "fullLetterTitle");
    const close = document.createElement("button");
    close.type = "button";
    close.className = "full-letter-close";
    close.setAttribute("aria-label", "Cerrar carta");
    close.textContent = "×";
    const ornament = document.createElement("div");
    ornament.className = "full-letter-ornament";
    ornament.textContent = "✦ UNA CARTA PARA TI ✦";
    const title = document.createElement("h2");
    title.id = "fullLetterTitle";
    title.textContent = "Para mi bella niña";
    const seal = document.createElement("div");
    seal.className = "full-letter-seal";
    seal.textContent = "♥";
    const copy = document.createElement("div");
    copy.className = "full-letter-text";
    message.split(/\n\s*\n/).forEach((paragraph) => {
      const p = document.createElement("p");
      p.textContent = paragraph;
      copy.appendChild(p);
    });
    const signature = document.createElement("div");
    signature.className = "full-letter-signature";
    signature.textContent = "Con mucho cariño ♥";
    const closeBottom = document.createElement("button");
    closeBottom.type = "button";
    closeBottom.className = "letter-finish-button";
    closeBottom.textContent = "Volver a la sorpresa";
    const closeOverlay = () => { overlay.classList.remove("is-open"); setTimeout(() => overlay.remove(), 260); };
    close.addEventListener("click", closeOverlay);
    closeBottom.addEventListener("click", closeOverlay);
    overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
    panel.append(close, ornament, title, seal, copy, signature, closeBottom);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add("is-open"));
    close.focus();
    const onEscape = (event) => { if (event.key === "Escape" && document.body.contains(overlay)) { closeOverlay(); document.removeEventListener("keydown", onEscape); } };
    document.addEventListener("keydown", onEscape);
  }

  function renderGift(day) {
    const gift = gifts?.[day - 1] || {};
    $("giftNumber").textContent = `DÍA ${String(day).padStart(2, "0")}`;
    $("modalTitle").textContent = gift.title || `Una sorpresa para Valery`;
    $("unlockMessage").textContent = `Esta pequeña sorpresa se abrió el ${day} de diciembre.`;
    const content = $("giftContent"); content.innerHTML = "";
    const modal = document.querySelector(".gift-modal");
    modal.dataset.giftType = gift.type || "default";
    modal.classList.remove("is-opening"); void modal.offsetWidth; modal.classList.add("is-opening");
    content.appendChild(addScene(gift, day));
    const letter = document.createElement("div"); letter.className = `gift-letter letter-${gift.type || "default"}`;
    letter.innerHTML = `<span class="letter-ornament">✦ ${gift.icon || "✦"} ✦</span><span class="letter-copy"></span>`;
    letter.querySelector(".letter-copy").textContent = gift.message || "Aquí irá tu mensaje especial para Valery.";
    if (gift.fullLetter) {
      letter.classList.add("letter-is-openable");
      const openLetter = document.createElement("button");
      openLetter.type = "button";
      openLetter.className = "letter-open-button";
      openLetter.textContent = "Abrir mi carta ✉";
      openLetter.setAttribute("aria-label", "Abrir la carta completa");
      openLetter.addEventListener("click", () => showFullLetter(gift.fullLetter));
      letter.appendChild(openLetter);
      letter.addEventListener("click", (event) => {
        if (event.target === letter || event.target.classList.contains("letter-copy") || event.target.classList.contains("letter-ornament")) showFullLetter(gift.fullLetter);
      });
      letter.tabIndex = 0;
      letter.setAttribute("role", "group");
      letter.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); showFullLetter(gift.fullLetter); } });
    }
    content.appendChild(letter);
    const characterPanel = gift.character && !gift.ocultarPanelPersonaje ? addCharacter(gift.character, gift) : null;
    if (characterPanel) content.appendChild(characterPanel);
    addDayActivity(gift, content);
    content.appendChild(addMedia({ ...gift, type: gift.type }));
  }

  function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
  }
  async function hashAdminPassword(password, salt) {
    const enc = new TextEncoder();
    const key = await window.crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await window.crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" }, key, 256);
    return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  async function requestAdminAccess() {
    if (!ADMIN_MODE) return;
    if (!window.crypto?.subtle) { showToast("Este navegador no permite proteger el panel. Ábrelo desde localhost o una web HTTPS."); return; }
    const key = "valery-admin-credential-v1";
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(key) || "null"); } catch (_) {}
    if (!saved) {
      const first = prompt("Primera configuración: crea una contraseña para el administrador (mínimo 10 caracteres).");
      if (first === null) return;
      if (first.length < 10) { showToast("La contraseña debe tener al menos 10 caracteres."); return; }
      const second = prompt("Confirma la contraseña del administrador.");
      if (first !== second) { showToast("Las contraseñas no coinciden. Vuelve a abrir ?admin=1 para intentarlo."); return; }
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const hash = await hashAdminPassword(first, salt);
      saved = { salt: [...salt], hash };
      localStorage.setItem(key, JSON.stringify(saved));
    } else {
      const attempt = prompt("Contraseña del administrador:");
      if (attempt === null) return;
      const hash = await hashAdminPassword(attempt, new Uint8Array(saved.salt));
      if (hash !== saved.hash) { showToast("Contraseña incorrecta. El panel permanece bloqueado."); return; }
    }
    adminUnlocked = true;
    showToast("Modo administrador: todas las casillas están abiertas para ti.");
    renderAdminPanel();
  }

  function renderAdminPanel() {
    const panel = document.createElement("aside"); panel.className = "admin-panel";
    panel.innerHTML = `
      <div class="admin-heading"><div><span class="admin-kicker">MODO PRIVADO DE EDICIÓN</span><h2>Administrar calendario</h2></div><button type="button" class="admin-close" aria-label="Cerrar panel">×</button></div>
      <p class="admin-warning">Borradores guardados en este navegador. Para que Valery vea los cambios desde otro dispositivo, tendrás que publicar el contenido actualizado en el alojamiento. La publicación en vivo requiere configurar autenticación y nube.</p>
      <label>Día que quieres editar<select id="adminDay"></select></label>
      <label>Título<input id="adminTitle" maxlength="90"></label>
      <label>Mensaje<textarea id="adminMessage" rows="4" maxlength="1500"></textarea></label>
      <label>Saludo de Pomni (si corresponde)<input id="adminGreeting" maxlength="220"></label>
      <div class="admin-grid"><label>Respuesta al tocar cabeza<input id="adminHead"></label><label>Respuesta al tocar mano<input id="adminHand"></label><label>Respuesta al tocar cuerpo<input id="adminBody"></label><label>Respuesta al tocar pies<input id="adminFeet"></label></div>
      <div class="admin-actions"><button type="button" id="adminSave">Guardar borrador</button><button type="button" id="adminPreview">Vista previa del día</button><button type="button" id="adminExport">Exportar los 24 días</button></div>
      <section class="admin-all-preview"><h3>Vista general de los 24 regalos</h3><p>Selecciona cualquier día para cargarlo en el editor y previsualizarlo, incluso si aún está bloqueado en el calendario público.</p><div class="admin-day-list" id="adminDayList"></div></section>
      <label class="admin-import">Importar borrador JSON<input id="adminImport" type="file" accept="application/json"></label>
      <p class="admin-footnote" id="adminStatus">Los cambios guardados aquí no modifican automáticamente la web pública.</p>`;
    document.body.appendChild(panel);
    const select = panel.querySelector("#adminDay");
    gifts.forEach((g, i) => { const o=document.createElement("option"); o.value=String(i); o.textContent=`Día ${String(i+1).padStart(2,"0")} — ${g.title || "Sin título"}`; select.appendChild(o); });
    const dayList = panel.querySelector("#adminDayList");
    function refreshDayList() {
      dayList.innerHTML = "";
      gifts.forEach((g, i) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "admin-day-chip";
        item.innerHTML = `<strong>${String(i+1).padStart(2,"0")}</strong><span></span>`;
        item.querySelector("span").textContent = g.title || "Sin título";
        item.addEventListener("click", () => { select.value = String(i); loadDay(); });
        dayList.appendChild(item);
      });
    }
    refreshDayList();
    const fields = ["adminTitle","adminMessage","adminGreeting","adminHead","adminHand","adminBody","adminFeet"];
    function loadDay() { const g=gifts[Number(select.value)] || {}; const c=g.character || {}; const values=[g.title||"",g.message||"",c.greeting||"",c.interactions?.head||"",c.interactions?.hand||"",c.interactions?.body||"",c.interactions?.feet||""]; fields.forEach((id,i)=>panel.querySelector("#"+id).value=values[i]); }
    select.addEventListener("change",loadDay); loadDay();
    panel.querySelector(".admin-close").addEventListener("click",()=>panel.remove());
    panel.querySelector("#adminSave").addEventListener("click",()=>{
      const i=Number(select.value), g=gifts[i]; g.title=panel.querySelector("#adminTitle").value.trim(); g.message=panel.querySelector("#adminMessage").value;
      if (!g.character) g.character={name:"Pomni",image:"media/personajes/pomni-placeholder.svg",interactions:{}};
      g.character.name="Pomni"; g.character.greeting=panel.querySelector("#adminGreeting").value;
      g.character.interactions={head:panel.querySelector("#adminHead").value,hand:panel.querySelector("#adminHand").value,body:panel.querySelector("#adminBody").value,feet:panel.querySelector("#adminFeet").value};
      localStorage.setItem(draftKey,JSON.stringify(gifts)); guardaBase(); select.options[i].textContent=`Día ${String(i+1).padStart(2,"0")} — ${g.title}`; refreshDayList();
      panel.querySelector("#adminStatus").textContent="Borrador guardado en este navegador. Usa Exportar para conservarlo o trasladarlo.";
      if (activeDay===i+1) renderGift(activeDay);
    });
    panel.querySelector("#adminPreview").addEventListener("click",()=>{ const i=Number(select.value)+1; if (activeDay) closeModal(); openDay(i, null, true); });
    panel.querySelector("#adminExport").addEventListener("click",()=>downloadJson("valery-contenido-24-dias.json",gifts));
    panel.querySelector("#adminImport").addEventListener("change",async e=>{ const f=e.target.files?.[0]; if(!f)return; try { const parsed=JSON.parse(await f.text()); if(!Array.isArray(parsed)||parsed.length!==24) throw new Error("El archivo debe contener exactamente 24 regalos."); gifts=parsed; localStorage.setItem(draftKey,JSON.stringify(gifts)); guardaBase(); select.innerHTML=""; gifts.forEach((g,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=`Día ${String(i+1).padStart(2,"0")} — ${g.title||"Sin título"}`;select.appendChild(o);});loadDay();refreshDayList();panel.querySelector("#adminStatus").textContent="Borrador importado correctamente."; } catch(err){panel.querySelector("#adminStatus").textContent="No se pudo importar: "+err.message;} });
  }
  function targetDayOpening(day) {
    // Medianoche de Lima (UTC-5), correspondiente al día elegido de diciembre.
    return new Date(Date.UTC(YEAR, 11, day, 5, 0, 0));
  }
  function updateCountdown() {
    if (activeDay === null) return;
    const pendingDay = activeDay;
    const isPending = !PREVIEW_MODE && !adminUnlocked && pendingDay > availableDay();
    const target = isPending ? targetDayOpening(pendingDay) : (pendingDay === 24 ? new Date(Date.UTC(YEAR, 11, 25, 5, 0, 0)) : nextMidnightLima());
    const diff = Math.max(0, target.getTime() - Date.now());
    if (isPending && diff <= 0) {
      // Si la persona dejó abierta la ventana, el regalo se habilita automáticamente.
      openDay(pendingDay, null, false);
      return;
    }
    const total = Math.floor(diff / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    $("cdDays").textContent = String(days).padStart(2, "0");
    $("cdHours").textContent = String(hours).padStart(2, "0");
    $("cdMinutes").textContent = String(minutes).padStart(2, "0");
    $("cdSeconds").textContent = String(seconds).padStart(2, "0");
    $("countdownLabel").textContent = isPending
      ? `EL REGALO DEL DÍA ${String(pendingDay).padStart(2, "0")} SE ABRE EN`
      : (activeDay === 24 ? "CUENTA REGRESIVA PARA NAVIDAD" : "TIEMPO PARA EL PRÓXIMO DESBLOQUEO DIARIO");
  }
  function openDay(day, button, forcePreview = false) {
    const maxDay = availableDay();
    activeDay = day;
    if (!forcePreview && !PREVIEW_MODE && !adminUnlocked && day > maxDay) {
      const gift = gifts?.[day - 1] || {};
      $("giftNumber").textContent = `DÍA ${String(day).padStart(2, "0")}`;
      $("modalTitle").textContent = gift.title || `La sorpresa del día ${day}`;
      $("unlockMessage").textContent = `¡Ya puedes asomarte! Esta sorpresa estará disponible el ${day} de diciembre de ${YEAR}, a las 00:00 (hora de Lima). Mientras tanto, puedes ver cuánto falta.`;
      $("giftContent").innerHTML = `<div class="locked-preview"><span class="locked-preview-icon">✦</span><p>Este regalo todavía está esperando su día especial.</p><small>Vuelve cuando el contador llegue a cero para descubrirlo.</small></div>`;
    } else {
      opened.add(day); saveOpened(); renderDoors();
      renderGift(day);
    }
    backdrop.classList.add("is-visible");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    updateCountdown();
    clearInterval(countdownInterval);
    countdownInterval = setInterval(updateCountdown, 1000);
    const soundKind = (day <= maxDay || PREVIEW_MODE || forcePreview || adminUnlocked) ? (gifts?.[day - 1]?.sound || "sparkle") : "sparkle";
    playOpeningSound(soundKind); floatWords();
  }
  function closeModal() {
    backdrop.classList.remove("is-visible");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    clearInterval(countdownInterval);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (window.ValeryFX && window.ValeryFX.stopAll) window.ValeryFX.stopAll();
    if (window.ritmoDia3 && window.ritmoDia3.sonando) window.ritmoDia3.pause();
    if (window.cancionDia4) window.cancionDia4.cerrar();
    activeDay = null;
  }
  $("closeModal").addEventListener("click", closeModal);
  backdrop.addEventListener("click", (event) => { if (event.target === backdrop) closeModal(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
  let youtubeStarted = false;
  let musicAutoTried = false;
  function youtubeIdFrom(url) {
    if (!url) return "";
    const m = String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(url) ? url : "");
  }
  function startMusic(auto) {
    const dock = $("musicDock");
    const button = $("musicToggle");
    const cfg = window.ADVENT_SETTINGS || {};
    const configuredTrack = cfg.backgroundMusic || "";
    if (configuredTrack) {
      const player = document.createElement("audio");
      player.id = "backgroundMusicPlayer";
      player.src = configuredTrack;
      player.loop = true;
      player.controls = true;
      player.volume = typeof cfg.musicVolume === "number" ? cfg.musicVolume : 0.35;
      $("youtubePlayerSlot").appendChild(player);
      player.play().catch(() => showToast("Pulsa reproducir en el control musical."));
    } else {
      const id = youtubeIdFrom(cfg.youtubeUrl) || "jdzevYkNZVY";
      const frame = document.createElement("iframe");
      frame.title = "Música para Valery";
      frame.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.allowFullscreen = true;
      frame.src = `https://www.youtube.com/embed/${id}?autoplay=1&controls=1&loop=1&playlist=${id}&playsinline=1&rel=0&enablejsapi=1`;
      $("youtubePlayerSlot").appendChild(frame);
    }
    youtubeStarted = true;
    dock.classList.add("is-visible");
    button.classList.add("is-playing");
    showToast(auto ? "Música suave activada. Puedes pausarla con el botón ♫." : "Música iniciada. Puedes seguir explorando las sorpresas.");
  }
  $("musicToggle").addEventListener("click", () => {
    const dock = $("musicDock");
    const button = $("musicToggle");
    if (!youtubeStarted) { startMusic(false); return; }
    // Ocultar el panel no desmonta el reproductor: la música continúa en segundo plano.
    dock.classList.toggle("is-visible");
    button.classList.toggle("is-playing", dock.classList.contains("is-visible"));
  });
  // Arranque automático al abrir la primera casilla (el navegador exige un toque previo de la persona).
  document.addEventListener("click", (event) => {
    if (musicAutoTried || youtubeStarted) return;
    if (window.ADVENT_SETTINGS?.autoStartMusic === false) return;
    if (!event.target.closest || !event.target.closest("#doorGrid")) return;
    musicAutoTried = true;
    startMusic(true);
  });

  // Nieve ambiental ligera.
  const canvas = $("snow"), ctx = canvas.getContext("2d");
  let flakes = [];
  function resizeSnow() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: Math.min(95, Math.floor(innerWidth / 12)) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: .7 + Math.random() * 2.1, speed: .35 + Math.random() * 1.15,
      drift: -.35 + Math.random() * .7, alpha: .25 + Math.random() * .65
    }));
  }
  function drawSnow() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const f of flakes) {
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,244,220,${f.alpha})`; ctx.fill();
      f.y += f.speed; f.x += f.drift;
      if (f.y > innerHeight + 5) { f.y = -5; f.x = Math.random() * innerWidth; }
      if (f.x < -5) f.x = innerWidth + 5;
      if (f.x > innerWidth + 5) f.x = -5;
    }
    requestAnimationFrame(drawSnow);
  }
  window.addEventListener("resize", resizeSnow);
  resizeSnow(); drawSnow();
  renderDoors();
  requestAdminAccess().catch(error => {
    console.error("Valery admin access:", error);
    showToast("No se pudo iniciar la protección del administrador.");
  });

  // Si la nube está configurada, combina el progreso local y el compartido.
  if (window.ValeryCloudSync) {
    window.ValeryCloudSync.connect({
      onUpdate(days) {
        days.forEach(day => opened.add(Number(day)));
        localStorage.setItem(openedKey, JSON.stringify([...opened]));
        renderDoors();
      },
      onStatus(message) {
        const status = $("syncStatus");
        if (status) status.textContent = message;
      }
    });
  }

  // Actualiza bloqueos al cambiar el día aunque la página permanezca abierta.
  setInterval(renderDoors, 30000);
})();