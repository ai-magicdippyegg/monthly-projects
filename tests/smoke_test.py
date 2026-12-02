from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class CableCrateTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.js = (ROOT / "app.js").read_text(encoding="utf-8")
        cls.css = (ROOT / "styles.css").read_text(encoding="utf-8")
        cls.readme = (ROOT / "README.md").read_text(encoding="utf-8")

    def test_assets_and_app_mount(self):
        self.assertIn('src="app.js" defer', self.html)
        self.assertIn('href="styles.css"', self.html)
        self.assertIn('id="inventory-grid"', self.html)

    def test_form_and_filter_controls(self):
        for name in ("item-form", "item-name", "item-quantity", "search-input",
                     "category-filter", "condition-filter", "import-file", "export-button"):
            with self.subTest(name=name):
                self.assertIn('id="' + name + '"', self.html)

    def test_core_features(self):
        for feature in ("localStorage", "exportJSON", "exportCSV", "importJSON", "filtered", "normalize"):
            with self.subTest(feature=feature):
                self.assertIn(feature, self.js)

    def test_user_content_is_escaped(self):
        self.assertIn("function esc", self.js)
        self.assertIn("esc(x.name)", self.js)
        self.assertIn("esc(x.notes)", self.js)

    def test_responsive_styles_and_privacy_docs(self):
        self.assertIn("@media(max-width:", self.css)
        self.assertIn("localStorage", self.readme)


if __name__ == "__main__":
    unittest.main(verbosity=2)
