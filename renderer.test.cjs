const assert = require("node:assert/strict");
const renderer = require("./renderer.js");

const transcript = [
  "# Session",
  "",
  "Plain <danger> & text",
  "",
  "```bash",
  "echo \"hello\" # greet",
  "```",
  "",
  "```cpp",
  "if (count >= 42) return std::string(\"ready\");",
  "```",
].join("\n");

const html = renderer.renderMarkdownTranscript(transcript);

assert.match(html, /Plain &lt;danger&gt; &amp; text/);
assert.match(html, /terminal-code language-bash/);
assert.match(html, /terminal-code language-cpp/);
assert.match(html, /<span class="token string">&quot;hello&quot;<\/span>/);
assert.match(html, /<span class="token comment"># greet<\/span>/);
assert.match(html, /<span class="token keyword">if<\/span>/);
assert.match(html, /<span class="token number">42<\/span>/);

assert.equal(renderer.escapeHtml("<>&\"'"), "&lt;&gt;&amp;&quot;&#039;");

const jsonHtml = renderer.highlightCode('{"name": true, "value": 7}', "json");
assert.match(jsonHtml, /<span class="token property">&quot;name&quot;<\/span>:/);
assert.match(jsonHtml, /<span class="token keyword">true<\/span>/);
assert.match(jsonHtml, /<span class="token number">7<\/span>/);

const terminalHtml = renderer.renderMarkdownTranscript('⏺ Bash(time ./tool --fast "run")');
assert.match(terminalHtml, /<span class="line-marker tool-marker">●<\/span>/);
assert.match(terminalHtml, /<span class="token tool">Bash<\/span>/);
assert.match(terminalHtml, /<span class="token keyword">time<\/span>/);
assert.match(terminalHtml, /<span class="token flag">--fast<\/span>/);

const entityHtml = renderer.renderMarkdownTranscript("What's new\nWhat&#039;s new");
assert.doesNotMatch(entityHtml, /&amp;#039;/);

const headingHtml = renderer.renderMarkdownTranscript("# 修复后的验证结果");
assert.match(headingHtml, /terminal-heading/);
assert.doesNotMatch(headingHtml, /># 修复后的验证结果</);

const tableHtml = renderer.renderMarkdownTranscript([
  "| 指标 | 修复前 | 修复后 |",
  "|---|---:|---:|",
  "| total_seconds | 13.578s | 0.560s |",
].join("\n"));
assert.match(tableHtml, /terminal-table/);
assert.match(tableHtml, /┌/);
assert.match(tableHtml, /total_seconds/);
assert.match(tableHtml, /<span class="token number">13.578<\/span>s/);

const outputHtml = renderer.renderMarkdownTranscript("  ⎿  Done");
assert.match(outputHtml, /terminal-output/);
assert.match(outputHtml, /└─/);

const mascotHtml = renderer.renderMarkdownTranscript("                     ▗ ▗   ▖ ▖                    \n                       ▘▘ ▝▝                      ");
assert.doesNotMatch(mascotHtml, /terminal-mascot-line/);
assert.doesNotMatch(mascotHtml, /claude-mascot-glyph/);
assert.match(mascotHtml, /▗/);

console.log("renderer tests passed");
