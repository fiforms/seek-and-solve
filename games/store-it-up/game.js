"use strict";
// Store It Up: the page. Rules and solver are in puzzle.js, levels in levels.js, drawings in art.js.

const PLAY = { x: 500, y: 525, width: 860, height: 606, largest: 140 }; // room for the floor inside the house
const STEP_MS = 120;
const LEVELS = STORE_CHAPTERS.flatMap(chapter => chapter.levels.map((level, i) => ({
  ...level, chapter, number: i + 1, id: `${chapter.id}-${i + 1}`
})));
const HEX_KEYS = { e: 0, d: 1, x: 2, z: 3, a: 4, w: 5 };
const SQUARE_KEYS = { w: 0, d: 1, s: 2, a: 3, arrowup: 0, arrowright: 1, arrowdown: 2, arrowleft: 3 };

const $ = selector => document.querySelector(selector);
const svg = $("#board"), backdrop = $("#backdrop"), levelSelect = $("#level");
const progress = $("#progress"), status = $("#status");
const undoButton = $("#undo"), restartButton = $("#restart"), hintButton = $("#hint"), nextButton = $("#next");

let storageKey = "store-it-up-v1";
let done = {};          // level id -> fewest pushes so far
let level, board, cell; // cell: size of one cell in the drawing
let player, facing, boxes, moves; // moves: [{from, dir, pushed}], pushed = index of the food, or -1
let won, hint, walkTimer;
let heroEl, boxEls, hintLayer, shownScene;

function message(text, kind = "") {
  status.textContent = text;
  status.dataset.message = kind;
}

// ---------- Saving ----------
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ level: level.id, moves: moves.map(m => m.dir).join(""), done }));
  } catch {
    // Play continues if the browser blocks local storage.
  }
}

function load() {
  try {
    const game = JSON.parse(localStorage.getItem(storageKey));
    for (const { id } of LEVELS) if (Number.isInteger(game.done?.[id])) done[id] = game.done[id];
    return LEVELS.some(l => l.id === game.level) ? game : null;
  } catch {
    return null;
  }
}

// ---------- Drawing ----------
function center(index) {
  const { center: at, pitch } = StorePuzzle.SHAPES[board.shape];
  const [x, y] = at(Math.floor(index / board.w), index % board.w);
  const wide = board.w - 1 + (board.shape === "hex" ? 0.5 : 0);
  return [PLAY.x + (x - wide / 2) * cell, PLAY.y + (y - (board.h - 1) * pitch / 2) * cell];
}

const moveTo = (el, index) => {
  const [x, y] = center(index);
  el.style.transform = `translate(${x}px, ${y}px) scale(${cell / 100})`;
};

// The outline of one cell, `size` across, around (0, 0).
function outline(size) {
  if (board.shape === "square") return `M${-size / 2},${-size / 2} h${size} v${size} h${-size} Z`;
  const r = size / Math.sqrt(3);
  return "M" + [0, 1, 2, 3, 4, 5].map(i => `${r * Math.sin(i * Math.PI / 3)},${-r * Math.cos(i * Math.PI / 3)}`).join(" L") + " Z";
}

function drawFloor(scene) {
  const hex = board.shape === "hex";
  const wide = (board.w + (hex ? 0.5 : 0)) * cell;
  const high = hex ? ((board.h - 1) * Math.sqrt(3) / 2 + 2 / Math.sqrt(3)) * cell : board.h * cell;
  const parts = [`<rect class="panel" x="${PLAY.x - wide / 2 - 11}" y="${PLAY.y - high / 2 - 11}" width="${wide + 22}" height="${high + 22}"
    rx="14" fill="${scene.panel}" stroke="${scene.edge}" stroke-width="6"/>`];
  board.floor.forEach((open, i) => {
    const [x, y] = center(i);
    const row = Math.floor(i / board.w), column = i % board.w;
    let art;
    if (!open) {
      // Flat and dark like the frame, so nobody takes a wall for a crate to push.
      art = `<path d="${outline(101)}" fill="${scene.panel}"/>
        <path d="${scene.wallLines}" fill="none" stroke="${scene.wallInk}" stroke-width="4" stroke-linecap="round"/>`;
    } else {
      const shade = hex ? (column + row * 2 + (row >> 1)) % 3 === 0 : (row + column) % 2;
      art = `<path d="${outline(98)}" fill="${shade ? scene.floorAlt : scene.floor}"/>
        <path d="M-30,-16 h34 M-8,14 h36" stroke="${scene.grain}" stroke-width="2.5" stroke-linecap="round"/>`;
      if (board.goal[i]) {
        art += `<g class="spot"><path d="${outline(82)}" fill="${scene.spot}" stroke="#c0392b" stroke-width="5" stroke-dasharray="13 8" stroke-linejoin="round"/>
          <circle r="20" fill="none" stroke="#c0392b" stroke-width="5" opacity=".6"/><circle r="7" fill="#c0392b" opacity=".6"/></g>`;
      }
    }
    parts.push(`<g transform="translate(${x} ${y}) scale(${cell / 100})">${art}</g>`);
  });
  return parts.join("");
}

function fillSlots(newest = null) {
  const { levels, id: chapterId, scene } = level.chapter;
  svg.querySelectorAll(".slot").forEach((slot, i) => {
    const id = `${chapterId}-${i + 1}`;
    if (done[id] === undefined || slot.querySelector(".filling")) return;
    const { head: [x, y, zoom], svg: art } = StoreArt.GUESTS[[levels[i].guest].flat()[0]];
    const w = 84 / zoom, h = 62 / zoom;
    slot.insertAdjacentHTML("beforeend", `<g class="filling${id === newest ? " new" : ""}">${scene === "egypt" ? StoreArt.SILO_FULL
      : `<svg x="-42" y="-31" width="84" height="62" viewBox="${x - w / 2} ${y - h / 2} ${w} ${h}">${art}</svg>`}</g>`);
  });
}

function draw() {
  const { chapter } = level;
  const scene = StoreArt.SCENES[chapter.scene];
  if (shownScene !== chapter.scene) {
    shownScene = chapter.scene;
    let rain = "";
    for (let i = 0; i < 160; i++) rain += `M${(i * 397) % 1640},${(i * 211) % 1100 - 20} l-8,40 `;
    backdrop.innerHTML = scene.backdrop + `<path class="rain" d="${rain}"/>`;
  }
  const extraWidth = board.shape === "hex" ? 0.5 : 0;
  const rows = board.shape === "hex" ? (board.h - 1) * Math.sqrt(3) / 2 + 2 / Math.sqrt(3) : board.h;
  cell = Math.min(PLAY.width / (board.w + extraWidth), PLAY.height / rows, PLAY.largest);
  const guests = [level.guest].flat();
  const body = (kind, art) => `<g class="${kind}"><g class="body">${art}</g></g>`;
  svg.innerHTML = `
    <g class="scenery"><rect x="-3000" y="935" width="7000" height="3000" fill="${scene.ground}"/>${scene.house(chapter.levels.length)}</g>
    ${drawFloor(scene)}
    <g class="foods">${boxes.map(() => body("food", StoreArt.FOODS[level.food].svg)).join("")}</g>
    ${body("hero", StoreArt.HEROES[chapter.hero])}
    <g class="hints"></g>
    <g class="scenery">${[300, 150].map((x, i) => `<g class="guest" data-x="${x}" style="transform: translate(${x}px, 990px) scale(1.05)">
      <g class="body">${StoreArt.GUESTS[guests[i] || guests[0]].svg}</g></g>`).join("")}</g>`;
  heroEl = svg.querySelector(".hero");
  boxEls = [...svg.querySelectorAll(".food")];
  hintLayer = svg.querySelector(".hints");
  fillSlots();
}

function chapterDone() {
  return level.chapter.levels.every((_, i) => done[`${level.chapter.id}-${i + 1}`] !== undefined);
}

function render() {
  const names = StoreArt.FOODS[level.food];
  const pushes = moves.filter(m => m.pushed >= 0).length;
  const stored = boxes.filter(b => board.goal[b]).length;
  boxes.forEach((b, i) => {
    moveTo(boxEls[i], b);
    boxEls[i].classList.toggle("at-home", board.goal[b]);
    boxEls[i].classList.toggle("stuck", !board.live[b]);
    boxEls[i].classList.toggle("hinted", hint?.box === b);
  });
  moveTo(heroEl, player);
  const name = board.names[facing];
  heroEl.classList.toggle("facing-up", name.startsWith("up"));
  heroEl.classList.toggle("facing-left", name.includes("left"));
  heroEl.classList.toggle("facing-right", name.includes("right"));
  heroEl.classList.toggle("pushing", moves.length > 0 && moves[moves.length - 1].pushed >= 0);
  heroEl.classList.toggle("cheer", won);
  for (const guest of svg.querySelectorAll(".guest")) {
    guest.classList.toggle("inside", won);
    guest.style.transform = won ? "translate(800px, 958px) scale(.72)" : `translate(${guest.dataset.x}px, 990px) scale(1.05)`;
  }
  hintLayer.innerHTML = "";
  if (hint) {
    const [x, y] = center(hint.box), [x2, y2] = center(board.next[hint.dir][hint.box]);
    const angle = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
    hintLayer.innerHTML = `<g transform="translate(${x2} ${y2}) rotate(${angle}) scale(${cell / 100})"><path class="hint-arrow" d="M-34,-11 H4 V-28 L36,0 L4,28 V11 H-34 Z"/></g>`;
  }
  const ark = level.chapter.id === "ark";
  backdrop.classList.toggle("stormy", ark && level.number >= 6);
  backdrop.classList.toggle("raining", ark && won && level.number === 7);
  progress.textContent = `${stored} of ${boxes.length} stored · ${pushes} ${pushes === 1 ? "push" : "pushes"}`;
  undoButton.disabled = won || !moves.length;
  restartButton.disabled = !moves.length;
  hintButton.disabled = won;
  nextButton.disabled = !won || level === LEVELS[LEVELS.length - 1];
  const place = i => `row ${Math.floor(i / board.w) + 1}, column ${i % board.w + 1}`;
  svg.setAttribute("aria-label", `${level.chapter.name}, ${level.chapter.unit} ${level.number}. You are at ${place(player)}. ` +
    `${names.many} at ${boxes.map(place).join("; ")}. Storage spots at ${board.goal.flatMap((g, i) => g ? [place(i)] : []).join("; ")}.`);
}

// ---------- Playing ----------
// Change the position only. Returns false if the way is blocked.
function apply(dir) {
  facing = dir;
  const to = board.next[dir][player];
  if (to < 0) return false;
  const pushed = boxes.indexOf(to);
  if (pushed >= 0) {
    const beyond = board.next[dir][to];
    if (beyond < 0 || boxes.includes(beyond)) return false;
    boxes[pushed] = beyond;
  }
  moves.push({ from: player, dir, pushed });
  player = to;
  return true;
}

function stopWalking() {
  clearInterval(walkTimer);
  walkTimer = null;
}

function move(dir) {
  if (won) return;
  const ahead = board.next[dir][player];
  const moved = apply(dir);
  if (!moved) {
    if (ahead >= 0) message(`That ${StoreArt.FOODS[level.food].one} won’t move. Something is behind it.`);
    render();
    return;
  }
  const { pushed } = moves[moves.length - 1];
  if (pushed >= 0) {
    hint = null;
    won = StorePuzzle.isSolved(board, boxes);
    if (!won && boxes.some(b => !board.live[b])) {
      message(`Uh-oh, a ${StoreArt.FOODS[level.food].one} is stuck where it can’t reach any storage spot. Tap Undo.`, "error");
    } else if (!won) {
      message(level.story);
    }
  }
  if (won) win();
  render();
  save();
}

function win() {
  stopWalking();
  const pushes = moves.filter(m => m.pushed >= 0).length;
  const fewest = StorePuzzle.solve(board, board.boxes, board.player).length;
  done[level.id] = Math.min(pushes, done[level.id] ?? Infinity);
  fillSlots(level.id);
  labelLevels();
  const arrive = level.arrive || `In come the ${StoreArt.GUESTS[level.guest].name}!`;
  const score = pushes === fewest ? `Stored in ${pushes} pushes, the fewest possible! ⭐` : `Stored in ${pushes} pushes. (It can be done in ${fewest}.)`;
  message(chapterDone() && level.number === level.chapter.levels.length ? `${score} ${level.chapter.done}`
    : `${score} ${arrive}`, "win");
  Hunt.win();
  setTimeout(() => { if (won && !nextButton.disabled && !Hunt.embedded) nextButton.focus(); }, 300);
}

// Walk to a cell, or push the food there if it is right beside the player.
function goTo(target) {
  stopWalking();
  const dir = board.next.findIndex(way => way[player] === target);
  if (dir >= 0) { move(dir); return; }
  if (boxes.includes(target)) {
    message(`Stand right beside the ${StoreArt.FOODS[level.food].one}, then tap it to push.`);
    return;
  }
  const path = StorePuzzle.walk(board, boxes, player, target);
  if (!path) { message("You can’t walk there. Something is in the way."); return; }
  const step = () => {
    const next = path.shift();
    move(board.next.findIndex(way => way[player] === next));
    if (!path.length) stopWalking();
  };
  walkTimer = setInterval(step, STEP_MS);
  step();
}

// Take back the last push, along with any walking after it.
function undo() {
  if (won || !moves.length) return;
  stopWalking();
  let last;
  do {
    last = moves.pop();
    if (last.pushed >= 0) boxes[last.pushed] = player = board.next[last.dir][last.from];
    player = last.from;
    facing = last.dir;
  } while (last.pushed < 0 && moves.length);
  hint = null;
  message(level.story);
  render();
  save();
}

function start(nextLevel, savedMoves = "") {
  stopWalking();
  level = nextLevel;
  levelSelect.value = level.id;
  board = StorePuzzle.makeBoard(level.chapter.shape, level.map);
  player = board.player;
  boxes = board.boxes.slice();
  facing = board.names.findIndex(n => n.startsWith("down"));
  moves = [];
  hint = null;
  won = false;
  // Replay a saved game; a move that is no longer possible ends the replay.
  for (const digit of savedMoves) if (!(digit in board.next) || !apply(Number(digit))) break;
  if (StorePuzzle.isSolved(board, boxes)) { start(nextLevel); return; }
  draw();
  message(level.story);
  render();
  save();
}

function showHint() {
  stopWalking();
  const pushes = StorePuzzle.solve(board, boxes, player);
  if (pushes) {
    hint = pushes[0];
    message(`Push the glowing ${StoreArt.FOODS[level.food].one} ${board.names[hint.dir]}.`);
    render();
    return;
  }
  // Positions before each push, newest first. Once a game is lost it stays lost, so search by halves
  // for the newest position that can still be won.
  const positions = [];
  const at = boxes.slice();
  for (let i = moves.length - 1; i >= 0; i--) {
    const { from, dir, pushed } = moves[i];
    if (pushed < 0) continue;
    at[pushed] = board.next[dir][from];
    positions.push({ boxes: at.slice(), player: from });
  }
  let low = 0, high = positions.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (StorePuzzle.solve(board, positions[middle].boxes, positions[middle].player)) high = middle;
    else low = middle + 1;
  }
  message(`It can’t be finished from here. Tap Undo ${low === 0 ? "once" : `${low + 1} times`} to get back on track.`, "error");
}

// ---------- Controls ----------
const inProgress = () => !won && moves.some(m => m.pushed >= 0);

function labelLevels() {
  for (const option of levelSelect.querySelectorAll("option")) {
    option.textContent = option.dataset.label + (done[option.value] !== undefined ? " ✓" : "");
  }
}
for (const chapter of STORE_CHAPTERS) {
  const group = document.createElement("optgroup");
  group.label = chapter.name;
  chapter.levels.forEach((_, i) => {
    const option = new Option("", `${chapter.id}-${i + 1}`);
    option.dataset.label = `${chapter.unit} ${i + 1}`;
    group.append(option);
  });
  levelSelect.append(group);
}

let press = null;
const toBoard = event => new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
svg.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;
  press = { id: event.pointerId, x: event.clientX, y: event.clientY };
  svg.setPointerCapture(event.pointerId);
});
svg.addEventListener("pointercancel", () => { press = null; });
svg.addEventListener("pointerup", event => {
  if (!press || press.id !== event.pointerId) return;
  const dx = event.clientX - press.x, dy = event.clientY - press.y;
  press = null;
  if (won) return;
  if (Math.hypot(dx, dy) > 24) { // a swipe: go in the nearest direction
    stopWalking();
    const turn = 2 * Math.PI / board.next.length;
    // Direction 0 points straight up on squares and up-right on hexagons; clockwise from there.
    const first = board.shape === "hex" ? Math.PI / 6 : 0;
    const dir = Math.round((Math.atan2(dx, -dy) - first) / turn);
    move((dir + board.next.length) % board.next.length);
    return;
  }
  const { x, y } = toBoard(event);
  let best = -1, nearest = cell * 0.62;
  board.floor.forEach((open, i) => {
    const [cx, cy] = center(i);
    const distance = Math.hypot(cx - x, cy - y);
    if (open && distance < nearest) { nearest = distance; best = i; }
  });
  if (best >= 0 && best !== player) goTo(best);
});

function keyDirection(key) {
  if (board.shape === "square") return SQUARE_KEYS[key];
  const left = board.names[facing].includes("left");
  return { ...HEX_KEYS, arrowright: 1, arrowleft: 4, arrowup: left ? 5 : 0, arrowdown: left ? 3 : 2 }[key];
}
document.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if (!level || document.body.classList.contains("help-open") || event.target.closest("select")) return;
  if (key === "z" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); undo(); return; }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (key === "u" || key === "backspace") { event.preventDefault(); undo(); return; }
  const dir = keyDirection(key);
  if (dir === undefined) return;
  event.preventDefault();
  stopWalking();
  move(dir);
});

undoButton.addEventListener("click", undo);
restartButton.addEventListener("click", () => { if (Hunt.confirmNew(inProgress())) start(level); });
hintButton.addEventListener("click", showHint);
nextButton.addEventListener("click", () => {
  start(LEVELS[LEVELS.indexOf(level) + 1]);
  svg.focus({ preventScroll: true });
});
levelSelect.addEventListener("change", () => {
  if (Hunt.confirmNew(inProgress())) {
    start(LEVELS.find(l => l.id === levelSelect.value));
    levelSelect.blur(); // so the arrow keys move the player, not the picker
  } else {
    levelSelect.value = level.id;
  }
});

Hunt.start(station => {
  let preferred = LEVELS[0];
  if (Hunt.embedded) {
    // In a hunt every team plays the same level, set by the hunt file.
    const wanted = Hunt.option(station, "level", "ark-3");
    preferred = LEVELS.find(l => l.id === wanted) || LEVELS.find(l => l.id === "ark-3");
    storageKey += ":hunt";
    levelSelect.disabled = true;
    nextButton.hidden = true;
  }
  const saved = load();
  labelLevels();
  if (saved && (!Hunt.embedded || saved.level === preferred.id)) start(LEVELS.find(l => l.id === saved.level), String(saved.moves || ""));
  else start(preferred);
});
