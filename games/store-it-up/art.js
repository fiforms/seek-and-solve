"use strict";
// All the drawings for Store It Up, as SVG text.
//   HEROES, FOODS, TILES   drawn in a 100 x 100 square around (0, 0), one board cell
//   GUESTS                 face right, feet at y = 0, about 100 tall. head = [x, y, zoom] for the window portrait
//   SCENES                 backdrop: 1600 x 1000, cropped to fill the screen; house: 1000 x 1000 around the board
window.StoreArt = (() => {
  const line = "#4a3222";

  // ---------- People ----------
  // Parts that turn with the walking direction: .face (slides left or right) and .back (seen from behind).
  const HEROES = {
    noah: `
      <ellipse cx="0" cy="43" rx="27" ry="6" fill="#0003"/>
      <g class="arms"><path d="M-19,10 L-31,24 M19,10 L31,24" stroke="#8a5a34" stroke-width="13" stroke-linecap="round"/>
        <circle cx="-33" cy="27" r="6.5" fill="#e0aa7c"/><circle cx="33" cy="27" r="6.5" fill="#e0aa7c"/></g>
      <path d="M-10,38 v6 M10,38 v6" stroke="#6b4528" stroke-width="9" stroke-linecap="round"/>
      <path d="M-17,2 Q0,-6 17,2 L26,38 Q0,46 -26,38 Z" fill="#a8703f" stroke="${line}" stroke-width="2.5"/>
      <path d="M-23,24 Q0,31 23,24" fill="none" stroke="#e9c46a" stroke-width="5"/>
      <path d="M-24,-14 Q-26,-44 0,-45 Q26,-44 24,-14 L26,4 Q14,8 0,7 Q-14,8 -26,4 Z" fill="#e9dcc0" stroke="${line}" stroke-width="2.5"/>
      <g class="face">
        <ellipse cx="0" cy="-17" rx="18" ry="18" fill="#e0aa7c"/>
        <path d="M-18,-16 Q-20,18 0,24 Q20,18 18,-16 Q12,-7 0,-8 Q-12,-7 -18,-16 Z" fill="#fff" stroke="#cfc9bd" stroke-width="1.5"/>
        <path d="M-5,0 Q0,5 5,0" fill="none" stroke="#a5563f" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="-7" cy="-18" r="2.8" fill="#2b2118"/><circle cx="7" cy="-18" r="2.8" fill="#2b2118"/>
        <path d="M-11,-25 L-4,-25 M4,-25 L11,-25" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="0" cy="-11" rx="3.5" ry="3" fill="#cf9264"/>
      </g>
      <path class="band" d="M-24,-29 Q0,-38 24,-29" fill="none" stroke="#b5523b" stroke-width="5"/>`,
    joseph: `
      <ellipse cx="0" cy="43" rx="27" ry="6" fill="#0003"/>
      <g class="arms"><path d="M-18,8 L-31,24 M18,8 L31,24" stroke="#c98d5b" stroke-width="10" stroke-linecap="round"/>
        <path d="M-27,19 l6,5 M27,19 l-6,5" stroke="#e2a921" stroke-width="5"/>
        <circle cx="-33" cy="27" r="6" fill="#c98d5b"/><circle cx="33" cy="27" r="6" fill="#c98d5b"/></g>
      <path d="M-9,38 v6 M9,38 v6" stroke="#c98d5b" stroke-width="8" stroke-linecap="round"/>
      <path d="M-17,2 Q0,-4 17,2 L23,38 Q0,44 -23,38 Z" fill="#fbf7ea" stroke="${line}" stroke-width="2.5"/>
      <path d="M-20,20 Q0,26 20,20 L21,26 Q0,32 -21,26 Z" fill="#2b6cb0"/><path d="M-5,24 h10 l2,18 h-14 z" fill="#e2a921"/>
      <path d="M-23,-18 Q-22,-45 0,-45 Q22,-45 23,-18 L30,6 Q22,10 14,6 L-14,6 Q-22,10 -30,6 Z" fill="#f0bd35" stroke="${line}" stroke-width="2.5"/>
      <path d="M-23,-12 L-14,-9 M-26,-4 L-15,-2 M23,-12 L14,-9 M26,-4 L15,-2" stroke="#2b6cb0" stroke-width="4"/>
      <path class="back" d="M-22,-24 Q0,-16 22,-24 M-24,-13 Q0,-5 24,-13 M-27,-2 Q0,6 27,-2" fill="none" stroke="#2b6cb0" stroke-width="4"/>
      <g class="face">
        <path d="M-16,-27 Q0,-32 16,-27 L16,-13 Q14,4 0,5 Q-14,4 -16,-13 Z" fill="#c98d5b"/>
        <path d="M-12,-17 L-3,-17 M3,-17 L12,-17" stroke="#2b2118" stroke-width="1.8"/>
        <circle cx="-7" cy="-16" r="3" fill="#2b2118"/><circle cx="7" cy="-16" r="3" fill="#2b2118"/>
        <path d="M-11,-23 L-4,-24 M4,-24 L11,-23" stroke="#2b2118" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M-6,-4 Q0,1 6,-4" fill="none" stroke="#7d3f2a" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      <path class="collar" d="M-15,5 Q0,16 15,5 L12,2 Q0,8 -12,2 Z" fill="#e2a921" stroke="#b47c00" stroke-width="1"/>
      <path class="band" d="M-22,-28 Q0,-37 22,-28" fill="none" stroke="#2b6cb0" stroke-width="5"/>`
  };

  // ---------- Food to push ----------
  const FOODS = {
    hay: { one: "hay bale", many: "hay bales", svg: `
      <rect x="-39" y="-31" width="78" height="66" rx="9" fill="#e3b23c" stroke="#8a6414" stroke-width="3"/>
      <path d="M-30,-20 h17 M-3,-22 h20 M-32,-7 h12 M-8,-9 h15 M18,-8 h14 M-28,7 h18 M0,5 h12 M20,8 h12 M-31,21 h12 M-9,20 h20 M21,22 h10"
        stroke="#f7db83" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M-26,-14 h10 M4,-15 h14 M-4,13 h14 M-27,14 h9 M20,-1 h11" stroke="#b8861f" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M-18,-31 V35 M18,-31 V35" stroke="#a3482f" stroke-width="5"/>
      <path d="M-34,-32 l-6,-6 M-5,-32 l2,-8 M8,-32 l5,-6 M33,-31 l6,-5" stroke="#d09c2a" stroke-width="3" stroke-linecap="round"/>` },
    fruit: { one: "fruit basket", many: "fruit baskets", svg: `
      <circle cx="-20" cy="-17" r="13" fill="#d8433b" stroke="#8d2420" stroke-width="2"/><circle cx="19" cy="-17" r="13" fill="#e88b2d" stroke="#9c5510" stroke-width="2"/>
      <circle cx="0" cy="-24" r="14" fill="#7cb342" stroke="#44701b" stroke-width="2"/><path d="M0,-37 q2,-7 9,-7 q-2,7 -9,7" fill="#3d7a2c"/>
      <circle cx="-4" cy="-28" r="3.5" fill="#fff8"/><circle cx="-25" cy="-21" r="3" fill="#fff8"/><circle cx="15" cy="-21" r="3" fill="#fff8"/>
      <path d="M-38,-8 H38 L30,35 Q0,41 -30,35 Z" fill="#c08a4e" stroke="#6f4620" stroke-width="3"/>
      <path d="M-34,6 H34 M-32,20 H32" stroke="#8f5f2e" stroke-width="3"/>
      <path d="M-22,-6 L-18,36 M0,-6 V38 M22,-6 L18,36" stroke="#8f5f2e" stroke-width="3"/>
      <rect x="-42" y="-12" width="84" height="10" rx="5" fill="#d9a566" stroke="#6f4620" stroke-width="2.5"/>` },
    sack: { one: "sack of grain", many: "sacks of grain", svg: `
      <path d="M-20,-20 Q-44,4 -35,32 Q-32,39 0,39 Q32,39 35,32 Q44,4 20,-20 Z" fill="#dcc08d" stroke="#7a5a2c" stroke-width="3"/>
      <path d="M-22,-36 Q0,-28 22,-36 L16,-20 H-16 Z" fill="#cfae74" stroke="#7a5a2c" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-20,-20 H20" stroke="#a3482f" stroke-width="6" stroke-linecap="round"/>
      <path d="M0,31 V-4" stroke="#9a6d1c" stroke-width="3" stroke-linecap="round"/>
      <g fill="#d49a1f" stroke="#8a6414" stroke-width="1.2"><ellipse cx="0" cy="-7" rx="4.5" ry="7"/>
        <ellipse cx="-7" cy="2" rx="4" ry="7" transform="rotate(-35 -7 2)"/><ellipse cx="7" cy="2" rx="4" ry="7" transform="rotate(35 7 2)"/>
        <ellipse cx="-7" cy="14" rx="4" ry="7" transform="rotate(-35 -7 14)"/><ellipse cx="7" cy="14" rx="4" ry="7" transform="rotate(35 7 14)"/></g>` },
    jar: { one: "jar of grain", many: "jars of grain", svg: `
      <path d="M-17,-30 Q0,-44 17,-30 Z" fill="#f0c24a" stroke="#9a6d1c" stroke-width="2"/>
      <path d="M-25,-14 Q-42,-14 -35,8 M25,-14 Q42,-14 35,8" fill="none" stroke="#9b4f28" stroke-width="6"/>
      <path d="M-15,-26 Q-16,-18 -26,-11 Q-39,2 -30,22 Q-24,38 0,39 Q24,38 30,22 Q39,2 26,-11 Q16,-18 15,-26 Z" fill="#cc7440" stroke="#713619" stroke-width="3"/>
      <rect x="-21" y="-32" width="42" height="9" rx="4.5" fill="#dd8a55" stroke="#713619" stroke-width="2.5"/>
      <path d="M-33,2 H33" stroke="#2b6cb0" stroke-width="5"/>
      <path d="M-31,17 L-23,8 L-15,17 L-7,8 L0,17 L7,8 L15,17 L23,8 L31,17" fill="none" stroke="#fbf0d2" stroke-width="3.5" stroke-linejoin="round"/>` },
    honey: { one: "honey jar", many: "honey jars", svg: `
      <path d="M-25,-20 Q-34,-14 -33,0 V24 Q-33,37 -20,37 H20 Q33,37 33,24 V0 Q34,-14 25,-20 Z" fill="#f2a71b" stroke="#8a5208" stroke-width="3"/>
      <path d="M-26,-6 V22" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>
      <path d="M-27,-32 Q0,-42 27,-32 L30,-18 Q20,-10 12,-17 Q2,-9 -7,-17 Q-18,-9 -30,-18 Z" fill="#fff3d0" stroke="#8a5208" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M0,-5 L16,4 V21 L0,30 L-16,21 V4 Z" fill="#fff3d0" stroke="#8a5208" stroke-width="2.5"/>
      <ellipse cx="0" cy="13" rx="9" ry="6.5" fill="#f7c52b" stroke="#3a2a12" stroke-width="2"/><path d="M-3,7 V19 M3,7 V19" stroke="#3a2a12" stroke-width="2.5"/>
      <ellipse cx="-1" cy="5" rx="5" ry="3" fill="#dff1fb" stroke="#3a2a12" stroke-width="1"/>` }
  };

  // ---------- Who comes in when the food is stored ----------
  const legs = (xs, y, color, width = 9) =>
    `<path d="${xs.map(x => `M${x},${y} V-4`).join(" ")}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const eye = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2118"/><circle cx="${x + r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#fff"/>`;
  const GUESTS = {
    sheep: { name: "sheep", head: [34, -56, 1.5], svg: `
      ${legs([-22, -10, 12, 24], -22, "#4b4038", 7)}
      <g fill="#fdfaf2" stroke="#b9b0a0" stroke-width="2.5"><circle cx="-26" cy="-36" r="14"/><circle cx="-14" cy="-50" r="15"/><circle cx="6" cy="-52" r="15"/>
        <circle cx="22" cy="-40" r="14"/><circle cx="8" cy="-26" r="14"/><circle cx="-14" cy="-26" r="14"/></g><ellipse cx="-2" cy="-38" rx="26" ry="17" fill="#fdfaf2"/>
      <ellipse cx="38" cy="-54" rx="13" ry="16" fill="#54483e" transform="rotate(-20 38 -54)"/><ellipse cx="24" cy="-58" rx="8" ry="4" fill="#54483e" transform="rotate(25 24 -58)"/>
      <circle cx="33" cy="-67" r="8" fill="#fdfaf2" stroke="#b9b0a0" stroke-width="2"/><circle cx="41" cy="-57" r="4" fill="#fff"/>${eye(42, -57, 2.4)}` },
    rabbit: { name: "rabbits", head: [24, -46, 1.7], svg: `
      <ellipse cx="-4" cy="-20" rx="26" ry="18" fill="#c9ab88" stroke="#7d6143" stroke-width="2.5"/><circle cx="-31" cy="-22" r="8" fill="#fff" stroke="#c9b9a5" stroke-width="1.5"/>
      <ellipse cx="-10" cy="-5" rx="15" ry="5.5" fill="#b8987a" stroke="#7d6143" stroke-width="2"/><ellipse cx="17" cy="-5" rx="8" ry="5" fill="#b8987a" stroke="#7d6143" stroke-width="2"/>
      <path d="M14,-50 Q2,-80 11,-84 Q20,-82 22,-52 Z M24,-52 Q22,-82 32,-84 Q40,-78 31,-50 Z" fill="#c9ab88" stroke="#7d6143" stroke-width="2.5"/>
      <path d="M17,-56 Q10,-74 13,-78 M28,-56 Q28,-74 32,-78" stroke="#eab5a6" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="24" cy="-40" r="15" fill="#c9ab88" stroke="#7d6143" stroke-width="2.5"/><ellipse cx="33" cy="-34" rx="7" ry="6" fill="#f1e2cf"/><circle cx="38" cy="-37" r="2.6" fill="#d1736a"/>${eye(27, -43)}` },
    camel: { name: "camels", head: [44, -88, 1.35], svg: `
      ${legs([-28, -16, 14, 25], -36, "#b9853f", 7)}<path d="M-36,-46 q-9,10 -6,22" stroke="#a06f2f" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M24,-52 Q38,-44 38,-84" stroke="#8a5f26" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M24,-52 Q38,-44 38,-84" stroke="#d3a056" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M-37,-40 Q-38,-60 -20,-60 Q-10,-90 4,-64 Q10,-58 28,-60 Q36,-40 24,-32 H-28 Q-36,-32 -37,-40 Z" fill="#d3a056" stroke="#8a5f26" stroke-width="2.5"/>
      <path d="M-22,-60 Q-6,-54 8,-61 L10,-40 Q-6,-34 -24,-40 Z" fill="#b5523b" stroke="#7c3020" stroke-width="2"/><path d="M-23,-47 Q-6,-41 9,-47" stroke="#f0c24a" stroke-width="3" fill="none"/>
      <path d="M31,-88 Q32,-99 44,-97 L60,-90 Q64,-82 56,-79 L40,-78 Q30,-79 31,-88 Z" fill="#d3a056" stroke="#8a5f26" stroke-width="2.5"/><path d="M33,-96 l-5,-7 8,3" fill="#b9853f"/>
      ${eye(44, -90, 2.6)}<path d="M52,-83 Q57,-82 60,-86" stroke="#8a5f26" stroke-width="2" fill="none"/>` },
    elephant: { name: "elephants", head: [32, -66, 1.15], svg: `
      ${legs([-32, -14, 10, 26], -26, "#8795a3", 15)}<path d="M-46,-58 q-10,12 -6,26" stroke="#8795a3" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M-47,-46 Q-46,-84 -6,-84 Q32,-84 34,-46 Q32,-20 -6,-20 Q-46,-20 -47,-46 Z" fill="#9eacba" stroke="#5d6b79" stroke-width="2.5"/>
      <path d="M50,-62 Q70,-40 58,-14 Q56,-6 66,-8" stroke="#5d6b79" stroke-width="16" fill="none" stroke-linecap="round"/>
      <circle cx="36" cy="-68" r="24" fill="#9eacba" stroke="#5d6b79" stroke-width="2.5"/><path d="M50,-62 Q70,-40 58,-14 Q56,-6 66,-8" stroke="#9eacba" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M44,-50 Q50,-38 62,-40" stroke="#fffbe8" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M22,-88 Q-8,-92 -4,-64 Q0,-42 20,-50 Z" fill="#b7c3ce" stroke="#5d6b79" stroke-width="2.5"/>${eye(44, -72, 3.2)}` },
    giraffe: { name: "giraffes", head: [36, -124, 1.25], svg: `
      ${legs([-24, -13, 12, 22], -42, "#dca84a", 7)}<path d="M-31,-56 q-8,10 -5,22" stroke="#9a6a22" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M6,-66 L24,-122 L38,-118 L30,-54 Z" fill="#efc063" stroke="#9a6a22" stroke-width="2.5"/>
      <path d="M-32,-52 Q-30,-68 -6,-68 Q28,-72 31,-54 Q28,-38 -4,-38 Q-30,-38 -32,-52 Z" fill="#efc063" stroke="#9a6a22" stroke-width="2.5"/><path d="M10,-62 L28,-62 L26,-52 L12,-50 Z" fill="#efc063"/>
      <g fill="#b06f2c"><circle cx="-20" cy="-55" r="6"/><circle cx="-6" cy="-60" r="5"/><circle cx="-5" cy="-46" r="5.5"/><circle cx="9" cy="-52" r="6"/><circle cx="22" cy="-60" r="5"/><circle cx="21" cy="-76" r="5"/><circle cx="29" cy="-88" r="4.5"/><circle cx="25" cy="-101" r="4.5"/></g>
      <path d="M26,-132 V-143 M35,-133 V-144" stroke="#9a6a22" stroke-width="3.5"/><circle cx="26" cy="-144" r="3.5" fill="#6d4513"/><circle cx="35" cy="-145" r="3.5" fill="#6d4513"/>
      <path d="M20,-124 Q20,-136 34,-135 L55,-124 Q58,-115 49,-113 L30,-113 Q20,-114 20,-124 Z" fill="#efc063" stroke="#9a6a22" stroke-width="2.5"/><ellipse cx="17" cy="-130" rx="8" ry="4" fill="#dca84a" transform="rotate(20 17 -130)"/>${eye(36, -126)}` },
    lion: { name: "lions", head: [30, -56, 1.3], svg: `
      ${legs([-28, -16, 10, 22], -24, "#d99a3c", 9)}<path d="M-34,-40 Q-54,-44 -48,-64" stroke="#d99a3c" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-48" cy="-66" r="7" fill="#9a4f1d"/>
      <ellipse cx="-6" cy="-36" rx="33" ry="18" fill="#eab04e" stroke="#96641b" stroke-width="2.5"/>
      <path d="M30,-88 l9,7 11,-3 3,11 10,5 -4,11 4,11 -10,6 -3,11 -11,-2 -9,7 -9,-7 -11,2 -3,-11 -10,-6 4,-11 -4,-11 10,-5 3,-11 11,3 Z" fill="#b2602a" stroke="#7b3c12" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="32" cy="-56" r="18" fill="#f0bb5e"/><ellipse cx="37" cy="-49" rx="10" ry="7.5" fill="#fbe5b9"/><path d="M33,-54 h8 l-4,5 Z" fill="#6d3415"/>
      <path d="M37,-49 v3 M31,-46 Q34,-42 37,-46 Q40,-42 43,-46" stroke="#6d3415" stroke-width="2" fill="none" stroke-linecap="round"/>${eye(27, -61)}${eye(41, -61)}` },
    dove: { name: "doves", head: [18, -48, 1.6], svg: `
      <path d="M-4,-12 V-3 M6,-12 V-3" stroke="#d98544" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M-20,-28 L-50,-36 L-46,-20 L-18,-16 Z" fill="#e9edf2" stroke="#8b97a5" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M-26,-26 Q-16,-46 6,-46 Q8,-60 20,-60 Q33,-58 31,-42 Q30,-10 0,-10 Q-20,-12 -26,-26 Z" fill="#fff" stroke="#8b97a5" stroke-width="2.5"/>
      <path d="M-30,-20 Q-20,-42 8,-36 Q10,-18 -30,-20 Z" fill="#e3e9f0" stroke="#8b97a5" stroke-width="2"/>
      <path d="M31,-51 L42,-47 L31,-44 Z" fill="#e59a3a"/>${eye(23, -50, 2.8)}` },
    donkey: { name: "donkeys", head: [40, -74, 1.35], svg: `
      ${legs([-28, -17, 13, 24], -30, "#7f776f", 8)}<path d="M-36,-46 q-9,10 -6,22" stroke="#6b635b" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M16,-52 L32,-82 L46,-72 L32,-36 Z" fill="#9d948a" stroke="#5e564e" stroke-width="2.5"/><path d="M14,-56 L29,-86" stroke="#4d453e" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="-3" cy="-43" rx="34" ry="17" fill="#9d948a" stroke="#5e564e" stroke-width="2.5"/>
      <path d="M-20,-62 Q-4,-70 12,-62 L14,-36 Q-4,-28 -22,-36 Z" fill="#dcc08d" stroke="#7a5a2c" stroke-width="2.5"/><path d="M-21,-50 Q-4,-44 13,-50" stroke="#a3482f" stroke-width="4" fill="none"/>
      <path d="M29,-84 Q22,-106 28,-108 Q36,-104 36,-86 Z M38,-86 Q40,-108 46,-107 Q50,-100 44,-84 Z" fill="#9d948a" stroke="#5e564e" stroke-width="2.5"/>
      <path d="M28,-80 Q32,-92 44,-87 L62,-68 Q64,-57 54,-57 L36,-66 Q27,-70 28,-80 Z" fill="#9d948a" stroke="#5e564e" stroke-width="2.5"/><path d="M52,-76 L62,-67 Q63,-58 54,-58 L46,-62 Z" fill="#e9e2d8"/><circle cx="57" cy="-66" r="1.8" fill="#4d453e"/>${eye(42, -78)}` },
    bee: { name: "bees", head: [6, -50, 1.25], svg: `
      <g fill="#dff1fb" fill-opacity=".9" stroke="#7fa3b8" stroke-width="2"><ellipse cx="-12" cy="-74" rx="12" ry="20" transform="rotate(-25 -12 -74)"/><ellipse cx="8" cy="-76" rx="12" ry="20" transform="rotate(15 8 -76)"/></g>
      <path d="M-38,-44 l-9,3 9,4 Z" fill="#3a2a12"/><ellipse cx="-6" cy="-44" rx="33" ry="22" fill="#f7c52b" stroke="#3a2a12" stroke-width="2.5"/>
      <path d="M-22,-62 Q-28,-44 -22,-25 M-6,-65 Q-12,-44 -6,-23 M9,-62 Q5,-44 9,-26" stroke="#3a2a12" stroke-width="7" fill="none"/>
      <circle cx="26" cy="-48" r="16" fill="#f9d14c" stroke="#3a2a12" stroke-width="2.5"/><path d="M24,-63 q2,-12 10,-14 M32,-62 q5,-9 12,-8" stroke="#3a2a12" stroke-width="2.5" fill="none"/>
      <circle cx="34" cy="-77" r="3" fill="#3a2a12"/><circle cx="44" cy="-70" r="3" fill="#3a2a12"/>${eye(31, -51, 3.2)}<path d="M28,-40 Q34,-37 37,-42" stroke="#3a2a12" stroke-width="2" fill="none"/>` },
    butterfly: { name: "butterflies", head: [0, -50, 1.05], svg: `
      <g stroke="#6a3c8a" stroke-width="2.5"><path d="M0,-52 Q-10,-94 -38,-88 Q-54,-70 -36,-52 Q-20,-44 0,-46 Z M0,-52 Q10,-94 38,-88 Q54,-70 36,-52 Q20,-44 0,-46 Z" fill="#b884dd"/>
        <path d="M0,-46 Q-28,-46 -34,-28 Q-30,-12 -16,-16 Q-4,-24 0,-40 Z M0,-46 Q28,-46 34,-28 Q30,-12 16,-16 Q4,-24 0,-40 Z" fill="#f2a0c0"/></g>
      <g fill="#ffe08a"><circle cx="-30" cy="-72" r="7"/><circle cx="30" cy="-72" r="7"/><circle cx="-20" cy="-29" r="5"/><circle cx="20" cy="-29" r="5"/></g>
      <path d="M0,-24 V-56" stroke="#4a2c5e" stroke-width="8" stroke-linecap="round"/><path d="M-2,-66 q-3,-14 -12,-16 M2,-66 q3,-14 12,-16" stroke="#4a2c5e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="0" cy="-62" r="10" fill="#f3d2b0" stroke="#4a2c5e" stroke-width="2.5"/>${eye(-3.5, -63, 2)}${eye(3.5, -63, 2)}<path d="M-3,-58 Q0,-55 3,-58" stroke="#4a2c5e" stroke-width="1.5" fill="none"/>` },
    mouse: { name: "mice", head: [24, -32, 1.8], svg: `
      <path d="M-28,-12 Q-52,-8 -48,-28 Q-46,-38 -56,-40" stroke="#d99a98" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M-30,-10 Q-30,-40 4,-40 Q20,-40 22,-10 Q-4,-2 -30,-10 Z" fill="#aab0b8" stroke="#666d76" stroke-width="2.5"/>
      <circle cx="11" cy="-44" r="12" fill="#aab0b8" stroke="#666d76" stroke-width="2.5"/><circle cx="11" cy="-44" r="7" fill="#f0bcb8"/>
      <path d="M8,-28 Q12,-46 28,-42 L46,-26 Q42,-14 22,-14 Q8,-16 8,-28 Z" fill="#b9bfc7" stroke="#666d76" stroke-width="2.5"/>
      <circle cx="47" cy="-26" r="4" fill="#d1736a"/>${eye(29, -31)}<path d="M38,-21 l14,1 M37,-18 l12,6" stroke="#666d76" stroke-width="1.5"/><path d="M-14,-4 h12 M10,-4 h12" stroke="#d99a98" stroke-width="6" stroke-linecap="round"/>` },
    fox: { name: "foxes", head: [30, -54, 1.45], svg: `
      ${legs([-24, -13, 11, 21], -22, "#5b3222", 7)}
      <path d="M-26,-34 Q-56,-26 -60,-54 Q-50,-66 -40,-50 Q-36,-44 -24,-42 Z" fill="#dd6f2c" stroke="#8a3c10" stroke-width="2.5"/><path d="M-60,-54 Q-50,-66 -45,-57 Q-52,-52 -58,-44 Z" fill="#fff6e8"/>
      <ellipse cx="-4" cy="-34" rx="29" ry="15" fill="#dd6f2c" stroke="#8a3c10" stroke-width="2.5"/>
      <path d="M14,-62 L15,-86 L29,-72 Z M33,-72 L46,-86 L47,-62 Z" fill="#dd6f2c" stroke="#8a3c10" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M11,-60 Q30,-80 50,-60 Q48,-42 31,-34 Q14,-42 11,-60 Z" fill="#dd6f2c" stroke="#8a3c10" stroke-width="2.5"/>
      <path d="M12,-58 Q24,-58 31,-44 Q38,-58 49,-58 Q46,-42 31,-35 Q15,-42 12,-58 Z" fill="#fff6e8"/><circle cx="31" cy="-38" r="4" fill="#2b2118"/>${eye(23, -58)}${eye(39, -58)}` },
    bear: { name: "bears", head: [30, -64, 1.25], svg: `
      ${legs([-30, -14, 10, 25], -22, "#6d4527", 14)}<circle cx="-42" cy="-48" r="6" fill="#855631"/>
      <ellipse cx="-6" cy="-42" rx="38" ry="25" fill="#8f5d36" stroke="#54321a" stroke-width="2.5"/>
      <g fill="#8f5d36" stroke="#54321a" stroke-width="2.5"><circle cx="16" cy="-83" r="9"/><circle cx="46" cy="-83" r="9"/><circle cx="31" cy="-64" r="23"/></g>
      <circle cx="16" cy="-83" r="4" fill="#d9a877"/><circle cx="46" cy="-83" r="4" fill="#d9a877"/><ellipse cx="34" cy="-56" rx="13" ry="10" fill="#d9b48a"/>
      <ellipse cx="34" cy="-61" rx="5" ry="3.5" fill="#2b2118"/><path d="M34,-58 v4 M28,-53 Q31,-49 34,-53 Q31,-49 34,-53 Q37,-49 40,-53" stroke="#54321a" stroke-width="2" fill="none" stroke-linecap="round"/>${eye(23, -69)}${eye(42, -69)}` },
    mother: { name: "families", head: [4, -92, 1.5], svg: `
      <path d="M-6,-8 V-3 M10,-8 V-3" stroke="#c98d5b" stroke-width="7" stroke-linecap="round"/><path d="M-14,-74 Q2,-82 18,-74 L26,-10 Q2,-2 -22,-10 Z" fill="#fbf7ea" stroke="${line}" stroke-width="2.5"/>
      <path d="M-17,-46 Q2,-39 21,-46" stroke="#2a8f8a" stroke-width="5" fill="none"/><path d="M-17,-94 Q-18,-116 3,-116 Q24,-116 23,-94 L25,-70 H-20 Z" fill="#2b2118"/>
      <path d="M-9,-98 Q4,-104 18,-98 V-88 Q16,-75 5,-75 Q-7,-75 -9,-88 Z" fill="#c98d5b"/><path d="M-17,-101 Q3,-109 23,-101" stroke="#e2a921" stroke-width="4" fill="none"/>
      ${eye(1, -91, 2.5)}${eye(12, -91, 2.5)}<path d="M3,-83 Q7,-79 11,-83" stroke="#7d3f2a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M-10,-68 L8,-50 L26,-50" stroke="#c98d5b" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14,-56 H44 L39,-34 H19 Z" fill="#c08a4e" stroke="#6f4620" stroke-width="2.5"/><path d="M16,-47 H42" stroke="#8f5f2e" stroke-width="2"/>` },
    boy: { name: "children", head: [3, -58, 1.6], svg: `
      <path d="M-5,-12 V-3 M9,-12 V-3" stroke="#c98d5b" stroke-width="7" stroke-linecap="round"/><path d="M-11,-44 Q2,-49 15,-44 L19,-12 Q2,-6 -15,-12 Z" fill="#6fb0a4" stroke="${line}" stroke-width="2.5"/>
      <path d="M-12,-38 L-20,-22 M16,-38 L26,-28" stroke="#c98d5b" stroke-width="6" stroke-linecap="round"/><path d="M-14,-26 Q2,-21 18,-26" stroke="#b5523b" stroke-width="4" fill="none"/>
      <circle cx="3" cy="-61" r="17" fill="#c98d5b" stroke="${line}" stroke-width="2"/><path d="M-14,-61 Q-15,-80 3,-80 Q21,-80 20,-63 Q10,-72 -2,-69 Q-10,-68 -14,-61 Z" fill="#2b2118"/>
      ${eye(0, -60, 2.5)}${eye(11, -60, 2.5)}<path d="M1,-52 Q6,-47 11,-52" stroke="#7d3f2a" stroke-width="2" fill="none" stroke-linecap="round"/>` },
    brother: { name: "men", head: [4, -92, 1.5], svg: `
      <path d="M-6,-8 V-3 M10,-8 V-3" stroke="#a86f45" stroke-width="7" stroke-linecap="round"/><path d="M-16,-74 Q2,-82 20,-74 L26,-10 Q2,-2 -22,-10 Z" fill="#7a6aa0" stroke="${line}" stroke-width="2.5"/>
      <path d="M-4,-76 L-6,-7 H10 L8,-76 Z" fill="#d9c9a3"/><path d="M-20,-42 Q2,-35 24,-42" stroke="#b5523b" stroke-width="5" fill="none"/>
      <path d="M-16,-92 Q-17,-116 3,-116 Q24,-116 23,-92 L25,-72 H-19 Z" fill="#e9dcc0" stroke="${line}" stroke-width="2"/><path d="M-9,-100 Q4,-106 18,-100 V-88 H-9 Z" fill="#c08a5c"/>
      <path d="M-10,-91 Q-9,-68 5,-66 Q18,-68 18,-91 Q12,-85 5,-85 Q-3,-85 -10,-91 Z" fill="#4a2f1c"/><path d="M1,-79 Q5,-76 9,-79" stroke="#e0aa7c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M-16,-104 Q3,-111 23,-104" stroke="#7c3020" stroke-width="4" fill="none"/>${eye(1, -94, 2.5)}${eye(12, -94, 2.5)}
      <path d="M17,-66 L31,-44" stroke="#7a6aa0" stroke-width="9" stroke-linecap="round"/><circle cx="32" cy="-42" r="5" fill="#c08a5c"/><path d="M26,-40 H40 L44,-16 Q34,-11 24,-16 Z" fill="#dcc08d" stroke="#7a5a2c" stroke-width="2.5"/>` },
    jacob: { name: "travelers", head: [4, -90, 1.5], svg: `
      <path d="M36,-4 V-96 Q36,-108 27,-106" stroke="#7a5232" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M-6,-8 V-3 M10,-8 V-3" stroke="#a86f45" stroke-width="7" stroke-linecap="round"/><path d="M-16,-72 Q2,-80 20,-72 L26,-10 Q2,-2 -22,-10 Z" fill="#4f7c9a" stroke="${line}" stroke-width="2.5"/>
      <path d="M-20,-22 Q2,-15 25,-22" stroke="#e9c46a" stroke-width="5" fill="none"/>
      <path d="M-16,-90 Q-17,-114 3,-114 Q24,-114 23,-90 L25,-68 H-19 Z" fill="#f3ead6" stroke="${line}" stroke-width="2"/><path d="M-9,-98 Q4,-104 18,-98 V-84 H-9 Z" fill="#d6a077"/>
      <path d="M-11,-90 Q-12,-50 5,-44 Q20,-50 19,-90 Q12,-83 5,-83 Q-3,-83 -11,-90 Z" fill="#fff" stroke="#cfc9bd" stroke-width="1.5"/><path d="M0,-76 Q5,-72 10,-76" stroke="#a5563f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      ${eye(0, -91, 2.5)}${eye(11, -91, 2.5)}<path d="M-5,-97 H3 M8,-97 H16" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <path d="M17,-62 L34,-52" stroke="#4f7c9a" stroke-width="9" stroke-linecap="round"/><circle cx="36" cy="-51" r="5.5" fill="#d6a077"/>` }
  };

  // ---------- Scenes ----------
  const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-70,20 Q-90,-12 -50,-18 Q-38,-52 0,-40 Q36,-58 50,-20 Q92,-18 74,20 Z" fill="#fff" opacity=".9"/>`;
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-40" width="14" height="44" fill="#7a5232"/><circle cx="0" cy="-70" r="36" fill="#5c9a4c"/><circle cx="-24" cy="-50" r="24" fill="#66a655"/><circle cx="24" cy="-52" r="25" fill="#528d44"/></g>`;
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0,0 Q-10,-70 8,-140" stroke="#8b6237" stroke-width="13" fill="none"/>
    <path d="M8,-140 Q-40,-170 -66,-120 Q-30,-140 8,-136 Q50,-176 80,-122 Q44,-144 8,-136 Q-22,-120 -34,-84 Q-34,-128 8,-140 Q44,-124 50,-82 Q52,-126 8,-140" fill="#4f8a3f"/></g>`;
  const pyramid = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-170,0 L0,-190 L60,0 Z" fill="#e7bd72"/><path d="M0,-190 L170,0 H60 Z" fill="#c99549"/></g>`;

  // A row of windows, where the guests look out once they are inside.
  const windows = count => Array.from({ length: count }, (_, i) => {
    const x = 80 + 840 / count * (i + .5);
    return `<g class="slot" data-slot="${i}" transform="translate(${x} 150)"><rect x="-45" y="-34" width="90" height="68" rx="10" fill="#4a2f1a" stroke="#e0b070" stroke-width="5"/></g>`;
  }).join("");

  const silos = count => Array.from({ length: count }, (_, i) => {
    const gap = 900 / count, x = 50 + gap * (i + .5);
    return `<g class="slot" data-slot="${i}" transform="translate(${x} 200)"><path d="M-56,0 V-95 Q-52,-180 0,-184 Q52,-180 56,-95 V0 Z" fill="#dcae6c" stroke="#8a5c28" stroke-width="5"/>
      <path d="M-30,-22 V-90 Q-28,-130 0,-132 Q28,-130 30,-90 V-22 Z" fill="#7a5127"/></g>`;
  }).join("");
  const STOREHOUSE = `
        <path d="M12,184 H988 L972,962 H28 Z" fill="#d3a25f" stroke="#8a5c28" stroke-width="6"/>
        <path d="M14,300 H986 M17,420 H983 M19,540 H981 M21,660 H979 M24,780 H976 M26,880 H974 M28,920 H972" stroke="#b98747" stroke-width="4"/>
        <rect x="0" y="180" width="1000" height="24" rx="5" fill="#f0d49a" stroke="#8a5c28" stroke-width="4"/>
        <path d="${Array.from({ length: 24 }, (_, i) => `M${22 + i * 41},186 h22 v12 h-22 Z`).join(" ")}" fill="#2b6cb0"/>
        <path d="M735,962 L745,850 H855 L865,962 Z" fill="#4b2f14" stroke="#8a5c28" stroke-width="7"/><path d="M732,846 H868" stroke="#2b6cb0" stroke-width="12"/>`;

  const SCENES = {
    ark: {
      backdrop: `
        <linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#8fcbec"/><stop offset=".75" stop-color="#e2f3f7"/></linearGradient>
        <linearGradient id="storm" x2="0" y2="1"><stop offset="0" stop-color="#5d7186"/><stop offset=".8" stop-color="#b9c8d1"/></linearGradient>
        <rect width="1600" height="1000" fill="url(#sky)"/>
        <rect class="storm" width="1600" height="1000" fill="url(#storm)"/>
        ${cloud(190, 420, 1.1)}${cloud(1420, 380, 1.3)}${cloud(1180, 120, .8)}${cloud(420, 110, .9)}
        <path d="M0,720 Q220,600 460,700 T900,690 T1320,680 T1600,700 V1000 H0 Z" fill="#a9cf8e"/>
        <path d="M0,810 Q300,720 620,800 T1200,790 T1600,800 V1000 H0 Z" fill="#8cbd72"/>
        ${tree(90, 860, 1.3)}${tree(230, 810, .9)}${tree(1510, 860, 1.4)}${tree(1370, 805, .9)}`,
      ground: "#79ab5f",
      house: count => `
        <path d="M55,112 L120,22 Q125,14 136,14 H864 Q875,14 880,22 L945,112 Z" fill="#8a5a30" stroke="#54331a" stroke-width="5" stroke-linejoin="round"/>
        <path d="M100,50 H900 M76,82 H924" stroke="#6d4422" stroke-width="4"/>
        <rect x="75" y="108" width="850" height="92" fill="#b47c46" stroke="#54331a" stroke-width="5"/>
        <path d="M8,192 H992 Q990,640 958,900 Q953,962 890,962 H110 Q47,962 42,900 Q10,640 8,192 Z" fill="#9c6636" stroke="#54331a" stroke-width="6"/>
        <path d="M12,300 H988 M16,420 H984 M22,540 H978 M28,660 H972 M36,780 H964 M44,880 H956 M52,920 H948" stroke="#7c4d25" stroke-width="5"/>
        <rect x="0" y="184" width="1000" height="18" rx="9" fill="#744720" stroke="#54331a" stroke-width="4"/>
        <path d="M742,962 V890 Q742,848 800,848 Q858,848 858,890 V962 Z" fill="#3a2413" stroke="#54331a" stroke-width="7"/>
        ${windows(count)}`,
      floor: "#d9ad72", floorAlt: "#d1a367", grain: "#bb8a4e", panel: "#5f3c1f", edge: "#4a2c14", wallInk: "#79502c", wallLines: "M-34,-25 H34 M-34,0 H34 M-34,25 H34", spot: "#fff0b8"
    },
    egypt: {
      backdrop: `
        <linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#f7b65f"/><stop offset=".7" stop-color="#fdeabf"/></linearGradient>
        <rect width="1600" height="1000" fill="url(#sky)"/><circle cx="1330" cy="230" r="80" fill="#fff4c4"/><circle cx="1330" cy="230" r="125" fill="#fff4c4" opacity=".4"/>
        ${pyramid(190, 760, 1.5)}${pyramid(1390, 760, 1.25)}${pyramid(1130, 760, .7)}
        <path d="M0,755 Q400,725 800,755 T1600,750 V1000 H0 Z" fill="#eac987"/>
        <path d="M0,815 Q400,790 800,820 T1600,810 V870 Q1200,850 800,872 T0,868 Z" fill="#5fa9c4"/><path d="M0,868 Q400,850 800,872 T1600,868 V1000 H0 Z" fill="#9dbb62"/>
        ${palm(110, 900, 1.2)}${palm(260, 865, .8)}${palm(1500, 900, 1.25)}${palm(1360, 860, .8)}`,
      ground: "#dcb468",
      house: count => silos(count) + STOREHOUSE,
      floor: "#efd6a2", floorAlt: "#e8cb92", grain: "#d3b070", panel: "#8a5c28", edge: "#7f5324", wallInk: "#a87438", wallLines: "M-36,-17 H36 M-36,17 H36 M0,-36 V-17 M-18,-17 V17 M18,-17 V17 M0,17 V36", spot: "#fff6d4"
    }
  };

  // The hungry years: the same place, dried out, with an upper floor of windows instead of silos.
  const DRY = { "#f7b65f": "#e9c48a", "#fdeabf": "#f8ecd2", "#5fa9c4": "#b9b08a", "#9dbb62": "#d2b06c", "#4f8a3f": "#a98f4c", "#eac987": "#e3c48c" };
  SCENES.famine = {
    ...SCENES.egypt,
    backdrop: SCENES.egypt.backdrop.replace(/#\w{6}/g, color => DRY[color] || color),
    ground: "#cda765",
    house: count => `
      <rect x="62" y="92" width="876" height="100" fill="#dcae6c" stroke="#8a5c28" stroke-width="5"/>
      <rect x="44" y="72" width="912" height="24" rx="5" fill="#f0d49a" stroke="#8a5c28" stroke-width="4"/>
      <path d="${Array.from({ length: 22 }, (_, i) => `M${58 + i * 41},78 h22 v12 h-22 Z`).join(" ")}" fill="#b5523b"/>
      ${windows(count)}${STOREHOUSE}`
  };

  // A full silo, for the Egypt chapter's progress.
  const SILO_FULL = `<path d="M-28,-24 V-88 Q-20,-112 0,-116 Q20,-112 28,-88 V-24 Z" fill="#f2bf3b"/>
    <path d="M-16,-84 l5,7 M2,-98 l5,7 M12,-74 l-5,7 M-6,-64 l5,7 M-18,-50 l6,6 M10,-46 l6,6" stroke="#b8861f" stroke-width="4" stroke-linecap="round"/>`;

  return { HEROES, FOODS, GUESTS, SCENES, SILO_FULL };
})();
