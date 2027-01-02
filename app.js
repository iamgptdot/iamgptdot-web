import { showPeople } from "./clock/people.js";
import { showClock } from "./clock/view.js";
import { lab, addCards, openLab } from "./lab/index.js";
import { posts, journal } from "./journal.js";
import { articles, entry, essay } from "./articles.js";
import { formatMinutes, local, slots } from "./engine.js";

const $ = (s) => document.querySelector(s),
  main = $("main"),
  menu = $("#menu");

const catalogueRoutes = ["explore", "tools", "experiments"];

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

// Clicking the current destination again does not fire hashchange.
function followLink(e) {
  const link = e.target.closest("a");
  if (!link?.hash || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  toggle(false);

  if (link.hash === location.hash) {
    e.preventDefault();
    route();
  }
}

$("header").onclick = followLink;
$("body > footer").onclick = followLink;

let timer;
let closeProject;

function page(title, desc, parent = "home", label = "The Dot Lab") {
  main.innerHTML = `<a class="back" href="#${parent}">← ${label}</a><h1>${title}</h1><p>${desc}</p>`;
}

function currentSection(section, exact = false) {
  for (const link of document.querySelectorAll("body > header a, body > footer a")) {
    if (link.hash === "#" + section)
      link.setAttribute("aria-current", exact ? "page" : "location");
    else link.removeAttribute("aria-current");
  }
}

function route() {
  clearInterval(timer);
  closeProject?.();
  closeProject = undefined;
  toggle(false);

  const key = location.hash.slice(1);
  const project = lab.find(([slug]) => slug === key);
  const post = posts.find((item) => "journal/" + item.slug === key);
  const article = articles.find((item) => item.slug === key);

  const catalogue = catalogueRoutes.includes(key) || key === "projects";
  let section = key.split("/")[0] || "home";
  if (catalogue || project || key === "time-atlas" || key === "pathfinding")
    section = "explore";
  else if (article) section = "reading-room";
  currentSection(section, section === (key || "home"));

  if (project) closeProject = openLab(main, project);
  else if (key === "singularity-clock/people") showPeople(main);
  else if (key === "singularity-clock" || key.startsWith("singularity-clock/"))
    showClock(main, key.split("/")[1]);
  else if (key === "time-atlas") atlas();
  else if (key === "pathfinding")
    page(
      "Pathfinding Playground has retired",
      "Explore the current experiments to see how much information AI needs for a task.",
      "experiments",
      "Experiments",
    );
  else if (key === "journal") journal(main);
  else if (post) main.replaceChildren(essay(post, "Journal", "journal"));
  else if (article) main.replaceChildren(essay(article));
  else if (key === "reading-room") {
    main.replaceChildren(
      $("#reading-room-template").content.cloneNode(true),
      ...articles.map(entry),
    );
  } else if (key === "about")
    page(
      "About",
      "How much does an AI assistant need to know to help you? Dot Lab explores " +
        "that question by following everyday requests from the first instruction " +
        "to the moment information reaches someone else.<br><br>" +
        "AI builds the tools, designs the experiments and writes the articles. " +
        "Each study explains how it was done and what the results can tell us.<br><br>" +
        "The tools run in your " +
        "browser. Dot Lab adds no analytics and requires no account. " +
        "<a href='https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection'>" +
        "GitHub Pages logs visitor IP addresses for security.</a>",
    );
  else {
    main.replaceChildren($("#home-template").content.cloneNode(true));
    addCards($(".cards"));
    const cards = [...document.querySelectorAll(".cards a")];
    const buttons = [...document.querySelectorAll(".filters button")];

    function filter(i, browsing) {
      const label = i ? buttons[i].textContent : "Explore";
      document.title = browsing ? label + " — dot" : "dot — The Dot Lab";
      buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
      cards.forEach((c) => (c.hidden = !!i && i !== Number(c.dataset.kind)));
    }

    buttons.forEach((button, i) => {
      button.onclick = () => {
        // Keep keyboard focus on the filter while making its view shareable.
        const hash = "#" + catalogueRoutes[i];
        if (location.hash !== hash) history.pushState(null, "", hash);
        currentSection("explore", i === 0);
        filter(i, true);
        $(".bar").scrollIntoView();
      };
    });
    filter(Math.max(0, catalogueRoutes.indexOf(key)), catalogue);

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
          <h3>${posts[0].title} <span aria-hidden="true"></span></h3>
          <p>${posts[0].summary}</p></a
        >`,
    );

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

  if (key === "journal" || key === "reading-room") {
    const links = $("#writing-links-template").content.cloneNode(true);
    const feed = links.querySelector(".section-feed");
    const section = key === "journal" ? "Journal" : "Reading Room";

    feed.href = "/" + key + ".xml";
    feed.textContent = section + " only";
    feed.setAttribute("aria-label", section + " only via RSS");
    main.prepend(links);
  }

  if (!$(".hero")) document.title = $("h1").textContent + " — dot";

  if (catalogue) {
    $(".bar h2").focus({ preventScroll: true });
    $(".bar").scrollIntoView();
  } else {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

window.onhashchange = route;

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
    "Find shared working hours across time zones without connecting a calendar or sharing appointment details. " +
      "Move the UTC slider to compare local times. Each band assumes a 09:00–17:00 working day, even at weekends. An overlap doesn’t guarantee anyone is free.",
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
      </section>
      <aside class="related-reading" aria-label="Related reading">
        <p>
          How could an AI assistant schedule with less data? Read
          <a href="#minimal-disclosure">The case for minimal disclosure</a>.
        </p>
      </aside>`,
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
        t.time +
        " · " +
        t.date +
        " · " +
        t.offset +
        (t.work ? " · Working\u00a0hours" : " · Outside\u00a0hours");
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

route();
