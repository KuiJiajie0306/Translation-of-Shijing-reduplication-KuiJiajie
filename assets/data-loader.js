(() => {
  "use strict";

  let cache;
  let scriptPromise;

  function loadOfflineData() {
    if (window.__SHIJING_CORPUS_DATA__) {
      return Promise.resolve(window.__SHIJING_CORPUS_DATA__);
    }
    if (scriptPromise) return scriptPromise;

    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL("./assets/data.js", document.baseURI).href;
      script.onload = () => {
        if (window.__SHIJING_CORPUS_DATA__) {
          resolve(window.__SHIJING_CORPUS_DATA__);
        } else {
          reject(new Error("The offline corpus data is empty."));
        }
      };
      script.onerror = () => reject(new Error("The offline corpus data could not be loaded."));
      document.head.append(script);
    });
    return scriptPromise;
  }

  async function loadCorpusData() {
    if (cache) return cache;

    if (window.location.protocol !== "file:") {
      try {
        const response = await fetch("./assets/data.json");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        cache = await response.json();
        return cache;
      } catch (error) {
        console.warn("JSON loading failed; using the bundled offline data.", error);
      }
    }

    cache = await loadOfflineData();
    return cache;
  }

  window.loadCorpusData = loadCorpusData;
})();
