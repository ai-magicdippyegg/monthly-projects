from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.assets = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        for key in ("src", "href"):
            value = attrs.get(key, "")
            if value and value != "#" and not value.startswith(("data:", "mailto:")):
                self.assets.append(value)

page = (ROOT / "index.html").read_text(encoding="utf-8")
audit = Audit()
audit.feed(page)
required = {
    "print-form", "spool-form", "spool-dialog", "print-spool", "spool-list",
    "print-list", "search-prints", "filter-status", "export-button", "import-file"
}
missing = sorted(required - audit.ids)
assert not missing, f"Missing page controls: {missing}"
for asset in audit.assets:
    assert "://" not in asset, f"Unexpected remote asset: {asset}"
    assert (ROOT / asset.split("#", 1)[0]).is_file(), f"Missing local asset: {asset}"
js = (ROOT / "app.js").read_text(encoding="utf-8")
for feature in ("function addPrint", "function addSpool", "function exportData", "function importData", "function deletePrint"):
    assert feature in js, f"Missing feature: {feature}"
css = (ROOT / "styles.css").read_text(encoding="utf-8")
assert css.count("{") == css.count("}"), "Unbalanced CSS braces"
print("LayerLog smoke test passed: page controls, local assets, core features, and CSS structure.")
