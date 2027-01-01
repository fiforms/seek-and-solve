"use strict";
// Store It Up: the rules and the solver, with no page code. Used by game.js and by
// tools/make_store_levels.js (Node).
//
// A level map is a list of equal-length strings. Everything outside the map is wall, so maps
// do not draw their outer walls.
//   #  wall     -  floor     .  storage spot     $  food     *  food on a storage spot
//   @  player   +  player on a storage spot
// shape "square": 4 directions. shape "hex": pointy-top hexagons, odd rows shifted half a cell
// to the right, 6 directions. (Triangles can't work: the far side of a triangle from any edge is
// a corner, so there is no "straight ahead" to push toward.)
(function (root) {
  // Directions go clockwise, so the opposite of d is always d + half.
  const SHAPES = {
    square: {
      names: ["up", "right", "down", "left"],
      step: (r, c, d) => [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]][d],
      center: (r, c) => [c, r],
      pitch: 1
    },
    hex: {
      names: ["up and right", "right", "down and right", "down and left", "left", "up and left"],
      step: (r, c, d) => {
        const odd = r & 1;
        return [[r - 1, c + odd], [r, c + 1], [r + 1, c + odd], [r + 1, c + odd - 1], [r, c - 1], [r - 1, c + odd - 1]][d];
      },
      center: (r, c) => [c + (r & 1) / 2, r * Math.sqrt(3) / 2],
      pitch: Math.sqrt(3) / 2
    }
  };

  function makeBoard(shape, map) {
    const { names, step } = SHAPES[shape];
    const h = map.length, w = map[0].length;
    const floor = [], goal = [], boxes = [];
    let player = -1;
    [...map.join("")].forEach((ch, i) => {
      floor[i] = ch !== "#";
      goal[i] = ".*+".includes(ch);
      if ("$*".includes(ch)) boxes.push(i);
      if ("@+".includes(ch)) player = i;
    });
    // next[d][cell]: the cell one step in direction d, or -1 for a wall.
    const next = names.map((_, d) => floor.map((open, i) => {
      const [r, c] = step(Math.floor(i / w), i % w, d);
      return open && r >= 0 && r < h && c >= 0 && c < w && floor[r * w + c] ? r * w + c : -1;
    }));
    const board = { shape, w, h, names, floor, goal, boxes, player, next, half: names.length / 2 };
    board.live = liveCells(board);
    return board;
  }

  // Cells from which food could still be pushed to some storage spot (ignoring other food).
  function liveCells(board) {
    const { next, goal } = board;
    const live = goal.slice();
    const queue = live.flatMap((g, i) => g ? [i] : []);
    for (const cell of queue) {
      for (const way of next) {
        const from = way[cell];
        if (from >= 0 && way[from] >= 0 && !live[from]) { live[from] = true; queue.push(from); }
      }
    }
    return live;
  }

  // Every cell the player can walk to, as an array: previous cell, or -1 if out of reach.
  function reach(board, occupied, player) {
    const back = new Int16Array(board.floor.length).fill(-1);
    back[player] = player;
    const queue = [player];
    for (const cell of queue) {
      for (const way of board.next) {
        const to = way[cell];
        if (to >= 0 && back[to] < 0 && !occupied[to]) { back[to] = cell; queue.push(to); }
      }
    }
    return back;
  }

  function walk(board, boxes, player, target) {
    const occupied = occupy(board, boxes);
    const back = reach(board, occupied, player);
    if (occupied[target] || back[target] < 0) return null;
    const path = [];
    for (let cell = target; cell !== player; cell = back[cell]) path.unshift(cell);
    return path;
  }

  function occupy(board, boxes) {
    const occupied = new Uint8Array(board.floor.length);
    for (const b of boxes) occupied[b] = 1;
    return occupied;
  }

  // One number for a position: the food cells in order, then the first cell of the player's area.
  function keyOf(board, boxes, back) {
    const n = board.floor.length;
    return boxes.reduce((key, b) => key * n + b, back.findIndex(x => x >= 0));
  }

  const isSolved = (board, boxes) => boxes.every(b => board.goal[b]);

  // Breadth-first search for the fewest pushes. Returns a list of {box, dir},
  // or null if the position can no longer be won.
  function solve(board, startBoxes, startPlayer) {
    const first = { boxes: startBoxes.slice().sort((a, b) => a - b), player: startPlayer, prev: null };
    const queue = [first];
    const seen = new Set([keyOf(board, first.boxes, reach(board, occupy(board, first.boxes), startPlayer))]);
    for (const state of queue) {
      if (isSolved(board, state.boxes)) {
        const pushes = [];
        for (let s = state; s.prev; s = s.prev) pushes.unshift({ box: s.box, dir: s.dir });
        pushes.explored = queue.length;
        return pushes;
      }
      const occupied = occupy(board, state.boxes);
      const back = reach(board, occupied, state.player);
      for (const box of state.boxes) {
        for (let dir = 0; dir < board.next.length; dir++) {
          const to = board.next[dir][box];
          const stand = board.next[(dir + board.half) % board.next.length][box];
          if (to < 0 || stand < 0 || occupied[to] || back[stand] < 0 || !board.live[to]) continue;
          const boxes = state.boxes.map(b => b === box ? to : b).sort((a, b) => a - b);
          const key = keyOf(board, boxes, reach(board, occupy(board, boxes), box));
          if (seen.has(key)) continue;
          seen.add(key);
          queue.push({ boxes, player: box, prev: state, box, dir });
        }
      }
    }
    return null;
  }

  root.StorePuzzle = { SHAPES, makeBoard, reach, walk, occupy, keyOf, isSolved, solve };
})(globalThis);
