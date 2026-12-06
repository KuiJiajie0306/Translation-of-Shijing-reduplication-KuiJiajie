(() => {
  "use strict";

  const SECTIONS = ["国风", "小雅", "大雅", "颂"];
  const CATEGORIES = ["拟声对应", "形式重复对应", "语义直译", "韵律补偿", "省略"];
  const COLORS = {
    "拟声对应": "#9f3d2b",
    "形式重复对应": "#2d6d70",
    "语义直译": "#a26b28",
    "韵律补偿": "#536782",
    "省略": "#7c5068",
  };
  const PAGE_SIZE = 20;
  const KWIC_LIMIT = 12;

  let projectData = null;
  let filteredEntries = [];
  let searchTimer = null;
  const state = {
    q: "",
    category: "",
    checked: "",
    section: "",
    term: "",
    topN: 15,
    sort: "id",
    dir: "asc",
    page: 1,
  };

  const el = {};
  const i18n = () => window.SiteI18n;

  function cacheElements() {
    el.form = document.querySelector("#filter-form");
    el.search = document.querySelector("#search-input");
    el.category = document.querySelector("#category-filter");
    el.checked = document.querySelector("#checked-filter");
    el.section = document.querySelector("#section-filter");
    el.reset = document.querySelector("#reset-filters");
    el.selectedRow = document.querySelector("#selected-term-row");
    el.selectedText = document.querySelector("#selected-term-text");
    el.clearTerm = document.querySelector("#clear-term");
    el.resultCount = document.querySelector("#result-count");
    el.activeFilters = document.querySelector("#active-filters");
    el.treemapTotal = document.querySelector("#treemap-total");
    el.treemap = document.querySelector("#treemap");
    el.treemapLegend = document.querySelector("#treemap-legend");
    el.treemapNote = document.querySelector("#treemap-note");
    el.topN = document.querySelector("#top-n");
    el.topNOutput = document.querySelector("#top-n-output");
    el.heatmap = document.querySelector("#heatmap");
    el.heatmapNote = document.querySelector("#heatmap-note");
    el.heatLow = document.querySelector("#heat-low");
    el.heatHigh = document.querySelector("#heat-high");
    el.kwicCount = document.querySelector("#kwic-count");
    el.kwicNote = document.querySelector("#kwic-note");
    el.kwicList = document.querySelector("#kwic-list");
    el.table = document.querySelector("#data-table");
    el.tableBody = document.querySelector("#table-body");
    el.tableCount = document.querySelector("#table-count");
    el.tableRange = document.querySelector("#table-range");
    el.pageLabel = document.querySelector("#page-label");
    el.prev = document.querySelector("#prev-page");
    el.next = document.querySelector("#next-page");
    el.export = document.querySelector("#export-csv");
  }

  function clampTopN(value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return 15;
    return Math.min(30, Math.max(5, Math.round(parsed / 5) * 5));
  }

  function readUrlState() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category") || "";
    const checked = params.get("checked") || "";
    const section = params.get("section") || "";
    state.q = (params.get("q") || "").trim();
    state.term = (params.get("term") || "").trim();
    state.category = CATEGORIES.includes(category) ? category : "";
    state.checked = ["yes", "no"].includes(checked) ? checked : "";
    state.section = SECTIONS.includes(section) ? section : "";
    state.topN = clampTopN(params.get("top") || 15);
    state.sort = params.get("sort") || "id";
    state.dir = params.get("dir") === "desc" ? "desc" : "asc";
    state.page = Math.max(1, Number(params.get("page")) || 1);
    if (state.term && !state.q) state.q = state.term;
  }

  function buildSelectOptions() {
    const categoryValue = state.category;
    el.category.replaceChildren();
    el.category.append(new Option(i18n().t("explorer.allCategories"), ""));
    for (const category of CATEGORIES) {
      el.category.append(new Option(i18n().categoryLabel(category), category));
    }
    el.category.value = categoryValue;

    const checkedValue = state.checked;
    el.checked.replaceChildren();
    el.checked.append(new Option(i18n().t("explorer.allChecks"), ""));
    el.checked.append(new Option(i18n().t("explorer.checkedYes"), "yes"));
    el.checked.append(new Option(i18n().t("explorer.checkedNo"), "no"));
    el.checked.value = checkedValue;

    const sectionValue = state.section;
    el.section.replaceChildren();
    el.section.append(new Option(i18n().t("explorer.allSections"), ""));
    for (const section of SECTIONS) {
      el.section.append(new Option(i18n().sectionLabel(section), section));
    }
    el.section.value = sectionValue;
  }

  function syncControls() {
    el.search.placeholder = i18n().t("explorer.searchPlaceholder");
    buildSelectOptions();
    syncControlValues();
    el.heatLow.textContent = i18n().t("explorer.lowHigh");
    el.heatHigh.textContent = i18n().t("explorer.more");
    syncTableHeaders();
  }

  function syncControlValues() {
    el.search.value = state.q;
    el.category.value = state.category;
    el.checked.value = state.checked;
    el.section.value = state.section;
    el.topN.value = String(state.topN);
    el.topNOutput.value = String(state.topN);
    el.topNOutput.textContent = String(state.topN);
  }

  function normalize(value) {
    return String(value || "").toLocaleLowerCase();
  }

  function entryHaystack(entry) {
    return [
      entry.id,
      entry.source_text,
      entry.target_text,
      entry.key_term,
      entry.category,
      i18n().categoryLabel(entry.category),
      entry.section_zh,
      i18n().sectionLabel(entry.section_zh),
      entry.subsection_zh,
      entry.chapter_zh,
      entry.translator,
    ]
      .map(normalize)
      .join(" ");
  }

  function applyFilters() {
    const query = normalize(state.q);
    filteredEntries = projectData.entries.filter((entry) => {
      if (state.term && entry.key_term !== state.term) return false;
      if (state.category && entry.category !== state.category) return false;
      if (state.checked && entry.human_checked !== state.checked) return false;
      if (state.section && entry.section_zh !== state.section) return false;
      if (query && !entryHaystack(entry).includes(query)) return false;
      return true;
    });

    sortEntries();
    const pages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
    if (state.page > pages) state.page = pages;
  }

  function compareValues(a, b, key) {
    if (key === "human_checked") {
      const order = { yes: 1, no: 0 };
      return (order[a[key]] || 0) - (order[b[key]] || 0);
    }
    if (key === "category") {
      return i18n().categoryLabel(a[key]).localeCompare(i18n().categoryLabel(b[key]));
    }
    if (key === "section_zh") {
      return SECTIONS.indexOf(a[key]) - SECTIONS.indexOf(b[key]);
    }
    return String(a[key] || "").localeCompare(String(b[key] || ""), undefined, {
      numeric: true,
      sensitivity: "base",
    });
  }

  function sortEntries() {
    const multiplier = state.dir === "asc" ? 1 : -1;
    filteredEntries.sort((a, b) => compareValues(a, b, state.sort) * multiplier);
  }

  function syncUrl() {
    const params = new URLSearchParams();
    if (state.q) params.set("q", state.q);
    if (state.category) params.set("category", state.category);
    if (state.checked) params.set("checked", state.checked);
    if (state.section) params.set("section", state.section);
    if (state.term) params.set("term", state.term);
    if (state.topN !== 15) params.set("top", String(state.topN));
    if (state.sort !== "id") params.set("sort", state.sort);
    if (state.dir !== "asc") params.set("dir", state.dir);
    if (state.page > 1) params.set("page", String(state.page));
    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }

  function update({ updateUrl = true } = {}) {
    applyFilters();
    if (updateUrl) syncUrl();
    renderAll();
  }

  function renderAll() {
    syncControlValues();
    renderTermState();
    renderSummary();
    renderTreemap();
    renderHeatmap();
    renderKwic();
    renderTable();
    syncTableHeaders();
  }

  function renderTermState() {
    el.selectedRow.hidden = !state.term;
    el.selectedText.textContent = state.term
      ? i18n().t("explorer.selectedTerm")(state.term)
      : "";
  }

  function renderSummary() {
    const total = filteredEntries.length;
    el.resultCount.textContent = i18n().t("explorer.resultCount")(total);
    const labels = [];
    if (state.term) labels.push(i18n().t("explorer.filterTerm")(state.term));
    if (state.q && state.q !== state.term) {
      labels.push(i18n().t("explorer.filterSearch")(state.q));
    }
    if (state.category) {
      labels.push(
        i18n().t("explorer.filterCategory")(i18n().categoryLabel(state.category)),
      );
    }
    if (state.checked) {
      labels.push(
        i18n().t("explorer.filterCheck")(i18n().checkedLabel(state.checked)),
      );
    }
    if (state.section) {
      labels.push(
        i18n().t("explorer.filterSection")(i18n().sectionLabel(state.section)),
      );
    }
    el.activeFilters.textContent = labels.length
      ? labels.join(" · ")
      : i18n().t("explorer.noFilters");
    el.resultCount.setAttribute("aria-label", i18n().t("explorer.liveUpdate")(total));
    el.treemapTotal.textContent = String(total);
    el.kwicCount.textContent = String(total);
  }

  function clearSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
  }

  function appendSvgText(svg, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "text");
    node.setAttribute("x", "50%");
    node.setAttribute("y", "48%");
    node.setAttribute("text-anchor", "middle");
    node.setAttribute("fill", "#68655e");
    node.setAttribute("font-size", "14");
    node.textContent = text;
    svg.append(node);
  }

  function renderTreemap() {
    clearSvg(el.treemap);
    const width = Math.max(320, el.treemap.clientWidth || 900);
    const height = Math.max(320, el.treemap.clientHeight || 440);
    el.treemap.setAttribute("viewBox", `0 0 ${width} ${height}`);
    el.treemap.setAttribute("role", "group");
    el.treemap.setAttribute("aria-label", i18n().t("explorer.treemapAria"));

    if (!filteredEntries.length) {
      appendSvgText(el.treemap, i18n().t("explorer.chartEmpty"));
      renderTreemapLegend();
      el.treemapNote.textContent = "";
      return;
    }

    if (!window.d3) {
      appendSvgText(el.treemap, "D3.js is unavailable.");
      return;
    }

    const hierarchyData = {
      name: "All entries",
      children: SECTIONS.map((section) => {
        const sectionEntries = filteredEntries.filter((entry) => entry.section_zh === section);
        return {
          name: section,
          kind: "section",
          children: CATEGORIES.map((category) => ({
            name: category,
            kind: "category",
            section,
            category,
            value: sectionEntries.filter((entry) => entry.category === category).length,
          })).filter((child) => child.value > 0),
        };
      }).filter((group) => group.children.length),
    };

    const root = d3
      .hierarchy(hierarchyData)
      .sum((node) => node.value || 0)
      .sort((a, b) => b.value - a.value);

    d3.treemap()
      .size([width, height])
      .paddingOuter(4)
      .paddingInner(2)
      .round(true)(root);

    const svg = d3.select(el.treemap);
    const groups = root.children || [];

    svg
      .append("g")
      .selectAll("g")
      .data(groups)
      .join("g")
      .attr("class", "treemap-group")
      .append("rect")
      .attr("x", (node) => node.x0)
      .attr("y", (node) => node.y0)
      .attr("width", (node) => Math.max(0, node.x1 - node.x0))
      .attr("height", (node) => Math.max(0, node.y1 - node.y0))
      .attr("fill", "rgba(255,253,248,.32)")
      .attr("stroke", "#d4c9b7")
      .attr("stroke-width", "1")
      .attr("rx", "5");

    const leaves = root.leaves();
    const leafGroups = svg
      .append("g")
      .selectAll("g")
      .data(leaves)
      .join("g")
      .attr("class", "treemap-node")
      .attr("tabindex", "0")
      .attr("role", "button")
      .attr("aria-label", (node) =>
        i18n().t("explorer.treemapLeaf")(
          i18n().sectionLabel(node.data.section),
          i18n().categoryLabel(node.data.category),
          node.value,
        ),
      )
      .style("cursor", "pointer")
      .on("click", (_, node) => selectTreemapCell(node.data))
      .on("keydown", (event, node) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectTreemapCell(node.data);
        }
      });

    leafGroups
      .append("rect")
      .attr("x", (node) => node.x0)
      .attr("y", (node) => node.y0)
      .attr("width", (node) => Math.max(0, node.x1 - node.x0))
      .attr("height", (node) => Math.max(0, node.y1 - node.y0))
      .attr("rx", "3")
      .attr("fill", (node) => COLORS[node.data.category]);

    leafGroups
      .filter((node) => node.x1 - node.x0 >= 66 && node.y1 - node.y0 >= 34)
      .append("text")
      .attr("class", "label-main")
      .attr("x", (node) => node.x0 + 6)
      .attr("y", (node) => node.y0 + 18)
      .attr("fill", "#fffdf8")
      .text((node) => i18n().categoryLabel(node.data.category, true));

    leafGroups
      .filter((node) => node.x1 - node.x0 >= 45 && node.y1 - node.y0 >= 52)
      .append("text")
      .attr("class", "label-meta")
      .attr("x", (node) => node.x0 + 6)
      .attr("y", (node) => node.y0 + 35)
      .attr("fill", "rgba(255,253,248,.88)")
      .text((node) => `${node.value} · ${Math.round((node.value / filteredEntries.length) * 100)}%`);

    const labels = svg
      .append("g")
      .selectAll("g")
      .data(groups)
      .join("g")
      .attr("class", "treemap-section-label")
      .attr("tabindex", "0")
      .attr("role", "button")
      .style("cursor", "pointer")
      .attr("aria-label", (node) =>
        i18n().t("explorer.treemapGroup")(
          i18n().sectionLabel(node.data.name),
          node.value,
        ),
      )
      .on("click", (_, node) => selectTreemapSection(node.data.name))
      .on("keydown", (event, node) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectTreemapSection(node.data.name);
        }
      });

    labels
      .append("rect")
      .attr("x", (node) => node.x0 + 5)
      .attr("y", (node) => node.y0 + 4)
      .attr("width", (node) => Math.min(node.x1 - node.x0 - 10, 180))
      .attr("height", "19")
      .attr("rx", "3")
      .attr("fill", "rgba(255,253,248,.92)");

    labels
      .append("text")
      .attr("x", (node) => node.x0 + 10)
      .attr("y", (node) => node.y0 + 17)
      .attr("fill", "#1f2525")
      .attr("font-size", "11")
      .attr("font-weight", "700")
      .text((node) => i18n().sectionLabel(node.data.name, true));

    renderTreemapLegend();
    el.treemapNote.textContent =
      i18n().getLocale() === i18n().ZH
        ? "選取策略格以同時依篇類與策略篩選；選取篇類標籤可只依篇類篩選。"
        : "Select a strategy cell to filter by section and strategy; select a section label to filter by section only.";
  }

  function renderTreemapLegend() {
    el.treemapLegend.replaceChildren();
    for (const category of CATEGORIES) {
      const count = filteredEntries.filter((entry) => entry.category === category).length;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "legend-button";
      button.dataset.category = category;
      button.setAttribute("aria-pressed", String(state.category === category));
      if (state.category === category) button.classList.add("is-active");
      const swatch = document.createElement("span");
      swatch.className = "legend-swatch";
      swatch.style.backgroundColor = COLORS[category];
      swatch.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = `${i18n().categoryLabel(category)} ${count}`;
      button.append(swatch, label);
      button.addEventListener("click", () => {
        state.category = state.category === category ? "" : category;
        state.page = 1;
        update();
      });
      el.treemapLegend.append(button);
    }
  }

  function selectTreemapCell(data) {
    state.section = data.section;
    state.category = data.category;
    state.page = 1;
    update();
  }

  function selectTreemapSection(section) {
    state.section = state.section === section ? "" : section;
    state.category = "";
    state.page = 1;
    update();
  }

  function renderHeatmap() {
    el.heatmap.replaceChildren();
    el.topNOutput.textContent = String(state.topN);
    el.topNOutput.value = String(state.topN);
    el.heatmap.setAttribute("aria-label", i18n().t("explorer.heatmapAria"));

    if (!filteredEntries.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state heatmap-empty";
      empty.textContent = i18n().t("explorer.chartEmpty");
      el.heatmap.append(empty);
      el.heatmapNote.textContent = "";
      return;
    }

    const counts = new Map();
    for (const entry of filteredEntries) {
      counts.set(entry.key_term, (counts.get(entry.key_term) || 0) + 1);
    }
    const terms = [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-Hant"))
      .slice(0, state.topN);

    const corner = document.createElement("div");
    corner.className = "heatmap-corner";
    corner.textContent = i18n().t("explorer.heatmapForm");
    el.heatmap.append(corner);

    for (const section of SECTIONS) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "heatmap-col-label";
      button.textContent = i18n().sectionLabel(section, true);
      button.setAttribute("aria-label", i18n().t("explorer.heatmapSection")(i18n().sectionLabel(section)));
      button.addEventListener("click", () => {
        state.section = state.section === section ? "" : section;
        state.page = 1;
        update();
      });
      el.heatmap.append(button);
    }

    let max = 1;
    const matrix = [];
    for (const [term, total] of terms) {
      const row = { term, total, cells: {} };
      for (const section of SECTIONS) {
        const value = filteredEntries.filter(
          (entry) => entry.key_term === term && entry.section_zh === section,
        ).length;
        row.cells[section] = value;
        if (value > max) max = value;
      }
      matrix.push(row);
    }
    const shownTotal = matrix.reduce((sum, row) => sum + row.total, 0);
    el.heatmapNote.textContent = i18n().t("explorer.heatmapCoverage")(
      matrix.length,
      shownTotal,
      filteredEntries.length,
    );

    const color = d3.interpolateRgb("#f1ede5", "#9f3d2b");
    for (const row of matrix) {
      const label = document.createElement("button");
      label.type = "button";
      label.className = "heatmap-row-label";
      label.textContent = row.term;
      label.lang = "zh-Hans";
      label.setAttribute("aria-label", i18n().t("explorer.heatmapTerm")(row.term, row.total));
      label.addEventListener("click", () => searchForTerm(row.term));
      el.heatmap.append(label);

      for (const section of SECTIONS) {
        const value = row.cells[section];
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "heatmap-cell";
        cell.dataset.count = String(value);
        cell.textContent = String(value);
        cell.title = i18n().t("explorer.heatmapCell")(
          row.term,
          i18n().sectionLabel(section),
          value,
        );
        cell.setAttribute("aria-label", cell.title);
        if (value > 0) {
          const intensity = Math.pow(value / max, 0.72);
          cell.style.backgroundColor = color(intensity);
          cell.style.color = intensity > 0.52 ? "#fffdf8" : "#1f2525";
          cell.addEventListener("click", () => {
            state.term = row.term;
            state.q = row.term;
            state.section = section;
            state.page = 1;
            update();
            el.search.value = row.term;
          });
        } else {
          cell.disabled = true;
          cell.setAttribute("aria-label", `${row.term}, ${i18n().sectionLabel(section)}: 0`);
        }
        el.heatmap.append(cell);
      }
    }
  }

  function searchForTerm(term) {
    state.term = term;
    state.q = term;
    state.page = 1;
    el.search.value = term;
    update();
  }

  function renderKwic() {
    el.kwicList.replaceChildren();
    el.kwicList.setAttribute("aria-label", i18n().t("explorer.kwicAria"));
    const shown = filteredEntries.slice(0, KWIC_LIMIT);
    el.kwicCount.textContent = String(filteredEntries.length);
    el.kwicNote.textContent = i18n().t("explorer.kwicShowing")(
      shown.length,
      filteredEntries.length,
    );

    if (!shown.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = i18n().t("explorer.chartEmpty");
      el.kwicList.append(empty);
      return;
    }

    for (const entry of shown) {
      const row = document.createElement("article");
      row.className = "kwic-row";

      const context = document.createElement("div");
      context.className = "kwic-context";
      const chinese = document.createElement("p");
      chinese.className = "kwic-chinese";
      chinese.lang = "zh-Hans";

      chinese.append(document.createTextNode(entry.kwic_left || ""));
      const termButton = document.createElement("button");
      termButton.type = "button";
      termButton.className = "kwic-key";
      termButton.textContent = entry.key_term;
      termButton.lang = "zh-Hans";
      termButton.title = i18n().t("explorer.kwicSearch")(entry.key_term);
      termButton.setAttribute("aria-label", termButton.title);
      termButton.addEventListener("click", () => searchForTerm(entry.key_term));
      chinese.append(termButton);
      chinese.append(document.createTextNode(entry.kwic_right || ""));
      context.append(chinese);

      const chapter = document.createElement("button");
      chapter.type = "button";
      chapter.className = "kwic-chapter term-button";
      chapter.textContent = `${i18n().sectionLabel(entry.section_zh)} · ${entry.subsection_zh} · ${entry.chapter_zh}`;
      chapter.addEventListener("click", () => {
        state.section = entry.section_zh;
        state.page = 1;
        update();
      });
      context.append(chapter);

      const translation = document.createElement("div");
      translation.className = "kwic-translation";
      const english = document.createElement("p");
      english.className = "kwic-english";
      english.lang = "en";
      english.textContent = entry.target_text;
      const source = document.createElement("a");
      source.className = "kwic-source-link";
      source.href = entry.source_url;
      source.target = "_blank";
      source.rel = "noopener";
      source.textContent = `${i18n().t("explorer.kwicSource")} · ${entry.id}`;
      translation.append(english, source);
      row.append(context, translation);
      el.kwicList.append(row);
    }
  }

  const COLUMN_LABEL_KEYS = {
    id: "explorer.id",
    key_term: "explorer.form",
    source_text: "explorer.sourceText",
    target_text: "explorer.targetText",
    category: "explorer.category",
    section_zh: "explorer.section",
    human_checked: "explorer.checked",
  };

  function syncTableHeaders() {
    el.table.setAttribute("aria-label", i18n().t("explorer.tableAria"));
    el.export.querySelector(".lang-en").textContent = i18n().labels.en.explorer.exportCsv;
    el.export.querySelector(".lang-zh-hant").textContent =
      i18n().labels["zh-Hant"].explorer.exportCsv;

    el.table.querySelectorAll("th[data-column]").forEach((th) => {
      const column = th.dataset.column;
      const button = th.querySelector("button");
      const active = state.sort === column;
      const label = i18n().t(COLUMN_LABEL_KEYS[column]);
      const indicator = active ? (state.dir === "asc" ? " ↑" : " ↓") : "";
      button.textContent = `${label}${indicator}`;
      button.title = active && state.dir === "asc"
        ? i18n().t("explorer.sortDescending")
        : i18n().t("explorer.sortAscending");
      th.setAttribute("aria-sort", active ? (state.dir === "asc" ? "ascending" : "descending") : "none");
    });

    el.prev.querySelector(".lang-en").textContent = i18n().labels.en.explorer.previous;
    el.prev.querySelector(".lang-zh-hant").textContent = i18n().labels["zh-Hant"].explorer.previous;
    el.next.querySelector(".lang-en").textContent = i18n().labels.en.explorer.next;
    el.next.querySelector(".lang-zh-hant").textContent = i18n().labels["zh-Hant"].explorer.next;
  }

  function renderTable() {
    const total = filteredEntries.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const startIndex = (state.page - 1) * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, total);
    const rows = filteredEntries.slice(startIndex, endIndex);

    el.tableBody.replaceChildren();
    el.tableCount.textContent = `${i18n().t("explorer.pageSize")(PAGE_SIZE)} · ${i18n().t("explorer.resultCount")(total)}`;
    el.tableRange.textContent = total
      ? i18n().t("explorer.showingRows")(startIndex + 1, endIndex, total)
      : i18n().t("explorer.showingRows")(0, 0, 0);
    el.pageLabel.textContent = i18n().t("explorer.page")(state.page, pages);
    el.prev.disabled = state.page <= 1;
    el.next.disabled = state.page >= pages;

    if (!rows.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 8;
      td.className = "empty-state";
      td.textContent = i18n().t("explorer.noRows");
      tr.append(td);
      el.tableBody.append(tr);
      return;
    }

    for (const entry of rows) {
      const tr = document.createElement("tr");

      appendCell(tr, entry.id, "id-cell");

      const termTd = document.createElement("td");
      const termButton = document.createElement("button");
      termButton.type = "button";
      termButton.className = "inline-term";
      termButton.textContent = entry.key_term;
      termButton.lang = "zh-Hans";
      termButton.title = i18n().t("explorer.kwicSearch")(entry.key_term);
      termButton.addEventListener("click", () => searchForTerm(entry.key_term));
      termTd.append(termButton);
      const chapter = document.createElement("span");
      chapter.className = "table-subtext";
      chapter.textContent = `${entry.subsection_zh} · ${entry.chapter_zh}`;
      termTd.append(chapter);
      tr.append(termTd);

      appendCell(tr, entry.source_text, "source-cell", "zh-Hans");
      appendCell(tr, entry.target_text, "target-cell", "en");
      appendCell(tr, i18n().categoryLabel(entry.category), "category-cell");
      appendCell(tr, i18n().sectionLabel(entry.section_zh), "section-cell");

      const checkTd = document.createElement("td");
      const pill = document.createElement("span");
      pill.className = `status-pill${entry.human_checked === "yes" ? "" : " no"}`;
      pill.textContent = entry.human_checked === "yes"
        ? i18n().t("explorer.yes")
        : i18n().t("explorer.no");
      checkTd.append(pill);
      tr.append(checkTd);

      const sourceTd = document.createElement("td");
      const sourceLink = document.createElement("a");
      sourceLink.href = entry.source_url;
      sourceLink.target = "_blank";
      sourceLink.rel = "noopener";
      sourceLink.className = "source-link";
      sourceLink.textContent = i18n().t("explorer.source");
      sourceTd.append(sourceLink);
      tr.append(sourceTd);

      el.tableBody.append(tr);
    }
  }

  function appendCell(row, value, className = "", lang = "") {
    const td = document.createElement("td");
    if (className) td.className = className;
    if (lang) td.lang = lang;
    td.textContent = value;
    row.append(td);
  }

  function resetState() {
    state.q = "";
    state.category = "";
    state.checked = "";
    state.section = "";
    state.term = "";
    state.topN = 15;
    state.sort = "id";
    state.dir = "asc";
    state.page = 1;
    syncControls();
    update();
  }

  function exportCsv() {
    const headers = [
      "id",
      "source_text",
      "target_text",
      "source",
      "category",
      "human_checked",
      "unit",
      "key_term",
      "translator",
      "section_zh",
      "subsection_zh",
      "chapter_zh",
      "source_url",
    ];
    const lines = [headers.join(",")];
    for (const entry of filteredEntries) {
      lines.push(headers.map((header) => csvCell(entry[header])).join(","));
    }
    const blob = new Blob([`\ufeff${lines.join("\r\n")}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "shijing_reduplication_filtered.csv";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function csvCell(value) {
    const text = String(value ?? "");
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function bindEvents() {
    el.search.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        const value = el.search.value.trim();
        if (state.term && value !== state.term) state.term = "";
        state.q = value;
        state.page = 1;
        update();
      }, 160);
    });

    el.form.addEventListener("submit", (event) => event.preventDefault());
    el.category.addEventListener("change", () => {
      state.category = el.category.value;
      state.page = 1;
      update();
    });
    el.checked.addEventListener("change", () => {
      state.checked = el.checked.value;
      state.page = 1;
      update();
    });
    el.section.addEventListener("change", () => {
      state.section = el.section.value;
      state.page = 1;
      update();
    });
    el.reset.addEventListener("click", resetState);
    el.clearTerm.addEventListener("click", () => {
      state.term = "";
      state.q = "";
      el.search.value = "";
      state.page = 1;
      update();
      el.search.focus();
    });
    el.topN.addEventListener("input", () => {
      state.topN = clampTopN(el.topN.value);
      el.topNOutput.value = String(state.topN);
      el.topNOutput.textContent = String(state.topN);
      update();
    });
    el.table.querySelector("thead").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-sort]");
      if (!button) return;
      const column = button.dataset.sort;
      if (state.sort === column) {
        state.dir = state.dir === "asc" ? "desc" : "asc";
      } else {
        state.sort = column;
        state.dir = "asc";
      }
      state.page = 1;
      update();
    });
    el.prev.addEventListener("click", () => {
      if (state.page <= 1) return;
      state.page -= 1;
      update();
      document.querySelector("#table-panel").scrollIntoView({ block: "start" });
    });
    el.next.addEventListener("click", () => {
      const pages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
      if (state.page >= pages) return;
      state.page += 1;
      update();
      document.querySelector("#table-panel").scrollIntoView({ block: "start" });
    });
    el.export.addEventListener("click", exportCsv);
    window.addEventListener("site:localechange", () => {
      syncControls();
      renderAll();
    });
  }

  async function init() {
    cacheElements();
    readUrlState();
    bindEvents();
    try {
      projectData = await window.loadCorpusData();
      syncControls();
      update({ updateUrl: true });
    } catch (error) {
      const message =
        i18n().getLocale() === i18n().ZH
          ? "語料載入失敗。請確認 assets/data.json 與 assets/data.js 均存在。"
          : "The corpus could not be loaded. Check that assets/data.json and assets/data.js exist.";
      el.resultCount.textContent = message;
      el.resultCount.setAttribute("role", "alert");
      el.kwicList.replaceChildren();
      const errorMessage = document.createElement("p");
      errorMessage.className = "empty-state";
      errorMessage.textContent = message;
      el.kwicList.append(errorMessage);
      console.error(error);
    }
  }

  init();
})();
