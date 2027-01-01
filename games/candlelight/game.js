"use strict";
// Candlelight: the page. The puzzle logic is in puzzle.js.

const { OPEN, CANDLE, CROSS } = CandlePuzzle;
const LEVELS = {
  easy: { label: "Easy", size: 6, share: 0.24, spare: 3, max: 0 },
  medium: { label: "Medium", size: 8, share: 0.22, spare: 1, min: 2, max: 6 },
  hard: { label: "Hard", size: 10, share: 0.22, min: 6, tries: 2 }
};
const SVG = "http://www.w3.org/2000/svg";
const UNIT = 10;          // width of a cell in the drawing
const LONG_PRESS = 420;   // ms to hold a street to mark "no candle"

const svg = document.querySelector("#board");
const levelSelect = document.querySelector("#level");
const progress = document.querySelector("#progress");
const status = document.querySelector("#status");
const undoButton = document.querySelector("#undo");
const restartButton = document.querySelector("#restart");
const hintButton = document.querySelector("#hint");

let storageKey = "candlelight-v1";
let level, town, solution, marks, tiles, overlay, history = [];
let active = 0, focused = false, hinted = null, won = false;

function el(name, attrs = {}, parent = null) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (parent) parent.append(node);
  return node;
}

function message(text, kind = "") {
  status.textContent = text;
  status.dataset.message = kind;
}

function saveGame() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ level, cells: town.cells, marks }));
  } catch {
    // Play continues if the browser blocks local storage.
  }
}

function loadGame() {
  try {
    const game = JSON.parse(localStorage.getItem(storageKey));
    if (!game || !Object.hasOwn(LEVELS, game.level)) return null;
    const { size } = LEVELS[game.level];
    const ok = (list, low, high) => Array.isArray(list) && list.length === size * size &&
      list.every(n => Number.isInteger(n) && n >= low && n <= high);
    if (!ok(game.cells, -2, 4) || !ok(game.marks, 0, 2) ||
        game.marks.some((mark, i) => mark && game.cells[i] !== OPEN) ||
        !CandlePuzzle.solve(CandlePuzzle.makeTown(size, game.cells)).solved) return null;
    return game;
  } catch {
    return null;
  }
}

// The stable: a building near the middle, without a number if there is one, and with room above for the star.
function findStable() {
  const { size, cells } = town;
  const middle = (size - 1) / 2;
  const cost = cell => Math.hypot(Math.floor(cell / size) - middle, cell % size - middle) +
    (cells[cell] >= 0 ? 100 : 0) + (cell < size ? 50 : 0);
  return cells.flatMap((kind, i) => (kind === OPEN ? [] : [i])).sort((a, b) => cost(a) - cost(b))[0];
}

function drawBuilding(g, x, y, kind, stable) {
  if (stable) {
    el("rect", { class: "post", x: x + 1, y: y + 3.5, width: 8, height: 6 }, g);
    el("rect", { class: "inside", x: x + 2, y: y + 4, width: 6, height: 5.5 }, g);
    el("path", { class: "hay", d: `M${x + 3},${y + 7}h4l-.8,2.2h-2.4z` }, g);
    el("path", { class: "thatch", d: `M${x + 5},${y + .4}l4.7,3.8h-9.4z` }, g);
  } else {
    el("rect", { class: "wall", x: x + .5, y: y + 1.4, width: 9, height: 8.2 }, g);
    el("path", { class: "roof", d: `M${x + .2},${y + .5}h2v.9h1.9v-.9h1.8v.9h1.9v-.9h2v2.2h-9.6z` }, g);
    if (kind < 0) {
      el("path", { class: "door", d: `M${x + 3.9},${y + 9.6}v-2.6a1.1,1.1 0 0 1 2.2,0v2.6z` }, g);
      for (const dx of [2, 6.6]) el("rect", { class: "window", x: x + dx, y: y + 4, width: 1.4, height: 1.8 }, g);
    }
  }
  if (kind >= 0) {
    el("circle", { class: "plate", cx: x + 5, cy: y + 5.9, r: 3.3 }, g);
    el("text", { class: "number", x: x + 5, y: y + 7.9 }, g).textContent = kind;
  }
}

function buildBoard() {
  const { size, cells } = town;
  const stable = findStable();
  const place = cell => [(cell % size) * UNIT, Math.floor(cell / size) * UNIT];
  svg.replaceChildren();
  svg.classList.remove("won");
  svg.setAttribute("viewBox", `-1 -1 ${size * UNIT + 2} ${size * UNIT + 2}`);
  const defs = el("defs", {}, svg);
  const rays = el("radialGradient", { id: "rays" }, defs);
  el("stop", { offset: "0%", "stop-color": "#fffdf0" }, rays);
  el("stop", { offset: "100%", "stop-color": "#fffdf0", "stop-opacity": 0 }, rays);
  el("rect", { class: "night", x: -1, y: -1, width: size * UNIT + 2, height: size * UNIT + 2, rx: 2 }, svg);
  tiles = cells.map((kind, cell) => {
    const [x, y] = place(cell);
    const g = el("g", { class: `cell ${kind === OPEN ? "street" : "building"}`, "data-cell": cell,
      role: kind === OPEN ? "button" : "img", tabindex: cell === active ? 0 : -1 }, svg);
    if (kind !== OPEN) {
      drawBuilding(g, x, y, kind, cell === stable);
      return g;
    }
    el("rect", { class: "floor", x: x + .2, y: y + .2, width: UNIT - .4, height: UNIT - .4, rx: .6 }, g);
    el("path", { class: "cross", d: `M${x + 3.8},${y + 3.8}l2.4,2.4m0,-2.4l-2.4,2.4` }, g);
    const taper = el("g", { class: "taper" }, g);
    el("rect", { class: "wax", x: x + 3.9, y: y + 4.4, width: 2.2, height: 4, rx: .3 }, taper);
    el("path", { class: "stripe", d: `M${x + 3.9},${y + 6}l2.2,-1v.8l-2.2,1zm0,1.8l2.2,-1v.8l-2.2,1z` }, taper);
    el("ellipse", { class: "dish", cx: x + 5, cy: y + 8.6, rx: 2.5, ry: .7 }, taper);
    const flames = el("g", { class: "flames" }, taper);
    el("path", { class: "flame", d: `M${x + 5},${y + .9}c1.7,1.7 1.5,3.3 0,3.4c-1.5,-.1 -1.7,-1.7 0,-3.4z` }, flames);
    el("path", { class: "flame-core", d: `M${x + 5},${y + 2.3}c.8,.9 .7,1.8 0,1.8c-.7,0 -.8,-.9 0,-1.8z` }, flames);
    return g;
  });
  overlay = el("g", { class: "marks", "aria-hidden": "true" }, svg);
  const [x, y] = place(stable);
  const star = el("g", { class: "star", "aria-hidden": "true", transform: `translate(${x + 5} ${Math.max(y - 5, 5)})` }, svg);
  el("circle", { class: "rays", r: 14 }, star);
  el("path", { class: "points", d: "M0,-7L1.3,-1.6L4.8,-.3L1.3,1L0,9L-1.3,1L-4.8,-.3L-1.3,-1.6Z" }, star);
}

function ring(cell, name) {
  const { size } = town;
  el("rect", { class: name, x: (cell % size) * UNIT + .6, y: Math.floor(cell / size) * UNIT + .6,
    width: UNIT - 1.2, height: UNIT - 1.2 }, overlay);
}

function render() {
  const { size, cells } = town;
  const { light, need } = CandlePuzzle.look(town, marks);
  won = CandlePuzzle.isSolved(town, marks);
  let streets = 0, lit = 0, clash = false, over = false;
  tiles.forEach((g, cell) => {
    const kind = cells[cell];
    const where = `Row ${Math.floor(cell / size) + 1}, column ${cell % size + 1}, `;
    if (kind === OPEN) {
      const candle = marks[cell] === CANDLE, bad = candle && light[cell] > 1;
      streets++;
      if (light[cell]) lit++;
      if (bad) clash = true;
      g.classList.toggle("lit", light[cell] > 0);
      g.classList.toggle("candle", candle);
      g.classList.toggle("clash", bad);
      g.classList.toggle("cross-on", marks[cell] === CROSS && !won);
      g.setAttribute("aria-label", where + (candle ? "candle" : light[cell] ? "lit street" : "dark street") +
        (marks[cell] === CROSS ? ", marked no candle" : "") + (bad ? ", shines on another candle" : ""));
    } else {
      if (kind >= 0 && need[cell] < 0) over = true;
      g.classList.toggle("done", kind >= 0 && need[cell] === 0);
      g.classList.toggle("over", kind >= 0 && need[cell] < 0);
      g.setAttribute("aria-label", where + (kind < 0 ? "building with no number"
        : `building with number ${kind}, ${need[cell] < 0 ? "too many candles" : need[cell] ? `needs ${need[cell]} more` : "complete"}`));
    }
  });
  svg.classList.toggle("won", won);
  overlay.replaceChildren();
  if (hinted && !won) {
    if (hinted.because !== undefined && !hinted.targets.includes(hinted.because)) ring(hinted.because, "because");
    for (const cell of hinted.targets) ring(cell, "target");
  }
  if (focused) for (let n = 0; n < 2; n++) ring(active, "focus");
  progress.textContent = `${lit} / ${streets} streets lit`;
  undoButton.disabled = history.length === 0;
  restartButton.disabled = !marks.some(Boolean);
  hintButton.disabled = won;
  if (won) {
    message("Every street is bright, and the star shines over the stable! ⭐", "win");
    Hunt.win();
  } else if (clash) {
    message("Two candles are shining on each other.", "error");
  } else if (over) {
    message("A building has more candles than its number.", "error");
  } else if (lit === streets) {
    message("Every street is lit, but a number still needs more candles.", "error");
  } else {
    message("Tap to set a candle. Press and hold (or right-click) to mark “no candle.”");
  }
}

// changes: list of [cell, mark]. One entry in the history, however many cells change.
function change(changes) {
  history.push(changes.map(([cell]) => [cell, marks[cell]]));
  for (const [cell, mark] of changes) marks[cell] = mark;
  hinted = null;
  render();
  saveGame();
}

function edit(cell, mark) {
  if (won || town.cells[cell] !== OPEN) return;
  change([[cell, marks[cell] === mark ? 0 : mark]]);
}

function hint() {
  // Asked again: do what the hint said.
  if (hinted) {
    change(hinted.targets.map(cell => [cell, hinted.mark]));
    return;
  }
  const show = (step, text, kind) => {
    hinted = step;
    render();
    message(text, kind);
  };
  const wrong = marks.findIndex((mark, i) => (mark === CANDLE && !solution[i]) || (mark === CROSS && solution[i]));
  if (wrong >= 0) {
    show({ targets: [wrong], mark: 0 }, marks[wrong] === CANDLE
      ? "This candle doesn’t belong here. Press Hint again to take it away."
      : "Look again: a candle could go here. Press Hint again to clear the mark.", "error");
    return;
  }
  const step = CandlePuzzle.nextStep(town, marks);
  if (!step) return;
  const again = " Press Hint again to do it.";
  const onNumber = town.cells[step.because] >= 0;
  const text = {
    number: (step.targets.length > 1
      ? "The pink building’s number needs a candle in every blue place."
      : "The pink building’s number needs a candle in the blue place.") + again,
    dark: step.targets[0] === step.because
      ? "No other candle can light the blue street, so it needs its own." + again
      : "Only a candle in the blue place can light the pink street." + again,
    never: onNumber
      ? "With a candle in the blue place, the pink number couldn’t get enough. Mark it “no candle.”" + again
      : "With a candle in the blue place, the pink street would stay dark forever. Mark it “no candle.”" + again
  }[step.kind];
  show({ ...step, mark: step.kind === "never" ? CROSS : CANDLE }, text);
}

function select(cell, focus = false) {
  tiles[active].setAttribute("tabindex", -1);
  active = cell;
  tiles[cell].setAttribute("tabindex", 0);
  if (focus) tiles[cell].focus();
}

function start(nextLevel, saved = null) {
  level = nextLevel;
  levelSelect.value = level;
  const cells = saved ? saved.cells : CandlePuzzle.makePuzzle(LEVELS[level]).cells;
  town = CandlePuzzle.makeTown(LEVELS[level].size, cells);
  solution = CandlePuzzle.solve(town).candles;
  marks = saved ? saved.marks : cells.map(() => 0);
  history = [];
  hinted = null;
  active = cells.indexOf(OPEN);
  buildBoard();
  render();
  saveGame();
}

for (const [id, { label }] of Object.entries(LEVELS)) levelSelect.append(new Option(label, id));

// Tap = candle. Press and hold (touch or mouse) or right-click = "no candle".
let press = null;          // { tile, x, y, timer } while a finger or mouse button is down
let lastLongPress = 0;
function endPress() {
  if (!press) return;
  clearTimeout(press.timer);
  press.tile.classList.remove("pressing");
  press = null;
}
svg.addEventListener("pointerdown", event => {
  const tile = event.target.closest(".street");
  if (!tile || won || (event.pointerType === "mouse" && event.button !== 0)) return;
  endPress();
  tile.classList.add("pressing");
  press = {
    tile, x: event.clientX, y: event.clientY,
    timer: setTimeout(() => {
      const cell = Number(tile.dataset.cell);
      lastLongPress = Date.now();
      endPress();
      select(cell);
      edit(cell, CROSS);
      navigator.vibrate?.(15);
    }, LONG_PRESS)
  };
});
svg.addEventListener("pointermove", event => {
  if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 12) endPress();
});
for (const type of ["pointerup", "pointercancel", "pointerleave"]) svg.addEventListener(type, endPress);
svg.addEventListener("click", event => {
  const tile = event.target.closest(".street");
  if (!tile || Date.now() - lastLongPress < 600) return;      // the click that ends a long press
  select(Number(tile.dataset.cell));
  edit(active, CANDLE);
});
svg.addEventListener("contextmenu", event => {
  event.preventDefault();                                     // also stops the long-press menu on touch
  const tile = event.target.closest(".street");
  if (!tile || Date.now() - lastLongPress < 900) return;      // the long press already made the mark
  endPress();
  select(Number(tile.dataset.cell));
  edit(active, CROSS);
});
svg.addEventListener("focusin", event => {
  focused = event.target.matches(":focus-visible");
  if (focused) drawFocus();
});
svg.addEventListener("focusout", () => {
  focused = false;
  drawFocus();
});
// Move the focus ring without touching the hint or the message.
function drawFocus() {
  for (const node of overlay.querySelectorAll(".focus")) node.remove();
  if (focused) for (let n = 0; n < 2; n++) ring(active, "focus");
}
svg.addEventListener("keydown", event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const { size } = town;
  const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  if (Object.hasOwn(arrows, event.key)) {
    event.preventDefault();
    const [dy, dx] = arrows[event.key];
    const row = Math.max(0, Math.min(size - 1, Math.floor(active / size) + dy));
    const col = Math.max(0, Math.min(size - 1, active % size + dx));
    select(row * size + col, true);
    focused = true;
    drawFocus();
  } else if (["Enter", " ", "x", "X"].includes(event.key)) {
    event.preventDefault();
    if (!event.repeat) edit(active, event.key.toLowerCase() === "x" ? CROSS : CANDLE);
  }
});

undoButton.addEventListener("click", () => {
  const last = history.pop();
  if (!last) return;
  for (const [cell, mark] of last) marks[cell] = mark;
  hinted = null;
  render();
  saveGame();
});
restartButton.addEventListener("click", () => {
  // Undo brings the marks back, in case this was a slip.
  change(marks.flatMap((mark, cell) => (mark ? [[cell, 0]] : [])));
});
hintButton.addEventListener("click", hint);
// Has the player done anything that a new puzzle would throw away?
function inProgress() {
  return !won && marks.some(Boolean);
}
document.querySelector("#new-board").addEventListener("click", () => {
  if (Hunt.confirmNew(inProgress())) start(level);
});
levelSelect.addEventListener("change", () => {
  if (Hunt.confirmNew(inProgress())) start(levelSelect.value);
  else levelSelect.value = level;
});

Hunt.start(station => {
  let preferred = "easy";
  if (Hunt.embedded) {
    // In a hunt every team plays the same level, set by the hunt file.
    preferred = Hunt.option(station, "level", "easy");
    if (!Object.hasOwn(LEVELS, preferred)) preferred = "easy";
    storageKey += ":hunt";
    levelSelect.disabled = true;
  }
  let saved = loadGame();
  if (Hunt.embedded && saved?.level !== preferred) saved = null;
  start(saved?.level ?? preferred, saved);
});
