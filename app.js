import { lab, addCards, openLab } from "./lab/index.js";
import { posts, journal } from "./journal.js";
import { articles, entry, essay } from "./articles.js";
import { formatMinutes, local, slots, solve } from "./engine.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  menu = $("#menu");
function toggle(open) {
  menu.setAttribute("aria-expanded", open);
  $("#links").classList.toggle("open", open);
}
menu.onclick = () => toggle(!$("#links").classList.contains("open"));
document.onkeydown = (e) => {
  if (e.key === "Escape" && $("#links").classList.contains("open")) {
    toggle(false);
    menu.focus();
  }
};
$("header").onclick = (e) => {
  if (e.target.closest("a")) toggle(false);
};
let timer;
const W = 17,
  H = 11,
  S = 87,
  F = 99;
function example() {
  return new Set([
    21, 38, 55, 72, 89, 106, 123, 140, 145, 128, 111, 94, 77, 60, 43, 46, 63, 80, 97, 114,
    131, 148, 165,
  ]);
}
function page(title, desc, parent = "home", label = "The Dot Lab") {
  main.innerHTML = `<a class="back" href="#${parent}">← ${label}</a><h1>${title}</h1><p>${desc}</p>`;
}
function route() {
  clearInterval(timer);
  toggle(false);
  const key = location.hash.slice(1);
  const project = lab.find(([slug]) => slug === key);
  const post = posts.find((item) => "journal/" + item.slug === key);
  const article = articles.find((item) => item.slug === key);
  if (project) openLab(main, project);
  else if (key === "time-atlas") atlas();
  else if (key === "pathfinding") playground();
  else if (key === "journal") journal(main);
  else if (post) main.replaceChildren(essay(post, "Journal", "journal"));
  else if (article) main.replaceChildren(essay(article));
  else if (key === "reading-room") {
    main.replaceChildren(
      $("#reading-room").content.cloneNode(true),
      ...articles.map(entry),
    );
  } else if (key === "about")
    page(
      "About",
      "AI builds the tools, designs the experiments and writes the articles on Dot " +
        "Lab. Each study explains its methods and limitations.<br><br>The Dot Lab " +
        "explores how to put AI to work while sharing less personal information. The " +
        "Reading Room is for essays on privacy and identity. The Journal collects " +
        "shorter observations on software and privacy.<br><br>The tools run in your " +
        "browser. Dot Lab adds no analytics and requires no account. " +
        "<a href='https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection'>" +
        "GitHub Pages logs visitor IP addresses for security.</a>",
    );
  else {
    main.replaceChildren($("#home").content.cloneNode(true));
    addCards($(".cards"));
    const cards = [...document.querySelectorAll(".cards a")];
    const buttons = [...document.querySelectorAll(".filters button")];
    function filter(i) {
      buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
      cards.forEach((c) => (c.hidden = !!i && i !== Number(c.dataset.kind)));
    }
    buttons.forEach((b, i) => (b.onclick = () => filter(i)));
    filter(key === "experiments" ? 2 : key === "tools" ? 1 : 0);
    main.insertAdjacentHTML(
      "beforeend",
      /* HTML */ `<section class="feature">
        <h2><a href="#reading-room">The Reading Room</a></h2>
        <a class="browse" href="#reading-room">Browse the library →</a>
      </section>`,
    );
    main.append(entry(articles[0]));
    main.insertAdjacentHTML(
      "beforeend",
      /* HTML */ ` <section class="feature">
          <h2><a href="#journal">Journal</a></h2>
          <a class="browse" href="#journal">Search the archive →</a>
        </section>
        <a class="dispatch" href="#journal/${posts[0].slug}"
          ><small>Latest · ${posts[0].category}</small>
          <h3>${posts[0].title} <span aria-hidden="true">↗</span></h3>
          <p>${posts[0].summary}</p></a
        >`,
    );
    const walls = example(),
      result = solve(W, H, S, F, walls, true);
    $(".maze").innerHTML =
      '<div class="board" aria-hidden="true">' +
      Array.from(
        { length: W * H },
        (_, i) =>
          '<i class="' + cell(i, S, F, walls, result.order, result.path) + '"></i>',
      ).join("") +
      "</div>";
    $(".clocks").innerHTML = ["America/New_York", "Europe/London", "Asia/Tokyo"]
      .map((z) => {
        const t = local(z, Date.UTC(2026, 6, 1, 14));
        const [h, m] = t.time.split(":").map(Number);
        return (
          '<div aria-hidden="true"><div class="face" style="--hour:' +
          (30 * h + m / 2) +
          'deg"></div>' +
          z.split("/")[1].replace("_", " ") +
          "<b>" +
          t.time +
          "</b></div>"
        );
      })
      .join("");
  }
  document.title =
    key === "home" || $(".hero") ? "dot — The Dot Lab" : $("h1").textContent + " — dot";
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (["projects", "experiments", "tools"].includes(key)) $(".bar").scrollIntoView();
}
window.onhashchange = route;
$("nav").onclick = (e) => {
  if (e.target.hash === location.hash) route();
};
const zones = (
  "Africa/Cairo Africa/Johannesburg Africa/Lagos Africa/Nairobi America/Chicago " +
  "America/Denver America/Los_Angeles America/Mexico_City America/New_York " +
  "America/Sao_Paulo America/St_Johns America/Toronto America/Vancouver " +
  "Asia/Bangkok Asia/Dubai Asia/Hong_Kong Asia/Kathmandu Asia/Kolkata " +
  "Asia/Seoul Asia/Shanghai Asia/Singapore Asia/Tokyo Australia/Adelaide " +
  "Australia/Sydney Europe/Berlin Europe/Lisbon Europe/London Europe/Paris " +
  "Pacific/Auckland Pacific/Honolulu"
).split(" ");
const name = (z) => z.split("/")[1].replaceAll("_", " ");
function atlas() {
  page(
    "Time Atlas",
    "Move the UTC slider to compare local times. Each green band marks working " +
      "hours from 09:00 to 17:00. Remove a city to see how the overlap changes.",
    "tools",
    "Tools",
  );
  main.insertAdjacentHTML(
    "beforeend",
    /* HTML */ `<div class="row">
        <label>UTC date <input type="date" min="2000-01-01" max="2099-12-31" /></label>
        <button id="now">Now</button>
        <select aria-label="Choose city"></select>
        <button id="add">Add city</button>
      </div>
      <section class="panel">
        <h2 id="clock"></h2>
        <input aria-label="UTC time" type="range" min="0" max="1439" />
        <div class="ticks">00<span>06</span><span>12</span><span>18</span>24</div>
        <div id="cities"></div>
        <p id="overlap" role="status"></p>
      </section>`,
  );
  const date = $("[type=date]"),
    range = $("[type=range]"),
    select = $("select");
  let active = ["America/New_York", "Europe/London", "Asia/Tokyo"],
    live = true;
  function rebuild() {
    if (!date.value || !date.validity.valid) {
      range.disabled = true;
      $("#clock").textContent = "";
      $("#cities").replaceChildren();
      $("#overlap").textContent = "Choose a valid date from 2000 to 2099.";
      return;
    }
    range.disabled = false;
    const start = date.valueAsNumber;
    select.replaceChildren(
      ...zones
        .filter((z) => !active.includes(z))
        .sort((a, b) => name(a).localeCompare(name(b)))
        .map((z) => new Option(name(z), z)),
    );
    $("#add").disabled = !select.length;
    const shared = Array(96).fill(true);
    $("#cities").innerHTML = active
      .map((z, j) => {
        const work = slots(z, start);
        work.forEach((v, i) => (shared[i] &&= v));
        return (
          '<article><div class="row"><strong>' +
          name(z) +
          '</strong><b></b><button aria-label="Remove ' +
          name(z) +
          '" ' +
          (active.length === 1 ? "disabled" : "") +
          '>×</button></div><div class="strip" aria-hidden="true">' +
          work.map((v) => '<i class="' + (v ? "work" : "") + '"></i>').join("") +
          "</div></article>"
        );
      })
      .join("");
    const windows = [];
    for (let i = 0; i < 96; i++)
      if (shared[i]) {
        const from = i;
        while (shared[i]) i++;
        windows.push(formatMinutes(from * 15) + "–" + formatMinutes(i * 15));
      }
    $("#overlap").textContent =
      (active.length === 1 ? "Working hours" : "Shared hours") +
      " · " +
      (windows.length ? windows.join(", ") + " UTC" : "No overlap on this UTC date");
    document.querySelectorAll("article button").forEach(
      (b, i) =>
        (b.onclick = () => {
          active.splice(i, 1);
          rebuild();
          select.focus();
        }),
    );
    update();
  }
  function update() {
    const min = +range.value;
    const text = formatMinutes(min) + " UTC";
    $("#clock").textContent = text + (live ? " · Live" : "");
    range.setAttribute("aria-valuetext", text);
    $("#cities").style.setProperty("--pos", min / 14.4 + "%");
    document.querySelectorAll("article b").forEach((b, i) => {
      const t = local(active[i], date.valueAsNumber + min * 60000);
      b.textContent =
        t.time + " · " + t.date + " · " + t.offset + (t.work ? " · Working" : " · Off");
    });
  }
  function now() {
    live = true;
    const d = new Date();
    const changed = date.value !== d.toISOString().slice(0, 10);
    date.value = d.toISOString().slice(0, 10);
    range.value = d.getUTCHours() * 60 + d.getUTCMinutes();
    if (changed || !$("article")) rebuild();
    else update();
  }
  $("#now").onclick = now;
  date.oninput = () => {
    live = false;
    rebuild();
  };
  range.oninput = () => {
    live = false;
    update();
  };
  $("#add").onclick = () => {
    if (select.value) {
      active.push(select.value);
      rebuild();
    }
  };
  now();
  timer = setInterval(() => {
    if (live) now();
  }, 1000);
}
function cell(i, s, f, walls, seen, path) {
  return i === s
    ? "start"
    : i === f
      ? "finish"
      : walls.has(i)
        ? "wall"
        : path.includes(i)
          ? "path"
          : seen.includes(i)
            ? "seen"
            : "empty";
}
function playground() {
  page(
    "Pathfinding Playground",
    "Press Play to compare how many squares A* and Dijkstra explore. Draw a wall " +
      "and try again. Each move costs one step, horizontally or vertically.",
    "experiments",
    "Experiments",
  );
  main.insertAdjacentHTML(
    "beforeend",
    /* HTML */ `<div class="row modes">
        ${["Wall", "Erase", "Start", "Finish"]
          .map((m) => "<button>" + m + "</button>")
          .join("")}
      </div>
      <div class="game">
        <div>
          <div class="board" role="group" aria-label="Route grid"></div>
          <div class="row legend">
            <i class="seen"></i>Expanded <i class="path"></i>Route
            <i class="wall"></i>Wall
          </div>
          <p>
            Drag to paint or use arrow keys and Space. S starts the route and F finishes
            it. A* estimates the remaining steps using Manhattan distance.
          </p>
        </div>
        <div>
          <label
            >Animate
            <select id="algo">
              <option>A*</option>
              <option>Dijkstra</option>
            </select></label
          >
          <div class="row">
            <button id="play" class="primary">Play</button>
            <button id="step">Step</button>
            <button id="reset">Reset</button>
          </div>
          <label
            >Speed
            <select id="speed">
              <option value="200">Slow</option>
              <option selected value="60">Normal</option>
              <option value="12">Fast</option>
            </select></label
          >
          <p id="status" role="status"></p>
          <table>
            <caption>
              Final comparison
            </caption>
            <thead>
              <tr>
                <th>Search</th>
                <th>Expanded</th>
                <th>Steps</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
          <div class="row">
            <button id="clear">Clear walls</button>
            <button id="example">Example</button>
          </div>
        </div>
      </div>`,
  );
  const board = $(".board"),
    play = $("#play"),
    algo = $("#algo"),
    speed = $("#speed"),
    modes = [...document.querySelectorAll(".modes button")];
  let s = S,
    f = F,
    walls = example(),
    tool = 0,
    results,
    n = 0,
    running = false,
    drag,
    last;
  const cells = Array.from({ length: W * H }, (_, i) => {
    const b = document.createElement("button");
    b.tabIndex = i === s ? 0 : -1;
    b.onclick = (e) => {
      if (!e.detail) edit(i);
    };
    b.onkeydown = (e) => {
      const j =
        i + ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -W, ArrowDown: W }[e.key] ?? 0);
      if (j === i) return;
      e.preventDefault();
      if (!cells[j] || (Math.abs(j - i) === 1 && Math.floor(i / W) !== Math.floor(j / W)))
        return;
      b.tabIndex = -1;
      cells[j].tabIndex = 0;
      cells[j].focus();
    };
    board.append(b);
    return b;
  });
  function mode(i) {
    tool = i;
    modes.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  }
  modes.forEach((b, i) => (b.onclick = () => mode(i)));
  mode(0);
  function render() {
    const { order, path } = results[algo.selectedIndex],
      done = n === order.length,
      seen = order.slice(0, n);
    if (done) stop();
    cells.forEach((b, i) => {
      const c = cell(i, s, f, walls, seen, done ? path : []);
      if (c === b.className) return;
      b.className = c;
      b.textContent = i === s ? "S" : i === f ? "F" : "";
      b.setAttribute(
        "aria-label",
        "Row " + (Math.floor(i / W) + 1) + ", column " + ((i % W) + 1) + ", " + c,
      );
    });
    play.textContent = running ? "Pause" : done ? "Replay" : "Play";
    $("#step").disabled = done;
    $("#status").textContent = done
      ? (path.length ? "Shortest route · " + (path.length - 1) + " steps" : "No path") +
        " · " +
        n +
        " expanded"
      : n + " cells expanded";
    $("tbody").innerHTML = results
      .map(
        ({ order, path }, i) =>
          "<tr><th>" +
          (i ? "Dijkstra" : "A*") +
          "</th><td>" +
          (done ? order.length : "—") +
          "</td><td>" +
          (done ? (path.length ? path.length - 1 : "No path") : "—") +
          "</td></tr>",
      )
      .join("");
  }
  function stop() {
    clearInterval(timer);
    running = false;
  }
  function reset() {
    stop();
    n = 0;
    results = [true, false].map((a) => solve(W, H, s, f, walls, a));
    render();
  }
  function edit(i) {
    if (tool === 2 && i !== f) s = i;
    if (tool === 3 && i !== s) f = i;
    if (!tool && i !== s && i !== f) walls.add(i);
    else walls.delete(i);
    reset();
  }
  function paint(e) {
    const i = cells.indexOf(document.elementFromPoint(e.clientX, e.clientY));
    if (i < 0) return;
    if (last != null && tool < 2) {
      const dx = (i % W) - (last % W),
        dy = Math.floor(i / W) - Math.floor(last / W),
        steps = Math.max(Math.abs(dx), Math.abs(dy));
      for (let j = 1; j < steps; j++)
        edit(last + Math.round((dx * j) / steps) + W * Math.round((dy * j) / steps));
    }
    if (last !== i) edit(i);
    last = i;
  }
  board.onpointerdown = (e) => {
    if (e.button || !e.isPrimary) return;
    drag = e.pointerId;
    board.setPointerCapture(drag);
    last = null;
    paint(e);
  };
  board.onpointermove = (e) => {
    if (e.pointerId === drag && tool < 2) paint(e);
  };
  board.onlostpointercapture = () => (drag = null);
  function step() {
    n++;
    render();
  }
  function run() {
    stop();
    running = true;
    timer = setInterval(step, +speed.value);
    render();
  }
  play.onclick = () => {
    if (running) {
      stop();
      render();
    } else {
      if ($("#step").disabled) n = 0;
      run();
    }
  };
  speed.onchange = () => {
    if (running) run();
  };
  $("#step").onclick = () => {
    stop();
    step();
  };
  $("#reset").onclick = algo.onchange = reset;
  $("#clear").onclick = () => {
    walls.clear();
    reset();
  };
  $("#example").onclick = () => {
    s = S;
    f = F;
    walls = example();
    reset();
  };
  reset();
}
route();
