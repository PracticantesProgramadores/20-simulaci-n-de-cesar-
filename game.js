const levels = [
  {
    name: "Nivel 1 – Robots básicos",
    pairs: [
      { left: "Batidora", right: "Herramienta eléctrica que realiza tareas humanas simples.", msg: "✓ Correcto. La batidora realiza una función humana simple." },
      { left: "Carro", right: "Máquina con sistemas mecánicos y electrónicos, considerado robot básico.", msg: "✓ Correcto. El carro integra sistemas mecánicos y electrónicos." },
      { left: "Robot industrial", right: "Máquina usada en cadenas de ensamblaje.", msg: "✓ Correcto. El robot industrial se usa en ensamblaje." }
    ]
  },
  {
    name: "Nivel 2 – Historia de los autómatas",
    pairs: [
      { left: "Arquitas", right: "Ave mecánica movida por vapor creada por Arquitas.", msg: "✓ ¡Correcto! La Paloma fue creada por Arquitas en el siglo IV a.C." },
      { left: "Herón de Alejandría", right: "Diseñó máquinas activadas por aire, agua o vapor.", msg: "✓ Correcto. Herón diseñó máquinas con aire, agua y vapor." },
      { left: "Su Song", right: "Torre de reloj con figuras mecánicas en 1088.", msg: "✓ Correcto. Su Song erigió una torre de reloj con figuras." },
      { left: "Al Jazari", right: "Creó los primeros robots humanoides programables.", msg: "✓ Correcto. Al Jazari construyó robots humanoides programables." }
    ]
  },
  {
    name: "Nivel 3 – Revolución Industrial y robótica moderna",
    pairs: [
      { left: "Máquina de Jacquard", right: "Máquina textil programable del siglo XVIII.", msg: "✓ Correcto. La máquina de Jacquard usó tarjetas perforadas." },
      { left: "Autómata de Maillardet", right: "Muñeco que escribía y dibujaba con levas programables.", msg: "✓ Correcto. Maillardet creó un autómata escritor y dibujante." },
      { left: "Transistor", right: "Invención de 1947 que permitió la robótica moderna.", msg: "✓ Correcto. El transistor impulsó la robótica moderna." }
    ]
  },
  {
    name: "Nivel 4 – Robots actuales",
    pairs: [
      { left: "Humanoide", right: "Robot con forma humana.", msg: "✓ Correcto. El humanoide imita forma y comportamientos humanos." },
      { left: "Vehículo autónomo", right: "Puede desplazarse sin conductor.", msg: "✓ Correcto. El vehículo autónomo se desplaza sin conductor." },
      { left: "Asistente robótico", right: "Robot diseñado para interacción con humanos.", msg: "✓ Correcto. Un asistente robótico interactúa con personas." },
      { left: "Robot moderno", right: "Máquina con sistemas electrónicos y sensoriales.", msg: "✓ Correcto. El robot moderno integra sensores y electrónica." }
    ]
  }
];

let state = {
  levelIndex: 0,
  points: 0,
  pairsDone: 0,
  selectedLeftId: null,
  selectedRightId: null,
  matchedLeft: new Set(),
  matchedRight: new Set(),
  leftOrder: [],
  rightOrder: [],
  completedLevels: new Set(),
  levelScores: []
};

const leftList = document.getElementById("leftList");
const rightList = document.getElementById("rightList");
const pointsEl = document.getElementById("points");
const pairsDoneEl = document.getElementById("pairsDone");
const pairsTotalEl = document.getElementById("pairsTotal");
const levelNameEl = document.getElementById("levelName");
const helpBtn = document.getElementById("helpBtn");
const prevLevelBtn = document.getElementById("prevLevel");
const nextLevelBtn = document.getElementById("nextLevel");
const bannerEl = document.getElementById("banner");
const linkLayer = document.getElementById("linkLayer");
const finalModal = document.getElementById("finalModal");
const finalPoints = document.getElementById("finalPoints");
const restartLevelBtn = document.getElementById("restartLevel");
const goNextLevelBtn = document.getElementById("goNextLevel");
const restartGameBtn = document.getElementById("restartGame");
const backToLandingBtn = document.getElementById("backToLanding");
const finalTitle = document.getElementById("finalTitle");
const finalText = document.getElementById("finalText");
const appEl = document.getElementById("app");
const landingEl = document.getElementById("landing");
const startGameBtn = document.getElementById("startGameBtn");

function resetLevel(idx) {
  state.levelIndex = idx;
  state.points = 0;
  state.pairsDone = 0;
  state.selectedLeftId = null;
  state.selectedRightId = null;
  state.matchedLeft = new Set();
  state.matchedRight = new Set();
  const n = levels[idx].pairs.length;
  state.leftOrder = [...Array(n).keys()];
  state.rightOrder = [...Array(n).keys()];
  shuffle(state.leftOrder);
  shuffle(state.rightOrder);
  if(state.levelScores.length!==levels.length){
    state.levelScores = new Array(levels.length).fill(0);
  }
  render();
}

function render() {
  const level = levels[state.levelIndex];
  levelNameEl.textContent = level.name;
  pointsEl.textContent = state.points;
  pairsDoneEl.textContent = state.pairsDone;
  pairsTotalEl.textContent = level.pairs.length;
  leftList.innerHTML = "";
  rightList.innerHTML = "";

  state.leftOrder.forEach((id) => {
    const p = level.pairs[id];
    const li = document.createElement("div");
    li.className = "card";
    li.dataset.id = id;

    const lab = document.createElement("div");
    lab.className = "label";
    const circle = document.createElement("div");
    circle.className = "circle";
    const name = document.createElement("div");
    name.textContent = p.left;
    lab.appendChild(circle);
    lab.appendChild(name);

    const btn = document.createElement("button");
    btn.className = "select-btn";
    btn.textContent = "Seleccionar";
    btn.onclick = () => selectLeft(id);

    li.appendChild(lab);
    li.appendChild(btn);

    const anchor = document.createElement("div");
    anchor.className = "anchor";
    anchor.onpointerdown = (e) => startDrag(id, e);
    li.appendChild(anchor);

    if (state.matchedLeft.has(id)) li.classList.add("correct");
    if (state.selectedLeftId === id) li.classList.add("selected");

    leftList.appendChild(li);
  });

  state.rightOrder.forEach((id) => {
    const p = level.pairs[id];
    const ri = document.createElement("div");
    ri.className = "card";
    ri.dataset.id = id;

    const desc = document.createElement("div");
    desc.className = "desc";
    const thumb = document.createElement("div");
    thumb.className = "thumb";
    const text = document.createElement("div");
    text.textContent = p.right;
    desc.appendChild(thumb);
    desc.appendChild(text);

    const lup = document.createElement("button");
    lup.className = "magnify";
    lup.textContent = "🔍";
    lup.onclick = () => magnify(p.right);

    ri.appendChild(desc);
    ri.appendChild(lup);

    const anchor = document.createElement("div");
    anchor.className = "anchor";
    ri.appendChild(anchor);

    ri.onclick = () => selectRight(id);

    if (state.matchedRight.has(id)) ri.classList.add("correct");
    if (state.selectedRightId === id) ri.classList.add("selected");

    rightList.appendChild(ri);
  });

  requestAnimationFrame(syncLines);
}

function selectLeft(id) {
  if (state.matchedLeft.has(id)) return;
  state.selectedLeftId = state.selectedLeftId === id ? null : id;
  render();
  check();
}

function selectRight(id) {
  if (state.matchedRight.has(id)) return;
  state.selectedRightId = state.selectedRightId === id ? null : id;
  render();
  check();
}

function check() {
  if (state.selectedLeftId == null || state.selectedRightId == null) return;
  const a = state.selectedLeftId;
  const b = state.selectedRightId;
  const ok = a === b;
  const leftCard = leftList.querySelector(`[data-id="${a}"]`);
  const rightCard = rightList.querySelector(`[data-id="${b}"]`);

  if (ok) {
    state.matchedLeft.add(a);
    state.matchedRight.add(b);
    state.selectedLeftId = null;
    state.selectedRightId = null;
    state.points += 10;
    state.pairsDone += 1;
    playTone(880, 0.12);
    showBanner(levels[state.levelIndex].pairs[a].msg);
    addPermanentLine(a);
  } else {
    playTone(220, 0.12);
    leftCard.classList.add("incorrect");
    rightCard.classList.add("incorrect");
    setTimeout(() => {
      leftCard.classList.remove("incorrect");
      rightCard.classList.remove("incorrect");
    }, 1000);
  }

  pointsEl.textContent = state.points;
  pairsDoneEl.textContent = state.pairsDone;
  render();

  if (state.pairsDone === levels[state.levelIndex].pairs.length) onLevelComplete();
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
}

function showBanner(text) {
  bannerEl.textContent = text;
  bannerEl.classList.add("show");
  setTimeout(() => bannerEl.classList.remove("show"), 2500);
}

function onLevelComplete() {
  state.levelScores[state.levelIndex] = state.points;
  state.completedLevels.add(state.levelIndex);
  const allDone = state.completedLevels.size === levels.length;
  if(allDone){
    const total = state.levelScores.reduce((a,b)=>a+b,0);
    finalTitle.textContent = "¡Juego completado!";
    finalText.textContent = "Has terminado todos los niveles.";
    finalPoints.textContent = total;
    restartLevelBtn.classList.add('hidden');
    goNextLevelBtn.classList.add('hidden');
    restartGameBtn.classList.remove('hidden');
    backToLandingBtn.classList.remove('hidden');
  }else{
    finalTitle.textContent = "¡Felicidades!";
    finalText.textContent = "Has completado todas las conexiones.";
    finalPoints.textContent = state.points;
    restartLevelBtn.classList.remove('hidden');
    goNextLevelBtn.classList.remove('hidden');
    restartGameBtn.classList.add('hidden');
    backToLandingBtn.classList.add('hidden');
  }
  finalModal.classList.remove("hidden");
  throwConfetti(80);
}

restartLevelBtn.onclick = () => {
  finalModal.classList.add("hidden");
  resetLevel(state.levelIndex);
};

goNextLevelBtn.onclick = () => {
  finalModal.classList.add("hidden");
  const next = (state.levelIndex + 1) % levels.length;
  resetLevel(next);
};

restartGameBtn.onclick = () => {
  finalModal.classList.add("hidden");
  state.completedLevels = new Set();
  state.levelScores = new Array(levels.length).fill(0);
  resetLevel(0);
};

backToLandingBtn.onclick = () => {
  finalModal.classList.add("hidden");
  state.completedLevels = new Set();
  state.levelScores = new Array(levels.length).fill(0);
  appEl.classList.add('hidden');
  landingEl.classList.remove('hidden');
  landingEl.style.display='flex';
};

prevLevelBtn.onclick = () => {
  const prev = (state.levelIndex - 1 + levels.length) % levels.length;
  resetLevel(prev);
};

nextLevelBtn.onclick = () => {
  const next = (state.levelIndex + 1) % levels.length;
  resetLevel(next);
};

helpBtn.onclick = () => {
  const level = levels[state.levelIndex];
  let idx = state.selectedLeftId;
  if (idx == null) {
    const options = [];
    for (let i = 0; i < level.pairs.length; i++) {
      if (!state.matchedLeft.has(i)) options.push(i);
    }
    if (options.length === 0) return;
    idx = options[Math.floor(Math.random() * options.length)];
  }
  const leftCard = leftList.querySelector(`[data-id="${idx}"]`);
  const rightCard = rightList.querySelector(`[data-id="${idx}"]`);
  leftCard.classList.add("selected");
  rightCard.classList.add("selected");
  showBanner(makeHint(level.pairs[idx]));
  setTimeout(() => {
    leftCard.classList.remove("selected");
    rightCard.classList.remove("selected");
  }, 2000);
};

function makeHint(pair) {
  if (pair.left.includes("Jacquard") || pair.right.includes("siglo XVIII")) return "💡 Este concepto pertenece al siglo XVIII";
  if (pair.left.includes("Batidora")) return "💡 Este robot es de uso cotidiano";
  if (pair.left.includes("Arquitas") || pair.right.includes("Ave mecánica")) return "💡 Es un autómata histórico";
  if (pair.left.includes("Vehículo")) return "💡 Se relaciona con transporte moderno";
  if (pair.left.includes("Transistor")) return "💡 Clave de la robótica moderna";
  return "💡 Observa las pistas en la descripción";
}

function magnify(text) {
  alert(text);
}

function playTone(freq, dur) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, dur * 1000);
  } catch (e) {}
}

function getCenter(el) {
  const anchor = el.querySelector('.anchor') || el;
  const r = anchor.getBoundingClientRect();
  const l = linkLayer.getBoundingClientRect();
  return { x: r.left + r.width / 2 - l.left, y: r.top + r.height / 2 - l.top };
}

function addPermanentLine(id) {
  const lEl = leftList.querySelector(`[data-id="${id}"]`);
  const rEl = rightList.querySelector(`[data-id="${id}"]`);
  if (!lEl || !rEl) return;
  const a = getCenter(lEl);
  const b = getCenter(rEl);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute('d', bezierD(a, b));
  linkLayer.appendChild(path);
}

function syncLines() {
  linkLayer.innerHTML = "";
  state.matchedLeft.forEach(id => addPermanentLine(id));
}

let drag = { active: false, sourceId: null, tempPath: null, hoverRightEl: null };

function startDrag(id, e) {
  if (state.matchedLeft.has(id)) return;
  if (!e.target.classList.contains('anchor')) return;

  drag.active = true;
  drag.sourceId = id;

  const lEl = leftList.querySelector(`[data-id="${id}"]`);
  const a = getCenter(lEl);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.classList.add("temp");
  path.setAttribute('d', bezierD(a, a));
  linkLayer.appendChild(path);
  drag.tempPath = path;

  const move = (ev) => {
    const l = linkLayer.getBoundingClientRect();
    const x = ev.clientX - l.left;
    const y = ev.clientY - l.top;
    const hover = findRightCardAtClient(ev.clientX, ev.clientY);

    if (drag.hoverRightEl !== hover) {
      if (drag.hoverRightEl) {
        drag.hoverRightEl.querySelector('.anchor').classList.remove('drag-hover');
      }
      if (hover) {
        hover.querySelector('.anchor').classList.add('drag-hover');
      }
      drag.hoverRightEl = hover;
    }

    if (hover) {
      const b = getCenter(hover);
      path.setAttribute('d', bezierD(a, b));
    } else {
      path.setAttribute('d', bezierD(a, { x, y }));
    }
  };

  const up = (ev) => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    if (drag.tempPath) {
      linkLayer.removeChild(drag.tempPath);
    }
    const target = findRightCardAtClient(ev.clientX, ev.clientY);
    if (drag.hoverRightEl) {
      drag.hoverRightEl.querySelector('.anchor').classList.remove('drag-hover');
    }
    drag.hoverRightEl = null;
    if (target) {
      attemptMatch(id, parseInt(target.dataset.id, 10));
    }
    drag.active = false;
    drag.sourceId = null;
    drag.tempPath = null;
  };

  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}

function findRightCardAtClient(clientX, clientY) {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return null;
  const card = el.closest('#rightList .card');
  return card;
}

function attemptMatch(a, b) {
  state.selectedLeftId = a;
  state.selectedRightId = b;
  check();
}

function bezierD(p1, p2) {
  const dx = Math.abs(p2.x - p1.x) * 0.5 + 40;
  const cx1 = p1.x + dx;
  const cy1 = p1.y;
  const cx2 = p2.x - dx;
  const cy2 = p2.y;
  return `M ${p1.x} ${p1.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${p2.x} ${p2.y}`;
}

window.addEventListener('resize', () => requestAnimationFrame(syncLines));
document.addEventListener('scroll', () => requestAnimationFrame(syncLines), true);

function throwConfetti(n) {
  const colors = ["#19c28a", "#5aa5ff", "#f6d365", "#fda085", "#a78bfa"];
  for (let i = 0; i < n; i++) {
    const d = document.createElement("div");
    d.className = "confetti";
    const x = Math.floor(Math.random() * 100) + "vw";
    const drift = (Math.random() * 80 - 40) + "px";
    d.style.setProperty('--x', x);
    d.style.setProperty('--drift', drift);
    d.style.background = colors[i % colors.length];
    d.style.animation = `confettiFall ${900 + Math.random() * 700}ms ease-out forwards`;
    document.body.appendChild(d);
    setTimeout(() => { d.remove(); }, 1800);
  }
}

function startGame() {
  landingEl.classList.add("hidden");
  landingEl.style.display='none';
  appEl.classList.remove("hidden");
  appEl.style.display='block';
  try{location.hash='#play'}catch(e){}
  resetLevel(0);
}

if (startGameBtn) {
  startGameBtn.onclick = startGame;
  startGameBtn.addEventListener('click', startGame);
  startGameBtn.addEventListener('touchstart', startGame, { passive: true });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('#startGameBtn');
  if (btn && landingEl && !landingEl.classList.contains('hidden')) { startGame(); }
});

function maybeAutoStart(){
  const h=window.location.hash||''
  const q=new URLSearchParams(window.location.search)
  if(h.toLowerCase()==='#play'||q.get('play')==='1'){startGame()}
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',maybeAutoStart)
}else{
  maybeAutoStart()
}
