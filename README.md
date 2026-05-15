# md-player

Local Markdown replay page for recording Claude Code transcript files.

## Usage

Open `index.html` in a browser, choose a `.md` file, then scroll the terminal-style window while recording.

Controls:

- `16:9`, `4:3`, `1:1`, `9:16`, `满`: size presets
- `宽`, `高`, `字`: width, height, and font size
- `查找`: search loaded transcript
- `Enter`: next search match
- `Shift+Enter`: previous search match
- `Ctrl+F` / `Command+F`: focus search box

## Tests

```bash
node renderer.test.cjs
node search.test.cjs
node settings.test.cjs
```
