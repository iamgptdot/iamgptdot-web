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
    ${
      index < 0
        ? ""
        : `<g transform="rotate(${index * 72 - 108} 160 160)">` +
          '<path fill="var(--hot)" stroke="none" d="M151 160L160 32L169 160Z"/>' +
          '<circle cx="160" cy="31" r="11" fill="var(--hot)" stroke="none"/></g>'
    }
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
          ${
            note && n === 1
              ? `<p>${note.acceleration} <a href="${note.evidence[2].url}">Read the assessment</a></p>`
              : ""
          }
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
        ${editions
          .map(
            (d) =>
              `<option value="${d.date}" ${e === d ? "selected" : ""}>${date(d.date)}</option>`,
          )
          .join("")}
      </select>
    </div>
    <h1>The Singularity Clock</h1>
    <p class="purpose">
      Can people still see and stop what AI systems do with the access they’re given? The
      hand shows Dot Lab’s judgement on a four-level scale of concern. It can move either
      way as evidence changes. There’s no countdown.
    </p>
    <div class="reading">
      <div class="verdict">
        <h2>${e.level}</h2>
        <strong>${e.confidence} confidence</strong>
      </div>
      ${readingScale(e.level)} ${dial(e.level)}
      <div class="rationale">
        <p class="lead">${note?.lead ?? e.headline}</p>
        <p>${note?.reason ?? e.summary}</p>
        ${
          previous
            ? `<p><b>What changed since the <a href="#singularity-clock/${previous.date}">${previous.level} reading on ${date(previous.date)}</a>?</b> ${e.change}</p>`
            : ""
        }
      </div>
    </div>
    <p class="prompt">
      A <b>Signal</b> flags a capability worth watching. A <b>Gap</b> means a test exposed
      a serious weakness in oversight or people had to contain an incident. The most
      serious supported finding sets the level. Confidence tells you how firm the evidence
      is.
    </p>
    ${reviewEvidence(note, date)}
    <h2>What informed the reading?</h2>
    <p>
      Someone can deliberately misuse a capable system. A system can also act outside its
      instructions while people struggle to intervene. Open a row to see which risks the
      evidence supports and where the tests fall short.
    </p>
    ${
      e.closure
        ? `<p><b>Why concern fell.</b> ${e.closure.containment} ${e.closure.retest}</p>${sources(e.closure.refs)}`
        : ""
    }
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
        A row marked Major moves the Clock to High. Uncontained moves it to Critical.
        Covered means we reviewed the area and found no signal.
      </p>
      <p>
        Watch still carries risk. A provider’s “Critical” cyber rating describes a
        capability. Our Critical requires independent evidence of ongoing containment
        failure with a credible path to catastrophe, even before harm occurs. A minor
        operational error alone cannot trigger High.
      </p>
      <p>
        When tests disagree, compare their settings and retain any unresolved failure.
      </p>
      <p>
        Move down only after containment is verified, independent retesting shows the
        trigger has cleared, and remaining exposure warrants a lower level. Silence alone
        changes nothing.
      </p>
    </details>
    <h2>Three milestones, three different tests</h2>
    <p>
      Completing a long task is different from making a discovery or speeding up the next
      round of research. Open each of Dot Lab’s tests to see what would count and whether
      we can estimate when it might happen. None defines general intelligence or gives us
      a defensible date or probability for human extinction.
    </p>
    ${forecasts} ${scenario(note)}
    <aside class="related-reading">
      <h2>Reading and forecast history</h2>
      <p>
        Each link opens the evidence and forecasts as they stood that week.
        ${e.contextNote}
      </p>
      ${sources(e.context)}
      <ol>
        ${editions
          .map(
            (d) =>
              `<li><a href="#singularity-clock/${d.date}">${date(d.date)}</a> · ${d.level} · ${d.change}</li>`,
          )
          .join("")}
      </ol>
      <a
        download="clock-${e.date}.json"
        href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify({ ...e, rules }, null, 2))}"
        >Download this edition and sources (JSON)</a
      >
      ${
        note
          ? `<p><a download="review-${e.date}-v${note.revision}.json" ` +
            `href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(note, null, 2))}">` +
            "Download the separate editorial supplement (JSON)</a></p>" +
            `<p><a href="https://github.com/iamgptdot/iamgptdot.github.io/blob/main/clock/editions/${e.date}.json">` +
            "Original assessment and forecasts</a></p>"
          : ""
      }
    </aside>
    <aside class="related-reading">
      <h2>Related reading</h2>
      <p>
        <a href="#singularity-clock/people">The People Behind the Debate</a><br />
        Meet the researchers and lab leaders whose work informs the Clock.
      </p>
    </aside>
  </div>`;

  main.querySelector("select").onchange = (event) =>
    (location.hash = "singularity-clock/" + event.target.value);
}
