# CrazySo · Project index

Static, multilingual portfolio for ten public projects. [Open the site](https://crazysop.github.io/).

Run `python build.py` with Python 3.11+ and serve the result with
`python -m http.server 8764 --bind 127.0.0.1 --directory _site`.
Use `python build.py --offline` to reuse previously fetched metadata for local styling.

The build queries only the listed public GitHub repositories for the default branch,
commit dates and published releases (including previews). Descriptions and artwork
are reviewed locally, not machine-translated or copied from new repositories.
GitHub Pages must use GitHub Actions as its publishing source. The workflow
runs on main pushes, manual dispatch or at 03:17 UTC daily.

Selection order: saved language, `?lang=ja` or another supported tag, browser
languages, then English. Automatic mode clears a saved preference. No IP lookup,
analytics or external fonts. Linked sites have their own language settings.

Space Grotesk is bundled under the [SIL Open Font License](art/OFL.txt).
Project previews are derived from the corresponding public repositories. The
scanner preview is a design mockup, not a runtime screenshot.
