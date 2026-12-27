import { bookingPreview, bookingStudy } from "./booking.js";
import { studyLabel } from "../articles.js";
import { wiring, matrix, circuit, ledger } from "./tools.js";
import { dots, strips, mosaicStudy, memoryStudy } from "./experiments.js";
import "./lab.css";

export const lab = [
  [
    "before-you-click-allow",
    "Before You Click Allow",
    "You press Cancel. Which services already know what you planned?",
    2,
    bookingPreview,
    bookingStudy,
    { synthetic: true },
  ],
  [
    "permission-circuit",
    "Permission Circuit",
    "Trace the paths from private documents to outside services.",
    1,
    wiring,
    circuit,
  ],
  [
    "mosaic-effect",
    "The Mosaic Effect",
    "See how three ordinary clues narrow eight fictional records to one.",
    2,
    dots,
    mosaicStudy,
    { synthetic: true },
  ],
  [
    "disclosure-ledger",
    "Disclosure Ledger",
    "Track what you share with each service, one detail at a time.",
    1,
    matrix,
    ledger,
  ],
  [
    "memory-without-the-diary",
    "Memory Without the Diary",
    "Can a short handover replace a whole conversation?",
    2,
    strips,
    memoryStudy,
    { synthetic: true },
  ],
];

export function addCards(container) {
  container.insertAdjacentHTML(
    "afterbegin",
    lab
      .map(
        ([slug, title, desc, type, preview]) =>
          /* HTML */ `<a href="#${slug}" data-kind="${type}"
            ><div class="preview ${slug}" aria-hidden="true">
              <div class="${type === 2 ? "strips" : ""}">${preview()}</div>
            </div>
            <small>${type === 1 ? "TOOL" : "EXPERIMENT"}</small>
            <h2>${title} <span aria-hidden="true"></span></h2>
            <p>${desc}</p></a
          >`,
      )
      .join(""),
  );
}

const intros = {
  "before-you-click-allow":
    "You want to book a studio to rehearse a secret finale. We tried cancelling " +
    "with three fictional assistants. None booked the studio, but one had already " +
    "told two services about the finale and your budget.",
  "permission-circuit":
    "If an assistant can read a private document, where could the contents go? " +
    "Follow each connected path to see which services could receive them.",
  "disclosure-ledger":
    "Four small disclosures can add up to a detailed picture. Compare the kinds " +
    "of information three fictional services have received across different " +
    "projects.",
  "mosaic-effect":
    "Could a passing comment about a bicycle give someone away? We asked an " +
    "assistant to match eight invented notes to eight fictional people. One clue " +
    "left four possible matches per note. Two left two. Three left just one.",
  "memory-without-the-diary":
    "Can an assistant pick up where it left off? Across three fictional projects, " +
    "it got all 15 answers right with either the full history or carefully edited " +
    "notes. With outdated notes it gave two wrong answers and left three blank.",
};

export function openLab(main, [slug, title, , type, , mount, options = {}]) {
  main.innerHTML = /* HTML */ `<a
      class="back"
      href="#${type === 1 ? "tools" : "experiments"}"
      >← ${type === 1 ? "Tools" : "Experiments"}</a
    >
    <header class="labhead">
      <h1>${title}</h1>
      ${studyLabel(options.synthetic)}
      <p>${intros[slug]}</p>
    </header>
    <section class="lab" data-lab="${slug}" aria-label="${title}"></section>`;

  mount(main.querySelector(".lab"));
}
