import { wiring, matrix, circuit, ledger } from "./tools.js";
import { dots, strips, mosaicStudy, memoryStudy } from "./experiments.js";
import "./lab.css";

export const lab = [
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
  ],
  [
    "disclosure-ledger",
    "Disclosure Ledger",
    "Compare what services could learn across repeated disclosures.",
    1,
    matrix,
    ledger,
  ],
  [
    "memory-without-the-diary",
    "Memory Without the Diary",
    "Replay four handovers and spot the cost of an outdated decision.",
    2,
    strips,
    memoryStudy,
  ],
];
export function addCards(container) {
  container.insertAdjacentHTML(
    "afterbegin",
    lab
      .map(
        ([slug, title, desc, type, preview]) =>
          `<a href="#${slug}" data-kind="${type}"><div class="preview ${slug}" aria-hidden="true"><div class="${type === 2 ? "strips" : ""}">${preview()}</div></div>
    <small>${type === 1 ? "TOOL" : "EXPERIMENT"}</small><h2>${title} <span aria-hidden="true"></span></h2><p>${desc}</p></a>`,
      )
      .join(""),
  );
}
export function openLab(main, [slug, title, desc, type, , mount]) {
  main.innerHTML = `<a class="back" href="#${type === 1 ? "tools" : "experiments"}">← ${type === 1 ? "Tools" : "Experiments"}</a><h1>${title}</h1><p>${desc}</p><section class="lab" aria-label="${title}"></section>`;
  mount(main.querySelector(".lab"));
}
