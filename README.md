# Tablechart

## For Quarto

A Quarto extension for [Reveal.js](https://revealjs.com) that turns tables into accessible, animated charts. The table can be in Markdown or HTML, in a CSV or JSON file, or come from a Python or R cell. The charts are column, bar, line, area, waterfall, donut, pie, scatter, diverging and candlestick.

[![Screenshot](https://martinomagnifico.github.io/quarto-tablechart/screenshot.png)](https://martinomagnifico.github.io/quarto-tablechart/docs/demo.html)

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


## Using an AI tool

> [!TIP]
> ✨ If you use an AI tool to make a presentation or its charts, it can read [charts.md](https://martinomagnifico.github.io/quarto-tablechart/ai/charts.md). It has the installation, the Quarto syntax, the rules for the table and the options, in one Markdown file.
>
> <details>
> <summary><b>A prompt to copy</b></summary>
> <br>
>
> This prompt gives an AI tool what it needs. The parts in square brackets are yours to fill in. If the AI tool cannot open links, the file can go with the prompt as an attachment.
>
> ```text
> I want to make a Quarto Reveal.js presentation with charts from Tablechart.
> Its instructions for AI tools are here:
> https://martinomagnifico.github.io/quarto-tablechart/ai/charts.md
>
> I would like:
> - a complete .qmd file, with the YAML header,
> - for each chart, the type that fits the data best,
> - the commands to install the extension and to preview the presentation.
>
> What the presentation is about: [for example: the apple harvest of 2025]
> What the charts should show: [for example: which month was best]
> The language of the presentation: [for example: English]
>
> [paste the data here, or the name of the CSV file]
> ```
>
> </details>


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

### One chart or all charts

If a setting is for one chart, it is an attribute on the div:

````markdown
::: {data-chart="column" data-chart-axis="" data-chart-grid=""}
…
:::
````

If it is for all charts, it goes in the YAML header, under `tablechart:`:

```yaml
format:
  revealjs:
    tablechart:
      axis: true
      grid: true
revealjs-plugins:
  - tablechart
```

| Setting | One chart | All charts |
| --- | --- | --- |
| Numbers along the axis | `data-chart-axis=""` | `axis: true` |
| Gridlines | `data-chart-grid=""` | `grid: true` |
| A legend | `data-chart-legend=""` | `legend: true` |
| A legend that turns series off and on | `data-chart-legend="toggle"` | `legend: toggle` |
| The place of the legend | `data-chart-legend-place="top"` | `legendPlace: top` |
| Patterns | `data-chart-patterns=""` | `patterns: true` |
| Values inside the columns or bars | `data-chart-labels="inside"` | `labels: inside` |
| The values that are shown | `data-chart-values="first last"` | `values: first last` |
| Smooth lines | `data-chart-shape="smooth"` | `shape: smooth` |
| Lines that grow from zero | `data-chart-animate="grow"` | `animate: grow` |
| A crosshair | `data-chart-tooltip="crosshair"` | `tooltip: crosshair` |
| The height, as a share of the width | `data-chart-aspect="0.5"` | `aspect: 0.5` |

If a chart has the attribute too, the attribute wins. With `grid: true` for all charts, a chart with `data-chart-grid="false"` has no gridlines.

The type (`data-chart`), `data-chart-stack`, `data-chart-fit` and `data-chart-scale` are for one chart only. For everything else, see [Options](https://martinomagnifico.github.io/tablechart/reference/options.html) and [Attributes](https://martinomagnifico.github.io/tablechart/reference/attributes.html).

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

### JSON or CSV data

If the rows are in a JSON or CSV file, `data-chart-src` has its address. In a Quarto project, the folder of the file has to be in `resources:` in `_quarto.yml`, so it is copied with the presentation:

````markdown
::: {data-chart="column" data-chart-src="assets/data/apples.csv"}
: **Apples picked**
:::
````

In a CSV file, the first line has the names of the columns, and the first value of each line after it is a name:

```
Season,Apples
Spring,58
Summer,72
```

The chart reads the file when the presentation opens, so the presentation has to be on a server (`quarto preview` is one). If it is opened as a file, also with `embed-resources: true`, the chart cannot read its data. A table in the document, or from a [Python or R](#python-and-r) cell, always works.

### Transforms

If a file has another structure, or more than the chart needs, a transform can change the data first. A transform is a small JavaScript function. The YAML of a presentation cannot have functions, so they go in a raw HTML block, in `window.tablechartTransforms`. This one keeps the year and the temperature of `stations.csv`, for one station:

````markdown
```{=html}
<script>
window.tablechartTransforms = {
  north: (lines) => lines
    .filter(([id, year, station], index) =>
      index === 0 || station === "North")
    .map(([id, year, station, temperature]) =>
      [year, temperature])
};
</script>
```

::: {data-chart="line" data-chart-src="assets/data/stations.csv" data-chart-transform="north"}
: **Temperature in the north**
:::
````

The first line has the names of the columns, so it stays. For more about transforms, also for JSON, see [Change the data with a transform](https://martinomagnifico.github.io/tablechart/data-from-a-file.html#change-the-data-with-a-transform).

### Python and R

If the data is already in Python or R, no transform is needed. A chart div can have a code cell in it, and the table of that cell becomes the chart.

With pandas or polars, the last line of the cell is the DataFrame:

````markdown
::: {data-chart="line" data-chart-legend="true"}
: **Temperature per station**

```{python}
#| echo: false
import pandas as pd
stations = pd.read_csv("assets/data/stations.csv")
stations.pivot(index="year", columns="station", values="temperature").round(1)
```
:::
````

With R, `knitr::kable()` makes the table:

````markdown
::: {data-chart="line" data-chart-legend="true"}
: **Temperature per station**

```{r}
#| echo: false
stations <- read.csv("assets/data/stations.csv")
wide <- tidyr::pivot_wider(stations, id_cols = year, names_from = station, values_from = temperature)
knitr::kable(wide, row.names = FALSE)
```
:::
````

- The first column has the names, and the other columns are the series.
- The numbers that pandas puts before the rows (0, 1, 2) are left out. An index with a name stays.
- If pandas shows a DataFrame with more than 60 rows, it leaves rows out, and the chart does not have them either. If you want all rows, set `pd.options.display.max_rows = None`.
- If `echo` is `true`, the code is shown above the chart.

### Patterns

Add `data-chart-patterns=""` to tell series apart without colour alone, or pass a JSON list such as `data-chart-patterns='["dots", "triangles", "cross"]'`. For all charts, set `patterns: true` or a list under `tablechart:` in the YAML header.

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

All other [Tablechart options](https://martinomagnifico.github.io/tablechart/reference/options.html) (`legend`, `axis`, `grid`, `patterns`, `tooltip`, `aspect`, etc.) work under `tablechart:` as well. The exception is `transforms`, because YAML cannot have functions in it. See [Transforms](#transforms).

For the attributes that do the same for one chart, see [One chart or all charts](#one-chart-or-all-charts).

Note that `cssautoload` and `csspath` from the standalone Reveal.js plugin do not apply here: Quarto always loads the extension's stylesheet automatically.


## Like it?

If you like it, please star this repo!


## License

MIT licensed. Copyright © 2026 Martijn De Jongh (Martino).
