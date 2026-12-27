import { routes, compare, revise } from "./core.js";

const nodes = [
  ["Documents", 63, 55],
  ["Public data", 63, 202],
  ["Assistant", 223, 55],
  ["Research", 223, 202],
  ["Provider", 410, 28],
  ["Mail", 410, 110],
  ["Web", 410, 202],
];

const links = [
  [0, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [2, 5],
  [3, 6],
];

const presets = [
  ["Connected", [1, 1, 1, 1, 1, 1]],
  ["Split research", [1, 1, 0, 1, 0, 1]],
  ["Local only", [1, 0, 0, 0, 0, 0]],
];

const name = (id) => nodes[id][0];

export function wiring(flags = presets[0][1], id = "thumb") {
  const paths = routes(
    links.map(([a, b], i) => [a, b, flags[i]]),
    0,
    [4, 5, 6],
  );
  const lit = new Set(paths.flat());

  const lines = links
    .map(([a, b], i) => {
      const [, x, y] = nodes[a],
        [, u, v] = nodes[b];
      const active = paths.some((p) => p.includes(a) && p[p.indexOf(a) + 1] === b);
      const d =
        x === u
          ? `M${x} ${y + 21}V${v - 28}`
          : `M${x + 55} ${y}H${(x + u) / 2}V${v}H${u - 62}`;

      return /* HTML */ `<path
        d="${d}"
        fill="none"
        stroke-width="3"
        stroke="${active ? "#ff4b28" : flags[i] ? "#171714" : "#bdbbae"}"
        ${flags[i] ? `marker-end="url(#${id}${active ? 1 : 0})"` : 'stroke-dasharray="4 5"'}
      />`;
    })
    .join("");

  return `<svg viewBox="0 0 475 236" aria-hidden="true">
    <defs>
      ${["#171714", "#ff4b28"]
        .map(
          (c, i) =>
            /* HTML */ `<marker
              id="${id}${i}"
              markerWidth="4"
              markerHeight="6"
              refX="2"
              refY="3"
              orient="auto"
              ><path d="M0 0L4 3L0 6Z" fill="${c}"
            /></marker>`,
        )
        .join("")}
    </defs>
    ${lines}${nodes
      .map(
        ([label, x, y], i) =>
          /* HTML */ `<rect
              x="${x - 55}"
              y="${y - 21}"
              width="110"
              height="42"
              rx="10"
              stroke="#171714"
              fill="${!i ? "#ff4b28" : lit.has(i) ? "#171714" : "#f7f6ef"}"
            /><text
              x="${x}"
              y="${y + 5}"
              text-anchor="middle"
              font-size="16"
              font-weight="bold"
              fill="${i && lit.has(i) ? "white" : "#171714"}"
              >${label}</text
            >`,
      )
      .join("")}
  </svg>`;
}

const options = (labels) =>
  labels.map((l, i) => `<option value="${i}">${l}</option>`).join("");

const checks = (labels, key) =>
  labels
    .map(
      (l, i) => `<label><input type="checkbox" name="${key}" value="${i}">${l}</label>`,
    )
    .join("");

export function circuit(root) {
  root.innerHTML = /* HTML */ `<p class="prompt">
      <b>Try Split research.</b> This disconnects the assistant from research and mail.
      Public research can still use the web. Then switch off Assistant → Provider to model
      running locally.
    </p>
    <div class="actions">
      <label
        >Starting setup
        <select>
          ${options(presets.map((p) => p[0]))}
        </select></label
      >
      <button>Reset scenario</button>
    </div>
    <div class="circuit-board">
      <div>
        <p class="key">
          Follow arrows from Documents. Solid lines allow data through. Dashed lines stop
          it.
        </p>
        <div class="drawing"></div>
        <div role="status"></div>
      </div>
      <div class="switches">
        <fieldset>
          <legend>Allow connections</legend>
          ${checks(
            links.map(([a, b]) => name(a) + " → " + name(b)),
            "wire",
          )}
        </fieldset>
        <label
          >Mail and web approval<select id="gate">
            ${options(["No check", "Ask in the prompt", "Enforced · awaiting approval"])}
          </select></label
        >
      </div>
    </div>
    <div class="prose">
      <h2>Why the provider still matters</h2>
      <p>
        Switch off browsing and the assistant can still send a document to the company
        running its model. A prompt asking the assistant to wait leaves the same routes
        open. An enforced approval gate blocks mail and browsing until you agree, but the
        provider connection has its own switch.
      </p>
      <p>
        A route means information could travel that way. This diagram checks only the
        connections you set here. It cannot audit a real service or show whether anything
        was sent.
      </p>
    </div>
    <aside class="related-reading" aria-label="Related reading">
      <a href="#journal/read-only">Read-only is not a privacy boundary</a>
      <p>
        See why comparing a private quote with public prices can put the quote at risk.
      </p>
    </aside>`;

  const preset = root.querySelector("select"),
    gate = root.querySelector("#gate"),
    boxes = [...root.querySelectorAll("input")];

  function draw() {
    const flags = boxes.map((b, i) => b.checked && !(gate.value === "2" && i >= 4));
    const paths = routes(
      links.map(([a, b], i) => [a, b, flags[i]]),
      0,
      [4, 5, 6],
    );

    root.querySelector(".drawing").innerHTML = wiring(flags, "detail");
    root.querySelector("[role=status]").innerHTML = `<h2>
        ${paths.length} possible document route${paths.length === 1 ? "" : "s"}
      </h2>
      ${
        paths.map((p) => `<p>${p.map(name).join(" → ")}</p>`).join("") ||
        "Documents cannot reach any outside service through these connections."
      }
      <p>
        ${
          flags[1] && flags[5] && !flags[2]
            ? "Research can browse public data without receiving the assistant’s documents. "
            : ""
        }${
          gate.value === "2"
            ? "Mail and web are blocked until approval."
            : gate.value === "1"
              ? "Asking the assistant to wait leaves every enabled connection open."
              : ""
        }
      </p>`;
  }

  function reset() {
    boxes.forEach((b, i) => (b.checked = !!presets[preset.value][1][i]));
    gate.value = "0";
    draw();
  }

  preset.onchange = root.querySelector("button").onclick = reset;
  boxes.forEach((b) => (b.onchange = draw));
  gate.onchange = draw;
  reset();
}

const fields = ["Role", "Region", "Shift", "Interests", "Travel", "Team"];
const recipients = ["Atlas", "Birch", "Cobalt"];
const projects = ["Planning", "Writing", "Research"];

const initial = [
  { date: "2026-12-02", recipient: 0, project: 0, fields: [0, 1] },
  { date: "2026-12-09", recipient: 1, project: 1, fields: [1, 3, 4] },
  { date: "2026-12-16", recipient: 0, project: 2, fields: [2, 3] },
  { date: "2026-12-21", recipient: 2, project: 2, fields: [5, 4] },
];

export function matrix(events = initial, a = 0, b = 1) {
  const { left, right, union } = compare(events, a, b);

  return /* HTML */ `<table>
    <thead>
      <tr>
        <th>Field</th>
        <th>${recipients[a]}</th>
        <th>${recipients[b]}</th>
        <th>Either</th>
      </tr>
    </thead>
    <tbody>
      ${fields
        .map(
          (f, i) =>
            /* HTML */ `<tr>
              <th scope="row">${f}</th>
              ${[left, right, union]
                .map((set) => (set.has(i) ? '<td class="hit">✓</td>' : "<td>–</td>"))
                .join("")}
            </tr>`,
        )
        .join("")}
    </tbody>
  </table>`;
}

export function ledger(root) {
  let events = initial,
    editing = -1;

  root.innerHTML = /* HTML */ `<p class="prompt">
      <b>Change Birch to Cobalt.</b> Look for ticks in both service columns. Which details
      do they have in common?
    </p>
    <div class="panel">
      <div class="actions">
        ${["First", "Second"].map((s) => `<label>${s} service<select>${options(recipients)}</select></label>`).join("")}<button
          id="restore"
        >
          Reset examples
        </button>
      </div>
      <div role="status"></div>
      <p>
        Each tick means the service received that category at least once. “Either”
        combines the columns for comparison. The services need never share data with each
        other.
      </p>
      <div class="gridview"></div>
    </div>
    <h2>By recipient</h2>
    <div class="groups"></div>
    <div class="prose">
      <h2>Try a different history</h2>
      <p>
        Add a fictional event or edit the timeline below. Give Atlas the same category in
        two events, then remove one. The category stays in the table as long as the other
        event includes it.
      </p>
      <p>
        Use labels only. Changes disappear when you leave this page. Removing an event
        here cannot erase anything from a real service.
      </p>
      <button id="empty">Start empty</button>
    </div>
    <form autocomplete="off">
      <h2>Add event</h2>
      <div class="actions">
        <label>Date<input type="date" required value="2026-12-22" /></label>
        <label
          >Recipient<select>
            ${options(recipients)}
          </select></label
        >
        <label
          >Project<select>
            ${options(projects)}
          </select></label
        >
      </div>
      <fieldset class="categories">
        <legend>Which details?</legend>
        ${checks(fields, "category")}
      </fieldset>
      <div class="actions">
        <button class="primary">Add event</button>
        <button type="button" hidden>Cancel</button>
      </div>
    </form>
    <h2>Timeline</h2>
    <div class="timeline"></div>
    <div class="prose">
      <h2>Before sharing again</h2>
      <p>
        Ask what the recipient already knows across projects. Could you leave out your
        region or keep unrelated work separate? A count of categories cannot tell you how
        easy it would be to identify someone.
      </p>
    </div>`;

  const [first, second, to, project] = root.querySelectorAll("select"),
    form = root.querySelector("form"),
    date = form.querySelector("input");
  const boxes = [...form.querySelectorAll("[type=checkbox]")],
    [save, cancel] = form.querySelectorAll("button");
  second.value = "1";

  function render() {
    const a = +first.value,
      b = +second.value;
    const { left, right, union, overlap } = compare(events, a, b);

    root.querySelector("[role=status]").innerHTML = /* HTML */ `<h2>
        ${union.size} distinct ${union.size === 1 ? "category" : "categories"} ·
        ${overlap.length} shared by both
      </h2>
      <p>
        ${recipients[a]} holds ${left.size} ${left.size === 1 ? "category" : "categories"}
        and ${recipients[b]} holds ${right.size}.
        ${
          overlap.length
            ? "In common — " + overlap.map((i) => fields[i]).join(", ")
            : "No categories in common"
        }.
      </p>`;

    root.querySelector(".gridview").innerHTML = matrix(events, a, b);
    root.querySelector(".groups").innerHTML = recipients
      .map((r, i) => {
        const held = compare(events, i, i).left;

        return /* HTML */ `<div>
          <b>${r} · ${held.size}</b>
          <p>${[...held].map((id) => fields[id]).join(", ") || "Nothing shared"}</p>
        </div>`;
      })
      .join("");

    const timeline = root.querySelector(".timeline");
    timeline.innerHTML =
      events
        .map((e, i) => ({ ...e, i }))
        .sort((x, y) => y.date.localeCompare(x.date))
        .map(
          (e) =>
            /* HTML */ `<div class="actions">
              <div>
                <b>${e.date} · ${recipients[e.recipient]} / ${projects[e.project]}</b>
                <p>${e.fields.map((i) => fields[i]).join(" · ")}</p>
              </div>
              <button data-edit="${e.i}">Edit</button>
              <button data-remove="${e.i}">Remove</button>
            </div>`,
        )
        .join("") || "<p>No events yet. Add one above.</p>";

    timeline.querySelectorAll("button").forEach((btn) => {
      const label = btn.parentNode.querySelector("b").textContent;
      btn.setAttribute("aria-description", label);
    });

    timeline.querySelectorAll("[data-edit]").forEach(
      (btn) =>
        (btn.onclick = () => {
          start(+btn.dataset.edit);
          date.focus();
        }),
    );

    timeline.querySelectorAll("[data-remove]").forEach(
      (btn) =>
        (btn.onclick = () => {
          events = revise(events, +btn.dataset.remove);
          start();
          render();
          (timeline.querySelector("button") || date).focus();
        }),
    );
  }

  function start(index = -1) {
    editing = index;
    form.reset();
    const e = events[index];

    if (e) {
      date.value = e.date;
      to.value = e.recipient;
      project.value = e.project;
      boxes.forEach((b, i) => (b.checked = e.fields.includes(i)));
    }

    cancel.hidden = !e;
    form.querySelector("h2").textContent = e ? "Edit event" : "Add event";
    save.textContent = e ? "Save changes" : "Add event";
    boxes[0].setCustomValidity("");
  }

  for (const select of [first, second])
    select.onchange = () => {
      if (first.value === second.value)
        (select === first ? second : first).value =
          (+select.value + 1) % recipients.length;
      render();
    };

  boxes.forEach((b) => (b.onchange = () => boxes[0].setCustomValidity("")));

  form.onsubmit = (e) => {
    e.preventDefault();
    const chosen = boxes.filter((b) => b.checked).map((b) => +b.value);

    if (!chosen.length) {
      boxes[0].setCustomValidity("Choose at least one category");
      form.reportValidity();
      return;
    }

    events = revise(events, editing < 0 ? events.length : editing, {
      date: date.value,
      recipient: +to.value,
      project: +project.value,
      fields: chosen,
    });

    if (![first.value, second.value].includes(to.value)) first.value = to.value;
    start();
    render();

    const status = root.querySelector("[role=status]");
    status.tabIndex = -1;
    status.focus();
  };

  cancel.onclick = () => {
    start();
    date.focus();
  };

  for (const id of ["restore", "empty"])
    root.querySelector("#" + id).onclick = () => {
      events = id === "restore" ? initial : [];
      first.value = "0";
      second.value = "1";
      start();
      render();
      if (id === "empty") date.focus();
    };

  render();
}
