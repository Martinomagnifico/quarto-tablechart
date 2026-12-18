# Changelog

## [2.0.2] - 2026-12-16

First Quarto extension release, matching `reveal.js-tablechart` 2.0.2 (powered by Tablechart 2).

### Added
- Quarto Reveal.js extension `_extensions/tablechart` bundling `tablechart.js`, `tablechart.css`, and `tablechart-quarto.js`.
- Native Quarto Markdown support: fenced divs (`::: {data-chart="..."}`), Markdown table captions, annotation lists, and Pandoc bracketed-span header attributes (`[Use]{data-group=""}`, `[Disagree]{data-side="left"}`, `[South]{data-line="dashed"}`, etc.).
- Bundled additional chart types (`scatter`, `diverging`, `candlestick`) and patterns (`data-chart-patterns`).
- `demo.qmd` and `demo-styling.qmd` rendered to `docs/`.
