const assert = require("node:assert/strict");
const search = require("./search.js");

assert.equal(search.textMatchesQuery("Bash(time ./tool)", "bash"), true);
assert.equal(search.textMatchesQuery("修复后的验证结果", "验证"), true);
assert.equal(search.textMatchesQuery("total_seconds=13.578", "missing"), false);
assert.equal(search.textMatchesQuery("anything", "   "), false);

assert.equal(search.resolveNextSearchIndex(0, -1, 1), -1);
assert.equal(search.resolveNextSearchIndex(3, -1, 1), 0);
assert.equal(search.resolveNextSearchIndex(3, -1, -1), 2);
assert.equal(search.resolveNextSearchIndex(3, 2, 1), 0);
assert.equal(search.resolveNextSearchIndex(3, 0, -1), 2);

console.log("search tests passed");
