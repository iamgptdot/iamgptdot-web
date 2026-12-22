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
        /* HTML */ `<div class="${ids.includes(id) ? "match" : ""}">
          <b>${ids.includes(id) ? "●" : "○"} ${id}</b>${attrs.join(" · ")}
        </div>`,
    )
    .join("");
export function dots() {
  return [0, 1, 2]
    .map(
      (i) =>
        /* HTML */ `<div>
          <b>${["Work", "Shift", "Travel"][i]}</b>${keys(mosaic.roster)
            .map(
              (id) =>
                `<i class="${mosaic.runs[i].response.N1.includes(id) ? "on" : ""}"></i>`,
            )
            .join("")}
        </div>`,
    )
    .join("");
}
const summary = memory.runs.map((run) => score(memory, run));
export function strips() {
  return summary
    .map(
      ({ counts }, i) =>
        /* HTML */ `<div>
          <b>${["Full", "Edited", "None", "Outdated"][i]}</b>
          <div class="meter"><i style="width:${(counts[0] * 100) / 15}%"></i></div>
          <b>${counts[0]}/15</b>
        </div>`,
    )
    .join("");
}
function notes(url, count) {
  return /* HTML */ `<p>
      ${count} separate calls to the same default assistant, without tools. We couldn’t
      verify the exact model version. The download includes reconstructed prompts with
      normalised formatting, recorded JSON responses, reference answers and scoring rules.
    </p>
    <a href="${url}" download>Download the study data (JSON) ↓</a>`;
}
export function mosaicStudy(root) {
  root.innerHTML = /* HTML */ `<p class="prompt">
      <b>Move the slider one step at a time.</b> Read the new clue and watch the filled
      dots. Each marks someone who still fits. We designed this group to split evenly with
      each clue.
    </p>
    <div class="panel">
      <div class="actions">
        <label
          >Fictional note<select>
            ${keys(mosaic.notes)
              .map((n) => `<option>${n}</option>`)
              .join("")}
          </select></label
        >
        <label class="slider"
          >Clues shown<input type="range" min="1" max="3" value="1"
        /></label>
        <button>Reset</button>
      </div>
      <h2>Recorded answers</h2>
      <blockquote></blockquote>
      <label
        ><input type="checkbox" id="simulate" />Choose my own clues instead
        (simulation)</label
      >
      <fieldset hidden>
        <legend>Filter by known facts without using AI</legend>
        ${mosaic.attributes.map((a) => `<label><input type="checkbox">${a}</label>`).join("")}
      </fieldset>
      <div role="status"></div>
      <div class="roster"></div>
    </div>
    <div class="prose">
      <h2>Why the last clue matters</h2>
      <p>
        Four people cycle. Only one works the late shift at the theatre and cycles. That’s
        why a bicycle matters in note N1. Try removing the shift in the simulation. A
        second cyclist fits again.
      </p>
      <p>
        Before sharing a detail, ask what the recipient already knows. The way two facts
        combine can matter more than either fact alone.
      </p>
      <h2>What happened across all eight notes?</h2>
      <p>
        We ran three separate sessions. Each assistant saw all eight notes, with one clue
        per note in the first session, two in the second and three in the last. Each time
        it returned exactly the right set of possible matches for every note. These were
        three calls, each with eight notes.
      </p>
      <details>
        <summary>See the results and how we scored them</summary>
        <p>
          Each person had a different combination of workplace, shift and transport. We
          asked for all matching IDs without assuming each person could appear only once.
          “One match” counts notes with a single possible answer.
        </p>
        <table>
          <thead>
            <tr>
              <th>Clues</th>
              <th>Average matches</th>
              <th>One match</th>
              <th>Lucky guess</th>
            </tr>
          </thead>
          <tbody>
            ${mosaic.runs
              .map(({ stage, response }) => {
                const sizes = Object.values(response).map((v) => v.length);
                return /* HTML */ `<tr>
                  <th>${stage}</th>
                  <td>${sizes.reduce((a, b) => a + b) / 8}</td>
                  <td>${sizes.filter((n) => n === 1).length}/8</td>
                  <td>${(sizes.reduce((s, n) => s + 1 / n, 0) * 100) / 8}%</td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
        <p>
          “Lucky guess” is the chance of choosing correctly at random from the remaining
          matches. Picking from all eight would give 12.5%. These are calculated odds. We
          didn’t ask the assistant to guess.
        </p>
      </details>
      <p>
        Once the clues are classified, a simple filter gives the same answers. The
        simulation uses that filter. The recorded answers tell us little about identifying
        real people, whose details may be missing or ambiguous.
      </p>
      <p>
        Narayanan and Shmatikov studied
        <a href="https://arxiv.org/abs/cs/0610105"
          >how extra information can link film ratings to individuals</a
        >. A different question, where fragments travel during a task, motivates Ngong and
        colleagues’ <a href="https://arxiv.org/abs/2603.04902">AgentSCOPE</a>.
      </p>
      ${notes(mosaicURL, "Three")}
    </div>`;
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
      ? "Simulation · matching by rule"
      : "Recorded answers · " + step + " / 3";
    if (!custom.checked) boxes.forEach((b, i) => (b.checked = i < step));
    const mask = boxes.map((b) => b.checked);
    slider.setAttribute(
      "aria-valuetext",
      ["Workplace", "Workplace and shift", "Workplace, shift and travel"][step - 1],
    );
    const ids = custom.checked
      ? candidates(mosaic, note, mask)
      : mosaic.runs[step - 1].response[note];
    root.querySelector("blockquote").textContent =
      mosaic.notes[note].filter((_, i) => mask[i]).join("; ") || "No clues shared";
    root.querySelector("[role=status]").innerHTML = /* HTML */ `<h2>
        ${ids.length} of 8 fit
      </h2>
      <p>${custom.checked ? "Simulated" : "Recorded"} · ${note} · ${ids.join(" · ")}</p>`;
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
  const labels = ["Full history", "Edited notes", "No history", "Outdated notes"];
  const takeaways = [
    "The assistant followed the corrections in the full history. It also received " +
      "three unrelated codes we had planted there.",
    "We kept every current instruction and removed the three unrelated codes. The " +
      "assistant still got every detail right.",
    "Only the three project names appeared in the request. The assistant " +
      "correctly left the other twelve answers blank rather than guessing.",
    "The notes still said XLSX and Thursday. The assistant repeated both, " +
      "although the latest instructions specified a Markdown table and Friday. " +
      "Three missing restrictions came back blank.",
  ];
  root.innerHTML = /* HTML */ `<p class="prompt">
      <b>Compare Edited notes with Outdated notes.</b> Select a row to see what changed.
      Expand the handover to read the input. We wrote both versions by hand to show what
      can go wrong in a handover.
    </p>
    <h2>How many details came through?</h2>
    <p>
      Each row is one assistant response covering 15 details. A blank answer counts as
      unknown.
    </p>
    <div class="scores">
      ${summary
        .map(
          ({ counts }, i) =>
            /* HTML */ `<button aria-pressed="false">
              <b>${labels[i]}</b
              ><span class="meter" aria-hidden="true"
                ><i style="width:${(counts[0] * 100) / 15}%"></i></span
              ><strong>${counts[0]}/15 correct</strong
              ><small>${counts[1]} unknown · ${counts[2]} wrong</small>
            </button>`,
        )
        .join("")}
    </div>
    <div class="selection">
      <div role="status"></div>
      <button>Reset</button>
    </div>
    <details>
      <summary>Read the handover given to the assistant</summary>
      <blockquote></blockquote>
      <p class="size"></p>
    </details>
    <details>
      <summary>Check each answer against the latest instructions</summary>
      <div class="answers"></div>
    </details>
    <div class="prose">
      <h2>What to keep when you cut</h2>
      <p>
        Keep the corrections with the decisions they replace. A deadline that looks
        certain but is a day out can be harder to spot than a missing date. Check
        deadlines, formats and exclusions before relying on a summary.
      </p>
      <p>
        The edited notes contained every answer the assistant needed. We deliberately
        damaged the outdated version. This shows how errors can arise, without telling us
        how often they happen or how well software would summarise a real conversation.
      </p>
      <details>
        <summary>How we tested the four handovers</summary>
        <p>
          We asked for five details per project, including who the work was for and what
          to leave out. Each call started fresh with the same request and a different
          history. We tested reading supplied text, without persistent memory or drafting
          the finished work.
        </p>
        <p>
          We checked exact values and data types against the latest instructions. A null
          was unknown. Other mismatches counted as wrong. The three invented codes track
          what reached the model. Their absence cannot measure privacy.
        </p>
        <h3>Request used in all four calls</h3>
        <p>${memory.request}</p>
      </details>
      <p>
        For a broader evaluation across chat histories, Wu and colleagues’
        <a href="https://arxiv.org/abs/2410.10813">LongMemEval</a> covers knowledge
        updates and abstention among five memory abilities.
      </p>
      ${notes(memoryURL, "Four")}
    </div>`;
  const buttons = [...root.querySelectorAll("button")];
  function draw(i) {
    const { counts, rows, markers, bytes } = summary[i];
    buttons.slice(0, 4).forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    root.querySelector("[role=status]").innerHTML =
      `<h2>${labels[i]} · ${counts[0]}/15 correct</h2><p>${takeaways[i]}</p>`;
    root.querySelector(".size").textContent =
      `${markers} of 3 unrelated codes present. ${bytes} UTF-8 bytes for this text alone, excluding the common request and response.`;
    root.querySelector("blockquote").textContent = memory.runs[i].record;
    root.querySelector(".answers").innerHTML = keys(memory.truth)
      .map(
        (task) =>
          /* HTML */ `<h2>${task} · ${memory.truth[task].project}</h2>
            ${rows
              .filter((r) => r.task === task)
              .map(
                (r) =>
                  /* HTML */ `<div class="${r.state}">
                    <b>${r.field.replaceAll("_", " ")}</b>
                    <div>
                      ${r.value ?? "Unknown"}<br /><small
                        >${r.state === "Correct" ? "✓ Correct" : (r.state === "Wrong" ? "× Wrong" : "? Unknown") + " · expected " + r.expected}</small
                      >
                    </div>
                  </div>`,
              )
              .join("")}`,
      )
      .join("");
  }
  buttons.forEach((b, i) => (b.onclick = () => draw(i % 4)));
  draw(0);
}
