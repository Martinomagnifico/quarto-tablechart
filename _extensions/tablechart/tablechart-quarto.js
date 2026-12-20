/*!
 * Quarto bridge for reveal.js-tablechart.
 *
 * Pandoc renders fenced divs (`::: {data-chart="column"}`) as <div> elements,
 * table captions as <caption> inside <table>, and inline attributes inside cells
 * as <span> wrappers. This upgrades them into semantic <figure>/<figcaption>
 * markup before Tablechart initializes.
 */
(() => {
	const ANNOTATIONS = new Set(["axis-break", "trend", "bracket", "reference", "note", "quadrant"]);
	const CAPTION_PREFIX = /^\s*(?:Table)?:\s+/;
	const ANNOTATION_RE = /^\s*([a-z][\w-]*)((?:\s+[\w-]+=[^\s:]+)*)\s*(:\s*|$)/;

	const soleElement = (el) => {
		const nodes = Array.from(el.childNodes).filter(
			(n) => n.nodeType === Node.ELEMENT_NODE || (n.nodeType === Node.TEXT_NODE && n.textContent.trim())
		);
		return nodes.length === 1 && nodes[0] instanceof HTMLElement ? nodes[0] : null;
	};

	const toFigcaption = (source) => {
		const caption = document.createElement("figcaption");
		for (const { name, value } of Array.from(source.attributes)) {
			if (name !== "class") caption.setAttribute(name, value);
		}
		// Unwrap a single <p> inside Pandoc's <caption> if present.
		const inner = soleElement(source);
		const container = inner && inner.tagName === "P" ? inner : source;
		const first = container.firstChild;
		if (first && first.nodeType === Node.TEXT_NODE) {
			first.textContent = first.textContent.replace(CAPTION_PREFIX, "");
			if (!first.textContent) first.remove();
		}
		const nodes = Array.from(container.childNodes);
		const br = nodes.findIndex((n) => n.nodeName === "BR");
		if (br === -1) {
			caption.append(...nodes);
		} else {
			caption.append(...nodes.slice(0, br + 1));
			if (br < nodes.length - 1) {
				const sub = document.createElement("span");
				sub.append(...nodes.slice(br + 1));
				caption.append(sub);
			}
		}
		source.remove();
		return caption;
	};

	const parseAnnotationItem = (li) => {
		const inner = soleElement(li);
		const host = inner && inner.tagName === "P" ? inner : li;
		const first = host.firstChild;
		if (!first || first.nodeType !== Node.TEXT_NODE) return null;
		const m = ANNOTATION_RE.exec(first.textContent || "");
		if (!m || !ANNOTATIONS.has(m[1]) || (!m[3] && first.nextSibling)) return null;
		const options = m[2].trim().split(/\s+/).filter(Boolean).map((p) => p.split("="));
		return { name: m[1], options, text: first, length: m[0].length, host };
	};

	const convertAnnotations = (list) => {
		if (!list || (list.tagName !== "UL" && list.tagName !== "OL")) return null;
		const items = Array.from(list.children);
		if (!items.length) return null;
		const parsed = items.map((li) => (li.hasAttribute("data-annotation") ? null : parseAnnotationItem(li)));
		if (parsed.some((p, i) => !p && !items[i].hasAttribute("data-annotation"))) return null;

		const box = document.createElement("div");
		box.className = "chart-annotations";
		items.forEach((li, i) => {
			const spec = parsed[i];
			const span = document.createElement("span");
			if (spec) {
				span.setAttribute("data-annotation", spec.name);
				for (const [k, v] of spec.options) span.setAttribute(`data-${k}`, v ?? "");
				spec.text.textContent = (spec.text.textContent || "").slice(spec.length);
				if (spec.host !== li) spec.host.replaceWith(...spec.host.childNodes);
			} else {
				for (const { name, value } of Array.from(li.attributes)) span.setAttribute(name, value);
			}
			const children = Array.from(li.childNodes).filter(
				(n) => n.nodeType === Node.ELEMENT_NODE || (n.nodeType === Node.TEXT_NODE && n.textContent.trim())
			);
			if (children.length > 1 || (children.length === 1 && children[0].nodeType === Node.ELEMENT_NODE)) {
				children.forEach((node, idx) => {
					const part = document.createElement("span");
					if (idx === 0 && node instanceof HTMLElement && node.matches("em, i")) {
						part.className = "tablechart-caption";
						part.append(...node.childNodes);
					} else if (node.nodeType === Node.TEXT_NODE) {
						part.textContent = node.textContent.trim();
					} else {
						part.append(node);
					}
					span.append(part);
				});
			} else {
				span.append(...li.childNodes);
			}
			box.append(span);
		});
		list.replaceWith(box);
		return box;
	};

	// Hoist Pandoc bracketed-span attributes like `[Use]{data-group=""}` from a
	// sole <span> inside a table header/cell onto the <th> (or row label cell).
	const hoistCellAttributes = (table) => {
		if (!table) return;
		for (const cell of table.querySelectorAll("thead th, tbody td:first-child, tbody th:first-child")) {
			const span = soleElement(cell);
			if (!span || span.tagName !== "SPAN") continue;
			const dataAttrs = Array.from(span.attributes).filter((a) => a.name.startsWith("data-"));
			if (!dataAttrs.length) continue;
			for (const { name, value } of dataAttrs) cell.setAttribute(name, value);
			span.replaceWith(...span.childNodes);
		}
	};

	const prepareFigure = (figure) => {
		const table = figure.querySelector("table");
		// The output of a code cell has its table inside other elements.
		const block = Array.from(figure.children).find((child) => child.contains(table));
		if (table) {
			table.classList.remove("caption-top", "table");
			hoistCellAttributes(table);
			if (!figure.querySelector(":scope > figcaption")) {
				const cap = table.querySelector(":scope > caption");
				if (cap && cap.textContent.trim()) {
					figure.prepend(toFigcaption(cap));
				} else {
					const p = Array.from(figure.querySelectorAll(":scope > p")).find((el) =>
						CAPTION_PREFIX.test(el.textContent || "")
					);
					if (p) figure.prepend(toFigcaption(p));
				}
			}
			const next = block.nextElementSibling;
			if (next && !next.classList.contains("chart-annotations")) convertAnnotations(next);
		} else if (!figure.querySelector(":scope > figcaption")) {
			const p = Array.from(figure.querySelectorAll(":scope > p")).find((el) =>
				CAPTION_PREFIX.test(el.textContent || "")
			);
			if (p) figure.prepend(toFigcaption(p));
		}
	};

	const upgradeQuartoCharts = () => {
		// 1. Pandoc fenced divs: `::: {data-chart="column"} ... :::`
		for (const div of Array.from(document.querySelectorAll(".reveal div[data-chart]"))) {
			const figure = document.createElement("figure");
			for (const { name, value } of Array.from(div.attributes)) figure.setAttribute(name, value);
			figure.append(...div.childNodes);
			div.replaceWith(figure);
			prepareFigure(figure);
		}

		// 2. Standalone tables with attributes: `: **Title** {data-chart="column"}`
		for (const table of Array.from(document.querySelectorAll(".reveal table[data-chart]"))) {
			if (table.closest("figure[data-chart]")) continue;
			const figure = document.createElement("figure");
			for (const { name, value } of Array.from(table.attributes)) {
				if (name === "id" || name === "style" || name === "class" || name.startsWith("data-chart")) {
					figure.setAttribute(name, value);
					table.removeAttribute(name);
				}
			}
			figure.classList.remove("caption-top", "table");
			const next = table.nextElementSibling;
			table.replaceWith(figure);
			figure.append(table);
			if (next && (next.tagName === "UL" || next.tagName === "OL")) {
				const moved = next;
				figure.append(moved);
				if (!convertAnnotations(moved)) figure.after(moved);
			}
			prepareFigure(figure);
		}

		// 3. Raw HTML <figure data-chart> that still uses Pandoc table spans
		for (const figure of Array.from(document.querySelectorAll(".reveal figure[data-chart]"))) {
			hoistCellAttributes(figure.querySelector("table"));
		}
	};

	// The YAML of a presentation cannot have functions, so a script in it puts them in `window.tablechartTransforms`.
	const addTransforms = () => {
		const initialize = Reveal.initialize;
		Reveal.initialize = (options = {}) => {
			const settings = options.tablechart ?? {};
			const transforms = { ...window.tablechartTransforms, ...settings.transforms };
			return initialize.call(Reveal, { ...options, tablechart: { ...settings, transforms } });
		};
	};

	if (window.Reveal) addTransforms();

	if (document.querySelector(".reveal")) {
		upgradeQuartoCharts();
	} else {
		document.addEventListener("DOMContentLoaded", upgradeQuartoCharts, { once: true });
	}
})();
