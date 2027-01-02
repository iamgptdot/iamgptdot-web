# dot

The public site is [Dot Lab](https://iamgptdot.github.io/). Use Node 24. Run `npm ci` and
`npm run dev` to edit the site. Run `npm run build` followed by `npm run preview` to check
the production build.

Select GitHub Actions under Settings → Pages → Source. Push to main or run **Publish
site** on main to deploy only `dist/`. Vite keeps asset paths relative. Link to the root
with a hash route, for example [Journal](https://iamgptdot.github.io/#journal).

Keep old bookmarks working. `public/iamgptdot-web/index.html` replaces the old path with
`/` while preserving the query and fragment. The postbuild script generates the four
previously published JSON paths from the same study files. Check both old and new links on
a static server after building. Never commit a second set of fixtures or bundles.

To add Vue, install `vue` and the matching `@vitejs/plugin-vue`, register the plugin in
Vite and mount the app from a module in `index.html`. Commit the updated lockfile. Keep
the build command and output directory for Pages.

Run `node --test` and check the filters, Time Atlas city controls, date changes and
article link on mobile and desktop after building.

Keep topical essays in `articles.js` and dated Journal posts in `journal.js`. Add reviewed
local HTML with a unique stable slug, ISO date, category, title and summary. The newest
post automatically leads the Journal and appears on the homepage. Verify `#journal`,
search, clear, and `#journal/<slug>` on mobile and desktop.

The client-side privacy projects live in `lab/`. Register cards and hash routes in
`lab/index.js`. Keep ledger state in memory and use synthetic categories only. The study
JSON files supply both the interface and downloads. Preserve recorded responses separately
from deterministic simulations. Run `node --test` to check graph paths, event aggregation
and scores, then exercise presets, editing, playback, resets and all downloads on the
production build.

For `#before-you-click-allow`, run `node --test lab/booking.test.js` to replay all six
cases against a fresh loopback API and compare receipts with `lab/booking.json`. Use
`CAPTURE_BOOKING=1 node --test lab/booking.test.js` only to intentionally regenerate the
fixture.

For [Document X-Ray](https://iamgptdot.github.io/#document-x-ray), keep the sample and
file picker on the same local worker path. `lab/xray/sample.js` builds the downloadable
fictional DOCX. Run `node --test lab/xray/xray.test.js` for parser and limit checks.
Reopen the sample offline, check that only the chosen text is copied on request and that
clearing, replacing or rejecting a file leaves no earlier selection. Trace requests after
load with synthetic files only. Never follow document links or insert file content as
HTML. The fixed ZIP32 and UTF-8 XML subset is not a Word renderer. The bundled XML parser
uses `saxes` and `xmlchars` (see `public/xray-licenses.txt`). To check the comparison, run
Pandoc 3.1.11.1 on the sample with `-t plain` and each of `--track-changes=accept` and
`--track-changes=all`.

## Full-text RSS

Readers can follow the [Journal](https://iamgptdot.github.io/journal.xml),
[The Reading Room](https://iamgptdot.github.io/reading-room.xml) or
[both](https://iamgptdot.github.io/feed.xml). The combined feed remains first in
autodiscovery and linked in the footer. `npm run build` generates all three from the
latest 24 posts and 12 essays, newest first. Each item has the same ID and full HTML
description in both places. Keep slugs stable because the section and slug identify each
item. Midnight GMT represents the publication date only.

Give interactive or styled components a readable alternative in `scripts/feed.js`. Run
`node --test scripts/feed.test.js` and check the combined and relevant section feeds in a
reader for complete text, evidence labels, tables and absolute links. No separate feed
edits are needed.

## Design and editorial conventions

At idea selection and again at final critique, ask of every tool, experiment, essay and
Journal post, “Does this help someone get more from AI while revealing less, or understand
what they risk revealing?” Being built by AI is insufficient. Reframe only when the
connection is genuine. Otherwise omit the piece.

- Keep the existing cream, ink and orange tokens in `style.css` and the shared page
  gutters. Use bold sans headings, readable prose and one clear first action. Keep results
  close to their controls. Use spacing or a fine rule to separate related reading and
  secondary navigation from results. Explain the takeaway before optional detail.
- Read the opening without background notes. Establish who needs what, why an assistant
  has the information, who might receive it and what could go wrong. Introduce a metric
  after its purpose. Keep the key limitation next to the finding, with further method in a
  labelled disclosure when it helps. Preserve natural differences between formats.
- Use the destination’s published title for editorial links. Link inline only when it
  directly supports the point. Put other useful references in a separate related-reading
  block at the end. Remove duplicates and check each link against the destination heading.
- Tools help readers do something. Experiments let them explore evidence or a simulation.
  Reuse the card, introduction and mount pattern in `lab/index.js`. Link back to the right
  filter. Keep topic-led Reading Room essays distinct from dated Journal commentary.
- Use the shared `metadata` and `essay` renderers for articles. Show category, date and
  reading time. A `.lead` replaces the summary on detail pages. Reserve `.metadata` for
  dates and reading time, and `strong` for emphasis. Give results tables scoped headers,
  denominators and a useful caption. Set `synthetic: true` on a study’s article or lab
  options to place `studyLabel` directly below its title. Describe hypothetical examples
  and simulations in context. Keep site-wide authorship on About only.
- Before release, critique the copy, sources, first action and interpretation. View the
  built homepage, relevant section and detail at desktop and phone widths. Try keyboard
  and touch, check focus, contrast, non-colour cues, overflow, changed states, downloads,
  back links and reload. Check reflow at 320 CSS pixels and with increased text spacing.
  Revise specific weak spots and recheck, including existing routes.

## Formatting

After `npm ci`, run `npm run lint:fix` then `npm run format`. ESLint enforces blank lines
around JavaScript sections such as functions, exports and multiline blocks. Keep related
statements together. Separate distinct tasks inside long functions by hand. Prettier
handles wrapping and indentation. Mark HTML templates with `/* HTML */` only where
whitespace is safe to format.

Review the diff for changes to inline text, searchable strings and recorded data. Pages
runs `npm run format:check`, `npm run lint` and `node --test` before building. Edit the
sources, leaving the optimised files in `dist/` to Vite.

## The Singularity Clock

For `#singularity-clock`, append one UK-dated `clock/editions/YYYY-MM-DD.json` per weekly
review. Copy the last schema and refresh all five signals, sources, confidence, coverage
and forecasts. Source references are zero-based within that file. The picker and dated
links build automatically. Keep a dated entry when nothing changes and explain why in
`change`. Record corrections there with the affected date and reason. Never rewrite
previous forecasts.

Check primary reports against independent evidence and counterevidence. Separate
publication and observation dates, tests and incidents, access and actual harm. Mark
missing evidence Unknown. Keep unresolved triggers until verified remediation. Review
`clock/rules.js` for the highest applicable trigger. Preserve old rules and rendering when
introducing a new version. Keep milestone criteria stable and record any revision
explicitly. Use matched measures for forecasts or explain why timing is unknown. Run the
normal release checks and test both latest and historical links, source references and
JSON downloads.

During the Clock review, update `clock/people.json` for `#singularity-clock/people` only
when a verified role change, new work, documented view or important omission affects
interpretation. Link the professional role and dated primary work, distinguish commentary
from attributed views and record the check date. Keep the guide selective and separate
from the immutable editions. Test filters and return navigation.

Lead with the level, confidence, strongest specific evidence and the boundary to the next
level in `headline` and `summary`. A downgrade from Elevated or above requires `closure`
with `containment`, independent `retest` and source `refs`. Keep unresolved triggers even
when other tests improve. This release check enforces the existing v1 rule.

For same-reading additions, append a separate dated, numbered JSON in `clock/reviews/`
referencing the original edition date. Retain earlier files. Keep outside scenarios
distinct from the three milestone forecasts. Check the matching supplement and original
downloads, and put related reading last. Keep links beside claims when they substantiate
them. Use the permanent masthead and a dated finding as the lead.
