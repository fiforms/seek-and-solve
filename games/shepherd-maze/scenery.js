"use strict";

// Draws the harder mazes as a landscape: hedges at sunset (intermediate), boulders by moonlight (advanced)
// and a dark rocky valley (expert). Beginner keeps its plain lines, drawn by style.css.
// The picture is painted once per maze on one canvas, so it costs nothing while playing, even on a Chromebook.
// The lantern light and mist over it are in style.css.
//
//   Scenery.paint(canvas, maze, size, theme)   // maze[i] is the set of open directions from place i
const Scenery = (() => {
  const PIXELS = 1200;
  const MARGIN = 0.035; // room for the outer wall, as a part of the board's width; same as --margin in style.css
  const TAU = Math.PI * 2;

  const THEMES = {
    dusk: {
      ground: ["#8f7c3f", "#55602f"], path: "#d2a660", speck: ["#6d6a30", "#b99a4e", "#434f25"],
      shadow: "#1d210f99", wall: hedge
    },
    night: {
      ground: ["#2f4450", "#1b2b38"], path: "#6c8189", speck: ["#3c5560", "#16242f", "#50696f"],
      shadow: "#050a12b0", wall: boulders
    },
    valley: {
      ground: ["#2b2530", "#17131c"], path: "#6b5a5a", speck: ["#3b313d", "#0f0c13", "#4c3e42"],
      shadow: "#000000c0", wall: crags
    }
  };

  const random = (low, high) => low + Math.random() * (high - low);
  const pick = items => items[Math.floor(Math.random() * items.length)];

  function oval(g, x, y, rx, ry, color) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fill();
  }

  function polygon(g, points, color) {
    g.fillStyle = color;
    g.beginPath();
    for (const [x, y] of points) {
      g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
  }

  // A leafy bush: dark leaves at the bottom, sunlit ones at the top.
  function hedge(g, x, y, r) {
    const greens = ["#1c3019", "#27421f", "#355526", "#4a692b", "#71812f", "#b08f3c"];
    oval(g, x, y, r, r * 0.9, greens[0]);
    for (let i = 0; i < 46; i++) {
      const height = i / 46; // 0 at the foot of the bush, 1 at the top
      const angle = random(0, TAU);
      const reach = Math.sqrt(Math.random()) * r * (1 - height * 0.35);
      const leaf = r * random(0.13, 0.22);
      const shade = Math.min(greens.length - 1, Math.floor(height * 5 + random(0, 1)));
      g.save();
      g.translate(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach * 0.8 - height * r * 0.35);
      g.rotate(random(0, TAU));
      oval(g, 0, 0, leaf, leaf * 0.55, greens[shade]);
      g.restore();
    }
    if (Math.random() < 0.14) {
      oval(g, x + random(-0.4, 0.4) * r, y - random(0.1, 0.6) * r, r * 0.13, r * 0.13, pick(["#f6d9c0", "#e9a07a"]));
    }
  }

  // A rounded boulder with a moonlit top.
  function boulders(g, x, y, r) {
    const count = 9;
    const turn = random(0, TAU);
    const edge = Array.from({ length: count }, (_, i) => {
      const angle = turn + (i / count) * TAU;
      const reach = r * random(0.88, 1.12);
      return [Math.cos(angle) * reach, Math.sin(angle) * reach * 0.86];
    });
    const at = (scale, dx, dy) => edge.map(([px, py]) => [x + px * scale + dx * r, y + py * scale + dy * r]);
    const tint = pick([["#8fa3ae", "#2a3843"], ["#7f949d", "#22303a"], ["#9aa6a8", "#303a41"]]);
    const stone = g.createLinearGradient(x - r * 0.5, y - r, x + r * 0.5, y + r);
    stone.addColorStop(0, tint[0]);
    stone.addColorStop(0.9, tint[1]);
    polygon(g, at(1.06, 0, 0.03), "#0b141c");
    polygon(g, at(1, 0, 0), stone);
    polygon(g, at(0.62, -0.13, -0.2), "#c9dbe02e");
    polygon(g, at(0.34, -0.2, -0.34), "#e6f3f433");
    g.strokeStyle = "#0e1820aa"; // a crack
    g.lineWidth = r * 0.06;
    g.beginPath();
    g.moveTo(x + r * random(-0.2, 0.3), y - r * 0.25);
    g.lineTo(x + r * random(0, 0.3), y + r * 0.15);
    g.lineTo(x + r * random(-0.1, 0.5), y + r * 0.55);
    g.stroke();
    if (Math.random() < 0.3) { // moss
      for (let i = 0; i < 9; i++) {
        oval(g, x + random(-0.6, 0.1) * r, y + random(-0.1, 0.55) * r, r * 0.14, r * 0.1, "#4d6b4c99");
      }
    }
  }

  // A sharp rock, lit on one side, sometimes with a thorn branch.
  function crags(g, x, y, r) {
    for (const [dx, scale] of [[random(-0.6, -0.35), 0.75], [random(0.35, 0.6), 0.7], [0, 1]]) {
      const cx = x + dx * r;
      const foot = y + r * (scale === 1 ? 0.85 : 0.6);
      const half = r * 0.72 * scale;
      const peak = [cx + random(-0.25, 0.25) * r, foot - r * random(1.75, 2.15) * scale];
      const left = [cx - half, foot - r * 0.12];
      const right = [cx + half, foot - r * 0.12];
      const ridge = [cx + random(-0.1, 0.2) * r, foot + r * 0.08];
      const shoulder = [(left[0] + peak[0]) / 2 - r * 0.1, (left[1] + peak[1]) / 2];
      const notch = [(right[0] + peak[0]) / 2 + r * 0.12, (right[1] + peak[1]) / 2 + r * 0.1];
      const lit = g.createLinearGradient(0, peak[1], 0, foot);
      lit.addColorStop(0, pick(["#a8949a", "#95868f", "#b09a94"]));
      lit.addColorStop(1, "#3a303b");
      polygon(g, [left, shoulder, peak, ridge], lit);
      polygon(g, [peak, notch, right, ridge], "#1a151f");
      g.strokeStyle = "#d8c3bb66";
      g.lineWidth = r * 0.05;
      g.beginPath();
      g.moveTo(...shoulder);
      g.lineTo(...peak);
      g.stroke();
    }
    if (Math.random() < 0.3) {
      thorns(g, x, y + r * 0.5, r);
    }
  }

  function thorns(g, x, y, r) {
    g.strokeStyle = "#7a5142";
    g.lineWidth = r * 0.09;
    g.lineCap = "round";
    const lean = random(-0.3, 0.3);
    g.beginPath();
    g.moveTo(x - r, y);
    g.quadraticCurveTo(x + lean * r, y - r * 1.1, x + r, y + r * 0.1);
    g.stroke();
    g.lineWidth = r * 0.06;
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      const px = (1 - t) ** 2 * (x - r) + 2 * t * (1 - t) * (x + lean * r) + t * t * (x + r);
      const py = (1 - t) ** 2 * y + 2 * t * (1 - t) * (y - r * 1.1) + t * t * (y + r * 0.1);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + random(-0.12, 0.12) * r, py + (i % 2 ? -0.25 : 0.22) * r);
      g.stroke();
    }
  }

  function paintGround(g, maze, size, theme, cell, margin) {
    const ground = g.createLinearGradient(0, 0, PIXELS * 0.4, PIXELS);
    ground.addColorStop(0, theme.ground[0]);
    ground.addColorStop(1, theme.ground[1]);
    g.fillStyle = ground;
    g.fillRect(0, 0, PIXELS, PIXELS);
    for (let i = 0; i < 1500; i++) {
      g.globalAlpha = random(0.15, 0.5);
      oval(g, random(0, PIXELS), random(0, PIXELS), random(2, 9), random(1, 5), pick(theme.speck));
    }

    // A worn trail along every open passage, soft at the edges.
    const center = i => [margin + (i % size + 0.5) * cell, margin + (Math.floor(i / size) + 0.5) * cell];
    g.strokeStyle = theme.path;
    g.lineCap = g.lineJoin = "round";
    for (let width = 0.7; width > 0.2; width -= 0.03) {
      g.globalAlpha = 0.065;
      g.lineWidth = cell * width;
      g.beginPath();
      maze.forEach((open, i) => {
        const [x, y] = center(i);
        g.moveTo(x, y);
        g.lineTo(x, y);
        if (open.has("right")) {
          g.moveTo(x, y);
          g.lineTo(x + cell, y);
        }
        if (open.has("down")) {
          g.moveTo(x, y);
          g.lineTo(x, y + cell);
        }
      });
      g.stroke();
    }

    // Pebbles, too small to look like something in the way.
    for (let i = 0; i < size * size * 5; i++) {
      const x = random(margin, PIXELS - margin);
      const y = random(margin, PIXELS - margin);
      const r = cell * random(0.012, 0.03);
      g.globalAlpha = 0.5;
      oval(g, x + r * 0.4, y + r * 0.6, r * 1.2, r, theme.shadow);
      oval(g, x, y, r * 1.2, r, pick(theme.speck));
    }
    g.globalAlpha = 1;
  }

  // Where the stones or bushes stand: along every closed side, a few to each side.
  function wallPieces(maze, size, cell, margin) {
    const perSide = 4;
    const spots = new Map(); // keyed by place, so corners shared by several walls get one piece
    const addSide = (column, row, across) => {
      for (let step = 0; step <= perSide; step++) {
        const gx = column * perSide + (across ? step : 0);
        const gy = row * perSide + (across ? 0 : step);
        spots.set(`${gx},${gy}`, [gx, gy]);
      }
    };
    maze.forEach((open, i) => {
      const column = i % size;
      const row = Math.floor(i / size);
      if (!open.has("up")) addSide(column, row, true);
      if (!open.has("left")) addSide(column, row, false);
      if (!open.has("right")) addSide(column + 1, row, false);
      if (!open.has("down")) addSide(column, row + 1, true);
    });
    return [...spots.values()].map(([gx, gy]) => ({
      x: margin + (gx / perSide) * cell + random(-0.02, 0.02) * cell,
      y: margin + (gy / perSide) * cell + random(-0.02, 0.02) * cell,
      r: cell * (Math.random() < 0.3 ? random(0.17, 0.205) : random(0.115, 0.155))
    })).sort((a, b) => a.y - b.y); // nearer pieces overlap the ones behind
  }

  function paint(canvas, maze, size, name) {
    const theme = THEMES[name];
    canvas.width = canvas.height = PIXELS;
    const g = canvas.getContext("2d");
    const margin = PIXELS * MARGIN;
    const cell = (PIXELS - 2 * margin) / size;
    paintGround(g, maze, size, theme, cell, margin);
    const pieces = wallPieces(maze, size, cell, margin);
    for (const { x, y, r } of pieces) {
      oval(g, x + r * 0.35, y + r * 0.55, r * 1.25, r * 0.95, theme.shadow);
    }
    for (const { x, y, r } of pieces) {
      theme.wall(g, x, y, r);
    }
  }

  return { paint };
})();
