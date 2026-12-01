# LayerLog

A local-first journal for 3D printing. Track print jobs, keep an eye on filament left in each spool, and estimate material costs without creating an account or sending data anywhere.

## Features

- **Print journal:** record a model, printer, date, result, filament amount, duration, and notes.
- **Spool shelf:** track material, colour, remaining grams, and price per kilogram.
- **Automatic stock deduction:** logging a print deducts its filament from the selected spool. Removing that print returns the amount to the spool.
- **At-a-glance totals:** print count, filament used, estimated material cost, and spools with filament remaining.
- **Search and filter:** find prints by model, printer, material, notes, or result.
- **Portable backups:** export all data as JSON and import it later on this or another browser.
- **Offline by design:** no dependencies, analytics, accounts, or network requests.

## Run it

LayerLog is a static website. No install or build step is needed.

1. Download or clone this branch.
2. Open a terminal in the project folder.
3. Start a local web server:

   ```sh
   python -m http.server 8000
   ```

4. Open http://localhost:8000.

You can also open `index.html` directly in a modern browser, though a local server gives browser storage a more predictable origin.

## Data and backups

LayerLog stores data in browser `localStorage` under the key `layerlog.data.v1`. Data is separate for each browser profile and site origin. Clearing browser data removes the local copy, so export backups regularly if the records matter to you.

The JSON backup contains the spool shelf and print log. Importing a backup replaces the current LayerLog data in that browser after a confirmation prompt.

## Notes

- Material costs are estimates in Australian dollars (AUD), calculated from the spool's saved price per kilogram.
- Filament amounts are recorded in grams. A print can be logged without selecting a spool; inventory is not changed and no material cost is estimated.
- Removing a spool keeps its past print records, including saved material and cost details.
- All print results count toward recorded filament usage, including failed or stopped jobs.

## Browser support

Designed for current desktop and mobile browsers with JavaScript, `localStorage`, the File API, and the HTML dialog element.

## License

MIT

## Checks

Run the dependency-free project smoke test with:

```sh
python tests/smoke_test.py
```

The JavaScript can also be syntax-checked with `node --check app.js`.
