import { bookingPreview, bookingStudy } from "./booking.js";
import { studyLabel } from "../articles.js";
import { wiring, matrix, circuit, ledger } from "./tools.js";
import { dots, strips, mosaicStudy, memoryStudy } from "./experiments.js";
import "./lab.css";

export const lab = [
  [
    "before-you-click-allow",
    "Before You Click Allow",
    "Cancel a booking and see which services already received the brief.",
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
    "See which instructions survive when an assistant gets a shorter handover.",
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
    "What leaves your assistant before you approve a booking? In six scripted mock runs, Cancel always stopped the booking. One assistant had already sent the project and budget to two services.",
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
    "How much history does an assistant need to pick up a task? In three " +
    "fictional projects, a carefully edited handover preserved all 15 details. An " +
    "outdated version lost three instructions and gave two wrong answers.",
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
