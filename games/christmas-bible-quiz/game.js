// Christmas Bible Quiz: sort the signs in the picture into "in the Bible" and "not there".
"use strict";
const $ = id => document.getElementById(id);
const TOTAL = SIGNS.length;

let order = [];        // sign numbers in the order they are asked
let choices = [];      // per sign: true, false or null (not answered yet)
let current = 0;       // the sign shown in the panel
let finished = false;  // the answers have been shown
let passMark = null;   // in a hunt: how many must be right to get the clue

const isRight = i => choices[i] === SIGNS[i].answer;
const countRight = () => SIGNS.filter((_, i) => isRight(i)).length;
const allAnswered = () => choices.every(choice => choice !== null);

const buttons = SIGNS.map((sign, i) => {
  const button = document.createElement("button");
  const [x, y, w, h] = sign.box;
  button.className = "sign";
  button.style.left = `${(100 * x) / PICTURE.width}%`;
  button.style.top = `${(100 * y) / PICTURE.height}%`;
  button.style.width = `${(100 * w) / PICTURE.width}%`;
  button.style.height = `${(100 * h) / PICTURE.height}%`;
  const badge = document.createElement("span");
  badge.className = "badge";
  button.append(badge);
  button.addEventListener("click", () => select(i));
  $("picture").append(button);
  return button;
});

function shuffled(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function render() {
  buttons.forEach((button, i) => {
    const choice = choices[i];
    const badge = button.firstChild;
    let state = "not answered";
    badge.textContent = "";
    delete button.dataset.result;
    if (finished) {
      const right = isRight(i);
      button.dataset.result = right ? "right" : "wrong";
      badge.textContent = right ? "✓" : "✗";
      state = right ? "right" : "missed";
    } else if (choice !== null) {
      badge.textContent = choice ? "📖" : "🚫";
      state = choice ? "in the Bible" : "not there";
    }
    button.setAttribute("aria-label", `${SIGNS[i].name}: ${state}`);
    if (i === current) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });

  const sign = SIGNS[current];
  $("sign-name").textContent = sign.name;
  $("yes").setAttribute("aria-pressed", String(choices[current] === true));
  $("no").setAttribute("aria-pressed", String(choices[current] === false));
  $("finish").disabled = !allAnswered();
  $("progress").textContent = finished
    ? `${countRight()} of ${TOTAL} right`
    : `${choices.filter(choice => choice !== null).length} of ${TOTAL} answered`;

  for (const id of ["question", "answers", "finish"]) $(id).hidden = finished;
  for (const id of ["lesson", "review"]) $(id).hidden = !finished;
  if (finished) {
    const right = isRight(current);
    const truth = sign.answer ? "It’s in the Bible." : "It’s not in the Christmas story.";
    $("verdict").dataset.result = right ? "right" : "wrong";
    $("verdict").textContent = `${right ? "✓ Right!" : "✗ Missed."} ${truth}`;
    $("note").textContent = sign.note;
    const cite = document.createElement("cite");
    cite.textContent = sign.ref;
    $("verse").replaceChildren(`“${sign.verse}” `, cite);
    $("lesson").scrollTop = 0;
  }
}

function select(i) {
  current = i;
  render();
  // On a phone the picture is wider than the screen, so bring the sign into view.
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scroller = document.querySelector(".scroller");
  const [x, y, w, h] = SIGNS[i].box;
  scroller.scrollTo({
    left: ((x + w / 2) / PICTURE.width) * $("picture").offsetWidth - scroller.clientWidth / 2,
    top: ((y + h / 2) / PICTURE.height) * $("picture").offsetHeight - scroller.clientHeight / 2,
    behavior: calm ? "auto" : "smooth"
  });
}

function step(by) {
  select(order[(order.indexOf(current) + by + TOTAL) % TOTAL]);
}

function answer(choice) {
  if (finished) return;
  choices[current] = choice;
  // Go on to the next sign without an answer, if there is one.
  const from = order.indexOf(current);
  for (let k = 1; k < TOTAL; k++) {
    const i = order[(from + k) % TOTAL];
    if (choices[i] === null) return select(i);
  }
  render();
}

function praise(score) {
  if (score === TOTAL) return ["🌟", "Perfect score!", "You really know the Christmas story."];
  if (score >= TOTAL * 0.85) return ["🎉", "Wonderful!", "You know the story very well."];
  if (score >= TOTAL * 0.65) return ["🔔", "Good work!", "A few of these fool almost everyone."];
  return ["📖", "Good try!", "Read Matthew 2 and Luke 2, then play again."];
}

function showResult() {
  const score = countRight();
  const [emoji, title, text] = praise(score);
  $("result-emoji").textContent = emoji;
  $("result-title").textContent = title;
  $("result-score").textContent = `You got ${score} of ${TOTAL} right.`;
  $("result-text").textContent = text;
  $("result-misses").replaceChildren(...SIGNS.flatMap((sign, i) => {
    if (isRight(i)) return [];
    const item = document.createElement("li");
    const name = document.createElement("strong");
    name.textContent = `${sign.name}: `;
    item.append(name, `${sign.note} (${sign.ref})`);
    return [item];
  }));
  $("look").textContent = "See the verses";
  $("again").hidden = Hunt.embedded;
  openResult();
}

function openResult() {
  if (!$("result").open) $("result").showModal();
  $("result").scrollTop = 0;
}

function finish() {
  if (finished || !allAnswered()) return;
  const score = countRight();
  if (passMark !== null && score < passMark) {
    // In a hunt, a team that isn't there yet looks it up instead of being shown the answers.
    $("result-emoji").textContent = "🔎";
    $("result-title").textContent = "Not yet!";
    $("result-score").textContent = `You got ${score} of ${TOTAL} right. You need ${passMark}.`;
    $("result-text").textContent = "Find a Bible and read Luke 2:1–20 and Matthew 2:1–12. Then change your answers and try again.";
    $("result-misses").replaceChildren();
    $("look").textContent = "Change my answers";
    $("again").hidden = true;
    openResult();
    return;
  }
  finished = true;
  select(order.find(i => !isRight(i)) ?? order[0]);
  showResult();
  setTimeout(() => Hunt.win(), Hunt.embedded ? 2500 : 0);   // let the team see its score first
}

function start() {
  order = shuffled(SIGNS.keys());
  choices = SIGNS.map(() => null);
  finished = false;
  select(order[0]);
}

$("yes").addEventListener("click", () => answer(true));
$("no").addEventListener("click", () => answer(false));
$("finish").addEventListener("click", finish);
$("previous").addEventListener("click", () => step(-1));
$("next").addEventListener("click", () => step(1));
$("scores").addEventListener("click", showResult);
$("look").addEventListener("click", () => $("result").close());
$("again").addEventListener("click", () => { $("result").close(); start(); });
document.addEventListener("keydown", event => {
  if ($("result").open || document.body.classList.contains("help-open")) return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === "y") answer(true);
  else if (key === "n") answer(false);
  else if (key === "arrowleft") step(-1);
  else if (key === "arrowright") step(1);
  else return;
  event.preventDefault();
});

Hunt.start(station => {
  if (Hunt.embedded) {
    const wanted = Number(Hunt.option(station, "pass", 15));
    passMark = Number.isFinite(wanted) ? Math.max(0, Math.min(TOTAL, wanted)) : 15;
  }
  start();
});
