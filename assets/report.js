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

  let entries = [];
  const i18n = () => window.SiteI18n;

  function clear(node) {
    node.replaceChildren();
  }

  function percent(value, total) {
    return total ? (value / total) * 100 : 0;
  }

  function formatPercent(value) {
    return `${value.toFixed(1)}%`;
  }

  function renderStrategyBars() {
    const container = document.querySelector("#report-strategy-bars");
    if (!container || !entries.length) return;
    clear(container);
    const total = entries.length;
    const summary = [];

    for (const category of CATEGORIES) {
      const count = entries.filter((entry) => entry.category === category).length;
      const share = percent(count, total);
      summary.push(`${i18n().categoryLabel(category)}: ${count} (${formatPercent(share)})`);

      const row = document.createElement("div");
      row.className = "mini-row";

      const label = document.createElement("span");
      label.className = "mini-label";
      label.textContent = i18n().categoryLabel(category);

      const track = document.createElement("span");
      track.className = "mini-track";
      const fill = document.createElement("span");
      fill.className = "mini-fill";
      fill.style.width = `${share}%`;
      fill.style.backgroundColor = COLORS[category];
      track.append(fill);

      const value = document.createElement("span");
      value.className = "mini-value";
      value.textContent = `${count} · ${formatPercent(share)}`;

      row.append(label, track, value);
      container.append(row);
    }
    container.setAttribute("aria-label", summary.join("; "));
  }

  function renderSectionBars() {
    const container = document.querySelector("#report-section-bars");
    const legend = document.querySelector("#report-section-legend");
    if (!container || !legend || !entries.length) return;
    clear(container);
    clear(legend);

    const ariaRows = [];
    for (const section of SECTIONS) {
      const sectionEntries = entries.filter((entry) => entry.section_zh === section);
      const total = sectionEntries.length;
      const row = document.createElement("div");
      row.className = "stack-row";

      const label = document.createElement("span");
      label.className = "stack-label";
      label.textContent = i18n().sectionLabel(section, true);

      const track = document.createElement("span");
      track.className = "stack-track";
      const rowSummary = [];
      for (const category of CATEGORIES) {
        const count = sectionEntries.filter((entry) => entry.category === category).length;
        if (!count) continue;
        const segment = document.createElement("span");
        segment.className = "stack-segment";
        segment.style.width = `${percent(count, total)}%`;
        segment.style.backgroundColor = COLORS[category];
        segment.title = `${i18n().categoryLabel(category)}: ${count}/${total} (${formatPercent(percent(count, total))})`;
        track.append(segment);
        rowSummary.push(segment.title);
      }

      const value = document.createElement("span");
      value.className = "stack-value";
      value.textContent = String(total);
      row.append(label, track, value);
      container.append(row);
      ariaRows.push(
        `${i18n().sectionLabel(section)} (${total}): ${rowSummary.join(", ")}`,
      );
    }
    container.setAttribute("aria-label", ariaRows.join("; "));

    for (const category of CATEGORIES) {
      const item = document.createElement("span");
      item.className = "legend-item";
      const swatch = document.createElement("span");
      swatch.className = "legend-swatch";
      swatch.style.backgroundColor = COLORS[category];
      swatch.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.textContent = i18n().categoryLabel(category);
      item.append(swatch, text);
      legend.append(item);
    }
  }

  function render() {
    renderStrategyBars();
    renderSectionBars();
  }

  async function init() {
    try {
      const data = await window.loadCorpusData();
      entries = data.entries;
      render();
      window.addEventListener("site:localechange", render);
    } catch (error) {
      const container = document.querySelector("#report-strategy-bars");
      if (container) {
        container.textContent =
          "The report chart could not load. Check that assets/data.json and assets/data.js exist.";
      }
      console.error(error);
    }
  }

  init();
})();
