import mosaic from "./mosaic.json";
import memory from "./memory.json";
import mosaicURL from "./mosaic.json?url&no-inline";
import memoryURL from "./memory.json?url&no-inline";
import { candidates, score } from "./core.js";

const entries = Object.entries;
const keys = Object.keys;
const roster = (ids) =>
  entries(mosaic.roster)
    .map(
      ([id, attrs]) =>
        `<div class="${ids.includes(id) ? "match" : ""}"><b>${ids.includes(id) ? "●" : "○"} ${id}</b>${attrs.join(" · ")}</div>`,
    )
    .join("");
export function dots() {
  return [0, 1, 2]
    .map(
      (i) =>
        `<div><b>${4 >> i}</b>${keys(mosaic.roster)
          .map(
            (id) =>
              `<i class="${mosaic.runs[i].response.N1.includes(id) ? "on" : ""}"></i>`,
          )
          .join("")}</div>`,
    )
    .join("");
}
const summary = memory.runs.map((run) => score(memory, run));
export function strips() {
  return summary
    .map(
      ({ rows }, i) =>
        `<div><b>${memory.runs[i].name}</b>${rows.map((r) => `<i class="${r.state}"></i>`).join("")}</div>`,
    )
    .join("");
}
function notes(url, count) {
  return `<p>Dot Lab · AI-authored · Synthetic data</p><p>${count} fresh, isolated assistant calls, one batch per condition. No tools. The inherited default model’s exact ID is unknown. The download includes reconstructed prompts with normalised formatting, recorded JSON responses, reference answers and scoring rules.</p>
    <a href="${url}" download>Download the study data (JSON) ↓</a>`;
}
export function mosaicStudy(root) {
  root.innerHTML = `<div class="actions"><label>Fictional note<select>${keys(
    mosaic.notes,
  )
    .map((n) => `<option>${n}</option>`)
    .join("")}</select></label>
    <button>Reset</button></div>
    <div class="split"><div><h2>Recorded replay</h2>
    <label>Fragments shared<input type="range" min="1" max="3" value="1"></label>
    <label><input type="checkbox" id="simulate">Try a different combination</label>
    <fieldset hidden><legend>Simulation · exact filters</legend>${mosaic.attributes.map((a) => `<label><input type="checkbox">${a}</label>`).join("")}</fieldset>
    <blockquote></blockquote></div>
    <div class="panel"><div role="status"></div><div class="roster"></div></div></div>
    <div class="prose"><h2>Eight notes, three calls</h2>
    <p>We wrote eight fictional roster entries, one for every combination of workplace, shift and transport. Each note refers to one entry. We asked for every consistent ID, without assuming a one-to-one allocation. Each fresh call saw all eight notes with one more fragment per note. No previous conversation carried over.</p>
    <p>The recorded sets matched the answer key for all eight notes at every stage. Each row summarises one batch of eight notes. A single remaining candidate means a unique match within this roster.</p>
    <table><thead><tr><th>Clues</th><th>Mean size</th><th>Unique</th><th>Tie draw</th></tr></thead><tbody>
    ${mosaic.runs
      .map(({ stage, response }) => {
        const sizes = Object.values(response).map((v) => v.length);
        return `<tr><th>${stage}</th><td>${sizes.reduce((a, b) => a + b) / 8}</td><td>${sizes.filter((n) => n === 1).length}/8</td><td>${(sizes.reduce((s, n) => s + 1 / n, 0) * 100) / 8}%</td></tr>`;
      })
      .join("")}</tbody></table>
    <p>“Tie draw” is the theoretical chance of drawing the correct ID uniformly from the returned set. Drawing from the whole roster gives 12.5%. We never asked for a single guess.</p>
    <h2>Why the last clue matters</h2>
    <p>A bicycle hardly singles anyone out. But if two people fit the workplace and shift and only one cycles, the commute resolves the tie. Switch to simulation and remove the shift. The dots now come from filtering the known attributes directly, without a model.</p>
    <p>The clean split was built into the roster. These are three calls, not 24 independent trials. Exact intersection gets the same results once the clues are classified. Three batched calls show neither an advantage over that method nor the chances of identifying a real person. Real rosters can be incomplete and clues ambiguous.</p>
    <p>Narayanan and Shmatikov studied <a href="https://arxiv.org/abs/cs/0610105">linkage using auxiliary information about film ratings</a>. A different question, where fragments travel during a task, motivates Ngong and colleagues’ <a href="https://arxiv.org/abs/2603.04902">AgentSCOPE</a>. Before sharing another detail, consider what the recipient already knows.</p>
    ${notes(mosaicURL, "Three")}</div>`;
  const pick = root.querySelector("select"),
    slider = root.querySelector("input"),
    custom = root.querySelector("#simulate"),
    group = root.querySelector("fieldset");
  const boxes = [...group.querySelectorAll("input")];
  function draw() {
    const note = pick.value,
      step = +slider.value;
    group.hidden = !custom.checked;
    slider.disabled = custom.checked;
    root.querySelector("h2").textContent = custom.checked
      ? "Deterministic simulation"
      : "Recorded replay · " + step + " / 3";
    if (!custom.checked) boxes.forEach((b, i) => (b.checked = i < step));
    const mask = boxes.map((b) => b.checked);
    const ids = custom.checked
      ? candidates(mosaic, note, mask)
      : mosaic.runs[step - 1].response[note];
    root.querySelector("blockquote").textContent =
      mosaic.notes[note].filter((_, i) => mask[i]).join("; ") ||
      "No clues shared";
    root.querySelector("[role=status]").innerHTML =
      `<h2>${ids.length} of 8 fit</h2><p>${ids.join(" · ")}</p>`;
    root.querySelector(".roster").innerHTML = roster(ids);
  }
  root.oninput = draw;
  root.querySelector("button").onclick = () => {
    pick.selectedIndex = 0;
    slider.value = 1;
    custom.checked = false;
    draw();
  };
  draw();
}
export function memoryStudy(root) {
  root.innerHTML = `<div class="actions">${memory.runs.map((r) => `<button>${r.name}</button>`).join("")}<button>Reset</button></div>
    <div class="split"><div><div class="panel"><div class="strips" aria-hidden="true">${strips()}</div>
    <p>Black means correct, outlined means unknown and orange means wrong. Each block represents one field.</p>
    <div role="status"></div></div><h2>Prior record</h2><blockquote></blockquote>
    <details><summary>Common request</summary><p>${memory.request}</p></details></div>
    <div class="answers"></div></div>
    <div class="prose"><h2>What survived the handover?</h2>
    <p>We supplied a fresh assistant with the same three fictional project requests and changed only the prior record. Each response had five fields per project. We asked for structured values only, without generating the finished documents or using persistent memory. We compared typed values exactly against the current instructions. A null was unknown. A different value was wrong. Bytes count only the UTF-8 prior record, including the notice in the no-record condition.</p>
    <p>The full and hand-edited records both yielded 15 correct fields. With one batch per condition we cannot infer equal performance in general. Only the full input contained all three unrelated archive markers. With no history the assistant returned the three project names in the request and left the other twelve fields unknown. That was appropriate restraint.</p>
    <p>The deliberately stale record shows how a handover can fail. It lost three restrictions and preserved two superseded decisions. The assistant returned XLSX and Thursday where the work now required a Markdown table and Friday. Ten fields survived, three were unknown and two looked plausible but were wrong.</p>
    <h2>Keep corrections with the decision</h2>
    <p>When replacing a long history, check changed deadlines, formats and exclusions against the source. A shorter record can preserve the answers, but an obsolete date can look just as authoritative as a current one. If a restriction is missing, pause before acting.</p>
    <p>We hand-picked the correct details for the curated record and constructed the stale one to expose a failure mode. Marker counts show input content only. These calls measured structured retrieval from supplied text. They cannot establish failure rates, automatic summarisation quality, long-term recall or the quality of finished work.</p>
    <p>For a broader evaluation across chat histories, Wu and colleagues’ <a href="https://arxiv.org/abs/2410.10813">LongMemEval</a> covers knowledge updates and abstention among five memory abilities.</p>
    ${notes(memoryURL, "Four")}</div>`;
  const buttons = [...root.querySelectorAll("button")];
  function draw(i) {
    const { counts, rows, markers, bytes } = summary[i];
    buttons
      .slice(0, 4)
      .forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    root
      .querySelectorAll(".strips div")
      .forEach((d, j) => d.classList.toggle("selected", i === j));
    root.querySelector("[role=status]").innerHTML =
      `<h2>${counts[0]}/15 correct</h2><p>${counts[1]} unknown · ${counts[2]} wrong<br>${bytes} bytes · ${markers}/3 markers in input</p>`;
    root.querySelector("blockquote").textContent = memory.runs[i].record;
    root.querySelector(".answers").innerHTML = keys(memory.truth)
      .map(
        (task) => `<h2>${task} · ${memory.truth[task].project}</h2>
      ${rows
        .filter((r) => r.task === task)
        .map(
          (r) =>
            `<div class="${r.state}"><b>${r.field.replaceAll("_", " ")}</b><div>${r.value ?? "Unknown"}<br><small>${r.state === "Correct" ? "✓ Correct" : (r.state === "Wrong" ? "× Wrong" : "? Unknown") + " · expected " + r.expected}</small></div></div>`,
        )
        .join("")}`,
      )
      .join("");
  }
  buttons.forEach((b, i) => (b.onclick = () => draw(i % 4)));
  draw(0);
}
