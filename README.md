# Tablechart

## For Quarto

A Quarto extension for [Reveal.js](https://revealjs.com) that turns Markdown or HTML tables into accessible, animated charts: column, bar, line, area, waterfall, donut, pie, scatter, diverging and candlestick.

[![Screenshot](https://martinomagnifico.github.io/reveal.js-tablechart/screenshot.png)](https://martinomagnifico.github.io/quarto-tablechart/docs/demo.html)

In its core is [Tablechart](https://martinomagnifico.github.io/tablechart/) via [reveal.js-tablechart](https://github.com/martinomagnifico/reveal.js-tablechart), with a lightweight Quarto bridge so native Quarto fenced divs, Markdown table captions, annotation lists, and cell attributes work without writing raw HTML.

* [Main demo](https://martinomagnifico.github.io/quarto-tablechart/docs/demo.html)
* [Demo, styling with CSS variables on a light theme](https://martinomagnifico.github.io/quarto-tablechart/docs/demo-styling.html)


## Installation

### Installation with Quarto

```console
quarto add martinomagnifico/quarto-tablechart
```

Then add `tablechart` to `revealjs-plugins` in your document YAML:

```yaml
format:
  revealjs:
    center: true
revealjs-plugins:
  - tablechart
```

### Other installations

The plugin is also published to npm. To use Tablechart in a regular Reveal.js presentation, or for the full set of chart-type demos, see [martinomagnifico/reveal.js-tablechart](https://github.com/martinomagnifico/reveal.js-tablechart).


## Writing charts in Quarto

Wrap a Markdown table in a fenced div with `data-chart`:

````markdown
::: {data-chart="column"}
| Season | Apples |
|---|---:|
| Spring | 58 |
| Summer | 72 |
| Autumn | 70 |

: **Apples picked**<br>thousands
:::
````

You can also put `{data-chart="column"}` on a standalone table caption, or write raw HTML `<figure data-chart="column">…</figure>`.

### Chart types

All built-in types, additional types, and patterns are bundled — no extra script is needed:

- `column` (default), `bar`, `line`, `area`, `waterfall`, `donut`, `pie`
- `scatter` (with bubbles and groups), `diverging` (Likert), `candlestick`

### Steps

A chart can come on one step as a whole, or build up over several steps.

- If the chart div has `.fragment`, the whole chart is a step. It builds when that step comes.
- If the chart div has `data-fragment=""`, each row comes on a step of its own.
- If a row name is in italics (`*Summer*`), only that row comes on a step. A span such as `[East]{.fragment data-fragment-index="2"}` does the same, and can set the step.
- If a row name is in bold italics (`***Pressed***`), the row is a total that comes on a step.
- If a column header is in italics, that line or series comes on a step.

````markdown
::: {data-chart="column" data-fragment=""}
| Season | Apples |
|---|---:|
| Spring | 58 |
| Summer | 72 |
| Autumn | 70 |
:::
````

### Totals and annotations

- **Bold** row label (`**Picked**`): marks the row as a total.
- **Bracketed spans** on column headers pass attributes through Pandoc:
  - `[Use]{data-group=""}` for scatter or bar groups
  - `[Temp (°C)]{data-chart="line" data-axis="right"}` for a combo line on a right axis
  - `[Disagree]{data-side="left"}` and `[Neutral]{data-side="middle"}` for diverging charts
  - `[South]{data-line="dashed"}` for line styles, `[Market]{data-pattern="stripes"}` for per-series patterns
- **Annotation list** right after the table:

````markdown
::: {data-chart="column"}
| Year | Apples |
|---|---:|
| 2022 | 91 |
| 2023 | 102 |
| 2024 | 116 |

- trend years=2 at=0.5: *Per year* +13%
:::
````

### JSON data

Load rows from a JSON file with `data-chart-src` (make sure the folder is copied via `resources:` in `_quarto.yml` if needed):

````markdown
::: {data-chart="column" data-chart-src="assets/data/apples.json"}
: **Apples picked**
:::
````

### Patterns

Add `data-chart-patterns=""` to tell series apart without colour alone, or pass a JSON list such as `data-chart-patterns='["dots", "triangles", "cross"]'`.

### Fill the slide

To make a chart as large as the remaining space on a slide, combine Reveal's `.r-stretch` class with `data-chart-fit="fill"`:

````markdown
::: {.r-stretch data-chart="column" data-chart-fit="fill"}
| Season | Apples |
|---|---:|
| Spring | 58 |
| Summer | 72 |
| Autumn | 70 |
| Winter | 91 |

: **Apples picked**<br>thousands
:::
````

`.r-stretch` only works on an element directly in the slide. If the chart is in a column, `.r-stretch` goes on the columns, and the chart with `data-chart-fit="fill"` fills its column:

````markdown
::: {.columns .r-stretch}
::: {.column width="50%"}
::: {data-chart="column" data-chart-fit="fill"}
| Season | Apples |
|---|---:|
| Spring | 58 |
| Summer | 72 |
| Autumn | 70 |
:::
:::

::: {.column width="50%"}
Text or code next to the chart.
:::
:::
````

For the chart to fill its column, the columns need a flex or grid layout in which a column is as high as the row, such as `.reveal .columns { display: flex; }` and `.reveal .column { display: flex; flex-direction: column; }`.

### Sequences

Wrap several charts in a container with `data-chart-sequence=""` to build them one after another:

````markdown
::: {data-chart-sequence=""}
::: {data-chart="column"}
…
:::
::: {data-chart="donut"}
…
:::
:::
````

Control the spacing with `--tablechart-animation-sequence-delay` (default `0.3s`, or a number like `1` to start each chart after the previous one finishes).


## Styling

The extension brings its own stylesheet and Quarto loads it for you. To style your charts, set Tablechart's CSS custom properties (`--tablechart-*`) — anywhere your deck keeps its styling:

- A stylesheet loaded with `css:`
- An inline `<style>` block in `include-in-header` (see [demo-styling.qmd](demo-styling.qmd))
- The `/*-- scss:rules --*/` section of a Quarto SCSS theme

```css
:root {
  --tablechart-bar-color: #2f6f8f;
  --tablechart-corner-radius: 6px;
}
```

#### Set variables, not competing rules

Quarto places a document's `css:` in `<head>` **before** an extension's stylesheet, so plain rules at the same specificity lose on order. CSS custom properties are inherited rather than cascaded against the plugin, so they work identically from a `css:` file, `include-in-header`, or a custom theme.

For all CSS variables, see the [Tablechart variables reference](https://martinomagnifico.github.io/tablechart/reference/variables.html).


## Configuration

Set options under `tablechart:` in your Reveal.js YAML header. The defaults below do not need to be repeated unless you change them:

```yaml
format:
  revealjs:
    tablechart:
      buildonload: true
      replay: true
      animate: true
      controls: false
revealjs-plugins:
  - tablechart
```

- **`buildonload`** (`true`): Builds charts on the slide the deck opens on. Set `false` to show them immediately.
- **`replay`** (`true`): Replays a chart's build each time you return to its slide. Set `false` to build once and stay built.
- **`animate`** (`true`): Set `false` to show all charts whole without animation or steps.
- **`controls`** (`false`): Reveal fragments step charts, so Tablechart's own Previous/Next buttons are off by default.

All other [Tablechart options](https://martinomagnifico.github.io/tablechart/reference/options.html) (`legend`, `axis`, `grid`, `patterns`, `tooltip`, `aspect`, etc.) work under `tablechart:` as well.

Note that `cssautoload` and `csspath` from the standalone Reveal.js plugin do not apply here: Quarto always loads the extension's stylesheet automatically.


## Like it?

If you like it, please star this repo!


## License

MIT licensed. Copyright © 2026 Martijn De Jongh (Martino).
