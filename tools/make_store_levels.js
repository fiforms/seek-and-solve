#!/usr/bin/env node
"use strict";
// Makes and checks levels for games/store-it-up.
//
//   node tools/make_store_levels.js check                 solve every level in levels.js
//   node tools/make_store_levels.js make square 7 5 3 24  print good random maps:
//                                   shape, width, height, food, pushes wanted [, seed]
//   node tools/make_store_levels.js tricky square 6 5 3   print small maps full of traps:
//                                   shape, width, height, food [, seed]
//
// "make" and "tricky" work backward: they fill the storage spots, then pull the food out every possible way,
// so every map they print can be solved. Paste the ones you like into levels.js.
const path = require("path");
const dir = path.join(__dirname, "../games/store-it-up");
require(path.join(dir, "puzzle.js"));
const P = globalThis.StorePuzzle;
const SEARCH_MS = 25000;

function measure(board) {
  const pushes = P.solve(board, board.boxes, board.player);
  if (!pushes) return null;
  // Changes: how often the best solution switches to other food or turns. Used: floor it touches.
  let boxes = board.boxes.slice(), player = board.player, changes = 0, steps = 0, last = null;
  const used = new Set([player, ...boxes]);
  for (const { box, dir: d } of pushes) {
    const stand = board.next[(d + board.half) % board.next.length][box];
    const route = P.walk(board, boxes, player, stand);
    steps += route.length + 1;
    const to = board.next[d][box];
    for (const cell of [...route, to]) used.add(cell);
    if (!last || last.to !== box || last.d !== d) changes++;
    last = { to, d };
    boxes = boxes.map(b => b === box ? to : b);
    player = box;
  }
  const floor = board.floor.filter(Boolean).length;
  return { pushes: pushes.length, changes, steps, explored: pushes.explored, used: used.size / floor, floor };
}

function check() {
  global.window = globalThis;
  require(path.join(dir, "levels.js"));
  let bad = 0;
  for (const chapter of STORE_CHAPTERS) {
    chapter.levels.forEach((level, i) => {
      const board = P.makeBoard(chapter.shape, level.map);
      const goals = board.goal.filter(Boolean).length;
      const ok = level.map.every(row => row.length === board.w && /^[#\-.$*@+]+$/.test(row)) &&
        board.player >= 0 && goals === board.boxes.length && !P.isSolved(board, board.boxes);
      const started = Date.now();
      const m = ok && measure(board);
      if (!m) bad++;
      console.log(`${chapter.id}-${i + 1}`, m ? `food ${goals}, pushes ${m.pushes}, changes ${m.changes}, steps ${m.steps}, ` +
        `searched ${m.explored}, ${Date.now() - started} ms` : "BROKEN");
    });
  }
  process.exitCode = bad ? 1 : 0;
}

const rowsOf = (list, w) => Array.from({ length: list.length / w }, (_, r) => list.slice(r * w, r * w + w).join(""));

function makeRandom(seed) { // mulberry32
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A random one-room floor with storage spots, mostly side by side like a shelf; null if it isn't one room.
function makeRoom(random, shape, w, h, food, leastWall) {
  const pick = list => list[Math.floor(random() * list.length)];
  const wall = leastWall + random() * 0.2;
  const cells = Array.from({ length: w * h }, () => random() < wall ? "#" : "-");
  const board = P.makeBoard(shape, rowsOf(cells, w));
  const open = board.floor.flatMap((f, i) => f ? [i] : []);
  if (open.length < food * 3) return null;
  const back = P.reach(board, [], open[0]);
  if (open.some(i => back[i] < 0)) return null;
  const goals = [pick(open)];
  while (goals.length < food) {
    const near = goals.flatMap(g => board.next.map(way => way[g])).filter(i => i >= 0 && !goals.includes(i));
    const spot = near.length && random() < 0.75 ? pick(near) : pick(open);
    if (!goals.includes(spot)) goals.push(spot);
  }
  goals.sort((a, b) => a - b);
  return { cells, board, open, goals };
}

// Every position that can still be won, nearest to the end first, up to `deepest` pushes away.
function pullBack({ board, open, goals }, deepest, most) {
  const queue = [], seen = new Set();
  const add = (boxes, player, depth) => {
    const key = P.keyOf(board, boxes, P.reach(board, P.occupy(board, boxes), player));
    if (!seen.has(key)) { seen.add(key); queue.push({ boxes, player, depth }); }
  };
  for (const i of open) if (!goals.includes(i)) add(goals, i, 0);
  for (const s of queue) {
    if (s.depth >= deepest || queue.length > most) break;
    const occupied = P.occupy(board, s.boxes), area = P.reach(board, occupied, s.player);
    for (const box of s.boxes) for (const way of board.next) {
      const p = way[box], q = p < 0 ? -1 : way[p];
      if (q < 0 || occupied[p] || occupied[q] || area[p] < 0) continue;
      add(s.boxes.map(b => b === box ? p : b).sort((a, b) => a - b), q, s.depth + 1);
    }
  }
  return { queue, seen };
}

function drawMap({ cells, board, goals }, { boxes, player }) {
  const list = cells.slice();
  for (const g of goals) list[g] = ".";
  for (const b of boxes) list[b] = list[b] === "." ? "*" : "$";
  list[player] = list[player] === "." ? "+" : "@";
  return rowsOf(list, board.w);
}

function make(shape, w, h, food, wanted, seed = 1) {
  const random = makeRandom(seed);
  const found = [];
  const end = Date.now() + SEARCH_MS;
  while (Date.now() < end) {
    const room = makeRoom(random, shape, w, h, food, 0.18);
    if (!room) continue;
    const starts = pullBack(room, wanted, 200000).queue
      .filter(s => s.depth === wanted && !s.boxes.some(b => room.goals.includes(b)));
    for (let i = 0; i < 3 && starts.length; i++) {
      const map = drawMap(room, starts[Math.floor(random() * starts.length)]);
      const m = measure(P.makeBoard(shape, map));
      if (m && m.used >= 0.8) found.push({ map, m, score: m.changes + m.used * 4 + Math.log2(m.explored) });
    }
  }
  printBest(found);
}

// How sneaky is the best solution?
//   off    pushes that take food off a storage spot       away   pushes that take food farther from one
//   turns  how often it switches to other food            traps  share of the pushes on offer that lose
//          the game without an obvious dead end
function sneaky(board, winnable) {
  const { next, goal, live, half } = board;
  const pushes = P.solve(board, board.boxes, board.player);
  // Fewest pushes from each cell to a storage spot, if the player could stand anywhere.
  const far = goal.map(g => g ? 0 : Infinity);
  const queue = goal.flatMap((g, i) => g ? [i] : []);
  for (const c of queue) for (const way of next) {
    const from = way[c];
    if (from >= 0 && way[from] >= 0 && far[from] === Infinity) { far[from] = far[c] + 1; queue.push(from); }
  }
  let boxes = board.boxes.slice(), player = board.player, off = 0, away = 0, turns = 0, offers = 0, traps = 0, last = -1;
  for (const { box, dir: d } of pushes) {
    const occupied = P.occupy(board, boxes), area = P.reach(board, occupied, player);
    for (const b of boxes) next.forEach((way, e) => {
      const to = way[b], stand = next[(e + half) % next.length][b];
      if (to < 0 || stand < 0 || occupied[to] || area[stand] < 0 || !live[to]) return;
      offers++;
      const after = boxes.map(x => x === b ? to : x).sort((x, y) => x - y);
      if (!winnable.has(P.keyOf(board, after, P.reach(board, P.occupy(board, after), b)))) traps++;
    });
    const to = next[d][box];
    if (goal[box] && !goal[to]) off++;
    if (far[to] > far[box]) away++;
    if (last !== box) turns++;
    last = to;
    boxes = boxes.map(b => b === box ? to : b);
    player = box;
  }
  return { off, away, turns, traps: traps / offers };
}

function tricky(shape, w, h, food, seed = 1) {
  const random = makeRandom(seed);
  const found = [];
  const end = Date.now() + SEARCH_MS;
  while (Date.now() < end) {
    const room = makeRoom(random, shape, w, h, food, 0.22);
    if (!room) continue;
    const most = 60000;
    const { queue, seen } = pullBack(room, Infinity, most);
    if (queue.length > most) continue; // not every winnable position is known, so traps can't be counted
    // Look at the far end only, but keep it humanly short.
    const deepest = Math.min(queue[queue.length - 1].depth, 40);
    const starts = queue.filter(s => s.depth >= deepest - 3 && s.depth <= deepest && s.boxes.filter(b => room.goals.includes(b)).length < 2);
    if (deepest < 12) continue;
    let best = null;
    for (let i = 0; i < 4 && starts.length; i++) {
      const map = drawMap(room, starts[Math.floor(random() * starts.length)]);
      const board = P.makeBoard(shape, map);
      const m = { ...measure(board), ...sneaky(board, seen) };
      const score = 3 * Math.min(m.off, 4) + Math.min(m.away, 10) + 1.5 * m.turns + 25 * m.traps - 0.3 * m.floor;
      if (m.used >= 0.85 && (!best || score > best.score)) best = { map, m, score };
    }
    if (best) found.push(best);
  }
  printBest(found);
}

function printBest(found) {
  found.sort((a, b) => b.score - a.score);
  for (const { map, m } of found.slice(0, 4)) console.log(JSON.stringify(map), JSON.stringify(m), "\n" + map.join("\n"));
}

const [command, shape, ...numbers] = process.argv.slice(2);
if (command === "make") make(shape, ...numbers.map(Number));
else if (command === "tricky") tricky(shape, ...numbers.map(Number));
else check();
