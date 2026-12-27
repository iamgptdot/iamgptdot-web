import { levels } from "./rules.js";

export function reviewFor(edition, notes) {
  const note = notes
    .filter((n) => n.edition === edition.date)
    .sort((a, b) => b.revision - a.revision)[0];
  if (!note) return null;
  if (note.level !== edition.level || note.confidence !== edition.confidence)
    throw Error("Changed assessment requires a new edition");
  return note;
}

export function readingScale(level) {
  return `<ol class="stages" aria-label="Concern levels">${levels
    .map((l) => `<li ${l === level ? 'aria-current="step"' : ""}>${l}</li>`)
    .join("")}</ol>`;
}

export function reviewEvidence(note, date) {
  if (!note) return "";

  return /* HTML */ `<section class="review">
    <h2>Why the hand stayed put</h2>
    <p>
      <strong>Editorial supplement ${note.revision} · ${date(note.date)}</strong> ·
      Reading unchanged
    </p>
    <div class="findings">
      ${note.evidence
        .map(
          (f) =>
            /* HTML */ `<div>
              <h3>${f.title}</h3>
              <p>${f.body}</p>
              <a href="${f.url}">${f.label}</a>
            </div>`,
        )
        .join("")}
    </div>
    <p class="prompt">${note.note}</p>
  </section>`;
}

export function scenario(note) {
  if (!note) return "";

  return /* HTML */ `<aside class="outside">
    <h3>${note.scenario} · One outside scenario</h3>
    <p>${note.outlook}</p>
    <p>${note.caveat}</p>
    <a href="${note.scenarioSource}">${note.scenarioLabel}</a>
  </aside>`;
}
