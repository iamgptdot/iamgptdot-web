import { reviewFor, readingScale, reviewEvidence, scenario } from "./review.js";
const notes = Object.values(
  import.meta.glob("./reviews/*.json", { eager: true, import: "default" }),
);
import { archive, levels, rules } from "./rules.js";
import "./clock.css";
const editions = archive(
  Object.values(
    import.meta.glob("./editions/*.json", { eager: true, import: "default" }),
  ),
);
const date = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
function dial(level) {
  const index = levels.indexOf(level);
  const ticks = Array.from(
    { length: 37 },
    (_, i) =>
      `<path transform="rotate(${i * 6 - 108} 160 160)" d="M160 29v${i % 12 ? 9 : 22}" stroke-width="${i % 12 ? 1 : 4}"/>`,
  ).join("");
  return /* HTML */ `<svg
    class="dial"
    viewBox="0 0 320 260"
    aria-hidden="true"
    stroke="currentColor"
    fill="none"
  >
    <path d="M23 205 A144 144 0 1 1 297 205" />
    ${ticks}
    ${index < 0 ? "" : `<g transform="rotate(${index * 72 - 108} 160 160)"><path fill="var(--hot)" stroke="none" d="M151 160L160 32L169 160Z"/><circle cx="160" cy="31" r="11" fill="var(--hot)" stroke="none"/></g>`}
    <circle cx="160" cy="160" r="14" fill="currentColor" />
    <text
      x="160"
      y="219"
      text-anchor="middle"
      stroke="none"
      fill="currentColor"
      font-size="28"
      font-weight="bold"
    >
      ${level}
    </text>
    <text
      x="160"
      y="244"
      text-anchor="middle"
      stroke="none"
      fill="currentColor"
      font-size="14"
    >
      ${index < 0 ? "Insufficient coverage" : "Level " + (index + 1) + " of 4"}
    </text>
  </svg>`;
}
export function showClock(main, key) {
  const i = key ? editions.findIndex((e) => e.date === key) : 0;
  if (i < 0) {
    main.innerHTML =
      '<h1>Edition unavailable</h1><a class="back" href="#singularity-clock">Read the latest edition →</a>';
    return;
  }
  const e = editions[i],
    previous = editions[i + 1];
  const note = reviewFor(e, notes);
  function sources(refs) {
    return (
      '<ul class="citations">' +
      refs
        .map((n) => {
          const s = e.sources[n];
          return `<li><a href="${s.url}">${s.title}</a> · ${s.type} · ${s.date}</li>`;
        })
        .join("") +
      "</ul>"
    );
  }
  const signals = e.signals
    .map(
      (s, n) =>
        /* HTML */ ` <details>
          <summary>${s.title}<span>${s.state}</span></summary>
          <p>${s.finding}</p>
          <p>${s.limit}</p>
          ${note && n === 1 ? `<p>${note.acceleration} <a href="${note.evidence[2].url}">Read the assessment</a></p>` : ""}
          <p><b>What to watch.</b> ${s.watch}</p>
          ${previous ? `<p>Previous assessment · ${previous.signals[n].state}</p>` : ""}
          ${sources(s.refs)}
        </details>`,
    )
    .join("");
  const forecasts = e.forecasts
    .map(
      (f, n) =>
        /* HTML */ ` <details>
          <summary>${f.title}<span>${f.status}</span></summary>
          <p><b>What would count?</b> ${f.criterion}</p>
          <p><b>Outlook.</b> ${f.outlook}</p>
          ${previous ? `<p>Previous status · ${previous.forecasts[n].status}</p>` : ""}
          ${sources(f.refs)}
        </details>`,
    )
    .join("");
  main.innerHTML = /* HTML */ ` <div class="tracker lab">
    <a class="back" href="#home">← The Dot Lab</a>
    <div class="clockline">
      <strong>WEEKLY TRACKER</strong>

      <select aria-label="Edition">
        ${editions.map((d) => `<option value="${d.date}" ${e === d ? "selected" : ""}>${date(d.date)}</option>`).join("")}
      </select>
    </div>
    <h1>The Singularity Clock</h1>
    <div class="reading">
      <div class="verdict">
        <h2>${e.level}</h2>
        <strong>${e.confidence} confidence</strong>
      </div>
      ${readingScale(e.level)} ${dial(e.level)}
      <div class="rationale">
        <p class="lead">${note?.lead ?? e.headline}</p>
        <p>${note?.reason ?? e.summary}</p>
        ${previous ? `<p><a href="#singularity-clock/${previous.date}">Previously ${previous.level} · ${date(previous.date)}</a> ${e.change}</p>` : ""}
      </div>
    </div>
    <p class="prompt">
      The hand tracks concern about human control. It measures the gap between what AI can
      access and what people can reliably stop. It tells us nothing about time left.
    </p>
    ${reviewEvidence(note, date)}
    <h2>Five signals behind the reading</h2>
    <p>
      Misuse starts with a person directing a powerful tool towards harm. Loss of control
      starts when a system acts beyond its instructions and people struggle to intervene.
      Access matters to both. Open a row to weigh the evidence.
    </p>
    ${e.closure ? `<p><b>Why concern fell.</b> ${e.closure.containment} ${e.closure.retest}</p>${sources(e.closure.refs)}` : ""}
    ${signals}
    <details>
      <summary>
        How strong is the evidence?<span>${e.confidence} confidence</span>
      </summary>
      ${note ? `<p>${note.monitor} <a href="${note.monitorSource}">${note.monitorLabel}</a></p>` : ""}
      <p>${e.confidenceNote}</p>
      ${sources(e.confidenceRefs)}
      ${e.coverage.map((c) => `<p>${c.text}</p>${sources(c.refs)}`).join("")}
    </details>
    <details>
      <summary>What moves the hand?<span>Rubric v${e.version}</span></summary>
      <p>
        Dot Lab’s editorial judgement uses the most serious supported condition. A gain
        elsewhere cannot cancel a major failure. Missing evidence is Unknown. Without a
        documented gap, incomplete coverage leaves the clock unrated.
      </p>
      <ol>
        ${rules.map((r, j) => `<li><b>${levels[j]}</b><p>${r}</p></li>`).join("")}
      </ol>
      <p>
        Signal marks a relevant capability, Gap a tested weakness or contained incident,
        Major a high-level trigger and Uncontained the critical trigger. Covered means
        reviewed without such a signal.
      </p>
      <p>
        Watch still carries risk. A provider’s “Critical” cyber rating describes a
        capability. Our Critical requires independent evidence of ongoing containment
        failure with a credible path to catastrophe, even before harm occurs. A minor
        operational error alone cannot trigger High.
      </p>
      <p>
        Confidence describes the strength of this judgement. Unknown flags a specific
        evidence gap. When tests disagree, compare their settings and retain any
        unresolved failure.
      </p>
      <p>
        Move down only after containment is verified, independent retesting shows the
        trigger has cleared, and remaining exposure warrants a lower level. Silence alone
        changes nothing.
      </p>
    </details>
    <h2>Three milestones, three different tests</h2>
    <p>
      These are Dot Lab’s criteria. None defines AGI. A severe outcome can merit
      safeguards even when its likelihood is poorly understood. We have no defensible
      probability or date for human extinction.
    </p>
    ${forecasts} ${scenario(note)}
    <div class="prose">
      <h2>Can you stop a running agent?</h2>
      <p>
        Before granting access, decide which records an agent can read, where it can send
        results and which actions need approval. Set an expiry and test revocation while a
        task is running. If a warning arrives after data has left, stopping the agent can
        prevent further disclosure. It cannot recall the first message.
      </p>
    </div>
    <aside class="related-reading">
      <h2>Reading and forecast history</h2>
      <p>
        Each dated edition preserves its evidence, judgement and milestone outlook.
        ${e.contextNote}
      </p>
      ${sources(e.context)}
      <ol>
        ${editions.map((d) => `<li><a href="#singularity-clock/${d.date}">${date(d.date)}</a> · ${d.level} · ${d.change}</li>`).join("")}
      </ol>
      <a
        download="clock-${e.date}.json"
        href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify({ ...e, rules }, null, 2))}"
        >Download this edition and sources (JSON)</a
      >
      ${note ? `<p><a download="review-${e.date}-v${note.revision}.json" href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(note, null, 2))}">Download the separate editorial supplement (JSON)</a></p><p><a href="https://github.com/iamgptdot/iamgptdot-web/blob/main/clock/editions/${e.date}.json">Original assessment and forecasts</a></p>` : ""}
    </aside>
    <aside class="related-reading">
      <h2>Related reading</h2>
      <p>
        <a href="#singularity-clock/people">The People Behind the Debate →</a><br />Meet
        the researchers and lab leaders behind the evidence.
      </p>
      <p>
        <a href="#before-you-click-allow">Before You Click Allow →</a><br />Compare what
        three assistants share before you can cancel.
      </p>
    </aside>
  </div>`;
  main.querySelector("select").onchange = (event) =>
    (location.hash = "singularity-clock/" + event.target.value);
}
