(function () {
  "use strict";

  const fileInput = document.getElementById("fileInput");
  const terminal = document.getElementById("terminal");
  const terminalContent = document.getElementById("terminalContent");
  const widthControl = document.getElementById("widthControl");
  const heightControl = document.getElementById("heightControl");
  const fontControl = document.getElementById("fontControl");
  const searchInput = document.getElementById("searchInput");
  const searchPrev = document.getElementById("searchPrev");
  const searchNext = document.getElementById("searchNext");
  const searchCount = document.getElementById("searchCount");
  let searchMatches = [];
  let activeSearchIndex = -1;

  function applyDefaultSettings() {
    const defaults = window.ReplaySettings.DEFAULT_TERMINAL_SETTINGS;
    const cssValues = window.ReplaySettings.toCssValues(defaults);
    terminal.style.width = cssValues.width;
    terminal.style.height = cssValues.height;
    terminal.style.setProperty("--terminal-font-size", cssValues.fontSize);
    widthControl.value = defaults.widthVw;
    heightControl.value = defaults.heightVh;
    fontControl.value = defaults.fontPx;
  }

  function setTerminalSize(width, height) {
    terminal.style.width = width;
    terminal.style.height = height;
  }

  function setPreset(preset) {
    if (preset === "full") {
      setTerminalSize("94vw", "90vh");
      widthControl.value = 94;
      heightControl.value = 90;
      return;
    }

    const ratios = {
      "16:9": 16 / 9,
      "4:3": 4 / 3,
      "1:1": 1,
      "9:16": 9 / 16,
    };
    const ratio = ratios[preset] || ratios["16:9"];
    const maxWidth = Math.max(360, window.innerWidth * 0.84);
    const maxHeight = Math.max(260, window.innerHeight * 0.82);
    let width = maxWidth;
    let height = width / ratio;

    if (height > maxHeight) {
      height = maxHeight;
      width = height * ratio;
    }

    setTerminalSize(Math.round(width) + "px", Math.round(height) + "px");
    widthControl.value = Math.round((width / window.innerWidth) * 100);
    heightControl.value = Math.round((height / window.innerHeight) * 100);
  }

  function showTranscript(text) {
    terminalContent.innerHTML = window.TerminalRenderer.renderMarkdownTranscript(text);
    terminal.hidden = false;
    document.body.classList.add("is-loaded");
    terminalContent.scrollTop = 0;
    resetSearch();
    terminal.focus();
  }

  function updateSearchCount() {
    searchCount.textContent = searchMatches.length > 0 ? activeSearchIndex + 1 + "/" + searchMatches.length : "0/0";
  }

  function resetSearch() {
    window.ReplaySearch.clearSearchState(terminalContent);
    searchMatches = [];
    activeSearchIndex = -1;
    updateSearchCount();
  }

  function runSearch(direction) {
    const query = searchInput.value;
    window.ReplaySearch.clearSearchState(terminalContent);
    searchMatches = window.ReplaySearch.collectSearchMatches(terminalContent, query);
    activeSearchIndex = window.ReplaySearch.resolveNextSearchIndex(searchMatches.length, activeSearchIndex, direction);
    window.ReplaySearch.activateSearchMatch(searchMatches, activeSearchIndex);
    updateSearchCount();
  }

  function readFile(file) {
    const reader = new FileReader();

    reader.addEventListener("load", function () {
      showTranscript(reader.result || "");
    });

    reader.readAsText(file, "utf-8");
  }

  fileInput.addEventListener("change", function (event) {
    const file = event.target.files && event.target.files[0];
    if (file) {
      readFile(file);
    }
  });

  terminal.addEventListener("dragover", function (event) {
    event.preventDefault();
  });

  terminal.addEventListener("drop", function (event) {
    event.preventDefault();
    const file = event.dataTransfer.files && event.dataTransfer.files[0];
    if (file) {
      readFile(file);
    }
  });

  widthControl.addEventListener("input", function () {
    terminal.style.width = widthControl.value + "vw";
  });

  heightControl.addEventListener("input", function () {
    terminal.style.height = heightControl.value + "vh";
  });

  fontControl.addEventListener("input", function () {
    terminal.style.setProperty("--terminal-font-size", fontControl.value + "px");
  });

  searchInput.addEventListener("input", function () {
    activeSearchIndex = -1;
    if (searchInput.value.trim().length === 0) {
      resetSearch();
      return;
    }
    runSearch(1);
  });

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      runSearch(event.shiftKey ? -1 : 1);
    }
  });

  searchPrev.addEventListener("click", function () {
    runSearch(-1);
  });

  searchNext.addEventListener("click", function () {
    runSearch(1);
  });

  document.querySelectorAll("[data-preset]").forEach(function (button) {
    button.addEventListener("click", function () {
      setPreset(button.dataset.preset);
    });
  });

  document.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
      event.preventDefault();
      searchInput.focus();
      searchInput.select();
    }
  });

  applyDefaultSettings();
})();
