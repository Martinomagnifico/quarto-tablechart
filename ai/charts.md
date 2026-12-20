# Tablechart for Quarto: making a chart

This file is for an AI tool that makes charts in a Quarto Reveal.js presentation. It has what is different in Quarto. For which type fits which data, and for every attribute, see the guide of Tablechart: https://martinomagnifico.github.io/tablechart/ai/charts.md

## How it works

A chart is a fenced div with `data-chart` and a table in it. The table is the data. The extension makes a `figure` of the div, and Tablechart builds an SVG chart next to the table. The table stays in the page for screen readers.

## Install

In the folder of the presentation:

```console
quarto add martinomagnifico/quarto-tablechart
```

In the YAML header:

```yaml
format:
  revealjs: default
revealjs-plugins:
  - tablechart
```

If you want to see the presentation, `quarto preview presentation.qmd` opens it in a browser and updates it after each change. `quarto render presentation.qmd` makes the HTML file.

There is no `init()`, script tag or stylesheet to add. The scatter, diverging and candlestick types and the patterns are included.

## A chart

```markdown
::: {data-chart="line" data-chart-legend=""}
| Year | North | South |
|---|---:|---:|
| 2023 | 58 | 57 |
| 2024 | 61 | 60 |
| 2025 | 64 | 66 |

: **Apples per tree**<br>kilos
:::
```

## Rules

- **An attribute without a value is `=""`.** Pandoc does not read `{data-chart-grid}`, so it is `{data-chart-grid=""}`. If one attribute is wrong, Pandoc shows the whole `:::` line as text.
- **Names and series.** The first column has the names of the categories. Each other column is a series, and its header is the name of the series.
- **Numbers as written.** The text around a number is shown too, such as `€ 12` or `45%`. A number has no thousands separator (`12500`, not `12,500`).
- **The title** is the table caption: a line that starts with `: `, after an empty line. Text after `<br>` is the subtitle.
- **Only existing attributes.** An attribute that is not in the guide of Tablechart does nothing.
- **Only Reveal.js.** The extension works with `format: revealjs`, not with `html`, `pdf` or `pptx`.

## Types

`column`, `bar`, `line`, `area`, `waterfall`, `donut`, `pie`, `scatter`, `diverging` and `candlestick`.

## Markdown in the table

| In the table | Does |
| --- | --- |
| `**Total**` as a row name | The row is a total (in a waterfall or donut) |
| `*Summer*` as a row name | The row comes on a step |
| `***Total***` as a row name | The row is a total that comes on a step |
| `**North**` as a column header | The series stands out, and the others are fainter |
| `*North*` as a column header | The series comes on a step |
| `[Use]{data-group=""}` as a column header | The column has the groups (scatter, bar) |
| `[Temp]{data-chart="line" data-axis="right"}` as a column header | The column is a line with its own axis on the right |
| `[Disagree]{data-side="left"}` as a column header | The answer goes left of the middle (diverging); `"middle"` for a neutral answer |
| `[South]{data-line="dashed"}` as a column header | The line is dashed |

## Annotations

Annotations are a list after the table. The name and the options go before the colon, the text after it. If the text starts in italics, that part goes above the callout.

```markdown
::: {data-chart="column"}
| Year | Apples |
|---|---:|
| 2022 | 91 |
| 2023 | 102 |
| 2024 | 116 |

- trend years=2 at=0.5: *Per year* +13%
:::
```

The names are `trend`, `bracket`, `reference`, `note`, `axis-break` and `quadrant`. The options of each: https://martinomagnifico.github.io/tablechart/features/annotations.html

## Steps

- `{.fragment data-chart="column"}`: the whole chart is one step.
- `{data-chart="column" data-fragment=""}`: each row is a step.
- `[East]{.fragment data-fragment-index="2"}` as a row name: the row comes on that step.

## Size

- If the chart is directly in the slide, `{.r-stretch data-chart="column" data-chart-fit="fill"}` fills the space that is left.
- If the chart is in a column, `.r-stretch` goes on the `.columns` div, and `data-chart-fit="fill"` on the chart. The columns then need this CSS: `.reveal .columns { display: flex; }` and `.reveal .column { display: flex; flex-direction: column; }`.
- `data-chart-aspect="0.5"` sets the height as a share of the width.

## Several charts on a slide

If a div around the charts has `data-chart-sequence=""`, the charts build one after the other.

## Data from Python or R

If the data is in Python or R, the chart div has the code cell in it. The last line of the cell is a pandas or polars DataFrame, or `knitr::kable()` in R.

````markdown
::: {data-chart="line" data-chart-legend=""}
: **Temperature per station**

```{python}
#| echo: false
import pandas as pd
stations = pd.read_csv("assets/data/stations.csv")
stations.pivot(index="year", columns="station", values="temperature").round(1)
```
:::
````

- The data needs one column for each series. Data with one row for each measurement needs a `pivot()` (or `tidyr::pivot_wider()`) first.
- A pandas index without a name is left out. An index with a name has the names of the chart.
- pandas leaves rows out of a table with more than 60 rows, unless `pd.options.display.max_rows = None` is set.

## Data from a file

```markdown
::: {data-chart="column" data-chart-src="assets/data/apples.csv"}
: **Apples picked**
:::
```

- In a CSV file, the first line has the names of the columns, and the first value of each other line is the name.
- In a Quarto project, the folder of the file has to be in `resources:` in `_quarto.yml`.
- The file is read when the presentation opens, so it only works on a server, and not with `embed-resources: true`. A table or a code cell always works.

If the file has another structure, a transform changes it first. YAML cannot have functions, so the transform goes in a raw HTML block:

````markdown
```{=html}
<script>
window.tablechartTransforms = {
  north: (lines) => lines
    .filter(([id, year, station], index) => index === 0 || station === "North")
    .map(([id, year, station, temperature]) => [year, temperature])
};
</script>
```

::: {data-chart="line" data-chart-src="assets/data/stations.csv" data-chart-transform="north"}
: **Temperature in the north**
:::
````

The first line has the names of the columns, so the filter keeps it (`index === 0`).

## Options for all charts

```yaml
format:
  revealjs:
    tablechart:
      axis: true
      grid: true
      legend: toggle
revealjs-plugins:
  - tablechart
```

An attribute on a chart wins over the option: `data-chart-grid="false"` turns the gridlines off for that chart. These options are only for presentations, or have another default there:

| Option | Default | Does |
| --- | --- | --- |
| `buildonload` | `true` | Builds the charts on the first slide that opens. If `false`, they are shown at once |
| `replay` | `true` | Builds a chart again each time its slide comes back |
| `animate` | `true` | If `false`, the charts have no animation and no steps |
| `controls` | `false` | Previous and Next buttons on a chart with steps |

The other options: https://martinomagnifico.github.io/tablechart/reference/options.html

## Styling

The look comes from CSS variables that start with `--tablechart-`. They go in a `css:` file, in `include-in-header` or in the rules of an SCSS theme. Quarto loads the stylesheet of the extension after the `css:` file, so a variable works there, and a plain rule can lose.

```css
:root {
  --tablechart-color-1: #2f6f8f;
  --tablechart-font-size: 0.4em;
}
```

Every variable: https://martinomagnifico.github.io/tablechart/ai/styling.md

## A chart that works

A chart works if:

- no `:::` or `{data-chart=…}` is visible as text on the slide;
- it builds when its slide is shown, and the console has no warnings;
- each name and number in the chart is the one in the table;
- it fits on the slide, with its title and legend.
