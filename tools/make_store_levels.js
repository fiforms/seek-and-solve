#!/usr/bin/env node
"use strict";
// Makes and checks levels for games/store-it-up.
//
//   node tools/make_store_levels.js check                 solve every level in levels.js
//   node tools/make_store_levels.js make square 7 5 3 24  print good random maps:
//                                   shape, width, height, food, pushes wanted [, seed]
//
// "make" works backward: it fills the storage spots, then pulls the food out every possible way,
// so every map it prints can be solved. Paste the ones you like into levels.js.
const path = require("path");
const dir = path.join(__dirname, "../games/store-it-up");
require(path.join(dir, "puzzle.js"));
const P = globalThis.StorePuzzle;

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

function make(shape, w, h, food, wanted, seed = 1) {
  const random = () => { // mulberry32
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = list => list[Math.floor(random() * list.length)];
  const found = [];
  const end = Date.now() + 30000;
  while (Date.now() < end) {
    const wall = 0.18 + random() * 0.2;
    const cells = Array.from({ length: w * h }, () => random() < wall ? "#" : "-");
    const rows = list => Array.from({ length: h }, (_, r) => list.slice(r * w, r * w + w).join(""));
    let board = P.makeBoard(shape, rows(cells));
    const open = board.floor.flatMap((f, i) => f ? [i] : []);
    const back = P.reach(board, [], open[0]);
    if (open.some(i => back[i] < 0)) continue; // must be one room
    // Storage spots, mostly side by side like a shelf.
    const goals = [pick(open)];
    while (goals.length < food) {
      const near = goals.flatMap(g => board.next.map(way => way[g])).filter(i => i >= 0 && !goals.includes(i));
      const spot = near.length && random() < 0.75 ? pick(near) : pick(open);
      if (!goals.includes(spot)) goals.push(spot);
    }
    goals.sort((a, b) => a - b);
    // Pull backward from the finished position.
    const queue = [], seen = new Set();
    const add = (boxes, player, depth) => {
      const key = P.keyOf(board, boxes, P.reach(board, P.occupy(board, boxes), player));
      if (!seen.has(key)) { seen.add(key); queue.push({ boxes, player, depth }); }
    };
    for (const i of open) if (!goals.includes(i)) add(goals, i, 0);
    for (const s of queue) {
      if (s.depth >= wanted || queue.length > 200000) break;
      const occupied = P.occupy(board, s.boxes), area = P.reach(board, occupied, s.player);
      for (const box of s.boxes) for (const way of board.next) {
        const p = way[box], q = p < 0 ? -1 : way[p];
        if (q < 0 || occupied[p] || occupied[q] || area[p] < 0) continue;
        add(s.boxes.map(b => b === box ? p : b).sort((a, b) => a - b), q, s.depth + 1);
      }
    }
    const starts = queue.filter(s => s.depth === wanted && !s.boxes.some(b => goals.includes(b)));
    if (!starts.length) continue;
    for (let i = 0; i < 3; i++) {
      const s = pick(starts);
      const list = cells.slice();
      for (const g of goals) list[g] = ".";
      for (const b of s.boxes) list[b] = "$";
      list[s.player] = list[s.player] === "." ? "+" : "@";
      const map = rows(list);
      const m = measure(P.makeBoard(shape, map));
      if (m && m.used >= 0.8) found.push({ map, m, score: m.changes + m.used * 4 + Math.log2(m.explored) });
    }
  }
  found.sort((a, b) => b.score - a.score);
  for (const { map, m } of found.slice(0, 4)) console.log(JSON.stringify(map), JSON.stringify(m), "\n" + map.join("\n"));
}

const [command, shape, ...numbers] = process.argv.slice(2);
if (command === "make") make(shape, ...numbers.map(Number));
else check();
