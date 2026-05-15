(function (root) {
  "use strict";

  const CODE_KEYWORDS = [
    "auto",
    "bool",
    "break",
    "case",
    "catch",
    "char",
    "class",
    "const",
    "continue",
    "def",
    "delete",
    "double",
    "else",
    "false",
    "float",
    "for",
    "from",
    "function",
    "if",
    "import",
    "include",
    "int",
    "let",
    "new",
    "nullptr",
    "return",
    "std",
    "string",
    "struct",
    "switch",
    "true",
    "try",
    "var",
    "void",
    "while",
  ];

  const SHELL_KEYWORDS = [
    "awk",
    "cat",
    "cd",
    "clang",
    "cp",
    "curl",
    "done",
    "do",
    "echo",
    "env",
    "export",
    "fi",
    "for",
    "git",
    "grep",
    "if",
    "ls",
    "make",
    "mkdir",
    "mv",
    "node",
    "npm",
    "python",
    "python3",
    "rg",
    "rm",
    "sed",
    "source",
    "then",
    "time",
  ];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function decodeHtmlEntities(value) {
    return String(value)
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#039;|&#39;|&apos;/g, "'")
      .replace(/&#x([0-9a-fA-F]+);/g, function (_match, code) {
        return String.fromCodePoint(parseInt(code, 16));
      })
      .replace(/&#(\d+);/g, function (_match, code) {
        return String.fromCodePoint(parseInt(code, 10));
      });
  }

  function classForLanguage(language) {
    const clean = (language || "text").toLowerCase().replace(/[^a-z0-9+#.-]/g, "");
    if (clean === "sh" || clean === "shell" || clean === "zsh") return "bash";
    if (clean === "c++" || clean === "cc" || clean === "hpp" || clean === "h") return "cpp";
    if (clean === "js") return "javascript";
    if (clean === "ts") return "typescript";
    if (clean === "py") return "python";
    return clean || "text";
  }

  function keywordPattern(words) {
    return new RegExp("\\b(" + words.map(escapeRegExp).join("|") + ")\\b", "g");
  }

  function highlightNumbers(html) {
    return html.replace(
      /(^|[^A-Za-z0-9_.])(0x[0-9a-fA-F]+|\d+\.\d+|\d+)(?![0-9_.])/g,
      '$1<span class="token number">$2</span>'
    );
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function protectTokens(source, language) {
    let working = source;
    const tokens = [];

    function stash(pattern, tokenClass) {
      working = working.replace(pattern, function (match) {
        const id = "@@MD_REPLAY_TOKEN_" + tokens.length + "@@";
        tokens.push('<span class="token ' + tokenClass + '">' + escapeHtml(match) + "</span>");
        return id;
      });
    }

    stash(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/g, "string");

    if (language === "bash") {
      stash(/#.*$/gm, "comment");
    } else {
      stash(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "comment");
    }

    return {
      value: working,
      restore: function (html) {
        tokens.forEach(function (token, index) {
          html = html.replace(new RegExp("@@MD_REPLAY_TOKEN_" + index + "@@", "g"), token);
        });
        return html;
      },
    };
  }

  function highlightJson(source) {
    let working = source;
    const tokens = [];

    function stash(pattern, tokenClass) {
      working = working.replace(pattern, function (match) {
        const id = "@@MD_REPLAY_TOKEN_" + tokens.length + "@@";
        tokens.push('<span class="token ' + tokenClass + '">' + escapeHtml(match) + "</span>");
        return id;
      });
    }

    stash(/"(?:\\.|[^"\\])*"(?=\s*:)/g, "property");
    stash(/"(?:\\.|[^"\\])*"/g, "string");

    let html = escapeHtml(working).replace(/\b(true|false|null)\b/g, '<span class="token keyword">$1</span>');
    html = highlightNumbers(html);

    tokens.forEach(function (token, index) {
      html = html.replace(new RegExp("@@MD_REPLAY_TOKEN_" + index + "@@", "g"), token);
    });

    return html;
  }

  function highlightCode(source, languageName) {
    const language = classForLanguage(languageName);
    if (language === "json") {
      return highlightJson(source);
    }

    const protectedSource = protectTokens(source, language);
    let html = escapeHtml(protectedSource.value);

    if (language === "bash") {
      html = html.replace(keywordPattern(SHELL_KEYWORDS), '<span class="token keyword">$1</span>');
      html = html.replace(/(\s|^)(-{1,2}[a-zA-Z0-9][a-zA-Z0-9-]*)/g, '$1<span class="token flag">$2</span>');
    } else {
      html = html.replace(keywordPattern(CODE_KEYWORDS), '<span class="token keyword">$1</span>');
      html = html.replace(/#([a-zA-Z_][a-zA-Z0-9_]*)/g, '<span class="token directive">#$1</span>');
    }

    html = highlightNumbers(html);
    return protectedSource.restore(html);
  }

  function protectInlineStrings(source) {
    let working = source;
    const tokens = [];

    working = working.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, function (match) {
      const id = "@@MD_REPLAY_TOKEN_" + tokens.length + "@@";
      tokens.push('<span class="token string">' + escapeHtml(match) + "</span>");
      return id;
    });

    return {
      value: working,
      restore: function (html) {
        tokens.forEach(function (token, index) {
          html = html.replace(new RegExp("@@MD_REPLAY_TOKEN_" + index + "@@", "g"), token);
        });
        return html;
      },
    };
  }

  function highlightPlainText(source) {
    const protectedSource = protectInlineStrings(source);
    let html = escapeHtml(protectedSource.value);

    html = html.replace(
      /\b(Bash|Edit|Glob|Grep|LS|MultiEdit|Read|Task|TodoWrite|WebFetch|WebSearch|Write)\b/g,
      '<span class="token tool">$1</span>'
    );
    html = html.replace(
      /(^|[\s(])((?:\.{0,2}|~)?\/[A-Za-z0-9_./@%+=:,~-]+|[A-Za-z0-9_.-]+\/[A-Za-z0-9_./@%+=:,~-]+)/g,
      '$1<span class="token path">$2</span>'
    );
    html = html.replace(keywordPattern(SHELL_KEYWORDS), '<span class="token keyword">$1</span>');
    html = html.replace(/(\s|[({])(-{1,2}[a-zA-Z0-9][a-zA-Z0-9-]*)/g, '$1<span class="token flag">$2</span>');
    html = highlightNumbers(html);

    return protectedSource.restore(html);
  }

  function visualWidth(value) {
    return Array.from(value).reduce(function (total, character) {
      return total + (/[^\x00-\xff]/.test(character) ? 2 : 1);
    }, 0);
  }

  function padRight(value, width) {
    return value + " ".repeat(Math.max(0, width - visualWidth(value)));
  }

  function stripInlineMarkdown(value) {
    return value
      .trim()
      .replace(/^`|`$/g, "")
      .replace(/\*\*/g, "")
      .replace(/\\\|/g, "|");
  }

  function isTableRow(line) {
    return /^\s*\|.*\|\s*$/.test(line);
  }

  function isTableSeparator(line) {
    return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
  }

  function parseTableRow(line) {
    return line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map(stripInlineMarkdown);
  }

  function renderMarkdownTable(tableLines) {
    const rows = tableLines.filter(function (line) {
      return !isTableSeparator(line);
    }).map(parseTableRow);
    const columnCount = rows.reduce(function (maximum, row) {
      return Math.max(maximum, row.length);
    }, 0);
    const widths = Array.from({ length: columnCount }, function (_value, columnIndex) {
      return rows.reduce(function (maximum, row) {
        return Math.max(maximum, visualWidth(row[columnIndex] || ""));
      }, 0);
    });

    function border(left, middle, right) {
      return (
        left +
        widths.map(function (width) {
          return "─".repeat(width + 2);
        }).join(middle) +
        right
      );
    }

    function row(cells) {
      return (
        "│" +
        widths.map(function (width, columnIndex) {
          const cell = cells[columnIndex] || "";
          return " " + highlightPlainText(padRight(cell, width)) + " ";
        }).join("│") +
        "│"
      );
    }

    const rendered = [border("┌", "┬", "┐")];
    rows.forEach(function (cells, index) {
      rendered.push(row(cells));
      if (index === 0 && rows.length > 1) {
        rendered.push(border("├", "┼", "┤"));
      }
    });
    rendered.push(border("└", "┴", "┘"));

    return '<pre class="terminal-table"><code>' + rendered.join("\n") + "</code></pre>";
  }

  function renderPlainLine(line) {
    if (line.length === 0) {
      return '<div class="terminal-line is-empty">&nbsp;</div>';
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      return '<div class="terminal-line terminal-heading">' + highlightPlainText(headingMatch[2]) + "</div>";
    }

    const outputMatch = line.match(/^(\s*)⎿\s*(.*)$/u);
    if (outputMatch) {
      return (
        '<div class="terminal-line terminal-output"><span class="line-marker output-marker">' +
        escapeHtml(outputMatch[1] + "└─") +
        "</span> " +
        highlightPlainText(outputMatch[2]) +
        "</div>"
      );
    }

    const markerMatch = line.match(/^(\s*)([⏺❯│╭╰╮╯├┤─]+)/u);
    if (markerMatch) {
      let marker = markerMatch[2];
      const rest = line.slice(markerMatch[1].length + marker.length);
      const isTool = /^\s*(Bash|Edit|Glob|Grep|LS|MultiEdit|Read|Task|TodoWrite|WebFetch|WebSearch|Write)\b/.test(rest);
      const markerClass = isTool ? "line-marker tool-marker" : "line-marker";
      if (marker === "⏺") {
        marker = "●";
      }
      return (
        '<div class="terminal-line' +
        (isTool ? " terminal-action" : "") +
        '"><span class="' +
        markerClass +
        '">' +
        escapeHtml(markerMatch[1] + marker) +
        "</span>" +
        highlightPlainText(rest) +
        "</div>"
      );
    }

    return '<div class="terminal-line">' + highlightPlainText(line) + "</div>";
  }

  function renderCodeBlock(lines, language) {
    const normalizedLanguage = classForLanguage(language);
    const source = lines.join("\n");
    return (
      '<pre class="terminal-code language-' +
      normalizedLanguage +
      '"><code>' +
      highlightCode(source, normalizedLanguage) +
      "</code></pre>"
    );
  }

  function renderMarkdownTranscript(markdown) {
    const lines = decodeHtmlEntities(String(markdown || "")).replace(/\r\n?/g, "\n").split("\n");
    const output = ['<div class="transcript">'];
    let inFence = false;
    let fenceLanguage = "text";
    let codeLines = [];

    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      const fence = line.match(/^```\s*([^\s`]*)?.*$/);
      if (fence && !inFence) {
        inFence = true;
        fenceLanguage = fence[1] || "text";
        codeLines = [];
        continue;
      }

      if (fence && inFence) {
        output.push(renderCodeBlock(codeLines, fenceLanguage));
        inFence = false;
        fenceLanguage = "text";
        codeLines = [];
        continue;
      }

      if (inFence) {
        codeLines.push(line);
        continue;
      }

      if (isTableRow(line) && isTableSeparator(lines[index + 1] || "")) {
        const tableLines = [line, lines[index + 1]];
        index += 2;
        while (index < lines.length && isTableRow(lines[index])) {
          tableLines.push(lines[index]);
          index += 1;
        }
        index -= 1;
        output.push(renderMarkdownTable(tableLines));
        continue;
      }

      output.push(renderPlainLine(line));
    }

    if (inFence) {
      output.push(renderCodeBlock(codeLines, fenceLanguage));
    }

    output.push("</div>");
    return output.join("");
  }

  const api = {
    decodeHtmlEntities,
    escapeHtml,
    highlightCode,
    highlightPlainText,
    renderMarkdownTranscript,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  root.TerminalRenderer = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
