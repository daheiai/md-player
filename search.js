(function (root) {
  "use strict";

  function normalizeSearchText(value) {
    return String(value || "").toLocaleLowerCase();
  }

  function textMatchesQuery(text, query) {
    const needle = normalizeSearchText(query).trim();
    if (needle.length === 0) {
      return false;
    }
    return normalizeSearchText(text).includes(needle);
  }

  function resolveNextSearchIndex(matchCount, currentIndex, direction) {
    if (matchCount <= 0) {
      return -1;
    }
    if (currentIndex < 0) {
      return direction < 0 ? matchCount - 1 : 0;
    }
    return (currentIndex + direction + matchCount) % matchCount;
  }

  function collectSearchMatches(container, query) {
    if (!query || !container) {
      return [];
    }
    return Array.from(container.querySelectorAll(".terminal-line, .terminal-code, .terminal-table")).filter(function (element) {
      return textMatchesQuery(element.textContent, query);
    });
  }

  function clearSearchState(container) {
    if (!container) {
      return;
    }
    container.querySelectorAll(".search-match, .search-active").forEach(function (element) {
      element.classList.remove("search-match", "search-active");
    });
  }

  function activateSearchMatch(matches, index) {
    matches.forEach(function (element) {
      element.classList.remove("search-active");
      element.classList.add("search-match");
    });

    const active = matches[index];
    if (active) {
      active.classList.add("search-active");
      active.scrollIntoView({ block: "center", inline: "nearest" });
    }
  }

  const api = {
    activateSearchMatch,
    clearSearchState,
    collectSearchMatches,
    normalizeSearchText,
    resolveNextSearchIndex,
    textMatchesQuery,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  root.ReplaySearch = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
