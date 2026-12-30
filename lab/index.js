import { bookingPreview, bookingStudy } from "./booking.js";
import { studyLabel } from "../articles.js";
import { wiring, matrix, circuit, ledger } from "./tools.js";
import { dots, strips, mosaicStudy, memoryStudy } from "./experiments.js";
import "./lab.css";
import { documentPreview, xray } from "./xray/view.js";

export const lab = [
  [
    "document-x-ray",
    "Document X-Ray",
    "See what else a Word file holds. Pick just the words you want to give an AI.",
    1,
    documentPreview,
    xray,
  ],
  [
    "before-you-click-allow",
    "Before You Click Allow",
    "You cancel a studio booking. Who has already seen your budget?",
    2,
    bookingPreview,
    bookingStudy,
    { synthetic: true },
  ],
  [
    "permission-circuit",
    "Permission Circuit",
    "Switch off web access. Can a private document still leave your computer?",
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
    "See what one service could learn from several unrelated requests.",
    1,
    matrix,
    ledger,
  ],
  [
    "memory-without-the-diary",
    "Memory Without the Diary",
    "Which details does an assistant need to pick up a job tomorrow?",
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
  "document-x-ray":
    "A shop manager wants an AI to draft a notice about Saturday’s new opening time. " +
    "The Word file still contains the old time and a comment about staffing. " +
    "What would you give the assistant?",
  "before-you-click-allow":
    "You ask an assistant to find a studio for a secret rehearsal. If you cancel, " +
    "who has already seen your plans? We scripted three ways to handle the booking " +
    "using mock services. No AI model took part. In one version, two services got " +
    "the project name and budget before you could say no.",
  "permission-circuit":
    "Imagine asking an assistant to compare a confidential quote with public prices. " +
    "It can pass text to the company running the model (Provider), send mail or " +
    "use a research tool to search the web. Which of those routes could carry the quote outside?",
  "disclosure-ledger":
    "Imagine using Atlas, a fictional AI service, to plan a project. You give it your " +
    "role and region. Two weeks later you mention your shift and interests while doing " +
    "research. What does Atlas now know about you? Compare its list with those of two " +
    "other fictional services, Birch and Cobalt.",
  "mosaic-effect":
    "Could a remark about a bicycle give you away? We gave an AI assistant an invented " +
    "staff list and eight unsigned notes. We asked who could have written each one. " +
    "In this carefully arranged group, a workplace left four people in the running. " +
    "Add a shift and a way of getting to work and only one person fits.",
  "memory-without-the-diary":
    "You moved a deadline from Thursday to Friday. What notes would an AI assistant " +
    "need to pick up the job in a fresh chat? We asked for five details about each of " +
    "three fictional projects, including that deadline. With either the full history " +
    "or notes we edited by hand, it got all 15 right. Outdated notes led to two errors " +
    "and three blanks.",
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

  return mount(main.querySelector(".lab"));
}
