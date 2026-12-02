# CableCrate

A small, local-first inventory for the bits and pieces that collect in drawers: cables, adapters, storage cards, tools and spare components.

CableCrate is a static web app. No account, server, build step, external library or network connection is needed.

## Run it

Open `index.html` in a modern browser, or serve the folder with Python:

```sh
python -m http.server 8000
```

Visit [http://localhost:8000](http://localhost:8000).

## Features

- Add, edit and remove items; track category, quantity, condition, location and notes.
- Search across names, categories, locations and notes.
- Filter by category or condition; adjust quantities on item cards.
- Export a JSON backup or CSV spreadsheet. Right-click the Export backup button for CSV.
- Import a JSON backup, replacing or merging with the current inventory.
- Load sample items to explore the interface.
- Press `/` to focus search or `Escape` to close the editor.

## Privacy

Inventory data stays in this browser's `localStorage`; it is not sent to a server. Clearing browser data can remove it, so export a JSON backup if the inventory matters to you. Import only backup files you trust.

## Tests

Run `python tests/smoke_test.py` and `node --check app.js`.

## License

MIT. See [LICENSE](LICENSE).
