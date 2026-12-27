# Tablechart for Quarto: notes for coding agents

A Quarto extension that makes charts from tables in a Reveal.js presentation. It bundles the build of [reveal.js-tablechart](https://github.com/martinomagnifico/reveal.js-tablechart), and adds a bridge that turns the HTML of Pandoc into the HTML that Tablechart reads.

If the task is to make a chart in a presentation, and not to change this extension, see `ai/charts.md`.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Starts a preview of `demo.qmd`. |
| `npm run build` | Syncs the plugin from `../regular`, empties `docs/` and renders the demos into it. |
| `npm run sync` | Copies the plugin from the installed npm package `reveal.js-tablechart` into the extension. |
| `npm run sync:local` | Copies the plugin from `../regular` (a local build of reveal.js-tablechart). |

There are no automated tests. A change is done when `npm run build` passes, and the charts in `docs/demo.html` and `docs/demo-styling.html` show without errors in the console. The presentation has to be on a server, or the charts with `data-chart-src` have no data.

## Layout

- `_extensions/tablechart/`: the extension. `quarto add` copies this folder from the repository, so its files are committed.
  - `tablechart-quarto.js`: the bridge, and the only script here that gets edits.
  - `tablechart.js` and `tablechart.css`: copies from reveal.js-tablechart. The sync overwrites them, so a fix goes in that repository.
  - `_extension.yml`: the scripts and the default options. The sync sets its version.
  - `_schema.yml` and `_snippets.json`: completion and snippets for Quarto Wizard. If an option or attribute changes, they change too.
- `demo.qmd` and `demo-styling.qmd`: the demos.
- `assets/`: the CSS and data of the demos.
- `docs/`: the rendered demos. The build replaces this folder, so nothing in it gets edits.
- `llms.txt` and `ai/charts.md`: for AI tools that make charts in Quarto. If the syntax or an option changes, they change with the README.

## Where a change goes

- How a chart looks or behaves: [tablechart](https://github.com/martinomagnifico/tablechart).
- Slides, fragments, Reveal.js Markdown: [reveal.js-tablechart](https://github.com/martinomagnifico/reveal.js-tablechart).
- Fenced divs, captions, bracketed spans, annotation lists, code cells, YAML: here, in `tablechart-quarto.js`.

## Code

- `tablechart-quarto.js` is plain JavaScript without a build step. It runs before `tablechart.js`, so the figures are ready when the plugin starts.
- Readable names and short functions.
- A comment is at most one line, and only for a reason that the code does not show.
- The syntax for charts and the options stay as they are. A change to them needs the maintainer's approval and a line in `CHANGELOG.md`.

## Docs, demos, README and CHANGELOG

- Conditions, not orders: "If you want X, set Y.", not "Set Y."
- Plain how-to. No opinions or selling, and code is not a person (it does not "want" or "know").
- Short sentences, plain words, parentheses for asides. No em dashes.
- Headings name the feature or task.
- Words to avoid: "carry", "written against", and "drawn" or "sits" for where something is (say "is" or "goes").
- CHANGELOG: the thing first, then a short reason only if needed. No lists of options.

## Git

The maintainer commits. Agents leave changes uncommitted.
