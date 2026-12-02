# SpriteForge

SpriteForge is a small, offline pixel-art studio that runs in your browser. Draw sprites on a transparent grid, preview them without editor lines, and export crisp PNGs. No account, build step, external library, or network connection is required.

## Features
- Pencil, eraser, flood-fill and colour-picker tools
- 12-colour starter palette and custom colour picker
- 16, 24, 32, 48 and 64 pixel square canvases
- Undo/redo history, toggleable pixel grid and live preview
- Transparent PNG export at native pixel dimensions
- Save and reopen editable SpriteForge project files
- Keyboard shortcuts and responsive layout

## Run it
Serve this folder over HTTP instead of opening the HTML file directly, because the editor loads local JavaScript files.

~~~sh
python -m http.server 8000
~~~

Open http://localhost:8000. Any static file server works. SpriteForge has no server-side component; drawing and file processing happen in your browser.

## Shortcuts
| Key | Action |
| --- | --- |
| B / E / G / I | Pencil / Eraser / Fill / Picker |
| Ctrl/Cmd + Z | Undo |
| Ctrl/Cmd + Shift + Z | Redo |
| Ctrl/Cmd + S | Save project JSON |
| Ctrl/Cmd + E | Export PNG |

## Project format
Saved files are JSON documents using the spriteforge/project-v1 schema. Each pixel is null (transparent) or a six-digit hexadecimal colour. Project files remain editable; PNG exports are flat images at native dimensions.

## Tests
Run npm test with Node.js. No dependencies need to be installed.

## Privacy
SpriteForge makes no network requests, uses no analytics, and stores no artwork remotely. Your work remains in the current browser tab until you export or save it.

## License
MIT. See LICENSE.
