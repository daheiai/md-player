const assert = require("node:assert/strict");
const settings = require("./settings.js");

assert.deepEqual(settings.DEFAULT_TERMINAL_SETTINGS, {
  widthVw: 60,
  heightVh: 44,
  fontPx: 17,
});

assert.deepEqual(settings.toCssValues(settings.DEFAULT_TERMINAL_SETTINGS), {
  width: "60vw",
  height: "44vh",
  fontSize: "17px",
});

console.log("settings tests passed");
