(function (root) {
  "use strict";

  const DEFAULT_TERMINAL_SETTINGS = {
    widthVw: 60,
    heightVh: 44,
    fontPx: 17,
  };

  function toCssValues(settings) {
    return {
      width: settings.widthVw + "vw",
      height: settings.heightVh + "vh",
      fontSize: settings.fontPx + "px",
    };
  }

  const api = {
    DEFAULT_TERMINAL_SETTINGS,
    toCssValues,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  root.ReplaySettings = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
