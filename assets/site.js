(() => {
  "use strict";

  const LOCALE_KEY = "shijing-explorer-locale";
  const ZH = "zh-Hant";
  const EN = "en";

  const LABELS = {
    en: {
      nav: {
        home: "Overview",
        explorer: "Corpus explorer",
        report: "Learning report",
        codebook: "Codebook",
        declaration: "AI use",
      },
      categories: {
        "拟声对应": "Onomatopoeic correspondence",
        "形式重复对应": "Formal repetition",
        "语义直译": "Semantic literal",
        "韵律补偿": "Prosodic compensation",
        "省略": "Omission",
      },
      categoryShort: {
        "拟声对应": "Onomatopoeia",
        "形式重复对应": "Formal repetition",
        "语义直译": "Semantic literal",
        "韵律补偿": "Prosodic comp.",
        "省略": "Omission",
      },
      sections: {
        "国风": "Airs of the States",
        "小雅": "Minor Odes",
        "大雅": "Major Odes",
        "颂": "Hymns",
      },
      sectionShort: {
        "国风": "Airs",
        "小雅": "Minor Odes",
        "大雅": "Major Odes",
        "颂": "Hymns",
      },
      checked: {
        yes: "Manually checked",
        no: "Not checked",
        all: "All verification states",
      },
      common: {
        categories: {
          "拟声对应": "Onomatopoeic correspondence",
          "形式重复对应": "Formal repetition",
          "语义直译": "Semantic literal",
          "韵律补偿": "Prosodic compensation",
          "省略": "Omission",
        },
      },
      explorer: {
        loading: "Loading the corpus…",
        search: "Keyword",
        searchPlaceholder: "Try 蒼蒼, repetition, or Long, long",
        category: "Strategy",
        allCategories: "All strategies",
        verification: "Human check",
        allChecks: "All verification states",
        checkedYes: "Checked entries only",
        checkedNo: "Not yet checked",
        section: "Canonical section",
        allSections: "All sections",
        reset: "Reset view",
        resultCount: (n) => `${n.toLocaleString()} matching entries`,
        noFilters: "No filters applied.",
        filterTerm: (term) => `term “${term}”`,
        filterSearch: (q) => `search “${q}”`,
        filterCategory: (category) => `strategy: ${category}`,
        filterCheck: (check) => `verification: ${check}`,
        filterSection: (section) => `section: ${section}`,
        clearTerm: "Clear selected term",
        selectedTerm: (term) => `Selected term: ${term}`,
        treemapTitle: "Strategy landscape by canonical section",
        treemapCaption:
          "Question: How are the five translation strategies distributed within each canonical section?",
        treemapType: "Interactive hierarchical treemap",
        treemapAria:
          "Treemap of translation strategies grouped by the four canonical sections. Select a section or strategy to filter the corpus.",
        treemapGroup: (section, n) => `${section}: ${n} entries`,
        treemapLeaf: (section, category, n) =>
          `${section}, ${category}: ${n} entries. Select to filter.`,
        treemapTotal: (n) => `${n} entries represented`,
        heatmapTitle: "Frequent forms across the four sections",
        heatmapCaption:
          "Question: Which recurrent reduplicative forms concentrate in different canonical sections?",
        heatmapType: "Interactive distributional heatmap",
        heatmapAria:
          "Heatmap showing the most frequent reduplicative forms across the four canonical sections.",
        topTerms: "Number of frequent forms",
        topTermsHelp:
          "Use the slider to change how many high-frequency forms appear. Cell values retain the active filters.",
        heatmapCoverage: (shown, coverage, total) =>
          `Showing the top ${shown} forms, which account for ${coverage} of ${total} filtered entries. The slider changes the cut-off; every cell retains the active filters.`,
        heatmapForm: "Reduplicative form",
        heatmapCell: (term, section, n) =>
          `${term} in ${section}: ${n} ${n === 1 ? "entry" : "entries"}. Select to filter by this term and section.`,
        heatmapTerm: (term, n) =>
          `${term}: ${n} ${n === 1 ? "entry" : "entries"}. Select to search this term.`,
        heatmapSection: (section) =>
          `Filter by ${section}`,
        heatCount: (n) => `${n} ${n === 1 ? "entry" : "entries"}`,
        lowHigh: "Fewer",
        more: "More",
        kwicTitle: "Bilingual keyword in context",
        kwicCaption:
          "Question: How does the selected reduplicative form appear in its Chinese context and in Waley's aligned English wording?",
        kwicType: "Interactive lexical KWIC viewer",
        kwicAria: "Bilingual keyword-in-context examples from the filtered corpus.",
        kwicShowing: (shown, total) =>
          `Showing ${shown.toLocaleString()} of ${total.toLocaleString()} matching entries. The full set remains available in the data table.`,
        kwicSearch: (term) => `Search all uses of ${term}`,
        kwicSource: "Open source record",
        tableTitle: "Interactive data table",
        tableCaption:
          "Question: Which individual source-target pairs support the patterns shown in the visualizations?",
        tableType: "Sortable, filterable and exportable data grid",
        tableAria: "Filtered corpus data table",
        exportCsv: "Export filtered CSV",
        pageSize: (n) => `${n} rows per page`,
        previous: "Previous",
        next: "Next",
        page: (page, pages) => `Page ${page} of ${pages}`,
        showingRows: (start, end, total) =>
          `Showing ${start}–${end} of ${total.toLocaleString()}`,
        noRows: "No entries match the current view. Try removing a filter.",
        id: "ID",
        form: "Reduplicative form",
        sourceText: "Chinese source",
        targetText: "Arthur Waley translation",
        category: "Strategy",
        section: "Section",
        checked: "Human check",
        chapter: "Chapter",
        source: "Source",
        yes: "Yes",
        no: "No",
        sortAscending: "Sort ascending",
        sortDescending: "Sort descending",
        chartEmpty: "No entries are available under the current filters.",
        liveUpdate: (n) =>
          `${n.toLocaleString()} matching entries. Visualizations and the table have updated.`,
      },
    },
    "zh-Hant": {
      nav: {
        home: "總覽",
        explorer: "語料探索",
        report: "學習報告",
        codebook: "編碼手冊",
        declaration: "AI 使用",
      },
      categories: {
        "拟声对应": "擬聲對應",
        "形式重复对应": "形式重複對應",
        "语义直译": "語義直譯",
        "韵律补偿": "韻律補償",
        "省略": "省略",
      },
      categoryShort: {
        "拟声对应": "擬聲",
        "形式重复对应": "形式重複",
        "语义直译": "語義直譯",
        "韵律补偿": "韻律補償",
        "省略": "省略",
      },
      sections: {
        "国风": "國風",
        "小雅": "小雅",
        "大雅": "大雅",
        "颂": "頌",
      },
      sectionShort: {
        "国风": "國風",
        "小雅": "小雅",
        "大雅": "大雅",
        "颂": "頌",
      },
      checked: {
        yes: "已人工核驗",
        no: "尚未核驗",
        all: "全部核驗狀態",
      },
      common: {
        categories: {
          "拟声对应": "擬聲對應",
          "形式重复对应": "形式重複對應",
          "语义直译": "語義直譯",
          "韵律补偿": "韻律補償",
          "省略": "省略",
        },
      },
      explorer: {
        loading: "正在載入語料……",
        search: "關鍵詞",
        searchPlaceholder: "可輸入「蒼蒼」、repetition 或 Long, long",
        category: "策略",
        allCategories: "全部策略",
        verification: "人工核驗",
        allChecks: "全部核驗狀態",
        checkedYes: "僅已核驗詞條",
        checkedNo: "尚未核驗",
        section: "《詩經》篇類",
        allSections: "全部篇類",
        reset: "重設視圖",
        resultCount: (n) => `共 ${n.toLocaleString()} 條相符詞條`,
        noFilters: "目前未套用篩選。",
        filterTerm: (term) => `疊詞「${term}」`,
        filterSearch: (q) => `搜尋「${q}」`,
        filterCategory: (category) => `策略：${category}`,
        filterCheck: (check) => `核驗：${check}`,
        filterSection: (section) => `篇類：${section}`,
        clearTerm: "清除已選疊詞",
        selectedTerm: (term) => `已選疊詞：${term}`,
        treemapTitle: "篇類中的翻譯策略版圖",
        treemapCaption: "研究問題：五種翻譯策略在四個篇類中如何分布？",
        treemapType: "可互動的層級樹狀圖",
        treemapAria:
          "按《詩經》四個篇類分組的翻譯策略樹狀圖。選取篇類或策略即可篩選語料。",
        treemapGroup: (section, n) => `${section}：${n} 條詞條`,
        treemapLeaf: (section, category, n) =>
          `${section}的${category}：${n} 條詞條。選取以篩選。`,
        treemapTotal: (n) => `圖中合計 ${n} 條詞條`,
        heatmapTitle: "四個篇類中的高頻疊詞",
        heatmapCaption: "研究問題：哪些反覆出現的疊詞集中於不同篇類？",
        heatmapType: "可互動的分布熱圖",
        heatmapAria: "顯示高頻疊詞在四個《詩經》篇類中分布情況的熱圖。",
        topTerms: "顯示的高頻疊詞數",
        topTermsHelp: "拖動滑桿可改變顯示的高頻疊詞數；格內數字仍套用目前的全部篩選。",
        heatmapCoverage: (shown, coverage, total) =>
          `顯示前 ${shown} 個高頻疊詞，共涵蓋 ${total} 條篩選結果中的 ${coverage} 條。拖動滑桿可調整顯示數量；每格均套用目前篩選。`,
        heatmapForm: "疊詞形式",
        heatmapCell: (term, section, n) =>
          `${section}中的「${term}」：${n} 條詞條。選取後同時依疊詞與篇類篩選。`,
        heatmapTerm: (term, n) => `「${term}」：${n} 條詞條。選取後搜尋此疊詞。`,
        heatmapSection: (section) => `依${section}篩選`,
        heatCount: (n) => `${n} 條`,
        lowHigh: "較少",
        more: "較多",
        kwicTitle: "雙語關鍵詞語境",
        kwicCaption:
          "研究問題：所選疊詞如何出現在中文語境，以及 Waley 對應的英文措辭中？",
        kwicType: "可互動的詞彙 KWIC 檢視器",
        kwicAria: "目前篩選語料中的雙語關鍵詞語境示例。",
        kwicShowing: (shown, total) =>
          `顯示 ${shown.toLocaleString()}／${total.toLocaleString()} 條相符詞條；完整結果仍可在資料表查閱。`,
        kwicSearch: (term) => `搜尋「${term}」的所有用例`,
        kwicSource: "開啟來源記錄",
        tableTitle: "可互動資料表",
        tableCaption: "研究問題：哪些個別原文—譯文配對支持視覺化所呈現的模式？",
        tableType: "可排序、篩選及匯出的資料表",
        tableAria: "已篩選的語料資料表",
        exportCsv: "匯出目前篩選結果 CSV",
        pageSize: (n) => `每頁 ${n} 列`,
        previous: "上一頁",
        next: "下一頁",
        page: (page, pages) => `第 ${page}／${pages} 頁`,
        showingRows: (start, end, total) =>
          `顯示第 ${start}–${end} 列，共 ${total.toLocaleString()} 列`,
        noRows: "目前視圖沒有相符詞條。可嘗試移除部分篩選。",
        id: "編號",
        form: "疊詞形式",
        sourceText: "中文原文",
        targetText: "Arthur Waley 譯文",
        category: "翻譯策略",
        section: "篇類",
        checked: "人工核驗",
        chapter: "篇章",
        source: "來源",
        yes: "是",
        no: "否",
        sortAscending: "升冪排序",
        sortDescending: "降冪排序",
        chartEmpty: "目前篩選條件下沒有可顯示的詞條。",
        liveUpdate: (n) =>
          `共 ${n.toLocaleString()} 條相符詞條；視覺化與資料表已更新。`,
      },
    },
  };

  function initialLocale() {
    try {
      const stored = window.localStorage.getItem(LOCALE_KEY);
      if (stored === ZH || stored === EN) return stored;
    } catch (_) {
      // Local storage can be unavailable in privacy-restricted contexts.
    }
    return EN;
  }

  const locale = initialLocale();
  document.body.dataset.locale = locale;
  document.documentElement.lang = locale;

  function getLocale() {
    return document.body.dataset.locale === ZH ? ZH : EN;
  }

  function t(key) {
    const parts = String(key).split(".");
    let current = LABELS[getLocale()];
    for (const part of parts) {
      current = current?.[part];
      if (current == null) break;
    }
    return current;
  }

  function categoryLabel(value, short = false) {
    const group = short ? "categoryShort" : "categories";
    return LABELS[getLocale()][group][value] || value;
  }

  function sectionLabel(value, short = false) {
    const group = short ? "sectionShort" : "sections";
    return LABELS[getLocale()][group][value] || value;
  }

  function checkedLabel(value) {
    if (value === "yes") return t("checked.yes");
    if (value === "no") return t("checked.no");
    return t("checked.all");
  }

  function updateLanguageButton() {
    const button = document.querySelector("[data-language-toggle]");
    if (!button) return;
    const targetIsZh = getLocale() !== ZH;
    button.textContent = targetIsZh ? "繁中" : "EN";
    button.setAttribute(
      "aria-label",
      targetIsZh ? "Switch the interface to Traditional Chinese" : "切換至英文介面",
    );
    button.setAttribute("title", targetIsZh ? "繁體中文" : "English");
  }

  function updatePageTitle() {
    const page = document.body.dataset.page || "home";
    const titles = {
      home: {
        en: "Repetition across the Book of Songs",
        "zh-Hant": "《詩經》疊詞英譯辨析",
      },
      explorer: {
        en: "Corpus explorer · Repetition across the Book of Songs",
        "zh-Hant": "語料探索 · 《詩經》疊詞英譯辨析",
      },
      report: {
        en: "Learning report · Repetition across the Book of Songs",
        "zh-Hant": "學習報告 · 《詩經》疊詞英譯辨析",
      },
      codebook: {
        en: "Codebook · Repetition across the Book of Songs",
        "zh-Hant": "編碼手冊 · 《詩經》疊詞英譯辨析",
      },
      "ai-use": {
        en: "AI Use Declaration · Repetition across the Book of Songs",
        "zh-Hant": "AI 使用聲明 · 《詩經》疊詞英譯辨析",
      },
    };
    document.title = titles[page]?.[getLocale()] || document.title;
    const nav = document.querySelector("[data-site-nav]");
    if (nav) {
      nav.setAttribute(
        "aria-label",
        getLocale() === ZH ? "主要導覽" : "Primary navigation",
      );
    }
    const toggle = document.querySelector("[data-nav-toggle]");
    if (toggle) {
      toggle.setAttribute("aria-label", getLocale() === ZH ? "開啟導覽" : "Open navigation");
    }
  }

  function setLocale(nextLocale) {
    const safeLocale = nextLocale === ZH ? ZH : EN;
    if (safeLocale === getLocale()) return;
    document.body.dataset.locale = safeLocale;
    document.documentElement.lang = safeLocale;
    try {
      window.localStorage.setItem(LOCALE_KEY, safeLocale);
    } catch (_) {
      // The interface still works for this page view without persistence.
    }
    updateLanguageButton();
    updatePageTitle();
    window.dispatchEvent(
      new CustomEvent("site:localechange", { detail: { locale: safeLocale } }),
    );
  }

  function initNavigation() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    const current = path === "" ? "index.html" : path;
    document.querySelectorAll("[data-nav]").forEach((link) => {
      const target = link.getAttribute("data-nav");
      if (target === current) link.setAttribute("aria-current", "page");
    });

    const toggle = document.querySelector("[data-nav-toggle]");
    const nav = document.querySelector("[data-site-nav]");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        nav.classList.toggle("is-open", !open);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          toggle.setAttribute("aria-expanded", "false");
          nav.classList.remove("is-open");
          toggle.focus();
        }
      });
      document.addEventListener("click", (event) => {
        if (!nav.contains(event.target) && !toggle.contains(event.target)) {
          toggle.setAttribute("aria-expanded", "false");
          nav.classList.remove("is-open");
        }
      });
    }
  }

  function initLanguageToggle() {
    updateLanguageButton();
    updatePageTitle();
    const button = document.querySelector("[data-language-toggle]");
    if (!button) return;
    button.addEventListener("click", () => {
      setLocale(getLocale() === EN ? ZH : EN);
    });
  }

  async function hydrateProjectStats() {
    const targets = document.querySelectorAll("[data-project-stat]");
    if (!targets.length) return;
    try {
      const { meta } = await window.loadCorpusData();
      targets.forEach((node) => {
        const key = node.dataset.projectStat;
        const value = meta[key];
        if (value != null) node.textContent = Number(value).toLocaleString();
      });
    } catch (_) {
      // The home page retains its checked static totals if data loading fails.
    }
  }

  window.SiteI18n = {
    EN,
    ZH,
    getLocale,
    setLocale,
    t,
    categoryLabel,
    sectionLabel,
    checkedLabel,
    labels: LABELS,
  };

  initNavigation();
  initLanguageToggle();
  hydrateProjectStats();
})();
