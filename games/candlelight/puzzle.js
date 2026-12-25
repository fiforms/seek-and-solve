// Candlelight puzzle logic (the pencil puzzle Light Up): a solver that never guesses, and a generator.
// No DOM here, so tools can load it in Node to test the generator.
//
// A town is a list of size * size cells, row by row:
//   OPEN (-2) a street, PLAIN (-1) a building with no number, 0..4 a building with a number.
// `marks` has one entry per cell: 0 nothing, CANDLE (1), CROSS (2, "no candle here").
(function (root) {
  "use strict";
  const OPEN = -2, PLAIN = -1, CANDLE = 1, CROSS = 2;

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  // For every cell: `sides`, the street cells touching it, and `sees`, the street cells its light reaches.
  function makeTown(size, cells) {
    const sides = [], sees = [];
    cells.forEach((kind, cell) => {
      const row = Math.floor(cell / size), col = cell % size;
      const side = [], seen = [];
      for (const [dy, dx] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        let y = row + dy, x = col + dx, first = true;
        while (y >= 0 && y < size && x >= 0 && x < size && cells[y * size + x] === OPEN) {
          if (first) side.push(y * size + x);
          first = false;
          if (kind !== OPEN) break;
          seen.push(y * size + x);
          y += dy;
          x += dx;
        }
      }
      sides.push(side);
      sees.push(seen);
    });
    return { size, cells, sides, sees };
  }

  // What the marks show: how many candles light each cell, how many more each number
  // needs, and which cells could still hold a candle.
  function look(town, marks) {
    const { cells, sides, sees } = town;
    const light = new Uint8Array(cells.length);
    const need = new Int8Array(cells.length);
    const free = cells.map((kind, cell) => kind === OPEN && marks[cell] === 0);
    marks.forEach((mark, cell) => {
      if (mark !== CANDLE) return;
      light[cell]++;
      for (const other of sees[cell]) light[other]++;
    });
    cells.forEach((kind, cell) => {
      if (kind === OPEN) {
        if (light[cell]) free[cell] = false;
      } else if (kind >= 0) {
        need[cell] = kind - sides[cell].filter(c => marks[c] === CANDLE).length;
        if (need[cell] <= 0) for (const c of sides[cell]) free[c] = false;
      }
    });
    return { light, need, free };
  }

  // The first number or dark street that can no longer work out, or -1.
  function findProblem(town, view) {
    return town.cells.findIndex((kind, cell) => {
      if (kind === OPEN) {
        return !view.light[cell] && !view.free[cell] && !town.sees[cell].some(c => view.free[c]);
      }
      return kind >= 0 && (view.need[cell] < 0 || view.need[cell] > town.sides[cell].filter(c => view.free[c]).length);
    });
  }

  // The next thing that can be proved from the marks, easiest kind first:
  //   number: a number needs every open side it has left         -> candles at `targets`
  //   dark:   only one place can still light the street `because` -> candle at `targets`
  //   never:  a candle at `targets` would spoil `because`        -> cross at `targets`
  function nextStep(town, marks) {
    const view = look(town, marks);
    const { cells, sides, sees } = town;
    for (let cell = 0; cell < cells.length; cell++) {
      if (cells[cell] < 0 || view.need[cell] <= 0) continue;
      const open = sides[cell].filter(c => view.free[c]);
      if (open.length === view.need[cell]) return { kind: "number", targets: open, because: cell };
    }
    for (let cell = 0; cell < cells.length; cell++) {
      if (cells[cell] !== OPEN || view.light[cell]) continue;
      const sources = [cell, ...sees[cell]].filter(c => view.free[c]);
      if (sources.length === 1) return { kind: "dark", targets: sources, because: cell };
    }
    const trial = marks.slice();
    for (let cell = 0; cell < cells.length; cell++) {
      if (!view.free[cell]) continue;
      trial[cell] = CANDLE;
      const because = findProblem(town, look(town, trial));
      trial[cell] = 0;
      if (because >= 0) return { kind: "never", targets: [cell], because };
    }
    return null;
  }

  function isSolved(town, marks) {
    const { light, need } = look(town, marks);
    return town.cells.every((kind, cell) => kind === OPEN
      ? light[cell] > 0 && (marks[cell] !== CANDLE || light[cell] === 1)
      : kind < 0 || need[cell] === 0);
  }

  // Solve by proof alone. A solved result is therefore also the only answer.
  // `thinking` counts the "never" steps, a measure of how hard the puzzle is.
  function solve(town) {
    const marks = Array(town.cells.length).fill(0);
    let thinking = 0;
    for (let step; (step = nextStep(town, marks));) {
      if (step.kind === "never") thinking++;
      for (const cell of step.targets) marks[cell] = step.kind === "never" ? CROSS : CANDLE;
    }
    return { solved: isSolved(town, marks), thinking, candles: marks.map(m => (m === CANDLE ? 1 : 0)) };
  }

  // Buildings in half-turn symmetry, with all streets joined up.
  function placeBuildings(size, share) {
    const count = size * size;
    for (;;) {
      const cells = Array(count).fill(OPEN);
      let placed = 0;
      for (const cell of shuffle(cells.map((_, i) => i))) {
        if (placed >= count * share) break;
        if (cells[cell] !== OPEN) continue;
        cells[cell] = cells[count - 1 - cell] = PLAIN;
        placed += 2;
      }
      const { sides } = makeTown(size, cells);
      const first = cells.indexOf(OPEN);
      const reached = new Set([first]);
      for (const cell of reached) for (const next of sides[cell]) reached.add(next);
      if (reached.size === cells.filter(c => c === OPEN).length) return cells;
    }
  }

  // level: { size, share: part of the town that is buildings, spare: numbers left in beyond the
  // fewest possible, min / max: how many "never" steps, tries: puzzles to pick the hardest from }
  function makePuzzle(level) {
    const { size, share, spare = 0, min = 0, max = Infinity, tries = 1 } = level;
    let best = null, good = 0;
    for (let attempt = 0; attempt < 400 && good < tries; attempt++) {
      const cells = placeBuildings(size, share);
      // Light the town at random, then let the buildings count their candles.
      const plan = makeTown(size, cells);
      const lit = new Set();
      const candles = new Set();
      for (const cell of shuffle(cells.map((_, i) => i))) {
        if (cells[cell] !== OPEN || lit.has(cell)) continue;
        candles.add(cell);
        lit.add(cell);
        for (const other of plan.sees[cell]) lit.add(other);
      }
      cells.forEach((kind, cell) => {
        if (kind !== OPEN && plan.sides[cell].length) cells[cell] = plan.sides[cell].filter(c => candles.has(c)).length;
      });
      const town = { ...plan, cells };
      if (!solve(town).solved) continue;
      // Take away numbers for as long as the puzzle can still be proved.
      const removed = [];
      for (const cell of shuffle(cells.flatMap((kind, i) => (kind >= 0 ? [i] : [])))) {
        const number = cells[cell];
        cells[cell] = PLAIN;
        const result = solve(town);
        if (result.solved && result.thinking <= max) removed.push([cell, number]);
        else cells[cell] = number;
      }
      for (const [cell, number] of removed.slice(1).slice(0, spare)) cells[cell] = number;
      const { solved, thinking } = solve(town);
      if (!solved || thinking > max) continue;
      if (thinking >= min) good++;
      if (!best || thinking > best.thinking) best = { size, cells, thinking };
    }
    return best;
  }

  const api = { OPEN, PLAIN, CANDLE, CROSS, makeTown, look, nextStep, isSolved, solve, makePuzzle };
  if (typeof module !== "undefined") module.exports = api;
  else root.CandlePuzzle = api;
})(this);
