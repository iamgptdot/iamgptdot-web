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
      We made ${count} separate calls to the same assistant without tools. We couldn’t
      verify the exact model version. The download includes reconstructed prompts with
      standardised formatting, recorded responses, reference answers and scoring rules.
    </p>
    <a href="${url}" download>Download the study data (JSON) ↓</a>`;
}

export function mosaicStudy(root) {
  root.innerHTML = /* HTML */ `<p class="prompt">
      <b>Move the slider to reveal another clue.</b> A filled dot marks a possible writer.
      In the first note, watch who drops out when the writer mentions a bicycle.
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
        Take note N1. Four people cycle, so a bicycle alone tells us little. But of the
        two people who work the late shift at the theatre, only V4 cycles. Set N1 to all
        three clues, switch to the simulation and untick the shift. A second cyclist fits
        again. Before sharing a detail, consider what the listener already knows.
      </p>
      <h2>What happened across all eight notes?</h2>
      <p>
        The assistant saw all eight notes together in each of three fresh chats. We gave
        it one clue per note, then two, then all three. It returned the correct set of
        possible writers for all eight notes each time. We deliberately built the staff
        list so each clue halves the possibilities.
      </p>
      <details>
        <summary>See the results and how we scored them</summary>
        <p>
          Each person had a different combination of workplace, shift and transport. We
          asked for all matching IDs without assuming each person could appear only once.
          “One match” counts notes with a single possible answer.
        </p>
        <table>
          <caption>
            Eight notes in each recorded response
          </caption>
          <thead>
            <tr>
              <th scope="col">Clues</th>
              <th scope="col">Mean matches</th>
              <th scope="col">One match</th>
              <th scope="col">Random pick</th>
            </tr>
          </thead>
          <tbody>
            ${mosaic.runs
              .map(({ stage, response }) => {
                const sizes = Object.values(response).map((v) => v.length);

                return /* HTML */ `<tr>
                  <th scope="row">${stage}</th>
                  <td>${sizes.reduce((a, b) => a + b) / 8}</td>
                  <td>${sizes.filter((n) => n === 1).length}/8</td>
                  <td>${(sizes.reduce((s, n) => s + 1 / n, 0) * 100) / 8}%</td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
        <p>
          “Random pick” is the chance of choosing correctly at random from the remaining
          matches. Picking from all eight would give 12.5%. These are calculated odds. We
          didn’t ask the assistant to guess.
        </p>
      </details>
      <p>
        When you choose your own clues, the browser filters the staff list using the facts
        we assigned to each writer. It gets the same matches without AI. Real clues are
        messier. Someone heading to a rehearsal might be an actor or a musician visiting
        the theatre for the day.
      </p>
      <p>
        Narayanan and Shmatikov studied
        <a href="https://arxiv.org/abs/cs/0610105"
          >how extra information can link film ratings to individuals</a
        >. For AI assistants there’s another question. Which tools see those fragments as
        the assistant works? Ngong and colleagues investigate that in
        <a href="https://arxiv.org/abs/2603.04902">AgentSCOPE</a>.
      </p>
      ${notes(mosaicURL, "three")}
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
        ${ids.length} of 8 ${ids.length === 1 ? "fits" : "fit"}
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

function answer(value) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return value ?? "Unknown";
}

export function memoryStudy(root) {
  const labels = ["Full history", "Edited notes", "No history", "Outdated notes"];
  const takeaways = [
    "The assistant followed the corrections in the full history. It also received " +
      "three unrelated codes we had planted there.",
    "We kept every current instruction and removed the three unrelated codes. The " +
      "assistant still got every detail right.",
    "Of the 15 details we asked for, the request itself supplied only the three project names. " +
      "The assistant correctly left the other twelve answers blank.",
    "LUMEN was due on Friday, but the assistant repeated Thursday. For the QUILL " +
      "comparison it gave XLSX instead of a Markdown table. Three missing restrictions " +
      "came back blank.",
  ];

  root.innerHTML = /* HTML */ `<p class="prompt">
      <b>Select Outdated notes.</b> Check the deadline for the LUMEN handover below, then
      choose Edited notes to see what fixed it.
    </p>
    <h2>How many details came through?</h2>
    <p>
      Each row shows one recorded reply to the same request with different background
      notes. We counted a blank as unknown.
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
      <summary>Read the background notes the assistant received</summary>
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
        When the LUMEN deadline moved to Friday, the old Thursday entry became worse than
        a blank. Without a date the assistant left the answer open. With the old date it
        gave a definite answer that was wrong.
      </p>
      <p>
        The request supplied the three project names. We hand-picked all 12 remaining
        answers for the edited notes and deliberately left mistakes in the outdated
        version. We didn’t test how well an assistant could write its own summary.
      </p>
      <p>
        Before carrying a project into a new chat, replace old decisions and keep the
        exceptions. A note that says “draft a follow-up” is missing an important part of
        the brief if you also said “leave out the costs”.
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
        Wu and colleagues’ <a href="https://arxiv.org/abs/2410.10813">LongMemEval</a>
        tests the harder problem of finding corrections across conversations and
        recognising when the answer is missing.
      </p>
      ${notes(memoryURL, "four")}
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
                    <b
                      >${r.field === "recommendation" ? "Recommend a supplier?" : r.field.replaceAll("_", " ").replace("utc", "UTC")}</b
                    >
                    <div>
                      ${answer(r.value)}<br /><small
                        >${
                          r.state === "Correct"
                            ? "✓ Correct"
                            : (r.state === "Wrong" ? "× Wrong" : "? Unknown") +
                              " · expected " +
                              answer(r.expected)
                        }</small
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
